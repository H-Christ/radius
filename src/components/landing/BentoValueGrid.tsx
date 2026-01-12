import { motion } from "framer-motion";
import { Sparkles, Users, Heart, Briefcase, PartyPopper, Target } from "lucide-react";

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
      whileInView="visible"
      viewport={{ once: true, margin: "-50px" }}
      variants={containerVariants}
    >
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        {/* Core Identity - Spans 2 columns */}
        <motion.div
          variants={cellVariants}
          className="col-span-2 group relative overflow-hidden rounded-2xl bg-gradient-card border border-border/50 p-5 md:p-6"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <div className="relative z-10 flex flex-col h-full min-h-[120px] justify-between">
            <div className="flex items-center gap-2 text-primary/80 mb-3">
              <Target className="w-4 h-4" />
              <span className="text-xs font-medium uppercase tracking-wider">What It Is</span>
            </div>
            <p className="text-lg md:text-xl font-medium text-foreground leading-snug">
              Proximity networking that respects your boundaries.
            </p>
          </div>
          <motion.div
            className="absolute bottom-0 left-0 h-0.5 bg-gradient-to-r from-primary to-primary-glow"
            initial={{ scaleX: 0, originX: 0 }}
            whileHover={{ scaleX: 1 }}
            transition={{ duration: 0.4 }}
          />
        </motion.div>

        {/* Why Use It - Key Benefit - Visually Dominant */}
        <motion.div
          variants={cellVariants}
          className="col-span-2 md:row-span-2 group relative overflow-hidden rounded-2xl border border-primary/30 p-5 md:p-6"
          style={{
            background: "linear-gradient(145deg, hsl(var(--primary) / 0.15), hsl(var(--primary) / 0.05))",
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-primary/10 via-transparent to-transparent" />
          <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-primary/10 blur-3xl group-hover:bg-primary/20 transition-colors duration-700" />
          
          <div className="relative z-10 flex flex-col h-full min-h-[180px] md:min-h-[280px]">
            <div className="flex items-center gap-2 text-primary mb-4">
              <Sparkles className="w-4 h-4" />
              <span className="text-xs font-semibold uppercase tracking-wider">Why Use It</span>
            </div>
            
            <div className="flex-1 flex flex-col justify-center">
              <h3 className="text-2xl md:text-3xl font-bold text-foreground mb-3 leading-tight">
                Meet the right people,
                <span className="text-gradient block">without the awkward.</span>
              </h3>
              <p className="text-muted-foreground text-sm md:text-base leading-relaxed">
                No more wandering rooms hoping for conversation. See who's nearby, what you have in common, and break the ice naturally.
              </p>
            </div>

            <motion.div
              className="mt-4 flex items-center gap-2 text-primary text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              initial={{ x: -10 }}
              whileHover={{ x: 0 }}
            >
              <span>Start connecting</span>
              <motion.span
                animate={{ x: [0, 4, 0] }}
                transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
              >
                →
              </motion.span>
            </motion.div>
          </div>
        </motion.div>

        {/* Use Case 1: Weddings */}
        <motion.div
          variants={cellVariants}
          whileHover={{ scale: 1.02 }}
          transition={{ type: "spring", stiffness: 400, damping: 25 }}
          className="col-span-1 group relative overflow-hidden rounded-2xl bg-card border border-border/50 p-4 md:p-5"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-accent/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <div className="relative z-10 flex flex-col h-full min-h-[140px]">
            <div className="w-10 h-10 rounded-xl bg-accent/15 flex items-center justify-center mb-3 group-hover:bg-accent/25 transition-colors duration-300">
              <Heart className="w-5 h-5 text-accent" />
            </div>
            <h4 className="font-semibold text-foreground mb-1.5">Weddings</h4>
            <p className="text-xs text-muted-foreground leading-relaxed flex-1">
              Connect bride &amp; groom sides without awkward small talk.
            </p>
          </div>
        </motion.div>

        {/* Use Case 2: Conferences */}
        <motion.div
          variants={cellVariants}
          whileHover={{ scale: 1.02 }}
          transition={{ type: "spring", stiffness: 400, damping: 25 }}
          className="col-span-1 group relative overflow-hidden rounded-2xl bg-card border border-border/50 p-4 md:p-5"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <div className="relative z-10 flex flex-col h-full min-h-[140px]">
            <div className="w-10 h-10 rounded-xl bg-primary/15 flex items-center justify-center mb-3 group-hover:bg-primary/25 transition-colors duration-300">
              <Briefcase className="w-5 h-5 text-primary" />
            </div>
            <h4 className="font-semibold text-foreground mb-1.5">Conferences</h4>
            <p className="text-xs text-muted-foreground leading-relaxed flex-1">
              Find collaborators with shared interests during breaks.
            </p>
          </div>
        </motion.div>

        {/* Use Case 3: Social Events */}
        <motion.div
          variants={cellVariants}
          whileHover={{ scale: 1.02 }}
          transition={{ type: "spring", stiffness: 400, damping: 25 }}
          className="col-span-2 md:col-span-2 group relative overflow-hidden rounded-2xl bg-card border border-border/50 p-4 md:p-5"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-success/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <div className="relative z-10 flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-success/15 flex items-center justify-center flex-shrink-0 group-hover:bg-success/25 transition-colors duration-300">
              <PartyPopper className="w-5 h-5 text-success" />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="font-semibold text-foreground mb-1.5">Reunions &amp; Parties</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Reconnect with old friends and discover mutual connections at any gathering.
              </p>
            </div>
            <div className="hidden md:flex items-center gap-1 text-success/60 group-hover:text-success transition-colors duration-300">
              <Users className="w-4 h-4" />
              <span className="text-xs font-medium">Popular</span>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.section>
  );
}
