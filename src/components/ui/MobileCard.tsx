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
    default: "bg-card border border-border shadow-card",
    elevated: "bg-card shadow-elevated border border-border",
    glass: "bg-card/95 backdrop-blur-sm border border-border shadow-card",
  };

  return (
    <div
      onClick={onClick}
      className={cn(
        "rounded-lg p-4 transition-all duration-200",
        variants[variant],
        onClick && "cursor-pointer active:scale-[0.99] hover:shadow-elevated",
        className
      )}
    >
      {children}
    </div>
  );
}
