import { useMemo, useEffect, useRef, useState, useCallback } from "react";

/**
 * Determines sky gradient based on current hour.
 * Early Instagram filter vibe: warm tones, slight vignette, faded saturation.
 */
function getSkyGradient(hour: number) {
  // Dawn 5-7
  if (hour >= 5 && hour < 7) {
    return {
      gradient: "linear-gradient(180deg, hsl(220 45% 28%) 0%, hsl(30 60% 55%) 40%, hsl(45 70% 70%) 70%, hsl(50 65% 80%) 100%)",
      filter: "saturate(0.85) contrast(1.05) sepia(0.15)",
      cloudColor: "hsla(40, 50%, 85%, 0.35)",
    };
  }
  // Morning 7-10
  if (hour >= 7 && hour < 10) {
    return {
      gradient: "linear-gradient(180deg, hsl(205 65% 58%) 0%, hsl(200 55% 68%) 40%, hsl(195 45% 78%) 70%, hsl(45 40% 88%) 100%)",
      filter: "saturate(0.8) contrast(1.08) sepia(0.12)",
      cloudColor: "hsla(0, 0%, 100%, 0.45)",
    };
  }
  // Midday 10-16
  if (hour >= 10 && hour < 16) {
    return {
      gradient: "linear-gradient(180deg, hsl(210 70% 52%) 0%, hsl(205 60% 62%) 35%, hsl(200 50% 72%) 65%, hsl(195 40% 82%) 100%)",
      filter: "saturate(0.82) contrast(1.06) sepia(0.1)",
      cloudColor: "hsla(0, 0%, 100%, 0.5)",
    };
  }
  // Afternoon 16-18
  if (hour >= 16 && hour < 18) {
    return {
      gradient: "linear-gradient(180deg, hsl(210 55% 50%) 0%, hsl(205 50% 60%) 30%, hsl(35 55% 65%) 65%, hsl(25 65% 60%) 100%)",
      filter: "saturate(0.85) contrast(1.08) sepia(0.18)",
      cloudColor: "hsla(30, 40%, 90%, 0.4)",
    };
  }
  // Sunset 18-20
  if (hour >= 18 && hour < 20) {
    return {
      gradient: "linear-gradient(180deg, hsl(230 40% 35%) 0%, hsl(280 35% 40%) 25%, hsl(15 60% 50%) 55%, hsl(35 70% 60%) 100%)",
      filter: "saturate(0.9) contrast(1.1) sepia(0.2)",
      cloudColor: "hsla(20, 50%, 80%, 0.35)",
    };
  }
  // Night 20-5
  return {
    gradient: "linear-gradient(180deg, hsl(230 35% 12%) 0%, hsl(225 30% 18%) 40%, hsl(220 28% 25%) 70%, hsl(215 25% 30%) 100%)",
    filter: "saturate(0.7) contrast(1.05) sepia(0.08)",
    cloudColor: "hsla(220, 20%, 60%, 0.15)",
  };
}

interface CloudProps {
  top: string;
  size: number;
  duration: number;
  delay: number;
  opacity: number;
  color: string;
  parallaxFactor?: number;
}

function Cloud({ top, size, duration, delay, opacity, color }: CloudProps) {
  const style: React.CSSProperties = {
    position: "absolute",
    top,
    left: "-20%",
    width: `${size}px`,
    height: `${size * 0.4}px`,
    borderRadius: "50%",
    background: color,
    opacity,
    filter: `blur(${size > 200 ? 12 : 6}px)`,
    animation: `cloud-drift ${duration}s linear ${delay}s infinite`,
    willChange: "transform",
  };

  return (
    <div style={style}>
      {/* Cloud puffs */}
      <div
        style={{
          position: "absolute",
          top: "-30%",
          left: "20%",
          width: "45%",
          height: "80%",
          borderRadius: "50%",
          background: "inherit",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: "-45%",
          left: "40%",
          width: "40%",
          height: "90%",
          borderRadius: "50%",
          background: "inherit",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: "-20%",
          left: "55%",
          width: "35%",
          height: "70%",
          borderRadius: "50%",
          background: "inherit",
        }}
      />
    </div>
  );
}

export function SkyBackground() {
  const sky = useMemo(() => {
    const hour = new Date().getHours();
    return getSkyGradient(hour);
  }, []);

  const [scrollY, setScrollY] = useState(0);
  const rafRef = useRef<number>(0);

  const handleScroll = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      // Find the scrollable container (MobileLayout's main element)
      const scrollEl = document.querySelector("main") || document.documentElement;
      setScrollY(scrollEl.scrollTop || window.scrollY);
    });
  }, []);

  useEffect(() => {
    const scrollEl = document.querySelector("main");
    const target = scrollEl || window;
    target.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      target.removeEventListener("scroll", handleScroll);
      cancelAnimationFrame(rafRef.current);
    };
  }, [handleScroll]);

  const clouds = useMemo<CloudProps[]>(() => [
    { top: "6%", size: 240, duration: 90, delay: 0, opacity: 0.5, color: sky.cloudColor, parallaxFactor: 0.15 },
    { top: "14%", size: 160, duration: 120, delay: -30, opacity: 0.35, color: sky.cloudColor, parallaxFactor: 0.08 },
    { top: "3%", size: 300, duration: 100, delay: -50, opacity: 0.25, color: sky.cloudColor, parallaxFactor: 0.2 },
    { top: "20%", size: 180, duration: 140, delay: -15, opacity: 0.4, color: sky.cloudColor, parallaxFactor: 0.1 },
    { top: "10%", size: 130, duration: 110, delay: -70, opacity: 0.2, color: sky.cloudColor, parallaxFactor: 0.05 },
    { top: "28%", size: 260, duration: 150, delay: -40, opacity: 0.18, color: sky.cloudColor, parallaxFactor: 0.18 },
    { top: "16%", size: 150, duration: 105, delay: -85, opacity: 0.3, color: sky.cloudColor, parallaxFactor: 0.12 },
    { top: "35%", size: 200, duration: 160, delay: -60, opacity: 0.12, color: sky.cloudColor, parallaxFactor: 0.22 },
  ], [sky.cloudColor]);

  return (
    <div
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none"
      aria-hidden="true"
    >
      {/* Sky gradient */}
      <div
        className="absolute inset-0"
        style={{
          background: sky.gradient,
          filter: sky.filter,
        }}
      />

      {/* Instagram vignette overlay */}
      <div
        className="absolute inset-0"
        style={{
          background: "radial-gradient(ellipse at center, transparent 50%, hsla(0, 0%, 0%, 0.15) 100%)",
        }}
      />

      {/* Warm light leak — early Instagram */}
      <div
        className="absolute inset-0"
        style={{
          background: "linear-gradient(135deg, hsla(40, 60%, 70%, 0.08) 0%, transparent 50%, hsla(280, 30%, 50%, 0.05) 100%)",
        }}
      />

      {/* Floating clouds with parallax */}
      {clouds.map((cloud, i) => {
        const parallaxOffset = scrollY * (cloud.parallaxFactor || 0.1);
        return (
          <div
            key={i}
            style={{
              transform: `translateY(${-parallaxOffset}px)`,
              willChange: "transform",
            }}
          >
            <Cloud {...cloud} />
          </div>
        );
      })}
    </div>
  );
}
