import {FunctionCall} from "./protocol"
import {Mode} from "../device";

export type Version = {
    major: number;
    minor: number;
    patch: number;
}

export class CallChangeMode extends FunctionCall<Mode, void> {
    decode(data: Uint8Array): void {
    }

    encode(p: Mode): Uint8Array {
        const buffer = new Uint8Array(1);
        buffer[0] = p;
        return buffer;
    }

    fid: number = 0x0001
}

export class CallCancel extends FunctionCall<void, void> {
    decode(data: Uint8Array): void {
    }

    encode(p: void): Uint8Array {
        return new Uint8Array(0);
    }

    fid: number = 0x0002
}

export class CallGetVersion extends FunctionCall<void, Version> {
    decode(data: Uint8Array): Version {
        return {
            major: data[0],
            minor: data[1],
            patch: data[2]
        };
    }

    encode(p: void): Uint8Array {
        return new Uint8Array(0);
    }

    fid: number = 0x0003
}

