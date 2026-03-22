import { MobileCard } from "@/components/ui/MobileCard";
import { Chip } from "@/components/ui/Chip";
import { MapPin, Radio, Users } from "lucide-react";
import { motion } from "framer-motion";
import { AreaChart, Area, ResponsiveContainer } from "recharts";

type ZoneData = {
  zone_id: string;
  zone_name: string;
  zone_label: string | null;
  zone_color: string;
  total_encounters: number;
  total_duration_seconds: number;
  time_series: { bucket: string; encounter_count: number; duration_seconds: number }[];
};

function formatDuration(seconds: number): string {
  if (seconds < 60) return `${Math.round(seconds)}s`;
  if (seconds < 3600) return `${Math.round(seconds / 60)}m`;
  return `${Math.floor(seconds / 3600)}h ${Math.round((seconds % 3600) / 60)}m`;
}

function getHeatIntensity(encounters: number, max: number): number {
  if (max === 0) return 0;
  return Math.min(encounters / max, 1);
}

export function ProximityHeatMapCard({ data }: { data: ZoneData[] }) {
  const maxEncounters = Math.max(...data.map((z) => z.total_encounters), 1);
  const totalEncounters = data.reduce((sum, z) => sum + z.total_encounters, 0);
  const totalDuration = data.reduce((sum, z) => sum + z.total_duration_seconds, 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
    >
      <MobileCard variant="elevated" className="space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-rose-500/10 flex items-center justify-center">
              <Radio className="w-5 h-5 text-rose-600" />
            </div>
            <div>
              <h3 className="text-sm font-semibold">Proximity Heat Map</h3>
              <p className="text-[11px] text-muted-foreground">BLE encounter density by zone</p>
            </div>
          </div>
          <Chip variant="default" size="sm">
            <MapPin className="w-3 h-3 mr-0.5" /> {data.length} zones
          </Chip>
        </div>

        {/* Summary stats */}
        <div className="grid grid-cols-2 gap-3">
          <div className="text-center p-3 rounded-lg bg-muted/40">
            <p className="text-xl font-bold tabular-nums text-foreground">{totalEncounters}</p>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider mt-0.5">
              Total Encounters
            </p>
          </div>
          <div className="text-center p-3 rounded-lg bg-muted/40">
            <p className="text-xl font-bold tabular-nums text-foreground">
              {formatDuration(totalDuration)}
            </p>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider mt-0.5">
              Total Proximity
            </p>
          </div>
        </div>

        {/* Heat Map Grid */}
        {data.length > 0 ? (
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <Users className="w-3 h-3" /> Zone activity
            </p>
            <div className="grid gap-2">
              {data
                .sort((a, b) => b.total_encounters - a.total_encounters)
                .map((zone) => {
                  const intensity = getHeatIntensity(zone.total_encounters, maxEncounters);
                  return (
                    <div key={zone.zone_id} className="relative overflow-hidden rounded-lg border border-border">
                      {/* Heat bar background */}
                      <div
                        className="absolute inset-0 transition-all duration-500"
                        style={{
                          background: `linear-gradient(90deg, ${zone.zone_color}${Math.round(intensity * 30 + 5).toString(16).padStart(2, '0')} 0%, transparent ${Math.round(intensity * 100)}%)`,
                        }}
                      />
                      <div className="relative p-3 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2.5">
                            <div
                              className="w-3 h-3 rounded-full shrink-0"
                              style={{ backgroundColor: zone.zone_color, opacity: 0.3 + intensity * 0.7 }}
                            />
                            <div>
                              <p className="text-sm font-medium">{zone.zone_label || zone.zone_name}</p>
                              <p className="text-[10px] text-muted-foreground">
                                {formatDuration(zone.total_duration_seconds)} proximity
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-bold tabular-nums">{zone.total_encounters}</p>
                            <p className="text-[10px] text-muted-foreground">encounters</p>
                          </div>
                        </div>
                        {zone.time_series.length > 1 && (
                          <div className="h-8 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                              <AreaChart data={zone.time_series} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
                                <defs>
                                  <linearGradient id={`spark-${zone.zone_id}`} x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor={zone.zone_color} stopOpacity={0.4} />
                                    <stop offset="100%" stopColor={zone.zone_color} stopOpacity={0.05} />
                                  </linearGradient>
                                </defs>
                                <Area
                                  type="monotone"
                                  dataKey="encounter_count"
                                  stroke={zone.zone_color}
                                  strokeWidth={1.5}
                                  fill={`url(#spark-${zone.zone_id})`}
                                  dot={false}
                                  isAnimationActive={true}
                                  animationDuration={800}
                                />
                              </AreaChart>
                            </ResponsiveContainer>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
            </div>

            {/* Heat legend */}
            <div className="flex items-center justify-between pt-1">
              <span className="text-[10px] text-muted-foreground">Low</span>
              <div className="flex-1 mx-2 h-1.5 rounded-full bg-gradient-to-r from-muted via-primary/30 to-primary" />
              <span className="text-[10px] text-muted-foreground">High</span>
            </div>
          </div>
        ) : (
          <div className="text-center py-6 text-sm text-muted-foreground">
            <Radio className="w-8 h-8 mx-auto mb-2 opacity-30" />
            <p>No venue zones configured yet.</p>
            <p className="text-xs mt-1">Add zones to track proximity density.</p>
          </div>
        )}
      </MobileCard>
    </motion.div>
  );
}
