import { useState } from "react";
import { motion } from "framer-motion";
import { Shield, Fingerprint, Info } from "lucide-react";
import { MobileCard } from "@/components/ui/MobileCard";
import { MobileToggle } from "@/components/ui/MobileToggle";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface EncounterVerificationToggleProps {
  eventId: string;
  initialEnabled?: boolean;
  className?: string;
}

export function EncounterVerificationToggle({
  eventId,
  initialEnabled = false,
  className,
}: EncounterVerificationToggleProps) {
  const [enabled, setEnabled] = useState(initialEnabled);
  const [saving, setSaving] = useState(false);

  const handleToggle = async (checked: boolean) => {
    setSaving(true);
    try {
      const { error } = await supabase
        .from("events")
        .update({ require_encounter_verification: checked } as any)
        .eq("id", eventId);

      if (error) throw error;

      setEnabled(checked);
      toast.success(
        checked
          ? "🛡️ Encounter verification enabled! Guests will 'Bump' to confirm real connections."
          : "Encounter verification disabled."
      );
    } catch (err) {
      console.error("Toggle error:", err);
      toast.error("Couldn't update setting. Try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <MobileCard variant="elevated" className={cn("space-y-3", className)}>
      <div className="flex items-start gap-3">
        <motion.div
          className={cn(
            "w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0",
            enabled ? "bg-success/15" : "bg-muted"
          )}
          animate={enabled ? { scale: [1, 1.05, 1] } : {}}
          transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
        >
          <Fingerprint className={cn("w-5 h-5", enabled ? "text-success" : "text-muted-foreground")} />
        </motion.div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold">Bump to Verify™</h3>
            <MobileToggle
              onChange={handleToggle}
              checked={enabled}
              onCheckedChange={handleToggle}
              disabled={saving}
            />
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Guests confirm real encounters with a mutual tap. Prevents fabricated connections and adds a fun interaction.
          </p>
        </div>
      </div>

      {enabled && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="overflow-hidden"
        >
          <div className="flex items-start gap-2 p-3 rounded-xl bg-success/5 border border-success/10">
            <Info className="w-4 h-4 text-success flex-shrink-0 mt-0.5" />
            <div className="text-xs text-muted-foreground space-y-1">
              <p>
                <span className="font-medium text-foreground">How it works:</span> When two people are near each other, they'll see a playful "Bump" button. Both must tap within 60 seconds to verify the encounter.
              </p>
              <p>
                <span className="font-medium text-foreground">Anti-spoof:</span> BLE signal strength is recorded at verification time to confirm physical proximity.
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </MobileCard>
  );
}
