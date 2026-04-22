interface RadiusLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg" | "xl" | "2xl";
  color?: string;
}

export function RadiusLogo({ className = "", size = "lg", color }: RadiusLogoProps) {
  const sizes = {
    sm: "text-3xl",
    md: "text-4xl",
    lg: "text-5xl",
    xl: "text-7xl",
    "2xl": "text-[6.21rem]",
  };

  return (
    <span
      className={`select-none ${sizes[size]} ${className}`}
      style={{ color: color || undefined, fontFamily: "'Ballet', cursive", letterSpacing: '0.04em' }}
      aria-label="Radius"
    >
      Radius
    </span>
  );
}
