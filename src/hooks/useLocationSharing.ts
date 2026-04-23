import { useCallback, useEffect, useRef, useState } from 'react';

import { supabase } from '@/integrations/supabase/client';

interface LocationState {
  latitude: number;
  longitude: number;
  accuracy: number | null;
  heading: number | null;
  speed: number | null;
  timestamp: number;
}

export function useLocationSharing(
  eventId: string | undefined,
  userId: string | undefined,
  enabled: boolean = true
) {
  const [location, setLocation] = useState<LocationState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const watchIdRef = useRef<number | null>(null);
  const lastPushRef = useRef(0);
  const PUSH_INTERVAL = 3000;

  const pushLocation = useCallback(async (pos: LocationState) => {
    if (!eventId || !userId) return;

    const now = Date.now();
    if (now - lastPushRef.current < PUSH_INTERVAL) return;
    lastPushRef.current = now;

    try {
      // Check BOTH thrown errors AND the supabase-client-returned `.error` field.
      // Prior to this, returned errors (rate limits, RLS denials, network hiccups)
      // were ignored entirely — user appeared stale on the radar with no signal.
      const { error: upsertError } = await supabase
        .from('participant_locations')
        .upsert({
          event_id: eventId,
          user_id: userId,
          latitude: pos.latitude,
          longitude: pos.longitude,
          accuracy: pos.accuracy,
          heading: pos.heading,
          updated_at: new Date().toISOString(),
        }, {
          onConflict: 'event_id,user_id'
        });
      if (upsertError) throw upsertError;
      // Clear any prior error after a successful push so stale messages don't linger.
      setError(null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn('[Location] push failed:', msg);
      setError(msg);
    }
  }, [eventId, userId]);

  useEffect(() => {
    console.log(`[Location] useEffect: enabled=${enabled}, eventId=${!!eventId}, userId=${!!userId}`);
    if (!enabled || !eventId || !userId) return;
    if (!navigator.geolocation) {
      setError('Geolocation not supported');
      console.error('[Location] Geolocation not supported');
      return;
    }

    console.log('[Location] Starting watchPosition...');
    const id = navigator.geolocation.watchPosition(
      (position) => {
        const loc: LocationState = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy ?? null,
          heading: position.coords.heading ?? null,
          speed: position.coords.speed ?? null,
          timestamp: position.timestamp,
        };
        console.log(`[Location] Got position: acc=${loc.accuracy?.toFixed(1)}m heading=${loc.heading}`);
        setLocation(loc);
        pushLocation(loc);
      },
      (err) => {
        console.error('[Location] watchPosition error:', err.code, err.message);
        setError(err.message);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );

    watchIdRef.current = id;

    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
    };
  }, [enabled, eventId, userId, pushLocation]);

  return { location, error };
}