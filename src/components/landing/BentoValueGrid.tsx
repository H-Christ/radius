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

export function BentoValueGrid() {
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
          className="group relative overflow-hidden rounded-2xl bg-gradient-card border border-border/50 p-4"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <div className="relative z-10">
            <div className="flex items-center gap-2 text-primary/80 mb-2">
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
          className="row-span-2 group relative overflow-hidden rounded-2xl border border-primary/30 p-4"
          style={{
            background: "linear-gradient(145deg, hsl(var(--primary) / 0.15), hsl(var(--primary) / 0.05))",
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-primary/10 via-transparent to-transparent" />
          <div className="absolute -right-8 -top-8 w-24 h-24 rounded-full bg-primary/10 blur-3xl group-hover:bg-primary/20 transition-colors duration-700" />
          
          <div className="relative z-10 h-full flex flex-col">
            <div className="flex items-center gap-2 text-primary mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span className="text-[10px] font-semibold uppercase tracking-wider">Why Use It</span>
            </div>
            
            <h3 className="text-base font-bold text-foreground mb-1 leading-tight">
              Meet the right people,
              <span className="text-gradient block">without the awkward.</span>
            </h3>
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              No more wandering rooms hoping for conversation. See who's nearby and break the ice naturally.
            </p>
          </div>
        </motion.div>

        {/* Row 2: Weddings (left column, Why Use It continues on right) */}
        <motion.div
          variants={cellVariants}
          whileHover={{ scale: 1.02 }}
          transition={{ type: "spring", stiffness: 400, damping: 25 }}
          className="group relative overflow-hidden rounded-2xl bg-card border border-border/50 p-4"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-accent/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <div className="relative z-10 flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-accent/15 flex items-center justify-center flex-shrink-0 group-hover:bg-accent/25 transition-colors duration-300">
              <Heart className="w-4 h-4 text-accent" />
            </div>
            <div className="min-w-0">
              <h4 className="text-sm font-semibold text-foreground">Weddings</h4>
              <p className="text-[10px] text-muted-foreground">Connect both sides</p>
            </div>
          </div>
        </motion.div>

        {/* Row 3: Conferences + Reunions */}
        <motion.div
          variants={cellVariants}
          whileHover={{ scale: 1.02 }}
          transition={{ type: "spring", stiffness: 400, damping: 25 }}
          className="group relative overflow-hidden rounded-2xl bg-card border border-border/50 p-4"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <div className="relative z-10 flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary/15 flex items-center justify-center flex-shrink-0 group-hover:bg-primary/25 transition-colors duration-300">
              <Briefcase className="w-4 h-4 text-primary" />
            </div>
            <div className="min-w-0">
              <h4 className="text-sm font-semibold text-foreground">Conferences</h4>
              <p className="text-[10px] text-muted-foreground">Find collaborators</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          variants={cellVariants}
          whileHover={{ scale: 1.02 }}
          transition={{ type: "spring", stiffness: 400, damping: 25 }}
          className="group relative overflow-hidden rounded-2xl bg-card border border-border/50 p-4"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-success/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <div className="relative z-10 flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-success/15 flex items-center justify-center flex-shrink-0 group-hover:bg-success/25 transition-colors duration-300">
              <PartyPopper className="w-4 h-4 text-success" />
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="text-sm font-semibold text-foreground">Reunions</h4>
              <p className="text-[10px] text-muted-foreground">Reconnect naturally</p>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.section>
  );
}
