import { AnimatePresence, motion } from 'framer-motion';
import { Bookmark, BookmarkCheck, Sparkles, Target } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

import {
	ConnectionScore,
	hasSharedIntent,
} from '@/hooks/use-connection-scores';

import { SocialIcons } from './SocialIcons';

type BlipStatus = "normal" | "warning" | "critical";

type RadarBlip = {
  id: string;
  name: string;
  label: string;
  angle: number;
  distance: number;
  status: BlipStatus;
  timeRemaining?: number;
  socialLinks?: { platform: "linkedin" | "instagram"; url: string }[] | null;
  participant?: Record<string, unknown>;
};


interface NearbyRadarProps {
  participants: Record<string, unknown>[];
  connectionScores?: Map<string, ConnectionScore>;
  currentUserIntent?: string;
  onBlipClick?: (participant: Record<string, unknown>) => void;
  highlightBlipId?: string | null;
  onSaveContact?: (participant: Record<string, unknown>) => void;
  isSaved?: (userId: string) => boolean;
  isSaving?: (userId: string) => boolean;
  className?: string;
  getDirection?: (targetUserId: string, currentHeading: number | null) => { angle: number; source: string; confidence: number };
  myHeading?: number | null;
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

function getDisplayLabel(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  const first = parts[0];
  if (parts.length === 1) return first;
  const lastInitial = parts[parts.length - 1][0]?.toUpperCase() ?? "";
  return `${first} ${lastInitial}`;
}

export function NearbyRadar({ participants, connectionScores, currentUserIntent = "Networking with founders", onBlipClick, highlightBlipId, onSaveContact, isSaved, isSaving, className = "", getDirection, myHeading }: NearbyRadarProps) {
  const [sweepAngle, setSweepAngle] = useState(0);
  const [highlightedBlips, setHighlightedBlips] = useState<Set<string>>(new Set());
  const [selectedBlip, setSelectedBlip] = useState<RadarBlip | null>(null);

  // ✅ Tick every second so time-based values (status, timeRemaining) update
const [tick, setTick] = useState(0);
useEffect(() => {
  const id = setInterval(() => setTick((t) => t + 1), 1000);
  return () => clearInterval(id);
}, []);

useEffect(() => {
  const id = setInterval(() => setSweepAngle(a => (a + 2) % 360), 30);
  return () => clearInterval(id);
}, []);

  // ✅ Stable random distances: seeded per-blip ID, stored in a ref
  const distanceMapRef = useRef<Map<string, number>>(new Map());

const distanceHistoryRef = useRef<Map<string, number[]>>(new Map());
const lockedDistanceRef = useRef<Map<string, number>>(new Map());

const getStableDistance = (id: string, bleDistance?: number): number => {
  if (bleDistance != null && bleDistance > 0 && bleDistance < 1) {
    const history = distanceHistoryRef.current.get(id) || [];
    history.push(bleDistance);
    if (history.length > 20) history.shift();
    distanceHistoryRef.current.set(id, history);

    // Check if distance is stable (variance is low)
    if (history.length >= 4) {
      const sorted = [...history].sort((a, b) => a - b);
      const median = sorted[Math.floor(sorted.length / 2)];
      const variance = history.reduce((sum, v) => sum + Math.pow(v - median, 2), 0) / history.length;

      if (variance < 0.03) {
        // Stable — lock the distance
        lockedDistanceRef.current.set(id, median);
        distanceMapRef.current.set(id, median);
        return median;
      }
    }

    // Not stable — smooth toward median with heavy damping
    const sorted = [...history].sort((a, b) => a - b);
    const median = sorted[Math.floor(sorted.length / 2)];
    const prev = distanceMapRef.current.get(id);
    if (prev != null) {
      const smoothed = prev + (median - prev) * 0.06;
      distanceMapRef.current.set(id, smoothed);
      return smoothed;
    }
    distanceMapRef.current.set(id, median);
    return median;
  }

  // No BLE distance — check for locked value
  const locked = lockedDistanceRef.current.get(id);
  if (locked != null) return locked;

  if (!distanceMapRef.current.has(id)) {
    distanceMapRef.current.set(id, 0.3 + Math.random() * 0.5);
  }
  return distanceMapRef.current.get(id)!;
};

// ✅ Angle smoothing — prevents angular jitter on the radar
const angleMapRef = useRef<Map<string, number>>(new Map());
const lockedAngleRef = useRef<Map<string, { angle: number; since: number }>>(new Map());

const getStableAngle = (id: string, rawAngle: number, source: string, confidence: number): number => {
  const prev = angleMapRef.current.get(id);

  // For random source, don't smooth — it's already deterministic
  if (source === 'random') {
    angleMapRef.current.set(id, rawAngle);
    return rawAngle;
  }

  if (prev == null) {
    angleMapRef.current.set(id, rawAngle);
    return rawAngle;
  }

  // Angular difference (shortest path)
  let diff = rawAngle - prev;
  if (diff > 180) diff -= 360;
  if (diff < -180) diff += 360;

  // Small jitter (< 5°) — lock in place
  if (Math.abs(diff) < 5) {
    const lock = lockedAngleRef.current.get(id);
    if (lock && Date.now() - lock.since < 10000) {
      return lock.angle;
    }
    lockedAngleRef.current.set(id, { angle: prev, since: Date.now() });
    return prev;
  }

  // Clear lock on meaningful movement
  lockedAngleRef.current.delete(id);

  // Damping factor based on confidence: high confidence = more responsive
  const alpha = source === 'uwb' ? 0.3 : (0.04 + confidence * 0.08);
  const smoothed = ((prev + diff * alpha) % 360 + 360) % 360;
  angleMapRef.current.set(id, smoothed);
  return smoothed;
};

  // ✅ Clean up stale refs for participants that are no longer present
  useEffect(() => {
    const currentIds = new Set(participants.map((p) => p.id));
    for (const key of distanceMapRef.current.keys()) {
      if (!currentIds.has(key)) {
        distanceMapRef.current.delete(key);
        distanceHistoryRef.current.delete(key);
        lockedDistanceRef.current.delete(key);
        angleMapRef.current.delete(key);
        lockedAngleRef.current.delete(key);
      }
    }
  }, [participants]);

  // ✅ Recomputes every second (tick) so status/timeRemaining stay fresh
const blips: RadarBlip[] = useMemo(() => {
  return participants.map((p, index) => {
    const profile = p.profiles as any;
    const timeRemaining = getTimeRemaining(p.last_proximity_at as string);
    const direction = getDirection?.(p.user_id as string, myHeading ?? null);
    const rawAngle = direction ? direction.angle : (index * (360 / participants.length) + 15) % 360;
    const angle = getStableAngle(
      p.id as string,
      rawAngle,
      direction?.source ?? 'random',
      direction?.confidence ?? 0
    );
    const distance = getStableDistance(p.id as string, p.distance as number);
    return {
      id: p.id as string,
      name: profile?.display_name || "Unknown",
      label: getDisplayLabel(profile?.display_name || "?"),
      angle,
      distance,
      status: getStatus(timeRemaining),
      timeRemaining,
      participant: p,
      socialLinks: profile?.social_links || null,
    };
  });
}, [participants, tick, getDirection, myHeading]);// <-- tick forces recompute every second

  // blipPositions derives from blips, so it also updates every second
  const blipPositions = useMemo(() => {
    const positioned = blips.map((blip) => {
      const radians = (blip.angle - 90) * (Math.PI / 180);
      const maxRadius = 42;
      const x = 50 + Math.cos(radians) * blip.distance * maxRadius;
      const y = 50 + Math.sin(radians) * blip.distance * maxRadius;
      return { ...blip, x, y };
    });

    // Label collision resolution. Dots stay at exact position; only labels move.
    // Try a ring of candidate offsets (above/below/sides/diagonals at increasing
    // radii) and pick the first one that doesn't overlap any already-placed label.
    type Pos = (typeof positioned)[number] & { labelDx: number; labelDy: number };
    const withLabels: Pos[] = positioned.map((b) => ({ ...b, labelDx: 0, labelDy: -3.2 }));

    // Place denser/lower dots first so outliers find slots more easily.
    const order = withLabels
      .map((_, i) => i)
      .sort((a, b) => withLabels[a].y - withLabels[b].y || withLabels[a].id.localeCompare(withLabels[b].id));

    const placed: { x: number; y: number; halfW: number; halfH: number }[] = [];
    const halfH = 1.4;

    // Candidate offsets in (dx, dy) — prefer above, then below, then sides,
    // then diagonals at increasing distance from the dot.
    const candidates: { dx: number; dy: number }[] = [
      { dx: 0, dy: -3.2 },
      { dx: 0, dy: 3.6 },
      { dx: 0, dy: -5.6 },
      { dx: 0, dy: 6.0 },
    ];
    // Add ring of side/diagonal offsets at increasing radii
    for (const r of [4.5, 6.5, 8.5, 11, 14]) {
      for (const a of [-30, 30, -60, 60, -90, 90, -120, 120, -150, 150, 180]) {
        const rad = (a - 90) * (Math.PI / 180);
        candidates.push({ dx: Math.cos(rad) * r, dy: Math.sin(rad) * r });
      }
    }

    for (const i of order) {
      const b = withLabels[i];
      const halfW = Math.max(2.5, b.label.length * 0.65);
      let chosen = candidates[0];
      for (const c of candidates) {
        const cx = b.x + c.dx;
        const cy = b.y + c.dy;
        // Keep label inside the visible viewBox area (5..95 with small margin)
        if (cx - halfW < 6 || cx + halfW > 94 || cy - halfH < 6 || cy + halfH > 94) continue;
        const collides = placed.some(
          (p) =>
            Math.abs(p.x - cx) < p.halfW + halfW + 0.5 &&
            Math.abs(p.y - cy) < p.halfH + halfH + 0.4,
        );
        if (!collides) {
          chosen = c;
          break;
        }
        chosen = c; // remember last as fallback
      }
      b.labelDx = chosen.dx;
      b.labelDy = chosen.dy;
      placed.push({ x: b.x + chosen.dx, y: b.y + chosen.dy, halfW, halfH });
    }

    return withLabels;
  }, [blips]);

  const getBlipColor = (blipId: string) => {
    const cs = connectionScores?.get(blipId);
    if (cs) return cs.color;
    return "hsl(var(--primary))";
  };

  const getBlipScore = (blipId: string) => {
    return connectionScores?.get(blipId)?.score ?? 50;
  };

  const handleBlipClick = (blip: any) => {
    setSelectedBlip(blip);
    onBlipClick?.(blip.participant);
  };

  return (
    <div className={`relative ${className}`} style={{ height: 'calc(100vh - 340px)' }}>
      {/* Radar Container — fills remaining screen, edge-to-edge */}
      <div className="relative w-full h-full">
        <svg
          viewBox="5 5 90 90"
          preserveAspectRatio="xMidYMid meet"
          className="absolute inset-0 w-full h-full"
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
              <stop offset="0%" stopColor="hsl(220 25% 18% / 0.55)" />
              <stop offset="60%" stopColor="hsl(220 20% 14% / 0.40)" />
              <stop offset="100%" stopColor="hsl(220 15% 10% / 0.30)" />
            </radialGradient>

            {/* Center icon gradient */}
            <radialGradient id="centerGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="hsl(var(--primary))" />
              <stop offset="100%" stopColor="hsl(var(--primary) / 0.6)" />
            </radialGradient>

            {/* Strong glow for center */}
            <filter id="centerGlowFilter">
              <feGaussianBlur stdDeviation="1.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Full background fill */}
          <rect x="0" y="0" width="100" height="100" fill="hsl(220 15% 10% / 0.15)" />

          {/* Single combined background circle */}
          <circle cx="50" cy="50" r="45" fill="url(#radarBg)" />

          {/* Radar rings */}
          {[0.25, 0.5, 0.75, 1].map((scale, i) => (
            <circle
              key={i}
              cx="50"
              cy="50"
              r={45 * scale}
              fill="none"
              stroke="hsl(var(--primary) / 0.4)"
              strokeWidth={i === 3 ? "0.6" : "0.4"}
              strokeDasharray={i === 3 ? "none" : "3 3"}
            />
          ))}

          {/* Cross lines — extend beyond circle */}
          <line x1="50" y1="0" x2="50" y2="100" stroke="hsl(var(--primary) / 0.25)" strokeWidth="0.3" />
          <line x1="0" y1="50" x2="100" y2="50" stroke="hsl(var(--primary) / 0.25)" strokeWidth="0.3" />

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

        {/* Center glow ring */}
        <motion.circle
          cx="50"
          cy="50"
          r={5.5}
          initial={{ r: 5.5 }}
          fill="none"
          stroke="hsl(var(--primary) / 0.3)"
          strokeWidth="0.5"
          animate={{ r: [5.5, 7, 5.5], opacity: [0.4, 0.15, 0.4] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        />
        {/* Center filled circle */}
        <circle
          cx="50"
          cy="50"
          r="4.5"
          fill="url(#centerGlow)"
          filter="url(#centerGlowFilter)"
        />
        {/* Person silhouette – head */}
        <circle cx="50" cy="48.2" r="1.4" fill="hsl(var(--primary-foreground))" />
        {/* Person silhouette – body */}
        <path d="M 47.2 53.2 Q 47.2 50.6 50 50.6 Q 52.8 50.6 52.8 53.2" fill="hsl(var(--primary-foreground))" />

          {/* Blips */}
          <AnimatePresence>
            {blipPositions.map((blip) => {
              const score = getBlipScore(blip.id) || 0;
              const participant = (blip as any).participant;
              const isIntentMatch = hasSharedIntent(currentUserIntent, participant?.profiles?.intent);
              // Higher spark = bigger pulse, faster animation, more opacity
              const pulseMaxR = 3 + (score / 100) * 4; // 3-7
              const pulseDuration = 3 - (score / 100) * 1.5; // 3s (low) → 1.5s (high)
              const pulseOpacity = 0.2 + (score / 100) * 0.6; // 0.2-0.8
              const dotRadius = 1.0 + (score / 100) * 0.8; // 1.0-1.8 (smaller)

              return (
              <motion.g
                key={blip.id}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1, x: blip.x - 50, y: blip.y - 50 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{ x: { type: "tween", duration: 1.2, ease: "easeOut" }, y: { type: "tween", duration: 1.2, ease: "easeOut" } }}
                style={{ cursor: "pointer", transformOrigin: "50px 50px" }}
                onClick={() => handleBlipClick(blip)}
              >
                {/* Shared intent ring — dashed golden ring for intent matches */}
                {isIntentMatch && (
                  <motion.circle
                    cx={50}
                    cy={50}
                    r={dotRadius + 2.5}
                    initial={{ r: dotRadius + 2.5 }}
                    fill="none"
                    stroke="hsl(45, 90%, 55%)"
                    strokeWidth={0.5}
                    strokeDasharray="1.5 1"
                    animate={{
                      r: [dotRadius + 2.5, dotRadius + 4, dotRadius + 2.5],
                      opacity: [0.7, 0.3, 0.7],
                    }}
                    transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                  />
                )}

                {/* Pulse ring — intensity scales with Spark score */}
                <motion.circle
                  cx={50}
                  cy={50}
                  r={3}
                  initial={{ r: 3 }}
                  fill="none"
                  stroke={getBlipColor(blip.id)}
                  strokeWidth={0.3 + (score / 100) * 0.4}
                  animate={{
                    r: [3, pulseMaxR, 3],
                    opacity: [pulseOpacity, 0.1, pulseOpacity],
                  }}
                  transition={{ duration: pulseDuration, repeat: Infinity, ease: "easeInOut" }}
                />

                {/* Blip dot */}
                <motion.circle
                  cx={50}
                  cy={50}
                  r={dotRadius}
                  fill={getBlipColor(blip.id)}
                  filter="url(#modernGlow)"
                  animate={{
                    scale: highlightedBlips.has(blip.id) ? [1, 1.3, 1] : 1,
                  }}
                  transition={{ duration: 0.5 }}
                />


                {/* Connector line from dot to displaced label */}
                {(() => {
                  const dx = (blip as any).labelDx ?? 0;
                  const dy = (blip as any).labelDy ?? -3.2;
                  const displaced = Math.abs(dx) > 0.1 || Math.abs(dy + 3.2) > 0.1;
                  if (!displaced) return null;
                  // Stop the line ~1.3 units short of the label center toward the dot
                  const len = Math.hypot(dx, dy) || 1;
                  const ux = dx / len;
                  const uy = dy / len;
                  const labelGap = 1.5;
                  return (
                    <line
                      x1={50 + ux * dotRadius}
                      y1={50 + uy * dotRadius}
                      x2={50 + dx - ux * labelGap}
                      y2={50 + dy - uy * labelGap}
                      stroke={getBlipColor(blip.id)}
                      strokeWidth={0.18}
                      strokeOpacity={0.55}
                    />
                  );
                })()}

                {/* Name label: First name + last initial */}
                <text
                  x={50 + ((blip as any).labelDx ?? 0)}
                  y={50 + ((blip as any).labelDy ?? -3.2)}
                  textAnchor="middle"
                  fontSize="2"
                  fontWeight="600"
                  fill={getBlipColor(blip.id)}
                  className="select-none"
                  style={{
                    fontFamily: "system-ui, sans-serif",
                  }}
                >
                  {blip.label}
                </text>
              </motion.g>
              );
            })}

          </AnimatePresence>
        </svg>

      </div>



      {/* Selected Profile Popup */}
      <AnimatePresence>
        {selectedBlip && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="absolute bottom-4 left-4 right-4 rounded-2xl p-5 shadow-xl z-10 border border-white/10"
            style={{
              background: "hsl(var(--card) / 0.85)",
              backdropFilter: "blur(20px) saturate(1.4)",
              WebkitBackdropFilter: "blur(20px) saturate(1.4)",
            }}
          >
            <button
              onClick={() => setSelectedBlip(null)}
              className="absolute top-3 right-3 w-7 h-7 flex items-center justify-center rounded-full bg-muted/50 text-muted-foreground hover:text-foreground transition-colors"
            >
              ×
            </button>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                <span className="text-sm font-bold text-primary text-center px-1 leading-tight">{selectedBlip.label}</span>
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h4 className="font-semibold text-foreground">{selectedBlip.name}</h4>
                  <SocialIcons links={selectedBlip.socialLinks} />
                </div>
                <p className="text-xs text-muted-foreground">
                  {Math.floor(selectedBlip.timeRemaining! / 60)}:{String(Math.floor(selectedBlip.timeRemaining! % 60)).padStart(2, '0')} remaining
                </p>
              </div>
            </div>

            {/* Intent */}
            {(selectedBlip as any).participant?.profiles?.intent && (
              <div className={`flex items-center gap-2 px-3 py-2 rounded-lg border ${
                hasSharedIntent(currentUserIntent, (selectedBlip as any).participant.profiles.intent)
                  ? "bg-amber-500/10 border-amber-500/20"
                  : "bg-primary/5 border-primary/10"
              }`}>
                <Target className={`w-3.5 h-3.5 flex-shrink-0 ${
                  hasSharedIntent(currentUserIntent, (selectedBlip as any).participant.profiles.intent)
                    ? "text-amber-500"
                    : "text-primary"
                }`} />
                <span className="text-sm font-semibold text-foreground">
                  {(selectedBlip as any).participant.profiles.intent}
                </span>
                {hasSharedIntent(currentUserIntent, (selectedBlip as any).participant.profiles.intent) && (
                  <span className="ml-auto text-[10px] font-bold text-amber-500 bg-amber-500/10 px-1.5 py-0.5 rounded-full uppercase">
                    shared intent
                  </span>
                )}
              </div>
            )}

            {/* Conversation Starter from interests */}
            {(selectedBlip as any).participant?.profiles?.interests?.length > 0 && (
              <div className="flex items-start gap-2 px-3 py-2 rounded-lg bg-muted/40">
                <Sparkles className="w-3.5 h-3.5 text-primary flex-shrink-0 mt-0.5" />
                <p className="text-xs text-muted-foreground">
                  Ask about their love of{" "}
                  <span className="text-foreground font-medium">
                    {(selectedBlip as any).participant.profiles.interests[0]}
                  </span>
                </p>
              </div>
            )}

            {/* Save Info Button */}
            {onSaveContact && (
              <button
                onClick={() => onSaveContact((selectedBlip as any).participant)}
                disabled={isSaving?.((selectedBlip as any).participant?.user_id)}
                className={`w-full flex items-center justify-center gap-1.5 text-xs font-medium rounded-lg py-2.5 mt-2 transition-all active:scale-[0.98] ${
                  isSaved?.((selectedBlip as any).participant?.user_id)
                    ? "text-primary bg-primary/15 border border-primary/20"
                    : "text-muted-foreground bg-muted hover:bg-muted/80"
                }`}
              >
                {isSaved?.((selectedBlip as any).participant?.user_id) ? (
                  <>
                    <BookmarkCheck className="w-3.5 h-3.5" />
                    <span>Saved</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="w-3.5 h-3.5" />
                    <span>{isSaving?.((selectedBlip as any).participant?.user_id) ? "Saving…" : "Save Info"}</span>
                  </>
                )}
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
