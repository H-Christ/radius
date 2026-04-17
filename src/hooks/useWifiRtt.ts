import { useCallback, useEffect, useRef, useState } from 'react';
import { Capacitor } from '@capacitor/core';

import WifiRtt, { WifiRttAccessPoint, WifiRttEvent } from '@/plugins/WifiRtt';

export interface WifiRttState {
  supported: boolean;
  isRanging: boolean;
  accessPoints: WifiRttAccessPoint[];
  /** Estimated distance to nearest AP in meters, or null if no APs found */
  nearestApDistance: number | null;
}

export function useWifiRtt(enabled: boolean = true) {
  const [supported, setSupported] = useState(false);
  const [isRanging, setIsRanging] = useState(false);
  const [accessPoints, setAccessPoints] = useState<WifiRttAccessPoint[]>([]);
  const listenerRef = useRef<any>(null);
  const checkedCapRef = useRef(false);

  // Check capabilities on mount
  useEffect(() => {
    if (!enabled || checkedCapRef.current) return;
    if (!Capacitor.isNativePlatform()) return;
    if (Capacitor.getPlatform() !== 'android') return; // Android only

    checkedCapRef.current = true;
    WifiRtt.getCapabilities().then(({ supported: sup }) => {
      setSupported(sup);
      if (sup) {
        console.log('[WiFi-RTT] Device supports WiFi RTT');
      } else {
        console.log('[WiFi-RTT] Device does not support WiFi RTT');
      }
    }).catch(err => {
      console.warn('[WiFi-RTT] Failed to check capabilities:', err);
    });
  }, [enabled]);

  // Start/stop ranging based on enabled + supported
  useEffect(() => {
    if (!enabled || !supported) return;

    let cancelled = false;

    const start = async () => {
      try {
        await WifiRtt.startRanging({ intervalMs: 2000 });
        if (!cancelled) setIsRanging(true);
      } catch (err) {
        console.warn('[WiFi-RTT] Failed to start ranging:', err);
      }
    };

    start();

    return () => {
      cancelled = true;
      WifiRtt.stopRanging().catch(() => {});
      setIsRanging(false);
    };
  }, [enabled, supported]);

  // Listen for results
  useEffect(() => {
    if (!enabled || !supported) return;
    if (!Capacitor.isNativePlatform()) return;

    const handle = WifiRtt.addListener?.('rttResult', (event: WifiRttEvent) => {
      if (event.type === 'scan') {
        // Sort by distance (nearest first), filter out bad readings
        const valid = event.accessPoints
          .filter(ap => ap.distance > 0 && ap.numSuccessful > 0)
          .sort((a, b) => a.distance - b.distance);
        setAccessPoints(valid);
      }
    });

    listenerRef.current = handle;

    return () => {
      handle?.remove?.();
      listenerRef.current = null;
    };
  }, [enabled, supported]);

  const nearestApDistance = accessPoints.length > 0 ? accessPoints[0].distance : null;

  return {
    supported,
    isRanging,
    accessPoints,
    nearestApDistance,
  };
}
