import {UsbTransport} from "./transport/usbTransport";
import {SerialTransport} from "./transport/serialTransport";
import {CallChangeMode, CallGetVersion, Version} from "./protocol/device-calls";
import {Protocol} from "./protocol/protocol";
import {Session, SessionType} from "./session/session";


export enum TransportType {
    Usb,
    Serial
}

export enum Mode {
    None = 0,
    CelioOnline = 1,
    CelioTradeSim = 2,
    GBLinkTetris = 3,
}

export class GBLinkDevice {

    private protocol: Protocol;

    constructor(type: TransportType = TransportType.Usb) {
        this.protocol = new Protocol(type == TransportType.Usb ? new UsbTransport() : new SerialTransport());
    }

    async getVersion() : Promise<Version> {
        return await this.protocol.callWithReturn(new CallGetVersion())
    }

    async enter<T extends Session>(sessionType: SessionType<T>): Promise<T> {
        await this.protocol.callWithReturn(new CallChangeMode(), sessionType.modeId);
        return new sessionType(this.protocol);
    }
}