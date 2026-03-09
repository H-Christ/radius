
-- Fix 1: Add target consent check to can_view_profile_in_proximity
CREATE OR REPLACE FUNCTION public.can_view_profile_in_proximity(target_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM event_participants viewer_ep
    INNER JOIN event_participants target_ep 
      ON viewer_ep.event_id = target_ep.event_id
    INNER JOIN visibility_settings vs 
      ON vs.participant_id = target_ep.id
    WHERE 
      viewer_ep.user_id = auth.uid()
      AND viewer_ep.checked_in_at IS NOT NULL
      AND viewer_ep.consent_granted_at IS NOT NULL
      AND viewer_ep.consent_revoked_at IS NULL
      AND target_ep.user_id = target_user_id
      AND target_ep.checked_in_at IS NOT NULL
      AND target_ep.consent_granted_at IS NOT NULL
      AND target_ep.consent_revoked_at IS NULL
      AND vs.ghost_mode = false
      AND target_ep.last_proximity_at IS NOT NULL
      AND target_ep.last_proximity_at > (now() - interval '2 minutes')
  )
$$;

-- Fix 2: Restrict INSERT role to 'guest' only
DROP POLICY IF EXISTS "Users can join active events" ON public.event_participants;

CREATE POLICY "Users can join active events"
ON public.event_participants FOR INSERT TO authenticated
WITH CHECK (
  user_id = auth.uid()
  AND (role = 'guest' OR role IS NULL)
  AND EXISTS (SELECT 1 FROM public.events e WHERE e.id = event_id AND e.is_active = true)
);
