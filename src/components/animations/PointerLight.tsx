"use client";

import { useEffect } from "react";

/**
 * Global cursor light (presentation only, mounted once in the layout; no component is changed).
 * - Inside any Y2K window (.win) a soft ice-blue spotlight follows the cursor (CSS vars --mx / --my).
 * - Cards marked .lift also tilt a few degrees toward the cursor (--rx / --ry), like a physical panel.
 * Mouse and pen only; off for touch and for reduced motion.
 */
export function PointerLight() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let lit: HTMLElement | null = null;
    let tilted: HTMLElement | null = null;
    let raf = 0;
    let lastEvent: PointerEvent | null = null;

    const clear = (el: HTMLElement | null, tilt: boolean) => {
      if (!el) return;
      if (tilt) {
        el.style.removeProperty("--rx");
        el.style.removeProperty("--ry");
        el.removeAttribute("data-tilt");
      } else {
        el.removeAttribute("data-lit");
      }
    };

    const apply = () => {
      raf = 0;
      const e = lastEvent;
      if (!e) return;
      const target = e.target as Element | null;
      const win = target?.closest?.(".win") as HTMLElement | null;
      if (win !== lit) {
        clear(lit, false);
        lit = win;
      }
      if (win) {
        const r = win.getBoundingClientRect();
        win.style.setProperty("--mx", `${e.clientX - r.left}px`);
        win.style.setProperty("--my", `${e.clientY - r.top}px`);
        win.setAttribute("data-lit", "");
      }
      const card = target?.closest?.(".lift") as HTMLElement | null;
      if (card !== tilted) {
        clear(tilted, true);
        tilted = card;
      }
      if (card) {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.style.setProperty("--rx", `${(px * 7).toFixed(2)}deg`);
        card.style.setProperty("--ry", `${(-py * 7).toFixed(2)}deg`);
        card.setAttribute("data-tilt", "");
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      lastEvent = e;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const onLeave = () => {
      clear(lit, false);
      clear(tilted, true);
      lit = tilted = null;
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return null;
}
