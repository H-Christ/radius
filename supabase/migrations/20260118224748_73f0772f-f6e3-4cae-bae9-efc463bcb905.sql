-- Add event_code column for short join codes
ALTER TABLE public.events
ADD COLUMN event_code TEXT UNIQUE;

-- Create index for fast lookups
CREATE INDEX idx_events_event_code ON public.events(event_code);

-- Add check constraint for 6-character alphanumeric codes
ALTER TABLE public.events
ADD CONSTRAINT event_code_format CHECK (event_code ~ '^[A-Z0-9]{6}$');