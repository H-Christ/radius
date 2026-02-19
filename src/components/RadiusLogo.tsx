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
      className={`select-none ${sizes[size]} ${className}`}
      style={{ color: color || undefined, fontFamily: "'Pinyon Script', cursive", letterSpacing: '0.06em' }}
      aria-label="Radius"
    >
      Radius
    </span>
  );
}
