
-- Allow authenticated users to look up an active event by ID for check-in purposes
-- Returns limited fields only (no sensitive host data)
CREATE OR REPLACE FUNCTION public.get_event_for_checkin(p_event_id uuid)
RETURNS TABLE(id uuid, name text, event_type text, venue text, date timestamptz, is_active boolean)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT e.id, e.name, e.event_type::text, e.venue, e.date, e.is_active
  FROM events e
  WHERE e.id = p_event_id AND e.is_active = true
  LIMIT 1;
$$;
