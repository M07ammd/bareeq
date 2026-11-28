"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { WRAP, ellipsePoints, smoothPath } from "./beamPath";

/**
 * The near half of the beam's loop around the hero object, drawn above the metal so the beam truly wraps it.
 * Uses the same ellipse as the page beam (WRAP), in the metal box's own coordinates.
 */
export function HeroBeamFront() {
  const ref = useRef<SVGSVGElement>(null);
  const [m, setM] = useState(0);
  const reduced = !!useReducedMotion();

  useEffect(() => {
    const el = ref.current?.parentElement;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setM(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  if (!m) return <svg ref={ref} aria-hidden className="absolute inset-0" />;
  const c = { x: m / 2, y: m / 2 };
  // from the far left point, under the object (in front of it), to where the beam leaves the loop
  const d = smoothPath(ellipsePoints(c, m * WRAP.rx, m * WRAP.ry, WRAP.tilt, -Math.PI * 1.02, WRAP.to, 10));

  return (
    <svg ref={ref} aria-hidden className="pointer-events-none absolute inset-0 overflow-visible" width={m} height={m} viewBox={`0 0 ${m} ${m}`}>
      <g fill="none" strokeLinecap="round">
        <path d={d} stroke="#1677ff" strokeOpacity={0.06} strokeWidth={36} />
        <path d={d} stroke="#1677ff" strokeOpacity={0.12} strokeWidth={18} />
        <path d={d} stroke="#1677ff" strokeOpacity={0.34} strokeWidth={7} />
        <path d={d} stroke="#e6f3ff" strokeOpacity={0.95} strokeWidth={2} />
        {!reduced && <path d={d} className="beam-pulse" stroke="#ffffff" strokeWidth={2.8} strokeDasharray="4 456" />}
      </g>
    </svg>
  );
}
