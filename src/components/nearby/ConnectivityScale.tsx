import { scoreToColor } from "@/hooks/use-connection-scores";
import { motion } from "framer-motion";

function SparkParticle({ delay, x, size }: { delay: number; x: number; size: number }) {
  return (
    <motion.div
      className="absolute rounded-full"
      style={{
        width: size,
        height: size,
        background: scoreToColor(85 + Math.random() * 15),
        left: `calc(50% + ${x}px)`,
        top: 0,
        filter: "blur(0.5px)",
      }}
      animate={{
        y: [-2, -14 - Math.random() * 10],
        x: [0, x * 0.5],
        opacity: [0.9, 0],
        scale: [1, 0.3],
      }}
      transition={{
        duration: 1.2 + Math.random() * 0.8,
        repeat: Infinity,
        delay,
        ease: "easeOut",
      }}
    />
  );
}

export function ConnectivityScale() {
  const particles = [
    { delay: 0, x: -4, size: 3 },
    { delay: 0.3, x: 2, size: 2 },
    { delay: 0.6, x: -1, size: 2.5 },
    { delay: 0.9, x: 5, size: 2 },
    { delay: 1.2, x: -6, size: 1.5 },
    { delay: 0.15, x: 0, size: 3 },
    { delay: 0.7, x: 3, size: 2 },
    { delay: 1.0, x: -3, size: 1.5 },
  ];

  return (
    <div className="flex flex-col items-center gap-1.5 py-3 px-2">
      {/* Title with spark fizz */}
      <div className="relative">
        {/* Fizz particles */}
        <div className="absolute inset-x-0 -top-1 h-4 pointer-events-none">
          {particles.map((p, i) => (
            <SparkParticle key={i} {...p} />
          ))}
        </div>
        <p
          className="text-[11px] font-semibold tracking-wide text-foreground"
          style={{ fontFamily: "'Instrument Serif', serif" }}
        >
          Spark Score
        </p>
      </div>

      {/* Labels */}
      <div className="flex flex-col items-center text-[9px] font-mono" style={{ marginTop: -2 }}>
        <span style={{ color: scoreToColor(100) }}>High</span>
      </div>

      {/* Gradient bar */}
      <div
        className="w-3 rounded-full"
        style={{
          height: 120,
          background: `linear-gradient(to bottom, ${scoreToColor(100)}, ${scoreToColor(75)}, ${scoreToColor(50)}, ${scoreToColor(25)}, ${scoreToColor(0)})`,
        }}
      />

      <div className="flex flex-col items-center text-[9px] font-mono" style={{ marginTop: -2 }}>
        <span style={{ color: scoreToColor(0) }}>Low</span>
      </div>
    </div>
  );
}
