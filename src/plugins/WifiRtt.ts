import { registerPlugin } from '@capacitor/core';

export interface WifiRttAccessPoint {
  bssid: string;
  ssid?: string;
  distance: number;        // meters
  distanceStdDev: number;  // meters
  rssi: number;
  frequency?: number;      // MHz
  numAttempted: number;
  numSuccessful: number;
  timestamp: number;
}

export interface WifiRttEvent {
  type: 'scan';
  accessPoints: WifiRttAccessPoint[];
  timestamp: number;
}

export interface WifiRttPlugin {
  getCapabilities(): Promise<{ supported: boolean; reason?: string }>;
  startRanging(options?: { intervalMs?: number }): Promise<{ status: string }>;
  stopRanging(): Promise<{ status: string }>;
  addListener?(event: 'rttResult', callback: (data: WifiRttEvent) => void): { remove: () => void };
}

const WifiRtt = registerPlugin<WifiRttPlugin>('WifiRtt');

export default WifiRtt;
