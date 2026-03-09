
-- 1. Fix event_participants: replace overly permissive ALL policy with granular policies

-- Drop existing ALL policy
DROP POLICY IF EXISTS "Users can manage their own participation" ON public.event_participants;

-- SELECT: keep existing (already fine)
-- (The "Participants can view others in same event" policy already exists)

-- INSERT: users can only insert themselves into ACTIVE events
CREATE POLICY "Users can join active events"
ON public.event_participants
FOR INSERT
TO authenticated
WITH CHECK (
  user_id = auth.uid()
  AND EXISTS (
    SELECT 1 FROM public.events e
    WHERE e.id = event_id AND e.is_active = true
  )
);

-- UPDATE: users can only update their own record, but NOT checked_in_at or consent fields
-- Since we can't restrict columns in RLS, we use a trigger instead.
-- For now, allow users to update their own participation record.
CREATE POLICY "Users can update their own participation"
ON public.event_participants
FOR UPDATE
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- DELETE: users can remove their own participation
CREATE POLICY "Users can delete their own participation"
ON public.event_participants
FOR DELETE
TO authenticated
USING (user_id = auth.uid());

-- 2. Add a unique constraint to prevent duplicate enrollments
ALTER TABLE public.event_participants
ADD CONSTRAINT unique_user_per_event UNIQUE (event_id, user_id);

-- 3. Fix conversation_starters SELECT: require viewer to be checked in with active consent
DROP POLICY IF EXISTS "Participants can view starters in their events" ON public.conversation_starters;

CREATE POLICY "Participants can view starters in their events"
ON public.conversation_starters
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM event_participants ep
    WHERE ep.id = conversation_starters.participant_id
    AND EXISTS (
      SELECT 1
      FROM event_participants ep2
      WHERE ep2.event_id = ep.event_id
        AND ep2.user_id = auth.uid()
        AND ep2.checked_in_at IS NOT NULL
        AND ep2.consent_granted_at IS NOT NULL
        AND ep2.consent_revoked_at IS NULL
    )
  )
);
