import { useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Target, Sparkles } from "lucide-react";
import { hasSharedIntent } from "@/hooks/use-connection-scores";

interface SharedIntentBannerProps {
  participants: any[];
  currentUserIntent?: string;
  className?: string;
  onPersonClick?: (participant: any) => void;
}

export function SharedIntentBanner({
  participants,
  currentUserIntent = "Networking with founders",
  className = "",
  onPersonClick,
}: SharedIntentBannerProps) {
  const matches = useMemo(() => {
    return participants.filter((p) =>
      hasSharedIntent(currentUserIntent, p.profiles?.intent)
    );
  }, [participants, currentUserIntent]);

  // Group by intent text for display
  const intentGroups = useMemo(() => {
    const groups = new Map<string, any[]>();
    for (const m of matches) {
      const intent = m.profiles?.intent || "Similar goal";
      const key = intent.toLowerCase();
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key)!.push(m);
    }
    return groups;
  }, [matches]);

  if (matches.length === 0) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -10, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -10 }}
        className={`rounded-2xl border border-primary/20 overflow-hidden ${className}`}
        style={{
          background:
            "linear-gradient(135deg, hsl(var(--primary) / 0.08), hsl(var(--primary) / 0.03))",
        }}
      >
        {/* Header */}
        <div className="flex items-center gap-2.5 px-4 pt-3.5 pb-1">
          <motion.div
            className="relative"
            animate={{ rotate: [0, 8, -8, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          >
            <Target className="w-5 h-5 text-primary" />
            <motion.div
              className="absolute -top-1 -right-1"
              animate={{ scale: [1, 1.3, 1], opacity: [0.8, 1, 0.8] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              <Sparkles className="w-3 h-3 text-primary" />
            </motion.div>
          </motion.div>
          <div>
            <p className="text-sm font-semibold text-foreground">
              {matches.length} {matches.length === 1 ? "person shares" : "people share"} your intent
            </p>
            <p className="text-xs text-muted-foreground">
              These people nearby with similar purpose
            </p>
          </div>
        </div>

        {/* Matched people */}
        <div className="px-4 pb-3.5 pt-2 flex flex-wrap gap-2">
          {matches.slice(0, 6).map((person, i) => {
            const name = person.profiles?.display_name || "?";
            const initials = name
              .split(" ")
              .map((n: string) => n[0])
              .join("")
              .toUpperCase()
              .slice(0, 2);

            return (
              <motion.button
                key={person.id}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.08 }}
                onClick={() => onPersonClick?.(person)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-primary/10 border border-primary/15 cursor-pointer active:scale-95 transition-transform"
              >
                <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center">
                  <span className="text-[9px] font-bold text-primary">
                    {initials}
                  </span>
                </div>
                <span className="text-xs font-medium text-foreground">
                  {name.split(" ")[0]}
                </span>
              </motion.button>
            );
          })}
          {matches.length > 6 && (
            <div className="flex items-center px-2.5 py-1.5 rounded-full bg-muted/60 border border-border">
              <span className="text-xs font-medium text-muted-foreground">
                +{matches.length - 6} more
              </span>
            </div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
