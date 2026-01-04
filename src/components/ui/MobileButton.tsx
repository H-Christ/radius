import { ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

interface MobileButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "accent" | "outline";
  size?: "sm" | "md" | "lg" | "icon";
  loading?: boolean;
}

export const MobileButton = forwardRef<HTMLButtonElement, MobileButtonProps>(
  ({ className, variant = "primary", size = "md", loading, children, disabled, ...props }, ref) => {
    const variants = {
      primary: "bg-primary text-primary-foreground hover:bg-primary/90 active:bg-primary-dark glow-primary",
      secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80 active:bg-secondary/70",
      ghost: "bg-transparent hover:bg-muted/50 active:bg-muted text-foreground",
      accent: "bg-accent text-accent-foreground hover:bg-accent/90 active:bg-accent/80 glow-accent",
      outline: "bg-transparent border-2 border-primary text-primary hover:bg-primary/10 active:bg-primary/20",
    };

    const sizes = {
      sm: "h-10 px-4 text-sm rounded-lg",
      md: "h-12 px-6 text-base rounded-xl",
      lg: "h-14 px-8 text-lg rounded-xl",
      icon: "h-12 w-12 rounded-xl",
    };

    return (
      <button
        ref={ref}
        className={cn(
          "touch-target font-semibold transition-all duration-200 flex items-center justify-center gap-2",
          "disabled:opacity-50 disabled:pointer-events-none",
          "active:scale-[0.97]",
          variants[variant],
          sizes[size],
          className
        )}
        disabled={disabled || loading}
        {...props}
      >
        {loading ? (
          <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
        ) : (
          children
        )}
      </button>
    );
  }
);

MobileButton.displayName = "MobileButton";
