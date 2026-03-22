import { MobileCard } from "@/components/ui/MobileCard";
import { Crown, Users } from "lucide-react";
import { motion } from "framer-motion";

type Connector = {
  name: string;
  connections: number;
  group: string;
};

const groupEmoji: Record<string, string> = {
  "Couple Friends": "💛",
  "Groom's Side": "🤵",
  "Bride's Side": "👰",
  "Family": "👨‍👩‍👧‍👦",
  "Vendor": "🎵",
};

export function TopConnectorsCard({ data }: { data: Connector[] | null }) {
  if (!data || data.length === 0) return null;

  const maxConnections = data[0]?.connections || 1;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
    >
      <MobileCard variant="elevated" className="space-y-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-amber-500/10 flex items-center justify-center">
            <Crown className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <h3 className="text-sm font-semibold">Top Connectors</h3>
            <p className="text-[11px] text-muted-foreground">Most networked guests</p>
          </div>
        </div>

        <div className="space-y-2">
          {data.map((person, i) => {
            const barWidth = Math.max((person.connections / maxConnections) * 100, 15);
            return (
              <div key={i} className="flex items-center gap-3">
                <span className="text-sm font-bold text-muted-foreground w-5 text-right tabular-nums">
                  {i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="text-sm">{groupEmoji[person.group] || "👤"}</span>
                      <span className="text-sm font-medium truncate">{person.name}</span>
                      <span className="text-[10px] text-muted-foreground">· {person.group}</span>
                    </div>
                    <span className="text-sm font-bold tabular-nums text-primary ml-2">
                      {person.connections}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-muted/40 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${barWidth}%` }}
                      transition={{ duration: 0.8, delay: i * 0.1 }}
                      className="h-full rounded-full bg-primary/60"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </MobileCard>
    </motion.div>
  );
}
