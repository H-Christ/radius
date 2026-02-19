interface RadiusLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
  color?: string;
}

export function RadiusLogo({ className = "", size = "lg", color }: RadiusLogoProps) {
  const sizes = {
    sm: "text-2xl",
    md: "text-3xl",
    lg: "text-4xl",
    xl: "text-5xl",
  };

  return (
    <span
      className={`font-serif font-light tracking-[0.18em] uppercase select-none ${sizes[size]} ${className}`}
      style={{ color: color || undefined }}
      aria-label="Radius"
    >
      RADIUS
    </span>
  );
}
