import { useState, useEffect } from 'react';
import { Timer } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ProximityTimerProps {
  lastProximityAt: string | null;
  className?: string;
}

/**
 * Displays elapsed time since a person entered your proximity.
 * Counts UP from when they were first detected nearby.
 */
export function ProximityTimer({ 
  lastProximityAt, 
  className 
}: ProximityTimerProps) {
  const [elapsedSeconds, setElapsedSeconds] = useState<number | null>(null);

  useEffect(() => {
    if (!lastProximityAt) {
      setElapsedSeconds(null);
      return;
    }

    const calculateElapsed = () => {
      const firstSeen = new Date(lastProximityAt).getTime();
      const now = Date.now();
      const elapsed = Math.max(0, Math.floor((now - firstSeen) / 1000));
      setElapsedSeconds(elapsed);
    };

    calculateElapsed();
    const interval = setInterval(calculateElapsed, 1000);

    return () => clearInterval(interval);
  }, [lastProximityAt]);

  if (elapsedSeconds === null) return null;

  const minutes = Math.floor(elapsedSeconds / 60);
  const seconds = elapsedSeconds % 60;

  return (
    <div 
      className={cn(
        "flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium",
        "bg-muted text-muted-foreground",
        className
      )}
    >
      <Timer className="w-3 h-3" />
      <span className="tabular-nums">
        {minutes}:{seconds.toString().padStart(2, '0')}
      </span>
    </div>
  );
}
