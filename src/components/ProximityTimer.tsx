import { useState, useEffect } from 'react';
import { Timer, Sparkles, Radio } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ProximityTimerProps {
  lastProximityAt: string | null;
  gracePeriodMs?: number;
  className?: string;
}

// Fun messages that rotate when someone is actively nearby
const NEARBY_MESSAGES = [
  "Nearby!",
  "Say hi! 👋",
  "Close by",
  "In range",
];

/**
 * Displays a countdown timer showing remaining visibility time.
 * When someone is actively nearby (timer > 90s), shows a friendly indicator.
 * Automatically updates every second.
 */
export function ProximityTimer({ 
  lastProximityAt, 
  gracePeriodMs = 2 * 60 * 1000, // 2 minutes default
  className 
}: ProximityTimerProps) {
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    if (!lastProximityAt) {
      setRemainingSeconds(null);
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

  // Rotate through fun messages every 5 seconds when actively nearby
  useEffect(() => {
    if (remainingSeconds === null || remainingSeconds <= 90) return;
    
    const messageInterval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % NEARBY_MESSAGES.length);
    }, 5000);

    return () => clearInterval(messageInterval);
  }, [remainingSeconds]);

  if (remainingSeconds === null) return null;

  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;
  const isLow = remainingSeconds <= 30;
  const isCritical = remainingSeconds <= 10;
  const isActivelyNearby = remainingSeconds > 90; // More than 1.5 minutes = actively nearby

  // Calculate progress percentage (inverse - fills up as time runs out)
  const progress = ((gracePeriodMs / 1000 - remainingSeconds) / (gracePeriodMs / 1000)) * 100;

  // Show friendly "nearby" indicator when actively present
  if (isActivelyNearby) {
    return (
      <div 
        className={cn(
          "flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs font-medium",
          "bg-primary/15 text-primary",
          className
        )}
      >
        <Radio className="w-3 h-3 animate-pulse" />
        <span className="transition-opacity duration-300">
          {NEARBY_MESSAGES[messageIndex]}
        </span>
      </div>
    );
  }

  // Show countdown timer when starting to fade
  return (
    <div 
      className={cn(
        "flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs font-medium transition-colors duration-300",
        isCritical 
          ? "bg-destructive/20 text-destructive animate-pulse" 
          : isLow 
            ? "bg-warning/20 text-warning" 
            : "bg-muted/50 text-muted-foreground",
        className
      )}
    >
      <Timer className={cn(
        "w-3 h-3 transition-transform",
        isCritical && "animate-pulse"
      )} />
      <span className="tabular-nums">
        {minutes}:{seconds.toString().padStart(2, '0')}
      </span>
      
      {/* Progress bar */}
      <div className="w-8 h-1 bg-muted/30 rounded-full overflow-hidden">
        <div 
          className={cn(
            "h-full rounded-full transition-all duration-1000",
            isCritical 
              ? "bg-destructive" 
              : isLow 
                ? "bg-warning" 
                : "bg-primary/50"
          )}
          style={{ width: `${100 - progress}%` }}
        />
      </div>
    </div>
  );
}
