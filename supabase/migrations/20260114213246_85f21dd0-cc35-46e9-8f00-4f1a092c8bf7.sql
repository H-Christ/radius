-- Ensure RLS is enabled on profiles table
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Drop redundant policy (the proximity policy already covers own profile access)
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;

-- Verify the main SELECT policy exists and requires auth
-- (already created, but this ensures it's correct)
DROP POLICY IF EXISTS "Event participants can view profiles within proximity" ON public.profiles;

CREATE POLICY "Event participants can view profiles within proximity"
ON public.profiles
FOR SELECT
TO authenticated
USING ((id = auth.uid()) OR can_view_profile_in_proximity(id));