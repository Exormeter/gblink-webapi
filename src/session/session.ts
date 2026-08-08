import {Protocol} from "../protocol/protocol";

export abstract class Session {
    static readonly modeId: number;

    protected constructor(protected readonly protocol: Protocol) {}
}

export type SessionType<T extends Session> = {
    readonly modeId: number;
    new (protocol: Protocol): T;
};