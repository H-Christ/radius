import { motion, type Variants } from "framer-motion";
import { MapPin, Users, MessageCircle } from "lucide-react";

const steps = [
  {
    icon: MapPin,
    title: "Check-in",
    description: "Scan your event QR code",
    gradient: "from-primary to-primary/60",
  },
  {
    icon: Users,
    title: "Discover",
    description: "See who's nearby",
    gradient: "from-accent to-accent/60",
  },
  {
    icon: MessageCircle,
    title: "Connect",
    description: "Start a conversation",
    gradient: "from-success to-success/60",
  },
];

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2,
      delayChildren: 0.1,
    },
  },
};

const stepVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] },
  },
};

const iconVariants: Variants = {
  idle: { scale: 1, rotate: 0 },
  hover: { 
    scale: 1.1, 
    rotate: [0, -10, 10, -5, 0],
    transition: { 
      rotate: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] },
      scale: { duration: 0.2 }
    }
  },
};

const pulseVariants: Variants = {
  idle: { scale: 1, opacity: 0.3 },
  hover: { 
    scale: 1.5, 
    opacity: 0,
    transition: { duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }
  },
};

const connectorVariants: Variants = {
  hidden: { scaleX: 0, opacity: 0 },
  visible: { 
    scaleX: 1, 
    opacity: 1,
    transition: { duration: 0.4, delay: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }
  },
};

export function HowItWorks() {
  return (
    <motion.section
      className="relative py-8"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-50px" }}
      variants={containerVariants}
    >
      {/* Floating card container */}
      <motion.div 
        className="relative bg-gradient-to-br from-card/80 to-card/40 backdrop-blur-xl border border-border/50 rounded-3xl p-6 shadow-lg"
        whileHover={{ y: -2 }}
        transition={{ duration: 0.3 }}
      >
        {/* Section header */}
        <motion.h2 
          className="text-center text-lg font-semibold text-foreground mb-6"
          variants={stepVariants}
        >
          How It Works
        </motion.h2>

        {/* Steps container */}
        <div className="flex items-center justify-between gap-2">
          {steps.map((step, index) => (
            <div key={step.title} className="flex items-center flex-1">
              {/* Step item */}
              <motion.div
                className="flex flex-col items-center flex-1"
                variants={stepVariants}
                whileHover="hover"
                initial="idle"
              >
                {/* Animated icon container */}
                <div className="relative mb-3">
                  {/* Pulse ring */}
                  <motion.div
                    className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${step.gradient}`}
                    variants={pulseVariants}
                  />
                  
                  {/* Icon background */}
                  <motion.div
                    className={`relative w-14 h-14 rounded-2xl bg-gradient-to-br ${step.gradient} flex items-center justify-center shadow-md`}
                    variants={iconVariants}
                  >
                    <step.icon className="w-6 h-6 text-primary-foreground" />
                  </motion.div>

                  {/* Step number badge */}
                  <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-background border border-border flex items-center justify-center">
                    <span className="text-xs font-bold text-foreground">{index + 1}</span>
                  </div>
                </div>

                {/* Text content */}
                <h3 className="text-sm font-semibold text-foreground mb-0.5">
                  {step.title}
                </h3>
                <p className="text-xs text-muted-foreground text-center leading-tight">
                  {step.description}
                </p>
              </motion.div>

              {/* Connector arrow (not after last item) */}
              {index < steps.length - 1 && (
                <motion.div 
                  className="flex items-center justify-center w-8 -mt-8"
                  variants={connectorVariants}
                >
                  <div className="flex items-center">
                    <div className="w-4 h-px bg-gradient-to-r from-border to-muted-foreground/50" />
                    <svg 
                      width="8" 
                      height="8" 
                      viewBox="0 0 8 8" 
                      className="text-muted-foreground/50"
                    >
                      <path 
                        d="M1 1L4 4L1 7" 
                        stroke="currentColor" 
                        strokeWidth="1.5" 
                        strokeLinecap="round" 
                        strokeLinejoin="round"
                        fill="none"
                      />
                    </svg>
                  </div>
                </motion.div>
              )}
            </div>
          ))}
        </div>

        {/* Subtle floating particles */}
        <motion.div
          className="absolute top-4 right-8 w-1.5 h-1.5 rounded-full bg-primary/30"
          animate={{ 
            y: [0, -8, 0],
            opacity: [0.3, 0.6, 0.3]
          }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute bottom-6 left-6 w-1 h-1 rounded-full bg-accent/40"
          animate={{ 
            y: [0, -6, 0],
            opacity: [0.4, 0.7, 0.4]
          }}
          transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
        />
      </motion.div>
    </motion.section>
  );
}
