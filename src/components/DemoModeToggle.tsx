import { FlaskConical, Bluetooth } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDemoMode } from "@/contexts/DemoModeContext";
import { motion, AnimatePresence } from "framer-motion";

export function DemoModeToggle() {
  const { isDemoMode, toggleDemoMode } = useDemoMode();

  return (
    <button
      onClick={toggleDemoMode}
      className={cn(
        "fixed top-4 right-4 z-50 flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all duration-200 active:scale-95 shadow-sm border",
        isDemoMode
          ? "bg-warning/15 border-warning/30 text-warning"
          : "bg-primary/15 border-primary/30 text-primary"
      )}
      title={isDemoMode ? "Demo Mode — using mock data" : "Live Mode — using Bluetooth proximity"}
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
            <Bluetooth className="w-3.5 h-3.5" />
            <span>Live</span>
          </motion.div>
        )}
      </AnimatePresence>
    </button>
  );
}
