import { cn } from "@/lib/utils";

interface SparkConnectionSectionProps {
  connectionReason: string;
  className?: string;
}

/** Custom handshake-with-spark icon */
function HandshakeSparkIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {/* Left hand */}
      <path d="M2 14l4-4 3 3 4-4" />
      {/* Right hand */}
      <path d="M22 14l-4-4-3 3-4-4" />
      {/* Handshake clasp */}
      <path d="M9 13l2 2 2-2" />
      {/* Spark lines */}
      <line x1="12" y1="3" x2="12" y2="1" />
      <line x1="9" y1="4" x2="8" y2="2.5" />
      <line x1="15" y1="4" x2="16" y2="2.5" />
      {/* Spark star */}
      <circle cx="12" cy="5" r="0.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function SparkConnectionSection({ connectionReason, className }: SparkConnectionSectionProps) {
  return (
    <div className={cn("rounded-lg border border-primary/20 bg-primary/5 overflow-hidden", className)}>
      <div className="flex gap-3 px-3 py-2.5">
        <div className="mt-0.5 flex-shrink-0 text-primary">
          <HandshakeSparkIcon className="w-4 h-4" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-primary font-mono mb-0.5">
            Spark Connection
          </p>
          <p className="text-sm text-foreground leading-relaxed">
            {connectionReason}
          </p>
        </div>
      </div>
    </div>
  );
}
