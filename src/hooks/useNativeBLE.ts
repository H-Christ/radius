import { useCallback, useEffect, useRef, useState } from 'react';

import { Capacitor } from '@capacitor/core';
import { BleClient, ScanResult } from '@capacitor-community/bluetooth-le';

const RADIUS_SERVICE_UUID = '0000fade-0000-1000-8000-00805f9b34fb';
const USER_ID_CHAR_UUID = '0000fade-0001-1000-8000-00805f9b34fb';
const UWB_INFO_CHAR_UUID = '0000fade-0002-1000-8000-00805f9b34fb';

// Platform-specific BLE calibration
// TX Power: measured RSSI at 1 meter. Android chips typically read weaker.
// Path loss exponent: 2.0 = free space, 2.5-3.5 = indoors with obstructions.
const BLE_CALIBRATION = {
  ios: { txPower: -59, pathLossN: 2.0, processNoise: 0.5, measurementNoise: 6.0 },
  android: { txPower: -65, pathLossN: 2.2, processNoise: 0.3, measurementNoise: 8.0 },
} as const;

const platform = Capacitor.getPlatform();
const calibration = platform === 'ios' ? BLE_CALIBRATION.ios : BLE_CALIBRATION.android;

function rssiToDistance(rssi: number, deviceName?: string | null): number {
  if (rssi === 0) return -1;
  // Use the remote device's calibration if we can identify its platform.
  // iPhones advertise as "Radius", Pixels advertise as "Pixel 7".
  // When an Android phone estimates distance to an iPhone (or vice versa),
  // use the remote device's TX power since that's what was transmitted.
  let cal = calibration;
  if (deviceName === 'Radius' && platform === 'android') {
    cal = BLE_CALIBRATION.ios;
  } else if (deviceName?.includes('Pixel') && platform === 'ios') {
    cal = BLE_CALIBRATION.android;
  }
  const ratio = (cal.txPower - rssi) / (10 * cal.pathLossN);
  return Math.pow(10, ratio);
}

// 1D Kalman filter state per device for RSSI smoothing
interface KalmanState {
  estimate: number;    // current best estimate of RSSI
  errorCov: number;    // estimation error covariance
}

const kalmanStates = new Map<string, KalmanState>();

function kalmanFilterRssi(deviceId: string, measured: number): number {
  let state = kalmanStates.get(deviceId);
  if (!state) {
    state = { estimate: measured, errorCov: calibration.measurementNoise };
    kalmanStates.set(deviceId, state);
    return measured;
  }

  // Predict step
  const predictedEstimate = state.estimate;
  const predictedErrorCov = state.errorCov + calibration.processNoise;

  // Update step
  const kalmanGain = predictedErrorCov / (predictedErrorCov + calibration.measurementNoise);
  state.estimate = predictedEstimate + kalmanGain * (measured - predictedEstimate);
  state.errorCov = (1 - kalmanGain) * predictedErrorCov;

  kalmanStates.set(deviceId, state);
  return state.estimate;
}

// Diagnostic logging — logs every 5s per device to avoid spam
const lastDiagLog = new Map<string, number>();
function logDiagnostics(deviceId: string, rawRssi: number, smoothed: number, distance: number) {
  const now = Date.now();
  const last = lastDiagLog.get(deviceId) ?? 0;
  if (now - last < 5000) return;
  lastDiagLog.set(deviceId, now);
  console.log(`[BLE-${platform}] ${deviceId.slice(-6)}: raw=${rawRssi} smooth=${smoothed.toFixed(1)} dist=${distance.toFixed(2)}m (tx=${calibration.txPower} n=${calibration.pathLossN})`);
}

export interface UwbInfo {
  address: string;
  channel: number;
  preambleIndex: number;
  supported: boolean;
}

export interface BLEDevice {
  id: string;
  name: string | null;
  rssi: number;
  distance: number;
  lastSeen: number;
  userId?: string;
  uwbInfo?: UwbInfo;
}

