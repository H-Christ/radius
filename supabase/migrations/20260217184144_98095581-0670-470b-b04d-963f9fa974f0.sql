
-- Create a table for users to save interesting people they meet at events
CREATE TABLE public.saved_contacts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  saved_user_id UUID NOT NULL,
  event_id UUID NOT NULL,
  display_name TEXT NOT NULL,
  short_bio TEXT,
  interests TEXT[] DEFAULT '{}'::TEXT[],
  intent TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, saved_user_id, event_id)
);

-- Enable RLS
ALTER TABLE public.saved_contacts ENABLE ROW LEVEL SECURITY;

-- Users can only see their own saved contacts
CREATE POLICY "Users can view their own saved contacts"
ON public.saved_contacts
FOR SELECT
TO authenticated
USING (user_id = auth.uid());

-- Users can save contacts
CREATE POLICY "Users can save contacts"
ON public.saved_contacts
FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());

-- Users can delete their saved contacts
CREATE POLICY "Users can delete their saved contacts"
ON public.saved_contacts
FOR DELETE
TO authenticated
USING (user_id = auth.uid());

-- Users can update their saved contacts (e.g. add notes)
CREATE POLICY "Users can update their saved contacts"
ON public.saved_contacts
FOR UPDATE
TO authenticated
USING (user_id = auth.uid());
