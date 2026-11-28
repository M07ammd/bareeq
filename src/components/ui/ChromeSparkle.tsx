/** Four-point chrome star (the star from the BAREEQ logo) with an ice-blue reflection. Pure SVG. */
export function ChromeSparkle({
  className = "",
  idSuffix = "a",
}: {
  className?: string;
  idSuffix?: string;
  /** accepted for compatibility, no longer used */
  beam?: boolean;
}) {
  const id = `sparkle-${idSuffix}`;
  return (
    <svg viewBox="-1 -1 2 2" aria-hidden focusable="false" className={className}>
      <defs>
        <linearGradient id={id} x1="0" y1="-1" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.42" stopColor="#c8cdd4" />
          <stop offset="0.5" stopColor="#f4f6fa" />
          <stop offset="0.53" stopColor="#4b5566" />
          <stop offset="0.8" stopColor="#66c7ff" />
          <stop offset="1" stopColor="#c8cdd4" />
        </linearGradient>
      </defs>
      <path
        d="M0 -1 Q0.1 -0.1 0.78 0 Q0.1 0.1 0 1 Q-0.1 0.1 -0.78 0 Q-0.1 -0.1 0 -1Z"
        fill={`url(#${id})`}
        stroke="rgb(255 255 255 / 0.7)"
        strokeWidth="0.012"
        style={{ filter: "drop-shadow(0 0 0.08px rgb(102 199 255))" }}
      />
    </svg>
  );
}
