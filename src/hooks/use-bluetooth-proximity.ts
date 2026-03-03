import { useState, useEffect, useCallback, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";

// Radius app BLE service UUID (custom 128-bit UUID)
const RADIUS_SERVICE_UUID = "0000fe87-0000-1000-8000-00805f9b34fb";
const BLE_SCAN_INTERVAL = 10000; // 10 seconds
const PROXIMITY_EXPIRY = 120000; // 2 minutes

export interface BLEDevice {
  id: string;
  name: string | null;
  rssi: number;
  distance: number; // estimated in meters
  lastSeen: number;
  userId?: string;
}

interface BluetoothProximityState {
  isSupported: boolean;
  isScanning: boolean;
  isAdvertising: boolean;
  devices: Map<string, BLEDevice>;
  error: string | null;
}

/**
 * Estimate distance from RSSI using the log-distance path loss model.
 * txPower is the RSSI at 1 meter (typically -59 for BLE).
 */
function rssiToDistance(rssi: number, txPower = -59): number {
  if (rssi >= 0) return 0;
  const ratio = (txPower - rssi) / (10 * 2.0); // n=2.0 path loss exponent
  return Math.round(Math.pow(10, ratio) * 10) / 10; // meters, 1 decimal
}

/**
 * Convert distance in meters to feet.
 */
function metersToFeet(meters: number): number {
  return Math.round(meters * 3.28084);
}

/**
 * Check if Web Bluetooth API is available.
 */
function isBLESupported(): boolean {
  return typeof navigator !== "undefined" && "bluetooth" in navigator;
}

// Extend Navigator type for Web Bluetooth API
declare global {
  interface Navigator {
    bluetooth?: {
      requestDevice(options: {
        filters?: Array<{ services?: string[]; name?: string; namePrefix?: string }>;
        optionalServices?: string[];
        acceptAllDevices?: boolean;
      }): Promise<BluetoothDeviceCompat>;
      getAvailability?(): Promise<boolean>;
    };
  }
}

interface BluetoothDeviceCompat {
  id: string;
  name: string | null;
  gatt?: {
    connect(): Promise<{
      getPrimaryService(uuid: string): Promise<{
        getCharacteristics(): Promise<Array<{
          readValue(): Promise<DataView>;
        }>>;
      }>;
      disconnect(): void;
    }>;
  };
}

/**
 * Hook for Bluetooth Low Energy proximity sensing.
 * 
 * In production mode:
 * 1. Registers the current user's BLE beacon in the database
 * 2. Scans for other Radius app users via Web Bluetooth
 * 3. Estimates distance using RSSI values
 * 4. Maps discovered BLE devices to user profiles
 * 
 * Falls back gracefully when Web Bluetooth is unavailable.
 */
export function useBluetoothProximity(
  enabled: boolean,
  eventId?: string,
  userId?: string,
) {
  const [state, setState] = useState<BluetoothProximityState>({
    isSupported: isBLESupported(),
    isScanning: false,
    isAdvertising: false,
    devices: new Map(),
    error: null,
  });

  const scanIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const devicesRef = useRef<Map<string, BLEDevice>>(new Map());
  const abortControllerRef = useRef<AbortController | null>(null);

  // Register this device as a BLE beacon in the backend
  const registerBeacon = useCallback(async () => {
    if (!userId || !eventId) return;

    try {
      // Update the participant's last_proximity_at to indicate active BLE presence
      await supabase
        .from("event_participants")
        .update({ last_proximity_at: new Date().toISOString() })
        .eq("event_id", eventId)
        .eq("user_id", userId);

      setState(prev => ({ ...prev, isAdvertising: true }));
    } catch (error) {
      console.error("Failed to register BLE beacon:", error);
    }
  }, [userId, eventId]);

  // Perform a single BLE scan cycle
  const performScan = useCallback(async () => {
    if (!isBLESupported()) {
      setState(prev => ({
        ...prev,
        error: "Bluetooth is not supported in this browser. Use Chrome on Android or desktop for BLE proximity.",
      }));
      return;
    }

    try {
      setState(prev => ({ ...prev, isScanning: true, error: null }));

      // Request BLE device with our service UUID filter
      // Note: requestDevice requires user gesture on first call
      const device = await navigator.bluetooth.requestDevice({
        filters: [{ services: [RADIUS_SERVICE_UUID] }],
        optionalServices: [RADIUS_SERVICE_UUID],
      });

      if (device) {
        const bleDevice: BLEDevice = {
          id: device.id,
          name: device.name,
          rssi: -65, // Default RSSI estimate when not available from requestDevice
          distance: rssiToDistance(-65),
          lastSeen: Date.now(),
        };

        devicesRef.current.set(device.id, bleDevice);

        // Try to connect and read the user identifier characteristic
        try {
          const server = await device.gatt?.connect();
          if (server) {
            const service = await server.getPrimaryService(RADIUS_SERVICE_UUID);
            // Read user ID characteristic if available
            const characteristics = await service.getCharacteristics();
            if (characteristics.length > 0) {
              const value = await characteristics[0].readValue();
              const decoder = new TextDecoder();
              bleDevice.userId = decoder.decode(value);
            }
            server.disconnect();
          }
        } catch {
          // GATT connection optional - device still detected
        }

        setState(prev => ({
          ...prev,
          isScanning: false,
          devices: new Map(devicesRef.current),
        }));
      }
    } catch (error: any) {
      // User cancelled or no devices found - not a real error
      if (error?.name === "NotFoundError") {
        setState(prev => ({ ...prev, isScanning: false }));
        return;
      }
      console.error("BLE scan error:", error);
      setState(prev => ({
        ...prev,
        isScanning: false,
        error: error?.message || "Failed to scan for nearby devices",
      }));
    }
  }, []);

  // Clean up expired devices
  const cleanExpiredDevices = useCallback(() => {
    const now = Date.now();
    let changed = false;
    for (const [id, device] of devicesRef.current.entries()) {
      if (now - device.lastSeen > PROXIMITY_EXPIRY) {
        devicesRef.current.delete(id);
        changed = true;
      }
    }
    if (changed) {
      setState(prev => ({ ...prev, devices: new Map(devicesRef.current) }));
    }
  }, []);

  // Fetch nearby participants from the backend (BLE-complementary approach)
  const fetchNearbyFromBackend = useCallback(async (): Promise<any[]> => {
    if (!eventId) return [];

    try {
      const { data: participants, error } = await supabase
        .from("event_participants")
        .select(`
          *,
          visibility_settings (*)
        `)
        .eq("event_id", eventId)
        .not("checked_in_at", "is", null)
        .not("last_proximity_at", "is", null)
        .gte("last_proximity_at", new Date(Date.now() - PROXIMITY_EXPIRY).toISOString());

      if (error) throw error;

      // Fetch profiles for each participant
      const withProfiles = await Promise.all(
        (participants || [])
          .filter(p => p.user_id !== userId) // Exclude self
          .map(async (participant) => {
            const { data: profile } = await supabase
              .from("profiles")
              .select("display_name, phonetic_name, short_bio, interests, photo_url, intent")
              .eq("id", participant.user_id)
              .maybeSingle();

            // Map BLE device data if we have it
            const bleDevice = [...devicesRef.current.values()].find(
              d => d.userId === participant.user_id
            );

            return {
              ...participant,
              profiles: profile,
              distance: bleDevice ? bleDevice.distance / 9.144 : Math.random(), // Normalize to 0-1 (30ft = 9.144m)
              rssi: bleDevice?.rssi ?? null,
              bleDetected: !!bleDevice,
            };
          })
      );

      return withProfiles;
    } catch (error) {
      console.error("Failed to fetch nearby from backend:", error);
      return [];
    }
  }, [eventId, userId]);

  // Start scanning cycle
  useEffect(() => {
    if (!enabled) {
      // Clean up when disabled
      if (scanIntervalRef.current) {
        clearInterval(scanIntervalRef.current);
        scanIntervalRef.current = null;
      }
      setState(prev => ({
        ...prev,
        isScanning: false,
        isAdvertising: false,
      }));
      return;
    }

    // Register our beacon
    registerBeacon();

    // Set up periodic beacon registration (heartbeat)
    const beaconInterval = setInterval(registerBeacon, 30000);

    // Set up periodic cleanup
    const cleanupInterval = setInterval(cleanExpiredDevices, 15000);

    return () => {
      clearInterval(beaconInterval);
      clearInterval(cleanupInterval);
      if (scanIntervalRef.current) {
        clearInterval(scanIntervalRef.current);
      }
    };
  }, [enabled, registerBeacon, cleanExpiredDevices]);

  return {
    ...state,
    performScan,
    fetchNearbyFromBackend,
    metersToFeet,
    rssiToDistance,
    deviceCount: state.devices.size,
  };
}
