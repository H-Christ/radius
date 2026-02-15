import { scoreToColor } from "@/hooks/use-connection-scores";

export function ConnectivityScale() {
  // Generate gradient stops
  const stops = [0, 25, 50, 75, 100];

  return (
    <div className="flex flex-col items-center gap-1.5 py-3 px-2">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground font-mono">
        Spark
      </p>

      {/* Gradient bar */}
      <div
        className="w-3 rounded-full"
        style={{
          height: 120,
          background: `linear-gradient(to bottom, ${scoreToColor(100)}, ${scoreToColor(75)}, ${scoreToColor(50)}, ${scoreToColor(25)}, ${scoreToColor(0)})`,
        }}
      />

      {/* Labels */}
      <div className="flex flex-col items-center gap-0 text-[9px] text-muted-foreground font-mono">
        <span style={{ color: scoreToColor(100) }}>High</span>
        <span style={{ color: scoreToColor(0) }}>Low</span>
      </div>
    </div>
  );
}
