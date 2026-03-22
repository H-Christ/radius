import { useState, useRef, useEffect } from "react";
import { scoreToColor } from "@/hooks/use-connection-scores";
import { motion, AnimatePresence } from "framer-motion";

function BubbleParticle({ delay, x, size }: { delay: number; x: number; size: number }) {
  const bubbleSize = size * 2.4;
  const wobble = 3 + Math.random() * 3;
  return (
    <motion.div
      className="absolute rounded-full"
      style={{
        width: bubbleSize,
        height: bubbleSize,
        background: "radial-gradient(circle at 35% 35%, hsla(45, 90%, 75%, 0.9), hsla(40, 80%, 55%, 0.6))",
        border: "0.5px solid hsla(45, 85%, 80%, 0.5)",
        boxShadow: "inset 0 -1px 2px hsla(40, 70%, 40%, 0.2), 0 0 3px hsla(45, 80%, 65%, 0.3)",
        left: `calc(50% + ${x}px)`,
        top: 0,
      }}
      animate={{
        y: [-2, -22 - Math.random() * 16],
        x: [0, wobble, -wobble, wobble * 0.5, 0],
        opacity: [0.9, 0],
        scale: [0.5, 1.15, 0.15],
      }}
      transition={{
        duration: 2.0 + Math.random() * 1.2,
        repeat: Infinity,
        delay,
        ease: "easeOut",
      }}
    />
  );
}

export function ConnectivityScale() {
  const [showTooltip, setShowTooltip] = useState(false);
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const particles = [
    { delay: 0, x: -4, size: 3 },
    { delay: 0.3, x: 2, size: 2 },
    { delay: 0.6, x: -1, size: 2.5 },
    { delay: 0.9, x: 5, size: 2 },
    { delay: 1.2, x: -6, size: 1.5 },
    { delay: 0.15, x: 0, size: 3 },
    { delay: 0.7, x: 3, size: 2 },
    { delay: 1.0, x: -3, size: 1.5 },
  ];

  const handleMouseEnter = () => {
    hoverTimerRef.current = setTimeout(() => setShowTooltip(true), 3000);
  };

  const handleMouseLeave = () => {
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    setShowTooltip(false);
  };

  const handleClick = () => {
    setShowTooltip((prev) => !prev);
  };

  useEffect(() => {
    return () => {
      if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    };
  }, []);

  return (
    <div className="relative">
      {/* Interactive area — horizontal layout */}
      <div
        className="flex items-center gap-2 cursor-pointer px-1"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onClick={handleClick}
      >
        {/* Title with spark fizz */}
        <div className="relative flex-shrink-0">
          <div className="absolute inset-x-0 -top-1 h-4 pointer-events-none">
            {particles.map((p, i) => (
              <BubbleParticle key={i} {...p} />
            ))}
          </div>
          <p
            className="text-[11px] font-semibold tracking-wide text-foreground whitespace-nowrap"
            style={{ fontFamily: "'Cormorant Garamond', serif" }}
          >
            Spark Score
          </p>
        </div>

        {/* Low label */}
        <span className="text-[9px] font-mono flex-shrink-0" style={{ color: scoreToColor(0) }}>
          Low
        </span>

        {/* Horizontal gradient bar */}
        <div
          className="h-2.5 rounded-full flex-1 min-w-[100px] max-w-[200px]"
          style={{
            background: `linear-gradient(to right, ${scoreToColor(0)}, ${scoreToColor(25)}, ${scoreToColor(50)}, ${scoreToColor(75)}, ${scoreToColor(100)})`,
          }}
        />

        {/* High label */}
        <span className="text-[9px] font-mono flex-shrink-0" style={{ color: scoreToColor(100) }}>
          High
        </span>
      </div>

      {/* Explainer Tooltip */}
      <AnimatePresence>
        {showTooltip && (
          <motion.div
            initial={{ opacity: 0, y: -5, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -5, scale: 0.95 }}
            transition={{ type: "spring", damping: 25, stiffness: 350 }}
            className="absolute left-0 right-0 top-full mt-1.5 rounded-xl p-3 shadow-lg border border-border/50 z-20"
            style={{
              background: "hsl(var(--card) / 0.95)",
              backdropFilter: "blur(12px)",
            }}
          >
            <button
              onClick={(e) => { e.stopPropagation(); setShowTooltip(false); }}
              className="absolute top-1.5 right-2 text-muted-foreground hover:text-foreground text-xs"
            >
              ×
            </button>
            <p className="text-xs font-semibold text-foreground mb-1.5">
              What's a Spark Score?
            </p>
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              A connection likelihood based on shared interests, personality traits, social circles, and intent alignment. The greener the dot, the higher your potential spark!
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
