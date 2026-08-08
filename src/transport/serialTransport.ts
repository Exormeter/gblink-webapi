import {TransportInterface} from "./transportInterface";

export class SerialTransport extends TransportInterface{

    transmitBytes(data: Uint8Array): Promise<boolean> {
        return Promise.resolve(false);
    }

    connect(): Promise<boolean> {
        return Promise.resolve(false);
    }
}