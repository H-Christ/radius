import { useState, useEffect } from 'react';
import { Timer } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ProximityTimerProps {
  lastProximityAt: string | null;
  gracePeriodMs?: number;
  className?: string;
}

/**
 * Displays a countdown timer showing remaining visibility time.
 * Automatically updates every second.
 */
export function ProximityTimer({ 
  lastProximityAt, 
  gracePeriodMs = 2 * 60 * 1000, // 2 minutes default
  className 
}: ProximityTimerProps) {
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);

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

  if (remainingSeconds === null) return null;

  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;
  const isLow = remainingSeconds <= 30;
  const isCritical = remainingSeconds <= 10;

  // Calculate progress percentage (inverse - fills up as time runs out)
  const progress = ((gracePeriodMs / 1000 - remainingSeconds) / (gracePeriodMs / 1000)) * 100;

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
