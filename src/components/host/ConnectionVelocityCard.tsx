import { MobileCard } from "@/components/ui/MobileCard";
import { Chip } from "@/components/ui/Chip";
import { Zap, TrendingUp, Clock, ArrowUpRight } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { format } from "date-fns";
import { motion } from "framer-motion";

type VelocityData = {
  median_seconds: number;
  avg_seconds: number;
  total_connections: number;
  connections_per_hour: { hour: string; count: number }[];
};

function formatDuration(seconds: number): string {
  if (seconds < 60) return `${Math.round(seconds)}s`;
  if (seconds < 3600) return `${Math.round(seconds / 60)}m ${Math.round(seconds % 60)}s`;
  return `${Math.floor(seconds / 3600)}h ${Math.round((seconds % 3600) / 60)}m`;
}

export function ConnectionVelocityCard({ data }: { data: VelocityData | null }) {
  if (!data) return null;

  const chartData = (data.connections_per_hour || []).map((item) => ({
    time: item.hour ? format(new Date(item.hour), "ha") : "",
    connections: item.count,
  }));

  const hasActivity = data.total_connections > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
    >
      <MobileCard variant="elevated" className="space-y-4 overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 flex items-center justify-center">
              <Zap className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <h3 className="text-sm font-semibold">Connection Velocity</h3>
              <p className="text-[11px] text-muted-foreground">Match → Connection speed</p>
            </div>
          </div>
          {hasActivity && (
            <Chip variant="success" size="sm">
              <TrendingUp className="w-3 h-3 mr-0.5" /> Active
            </Chip>
          )}
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-3 gap-3">
          <div className="text-center p-3 rounded-lg bg-muted/40">
            <p className="text-xl font-bold tabular-nums text-foreground">
              {hasActivity ? formatDuration(data.median_seconds) : "—"}
            </p>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider mt-0.5">
              Median Time
            </p>
          </div>
          <div className="text-center p-3 rounded-lg bg-muted/40">
            <p className="text-xl font-bold tabular-nums text-foreground">
              {hasActivity ? formatDuration(data.avg_seconds) : "—"}
            </p>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider mt-0.5">
              Avg Time
            </p>
          </div>
          <div className="text-center p-3 rounded-lg bg-primary/5">
            <p className="text-xl font-bold tabular-nums text-primary">
              {data.total_connections}
            </p>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider mt-0.5">
              Total
            </p>
          </div>
        </div>

        {/* Chart */}
        {chartData.length > 0 && (
          <div className="pt-2">
            <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1">
              <Clock className="w-3 h-3" /> Connections per hour
            </p>
            <div className="h-32 -mx-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="velocityGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="time"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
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
                    labelStyle={{ color: "hsl(var(--foreground))", fontWeight: 600 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="connections"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                    fill="url(#velocityGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {!hasActivity && (
          <div className="text-center py-4 text-sm text-muted-foreground">
            <p>No connections yet. Data appears when guests start connecting.</p>
          </div>
        )}
      </MobileCard>
    </motion.div>
  );
}
