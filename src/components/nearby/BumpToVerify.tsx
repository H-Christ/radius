import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Fingerprint, Sparkles, Check, Zap } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface BumpToVerifyProps {
  encounterId: string;
  otherPersonName: string;
  rssi?: number;
  onVerified?: (mutual: boolean) => void;
  className?: string;
}

type BumpState = "idle" | "pressing" | "sent" | "mutual" | "celebrating";

export function BumpToVerify({
  encounterId,
  otherPersonName,
  rssi,
  onVerified,
  className,
}: BumpToVerifyProps) {
  const [state, setState] = useState<BumpState>("idle");
  const [ripples, setRipples] = useState<number[]>([]);

  const handleBump = useCallback(async () => {
    if (state === "sent" || state === "mutual" || state === "celebrating") return;

    setState("pressing");

    // Add ripple effect
    const rippleId = Date.now();
    setRipples((prev) => [...prev, rippleId]);
    setTimeout(() => setRipples((prev) => prev.filter((r) => r !== rippleId)), 1000);

    try {
      const { data, error } = await supabase.rpc("verify_encounter", {
        p_encounter_id: encounterId,
        p_rssi: rssi ?? undefined,
      });

      if (error) throw error;

      const result = data as { verified: boolean; mutual: boolean };

      if (result.mutual) {
        setState("celebrating");
        toast.success(`🎉 Verified connection with ${otherPersonName}!`, {
          description: "This encounter is now confirmed authentic.",
        });
        setTimeout(() => setState("mutual"), 2000);
        onVerified?.(true);
      } else {
        setState("sent");
        toast("👋 Bump sent!", {
          description: `Waiting for ${otherPersonName} to bump back...`,
        });
        onVerified?.(false);
      }
    } catch (err: any) {
      console.error("Verification error:", err);
      setState("idle");
      if (err?.message?.includes("not required")) {
        // Silently ignore - verification not enabled
      } else {
        toast.error("Couldn't verify right now. Try again!");
      }
    }
  }, [encounterId, rssi, otherPersonName, onVerified, state]);

  const stateConfig = {
    idle: {
      icon: Fingerprint,
      label: "Bump to Verify",
      sublabel: "Tap to confirm you met",
      bg: "bg-primary/10 border-primary/20",
      iconColor: "text-primary",
      pulse: true,
    },
    pressing: {
      icon: Zap,
      label: "Bumping...",
      sublabel: "Sending verification",
      bg: "bg-primary/20 border-primary/40",
      iconColor: "text-primary",
      pulse: false,
    },
    sent: {
      icon: Sparkles,
      label: "Bump Sent! ✨",
      sublabel: `Waiting for ${otherPersonName}...`,
      bg: "bg-warning/10 border-warning/30",
      iconColor: "text-warning",
      pulse: true,
    },
    mutual: {
      icon: Check,
      label: "Verified! 🤝",
      sublabel: "Authentic encounter confirmed",
      bg: "bg-success/10 border-success/30",
      iconColor: "text-success",
      pulse: false,
    },
    celebrating: {
      icon: Sparkles,
      label: "Connection Verified!",
      sublabel: "🎉",
      bg: "bg-success/20 border-success/40",
      iconColor: "text-success",
      pulse: false,
    },
  };

  const config = stateConfig[state];
  const Icon = config.icon;

  return (
    <div className={cn("relative", className)}>
      {/* Ripple effects */}
      <AnimatePresence>
        {ripples.map((id) => (
          <motion.div
            key={id}
            className="absolute inset-0 rounded-2xl border-2 border-primary/30"
            initial={{ scale: 0.8, opacity: 0.8 }}
            animate={{ scale: 1.4, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          />
        ))}
      </AnimatePresence>

      {/* Celebration particles */}
      <AnimatePresence>
        {state === "celebrating" && (
          <>
            {[...Array(6)].map((_, i) => (
              <motion.div
                key={`particle-${i}`}
                className="absolute w-2 h-2 rounded-full bg-success"
                style={{
                  left: "50%",
                  top: "50%",
                }}
                initial={{ scale: 0, x: 0, y: 0 }}
                animate={{
                  scale: [0, 1.5, 0],
                  x: Math.cos((i * Math.PI * 2) / 6) * 50,
                  y: Math.sin((i * Math.PI * 2) / 6) * 50,
                }}
                transition={{ duration: 0.8, delay: i * 0.05, ease: "easeOut" }}
              />
            ))}
          </>
        )}
      </AnimatePresence>

      <motion.button
        onClick={handleBump}
        disabled={state === "mutual" || state === "celebrating"}
        className={cn(
          "relative w-full flex items-center gap-3 px-4 py-3 rounded-2xl border-2 transition-colors",
          "active:scale-[0.96] disabled:opacity-100",
          config.bg
        )}
        whileTap={state === "idle" ? { scale: 0.94 } : {}}
        animate={
          state === "celebrating"
            ? { scale: [1, 1.05, 1], transition: { repeat: 2, duration: 0.3 } }
            : {}
        }
      >
        <motion.div
          className={cn(
            "w-10 h-10 rounded-xl flex items-center justify-center",
            state === "idle" ? "bg-primary/15" : 
            state === "sent" ? "bg-warning/15" :
            state === "mutual" || state === "celebrating" ? "bg-success/15" : "bg-primary/20"
          )}
          animate={
            config.pulse
              ? { scale: [1, 1.1, 1] }
              : state === "pressing"
              ? { rotate: [0, 15, -15, 0] }
              : {}
          }
          transition={
            config.pulse
              ? { repeat: Infinity, duration: 2, ease: "easeInOut" }
              : { duration: 0.4 }
          }
        >
          <Icon className={cn("w-5 h-5", config.iconColor)} />
        </motion.div>

        <div className="flex-1 text-left">
          <p className={cn("text-sm font-semibold", config.iconColor)}>
            {config.label}
          </p>
          <p className="text-xs text-muted-foreground truncate">
            {config.sublabel}
          </p>
        </div>

        {state === "idle" && (
          <motion.div
            className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center"
            animate={{ x: [0, 3, 0] }}
            transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
          >
            <Fingerprint className="w-3.5 h-3.5 text-primary" />
          </motion.div>
        )}

        {state === "sent" && (
          <motion.div
            className="flex gap-0.5"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
          >
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                className="w-1.5 h-1.5 rounded-full bg-warning"
                animate={{ y: [0, -3, 0] }}
                transition={{ repeat: Infinity, duration: 0.6, delay: i * 0.15 }}
              />
            ))}
          </motion.div>
        )}
      </motion.button>
    </div>
  );
}
