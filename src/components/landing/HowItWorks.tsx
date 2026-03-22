import { motion, type Variants } from "framer-motion";
import { MapPin, Users, MessageCircle } from "lucide-react";

const steps = [
  {
    icon: MapPin,
    title: "Turn On",
    description: "Activate Radius or enter an event",
    color: "bg-primary text-primary-foreground",
  },
  {
    icon: Users,
    title: "Discover",
    description: "See who's nearby",
    color: "bg-primary text-primary-foreground",
  },
  {
    icon: MessageCircle,
    title: "Connect",
    description: "Start a conversation",
    color: "bg-success text-success-foreground",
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


const connectorVariants: Variants = {
  hidden: { scaleX: 0, opacity: 0 },
  visible: { 
    scaleX: 1, 
    opacity: 1,
    transition: { duration: 0.4, delay: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }
  },
};

export function HowItWorks({ isNight = false }: { isNight?: boolean }) {
  const cardBg = isNight ? "bg-white/10 border-white/15" : "bg-card border border-border";
  const headingColor = isNight ? "text-white" : "text-foreground";
  const subColor = isNight ? "text-white/70" : "text-muted-foreground";
  const stepColor = isNight ? "bg-white/10 border-white/20" : "bg-card border border-border";

  return (
    <motion.section
      className="relative"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      {/* Floating card container */}
      <motion.div 
        className={`relative rounded-lg p-6 shadow-card ${cardBg}`}
        whileHover={{ y: -1 }}
        transition={{ duration: 0.3 }}
      >
        {/* Section header */}
        <motion.h2 
          className={`text-center text-lg font-semibold ${headingColor} mb-6`}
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
                <div className="relative mb-3 flex-shrink-0">
                  {/* Icon background */}
                  <motion.div
                    className={`relative w-12 h-12 rounded-full ${step.color} flex items-center justify-center shadow-sm`}
                    variants={iconVariants}
                  >
                    <step.icon className="w-5 h-5" />
                  </motion.div>

                  {/* Step number badge */}
                  <div className={`absolute -top-1 -right-1 w-5 h-5 rounded-full ${stepColor} flex items-center justify-center shadow-sm`}>
                    <span className={`text-xs font-semibold ${headingColor}`}>{index + 1}</span>
                  </div>
                </div>

                {/* Text content */}
                <div className="min-h-[2.5rem] flex flex-col items-center justify-start">
                  <h3 className={`text-sm font-semibold ${headingColor} mb-0.5`}>
                    {step.title}
                  </h3>
                  <p className={`text-xs ${subColor} text-center leading-tight`}>
                    {step.description}
                  </p>
                </div>
              </motion.div>

              {/* Connector arrow (not after last item) */}
              {index < steps.length - 1 && (
                <motion.div 
                  className="flex items-center justify-center w-8 -mt-8"
                  variants={connectorVariants}
                >
                  <div className="flex items-center">
                    <div className="w-4 h-px bg-border" />
                    <svg 
                      width="8" 
                      height="8" 
                      viewBox="0 0 8 8" 
                      className="text-muted-foreground"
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
      </motion.div>
    </motion.section>
  );
}
