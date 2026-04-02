CREATE OR REPLACE FUNCTION public.can_join_active_event(p_event_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.events e
    WHERE e.id = p_event_id
      AND e.is_active = true
  )
$$;

DROP POLICY IF EXISTS "Users can join active events" ON public.event_participants;

CREATE POLICY "Users can join active events"
ON public.event_participants
FOR INSERT
TO authenticated
WITH CHECK (
  user_id = auth.uid()
  AND public.can_join_active_event(event_id)
);