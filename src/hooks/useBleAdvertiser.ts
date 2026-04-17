import { useCallback, useEffect, useRef, useState } from 'react';

import BleAdvertiser from '@/plugins/BleAdvertiser';

export function useBleAdvertiser(userId: string | undefined) {
  const [isAdvertising, setIsAdvertising] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const activeRef = useRef(false);
  const retryCountRef = useRef(0);
  const MAX_RETRIES = 3;

  const startAdvertising = useCallback(async () => {
    if (!userId || activeRef.current) return;

    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      try {
        await BleAdvertiser.startAdvertising({ userId });
        activeRef.current = true;
        setIsAdvertising(true);
        setError(null);
        retryCountRef.current = 0;
        return; // Success, stop retrying
      } catch (err: any) {
        const msg = err?.message || 'Failed to start advertising';
        if (msg.includes('timed out') && attempt < MAX_RETRIES) {
          console.warn(`Advertising attempt ${attempt + 1} timed out, retrying...`);
          // Small delay before retry
          await new Promise(r => setTimeout(r, 1000));
          continue;
        }
        setError(msg);
        console.error('BLE advertising error:', err);
        return;
      }
    }
  }, [userId]);

  const stopAdvertising = useCallback(async () => {
    if (!activeRef.current) return;
    try {
      await BleAdvertiser.stopAdvertising();
      activeRef.current = false;
      setIsAdvertising(false);
    } catch (err) {
      console.error('Failed to stop advertising:', err);
    }
  }, []);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (activeRef.current) {
        BleAdvertiser.stopAdvertising().catch(() => {});
      }
    };
  }, []);

  return { isAdvertising, error, startAdvertising, stopAdvertising };
}