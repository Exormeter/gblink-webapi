import {FunctionCall} from "./protocol";
import {OperatingMode} from "../session/celio-link-session";

export class CallSetOperationMode extends FunctionCall<OperatingMode, void> {
    decode(data: Uint8Array): void {}

    encode(p: OperatingMode): Uint8Array {
        const buffer = new Uint8Array(1);
        buffer[0] = p;
        return buffer;
    }
    fid: number = 0x0101
}

export class CallStartHandshake extends FunctionCall<void, void> {
    decode(data: Uint8Array): void {}

    encode(p: void): Uint8Array {
        return new Uint8Array(0);
    }

    fid: number = 0x0102
}

export class CallConnectLink extends FunctionCall<void, void> {
    decode(data: Uint8Array): void {}

    encode(p: void): Uint8Array {
        return new Uint8Array(0);
    }

    fid: number = 0x0103
}

export type SendDataParams = {
    playerId: number;
    data: Uint8Array;
}

export class CallSendData extends FunctionCall<SendDataParams, void> {
    decode(data: Uint8Array): void {}

    encode(p: SendDataParams): Uint8Array {
        const buffer = new Uint8Array(p.data.length + 2);
        buffer[0] = p.playerId;
        buffer[1] = p.data.length / 16;
        buffer.set(p.data, 2);
        return buffer;
    }

    fid: number = 0x0103
}