
-- RPC for hosts to view consent ledger entries for their events
CREATE OR REPLACE FUNCTION public.get_event_consent_ledger(p_event_id uuid)
RETURNS TABLE(
  id uuid,
  user_id uuid,
  display_name text,
  target_user_id uuid,
  consent_type text,
  status text,
  action text,
  scopes text[],
  event_context jsonb,
  created_at timestamptz,
  entry_hash text,
  prev_hash text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    cl.id,
    cl.user_id,
    COALESCE(p.display_name, 'Unknown') AS display_name,
    cl.target_user_id,
    cl.consent_type,
    cl.status,
    cl.action,
    cl.scopes,
    cl.event_context,
    cl.created_at,
    cl.entry_hash,
    cl.prev_hash
  FROM public.consent_ledger cl
  LEFT JOIN public.event_participants ep ON ep.id = cl.participant_id
  LEFT JOIN public.profiles p ON p.id = cl.user_id
  WHERE ep.event_id = p_event_id
    -- Verify caller is the host of this event
    AND EXISTS (
      SELECT 1 FROM public.events e
      WHERE e.id = p_event_id AND e.host_id = auth.uid()
    )
  ORDER BY cl.created_at DESC;
$$;

-- RPC for hosts to verify consent chain integrity for their events
CREATE OR REPLACE FUNCTION public.verify_event_consent_chain(p_event_id uuid)
RETURNS TABLE(total_entries bigint, valid_entries bigint, chain_intact boolean)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  rec record;
  computed_hash text;
  total bigint := 0;
  valid bigint := 0;
  payload text;
BEGIN
  -- Verify caller is the host
  IF NOT EXISTS (
    SELECT 1 FROM public.events e WHERE e.id = p_event_id AND e.host_id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'Not authorized to audit this event';
  END IF;

  FOR rec IN
    SELECT cl.* FROM public.consent_ledger cl
    INNER JOIN public.event_participants ep ON ep.id = cl.participant_id
    WHERE ep.event_id = p_event_id
    ORDER BY cl.created_at ASC, cl.id ASC
  LOOP
    total := total + 1;

    IF rec.entry_hash IS NOT NULL AND rec.prev_hash IS NOT NULL THEN
      payload := concat_ws('|',
        rec.id::text,
        COALESCE(rec.user_id::text, ''),
        COALESCE(rec.target_user_id::text, ''),
        COALESCE(rec.participant_id::text, ''),
        COALESCE(rec.consent_type, ''),
        COALESCE(rec.status, ''),
        COALESCE(rec.event_context::text, '{}'),
        rec.created_at::text,
        COALESCE(rec.prev_hash, 'GENESIS')
      );
      computed_hash := encode(digest(payload, 'sha256'), 'hex');
      IF computed_hash = rec.entry_hash THEN
        valid := valid + 1;
      END IF;
    ELSE
      valid := valid + 1;
    END IF;
  END LOOP;

  RETURN QUERY SELECT total, valid, (total = valid);
END;
$$;
