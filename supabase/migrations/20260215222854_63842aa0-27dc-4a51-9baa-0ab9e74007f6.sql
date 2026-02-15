
-- Add event type enum
CREATE TYPE public.event_type AS ENUM ('wedding', 'conference', 'social', 'custom');

-- Add event status enum
CREATE TYPE public.event_status AS ENUM ('draft', 'pre_event', 'live', 'wrapped', 'archived');

-- Add invite status enum
CREATE TYPE public.invite_status AS ENUM ('pending', 'sent', 'delivered', 'opened', 'downloaded', 'joined');

-- Add invite channel enum
CREATE TYPE public.invite_channel AS ENUM ('sms', 'email', 'in_app', 'link');

-- Add guest source enum
CREATE TYPE public.guest_source AS ENUM ('linkedin', 'instagram', 'facebook', 'csv', 'manual');

-- Extend events table with host features
ALTER TABLE public.events
  ADD COLUMN IF NOT EXISTS event_type public.event_type DEFAULT 'social',
  ADD COLUMN IF NOT EXISTS status public.event_status DEFAULT 'draft',
  ADD COLUMN IF NOT EXISTS description text,
  ADD COLUMN IF NOT EXISTS theme_config jsonb DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS share_url text,
  ADD COLUMN IF NOT EXISTS qr_code_url text,
  ADD COLUMN IF NOT EXISTS end_date timestamp with time zone,
  ADD COLUMN IF NOT EXISTS location_address text,
  ADD COLUMN IF NOT EXISTS location_lat double precision,
  ADD COLUMN IF NOT EXISTS location_lng double precision;

-- Add check constraint for description length
ALTER TABLE public.events ADD CONSTRAINT events_description_length CHECK (char_length(description) <= 280);
-- Add check constraint for name length  
ALTER TABLE public.events ADD CONSTRAINT events_name_length CHECK (char_length(name) <= 60);

-- Create guests table
CREATE TABLE public.guests (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  first_name text,
  last_name text,
  email text,
  phone text,
  source public.guest_source NOT NULL DEFAULT 'manual',
  source_profile_id text,
  tags text[] DEFAULT '{}',
  invite_status public.invite_status DEFAULT 'pending',
  invite_channel public.invite_channel,
  invite_message text,
  invited_at timestamp with time zone,
  joined_at timestamp with time zone,
  check_in_time timestamp with time zone,
  notes text,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  -- At least one contact method
  CONSTRAINT guest_has_contact CHECK (email IS NOT NULL OR phone IS NOT NULL OR source != 'manual')
);

-- Create event_analytics table
CREATE TABLE public.event_analytics (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE UNIQUE,
  total_invited integer DEFAULT 0,
  total_joined integer DEFAULT 0,
  total_checked_in integer DEFAULT 0,
  connections_made integer DEFAULT 0,
  cross_group_connections integer DEFAULT 0,
  avg_proximity_to_first_view float DEFAULT 0,
  nps_score float,
  generated_at timestamp with time zone DEFAULT now(),
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Enable RLS on new tables
ALTER TABLE public.guests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_analytics ENABLE ROW LEVEL SECURITY;

-- Guests RLS: hosts can manage guests for their events
CREATE POLICY "Hosts can manage their event guests"
ON public.guests
FOR ALL
TO authenticated
USING (
  event_id IN (
    SELECT id FROM public.events WHERE host_id = auth.uid()
  )
)
WITH CHECK (
  event_id IN (
    SELECT id FROM public.events WHERE host_id = auth.uid()
  )
);

-- Guests can view their own record
CREATE POLICY "Guests can view their own record"
ON public.guests
FOR SELECT
TO authenticated
USING (user_id = auth.uid());

-- Event analytics RLS: hosts can view their event analytics
CREATE POLICY "Hosts can view their event analytics"
ON public.event_analytics
FOR SELECT
TO authenticated
USING (
  event_id IN (
    SELECT id FROM public.events WHERE host_id = auth.uid()
  )
);

-- Hosts can manage analytics for their events
CREATE POLICY "Hosts can manage their event analytics"
ON public.event_analytics
FOR ALL
TO authenticated
USING (
  event_id IN (
    SELECT id FROM public.events WHERE host_id = auth.uid()
  )
)
WITH CHECK (
  event_id IN (
    SELECT id FROM public.events WHERE host_id = auth.uid()
  )
);

-- Triggers for updated_at
CREATE TRIGGER update_guests_updated_at
BEFORE UPDATE ON public.guests
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_event_analytics_updated_at
BEFORE UPDATE ON public.event_analytics
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Generate unique share URL slug function
CREATE OR REPLACE FUNCTION public.generate_share_slug()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.share_url IS NULL THEN
    NEW.share_url := lower(regexp_replace(NEW.name, '[^a-zA-Z0-9]+', '-', 'g')) || '-' || substr(NEW.id::text, 1, 8);
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER generate_event_share_slug
BEFORE INSERT ON public.events
FOR EACH ROW
EXECUTE FUNCTION public.generate_share_slug();
