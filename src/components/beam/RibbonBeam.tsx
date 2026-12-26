"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";
import { ribbon, type Route } from "./ribbon";

/**
 * A ribbon of light that belongs to the page and scrolls with it, on the way `route` lays for it (routes.ts). It is lit in
 * the opening, and the rest lights up with the scroll. 30 frames a second, a still picture with
 * reduced motion, and only its dark ground without WebGL.
 */
export function RibbonBeam({ route }: { route: () => Route }) {
  const strands = useRef<HTMLCanvasElement>(null);
  const glow = useRef<HTMLCanvasElement>(null);
  const reduced = !!useReducedMotion();

  useEffect(() => {
    let stop: (() => void) | null = null;
    let gone = false;
    document.fonts.ready.then(() => {
      if (gone || !strands.current || !glow.current) return;
      try {
        stop = ribbon(strands.current, glow.current, route, reduced);
      } catch (error) {
        console.warn("[RibbonBeam] could not start", error);
      }
    });
    return () => {
      gone = true;
      stop?.();
    };
  }, [reduced, route]);

  return (
    <div aria-hidden className="ribbon-layer">
      <canvas ref={glow} className="ribbon-glow" />
      <canvas ref={strands} className="ribbon-strands" />
    </div>
  );
}
