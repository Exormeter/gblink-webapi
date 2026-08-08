import {TransportInterface} from "../transport/transportInterface";
import {filter, firstValueFrom, Observable, Subject, take, timeout, map, share, partition} from "rxjs";


export abstract class FunctionCall<ParamT, ReturnT> {
    abstract fid: number;
    abstract encode(p?: ParamT): Uint8Array;
    abstract decode(data: Uint8Array): ReturnT;
}

enum Flags {
    MoreFlags    = 0,
    Request      = 1 << 0,
    Response     = 1 << 1,
    WithResponse = 1 << 2,
}

export type RawCall = {
    fid: number;
    isResponse: boolean;
    payloadLength: number;
    payload: Uint8Array;
}

type RawResponse = {
    fid: number;
    isResponse: boolean;
    payloadLength: number;
    payload: Uint8Array;
    exitCode?: number;
}

type RawMessage = RawCall | RawResponse;

export class Protocol {

    protected readonly incomingResponseSubject = new Subject<RawCall>();
    protected readonly incomingResponse$: Observable<RawCall> = this.incomingResponseSubject.asObservable();

    protected readonly incomingCallSubject = new Subject<RawCall>();

    constructor(private transport: TransportInterface) {
        transport.connect() //error handling

        const messages$ = this.transport.receiveBytes$().pipe(
            map(bytes => this.deserializeCall(bytes)),
            share()
        );

        const [responses$, calls$] = partition(
            messages$,
            call => call.isResponse
        );

        responses$.subscribe(this.incomingResponseSubject);
        calls$.subscribe(this.incomingCallSubject);
    }

    public async callWithReturn<ParamT, ReturnT>(fnCall: FunctionCall<ParamT, ReturnT>, param?: ParamT, callTimeout: number = 1000): Promise<ReturnT> {

        const payload = fnCall.encode(param);
        const message = new Uint8Array(7 + payload.length);
        const view = new DataView(message.buffer);

        view.setUint16(0, fnCall.fid, false);
        view.setUint8(2, Flags.Request | Flags.WithResponse);
        view.setUint32(3, payload.length, false);
        message.set(payload, 7);

        const responsePromise = firstValueFrom(
            this.incomingResponse$.pipe(
                filter(call => call.fid === fnCall.fid && call.isResponse),
                take(1),
                timeout(callTimeout) //error handling
            )
        );

        this.transport.transmitBytes(message); //error handling
        const call = await responsePromise;

        return fnCall.decode(call.payload);
    }

    public call<ParamT, ReturnT>(fnCall: FunctionCall<ParamT, ReturnT>, param?: ParamT) {
        const payload = fnCall.encode(param);
        const message = new Uint8Array(7 + payload.length);
        const view = new DataView(message.buffer);

        view.setUint16(0, fnCall.fid, false);
        view.setUint8(2, Flags.Request);
        view.setUint16(3, payload.length, false);
        message.set(payload, 7);

        this.transport.transmitBytes(message); //error handling
    }

    public receivedCall$(): Observable<RawCall> {
        return this.incomingCallSubject.asObservable();
    }

    private deserializeCall(buffer: Uint8Array): RawMessage {
        const view = new DataView(
            buffer.buffer,
            buffer.byteOffset,
            buffer.byteLength
        );

        const fid = view.getUint16(0, false);
        const flags = view.getUint8(2);
        const payloadLength = view.getUint32(3, false);
        const payload = buffer.slice(7, 7 + payloadLength);
        const isResponse = (flags & Flags.Response) === Flags.Response;

        return isResponse ? {
            fid,
            isResponse: true,
            payloadLength,
            payload,
            exitCode: view.getUint32(7 + payloadLength, false)
        }
        : {
            fid,
            isResponse: false,
            payloadLength,
            payload
        };
    }

}