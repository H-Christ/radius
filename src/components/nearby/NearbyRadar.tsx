import { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SocialIcons } from "./SocialIcons";

type BlipStatus = "normal" | "warning" | "critical";

type RadarBlip = {
  id: string;
  name: string;
  initials: string;
  angle: number;
  distance: number;
  status: BlipStatus;
  timeRemaining?: number;
  socialLinks?: { platform: "linkedin" | "instagram"; url: string }[];
};

interface NearbyRadarProps {
  participants: any[];
  onBlipClick?: (participant: any) => void;
  className?: string;
}

function getTimeRemaining(lastProximityAt: string | null): number {
  if (!lastProximityAt) return 0;
  const lastPing = new Date(lastProximityAt).getTime();
  const now = Date.now();
  const elapsed = (now - lastPing) / 1000;
  return Math.max(0, 120 - elapsed);
}

function getStatus(timeRemaining: number): BlipStatus {
  if (timeRemaining <= 30) return "critical";
  if (timeRemaining <= 60) return "warning";
  return "normal";
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function NearbyRadar({ participants, onBlipClick, className = "" }: NearbyRadarProps) {
  const [sweepAngle, setSweepAngle] = useState(0);
  const [highlightedBlips, setHighlightedBlips] = useState<Set<string>>(new Set());
  const [selectedBlip, setSelectedBlip] = useState<RadarBlip | null>(null);

  // Convert participants to radar blips
  const blips: RadarBlip[] = useMemo(() => {
    return participants.map((p, index) => {
      const profile = p.profiles;
      const timeRemaining = getTimeRemaining(p.last_proximity_at);
      // Distribute blips in a circular pattern
      const angle = (index * (360 / participants.length) + 15) % 360;
      const distance = 0.3 + Math.random() * 0.5; // Random distance between 0.3 and 0.8
      
      return {
        id: p.id,
        name: profile?.display_name || "Unknown",
        initials: getInitials(profile?.display_name || "?"),
        angle,
        distance,
        status: getStatus(timeRemaining),
        timeRemaining,
        participant: p,
        socialLinks: profile?.social_links || null,
      };
    });
  }, [participants]);

  // Animate sweep
  useEffect(() => {
    const interval = setInterval(() => {
      setSweepAngle((prev) => (prev + 1.5) % 360);
    }, 50);
    return () => clearInterval(interval);
  }, []);

  // Highlight blips as sweep passes
  useEffect(() => {
    const newHighlighted = new Set<string>();
    blips.forEach((blip) => {
      const angleDiff = Math.abs(sweepAngle - blip.angle);
      if (angleDiff < 20 || angleDiff > 340) {
        newHighlighted.add(blip.id);
      }
    });
    setHighlightedBlips(newHighlighted);
  }, [sweepAngle, blips]);

  const blipPositions = useMemo(() => {
    return blips.map((blip) => {
      const radians = (blip.angle - 90) * (Math.PI / 180);
      const maxRadius = 42;
      const x = 50 + Math.cos(radians) * blip.distance * maxRadius;
      const y = 50 + Math.sin(radians) * blip.distance * maxRadius;
      return { ...blip, x, y };
    });
  }, [blips]);

  const getBlipColor = (status: BlipStatus) => {
    switch (status) {
      case "warning":
        return "hsl(var(--warning))";
      case "critical":
        return "hsl(var(--destructive))";
      default:
        return "hsl(var(--primary))";
    }
  };

  const handleBlipClick = (blip: any) => {
    setSelectedBlip(blip);
    onBlipClick?.(blip.participant);
  };

  return (
    <div className={`relative ${className}`}>
      {/* Radar Container */}
      <div className="relative aspect-square w-full max-w-[400px] mx-auto">
        <svg
          viewBox="0 0 100 100"
          className="w-full h-full"
          style={{ filter: "drop-shadow(0 0 20px hsl(var(--primary) / 0.2))" }}
        >
          <defs>
            {/* Radar sweep gradient */}
            <linearGradient id="modernRadarGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="hsl(var(--primary) / 0)" />
              <stop offset="100%" stopColor="hsl(var(--primary) / 0.4)" />
            </linearGradient>

            {/* Glow filter */}
            <filter id="modernGlow">
              <feGaussianBlur stdDeviation="0.8" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            {/* Radial gradient for background */}
            <radialGradient id="radarBg" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="hsl(var(--primary) / 0.05)" />
              <stop offset="100%" stopColor="hsl(var(--background))" />
            </radialGradient>
          </defs>

          {/* Background */}
          <circle cx="50" cy="50" r="48" fill="url(#radarBg)" />

          {/* Radar rings */}
          {[0.25, 0.5, 0.75, 1].map((scale, i) => (
            <circle
              key={i}
              cx="50"
              cy="50"
              r={45 * scale}
              fill="none"
              stroke="hsl(var(--primary) / 0.2)"
              strokeWidth="0.3"
              strokeDasharray={i === 3 ? "none" : "2 2"}
            />
          ))}

          {/* Cross lines */}
          <line x1="50" y1="5" x2="50" y2="95" stroke="hsl(var(--primary) / 0.15)" strokeWidth="0.3" />
          <line x1="5" y1="50" x2="95" y2="50" stroke="hsl(var(--primary) / 0.15)" strokeWidth="0.3" />

          {/* Sweep */}
          <g transform={`rotate(${sweepAngle} 50 50)`}>
            <path
              d="M 50 50 L 50 5 A 45 45 0 0 1 95 50 Z"
              fill="url(#modernRadarGradient)"
              opacity="0.6"
            />
            <line
              x1="50"
              y1="50"
              x2="50"
              y2="5"
              stroke="hsl(var(--primary))"
              strokeWidth="0.5"
              filter="url(#modernGlow)"
            />
          </g>

          {/* Center dot (you) */}
          <circle
            cx="50"
            cy="50"
            r="2.5"
            fill="hsl(var(--primary))"
            filter="url(#modernGlow)"
          />
          <circle
            cx="50"
            cy="50"
            r="4"
            fill="none"
            stroke="hsl(var(--primary))"
            strokeWidth="0.3"
            opacity="0.5"
          />

          {/* Blips */}
          <AnimatePresence>
            {blipPositions.map((blip) => (
              <motion.g
                key={blip.id}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                style={{ cursor: "pointer" }}
                onClick={() => handleBlipClick(blip)}
              >
                {/* Pulse ring */}
                <motion.circle
                  cx={blip.x}
                  cy={blip.y}
                  r={highlightedBlips.has(blip.id) ? 4 : 3}
                  fill="none"
                  stroke={getBlipColor(blip.status)}
                  strokeWidth="0.4"
                  animate={{
                    r: highlightedBlips.has(blip.id) ? [3, 6, 3] : [3, 4, 3],
                    opacity: highlightedBlips.has(blip.id) ? [0.8, 0.2, 0.8] : [0.4, 0.2, 0.4],
                  }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                />

                {/* Blip dot */}
                <motion.circle
                  cx={blip.x}
                  cy={blip.y}
                  r="2"
                  fill={getBlipColor(blip.status)}
                  filter="url(#modernGlow)"
                  animate={{
                    scale: highlightedBlips.has(blip.id) ? [1, 1.3, 1] : 1,
                  }}
                  transition={{ duration: 0.5 }}
                />

                {/* Initials label */}
                <text
                  x={blip.x}
                  y={blip.y - 5}
                  textAnchor="middle"
                  fontSize="2.5"
                  fontWeight="600"
                  fill={getBlipColor(blip.status)}
                  className="select-none"
                  style={{
                    fontFamily: "system-ui, sans-serif",
                  }}
                >
                  {blip.initials}
                </text>
              </motion.g>
            ))}
          </AnimatePresence>
        </svg>

        {/* Center label */}
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none">
          <div className="text-[10px] text-primary font-medium mt-8 opacity-60">YOU</div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex justify-center gap-6 mt-4 text-xs">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-primary" />
          <span className="text-muted-foreground">Active</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-warning" />
          <span className="text-muted-foreground">Fading</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-destructive" />
          <span className="text-muted-foreground">Leaving</span>
        </div>
      </div>

      {/* Selected Profile Popup */}
      <AnimatePresence>
        {selectedBlip && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="absolute bottom-20 left-4 right-4 bg-card border border-border rounded-xl p-4 shadow-lg"
          >
            <button
              onClick={() => setSelectedBlip(null)}
              className="absolute top-2 right-2 text-muted-foreground hover:text-foreground"
            >
              ×
            </button>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                <span className="text-lg font-bold text-primary">{selectedBlip.initials}</span>
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h4 className="font-semibold">{selectedBlip.name}</h4>
                  <SocialIcons links={selectedBlip.socialLinks} />
                </div>
                <p className="text-xs text-muted-foreground">
                  {Math.floor(selectedBlip.timeRemaining! / 60)}:{String(Math.floor(selectedBlip.timeRemaining! % 60)).padStart(2, '0')} remaining
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
