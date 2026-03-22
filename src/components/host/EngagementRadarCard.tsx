import { MobileCard } from "@/components/ui/MobileCard";
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from "recharts";
import { Target } from "lucide-react";
import { motion } from "framer-motion";

type RadarDataPoint = { metric: string; value: number };

export function EngagementRadarCard({ data }: { data: RadarDataPoint[] | null }) {
  if (!data || data.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
    >
      <MobileCard variant="elevated" className="space-y-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-cyan-500/10 flex items-center justify-center">
            <Target className="w-5 h-5 text-cyan-600" />
          </div>
          <div>
            <h3 className="text-sm font-semibold">Engagement Radar</h3>
            <p className="text-[11px] text-muted-foreground">Multi-dimensional event health</p>
          </div>
        </div>

        <div className="h-56 -mx-2">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={data} cx="50%" cy="50%" outerRadius="70%">
              <PolarGrid stroke="hsl(var(--border))" />
              <PolarAngleAxis
                dataKey="metric"
                tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
              />
              <PolarRadiusAxis
                angle={30}
                domain={[0, 100]}
                tick={{ fontSize: 8, fill: "hsl(var(--muted-foreground))" }}
                axisLine={false}
              />
              <Radar
                name="Engagement"
                dataKey="value"
                stroke="hsl(var(--primary))"
                fill="hsl(var(--primary))"
                fillOpacity={0.2}
                strokeWidth={2}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </MobileCard>
    </motion.div>
  );
}
