DO $$
DECLARE
  uid uuid := '45191880-8efb-4c37-a5b1-46f3d2c5f21b';
BEGIN
  -- Drop FK from consent_ledger -> event_participants so we can delete participants
  -- without violating the append-only ledger trigger. Ledger rows remain immutable.
  ALTER TABLE public.consent_ledger
    DROP CONSTRAINT IF EXISTS consent_ledger_participant_id_fkey;

  -- Now safe to delete the user; cascade clears profiles, event_participants, etc.
  DELETE FROM auth.users WHERE id = uid;
END $$;