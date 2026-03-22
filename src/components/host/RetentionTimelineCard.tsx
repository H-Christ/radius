import { MobileCard } from "@/components/ui/MobileCard";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, Line, ComposedChart, Bar } from "recharts";
import { TrendingUp, Users } from "lucide-react";
import { motion } from "framer-motion";

type TimelinePoint = {
  minute: number;
  activeUsers: number;
  connections: number;
};

export function RetentionTimelineCard({ data }: { data: TimelinePoint[] | null }) {
  if (!data || data.length === 0) return null;

  const peakUsers = Math.max(...data.map((d) => d.activeUsers));
  const totalConnections = data[data.length - 1]?.connections || 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
    >
      <MobileCard variant="elevated" className="space-y-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <h3 className="text-sm font-semibold">Event Timeline</h3>
              <p className="text-[11px] text-muted-foreground">Active users & connections over time</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="text-center p-3 rounded-lg bg-muted/40">
            <p className="text-xl font-bold tabular-nums text-foreground">{peakUsers}</p>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider mt-0.5">Peak Active</p>
          </div>
          <div className="text-center p-3 rounded-lg bg-primary/5">
            <p className="text-xl font-bold tabular-nums text-primary">{totalConnections}</p>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider mt-0.5">Total Connections</p>
          </div>
        </div>

        <div className="h-36 -mx-2">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data}>
              <defs>
                <linearGradient id="activeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="minute"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 9, fill: "hsl(var(--muted-foreground))" }}
                tickFormatter={(v) => `${v}m`}
              />
              <YAxis hide />
              <Tooltip
                contentStyle={{
                  background: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                  fontSize: "12px",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                }}
                labelFormatter={(v) => `${v} min`}
              />
              <Area
                type="monotone"
                dataKey="activeUsers"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                fill="url(#activeGrad)"
                name="Active Users"
              />
              <Line
                type="monotone"
                dataKey="connections"
                stroke="hsl(var(--success, 142 71% 45%))"
                strokeWidth={2}
                dot={false}
                name="Connections"
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        <div className="flex items-center justify-center gap-6 text-[10px] text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 rounded bg-primary" /> Active Users
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 rounded bg-success" /> Connections
          </span>
        </div>
      </MobileCard>
    </motion.div>
  );
}
