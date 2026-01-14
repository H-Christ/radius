-- Drop and recreate profiles SELECT policy with explicit authentication requirement
DROP POLICY IF EXISTS "Authenticated users can view profiles within proximity" ON public.profiles;

-- Create new policy explicitly requiring authentication
CREATE POLICY "Authenticated users can view profiles within proximity"
ON public.profiles
FOR SELECT
TO authenticated
USING (
  (id = auth.uid()) OR can_view_profile_in_proximity(id)
);