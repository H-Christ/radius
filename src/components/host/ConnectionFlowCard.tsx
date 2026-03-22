import { MobileCard } from "@/components/ui/MobileCard";
import { GitBranch } from "lucide-react";
import { motion } from "framer-motion";

type FlowEntry = { source: string; target: string; value: number };

const groupColors: Record<string, string> = {
  "Bride's Side": "hsl(var(--primary))",
  "Groom's Side": "hsl(330 80% 60%)",
  "Couple Friends": "hsl(45 93% 58%)",
  "Family": "hsl(142 71% 45%)",
  "Colleagues": "hsl(262 83% 58%)",
};

export function ConnectionFlowCard({ data }: { data: FlowEntry[] | null }) {
  if (!data || data.length === 0) return null;

  const totalFlow = data.reduce((s, d) => s + d.value, 0);
  const maxValue = Math.max(...data.map((d) => d.value));

  // Get unique groups
  const groups = Array.from(new Set(data.flatMap((d) => [d.source, d.target])));

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
    >
      <MobileCard variant="elevated" className="space-y-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-500/10 flex items-center justify-center">
              <GitBranch className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <h3 className="text-sm font-semibold">Connection Flow</h3>
              <p className="text-[11px] text-muted-foreground">Cross-group networking paths</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-lg font-bold tabular-nums text-foreground">{totalFlow}</p>
            <p className="text-[10px] text-muted-foreground">cross-group</p>
          </div>
        </div>

        {/* Simplified Sankey-style flow visualization */}
        <div className="space-y-1.5">
          {data
            .sort((a, b) => b.value - a.value)
            .map((flow, i) => {
              const width = Math.max((flow.value / maxValue) * 100, 12);
              const sourceColor = groupColors[flow.source] || "hsl(var(--muted-foreground))";
              const targetColor = groupColors[flow.target] || "hsl(var(--muted-foreground))";
              return (
                <div key={i} className="flex items-center gap-2">
                  <span className="text-[10px] text-muted-foreground w-[72px] text-right truncate flex-shrink-0">
                    {flow.source}
                  </span>
                  <div className="flex-1 relative h-5 rounded-full overflow-hidden bg-muted/30">
                    <div
                      className="absolute inset-y-0 left-0 rounded-full transition-all duration-700"
                      style={{
                        width: `${width}%`,
                        background: `linear-gradient(90deg, ${sourceColor}, ${targetColor})`,
                        opacity: 0.6,
                      }}
                    />
                    <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-foreground">
                      {flow.value}
                    </span>
                  </div>
                  <span className="text-[10px] text-muted-foreground w-[72px] truncate flex-shrink-0">
                    {flow.target}
                  </span>
                </div>
              );
            })}
        </div>

        {/* Group legend */}
        <div className="flex flex-wrap gap-2 pt-1">
          {groups.map((g) => (
            <div key={g} className="flex items-center gap-1.5">
              <div
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: groupColors[g] || "hsl(var(--muted-foreground))" }}
              />
              <span className="text-[10px] text-muted-foreground">{g}</span>
            </div>
          ))}
        </div>
      </MobileCard>
    </motion.div>
  );
}
