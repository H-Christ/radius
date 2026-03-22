import { useHostInsights } from "@/hooks/use-host-insights";
import { ConnectionVelocityCard } from "./ConnectionVelocityCard";
import { ProximityHeatMapCard } from "./ProximityHeatMapCard";
import { SparkConversionCard } from "./SparkConversionCard";
import { EngagementRadarCard } from "./EngagementRadarCard";
import { ConnectionFlowCard } from "./ConnectionFlowCard";
import { RetentionTimelineCard } from "./RetentionTimelineCard";
import { TopConnectorsCard } from "./TopConnectorsCard";
import { MobileButton } from "@/components/ui/MobileButton";
import { RefreshCw, Wifi, FlaskConical, Radio } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useDemoMode } from "@/contexts/DemoModeContext";
import {
  demoVelocity,
  demoDensity,
  demoSparkConversion,
  demoEngagementRadar,
  demoConnectionFlow,
  demoRetentionTimeline,
  demoTopConnectors,
} from "@/data/demoHostInsights";

export function InsightsPanel({ eventId }: { eventId: string }) {
  const { isDemoMode, toggleDemoMode } = useDemoMode();
  const { velocity, density, sparkConversion, loading, refresh } = useHostInsights(eventId);

  const activeVelocity = isDemoMode ? demoVelocity : velocity;
  const activeDensity = isDemoMode ? demoDensity : density;
  const activeSparkConversion = isDemoMode ? demoSparkConversion : sparkConversion;

  if (!isDemoMode && loading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-3">
        <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin" />
        <p className="text-xs text-muted-foreground">Loading event insights…</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header with demo toggle */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex items-center justify-between"
      >
        <div className="flex items-center gap-2">
          <Wifi className="w-4 h-4 text-primary" />
          <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
            {isDemoMode ? "Demo Insights" : "Live Insights"}
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={toggleDemoMode}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all duration-200 active:scale-95 shadow-sm border ${
              isDemoMode
                ? "bg-warning/15 border-warning/30 text-warning"
                : "bg-primary/15 border-primary/30 text-primary"
            }`}
            title={isDemoMode ? "Demo Mode — using mock data" : "Live Mode — using real data"}
          >
            <AnimatePresence mode="wait">
              {isDemoMode ? (
                <motion.div
                  key="demo"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="flex items-center gap-1.5"
                >
                  <FlaskConical className="w-3.5 h-3.5" />
                  <span>Demo</span>
                </motion.div>
              ) : (
                <motion.div
                  key="live"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="flex items-center gap-1.5"
                >
                  <Radio className="w-3.5 h-3.5" />
                  <span>Live</span>
                </motion.div>
              )}
            </AnimatePresence>
          </button>
          {!isDemoMode && (
            <MobileButton variant="ghost" size="sm" onClick={refresh}>
              <RefreshCw className="w-3.5 h-3.5" /> Refresh
            </MobileButton>
          )}
        </div>
      </motion.div>

      {isDemoMode && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="overflow-hidden"
        >
          <div className="flex items-center gap-2 p-3 rounded-xl bg-warning/5 border border-warning/15 text-xs text-warning">
            <FlaskConical className="w-4 h-4 flex-shrink-0" />
            <span>Showing demo data for <strong>Sarah & Michael's Wedding</strong></span>
          </div>
        </motion.div>
      )}

      <RetentionTimelineCard data={isDemoMode ? demoRetentionTimeline : null} />
      <ConnectionVelocityCard data={activeVelocity} />
      <EngagementRadarCard data={isDemoMode ? demoEngagementRadar : null} />
      <ProximityHeatMapCard data={activeDensity} />
      <ConnectionFlowCard data={isDemoMode ? demoConnectionFlow : null} />
      <SparkConversionCard data={activeSparkConversion} />
      <TopConnectorsCard data={isDemoMode ? demoTopConnectors : null} />
    </div>
  );
}
