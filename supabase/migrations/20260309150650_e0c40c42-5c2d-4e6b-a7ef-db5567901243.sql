
-- =============================================
-- FIX 1: Convert all RESTRICTIVE policies to PERMISSIVE (the default)
-- =============================================

-- event_participants: drop and recreate
DROP POLICY IF EXISTS "Participants can view others in same event" ON public.event_participants;
DROP POLICY IF EXISTS "Users can join active events" ON public.event_participants;
DROP POLICY IF EXISTS "Users can update their own participation" ON public.event_participants;
DROP POLICY IF EXISTS "Users can delete their own participation" ON public.event_participants;

CREATE POLICY "Participants can view others in same event"
ON public.event_participants FOR SELECT TO authenticated
USING (
  user_id = auth.uid()
  OR (
    is_event_participant(event_id)
    AND NOT EXISTS (
      SELECT 1 FROM public.visibility_settings vs
      WHERE vs.participant_id = event_participants.id AND vs.ghost_mode = true
    )
  )
);

CREATE POLICY "Users can join active events"
ON public.event_participants FOR INSERT TO authenticated
WITH CHECK (
  user_id = auth.uid()
  AND EXISTS (SELECT 1 FROM public.events e WHERE e.id = event_id AND e.is_active = true)
);

-- FIX 2: Restrict UPDATE to only safe columns via a trigger
CREATE POLICY "Users can update their own participation"
ON public.event_participants FOR UPDATE TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete their own participation"
ON public.event_participants FOR DELETE TO authenticated
USING (user_id = auth.uid());

-- FIX 2b: Trigger to prevent users from modifying sensitive columns after initial insert
CREATE OR REPLACE FUNCTION public.protect_participant_sensitive_fields()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Prevent changing checked_in_at after it's been set
  IF OLD.checked_in_at IS NOT NULL AND NEW.checked_in_at IS DISTINCT FROM OLD.checked_in_at THEN
    RAISE EXCEPTION 'Cannot modify checked_in_at after check-in';
  END IF;
  -- Prevent changing consent_granted_at after it's been set
  IF OLD.consent_granted_at IS NOT NULL AND NEW.consent_granted_at IS DISTINCT FROM OLD.consent_granted_at THEN
    RAISE EXCEPTION 'Cannot modify consent_granted_at after consent is granted';
  END IF;
  -- Prevent changing role
  IF NEW.role IS DISTINCT FROM OLD.role THEN
    RAISE EXCEPTION 'Cannot modify role';
  END IF;
  -- Prevent changing user_id
  IF NEW.user_id IS DISTINCT FROM OLD.user_id THEN
    RAISE EXCEPTION 'Cannot modify user_id';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_protect_participant_fields
BEFORE UPDATE ON public.event_participants
FOR EACH ROW
EXECUTE FUNCTION public.protect_participant_sensitive_fields();

-- =============================================
-- Now recreate all other table policies as PERMISSIVE
-- =============================================

-- events
DROP POLICY IF EXISTS "Users can view active events they're part of" ON public.events;
DROP POLICY IF EXISTS "Hosts can manage their events" ON public.events;

CREATE POLICY "Users can view active events they are part of"
ON public.events FOR SELECT TO authenticated
USING (
  is_active = true AND (
    host_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM event_participants WHERE event_id = events.id AND user_id = auth.uid()
    )
  )
);

CREATE POLICY "Hosts can manage their events"
ON public.events FOR ALL TO authenticated
USING (host_id = auth.uid())
WITH CHECK (host_id = auth.uid());

-- profiles
DROP POLICY IF EXISTS "Authenticated users can view profiles within proximity" ON public.profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;

CREATE POLICY "Authenticated users can view profiles within proximity"
ON public.profiles FOR SELECT TO authenticated
USING (id = auth.uid() OR can_view_profile_in_proximity(id));

CREATE POLICY "Users can update their own profile"
ON public.profiles FOR UPDATE TO authenticated
USING (id = auth.uid());

CREATE POLICY "Users can insert their own profile"
ON public.profiles FOR INSERT TO authenticated
WITH CHECK (id = auth.uid());

-- blocks
DROP POLICY IF EXISTS "Users can see if they are blocked" ON public.blocks;
DROP POLICY IF EXISTS "Users can manage their blocks" ON public.blocks;

CREATE POLICY "Users can see if they are blocked"
ON public.blocks FOR SELECT TO authenticated
USING (blocked_id = auth.uid() OR blocker_id = auth.uid());

CREATE POLICY "Users can manage their blocks"
ON public.blocks FOR ALL TO authenticated
USING (blocker_id = auth.uid())
WITH CHECK (blocker_id = auth.uid());

