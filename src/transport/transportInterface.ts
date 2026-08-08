import { Observable, Subject } from "rxjs";

export abstract class TransportInterface {

    protected readonly receiveSubject = new Subject<Uint8Array>();

    public receiveBytes$(): Observable<Uint8Array> {
        return this.receiveSubject.asObservable();
    }

    abstract transmitBytes(data: Uint8Array): Promise<boolean>

    abstract connect(): Promise<boolean>
}