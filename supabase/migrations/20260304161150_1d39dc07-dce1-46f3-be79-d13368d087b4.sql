
-- Drop the overly broad policy
DROP POLICY IF EXISTS "Authenticated users can lookup events by code to join" ON public.events;

-- Create a SECURITY DEFINER function for targeted event lookup by code
CREATE OR REPLACE FUNCTION public.get_event_by_code(p_code text)
RETURNS TABLE(id uuid, name text, is_active boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT e.id, e.name, e.is_active
  FROM events e
  WHERE e.event_code = p_code AND e.is_active = true
  LIMIT 1;
$$;
