import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Zap, Timer, BarChart3, Target, X, ChevronRight } from "lucide-react";

const STORAGE_KEY = "radius_nearby_onboarding_seen";

interface OnboardingStep {
  icon: React.ReactNode;
  title: string;
  description: string;
  color: string;
}

const STEPS: OnboardingStep[] = [
  {
    icon: <Zap className="w-6 h-6" />,
    title: "Spark Score",
    description:
      "A compatibility score based on shared interests, intent, and personality traits. Higher scores mean a stronger potential connection.",
    color: "hsl(var(--primary))",
  },
  {
    icon: <Timer className="w-6 h-6" />,
    title: "Proximity Timer",
    description:
      "Tracks how long someone has been near you. Longer time nearby signals you're in the same area — a great reason to say hi!",
    color: "hsl(270, 40%, 60%)",
  },
  {
    icon: <BarChart3 className="w-6 h-6" />,
    title: "Proximity Meter",
    description:
      "The thin bar on the left edge of each card shows how close someone is. A fuller bar means they're nearer to you.",
    color: "hsl(300, 50%, 65%)",
  },
  {
    icon: <Target className="w-6 h-6" />,
    title: "Shared Intent",
    description:
      "When someone's intent matches yours, it's highlighted in amber. This means you're both looking for the same kind of connection.",
    color: "hsl(45, 90%, 50%)",
  },
];

export function NearbyOnboardingOverlay() {
  const [visible, setVisible] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const seen = localStorage.getItem(STORAGE_KEY);
    if (!seen) {
      // Small delay so the page renders first
      const timer = setTimeout(() => setVisible(true), 800);
      return () => clearTimeout(timer);
    }
  }, []);

  const dismiss = () => {
    setVisible(false);
    localStorage.setItem(STORAGE_KEY, "1");
  };

  const next = () => {
    if (step < STEPS.length - 1) {
      setStep((s) => s + 1);
    } else {
      dismiss();
    }
  };

  if (!visible) return null;

  const current = STEPS[step];
  const isLast = step === STEPS.length - 1;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="onboarding-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto p-4 pb-24"
          style={{ background: "hsla(0, 0%, 0%, 0.6)", backdropFilter: "blur(4px)" }}
          onClick={dismiss}
        >
          <motion.div
            key={`step-${step}`}
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.95 }}
            transition={{ type: "spring", damping: 28, stiffness: 350 }}
            className="relative w-full max-w-sm my-auto rounded-2xl border border-border/50 p-6 shadow-2xl"
            style={{
              background: "hsl(var(--card))",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <button
              onClick={dismiss}
              className="absolute top-3 right-3 p-1.5 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Progress dots */}
            <div className="flex items-center justify-center gap-1.5 mb-5">
              {STEPS.map((_, i) => (
                <div
                  key={i}
                  className="h-1.5 rounded-full transition-all duration-300"
                  style={{
                    width: i === step ? 20 : 6,
                    backgroundColor:
                      i === step
                        ? current.color
                        : i < step
                        ? "hsl(var(--muted-foreground) / 0.4)"
                        : "hsl(var(--muted-foreground) / 0.15)",
                  }}
                />
              ))}
            </div>

            {/* Icon */}
            <motion.div
              key={`icon-${step}`}
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.1, type: "spring", damping: 20 }}
              className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
              style={{
                backgroundColor: `${current.color}20`,
                color: current.color,
              }}
            >
              {current.icon}
            </motion.div>

            {/* Content */}
            <motion.div
              key={`content-${step}`}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 }}
            >
              <h3 className="text-lg font-bold text-foreground text-center mb-2">
                {current.title}
              </h3>
              <p className="text-sm text-muted-foreground text-center leading-relaxed">
                {current.description}
              </p>
            </motion.div>

            {/* Actions */}
            <div className="flex items-center justify-between mt-6">
              <button
                onClick={dismiss}
                className="text-xs font-medium text-muted-foreground hover:text-foreground transition-colors px-3 py-2"
              >
                Skip tour
              </button>
              <button
                onClick={next}
                className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition-all active:scale-95 shadow-lg"
                style={{ backgroundColor: current.color }}
              >
                <span>{isLast ? "Got it!" : "Next"}</span>
                {!isLast && <ChevronRight className="w-4 h-4" />}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
