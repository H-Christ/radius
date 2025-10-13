-- Create enum types for the app
CREATE TYPE app_role AS ENUM ('host', 'guest', 'admin');
CREATE TYPE visibility_radius AS ENUM ('15ft', '30ft');
CREATE TYPE relation_type AS ENUM ('bride_side', 'groom_side', 'couple_friend', 'family', 'colleague', 'vendor', 'other');

-- Events table
CREATE TABLE public.events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  date TIMESTAMP WITH TIME ZONE NOT NULL,
  venue TEXT,
  host_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  is_active BOOLEAN DEFAULT true,
  post_event_retention_hours INTEGER DEFAULT 24,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Profiles table (extended user data)
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL,
  first_name TEXT,
  phonetic_name TEXT,
  short_bio TEXT,
  photo_url TEXT,
  interests TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Event participants (who's at which event with their role and relation)
CREATE TABLE public.event_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID REFERENCES public.events(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role DEFAULT 'guest',
  relation_to_couple relation_type,
  table_number TEXT,
  checked_in_at TIMESTAMP WITH TIME ZONE,
  consent_granted_at TIMESTAMP WITH TIME ZONE,
  consent_revoked_at TIMESTAMP WITH TIME ZONE,
  is_visible BOOLEAN DEFAULT true,
  visibility_radius visibility_radius DEFAULT '30ft',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(event_id, user_id)
);

-- Consent ledger (audit trail)
CREATE TABLE public.consent_ledger (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_id UUID REFERENCES public.event_participants(id) ON DELETE CASCADE NOT NULL,
  action TEXT NOT NULL, -- 'granted', 'revoked', 'modified'
  scopes TEXT[] DEFAULT '{}', -- what they consented to
  policy_version TEXT DEFAULT '1.0',
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Visibility settings (field-level privacy controls)
CREATE TABLE public.visibility_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_id UUID REFERENCES public.event_participants(id) ON DELETE CASCADE NOT NULL,
  show_full_name BOOLEAN DEFAULT true,
  show_bio BOOLEAN DEFAULT true,
  show_interests BOOLEAN DEFAULT true,
  show_table BOOLEAN DEFAULT true,
  show_relation BOOLEAN DEFAULT true,
  show_photo BOOLEAN DEFAULT true,
  respect_mode BOOLEAN DEFAULT false, -- reduces screen glare/interaction
  ghost_mode BOOLEAN DEFAULT false, -- hide from non-mutuals
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(participant_id)
);

-- Blocks table (safety feature)
CREATE TABLE public.blocks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  blocker_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  blocked_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  event_id UUID REFERENCES public.events(id) ON DELETE CASCADE,
  reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(blocker_id, blocked_id, event_id)
);

-- Conversation starters (generated from interests)
CREATE TABLE public.conversation_starters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_id UUID REFERENCES public.event_participants(id) ON DELETE CASCADE NOT NULL,
  starter_text TEXT NOT NULL,
  based_on_interest TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consent_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.visibility_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversation_starters ENABLE ROW LEVEL SECURITY;

-- RLS Policies for events
CREATE POLICY "Users can view active events they're part of"
  ON public.events FOR SELECT
  USING (
    is_active = true AND (
      host_id = auth.uid() OR
      EXISTS (
        SELECT 1 FROM public.event_participants
        WHERE event_id = events.id AND user_id = auth.uid()
      )
    )
  );

CREATE POLICY "Hosts can manage their events"
  ON public.events FOR ALL
  USING (host_id = auth.uid());

-- RLS Policies for profiles
CREATE POLICY "Users can view their own profile"
  ON public.profiles FOR SELECT
  USING (id = auth.uid());

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING (id = auth.uid());

CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (id = auth.uid());

-- RLS Policies for event_participants
CREATE POLICY "Participants can view others in same event"
  ON public.event_participants FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.event_participants ep
      WHERE ep.event_id = event_participants.event_id
      AND ep.user_id = auth.uid()
      AND ep.checked_in_at IS NOT NULL
    )
  );

CREATE POLICY "Users can manage their own participation"
  ON public.event_participants FOR ALL
  USING (user_id = auth.uid());

-- RLS Policies for visibility_settings
CREATE POLICY "Users can manage their visibility settings"
  ON public.visibility_settings FOR ALL
  USING (
    participant_id IN (
      SELECT id FROM public.event_participants WHERE user_id = auth.uid()
    )
  );

-- RLS Policies for blocks
CREATE POLICY "Users can manage their blocks"
  ON public.blocks FOR ALL
  USING (blocker_id = auth.uid());

CREATE POLICY "Users can see if they are blocked"
  ON public.blocks FOR SELECT
  USING (blocked_id = auth.uid() OR blocker_id = auth.uid());

-- RLS Policies for conversation_starters
CREATE POLICY "Participants can view starters in their events"
  ON public.conversation_starters FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.event_participants ep
      WHERE ep.id = conversation_starters.participant_id
      AND EXISTS (
        SELECT 1 FROM public.event_participants ep2
        WHERE ep2.event_id = ep.event_id AND ep2.user_id = auth.uid()
      )
    )
  );

-- Trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_events_updated_at
  BEFORE UPDATE ON public.events
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_event_participants_updated_at
  BEFORE UPDATE ON public.event_participants
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_visibility_settings_updated_at
  BEFORE UPDATE ON public.visibility_settings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to auto-create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name, first_name)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'display_name', 'Guest'),
    COALESCE(NEW.raw_user_meta_data->>'first_name', '')
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();