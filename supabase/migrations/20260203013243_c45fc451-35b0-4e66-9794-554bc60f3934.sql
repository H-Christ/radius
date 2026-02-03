-- Drop existing SELECT policy to replace with a more explicit one
DROP POLICY IF EXISTS "Users can view their own consent history only" ON public.consent_ledger;

-- Create a stronger policy that explicitly ensures users can only view their OWN consent records
-- This protects IP addresses and user agents from being exposed to other event participants
CREATE POLICY "Users can view their own consent history only"
ON public.consent_ledger
FOR SELECT
TO authenticated
USING (
  participant_id IN (
    SELECT id
    FROM event_participants
    WHERE user_id = auth.uid()
  )
);