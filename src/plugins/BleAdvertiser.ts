
import { registerPlugin } from '@capacitor/core';

export interface BleAdvertiserPlugin {
  startAdvertising(options: { userId: string }): Promise<{ status: string }>;
  stopAdvertising(): Promise<{ status: string }>;
  setUwbInfo(options: {
    address: string;
    channel: number;
    preambleIndex: number;
    supported: boolean;
  }): Promise<{ status: string }>;
}

const BleAdvertiser = registerPlugin<BleAdvertiserPlugin>('BleAdvertiser');

export default BleAdvertiser;
