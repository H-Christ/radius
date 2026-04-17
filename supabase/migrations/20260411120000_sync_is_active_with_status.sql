-- Automatically sync is_active when event status changes.
-- Wrapping or archiving an event sets is_active = false.
-- Going live or re-opening sets is_active = true.

CREATE OR REPLACE FUNCTION public.sync_is_active_on_status_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  IF NEW.status IS DISTINCT FROM OLD.status THEN
    IF NEW.status IN ('wrapped', 'archived') THEN
      NEW.is_active := false;
    ELSIF NEW.status IN ('live', 'pre_event') THEN
      NEW.is_active := true;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_sync_is_active_on_status ON public.events;

CREATE TRIGGER trg_sync_is_active_on_status
  BEFORE UPDATE ON public.events
  FOR EACH ROW
  EXECUTE FUNCTION public.sync_is_active_on_status_change();
