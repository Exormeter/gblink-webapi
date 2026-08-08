import {TransportInterface} from "./transportInterface";

export class UsbTransport extends TransportInterface {

    private device: USBDevice | undefined = undefined;

    readonly statusEndpoint: number = 1
    readonly dataEndpoint: number = 2
    readonly endPointBufferSize: number = 64
    readonly options: USBDeviceRequestOptions = {
        filters: [
            { vendorId: 0x2fe3, productId: 0x0100 },
            { vendorId: 0x2fe3, productId: 0x00a },
            { vendorId: 0x8086, productId: 0xf8a1 },
        ],
    };

    async connect() {
        try {
            this.device = await navigator.usb.requestDevice(this.options);
            if (!this.device) return false;

            await this.device.open();
            await this.device.selectConfiguration(1);
            await this.device.claimInterface(0);

            this.readData();

            return true;
        } catch (err) {
            console.log('USB connection to GBLink failed', err);
            return false;
        }
    }

    async transmitBytes(data: Uint8Array): Promise<boolean> {
        if (data.length > 64) return false;
        try {
            //await this.device!.transferOut(this.dataEndpoint, data);
            return true;
        } catch (error) {
            console.error("Error when sending raw data to device: " + JSON.stringify(error));
            return false;
        }
    }

    private readData() {
        this.device!.transferIn(this.dataEndpoint, this.endPointBufferSize).then((result: USBInTransferResult) => {
            if (result.data && result.data.byteLength == 64) {
                const uint8Array = new Uint8Array(result.data.buffer, result.data.byteOffset, 64);
                this.receiveSubject.next(uint8Array);
            }
            this.readData();
        }, (err: Error) => {
            console.log(err)
        })
    }
}