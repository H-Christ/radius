
-- Strengthen can_view_profile_in_proximity to also check viewer consent is not revoked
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
      -- Viewer must have active consent (not revoked)
      AND viewer_ep.consent_granted_at IS NOT NULL
      AND viewer_ep.consent_revoked_at IS NULL
      AND target_ep.user_id = target_user_id
      AND target_ep.checked_in_at IS NOT NULL
      -- Target must not be in ghost mode
      AND vs.ghost_mode = false
      -- Target must have been seen in proximity within last 2 minutes
      AND target_ep.last_proximity_at IS NOT NULL
      AND target_ep.last_proximity_at > (now() - interval '2 minutes')
  )
$$;

-- Strengthen is_event_participant to also require active consent
CREATE OR REPLACE FUNCTION public.is_event_participant(check_event_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.event_participants
    WHERE event_id = check_event_id
      AND user_id = auth.uid()
      AND checked_in_at IS NOT NULL
      AND consent_granted_at IS NOT NULL
      AND consent_revoked_at IS NULL
  )
$$;
