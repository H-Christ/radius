import { motion } from "framer-motion";
import { Sparkles, Heart, Briefcase, PartyPopper, Target } from "lucide-react";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
};

const cellVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: "easeOut" as const,
    },
  },
};

export function BentoValueGrid({ isNight = false }: { isNight?: boolean }) {
  const cardBg = isNight ? "bg-white/10 border-white/15" : "bg-card border-border";
  const featureBg = isNight ? "bg-white/10 border-white/20" : "border-primary/20 bg-primary/5";
  const headingColor = isNight ? "text-white" : "text-foreground";
  const subColor = isNight ? "text-white/70" : "text-muted-foreground";
  const bodyColor = isNight ? "text-white/70" : "text-foreground/70";
  return (
    <motion.section
      className="w-full"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      <div className="grid grid-cols-2 auto-rows-auto gap-3">
        {/* Row 1: Core Identity + Why Use It (spans 2 rows) */}
        <motion.div
          variants={cellVariants}
          className="group relative overflow-hidden rounded-lg bg-card border border-border p-4 shadow-card"
        >
          <div className="relative z-10">
            <div className="flex items-center gap-2 text-primary mb-2">
              <Target className="w-3.5 h-3.5" />
              <span className="text-[10px] font-medium uppercase tracking-wider">What It Is</span>
            </div>
            <p className="text-sm font-medium text-foreground leading-snug">
              Proximity networking that respects your boundaries.
            </p>
          </div>
        </motion.div>

        <motion.div
          variants={cellVariants}
          className="row-span-2 group relative overflow-hidden rounded-lg border border-primary/20 p-4 bg-primary/5 shadow-card"
        >
          <div className="relative z-10 h-full flex flex-col">
            <div className="flex items-center gap-2 text-primary mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span className="text-[10px] font-semibold uppercase tracking-wider">Why Use It</span>
            </div>
            
            <h3 className="text-base font-semibold text-foreground mb-1 leading-tight">
              Meet the right people,
              <span className="text-primary block">without the awkward.</span>
            </h3>
            <p className="text-xs text-foreground/70 font-medium leading-relaxed mt-1">
              No more wandering rooms hoping for conversation. See who's nearby and break the ice naturally.
            </p>
          </div>
        </motion.div>

        {/* Row 2: Weddings (left column, Why Use It continues on right) */}
        <motion.div
          variants={cellVariants}
          whileHover={{ scale: 1.01 }}
          transition={{ type: "spring", stiffness: 400, damping: 25 }}
          className="group relative overflow-hidden rounded-lg bg-card border border-border p-4 shadow-card"
        >
          <div className="relative z-10 flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-destructive/10 flex items-center justify-center flex-shrink-0">
              <Heart className="w-4 h-4 text-destructive" />
            </div>
            <div className="min-w-0">
              <h4 className="text-sm font-semibold text-foreground">Weddings</h4>
              <p className="text-xs text-muted-foreground">Connect both sides</p>
            </div>
          </div>
        </motion.div>

        {/* Row 3: Conferences + Reunions */}
        <motion.div
          variants={cellVariants}
          whileHover={{ scale: 1.01 }}
          transition={{ type: "spring", stiffness: 400, damping: 25 }}
          className="group relative overflow-hidden rounded-lg bg-card border border-border p-4 shadow-card"
        >
          <div className="relative z-10 flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Briefcase className="w-4 h-4 text-primary" />
            </div>
            <div className="min-w-0">
              <h4 className="text-sm font-semibold text-foreground">Conferences</h4>
              <p className="text-xs text-muted-foreground">Find collaborators</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          variants={cellVariants}
          whileHover={{ scale: 1.01 }}
          transition={{ type: "spring", stiffness: 400, damping: 25 }}
          className="group relative overflow-hidden rounded-lg bg-card border border-border p-4 shadow-card"
        >
          <div className="relative z-10 flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-success/10 flex items-center justify-center flex-shrink-0">
              <PartyPopper className="w-4 h-4 text-success" />
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="text-sm font-semibold text-foreground">Events</h4>
              <p className="text-xs text-muted-foreground">Meet with purpose</p>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.section>
  );
}
