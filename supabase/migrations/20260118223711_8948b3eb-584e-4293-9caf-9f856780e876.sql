-- Fix consent_ledger: Restrict SELECT to only user's own consent records
-- This prevents users from seeing other participants' IP addresses and user agents

DROP POLICY IF EXISTS "Users can view their consent history" ON public.consent_ledger;

CREATE POLICY "Users can view their own consent history only"
ON public.consent_ledger
FOR SELECT
TO authenticated
USING (
  participant_id IN (
    SELECT id FROM public.event_participants WHERE user_id = auth.uid()
  )
);