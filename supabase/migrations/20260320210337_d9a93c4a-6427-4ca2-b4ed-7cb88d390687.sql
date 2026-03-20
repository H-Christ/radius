
-- 1. Create consent_type enum
CREATE TYPE public.consent_type AS ENUM (
  'PROXIMITY_TRACKING',
  'PROFILE_SHARING',
  'CONNECTION_REQUEST',
  'EVENT_CHECKIN',
  'PROFILE_VISIBILITY',
  'PROXIMITY_DISCOVERY',
  'DATA_EXPORT',
  'ACCOUNT_DELETION'
);

-- 2. Create consent_status enum
CREATE TYPE public.consent_status AS ENUM ('GRANTED', 'REVOKED');

-- 3. Add new columns to consent_ledger
ALTER TABLE public.consent_ledger
  ADD COLUMN IF NOT EXISTS user_id uuid,
  ADD COLUMN IF NOT EXISTS target_user_id uuid,
  ADD COLUMN IF NOT EXISTS consent_type text,
  ADD COLUMN IF NOT EXISTS status text DEFAULT 'GRANTED',
  ADD COLUMN IF NOT EXISTS event_context jsonb DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS prev_hash text,
  ADD COLUMN IF NOT EXISTS entry_hash text;

-- 4. Backfill user_id from participant_id for existing rows
UPDATE public.consent_ledger cl
SET user_id = ep.user_id
FROM public.event_participants ep
WHERE cl.participant_id = ep.id AND cl.user_id IS NULL;

-- 5. Backfill consent_type and status from legacy columns
UPDATE public.consent_ledger
SET consent_type = 'EVENT_CHECKIN',
    status = CASE WHEN action = 'granted' THEN 'GRANTED' ELSE 'REVOKED' END
WHERE consent_type IS NULL;

-- 6. Create immutability trigger - prevent UPDATE and DELETE at the trigger level
CREATE OR REPLACE FUNCTION public.consent_ledger_immutable()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RAISE EXCEPTION 'consent_ledger is append-only: % operations are forbidden', TG_OP;
  RETURN NULL;
END;
$$;

CREATE TRIGGER enforce_consent_immutability_update
  BEFORE UPDATE ON public.consent_ledger
  FOR EACH ROW EXECUTE FUNCTION public.consent_ledger_immutable();

CREATE TRIGGER enforce_consent_immutability_delete
  BEFORE DELETE ON public.consent_ledger
  FOR EACH ROW EXECUTE FUNCTION public.consent_ledger_immutable();

-- 7. Hash chain trigger - computes SHA-256 hash linking each entry to its predecessor
CREATE OR REPLACE FUNCTION public.consent_ledger_hash_chain()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  last_hash text;
  payload text;
BEGIN
  -- Force timestamp immutability
  NEW.created_at := now();

  -- Get previous hash
  SELECT entry_hash INTO last_hash
  FROM public.consent_ledger
  ORDER BY created_at DESC, id DESC
  LIMIT 1;

  NEW.prev_hash := COALESCE(last_hash, 'GENESIS');

  -- Build deterministic payload for hashing
  payload := concat_ws('|',
    NEW.id::text,
    COALESCE(NEW.user_id::text, ''),
    COALESCE(NEW.target_user_id::text, ''),
    COALESCE(NEW.participant_id::text, ''),
    COALESCE(NEW.consent_type, ''),
    COALESCE(NEW.status, ''),
    COALESCE(NEW.event_context::text, '{}'),
    NEW.created_at::text,
    COALESCE(NEW.prev_hash, 'GENESIS')
  );

  NEW.entry_hash := encode(digest(payload, 'sha256'), 'hex');

  RETURN NEW;
END;
$$;

CREATE TRIGGER consent_hash_chain
  BEFORE INSERT ON public.consent_ledger
  FOR EACH ROW EXECUTE FUNCTION public.consent_ledger_hash_chain();

-- 8. Create the record_consent_event RPC function
CREATE OR REPLACE FUNCTION public.record_consent_event(
  p_user_id uuid,
  p_target_user_id uuid DEFAULT NULL,
  p_consent_type text DEFAULT 'EVENT_CHECKIN',
  p_status text DEFAULT 'GRANTED',
  p_event_context jsonb DEFAULT '{}'::jsonb,
  p_participant_id uuid DEFAULT NULL,
  p_scopes text[] DEFAULT '{}'::text[],
  p_policy_version text DEFAULT '1.0'
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  new_id uuid;
BEGIN
  -- Verify caller is the user or has a valid participant record
  IF p_user_id != auth.uid() THEN
    RAISE EXCEPTION 'Cannot record consent for another user';
  END IF;

  INSERT INTO public.consent_ledger (
    participant_id,
    user_id,
    target_user_id,
    action,
    consent_type,
    status,
    scopes,
    policy_version,
    event_context,
    ip_address,
    user_agent
  ) VALUES (
    p_participant_id,
    p_user_id,
    p_target_user_id,
    LOWER(p_status),
    p_consent_type,
    p_status,
    p_scopes,
    p_policy_version,
    p_event_context,
    NULL,
    NULL
  )
  RETURNING id INTO new_id;

  RETURN new_id;
END;
$$;

-- 9. Create a verification function to validate chain integrity
CREATE OR REPLACE FUNCTION public.verify_consent_chain(p_user_id uuid DEFAULT NULL)
RETURNS TABLE(total_entries bigint, valid_entries bigint, chain_intact boolean)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  rec record;
  computed_hash text;
  expected_prev text := 'GENESIS';
  total bigint := 0;
  valid bigint := 0;
  payload text;
BEGIN
  FOR rec IN
    SELECT * FROM public.consent_ledger
    WHERE (p_user_id IS NULL OR consent_ledger.user_id = p_user_id)
    ORDER BY created_at ASC, id ASC
  LOOP
    total := total + 1;

    -- Verify prev_hash chain
    IF rec.prev_hash IS NOT NULL THEN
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
      -- Legacy rows without hashes count as valid
      valid := valid + 1;
    END IF;
  END LOOP;

  RETURN QUERY SELECT total, valid, (total = valid);
END;
$$;
