
DROP POLICY "Users can join active events" ON public.event_participants;

CREATE POLICY "Users can join active events"
ON public.event_participants
FOR INSERT
TO authenticated
WITH CHECK (
  user_id = auth.uid()
  AND EXISTS (
    SELECT 1 FROM events e
    WHERE e.id = event_participants.event_id AND e.is_active = true
  )
);
