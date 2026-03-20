import { MobileCard } from "@/components/ui/MobileCard";
import { Chip } from "@/components/ui/Chip";
import { Sparkles, Target, TrendingUp } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { motion } from "framer-motion";

type SparkConversionData = {
  total_high_score_recommendations: number;
  converted_connections: number;
  conversion_rate: number;
  score_distribution: { score_bucket: number; total: number; converted: number; rate: number }[];
  avg_spark_score_connected: number;
  avg_spark_score_all: number;
};

export function SparkConversionCard({ data }: { data: SparkConversionData | null }) {
  if (!data) return null;

  const hasData = data.total_high_score_recommendations > 0;
  const chartData = (data.score_distribution || []).map((d) => ({
    range: `${d.score_bucket}-${d.score_bucket + 9}`,
    total: d.total,
    converted: d.converted,
    rate: d.rate,
  }));

  const conversionColor =
    data.conversion_rate >= 50
      ? "text-emerald-600"
      : data.conversion_rate >= 25
      ? "text-amber-600"
      : "text-muted-foreground";

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
    >
      <MobileCard variant="elevated" className="space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-violet-500/10 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-violet-600" />
            </div>
            <div>
              <h3 className="text-sm font-semibold">Spark Score Conversion</h3>
              <p className="text-[11px] text-muted-foreground">High-score match → connection rate</p>
            </div>
          </div>
          {hasData && (
            <Chip variant={data.conversion_rate >= 40 ? "success" : "default"} size="sm">
              <Target className="w-3 h-3 mr-0.5" /> ≥80
            </Chip>
          )}
        </div>

        {/* Big conversion metric */}
        <div className="text-center py-3">
          <p className={`text-4xl font-bold tabular-nums ${conversionColor}`}>
            {hasData ? `${data.conversion_rate}%` : "—"}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            {hasData
              ? `${data.converted_connections} of ${data.total_high_score_recommendations} high-score matches converted`
              : "No high-score matches yet"}
          </p>
        </div>

        {/* Supporting metrics */}
        <div className="grid grid-cols-2 gap-3">
          <div className="text-center p-3 rounded-lg bg-muted/40">
            <p className="text-lg font-bold tabular-nums text-foreground">
              {hasData ? data.avg_spark_score_connected : "—"}
            </p>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider mt-0.5">
              Avg Score (Connected)
            </p>
          </div>
          <div className="text-center p-3 rounded-lg bg-muted/40">
            <p className="text-lg font-bold tabular-nums text-foreground">
              {hasData ? data.avg_spark_score_all : "—"}
            </p>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider mt-0.5">
              Avg Score (All ≥80)
            </p>
          </div>
        </div>

        {/* Distribution Chart */}
        {chartData.length > 0 && (
          <div className="pt-2">
            <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" /> Conversion by score range
            </p>
            <div className="h-28 -mx-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} barGap={4}>
                  <XAxis
                    dataKey="range"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 9, fill: "hsl(var(--muted-foreground))" }}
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
                    formatter={(value: number, name: string) => [
                      value,
                      name === "converted" ? "Converted" : "Total Matches",
                    ]}
                  />
                  <Bar dataKey="total" radius={[4, 4, 0, 0]} fill="hsl(var(--muted))" />
                  <Bar dataKey="converted" radius={[4, 4, 0, 0]} fill="hsl(var(--primary))" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {!hasData && (
          <div className="text-center py-2 text-sm text-muted-foreground">
            <p>Spark scores appear as the ML engine recommends matches.</p>
          </div>
        )}
      </MobileCard>
    </motion.div>
  );
}
