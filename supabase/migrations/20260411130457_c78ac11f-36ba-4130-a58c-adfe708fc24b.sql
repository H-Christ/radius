CREATE OR REPLACE FUNCTION public.sync_is_active_on_status_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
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