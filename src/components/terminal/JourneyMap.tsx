import { Check, Circle, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

type JourneyStep = {
  id: string;
  label: string;
  description: string;
  status: "complete" | "active" | "pending";
};

interface JourneyMapProps {
  steps: JourneyStep[];
  className?: string;
}

export function JourneyMap({ steps, className = "" }: JourneyMapProps) {
  return (
    <div className={`terminal-card p-4 font-mono ${className}`}>
      <div className="flex items-center gap-2 mb-4 pb-2 border-b border-[hsl(120_60%_20%)]">
        <span className="terminal-text-amber text-sm">■</span>
        <span className="terminal-text text-sm uppercase tracking-wider">
          Journey Map
        </span>
      </div>

      <div className="space-y-1">
        {steps.map((step, index) => (
          <motion.div
            key={step.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`flex items-start gap-3 py-2 ${
              step.status === "complete"
                ? "journey-step-complete"
                : step.status === "active"
                ? "journey-step-active"
                : "journey-step-pending"
            }`}
          >
            {/* Status indicator */}
            <div className="flex-shrink-0 mt-0.5">
              {step.status === "complete" ? (
                <Check className="w-4 h-4" />
              ) : step.status === "active" ? (
                <motion.div
                  animate={{ opacity: [1, 0.3, 1] }}
                  transition={{ duration: 1, repeat: Infinity }}
                >
                  <ArrowRight className="w-4 h-4" />
                </motion.div>
              ) : (
                <Circle className="w-4 h-4" />
              )}
            </div>

            {/* Step content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm">
                  [{String(index + 1).padStart(2, "0")}]
                </span>
                <span className="text-sm uppercase tracking-wide">
                  {step.label}
                </span>
              </div>
              <p className="text-xs mt-0.5 opacity-70">{step.description}</p>
            </div>

            {/* Status badge */}
            <div className="flex-shrink-0">
              <span
                className={`text-xs px-2 py-0.5 border ${
                  step.status === "complete"
                    ? "border-[hsl(120_100%_50%)] text-[hsl(120_100%_50%)]"
                    : step.status === "active"
                    ? "border-[hsl(38_100%_50%)] text-[hsl(38_100%_50%)]"
                    : "border-[hsl(120_60%_30%)] text-[hsl(120_60%_30%)]"
                }`}
              >
                {step.status === "complete"
                  ? "OK"
                  : step.status === "active"
                  ? "RUN"
                  : "..."}
              </span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Progress bar */}
      <div className="mt-4 pt-3 border-t border-[hsl(120_60%_20%)]">
        <div className="flex items-center justify-between text-xs mb-2">
          <span className="terminal-text-dim">PROGRESS</span>
          <span className="terminal-text">
            {steps.filter((s) => s.status === "complete").length}/{steps.length}
          </span>
        </div>
        <div className="h-2 bg-[hsl(0_0%_10%)] border border-[hsl(120_60%_20%)]">
          <motion.div
            className="h-full bg-[hsl(120_100%_50%)]"
            initial={{ width: 0 }}
            animate={{
              width: `${
                (steps.filter((s) => s.status === "complete").length /
                  steps.length) *
                100
              }%`,
            }}
            style={{
              boxShadow: "0 0 10px hsl(120 100% 50% / 0.5)",
            }}
          />
        </div>
      </div>
    </div>
  );
}
