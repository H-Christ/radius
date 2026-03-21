import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

export function useEncounterVerification(eventId: string | undefined) {
  const [verificationRequired, setVerificationRequired] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!eventId) return;

    const fetchSetting = async () => {
      try {
        const { data, error } = await supabase
          .from("events")
          .select("require_encounter_verification")
          .eq("id", eventId)
          .single();

        if (!error && data) {
          setVerificationRequired((data as any).require_encounter_verification ?? false);
        }
      } catch {
        // Fail silently
      } finally {
        setLoading(false);
      }
    };

    fetchSetting();
  }, [eventId]);

  return { verificationRequired, loading };
}
