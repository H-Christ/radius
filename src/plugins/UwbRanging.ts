import { registerPlugin } from '@capacitor/core';

export interface UwbSessionInfo {
  address: string;
  channel: number;
  preambleIndex: number;
}

export interface UwbRangingEvent {
  peerId: string;
  type: 'position' | 'disconnected';
  distance?: number;
  distanceConfidence?: number;
  azimuth?: number;
  azimuthConfidence?: number;
  elevation?: number;
  elevationConfidence?: number;
  timestamp: number;
}

export interface UwbRangingPlugin {
  getCapabilities(): Promise<{ supported: boolean; reason?: string }>;
  prepareSession(options: { isController: boolean }): Promise<UwbSessionInfo>;
  startRanging(options: {
    peerAddress: string;
    sessionId: number;
    sessionKey: string;
    channel: number;
    preambleIndex: number;
    peerId: string;
  }): Promise<{ status: string }>;
  stopRanging(): Promise<{ status: string }>;
  addListener?(event: 'rangingResult', callback: (data: UwbRangingEvent) => void): { remove: () => void };
}

const UwbRanging = registerPlugin<UwbRangingPlugin>('UwbRanging');

export default UwbRanging;
