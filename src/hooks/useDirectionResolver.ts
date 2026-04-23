import { useCallback, useEffect, useRef, useState } from 'react';
import { Capacitor } from '@capacitor/core';

import { supabase } from '@/integrations/supabase/client';
import {
	calculateBearing,
	calculateGpsDistance,
	isGpsBearingReliable,
} from '@/lib/geo';
import {
	createParticleFilter,
	estimate,
	inject,
	Observation,
	ParticleFilterState,
	predict,
	update,
} from '@/lib/particleFilter';

interface ParticipantDirection {
  userId: string;
  angle: number; // 0-360 degrees from north
  source: 'uwb' | 'gps' | 'rssi_heuristic' | 'particle' | 'random';
  confidence: number; // 0-1
}

export interface UwbDirectionData {
  azimuth: number;    // degrees
  distance: number;   // meters
  confidence: number; // 0-1
  timestamp: number;  // epoch ms
}

interface LocationRecord {
  user_id: string;
  latitude: number;
  longitude: number;
  accuracy: number | null;
  heading: number | null;
  updated_at: string;
}

export function useDirectionResolver(
  eventId: string | undefined,
  myLocation: { latitude: number; longitude: number; accuracy: number | null; speed: number | null } | null,
  enabled: boolean = true,
  uwbData?: Map<string, UwbDirectionData>
) {
  const [peerLocations, setPeerLocations] = useState<Map<string, LocationRecord>>(new Map());
  const rssiHistoryRef = useRef<Map<string, { heading: number; rssi: number }[]>>(new Map());
  const myLocationHistoryRef = useRef<{ lat: number; lng: number; time: number }[]>([]);
  const lastGpsRef = useRef<{ lat: number; lng: number; time: number } | null>(null);
  // Smoothed compass heading to reduce magnetometer jitter
  const smoothedHeadingRef = useRef<number | null>(null);
  // Per-peer particle filter states
  const particleFiltersRef = useRef<Map<string, ParticleFilterState>>(new Map());
  // Track last confirmed angle per peer (for stillness locking)
  // Stores absolute angles (relative to north) so heading rotation updates the displayed direction
  const lockedAngleRef = useRef<Map<string, { absoluteAngle: number; confidence: number }>>(new Map());

  // --- Manual direction offset ---
  // User-tunable rotation applied uniformly to every getDirection return path
  // (stillness/UWB/GPS-jump/random/particle). Persisted in localStorage.
  // Default: iOS 180°, Android 0°.
  const OFFSET_STORAGE_KEY = 'radius_direction_offset';
  const platformDefault = Capacitor.getPlatform() === 'ios' ? 180 : 0;
  const [offsetDeg, setOffsetDeg] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(OFFSET_STORAGE_KEY);
      if (saved !== null) {
        const val = parseFloat(saved);
        // Number.isFinite rejects NaN, +Infinity, and -Infinity. `Infinity % 360`
        // silently returns NaN and would poison every getDirection call, freezing
        // the radar — seen when localStorage gets corrupted with "Infinity".
        if (Number.isFinite(val)) return ((val % 360) + 360) % 360;
      }
    } catch { /* ignore */ }
    return platformDefault;
  });
  const offsetRef = useRef<number>(offsetDeg);
  useEffect(() => { offsetRef.current = offsetDeg; }, [offsetDeg]);

  const adjustOffset = useCallback((delta: number) => {
    setOffsetDeg(prev => {
      const next = ((prev + delta) % 360 + 360) % 360;
      try { localStorage.setItem(OFFSET_STORAGE_KEY, String(next)); } catch { /* ignore */ }
      console.log(`[DirOffset] ${prev.toFixed(0)}° → ${next.toFixed(0)}°`);
      return next;
    });
  }, []);

  const resetOffset = useCallback(() => {
    setOffsetDeg(platformDefault);
    try { localStorage.setItem(OFFSET_STORAGE_KEY, String(platformDefault)); } catch { /* ignore */ }
  }, [platformDefault]);

  // Fetch peer locations periodically
  useEffect(() => {
    if (!enabled || !eventId) return;

    const fetchLocations = async () => {
      try {
        const { data, error } = await supabase
          .from('participant_locations')
          .select('user_id, latitude, longitude, accuracy, heading, updated_at')
          .eq('event_id', eventId)
          // Only get locations updated in the last 30 seconds
          .gte('updated_at', new Date(Date.now() - 30000).toISOString());

        if (error) throw error;

        const map = new Map<string, LocationRecord>();
        (data || []).forEach((row: LocationRecord) => {
          map.set(row.user_id, row);
        });
        setPeerLocations(map);
      } catch (err) {
        console.warn('Failed to fetch peer locations:', err);
      }
    };

    fetchLocations();
    const interval = setInterval(fetchLocations, 3000);
    return () => clearInterval(interval);
  }, [enabled, eventId]);

  // Get or create particle filter for a peer
  const getFilter = useCallback((peerId: string): ParticleFilterState => {
    let pf = particleFiltersRef.current.get(peerId);
    if (!pf) {
      pf = createParticleFilter();
      particleFiltersRef.current.set(peerId, pf);
    }
    return pf;
  }, []);

  const getDirectionRaw = useCallback(
    (targetUserId: string, currentHeading: number | null): ParticipantDirection => {
      // --- Smooth compass heading to reduce magnetometer jitter ---
      let stableHeading = currentHeading;
      if (currentHeading !== null) {
        if (smoothedHeadingRef.current === null) {
          smoothedHeadingRef.current = currentHeading;
        } else {
          let diff = currentHeading - smoothedHeadingRef.current;
          if (diff > 180) diff -= 360;
          if (diff < -180) diff += 360;
          const alpha = Math.abs(diff) > 15 ? 0.3 : 0.05;
          smoothedHeadingRef.current = ((smoothedHeadingRef.current + diff * alpha) % 360 + 360) % 360;
        }
        stableHeading = smoothedHeadingRef.current;
      }

      // --- Tier 0: UWB ranging (highest priority, cm-accurate) ---
      // UWB bypasses the particle filter entirely — it's already precise
      if (uwbData) {
        const uwb = uwbData.get(targetUserId);
        if (uwb && uwb.confidence > 0 && Date.now() - uwb.timestamp < 2000) {
          const angle = ((uwb.azimuth % 360) + 360) % 360;
          // Also inject into particle filter so it converges if UWB drops
          const pf = getFilter(targetUserId);
          inject(pf, angle, 40, 3);
          const uwbAbsolute = ((angle + (stableHeading ?? 0)) % 360 + 360) % 360;
          lockedAngleRef.current.set(targetUserId, { absoluteAngle: uwbAbsolute, confidence: 0.95 });
          return {
            userId: targetUserId,
            angle,
            source: 'uwb',
            confidence: 0.95,
          };
        }
      }

      const peerLoc = peerLocations.get(targetUserId);

      // --- GPS jump filter ---
      if (myLocation) {
        const now = Date.now();
        const last = lastGpsRef.current;
        if (last && now - last.time < 2000) {
          const jump = calculateGpsDistance(last.lat, last.lng, myLocation.latitude, myLocation.longitude);
          if (jump > 20) {
            // GPS jumped — return locked angle or particle estimate
            const locked = lockedAngleRef.current.get(targetUserId);
            if (locked) {
              const heading = stableHeading ?? 0;
              return {
                userId: targetUserId,
                angle: ((locked.absoluteAngle - heading) % 360 + 360) % 360,
                source: 'particle',
                confidence: locked.confidence * 0.9,
              };
            }
          }
        }
        lastGpsRef.current = { lat: myLocation.latitude, lng: myLocation.longitude, time: now };

        const history = myLocationHistoryRef.current;
        history.push({ lat: myLocation.latitude, lng: myLocation.longitude, time: now });
        while (history.length > 0 && now - history[0].time > 10000) {
          history.shift();
        }
      }

      // --- Stillness detection ---
      const isStill = (() => {
        if (myLocation && myLocation.speed != null) {
          return myLocation.speed < 0.5;
        }
        const history = myLocationHistoryRef.current;
        if (history.length < 3) return false;
        const first = history[0];
        const last = history[history.length - 1];
        return calculateGpsDistance(first.lat, first.lng, last.lat, last.lng) < 8;
      })();

      // If still and we have a high-confidence locked angle, return it
      // (prevents particles from drifting due to noise when nobody is moving)
      if (isStill) {
        const locked = lockedAngleRef.current.get(targetUserId);
        if (locked && locked.confidence > 0.4) {
          const heading = stableHeading ?? 0;
          return {
            userId: targetUserId,
            angle: ((locked.absoluteAngle - heading) % 360 + 360) % 360,
            source: 'particle',
            confidence: locked.confidence,
          };
        }
      }

      // --- Collect observations for the particle filter ---
      const observations: Observation[] = [];

      // GPS bearing observation
      if (myLocation && peerLoc) {
        const gpsDistance = calculateGpsDistance(
          myLocation.latitude, myLocation.longitude,
          peerLoc.latitude, peerLoc.longitude
        );

        if (isGpsBearingReliable(myLocation.accuracy, peerLoc.accuracy, gpsDistance)) {
          const absoluteBearing = calculateBearing(
            myLocation.latitude, myLocation.longitude,
            peerLoc.latitude, peerLoc.longitude
          );
          const heading = stableHeading ?? 0;
          const relativeAngle = (absoluteBearing - heading + 360) % 360;

          // Concentration scales with distance/accuracy ratio
          // Farther apart + better accuracy = tighter distribution
          const combinedAccuracy = (myLocation.accuracy ?? 10) + (peerLoc.accuracy ?? 10);
          const kappa = Math.min(10, Math.max(2, gpsDistance / combinedAccuracy * 3));
          observations.push({ angle: relativeAngle, concentration: kappa });
        }
      }

      // RSSI + compass observations — can produce multiple peaks (multimodal)
      const rssiHistory = rssiHistoryRef.current.get(targetUserId);
      if (rssiHistory && rssiHistory.length >= 3 && stableHeading !== null) {
        // Find RSSI peaks: cluster readings by heading (30° bins)
        const bins: { headingSum: number; rssiSum: number; count: number }[] = [];
        for (let i = 0; i < 12; i++) bins.push({ headingSum: 0, rssiSum: 0, count: 0 });

        for (const r of rssiHistory) {
          const binIdx = Math.floor(((r.heading % 360 + 360) % 360) / 30);
          bins[binIdx].headingSum += r.heading;
          bins[binIdx].rssiSum += r.rssi;
          bins[binIdx].count++;
        }

        // Extract peaks: bins with enough readings and strong RSSI
        const filledBins = bins
          .filter(b => b.count >= 2)
          .map(b => ({
            heading: b.headingSum / b.count,
            rssi: b.rssiSum / b.count,
            count: b.count,
          }))
          .sort((a, b) => b.rssi - a.rssi);

        // Take top 3 peaks — each becomes an observation
        // Indoor RSSI reflections mean the true direction might
        // correspond to any of these peaks
        const peaks = filledBins.slice(0, 3);
        for (const peak of peaks) {
          const relativeAngle = (peak.heading - stableHeading + 180 + 360) % 360;
          // Concentration: stronger RSSI + more readings = tighter
          // RSSI is negative; -40 is strong, -90 is weak
          const rssiStrength = Math.max(0, (peak.rssi + 90) / 50); // 0-1 normalized
          const kappa = 0.5 + rssiStrength * 2.0 + (peak.count / rssiHistory.length) * 1.5;
          observations.push({ angle: relativeAngle, concentration: kappa });
        }
      }

      // --- Run particle filter ---
      const pf = getFilter(targetUserId);
      const dtMs = Date.now() - pf.lastUpdate;

      // Predict: diffuse particles
      predict(pf, isStill, dtMs);

      // Update: incorporate observations
      if (observations.length > 0) {
        update(pf, observations);
      }

      // Estimate
      const est = estimate(pf);

      // Lock angle if confidence is decent — store as absolute (relative to north)
      if (est.confidence > 0.3) {
        const heading = stableHeading ?? 0;
        const absoluteAngle = ((est.angle + heading) % 360 + 360) % 360;
        lockedAngleRef.current.set(targetUserId, { absoluteAngle, confidence: est.confidence });
      }

      // Determine source label
      const source = observations.length === 0 ? 'random' as const : 'particle' as const;

      // If no observations have ever been fed, fall back to stable random
      if (observations.length === 0 && est.confidence < 0.15) {
        const hash = targetUserId.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
        return {
          userId: targetUserId,
          angle: (hash * 137) % 360,
          source: 'random',
          confidence: 0,
        };
      }

      return {
        userId: targetUserId,
        angle: est.angle,
        source,
        confidence: est.confidence,
      };
    },
    [myLocation, peerLocations, uwbData, getFilter]
  );

  // Apply the user-tunable offset to every return path of getDirectionRaw.
  // Reading from offsetRef avoids invalidating this callback when the slider changes.
  const getDirection = useCallback(
    (targetUserId: string, currentHeading: number | null): ParticipantDirection => {
      const result = getDirectionRaw(targetUserId, currentHeading);
      return {
        ...result,
        angle: ((result.angle + offsetRef.current) % 360 + 360) % 360,
      };
    },
    [getDirectionRaw]
  );

  // Record RSSI observation with current heading (call from scan callback)
  const recordRssiObservation = useCallback(
    (targetUserId: string, rssi: number, heading: number) => {
      const history = rssiHistoryRef.current.get(targetUserId) || [];
      history.push({ heading, rssi });
      // Keep last 30 observations (more history for particle filter peak detection)
      if (history.length > 30) history.shift();
      rssiHistoryRef.current.set(targetUserId, history);
    },
    []
  );

  return { getDirection, recordRssiObservation, peerLocations, offsetDeg, adjustOffset, resetOffset };
}
