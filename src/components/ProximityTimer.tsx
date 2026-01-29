import { useState, useEffect, useRef } from 'react';
import { Timer, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ProximityTimerProps {
  lastProximityAt: string | null;
  gracePeriodMs?: number;
  className?: string;
}

/**
 * Displays visibility status for nearby profiles.
 * - When actively nearby (>90s): Shows "2m visibility" indicator
 * - When fading (<90s): Shows countdown timer
 */
export function ProximityTimer({ 
  lastProximityAt, 
  gracePeriodMs = 2 * 60 * 1000, // 2 minutes default
  className 
}: ProximityTimerProps) {
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);
  const [showRipple, setShowRipple] = useState(false);
  const wasActivelyNearbyRef = useRef(false);

  useEffect(() => {
    if (!lastProximityAt) {
      setRemainingSeconds(null);
      wasActivelyNearbyRef.current = false;
      return;
    }

    const calculateRemaining = () => {
      const lastSeen = new Date(lastProximityAt).getTime();
      const expiresAt = lastSeen + gracePeriodMs;
      const now = Date.now();
      const remaining = Math.max(0, Math.floor((expiresAt - now) / 1000));
      setRemainingSeconds(remaining);
    };

    calculateRemaining();
    const interval = setInterval(calculateRemaining, 1000);

    return () => clearInterval(interval);
  }, [lastProximityAt, gracePeriodMs]);

  // Trigger ripple animation when transitioning to "actively nearby"
  useEffect(() => {
    const isActivelyNearby = remainingSeconds !== null && remainingSeconds > 90;
    
    if (isActivelyNearby && !wasActivelyNearbyRef.current) {
      setShowRipple(true);
      const timeout = setTimeout(() => setShowRipple(false), 1500);
      return () => clearTimeout(timeout);
    }
    
    wasActivelyNearbyRef.current = isActivelyNearby;
  }, [remainingSeconds]);

  if (remainingSeconds === null) return null;

  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;
  const isLow = remainingSeconds <= 30;
  const isCritical = remainingSeconds <= 10;
  const isActivelyNearby = remainingSeconds > 90;

  const progress = ((gracePeriodMs / 1000 - remainingSeconds) / (gracePeriodMs / 1000)) * 100;

  // Show "2m visibility" indicator when actively nearby
  if (isActivelyNearby) {
    return (
      <div className={cn("relative", className)}>
        {showRipple && (
          <>
            <div className="absolute inset-0 rounded-full bg-primary/30 animate-[ripple_1.5s_ease-out]" />
            <div className="absolute inset-0 rounded-full bg-primary/20 animate-[ripple_1.5s_ease-out_0.2s]" />
          </>
        )}
        
        <div 
          className={cn(
            "relative flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium",
            "bg-muted text-muted-foreground"
          )}
        >
          <Clock className="w-3 h-3" />
          <span>2m visibility</span>
        </div>
      </div>
    );
  }

  // Show countdown timer when fading
  return (
    <div 
      className={cn(
        "flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium transition-colors duration-300",
        isCritical 
          ? "bg-destructive/20 text-destructive animate-pulse" 
          : isLow 
            ? "bg-warning/20 text-warning" 
            : "bg-muted text-muted-foreground",
        className
      )}
    >
      <Timer className={cn(
        "w-3 h-3",
        isCritical && "animate-pulse"
      )} />
      <span className="tabular-nums">
        {minutes}:{seconds.toString().padStart(2, '0')}
      </span>
    </div>
  );
}
