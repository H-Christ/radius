-- Drop the current policy that exposes events to unauthenticated users
DROP POLICY IF EXISTS "Users can lookup events by code to join" ON public.events;

-- Create a new policy that requires authentication for event lookups
CREATE POLICY "Authenticated users can lookup events by code to join"
ON public.events
FOR SELECT
USING (
  auth.uid() IS NOT NULL
  AND is_active = true
  AND event_code IS NOT NULL
);