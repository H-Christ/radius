import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface MobileCardProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  variant?: "default" | "elevated" | "glass";
}

export function MobileCard({ children, className, onClick, variant = "default" }: MobileCardProps) {
  const variants = {
    default: "bg-card border border-border/50",
    elevated: "bg-gradient-card shadow-elevated border border-border/30",
    glass: "glass",
  };

  return (
    <div
      onClick={onClick}
      className={cn(
        "rounded-2xl p-4 transition-all duration-200",
        variants[variant],
        onClick && "cursor-pointer active:scale-[0.98] hover:border-primary/30",
        className
      )}
    >
      {children}
    </div>
  );
}
