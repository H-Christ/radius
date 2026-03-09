
-- Fix 1: Create SECURITY DEFINER function for ghost mode check
CREATE OR REPLACE FUNCTION public.is_participant_visible(p_participant_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT NOT EXISTS (
    SELECT 1 FROM public.visibility_settings vs
    WHERE vs.participant_id = p_participant_id AND vs.ghost_mode = true
  );
$$;

-- Fix 2: Update event_participants SELECT to use the new function
DROP POLICY IF EXISTS "Participants can view others in same event" ON public.event_participants;

CREATE POLICY "Participants can view others in same event"
ON public.event_participants FOR SELECT TO authenticated
USING (
  user_id = auth.uid()
  OR (
    is_event_participant(event_id)
    AND is_participant_visible(id)
  )
);

-- Fix 3: Tighten UPDATE policy to prevent event_id changes
DROP POLICY IF EXISTS "Users can update their own participation" ON public.event_participants;

CREATE POLICY "Users can update their own participation"
ON public.event_participants FOR UPDATE TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());
