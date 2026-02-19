interface RadiusLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
  color?: string;
}

export function RadiusLogo({ className = "", size = "lg", color }: RadiusLogoProps) {
  const sizes = {
    sm: { width: 100, height: 28 },
    md: { width: 140, height: 38 },
    lg: { width: 180, height: 48 },
    xl: { width: 240, height: 64 },
  };

  const { width, height } = sizes[size];
  const fill = color || "currentColor";

  return (
    <svg
      viewBox="0 0 260 60"
      width={width}
      height={height}
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Radius"
    >
      {/* R - with sweeping tail that flows rightward */}
      <path
        d="M12 48V12h14c7 0 12 4 12 10.5S33 33 26 33l-2 0
           L36 48h-8L17.5 33H20v-5h6c4 0 7-2.5 7-6s-3-6-7-6H20v27z"
        fill={fill}
      />
      {/* Flowing connector from R's leg — a gentle curve sweeping under the letters */}
      <path
        d="M32 46 Q42 54, 56 48 Q68 42, 82 46 Q96 52, 112 46 Q126 40, 140 46 Q154 52, 170 46 Q184 40, 200 44"
        fill="none"
        stroke={fill}
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="0.25"
      />

      {/* A */}
      <path
        d="M52 48L64 12h8l12 36h-7.5l-2.5-8H62l-2.5 8zm12.5-14h9L68 18.5z"
        fill={fill}
      />

      {/* D */}
      <path
        d="M92 48V12h12c10 0 17 7.5 17 18s-7 18-17 18zm8-6h4c6 0 10-5 10-12s-4-12-10-12h-4z"
        fill={fill}
      />

      {/* I */}
      <path
        d="M130 48V12h8v36z"
        fill={fill}
      />

      {/* U */}
      <path
        d="M148 12v24c0 7 4.5 12 12 12s12-5 12-12V12h8v24c0 10-7.5 16-20 16s-20-6-20-16V12z"
        fill={fill}
      />

      {/* S */}
      <path
        d="M198 38c0 6 4 9 10 9s9-2.5 9-6c0-4-3.5-5.5-9-7-7-2-14-4.5-14-12s6-11 14-11 14 5 14 11h-8c0-4-3-5.5-6.5-5.5s-6 1.5-6 4.5c0 3.5 3 5 8.5 6.5 7 2 14.5 4.5 14.5 12.5s-6 12-17 12-17-6-17-14z"
        fill={fill}
      />

      {/* Radar blip dots — scattered along the flowing curve and near letters */}
      {/* Along the sweep curve */}
      <circle cx="44" cy="50" r="2" fill={fill} opacity="0.5" />
      <circle cx="68" cy="44" r="1.5" fill={fill} opacity="0.35" />
      <circle cx="96" cy="50" r="2.2" fill={fill} opacity="0.45" />
      <circle cx="126" cy="44" r="1.3" fill={fill} opacity="0.3" />
      <circle cx="155" cy="50" r="1.8" fill={fill} opacity="0.4" />
      <circle cx="185" cy="44" r="2" fill={fill} opacity="0.35" />
      <circle cx="210" cy="46" r="1.5" fill={fill} opacity="0.45" />

      {/* Accent blips near top — like radar pings */}
      <circle cx="38" cy="8" r="1.5" fill={fill} opacity="0.2" />
      <circle cx="78" cy="6" r="1" fill={fill} opacity="0.15" />
      <circle cx="135" cy="7" r="1.8" fill={fill} opacity="0.2" />
      <circle cx="195" cy="5" r="1.2" fill={fill} opacity="0.18" />
      <circle cx="230" cy="9" r="1.6" fill={fill} opacity="0.22" />

      {/* Key node on R's knee */}
      <circle cx="30" cy="33" r="2.5" fill={fill} opacity="0.55" />
    </svg>
  );
}