export function useNativeBLE() {
  const [devices, setDevices] = useState<Map<string, BLEDevice>>(new Map());
  const [isScanning, setIsScanning] = useState(false);
  const isScanningRef = useRef(false);
  const [initialized, setInitialized] = useState(false);
  const devicesRef = useRef<Map<string, BLEDevice>>(new Map());
  const connectingRef = useRef<Set<string>>(new Set());
  const gattBusyRef = useRef(false); // Global GATT lock — one connection at a time on iOS
  const gattCooldownRef = useRef<Map<string, number>>(new Map()); // Per-device cooldown after failed GATT
  const gattQueueRef = useRef<string[]>([]); // Queue of device IDs needing GATT reads
  // Tracks pending GATT-queue setTimeout IDs so they can be canceled on unmount.
  // Without this, rapid Radius toggles leaked timers that later fired against
  // refs belonging to an unmounted hook instance (use-after-unmount hazard).
  const gattTimerRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const lastScanStartRef = useRef(0);
  const lastRenderRef = useRef(0);

useEffect(() => {
  console.log('[BLE] Initializing BleClient...');
  BleClient.initialize({ androidNeverForLocation: false })
    .then(() => {
      console.log('[BLE] Initialized successfully');
      setInitialized(true);
    })
    .catch((err) => {
      console.error('[BLE] Initialize FAILED:', err);
    });
}, []);

  // Helper: race a promise against a timeout
  const withTimeout = <T,>(promise: Promise<T>, ms: number): Promise<T> =>
    Promise.race([
      promise,
      new Promise<never>((_, reject) => setTimeout(() => reject(new Error('timeout')), ms)),
    ]);

  // Process the GATT queue one device at a time — iOS BLE can't handle concurrent GATT connections
  const processGattQueue = useCallback(async () => {
    if (gattBusyRef.current) return;
    const deviceId = gattQueueRef.current.shift();
    if (!deviceId) return;

    // Skip if already has userId or is on cooldown
    const existing = devicesRef.current.get(deviceId);
    if (existing?.userId) return;
    const cooldown = gattCooldownRef.current.get(deviceId) ?? 0;
    if (Date.now() < cooldown) return;

    gattBusyRef.current = true;
    connectingRef.current.add(deviceId);
    console.log(`[BLE] GATT connecting to ${deviceId.slice(-6)}...`);

    try {
      // On iOS, pause scanning briefly to free the BLE stack for GATT
      if (platform === 'ios' && isScanningRef.current) {
        await BleClient.stopLEScan();
      }

      await withTimeout(BleClient.connect(deviceId, () => {
        connectingRef.current.delete(deviceId);
      }), 8000); // Longer timeout for iOS

      const decoder = new TextDecoder();

      // Read user ID
      const userIdResult = await withTimeout(BleClient.read(
        deviceId,
        RADIUS_SERVICE_UUID,
        USER_ID_CHAR_UUID
      ), 3000);
      const userId = decoder.decode(userIdResult) || undefined;
      console.log(`[BLE] GATT read userId from ${deviceId.slice(-6)}: ${userId?.slice(0, 8) ?? 'none'}`);

      // Read UWB info (may not exist on older builds)
      let uwbInfo: UwbInfo | undefined;
      try {
        const uwbResult = await withTimeout(BleClient.read(
          deviceId,
          RADIUS_SERVICE_UUID,
          UWB_INFO_CHAR_UUID
        ), 3000);
        const uwbJson = decoder.decode(uwbResult);
        if (uwbJson) {
          uwbInfo = JSON.parse(uwbJson) as UwbInfo;
        }
      } catch {
        // UWB characteristic not available on this peer — that's fine
      }

      await BleClient.disconnect(deviceId);
      connectingRef.current.delete(deviceId);

      // Update device with userId
      const updated = devicesRef.current.get(deviceId);
      if (updated) {
        if (userId) updated.userId = userId;
        if (uwbInfo) updated.uwbInfo = uwbInfo;
        devicesRef.current.set(deviceId, updated);
        setDevices(new Map(devicesRef.current));
      }
    } catch (error) {
      console.warn(`[BLE] GATT read FAILED for ${deviceId.slice(-6)}:`, error);
      // Cooldown: don't retry this device for 15 seconds after failure
      gattCooldownRef.current.set(deviceId, Date.now() + 15000);
      connectingRef.current.delete(deviceId);
      try {
        await BleClient.disconnect(deviceId);
      } catch {
        // Already disconnected
      }
    } finally {
      gattBusyRef.current = false;

      // Resume scanning on iOS after GATT completes
      if (platform === 'ios' && isScanningRef.current) {
        try {
          await BleClient.requestLEScan(
            { services: [RADIUS_SERVICE_UUID], allowDuplicates: true },
            scanCallbackRef.current!
          );
        } catch (e) {
          console.warn('[BLE] Failed to resume scan after GATT:', e);
        }
      }

      // Process next in queue — track timer ID so it can be canceled on unmount.
      if (gattQueueRef.current.length > 0) {
        const timerId = setTimeout(() => {
          gattTimerRef.current.delete(timerId);
          processGattQueue();
        }, 500);
        gattTimerRef.current.add(timerId);
      }
    }
  }, []);

  // Store scan callback ref so we can re-register after GATT pause on iOS
  const scanCallbackRef = useRef<((result: ScanResult) => void) | null>(null);

  const startScan = useCallback(async () => {
  if (!initialized || isScanningRef.current) {
    console.log(`[BLE] startScan skipped: initialized=${initialized}, scanning=${isScanningRef.current}`);
    return;
  }

  // Prevent scan restarts within 6 seconds (Android allows 5 per 30s)
  const now = Date.now();
  if (now - lastScanStartRef.current < 6000) return;
  lastScanStartRef.current = now;

  console.log('[BLE] Starting BLE scan...');
  isScanningRef.current = true;
  setIsScanning(true);

  const scanCallback = (result: ScanResult) => {
        const rawRssi = result.rssi ?? -65;
        // Reject invalid RSSI values (Android BLE bugs: 127 = unavailable, >-20 = impossibly strong)
        if (rawRssi > -20 || rawRssi < -110) return;
        const existing = devicesRef.current.get(result.device.deviceId);
        const smoothed = kalmanFilterRssi(result.device.deviceId, rawRssi);
        const distance = rssiToDistance(smoothed, result.device.name);
        logDiagnostics(result.device.deviceId, rawRssi, smoothed, distance);

        const device: BLEDevice = {
          id: result.device.deviceId,
          name: result.device.name ?? null,
          rssi: smoothed,
          distance,
          lastSeen: Date.now(),
          userId: existing?.userId,
          uwbInfo: existing?.uwbInfo,
        };

        devicesRef.current.set(device.id, device);
        // Throttle re-renders to every 500ms
        if (!lastRenderRef.current || Date.now() - lastRenderRef.current > 500) {
          lastRenderRef.current = Date.now();
          setDevices(new Map(devicesRef.current));
        }

        // If we don't have a userId yet, queue a GATT read (serialized)
        if (!device.userId && !connectingRef.current.has(device.id)) {
          const cooldown = gattCooldownRef.current.get(device.id) ?? 0;
          if (Date.now() >= cooldown && !gattQueueRef.current.includes(device.id)) {
            gattQueueRef.current.push(device.id);
            processGattQueue();
          }
        }
  };

  scanCallbackRef.current = scanCallback;
  await BleClient.requestLEScan(
    { services: [RADIUS_SERVICE_UUID], allowDuplicates: true },
    scanCallback
  );
  }, [initialized, processGattQueue]);

  const stopScan = useCallback(async () => {
    if (!isScanningRef.current) return;  // Don't call if not scanning
    isScanningRef.current = false;
    setIsScanning(false);
    await BleClient.stopLEScan();
}, []);

  // Prune stale devices not seen in 10s
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      let changed = false;
      devicesRef.current.forEach((device, id) => {
        if (now - device.lastSeen > 10_000) {
          devicesRef.current.delete(id);
          kalmanStates.delete(id);
          changed = true;
        }
      });
      if (changed) setDevices(new Map(devicesRef.current));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  // Cancel any pending GATT-queue setTimeout on unmount.
  useEffect(() => {
    const timers = gattTimerRef.current;
    return () => {
      timers.forEach((id) => clearTimeout(id));
      timers.clear();
    };
  }, []);

  return { devices, isScanning, initialized, startScan, stopScan };
}
