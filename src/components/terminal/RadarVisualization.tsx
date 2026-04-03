import { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";

type BlipStatus = "normal" | "warning" | "critical";

type RadarBlip = {
  id: string;
  name: string;
  initials: string;
  angle: number; // 0-360 degrees
  distance: number; // 0-1 (center to edge)
  status: BlipStatus;
  timeRemaining?: number; // seconds
};

interface RadarVisualizationProps {
  blips: RadarBlip[];
  onBlipClick?: (blip: RadarBlip) => void;
  className?: string;
  radius?: number;
}

export function RadarVisualization({
  blips,
  onBlipClick,
  className = "",
  radius = 30,
}: RadarVisualizationProps) {
  const [sweepAngle, setSweepAngle] = useState(0);
  const [highlightedBlips, setHighlightedBlips] = useState<Set<string>>(new Set());

  // Animate sweep
  useEffect(() => {
    const interval = setInterval(() => {
      setSweepAngle((prev) => (prev + 2) % 360);
    }, 50);
    return () => clearInterval(interval);
  }, []);

  // Highlight blips as sweep passes
  useEffect(() => {
    const newHighlighted = new Set<string>();
    blips.forEach((blip) => {
      const angleDiff = Math.abs(sweepAngle - blip.angle);
      if (angleDiff < 30 || angleDiff > 330) {
        newHighlighted.add(blip.id);
      }
    });
    setHighlightedBlips(newHighlighted);
  }, [sweepAngle, blips]);

  const blipPositions = useMemo(() => {
    return blips.map((blip) => {
      const radians = (blip.angle - 90) * (Math.PI / 180);
      const maxRadius = 45; // percentage from center
      const x = 50 + Math.cos(radians) * blip.distance * maxRadius;
      const y = 50 + Math.sin(radians) * blip.distance * maxRadius;
      return { ...blip, x, y };
    });
  }, [blips]);

  const getBlipColor = (status: BlipStatus) => {
    switch (status) {
      case "warning":
        return "hsl(38 100% 50%)";
      case "critical":
        return "hsl(0 100% 50%)";
      default:
        return "hsl(120 100% 50%)";
    }
  };

  const getStatusClass = (status: BlipStatus) => {
    switch (status) {
      case "warning":
        return "radar-blip-warning";
      case "critical":
        return "radar-blip-critical";
      default:
        return "radar-blip";
    }
  };

  return (
    <div className={`relative ${className}`}>
      <svg
        viewBox="0 0 100 100"
        className="w-full h-full"
        style={{ filter: "drop-shadow(0 0 10px hsl(120 100% 50% / 0.3))" }}
      >
        <defs>
          {/* Clip to circle */}
          <clipPath id="radarClip">
            <circle cx="50" cy="50" r="45" />
          </clipPath>

          {/* Radar sweep gradient */}
          <linearGradient id="radarGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="hsl(120 100% 50% / 0)" />
            <stop offset="100%" stopColor="hsl(120 100% 50% / 0.3)" />
          </linearGradient>
          
          {/* Glow filter */}
          <filter id="glow">
            <feGaussianBlur stdDeviation="1" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <g clipPath="url(#radarClip)">
        {/* Background circle */}
        <circle
          cx="50"
          cy="50"
          r="45"
          fill="hsl(0 0% 2%)"
          stroke="none"
        />

        {/* Radar rings */}
        {[0.25, 0.5, 0.75, 1].map((scale, i) => (
          <circle
            key={i}
            cx="50"
            cy="50"
            r={45 * scale}
            className="radar-ring"
            strokeWidth="0.3"
          />
        ))}

        {/* Cross lines */}
        <line x1="50" y1="5" x2="50" y2="95" stroke="hsl(120 60% 20%)" strokeWidth="0.3" />
        <line x1="5" y1="50" x2="95" y2="50" stroke="hsl(120 60% 20%)" strokeWidth="0.3" />
        <line x1="15" y1="15" x2="85" y2="85" stroke="hsl(120 60% 15%)" strokeWidth="0.2" />
        <line x1="85" y1="15" x2="15" y2="85" stroke="hsl(120 60% 15%)" strokeWidth="0.2" />

        {/* Sweep */}
        <g transform={`rotate(${sweepAngle} 50 50)`}>
          <path
            d="M 50 50 L 50 5 A 45 45 0 0 1 95 50 Z"
            fill="url(#radarGradient)"
            opacity="0.5"
          />
          <line
            x1="50"
            y1="50"
            x2="50"
            y2="5"
            stroke="hsl(120 100% 50%)"
            strokeWidth="0.5"
            filter="url(#glow)"
          />
        </g>

        {/* Center dot */}
        <circle
          cx="50"
          cy="50"
          r="2"
          fill="hsl(120 100% 50%)"
          filter="url(#glow)"
        />

        {/* Blips */}
        <AnimatePresence>
          {blipPositions.map((blip) => (
            <motion.g
              key={blip.id}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              style={{ cursor: onBlipClick ? "pointer" : "default" }}
              onClick={() => onBlipClick?.(blip)}
            >
              {/* Blip glow ring */}
              <motion.circle
                cx={blip.x}
                cy={blip.y}
                r={highlightedBlips.has(blip.id) ? 4 : 3}
                fill="none"
                stroke={getBlipColor(blip.status)}
                strokeWidth="0.3"
                animate={{
                  r: highlightedBlips.has(blip.id) ? [3, 5, 3] : 3,
                  opacity: highlightedBlips.has(blip.id) ? [0.5, 1, 0.5] : 0.5,
                }}
                transition={{ duration: 1, repeat: Infinity }}
              />
              
              {/* Blip dot */}
              <circle
                cx={blip.x}
                cy={blip.y}
                r="1.5"
                className={getStatusClass(blip.status)}
              />

              {/* Blip label */}
              <text
                x={blip.x}
                y={blip.y - 4}
                textAnchor="middle"
                fontSize="2.5"
                fill={getBlipColor(blip.status)}
                style={{
                  fontFamily: "monospace",
                  textShadow: `0 0 3px ${getBlipColor(blip.status)}`,
                }}
              >
                {blip.initials}
              </text>
            </motion.g>
          ))}
        </AnimatePresence>

        {/* Range indicator */}
        <text
          x="92"
          y="52"
          fontSize="2.5"
          fill="hsl(120 60% 40%)"
          style={{ fontFamily: "monospace" }}
        >
          {radius}ft
        </text>
        </g>
      </svg>

      {/* Legend */}
      <div className="absolute bottom-2 left-2 flex flex-col gap-1 text-xs font-mono">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[hsl(120_100%_50%)]" />
          <span className="terminal-text-dim">ACTIVE</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[hsl(38_100%_50%)]" />
          <span className="terminal-text-dim">WARNING</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[hsl(0_100%_50%)]" />
          <span className="terminal-text-dim">CRITICAL</span>
        </div>
      </div>

      {/* Active count */}
      <div className="absolute top-2 right-2 font-mono text-xs terminal-text">
        <span className="terminal-text-dim">CONTACTS:</span> {blips.length}
      </div>
    </div>
  );
}

export type { RadarBlip, BlipStatus };
