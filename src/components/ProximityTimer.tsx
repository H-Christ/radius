import { useState, useEffect } from 'react';
import { Timer } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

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
  const [showHint, setShowHint] = useState(false);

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

  // Show a one-time pulse hint for first-time users
  useEffect(() => {
    const hintSeen = localStorage.getItem('radius_timer_hint_seen');
    if (!hintSeen && elapsedSeconds !== null) {
      setShowHint(true);
      const timeout = setTimeout(() => {
        setShowHint(false);
        localStorage.setItem('radius_timer_hint_seen', '1');
      }, 4000);
      return () => clearTimeout(timeout);
    }
  }, [elapsedSeconds]);

  if (elapsedSeconds === null) return null;

  const minutes = Math.floor(elapsedSeconds / 60);
  const seconds = elapsedSeconds % 60;

  return (
    <TooltipProvider delayDuration={200}>
      <Tooltip>
        <TooltipTrigger asChild>
          <div 
            className={cn(
              "relative flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium cursor-help",
              "bg-muted text-muted-foreground",
              showHint && "ring-2 ring-primary/30 ring-offset-1 ring-offset-background animate-pulse",
              className
            )}
          >
            <Timer className="w-3 h-3" />
            <span className="tabular-nums">
              {minutes}:{seconds.toString().padStart(2, '0')}
            </span>
          </div>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="max-w-[200px] text-center">
          <p className="text-xs font-medium">Nearby for {minutes}m {seconds}s</p>
          <p className="text-[10px] text-muted-foreground mt-0.5">
            How long this person has been within your radius
          </p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
