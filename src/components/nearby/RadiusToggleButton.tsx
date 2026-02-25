import { useState, useCallback } from "react";
import { cn } from "@/lib/utils";
import { RadiusLogo } from "@/components/RadiusLogo";

interface RadiusToggleButtonProps {
  radiusOn: boolean;
  onToggle: () => void;
  className?: string;
}

export function RadiusToggleButton({ radiusOn, onToggle, className }: RadiusToggleButtonProps) {
  const [showRipple, setShowRipple] = useState(false);

  const handleToggle = useCallback(() => {
    if (!radiusOn) {
      setShowRipple(true);
      setTimeout(() => setShowRipple(false), 900);
    }
    onToggle();
  }, [radiusOn, onToggle]);

  return (
    <>
      {/* Full-screen heavenly ripple on Radius activation */}
      {showRipple && (
        <div className="fixed inset-0 z-[100] pointer-events-none overflow-hidden">
          <div
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              width: '200vmax',
              height: '200vmax',
              background: 'radial-gradient(circle, hsla(201,89%,50%,0.18) 0%, hsla(201,89%,50%,0.06) 30%, transparent 60%)',
              animation: 'ripple-expand 0.8s cubic-bezier(0.22, 1, 0.36, 1) forwards',
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background: 'linear-gradient(120deg, transparent 20%, hsla(0,0%,100%,0.25) 40%, hsla(201,89%,80%,0.15) 50%, hsla(0,0%,100%,0.25) 60%, transparent 80%)',
              animation: 'shimmer-sweep 0.7s cubic-bezier(0.22, 1, 0.36, 1) forwards',
            }}
          />
          <div
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-primary/20"
            style={{
              animation: 'ring-expand 0.9s cubic-bezier(0.22, 1, 0.36, 1) forwards',
            }}
          />
        </div>
      )}

      <div className={cn("flex justify-center", className)}>
        <div
          className={cn(
            "group relative overflow-hidden rounded-full active:scale-[0.98] transition-all touch-target shadow-sm",
            radiusOn
              ? "bg-background border border-border"
              : "bg-charcoal animate-glow-pulse"
          )}
        >
          {/* Active state pulse ring */}
          {radiusOn && (
            <div className="absolute inset-0 z-0 pointer-events-none">
              <div className="absolute inset-0 bg-primary/5 animate-pulse" />
            </div>
          )}
          <div className={cn(
            "relative flex items-center gap-3 rounded-full px-5 py-2.5 overflow-hidden",
            radiusOn ? "bg-background" : "bg-charcoal"
          )}>
            {/* Texture overlay - only when off */}
            {!radiusOn && (
              <div className="absolute inset-0 opacity-[0.04] pointer-events-none" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 256 256\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\'/%3E%3C/svg%3E")', backgroundSize: '128px 128px' }} />
            )}

            {/* Shimmer - only when off */}
            {!radiusOn && (
              <div className="absolute inset-0 z-10 pointer-events-none">
                <div className="absolute inset-y-0 w-24 bg-gradient-to-r from-transparent via-white/8 to-transparent -skew-x-20 animate-shimmer" style={{ animationDuration: '4s' }} />
              </div>
            )}

            {/* Radius label */}
            <RadiusLogo size="sm" className={cn("relative z-20 leading-none self-center translate-y-[4px]", radiusOn ? "text-foreground" : "text-charcoal-foreground")} />

            {/* Pill toggle */}
            <div className={cn(
              "relative z-20 inline-flex items-center rounded-full p-0.5",
              radiusOn ? "bg-muted/60 border border-border/50" : "bg-white/10 border border-white/15"
            )}>
              <button
                onClick={() => !radiusOn && handleToggle()}
                className={cn(
                  "px-3.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider transition-all duration-200",
                  !radiusOn
                    ? "bg-charcoal-foreground text-charcoal shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                On
              </button>
              <button
                onClick={() => radiusOn && handleToggle()}
                className={cn(
                  "px-3.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider transition-all duration-200",
                  radiusOn
                    ? "bg-foreground text-background shadow-sm"
                    : "text-white/50 hover:text-white/70"
                )}
              >
                Off
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
