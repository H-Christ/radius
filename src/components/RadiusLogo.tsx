interface RadiusLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
  color?: string;
}

export function RadiusLogo({ className = "", size = "lg", color }: RadiusLogoProps) {
  const sizes = {
    sm: { width: 110, height: 24 },
    md: { width: 150, height: 32 },
    lg: { width: 200, height: 42 },
    xl: { width: 260, height: 54 },
  };

  const { width, height } = sizes[size];
  const fill = color || "currentColor";

  // Tighter letter positions: R(10-40) A(42-80) D(82-118) I(122-128) U(132-178) S(182-226)
  return (
    <svg
      viewBox="0 0 240 56"
      width={width}
      height={height}
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Radius"
    >
      {/* R */}
      <rect x="10" y="10" width="5.5" height="36" rx="0.5" fill={fill} />
      <path d="M15.5 10H26c7 0 11.5 4 11.5 10S33 30 26 30H15.5v-5H26c4 0 6.5-2.2 6.5-5s-2.5-5-6.5-5H15.5z" fill={fill} />
      <path d="M24 30l12 16h-7L18 30z" fill={fill} />

      {/* A */}
      <path d="M42 46L54 10h5l12 36h-5.5l-3-8.5H50.5L47.5 46zm10.5-14h9L56 17.5z" fill={fill} fillRule="evenodd" />

      {/* D */}
      <rect x="78" y="10" width="5.5" height="36" rx="0.5" fill={fill} />
      <path d="M83.5 10H92c9.5 0 15.5 7.5 15.5 18S101.5 46 92 46H83.5v-5H92c6.5 0 10.5-5.5 10.5-13S98.5 15 92 15H83.5z" fill={fill} />

      {/* I */}
      <rect x="118" y="10" width="5.5" height="36" rx="0.5" fill={fill} />

      {/* U */}
      <path d="M134 10h5.5v22c0 7 3.5 11.5 10.5 11.5s10.5-4.5 10.5-11.5V10h5.5v22c0 10-6 16.5-16 16.5S134 42 134 32z" fill={fill} />

      {/* S */}
      <path d="M182 35.5c0 5 3.5 8.5 9 8.5s9.5-2.5 9.5-6.5c0-4-3.5-5.5-9-6.5-6.5-1.5-11.5-4-11.5-10.5 0-6 5-10 11.5-10s12 4 12 10h-5.5c0-3.5-2.5-5-6.5-5s-6 1.8-6 4.5c0 3.5 3 4.5 8.5 6 6.5 1.8 12 4.5 12 11.5 0 7-5.5 11.5-15 11.5s-14.5-5-14.5-13z" fill={fill} />

      {/* Flowing connector wave */}
      <path
        d="M18 48 C40 54, 65 44, 90 48 C115 52, 135 44, 160 48 C180 51, 195 46, 210 45"
        fill="none"
        stroke={fill}
        strokeWidth="1"
        strokeLinecap="round"
        opacity="0.15"
      />

      {/* Radar blip nodes */}
      <circle cx="35" cy="51" r="1.4" fill={fill} opacity="0.2" />
      <circle cx="78" cy="46" r="1.1" fill={fill} opacity="0.16" />
      <circle cx="118" cy="51" r="1.4" fill={fill} opacity="0.18" />
      <circle cx="158" cy="46" r="1.2" fill={fill} opacity="0.16" />
      <circle cx="200" cy="48" r="1.4" fill={fill} opacity="0.2" />

      {/* Upper accent blips */}
      <circle cx="32" cy="5" r="0.9" fill={fill} opacity="0.1" />
      <circle cx="120" cy="4.5" r="0.7" fill={fill} opacity="0.08" />
      <circle cx="195" cy="5" r="0.9" fill={fill} opacity="0.1" />
    </svg>
  );
}
