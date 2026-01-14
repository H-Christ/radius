-- Fix blocks table RLS policies - require authentication
DROP POLICY IF EXISTS "Users can manage their blocks" ON public.blocks;
DROP POLICY IF EXISTS "Users can see if they are blocked" ON public.blocks;

CREATE POLICY "Users can manage their blocks"
ON public.blocks
FOR ALL
TO authenticated
USING (blocker_id = auth.uid());

CREATE POLICY "Users can see if they are blocked"
ON public.blocks
FOR SELECT
TO authenticated
USING ((blocked_id = auth.uid()) OR (blocker_id = auth.uid()));

-- Fix consent_ledger table RLS policies - require authentication
DROP POLICY IF EXISTS "Users can log their own consent" ON public.consent_ledger;
DROP POLICY IF EXISTS "Users can view their consent history" ON public.consent_ledger;

CREATE POLICY "Users can log their own consent"
ON public.consent_ledger
FOR INSERT
TO authenticated
WITH CHECK (
  participant_id IN (
    SELECT event_participants.id
    FROM event_participants
    WHERE event_participants.user_id = auth.uid()
  )
);

CREATE POLICY "Users can view their consent history"
ON public.consent_ledger
FOR SELECT
TO authenticated
USING (
  participant_id IN (
    SELECT event_participants.id
    FROM event_participants
    WHERE event_participants.user_id = auth.uid()
  )
);

-- Create helper function to avoid infinite recursion in event_participants
CREATE OR REPLACE FUNCTION public.is_event_participant(check_event_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.event_participants
    WHERE event_id = check_event_id
      AND user_id = auth.uid()
      AND checked_in_at IS NOT NULL
  )
$$;

-- Fix event_participants RLS policies - require authentication and use helper function
DROP POLICY IF EXISTS "Participants can view others in same event" ON public.event_participants;
DROP POLICY IF EXISTS "Users can manage their own participation" ON public.event_participants;

CREATE POLICY "Participants can view others in same event"
ON public.event_participants
FOR SELECT
TO authenticated
USING (
  (user_id = auth.uid()) OR is_event_participant(event_id)
);

CREATE POLICY "Users can manage their own participation"
ON public.event_participants
FOR ALL
TO authenticated
USING (user_id = auth.uid());

-- Fix events table RLS policies - require authentication
DROP POLICY IF EXISTS "Hosts can manage their events" ON public.events;
DROP POLICY IF EXISTS "Users can view active events they're part of" ON public.events;

CREATE POLICY "Hosts can manage their events"
ON public.events
FOR ALL
TO authenticated
USING (host_id = auth.uid());

CREATE POLICY "Users can view active events they're part of"
ON public.events
FOR SELECT
TO authenticated
USING (
  (is_active = true) AND (
    (host_id = auth.uid()) OR 
    (EXISTS (
      SELECT 1
      FROM event_participants
      WHERE event_participants.event_id = events.id 
        AND event_participants.user_id = auth.uid()
    ))
  )
);

-- Fix visibility_settings table RLS policies - require authentication
DROP POLICY IF EXISTS "Users can manage their visibility settings" ON public.visibility_settings;

CREATE POLICY "Users can manage their visibility settings"
ON public.visibility_settings
FOR ALL
TO authenticated
USING (
  participant_id IN (
    SELECT event_participants.id
    FROM event_participants
    WHERE event_participants.user_id = auth.uid()
  )
);

-- Fix conversation_starters table RLS policies - require authentication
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
      )
  )
);