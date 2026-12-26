"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";
import { ribbon, type Dot, type Route } from "./ribbon";

/** Where an element stands on the page. Not its place on screen: sections move while they scroll in. */
function at(selector: string) {
  const el = document.querySelector<HTMLElement>(selector);
  if (!el) return null;
  let top = 0;
  for (let n: HTMLElement | null = el; n; n = n.offsetParent as HTMLElement | null) top += n.offsetTop;
  return { top, bottom: top + el.offsetHeight, mid: top + el.offsetHeight / 2 };
}

/** The way of the ribbon through the home page. Few, wide bends: it only ever goes down, and crosses the page twice. */
function route(): Route {
  const W = document.documentElement.clientWidth;
  const need = { stage: at(".core-stage"), show: at("#services-stage"), scene: at(".svc-stage"), films: at("#showcase-title"), film: at("#showcase"), about: at("#about-title"), pillars: at("#about-pillars"), process: at("#process-title"), star: at("#end-star") };
  for (const [name, found] of Object.entries(need)) if (!found) throw new Error(`the ribbon has no ${name}`);
  const { stage, show, scene, films, film, about, pillars, process, star } = need as { [K in keyof typeof need]: NonNullable<(typeof need)[K]> };
  const steps = at("#process-steps") ?? process;
  const wide = W >= 1000 && window.innerWidth > window.innerHeight;
  const k = wide ? parseFloat(getComputedStyle(document.documentElement).fontSize) / 16 : Math.min(1, 0.55 + W / 1800);
  const P = (x: number, y: number, w: number, light: number): Dot => [x * W, y, w * k, light];
  const pools: Route["pools"] = [
    [W * (wide ? 0.3 : 0.5), stage.mid, Math.max(W * 0.5, 420), 0.24],
    // behind the service on the stage
    [W / 2, scene.top + (scene.bottom - scene.top) * (wide ? 0.4 : 0.5), Math.max(W * (wide ? 0.42 : 0.7), 360), 0.36],
    [W / 2, star.mid + 120, Math.max(W * 0.5, 420), 0.27],
  ];
  /** Into the tip of the star. */
  const end: Dot[] = [P(0.498, star.top - 8, 11, 1), P(0.4995, star.top + 50, 3, 1), P(0.5, star.mid, 1, 1)];
  if (wide) {
    const high = show.bottom - show.top;
    /** A point of the stage: its height in parts of the stage, its width for a stage 900 high. */
    const S = (x: number, y: number, w: number, light: number): Dot => [x * W, show.top + y * high, (w * high) / 900, light * 0.9];
    /** A point between the cards and the star: how far down it is, from 0 to 1. */
    const D = (x: number, y: number, w: number, light: number) => P(x, pillars.bottom + (star.top - pillars.bottom) * y, w, light);
    return {
      zoom: k,
      pools,
      points: [
        // the opening: down behind the board
        P(0.345, -160, 62, 1.25), P(0.34, 60, 66, 1.25), P(0.305, stage.top + 90, 78, 1.2), P(0.23, stage.mid + 50, 92, 1.15), P(0.125, stage.bottom - 10, 96, 1.05),
        // one bend, and it hangs behind the services and leaves on the right
        S(0.06, 0.14, 84, 0.95), S(0.075, 0.33, 72, 0.9), S(0.19, 0.5, 66, 0.85), S(0.37, 0.595, 74, 1), S(0.55, 0.605, 78, 1), S(0.73, 0.55, 72, 0.95), S(0.89, 0.47, 62, 0.8), S(1.04, 0.42, 64, 0.85), S(1.15, 0.5, 66, 0.8),
        // down the right side, past the films and the words about us
        S(1.14, 0.86, 68, 0.8), P(1.05, films.top - 20, 72, 0.85), P(0.995, film.top + 120, 74, 0.9), P(0.985, film.mid + 60, 74, 0.9), P(0.99, film.bottom, 74, 0.9), P(0.985, about.bottom + 40, 74, 0.9),
        // once across, behind the three cards, then down the left side and into the star
        P(0.9, pillars.top + 60, 76, 0.9), P(0.62, pillars.mid + 30, 78, 0.9), P(0.32, pillars.bottom - 10, 78, 0.95),
        D(0.17, 0.16, 78, 0.95), D(0.07, 0.345, 78, 0.95), D(0.035, 0.53, 76, 0.95), D(0.065, 0.7, 70, 0.95), D(0.16, 0.83, 60, 1), D(0.3, 0.905, 46, 1), D(0.42, 0.94, 28, 1), ...end,
      ],
    };
  }
  const high = scene.bottom - scene.top;
  return {
    zoom: k,
    pools,
    points: [
      // the opening: down the left side, then behind the board
      P(0.15, -140, 50, 1.3), P(0.05, 90, 50, 1.3), P(-0.03, stage.top - 210, 52, 1.2), P(0.04, stage.top - 40, 62, 1.2), P(0.32, stage.top + 90, 68, 1.2), P(0.68, stage.mid + 40, 70, 1.15), P(1.0, stage.bottom - 60, 66, 1),
      // back once behind the service
      P(1.2, stage.bottom + 90, 60, 0.85), P(1.2, show.top + 90, 60, 0.8), P(1.02, scene.top + high * 0.14, 58, 0.9), P(0.68, scene.top + high * 0.4, 58, 0.95), P(0.3, scene.top + high * 0.62, 58, 0.95), P(0.0, scene.top + high * 0.88, 56, 0.85),
      // down the left side, past the films and the words about us
      P(-0.12, scene.bottom + 150, 56, 0.8), P(-0.1, films.top - 60, 58, 0.85), P(-0.03, films.bottom + 20, 60, 0.9), P(-0.02, film.mid, 60, 0.85), P(-0.05, about.top - 60, 56, 0.9), P(-0.07, about.bottom + 40, 56, 0.9),
      // once across, behind the cards, then into the star
      P(0.06, pillars.top + 60, 60, 0.9), P(0.52, pillars.mid, 60, 0.9), P(0.92, pillars.bottom - 50, 60, 0.9), P(1.14, process.top + 20, 58, 0.8), P(1.16, steps.mid, 56, 0.8), P(1.06, steps.bottom - 20, 54, 0.9), P(0.86, star.top - 118, 46, 1), P(0.62, star.top - 74, 26, 1), ...end,
    ],
  };
}

/**
 * The home page's background: a ribbon of light that belongs to the page. It feeds the board in the opening, passes
 * behind every section and ends in the star over the closing question. It is lit in
 * the opening, and the rest lights up with the scroll. 30 frames a second, a still picture with
 * reduced motion, and only its dark ground without WebGL.
 */
export function RibbonBeam() {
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
  }, [reduced]);

  return (
    <div aria-hidden className="ribbon-layer">
      <canvas ref={glow} className="ribbon-glow" />
      <canvas ref={strands} className="ribbon-strands" />
    </div>
  );
}
