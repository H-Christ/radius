-- Fix blocks table: Add WITH CHECK for INSERT
DROP POLICY IF EXISTS "Users can manage their blocks" ON public.blocks;

CREATE POLICY "Users can manage their blocks"
ON public.blocks
FOR ALL
TO authenticated
USING (blocker_id = auth.uid())
WITH CHECK (blocker_id = auth.uid());

-- Fix consent_ledger: Already secure (INSERT only, no UPDATE/DELETE)
-- Note: IP addresses are stored by design for audit/compliance purposes

-- Fix conversation_starters: Add missing INSERT/UPDATE/DELETE policies
-- Users should only manage their own conversation starters
CREATE POLICY "Users can insert their conversation starters"
ON public.conversation_starters
FOR INSERT
TO authenticated
WITH CHECK (
  participant_id IN (
    SELECT id FROM event_participants WHERE user_id = auth.uid()
  )
);

CREATE POLICY "Users can update their conversation starters"
ON public.conversation_starters
FOR UPDATE
TO authenticated
USING (
  participant_id IN (
    SELECT id FROM event_participants WHERE user_id = auth.uid()
  )
);

CREATE POLICY "Users can delete their conversation starters"
ON public.conversation_starters
FOR DELETE
TO authenticated
USING (
  participant_id IN (
    SELECT id FROM event_participants WHERE user_id = auth.uid()
  )
);

-- Fix visibility_settings: Add WITH CHECK condition
DROP POLICY IF EXISTS "Users can manage their visibility settings" ON public.visibility_settings;

CREATE POLICY "Users can manage their visibility settings"
ON public.visibility_settings
FOR ALL
TO authenticated
USING (
  participant_id IN (
    SELECT id FROM event_participants WHERE user_id = auth.uid()
  )
)
WITH CHECK (
  participant_id IN (
    SELECT id FROM event_participants WHERE user_id = auth.uid()
  )
);

-- Fix events table: Add WITH CHECK for hosts
DROP POLICY IF EXISTS "Hosts can manage their events" ON public.events;

CREATE POLICY "Hosts can manage their events"
ON public.events
FOR ALL
TO authenticated
USING (host_id = auth.uid())
WITH CHECK (host_id = auth.uid());

-- Fix event_participants: Add WITH CHECK condition
DROP POLICY IF EXISTS "Users can manage their own participation" ON public.event_participants;

CREATE POLICY "Users can manage their own participation"
ON public.event_participants
FOR ALL
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());