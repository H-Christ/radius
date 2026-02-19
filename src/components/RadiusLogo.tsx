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
      viewBox="0 0 230 56"
      width={width}
      height={height}
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Radius"
    >
      <defs>
        <filter id="ng" x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="2" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* R: x=8..36 */}
      <rect x="8" y="10" width="5" height="36" fill={fill} />
      <path d="M13 10h11c6 0 10 3.5 10 9s-4 9-10 9H13v-4h11c3.5 0 5.5-2 5.5-5s-2-5-5.5-5H13z" fill={fill} />
      <polygon points="23,28 34,46 27.5,46 17,28" fill={fill} />

      {/* A: x=38..68 */}
      <path d="M38 46L49 10h5l11 36h-5.5l-2.8-8H46.3L43.5 46zM48 34h7L51.5 18.5z" fill={fill} fillRule="evenodd" />

      {/* D: x=72..105 */}
      <rect x="72" y="10" width="5" height="36" fill={fill} />
      <path d="M77 10h7c9 0 14.5 7 14.5 18s-5.5 18-14.5 18h-7v-4h7c6 0 9.5-5.5 9.5-14s-3.5-14-9.5-14h-7z" fill={fill} />

      {/* I: x=108..113 */}
      <rect x="108" y="10" width="5" height="36" fill={fill} />

      {/* U: x=118..155 */}
      <path d="M118 10h5v22c0 7 3.5 10.5 9.5 10.5s9.5-3.5 9.5-10.5V10h5v22c0 9.5-5.5 15-14.5 15S118 41.5 118 32z" fill={fill} />

      {/* S: x=160..205 */}
      <path d="M162 35c0 4.5 3 7.5 8.5 7.5 5 0 8-2.2 8-5.5 0-3.8-3-5-8-6.5-6-1.5-10.5-4-10.5-10 0-5.5 4.5-9 10.5-9s10.5 3.5 10.5 9h-5c0-3-2.2-4.5-5.5-4.5s-5.5 1.5-5.5 4c0 3 3 4.2 7.5 5.5 6.5 2 11 4.5 11 11 0 6.5-5 10.5-13.5 10.5S157 42 157 35z" fill={fill} />

      {/* === SIGNAL LINE threading through letterforms === */}
      <path
        d="M20 19 C28 18, 33 26, 42 28
           S56 34, 51.5 34
           C58 33, 66 28, 77 27
           C88 26, 95 32, 110.5 31
           C118 30, 124 34, 132.5 36
           C141 38, 150 26, 162 24
           C174 22, 180 30, 190 28"
        fill="none"
        stroke={fill}
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.18"
      />

      {/* === GLOWING SIGNAL NODES at letter intersections === */}
      {/* R bowl joint */}
      <circle cx="20" cy="19" r="2.5" fill={fill} opacity="0.45" filter="url(#ng)" />
      {/* A peak */}
      <circle cx="51.5" cy="14" r="2" fill={fill} opacity="0.35" filter="url(#ng)" />
      {/* D curve */}
      <circle cx="91" cy="28" r="2.2" fill={fill} opacity="0.38" filter="url(#ng)" />
      {/* I center */}
      <circle cx="110.5" cy="28" r="2.5" fill={fill} opacity="0.45" filter="url(#ng)" />
      {/* U base */}
      <circle cx="132.5" cy="40" r="2" fill={fill} opacity="0.35" filter="url(#ng)" />
      {/* S spine */}
      <circle cx="170.5" cy="21.5" r="2.2" fill={fill} opacity="0.4" filter="url(#ng)" />

      {/* Smaller satellite pings between main nodes */}
      <circle cx="33" cy="26" r="1" fill={fill} opacity="0.15" />
      <circle cx="66" cy="28" r="1" fill={fill} opacity="0.12" />
      <circle cx="100" cy="30" r="0.9" fill={fill} opacity="0.12" />
      <circle cx="148" cy="30" r="1" fill={fill} opacity="0.14" />
      <circle cx="185" cy="27" r="1.1" fill={fill} opacity="0.15" />
    </svg>
  );
}