-- consent_ledger
DROP POLICY IF EXISTS "Users can log their own consent" ON public.consent_ledger;
DROP POLICY IF EXISTS "Users can view their own consent history only" ON public.consent_ledger;

CREATE POLICY "Users can log their own consent"
ON public.consent_ledger FOR INSERT TO authenticated
WITH CHECK (participant_id IN (SELECT id FROM event_participants WHERE user_id = auth.uid()));

CREATE POLICY "Users can view their own consent history only"
ON public.consent_ledger FOR SELECT TO authenticated
USING (participant_id IN (SELECT id FROM event_participants WHERE user_id = auth.uid()));

-- visibility_settings
DROP POLICY IF EXISTS "Users can manage their visibility settings" ON public.visibility_settings;

CREATE POLICY "Users can manage their visibility settings"
ON public.visibility_settings FOR ALL TO authenticated
USING (participant_id IN (SELECT id FROM event_participants WHERE user_id = auth.uid()))
WITH CHECK (participant_id IN (SELECT id FROM event_participants WHERE user_id = auth.uid()));

-- guests
DROP POLICY IF EXISTS "Hosts can manage their event guests" ON public.guests;
DROP POLICY IF EXISTS "Guests can view their own record" ON public.guests;

CREATE POLICY "Hosts can manage their event guests"
ON public.guests FOR ALL TO authenticated
USING (event_id IN (SELECT id FROM events WHERE host_id = auth.uid()))
WITH CHECK (event_id IN (SELECT id FROM events WHERE host_id = auth.uid()));

CREATE POLICY "Guests can view their own record"
ON public.guests FOR SELECT TO authenticated
USING (user_id = auth.uid());

-- conversation_starters
DROP POLICY IF EXISTS "Participants can view starters in their events" ON public.conversation_starters;
DROP POLICY IF EXISTS "Users can insert their conversation starters" ON public.conversation_starters;
DROP POLICY IF EXISTS "Users can update their conversation starters" ON public.conversation_starters;
DROP POLICY IF EXISTS "Users can delete their conversation starters" ON public.conversation_starters;

CREATE POLICY "Participants can view starters in their events"
ON public.conversation_starters FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM event_participants ep
    WHERE ep.id = conversation_starters.participant_id
    AND EXISTS (
      SELECT 1 FROM event_participants ep2
      WHERE ep2.event_id = ep.event_id
        AND ep2.user_id = auth.uid()
        AND ep2.checked_in_at IS NOT NULL
        AND ep2.consent_granted_at IS NOT NULL
        AND ep2.consent_revoked_at IS NULL
    )
  )
);

CREATE POLICY "Users can insert their conversation starters"
ON public.conversation_starters FOR INSERT TO authenticated
WITH CHECK (participant_id IN (SELECT id FROM event_participants WHERE user_id = auth.uid()));

CREATE POLICY "Users can update their conversation starters"
ON public.conversation_starters FOR UPDATE TO authenticated
USING (participant_id IN (SELECT id FROM event_participants WHERE user_id = auth.uid()));

CREATE POLICY "Users can delete their conversation starters"
ON public.conversation_starters FOR DELETE TO authenticated
USING (participant_id IN (SELECT id FROM event_participants WHERE user_id = auth.uid()));

-- event_analytics
DROP POLICY IF EXISTS "Hosts can view their event analytics" ON public.event_analytics;
DROP POLICY IF EXISTS "Hosts can manage their event analytics" ON public.event_analytics;

CREATE POLICY "Hosts can view their event analytics"
ON public.event_analytics FOR SELECT TO authenticated
USING (event_id IN (SELECT id FROM events WHERE host_id = auth.uid()));

CREATE POLICY "Hosts can manage their event analytics"
ON public.event_analytics FOR ALL TO authenticated
USING (event_id IN (SELECT id FROM events WHERE host_id = auth.uid()))
WITH CHECK (event_id IN (SELECT id FROM events WHERE host_id = auth.uid()));

-- saved_contacts
DROP POLICY IF EXISTS "Users can delete their saved contacts" ON public.saved_contacts;
DROP POLICY IF EXISTS "Users can update their saved contacts" ON public.saved_contacts;
DROP POLICY IF EXISTS "Users can view their own saved contacts" ON public.saved_contacts;
DROP POLICY IF EXISTS "Users can save contacts" ON public.saved_contacts;

CREATE POLICY "Users can view their own saved contacts"
ON public.saved_contacts FOR SELECT TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "Users can save contacts"
ON public.saved_contacts FOR INSERT TO authenticated
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their saved contacts"
ON public.saved_contacts FOR UPDATE TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "Users can delete their saved contacts"
ON public.saved_contacts FOR DELETE TO authenticated
USING (user_id = auth.uid());
