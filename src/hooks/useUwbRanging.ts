import { useCallback, useEffect, useRef, useState } from 'react';
import { Capacitor } from '@capacitor/core';

import UwbRanging, { UwbRangingEvent, UwbSessionInfo } from '@/plugins/UwbRanging';
import BleAdvertiser from '@/plugins/BleAdvertiser';

export interface UwbPeerData {
  distance: number;      // meters
  azimuth: number;       // degrees
  elevation?: number;    // degrees
  confidence: number;    // 0-1 (min of distance + azimuth confidence)
  timestamp: number;     // epoch ms
}

interface PeerUwbInfo {
  address: string;
  channel: number;
  preambleIndex: number;
  supported: boolean;
}

export function useUwbRanging(
  currentUserId: string | undefined,
  enabled: boolean = true
) {
  const [uwbSupported, setUwbSupported] = useState(false);
  const [uwbPeers, setUwbPeers] = useState<Map<string, UwbPeerData>>(new Map());
  const localSessionRef = useRef<UwbSessionInfo | null>(null);
  const activePeersRef = useRef<Set<string>>(new Set());
  const listenerRef = useRef<any>(null);
  const checkedCapRef = useRef(false);

  // Check UWB capabilities on mount
  useEffect(() => {
    if (!enabled || checkedCapRef.current) return;
    if (!Capacitor.isNativePlatform()) return;

    checkedCapRef.current = true;
    UwbRanging.getCapabilities().then(({ supported }) => {
      setUwbSupported(supported);
      console.log(`[UWB] supported=${supported}`);
    }).catch(err => {
      console.warn('[UWB] getCapabilities failed:', err);
    });
  }, [enabled]);

  // Prepare session and advertise UWB info via BLE GATT
  useEffect(() => {
    if (!enabled || !uwbSupported || !currentUserId) return;

    let cancelled = false;

    const prepare = async () => {
      try {
        // We don't know our role yet — prepare as controller first to get
        // our address + channel. Role is re-evaluated per peer.
        const session = await UwbRanging.prepareSession({ isController: true });
        if (cancelled) return;

        localSessionRef.current = session;
        console.log('[UWB] Session prepared, token:', session.address.slice(0, 20) + '...');

        // Advertise our UWB info via BLE GATT characteristic
        await BleAdvertiser.setUwbInfo({
          address: session.address,
          channel: session.channel,
          preambleIndex: session.preambleIndex,
          supported: true,
        });
        console.log('[UWB] UWB info set on GATT');
      } catch (err) {
        console.warn('[UWB] Session prepare failed:', err);
      }
    };

    prepare();

    return () => {
      cancelled = true;
    };
  }, [enabled, uwbSupported, currentUserId]);

  // Listen for ranging results
  useEffect(() => {
    if (!enabled || !uwbSupported) return;
    if (!Capacitor.isNativePlatform()) return;

    const handle = UwbRanging.addListener?.('rangingResult', (event: UwbRangingEvent) => {
      if (event.type === 'position') {
        setUwbPeers(prev => {
          const next = new Map(prev);
          next.set(event.peerId, {
            distance: event.distance ?? 0,
            azimuth: event.azimuth ?? 0,
            elevation: event.elevation,
            confidence: Math.min(
              event.distanceConfidence ?? 0,
              event.azimuthConfidence ?? 0
            ),
            timestamp: event.timestamp,
          });
          return next;
        });
      } else if (event.type === 'disconnected') {
        activePeersRef.current.delete(event.peerId);
        setUwbPeers(prev => {
          const next = new Map(prev);
          next.delete(event.peerId);
          return next;
        });
      }
    });

    listenerRef.current = handle;

    return () => {
      handle?.remove?.();
      listenerRef.current = null;
    };
  }, [enabled, uwbSupported]);

  // Prune stale UWB peers (no update in 3 seconds)
  useEffect(() => {
    if (!enabled || !uwbSupported) return;

    const interval = setInterval(() => {
      const now = Date.now();
      setUwbPeers(prev => {
        let changed = false;
        const next = new Map(prev);
        for (const [id, data] of next) {
          if (now - data.timestamp > 3000) {
            next.delete(id);
            activePeersRef.current.delete(id);
            changed = true;
          }
        }
        return changed ? next : prev;
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [enabled, uwbSupported]);

  // Start ranging with a discovered peer
  const startPeerRanging = useCallback(async (
    peerUserId: string,
    peerUwbInfo: PeerUwbInfo
  ) => {
    if (!currentUserId || !localSessionRef.current) return;
    if (activePeersRef.current.has(peerUserId)) return;
    if (!peerUwbInfo.supported) return;
    // Claim the slot before any await to avoid TOCTOU race under rapid re-invocation
    activePeersRef.current.add(peerUserId);

    // Role: lexicographically smaller userId = controller
    const isController = currentUserId < peerUserId;
    // iOS NISession doesn't use channel/preamble negotiation — channel is always -1
    // regardless of role, so skip the re-prepare check that would otherwise always fire.
    const isIOS = Capacitor.getPlatform() === 'ios';

    try {
      // If we prepared as the wrong role, re-prepare (Android only)
      if (!isIOS && !isController && localSessionRef.current.channel !== -1) {
        // We prepared as controller but need to be controlee
        const session = await UwbRanging.prepareSession({ isController: false });
        localSessionRef.current = session;
        await BleAdvertiser.setUwbInfo({
          address: session.address,
          channel: -1,
          preambleIndex: -1,
          supported: true,
        });
      } else if (!isIOS && isController && localSessionRef.current.channel === -1) {
        // We prepared as controlee but need to be controller
        const session = await UwbRanging.prepareSession({ isController: true });
        localSessionRef.current = session;
        await BleAdvertiser.setUwbInfo({
          address: session.address,
          channel: session.channel,
          preambleIndex: session.preambleIndex,
          supported: true,
        });
      }

      // Generate deterministic session ID from both user IDs
      const sessionId = hashPair(currentUserId, peerUserId);

      // Generate deterministic session key (16 bytes) from both user IDs
      const sessionKey = deriveSessionKey(currentUserId, peerUserId);

      await UwbRanging.startRanging({
        peerAddress: peerUwbInfo.address,
        sessionId,
        sessionKey,
        channel: isController
          ? localSessionRef.current.channel
          : peerUwbInfo.channel,
        preambleIndex: isController
          ? localSessionRef.current.preambleIndex
          : peerUwbInfo.preambleIndex,
        peerId: peerUserId,
      });

      console.log(`[UWB] Ranging started with peer as ${isController ? 'controller' : 'controlee'}`);
    } catch (err) {
      activePeersRef.current.delete(peerUserId);
      console.warn('[UWB] Ranging failed:', err);
    }
  }, [currentUserId]);

  // Stop all ranging
  const stopAllRanging = useCallback(async () => {
    try {
      await UwbRanging.stopRanging();
      activePeersRef.current.clear();
      setUwbPeers(new Map());
    } catch (err) {
      console.warn('[UWB] Failed to stop ranging:', err);
    }
  }, []);

  return {
    uwbSupported,
    uwbPeers,
    startPeerRanging,
    stopAllRanging,
  };
}

// Deterministic session ID from two user IDs (both devices compute same value)
function hashPair(a: string, b: string): number {
  const sorted = a < b ? a + b : b + a;
  let hash = 0;
  for (let i = 0; i < sorted.length; i++) {
    const chr = sorted.charCodeAt(i);
    hash = ((hash << 5) - hash) + chr;
    hash |= 0; // Convert to 32bit integer
  }
  return Math.abs(hash) % 0x7FFFFFFF; // Positive 31-bit int
}

// Deterministic 16-byte session key from two user IDs (hex string)
function deriveSessionKey(a: string, b: string): string {
  const sorted = a < b ? a + b : b + a;
  // Simple deterministic key derivation — both devices compute identical key
  const bytes: number[] = [];
  for (let i = 0; i < 16; i++) {
    let val = 0;
    for (let j = i; j < sorted.length; j += 16) {
      val = (val + sorted.charCodeAt(j)) & 0xFF;
    }
    bytes.push(val);
  }
  return bytes.map(b => b.toString(16).padStart(2, '0')).join('');
}
