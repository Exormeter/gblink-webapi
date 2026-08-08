import {Session} from "./session";
import {Protocol} from "../protocol/protocol";
import {CallConnectLink, CallSendData, CallSetOperationMode, CallStartHandshake} from "../protocol/celio-link-calls";
import {filter, map, Observable} from "rxjs";
export enum OperatingMode {
    Master = 0,
    Slave = 1
}

export enum LinkStatus {
    AwaitMode = 0x01,
    HandshakeReceived = 0x02,
    HandshakeFinished = 0x03,
    LinkConnected = 0x04,
    LinkReconnecting = 0x05,
    LinkClosed = 0x06,
}

export type LinkData = {
    playerId: number;
    data: Uint8Array;
}

export class CelioLinkSession extends Session{
    static readonly modeId = 0x01;

    constructor(protocol: Protocol) { super(protocol); }

    linkStatus$(): Observable<LinkStatus> {
        return this.protocol.receivedCall$().pipe(
            filter(rawCall => rawCall.fid === 0x0104),
            map(rawCall => this.deserializeLinkStatus(rawCall.payload))
        );
    }

    linkData$(): Observable<LinkData> {
        return this.protocol.receivedCall$().pipe(
            filter(rawCall => rawCall.fid === 0x0105),
            map(rawCall => this.deserializeLinkData(rawCall.payload))
        );
    }

    async sendLinkData(playerId: number, data: Uint8Array): Promise<void> {
        return await this.protocol.callWithReturn(new CallSendData(), {playerId, data});
    }

    async setOperatingMode(mode: OperatingMode): Promise<void> {
        return await this.protocol.callWithReturn(new CallSetOperationMode(), mode);
    }

    async connectLink(): Promise<void> {
        return await this.protocol.callWithReturn(new CallConnectLink());
    }

    async startHandshake(): Promise<void> {
        return await this.protocol.callWithReturn(new CallStartHandshake());
    }

    private deserializeLinkStatus(data: Uint8Array): LinkStatus {
        return data[0] as LinkStatus //fixme non linkstatus value
    }

    private deserializeLinkData(data: Uint8Array) : LinkData {
        return {playerId: 0, data: data.slice(1)} //fixme
    }
}