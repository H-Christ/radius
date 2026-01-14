import { useEffect, useRef, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

const PROXIMITY_PING_INTERVAL = 30000; // 30 seconds

/**
 * Hook to maintain proximity status for the current user in an event.
 * Updates last_proximity_at timestamp periodically while user is viewing nearby page.
 * Profiles become invisible 2 minutes after the last proximity ping.
 */
export function useProximity(eventId: string | undefined, participantId: string | undefined) {
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const isActiveRef = useRef(true);

  const updateProximity = useCallback(async () => {
    if (!eventId || !participantId || !isActiveRef.current) return;

    try {
      await supabase
        .from('event_participants')
        .update({ last_proximity_at: new Date().toISOString() })
        .eq('id', participantId);
    } catch (error) {
      console.error('Failed to update proximity:', error);
    }
  }, [eventId, participantId]);

  useEffect(() => {
    if (!eventId || !participantId) return;

    isActiveRef.current = true;

    // Initial ping
    updateProximity();

    // Set up interval for periodic pings
    intervalRef.current = setInterval(updateProximity, PROXIMITY_PING_INTERVAL);

    // Cleanup on unmount or when leaving page
    return () => {
      isActiveRef.current = false;
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [eventId, participantId, updateProximity]);

  // Handle visibility change (tab switch, screen off)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        isActiveRef.current = true;
        updateProximity();
      } else {
        isActiveRef.current = false;
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [updateProximity]);

  return { updateProximity };
}
