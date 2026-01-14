-- Add last_proximity_at column to track when user was last detected in radius
ALTER TABLE public.event_participants 
ADD COLUMN last_proximity_at timestamp with time zone DEFAULT NULL;

-- Create index for efficient proximity queries
CREATE INDEX idx_event_participants_proximity 
ON public.event_participants(event_id, last_proximity_at) 
WHERE last_proximity_at IS NOT NULL;

-- Drop existing profile SELECT policies
DROP POLICY IF EXISTS "Event participants can view each other's profiles" ON public.profiles;
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;

-- Recreate policy: Users can always view their own profile
CREATE POLICY "Users can view their own profile"
ON public.profiles
FOR SELECT
USING (id = auth.uid());

-- Create security definer function to check proximity-based access
CREATE OR REPLACE FUNCTION public.can_view_profile_in_proximity(target_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    -- Find events where both the viewer and target are checked in
    SELECT 1
    FROM event_participants viewer_ep
    INNER JOIN event_participants target_ep 
      ON viewer_ep.event_id = target_ep.event_id
    INNER JOIN visibility_settings vs 
      ON vs.participant_id = target_ep.id
    WHERE 
      viewer_ep.user_id = auth.uid()
      AND viewer_ep.checked_in_at IS NOT NULL
      AND target_ep.user_id = target_user_id
      AND target_ep.checked_in_at IS NOT NULL
      -- Target must not be in ghost mode
      AND vs.ghost_mode = false
      -- Target must have been seen in proximity within last 2 minutes
      AND target_ep.last_proximity_at IS NOT NULL
      AND target_ep.last_proximity_at > (now() - interval '2 minutes')
  )
$$;

-- Create new proximity-aware RLS policy for viewing other profiles
CREATE POLICY "Event participants can view profiles within proximity"
ON public.profiles
FOR SELECT
USING (
  id = auth.uid() 
  OR public.can_view_profile_in_proximity(id)
);