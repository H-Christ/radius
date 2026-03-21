import { motion } from "framer-motion";
import { ShieldCheck, Fingerprint } from "lucide-react";
import { cn } from "@/lib/utils";

interface VerificationBadgeProps {
  verified: boolean;
  size?: "sm" | "md";
  className?: string;
}

export function VerificationBadge({ verified, size = "sm", className }: VerificationBadgeProps) {
  if (!verified) {
    return (
      <div
        className={cn(
          "inline-flex items-center gap-1 rounded-full border",
          "bg-muted/50 border-border text-muted-foreground",
          size === "sm" ? "px-1.5 py-0.5 text-[9px]" : "px-2 py-1 text-xs",
          className
        )}
      >
        <Fingerprint className={size === "sm" ? "w-2.5 h-2.5" : "w-3 h-3"} />
        <span className="font-medium">Unverified</span>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      className={cn(
        "inline-flex items-center gap-1 rounded-full border",
        "bg-success/10 border-success/20 text-success",
        size === "sm" ? "px-1.5 py-0.5 text-[9px]" : "px-2 py-1 text-xs",
        className
      )}
    >
      <ShieldCheck className={size === "sm" ? "w-2.5 h-2.5" : "w-3 h-3"} />
      <span className="font-medium">Verified</span>
    </motion.div>
  );
}
