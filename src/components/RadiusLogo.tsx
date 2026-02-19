interface RadiusLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
  color?: string;
}

export function RadiusLogo({ className = "", size = "lg", color }: RadiusLogoProps) {
  const sizes = {
    sm: { width: 120, height: 28 },
    md: { width: 160, height: 38 },
    lg: { width: 210, height: 50 },
    xl: { width: 270, height: 64 },
  };

  const { width, height } = sizes[size];
  const fill = color || "currentColor";

  return (
    <svg
      viewBox="0 0 220 52"
      width={width}
      height={height}
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Radius"
    >
      <defs>
        <filter id="ng" x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="1.8" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* R: x=4..32 */}
      <rect x="4" y="8" width="4.5" height="36" fill={fill} />
      <path d="M8.5 8h10c6 0 9.5 3.2 9.5 8.5S24.5 25 18.5 25H8.5v-4h10c3.2 0 5-1.8 5-4.5s-1.8-4.5-5-4.5H8.5z" fill={fill} />
      <polygon points="18,25 30,44 24,44 12.5,25" fill={fill} />

      {/* A: x=32..58 */}
      <path d="M32 44L42 8h4.5L57 44h-5l-2.5-8H39.5L37 44zM41 32h6.5L44.5 16.5z" fill={fill} fillRule="evenodd" />

      {/* D: x=60..88 */}
      <rect x="60" y="8" width="4.5" height="36" fill={fill} />
      <path d="M64.5 8h6.5c8.5 0 13.5 6.5 13.5 18s-5 18-13.5 18h-6.5v-4h6.5c5.5 0 9-5.2 9-14s-3.5-14-9-14h-6.5z" fill={fill} />

      {/* I: x=92..96.5 */}
      <rect x="92" y="8" width="4.5" height="36" fill={fill} />

      {/* U: x=102..132 */}
      <path d="M102 8h4.5v22c0 6.5 3.2 10 8.5 10s8.5-3.5 8.5-10V8h4.5v22c0 9.5-5 14.5-13 14.5S102 39.5 102 30z" fill={fill} />

      {/* S: x=134..166 */}
      <path d="M136 33.5c0 4.2 2.8 7 7.5 7s7.5-2 7.5-5c0-3.5-2.8-4.8-7.5-6.2-5.5-1.5-9.5-3.5-9.5-9.3 0-5 4-8.5 9.5-8.5s9.5 3.2 9.5 8.3h-4.5c0-2.8-2-4.2-5-4.2s-5 1.5-5 3.8c0 2.8 2.8 4 7 5.2 6 1.8 10 4.2 10 10.3 0 6-4.5 9.8-12.5 9.8S131.5 40 131.5 33.5z" fill={fill} />

      {/* Signal line flowing through letterforms */}
      <path
        d="M16 17 C24 16, 29 24, 38 26
           S50 32, 47 32
           C54 31, 62 26, 72 25
           C82 24, 88 30, 94 29
           C100 28, 108 33, 115 35
           C122 37, 128 24, 136 23
           C146 22, 152 28, 160 27"
        fill="none"
        stroke={fill}
        strokeWidth="1.1"
        strokeLinecap="round"
        opacity="0.15"
      />

      {/* Glowing signal nodes at letter intersections */}
      <circle cx="16" cy="17" r="2.2" fill={fill} opacity="0.4" filter="url(#ng)" />
      <circle cx="44.5" cy="12" r="1.8" fill={fill} opacity="0.3" filter="url(#ng)" />
      <circle cx="78" cy="26" r="2" fill={fill} opacity="0.35" filter="url(#ng)" />
      <circle cx="94" cy="26" r="2.2" fill={fill} opacity="0.4" filter="url(#ng)" />
      <circle cx="115" cy="38" r="1.8" fill={fill} opacity="0.3" filter="url(#ng)" />
      <circle cx="146" cy="20" r="2" fill={fill} opacity="0.35" filter="url(#ng)" />

      {/* Satellite pings */}
      <circle cx="28" cy="24" r="0.9" fill={fill} opacity="0.12" />
      <circle cx="58" cy="26" r="0.9" fill={fill} opacity="0.1" />
      <circle cx="86" cy="28" r="0.8" fill={fill} opacity="0.1" />
      <circle cx="130" cy="28" r="0.9" fill={fill} opacity="0.12" />
      <circle cx="160" cy="25" r="1" fill={fill} opacity="0.12" />
    </svg>
  );
}
