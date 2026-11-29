"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";

/**
 * Section transition wrapper (presentation only; the wrapped section is untouched).
 * A section rises out of depth as it enters (slightly smaller, lower, dimmer → full) and settles back a
 * little as it leaves the top, so moving between sections reads as moving through layers, not a stack of
 * fades. Reduced motion renders the section as is.
 */
export function Scene({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  // 0 → section top reaches the bottom of the screen, 1 → section bottom leaves the top
  const scale = useTransform(scrollYProgress, [0, 0.28, 0.75, 1], [0.94, 1, 1, 0.97]);
  const y = useTransform(scrollYProgress, [0, 0.28], [70, 0]);
  const opacity = useTransform(scrollYProgress, [0, 0.22, 0.85, 1], [0.35, 1, 1, 0.55]);

  if (reduced) return <div ref={ref}>{children}</div>;
  return (
    <motion.div ref={ref} style={{ scale, y, opacity, transformOrigin: "50% 0%" }} className="will-change-transform">
      {children}
    </motion.div>
  );
}
