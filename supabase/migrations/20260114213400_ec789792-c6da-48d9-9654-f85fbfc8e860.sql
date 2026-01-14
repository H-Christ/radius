-- Drop existing SELECT policies to recreate with proper authentication
DROP POLICY IF EXISTS "Event participants can view profiles within proximity" ON public.profiles;
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Event participants can view each other's profiles" ON public.profiles;

-- Create authenticated-only SELECT policy using proximity function
CREATE POLICY "Authenticated users can view profiles within proximity"
ON public.profiles
FOR SELECT
TO authenticated
USING (
  (id = auth.uid()) OR can_view_profile_in_proximity(id)
);