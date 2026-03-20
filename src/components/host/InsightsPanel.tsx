import { useHostInsights } from "@/hooks/use-host-insights";
import { ConnectionVelocityCard } from "./ConnectionVelocityCard";
import { ProximityHeatMapCard } from "./ProximityHeatMapCard";
import { SparkConversionCard } from "./SparkConversionCard";
import { MobileButton } from "@/components/ui/MobileButton";
import { RefreshCw, Wifi } from "lucide-react";
import { motion } from "framer-motion";

export function InsightsPanel({ eventId }: { eventId: string }) {
  const { velocity, density, sparkConversion, loading, refresh } = useHostInsights(eventId);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-3">
        <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin" />
        <p className="text-xs text-muted-foreground">Loading event insights…</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex items-center justify-between"
      >
        <div className="flex items-center gap-2">
          <Wifi className="w-4 h-4 text-primary" />
          <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
            Live Insights
          </p>
        </div>
        <MobileButton variant="ghost" size="sm" onClick={refresh}>
          <RefreshCw className="w-3.5 h-3.5" /> Refresh
        </MobileButton>
      </motion.div>

      <ConnectionVelocityCard data={velocity} />
      <ProximityHeatMapCard data={density} />
      <SparkConversionCard data={sparkConversion} />
    </div>
  );
}
