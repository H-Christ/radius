import { useState, useEffect } from "react";
import { Clock } from "lucide-react";
import { cn } from "@/lib/utils";

interface CountdownBadgeProps {
  createdAt: string;
  hoursTotal?: number;
  className?: string;
}

function getTimeLeft(createdAt: string, hoursTotal: number) {
  const expiresAt = new Date(createdAt).getTime() + hoursTotal * 60 * 60 * 1000;
  const now = Date.now();
  const diff = expiresAt - now;
  if (diff <= 0) return null;

  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  return { hours, minutes, fraction: diff / (hoursTotal * 60 * 60 * 1000) };
}

export function CountdownBadge({ createdAt, hoursTotal = 48, className }: CountdownBadgeProps) {
  const [timeLeft, setTimeLeft] = useState(() => getTimeLeft(createdAt, hoursTotal));

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft(getTimeLeft(createdAt, hoursTotal));
    }, 60_000);
    return () => clearInterval(interval);
  }, [createdAt, hoursTotal]);

  if (!timeLeft) {
    return (
      <span className={cn("inline-flex items-center gap-1 text-[10px] font-medium text-destructive/70", className)}>
        <Clock className="w-3 h-3" />
        Expired
      </span>
    );
  }

  const isUrgent = timeLeft.fraction < 0.15;
  const isWarning = timeLeft.fraction < 0.35;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 text-[10px] font-medium",
        isUrgent
          ? "text-destructive animate-pulse"
          : isWarning
          ? "text-warning"
          : "text-muted-foreground",
        className
      )}
    >
      <Clock className="w-3 h-3" />
      {timeLeft.hours}h {timeLeft.minutes}m left
    </span>
  );
}
