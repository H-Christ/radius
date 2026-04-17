import { useCallback, useEffect, useRef, useState } from 'react';

const COMPASS_GRANTED_KEY = 'radius_compass_granted';

export function useCompass() {
  const [heading, setHeading] = useState<number | null>(null);
  const headingRef = useRef<number | null>(null);
  const [permissionGranted, setPermissionGranted] = useState(false);
  const listenerAttached = useRef(false);

  const handler = useCallback((event: DeviceOrientationEvent) => {
    // webkitCompassHeading for iOS, alpha for Android
    const h = (event as any).webkitCompassHeading ?? (event.alpha != null ? (360 - event.alpha) % 360 : null);
    headingRef.current = h;
    setHeading(h);
  }, []);

  const attachListener = useCallback(() => {
    if (listenerAttached.current) return;
    listenerAttached.current = true;
    window.addEventListener('deviceorientation', handler, true);
    console.log('[Compass] Listener attached');
  }, [handler]);

  // Request permission on iOS 13+ (must be called from a user gesture on first use)
  const requestPermission = useCallback(async () => {
    const DOE = DeviceOrientationEvent as any;
    console.log('[Compass] requestPermission called, hasMethod:', typeof DOE.requestPermission === 'function');
    if (typeof DOE.requestPermission === 'function') {
      try {
        const result = await DOE.requestPermission();
        console.log('[Compass] permission result:', result);
        if (result === 'granted') {
          localStorage.setItem(COMPASS_GRANTED_KEY, '1');
          setPermissionGranted(true);
          attachListener();
        } else {
          console.warn('[Compass] DeviceOrientation permission denied');
        }
      } catch (e) {
        console.warn('[Compass] DeviceOrientation permission error:', e);
      }
    } else {
      console.log('[Compass] No requestPermission method — attaching listener directly');
      setPermissionGranted(true);
      attachListener();
    }
  }, [attachListener]);

  useEffect(() => {
    const DOE = DeviceOrientationEvent as any;
    const needsPermission = typeof DOE.requestPermission === 'function';

    if (!needsPermission) {
      // Android / older iOS — no permission needed, attach directly
      console.log('[Compass] No requestPermission — auto-attaching listener');
      setPermissionGranted(true);
      attachListener();
    } else if (localStorage.getItem(COMPASS_GRANTED_KEY)) {
      // iOS 13+ with previously granted permission — must still call requestPermission()
      // once per page load, but it returns "granted" instantly without a popup or user gesture.
      console.log('[Compass] Previously granted (localStorage) — calling requestPermission()...');
      DOE.requestPermission().then((result: string) => {
        console.log('[Compass] Re-grant result:', result);
        if (result === 'granted') {
          setPermissionGranted(true);
          attachListener();
        } else {
          // Permission was revoked (e.g. iOS killed WebView overnight) — clear stale flag
          console.warn('[Compass] Re-grant returned:', result, '— clearing stale localStorage flag');
          localStorage.removeItem(COMPASS_GRANTED_KEY);
          setPermissionGranted(false);
        }
      }).catch((e: unknown) => {
        // No user gesture context after WebView restart — clear stale flag so
        // the next Radius toggle tap re-prompts for permission
        console.warn('[Compass] Re-grant failed (no user gesture context):', e);
        localStorage.removeItem(COMPASS_GRANTED_KEY);
        setPermissionGranted(false);
      });
    } else {
      console.log('[Compass] iOS 13+ — waiting for user gesture to request permission');
    }

    return () => {
      if (listenerAttached.current) {
        window.removeEventListener('deviceorientation', handler, true);
        listenerAttached.current = false;
      }
    };
  }, [handler, attachListener]);

  return { heading, headingRef, permissionGranted, requestPermission };
}
