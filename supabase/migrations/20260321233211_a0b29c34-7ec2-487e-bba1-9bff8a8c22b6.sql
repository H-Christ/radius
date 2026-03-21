
-- Add encounter verification settings to events
ALTER TABLE public.events 
ADD COLUMN IF NOT EXISTS require_encounter_verification boolean DEFAULT false;

-- Add verification tracking to proximity_encounters
ALTER TABLE public.proximity_encounters
ADD COLUMN IF NOT EXISTS verified_by_a boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS verified_by_b boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS verified_at timestamptz DEFAULT NULL,
ADD COLUMN IF NOT EXISTS verification_token text DEFAULT NULL,
ADD COLUMN IF NOT EXISTS verification_expires_at timestamptz DEFAULT NULL;

-- Create encounter_verifications table for tracking individual taps
CREATE TABLE IF NOT EXISTS public.encounter_verifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  encounter_id uuid REFERENCES public.proximity_encounters(id) ON DELETE CASCADE NOT NULL,
  user_id uuid NOT NULL,
  verified_at timestamptz NOT NULL DEFAULT now(),
  rssi_at_verification integer,
  created_at timestamptz DEFAULT now()
);

-- Unique constraint: one verification per user per encounter
ALTER TABLE public.encounter_verifications 
ADD CONSTRAINT unique_user_encounter UNIQUE (encounter_id, user_id);

-- Enable RLS
ALTER TABLE public.encounter_verifications ENABLE ROW LEVEL SECURITY;

-- Users can verify encounters they're part of
CREATE POLICY "Users can insert their own verifications"
ON public.encounter_verifications
FOR INSERT TO authenticated
WITH CHECK (
  encounter_verifications.user_id = auth.uid() AND
  encounter_verifications.encounter_id IN (
    SELECT pe.id FROM public.proximity_encounters pe
    WHERE pe.user_a_id = auth.uid() OR pe.user_b_id = auth.uid()
  )
);

-- Users can view their own verifications
CREATE POLICY "Users can view their own verifications"
ON public.encounter_verifications
FOR SELECT TO authenticated
USING (
  encounter_verifications.user_id = auth.uid() OR
  encounter_verifications.encounter_id IN (
    SELECT pe.id FROM public.proximity_encounters pe
    INNER JOIN public.events e ON e.id = pe.event_id
    WHERE e.host_id = auth.uid()
  )
);

-- Function to verify an encounter (mutual bump)
CREATE OR REPLACE FUNCTION public.verify_encounter(
  p_encounter_id uuid,
  p_rssi integer DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  enc record;
  other_verified boolean;
  fn_result jsonb;
  verification_window interval := interval '60 seconds';
BEGIN
  SELECT * INTO enc FROM proximity_encounters WHERE proximity_encounters.id = p_encounter_id;
  
  IF enc IS NULL THEN
    RAISE EXCEPTION 'Encounter not found';
  END IF;
  
  IF enc.user_a_id != auth.uid() AND enc.user_b_id != auth.uid() THEN
    RAISE EXCEPTION 'Not part of this encounter';
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM events WHERE events.id = enc.event_id AND events.require_encounter_verification = true
  ) THEN
    RAISE EXCEPTION 'Verification not required for this event';
  END IF;
  
  INSERT INTO encounter_verifications (encounter_id, user_id, rssi_at_verification)
  VALUES (p_encounter_id, auth.uid(), p_rssi)
  ON CONFLICT (encounter_id, user_id) DO UPDATE SET
    verified_at = now(),
    rssi_at_verification = p_rssi;
  
  SELECT EXISTS (
    SELECT 1 FROM encounter_verifications ev
    WHERE ev.encounter_id = p_encounter_id
      AND ev.user_id != auth.uid()
      AND ev.verified_at > (now() - verification_window)
  ) INTO other_verified;
  
  IF auth.uid() = enc.user_a_id THEN
    UPDATE proximity_encounters SET verified_by_a = true WHERE proximity_encounters.id = p_encounter_id;
  ELSE
    UPDATE proximity_encounters SET verified_by_b = true WHERE proximity_encounters.id = p_encounter_id;
  END IF;
  
  IF other_verified THEN
    UPDATE proximity_encounters 
    SET verified_at = now()
    WHERE proximity_encounters.id = p_encounter_id;
  END IF;
  
  fn_result := jsonb_build_object(
    'verified', true,
    'mutual', other_verified,
    'encounter_id', p_encounter_id
  );
  
  RETURN fn_result;
END;
$$;

-- Allow users to update their own encounter verifications
CREATE POLICY "Users can update their own encounter verifications"
ON public.proximity_encounters
FOR UPDATE TO authenticated
USING (user_a_id = auth.uid() OR user_b_id = auth.uid())
WITH CHECK (user_a_id = auth.uid() OR user_b_id = auth.uid());
