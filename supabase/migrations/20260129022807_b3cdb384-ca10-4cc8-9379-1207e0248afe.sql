-- Allow authenticated users to lookup active events by event_code for joining
-- This is needed so users can join events before becoming participants
CREATE POLICY "Users can lookup events by code to join"
ON public.events
FOR SELECT
USING (
  is_active = true 
  AND event_code IS NOT NULL
);