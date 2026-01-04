import { cn } from "@/lib/utils";

interface ChipProps {
  children: React.ReactNode;
  variant?: "default" | "primary" | "accent" | "success" | "muted";
  size?: "sm" | "md";
  onClick?: () => void;
  selected?: boolean;
}

export function Chip({ children, variant = "default", size = "md", onClick, selected }: ChipProps) {
  const variants = {
    default: "bg-muted/50 text-foreground border-border/50",
    primary: "bg-primary/15 text-primary border-primary/30",
    accent: "bg-accent/15 text-accent border-accent/30",
    success: "bg-success/15 text-success border-success/30",
    muted: "bg-muted/30 text-muted-foreground border-border/30",
  };

  const sizes = {
    sm: "px-2.5 py-1 text-xs",
    md: "px-3 py-1.5 text-sm",
  };

  return (
    <span
      onClick={onClick}
      className={cn(
        "inline-flex items-center rounded-full border font-medium transition-all duration-200",
        variants[variant],
        sizes[size],
        onClick && "cursor-pointer active:scale-95 hover:opacity-80",
        selected && "ring-2 ring-primary ring-offset-2 ring-offset-background"
      )}
    >
      {children}
    </span>
  );
}
