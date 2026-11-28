"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { WRAP, ellipsePoints, offsetPoints, smoothPath, type Pt } from "./beamPath";

/**
 * The signature electric-blue energy beam: one continuous line of light running behind the whole home page.
 *
 * It is not drawn from guessed coordinates. On every layout change it measures anchor elements marked with
 * `data-beam` and threads through them:
 *   hero-title / hero-metal   flows behind the headline and wraps the chrome object (front arc: HeroBeamFront)
 *   services-head / shelf     branches into three paths that land on the services shelf; one strand leaves again
 *   showcase                  runs quietly down the gutter
 *   glow / pillars            lights up the chrome objects and crosses behind the three pillars
 *   step (x3)                 becomes the luminous timeline through the three steps
 *   cta / cta-section         every path converges on one light source above the final call to action
 *
 * It sits behind all content (z-index -1 on the dark page), reveals itself as you scroll, and carries light
 * pulses along its length. Reduced motion shows it fully drawn and still.
 */

type BeamPath = { id: string; d: string; weight: number; strands?: [string, string] };
type Geometry = { w: number; h: number; paths: BeamPath[]; nodes: Pt[]; glows: Pt[]; samples: Record<string, { len: number; y: number }[]> };

const ELECTRIC = "#1677ff";
const ICE = "#66c7ff";
const CORE = "#e6f3ff";

function measure(root: HTMLElement): Omit<Geometry, "samples"> | null {
  const base = root.getBoundingClientRect();
  const q = (name: string) => Array.from(root.querySelectorAll<HTMLElement>(`[data-beam="${name}"]`));
  const box = (el: Element) => {
    const r = el.getBoundingClientRect();
    return { x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height, cx: r.left - base.left + r.width / 2, cy: r.top - base.top + r.height / 2 };
  };
  const [title] = q("hero-title"), [metal] = q("hero-metal"), [hero] = q("hero");
  const [head] = q("services-head"), [shelf] = q("shelf"), [showcase] = q("showcase");
  const [pillars] = q("pillars"), [cta] = q("cta"), [ctaSec] = q("cta-section"), [services] = q("services");
  const steps = q("step"), glows = q("glow");
  if (!title || !metal || !hero || !shelf || !cta || !ctaSec) return null;

  const W = base.width;
  const wide = W >= 768;
  const spine = wide ? W * 0.09 : W * 0.06;
  const T = box(title), M = box(metal), H = box(hero), S = box(shelf), C = box(cta), CS = box(ctaSec);
  const svc = services ? box(services) : null;
  const m = M.w;
  const center = { x: M.cx, y: M.cy };

  // 1 — hero: in from the reading-start edge behind the headline, round the chrome, down to the spine
  const lineY = wide ? T.y + T.h * 0.5 : center.y - m * 0.06;
  const wrap = ellipsePoints(center, m * WRAP.rx, m * WRAP.ry, WRAP.tilt, WRAP.from, WRAP.to, 14);
  const heroPts: Pt[] = [{ x: W + 60, y: lineY - 30 }];
  if (wide) heroPts.push({ x: T.x + T.w * 0.6, y: lineY + 4 });
  heroPts.push(...wrap);
  // leave from the front-right of the loop and fall away beneath the object to the spine
  // a smooth U-turn beneath the object
  heroPts.push(
    { x: center.x + m * 0.3, y: center.y + m * 0.24 },
    { x: center.x + m * 0.06, y: center.y + m * 0.5 },
    { x: spine + W * 0.02, y: H.y + H.h - 50 },
    { x: spine, y: H.y + H.h + 40 },
  );

  // 2 — services: pass the heading, then a branch point above the shelf
  const headPt = head ? box(head) : null;
  const branch = { x: S.x + S.w * 0.5, y: S.y - (wide ? 70 : 48) };
  const mainA = [...heroPts];
  if (headPt) mainA.push({ x: spine, y: headPt.cy });
  mainA.push({ x: (spine + branch.x) / 2, y: branch.y - 40 }, branch);

  const fractions = [0.18, 0.5, 0.82];
  const nodes: Pt[] = [];
  const paths: BeamPath[] = [];
  fractions.forEach((f, i) => {
    const top = { x: S.x + S.w * f, y: S.y + 1 };
    nodes.push(top);
    paths.push({ id: `branch-${i}`, weight: 0.7, d: smoothPath([branch, { x: (branch.x + top.x) / 2, y: branch.y + 26 }, top]) });
  });
  // the energy leaves the shelf from its lower outer corner and drops back to the spine
  const merge = { x: spine, y: (svc ? svc.y + svc.h : S.y + S.h + 140) - 30 };
  const exit = { x: S.x + 14, y: S.y + S.h - 1 };
  nodes.push(exit);

  // 3 — showcase gutter, about (light the chrome, cross behind the pillars), the steps timeline, the CTA source
  const mainB: Pt[] = [exit, { x: (exit.x + spine) / 2, y: exit.y + 70 }, merge];
  if (showcase) {
    const sc = box(showcase);
    mainB.push({ x: spine, y: sc.y + 40 }, { x: spine + W * 0.025, y: sc.cy }, { x: spine, y: sc.y + sc.h - 60 });
  }
  const glowPts = glows.map(box).sort((a, b) => a.cy - b.cy);
  if (glowPts[0]) mainB.push({ x: glowPts[0].cx + glowPts[0].w * 0.7, y: glowPts[0].cy + glowPts[0].h * 0.5 });
  if (pillars) {
    const p = box(pillars);
    mainB.push({ x: p.x + p.w * 0.2, y: p.y - 30 }, { x: p.x + p.w * 0.8, y: p.y - 30 }, { x: p.x + p.w + 34, y: p.cy });
  }
  if (glowPts[1]) mainB.push({ x: glowPts[1].cx - glowPts[1].w * 0.4, y: glowPts[1].cy - glowPts[1].h * 0.3 });
  steps.map(box).forEach((s) => mainB.push({ x: s.cx, y: s.cy }));
  const source = { x: C.cx, y: C.y - (wide ? 90 : 70) };
  const last = mainB[mainB.length - 1];
  mainB.push({ x: (last.x + source.x) / 2 + W * 0.06, y: (last.y + source.y) / 2 }, source);

  paths.unshift(
    { id: "main-a", weight: 1, d: smoothPath(mainA), strands: [smoothPath(offsetPoints(mainA, 9, 0)), smoothPath(offsetPoints(mainA, 5, 2.1))] },
    { id: "main-b", weight: 1, d: smoothPath(mainB), strands: [smoothPath(offsetPoints(mainB, 9, 0.7)), smoothPath(offsetPoints(mainB, 5, 2.8))] },
  );
  // the other energy paths converge from both sides of the final scene
  [-40, W + 40].forEach((x, i) => {
    const from = { x, y: CS.y + 30 };
    const via = { x: x < 0 ? W * 0.22 : W * 0.78, y: CS.y + (source.y - CS.y) * 0.75 };
    paths.push({ id: `converge-${i}`, weight: 0.75, d: smoothPath([from, via, source]) });
  });

  return { w: W, h: base.height, paths, nodes, glows: glowPts.map((g) => ({ x: g.cx, y: g.cy })) };
}

export function EnergyBeam({ children }: { children: React.ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const reduced = !!useReducedMotion();
  const [geo, setGeo] = useState<Geometry | null>(null);

  const rebuild = useCallback(() => {
    const root = rootRef.current;
    if (!root) return;
    const g = measure(root);
    if (g) setGeo({ ...g, samples: {} });
  }, []);

  // measure after layout, after fonts settle, and whenever the page reflows
  useLayoutEffect(() => {
    rebuild();
    const root = rootRef.current;
    if (!root) return;
    let t = 0;
    const schedule = () => {
      window.clearTimeout(t);
      t = window.setTimeout(rebuild, 120);
    };
    const ro = new ResizeObserver(schedule);
    ro.observe(root);
    document.fonts?.ready.then(schedule);
    window.addEventListener("load", schedule);
    const late = window.setTimeout(rebuild, 1500);
    return () => {
      ro.disconnect();
      window.clearTimeout(t);
      window.clearTimeout(late);
      window.removeEventListener("load", schedule);
    };
  }, [rebuild]);

  // scroll reveal: each path draws itself up to a line just below the viewport
  useEffect(() => {
    const svg = svgRef.current;
    const root = rootRef.current;
    if (!svg || !root || !geo) return;
    const groups = Array.from(svg.querySelectorAll<SVGGElement>("[data-path]"));
    const data = groups.map((g) => {
      const ref = g.querySelector<SVGPathElement>("path");
      const total = ref?.getTotalLength() ?? 0;
      const samples: { len: number; y: number }[] = [];
      if (ref) for (let i = 0; i <= 160; i++) samples.push({ len: (total * i) / 160, y: ref.getPointAtLength((total * i) / 160).y });
      const layers = Array.from(g.querySelectorAll<SVGPathElement>("path[data-reveal]"));
      layers.forEach((p) => {
        p.style.strokeDasharray = `${total} ${total}`;
      });
      return { g, total, samples, layers };
    });

    let raf = 0;
    const update = () => {
      raf = 0;
      const rootTop = root.getBoundingClientRect().top;
      const line = reduced ? Infinity : -rootTop + window.innerHeight * 0.92;
      data.forEach(({ g, total, samples, layers }) => {
        let shown = 0;
        for (const s of samples) if (s.y <= line) shown = Math.max(shown, s.len);
        if (reduced || line === Infinity) shown = total;
        layers.forEach((p) => (p.style.strokeDashoffset = `${total - shown}`));
        g.dataset.done = shown >= total - 1 ? "1" : "0";
      });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [geo, reduced]);

  const narrow = (geo?.w ?? 1200) < 768;
  const k = narrow ? 0.62 : 1;

  return (
    <div ref={rootRef} className="relative">
      {geo && (
        <svg
          ref={svgRef}
          aria-hidden
          className="pointer-events-none absolute left-0 top-0 -z-[1] overflow-visible"
          width={geo.w}
          height={geo.h}
          viewBox={`0 0 ${geo.w} ${geo.h}`}
        >
          <defs>
            <radialGradient id="beam-pool">
              <stop offset="0" stopColor={ICE} stopOpacity="0.55" />
              <stop offset="0.35" stopColor={ELECTRIC} stopOpacity="0.22" />
              <stop offset="1" stopColor={ELECTRIC} stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* light pools where the beam meets chrome objects */}
          {geo.glows.map((g, i) => (
            <circle key={`pool-${i}`} cx={g.x} cy={g.y} r={narrow ? 90 : 150} fill="url(#beam-pool)" />
          ))}

          {geo.paths.map((p) => {
            const w = p.weight * k;
            return (
              <g key={p.id} data-path={p.id} className="beam-group" fill="none" strokeLinecap="round">
                {/* volumetric glow, built from stacked strokes (no blur filters on a page-tall SVG) */}
                <path data-reveal d={p.d} stroke={ELECTRIC} strokeOpacity={0.05} strokeWidth={36 * w} />
                <path data-reveal d={p.d} stroke={ELECTRIC} strokeOpacity={0.1} strokeWidth={18 * w} />
                <path data-reveal d={p.d} stroke={ELECTRIC} strokeOpacity={0.32} strokeWidth={7 * w} />
                {p.strands && !narrow && (
                  <>
                    <path data-reveal d={p.strands[0]} stroke={ICE} strokeOpacity={0.45} strokeWidth={1.2} />
                    <path data-reveal d={p.strands[1]} stroke={ICE} strokeOpacity={0.35} strokeWidth={0.9} />
                  </>
                )}
                <path data-reveal d={p.d} stroke={CORE} strokeOpacity={0.95} strokeWidth={Math.max(1.2, 2 * w)} />
                {!reduced && (
                  <path
                    d={p.d}
                    className="beam-pulse beam-pulse-path"
                    stroke="#ffffff"
                    strokeWidth={2.8 * w}
                    strokeDasharray="4 456"
                  />
                )}
              </g>
            );
          })}

          {/* glowing nodes where the branches land on the services */}
          {geo.nodes.map((n, i) => (
            <g key={`node-${i}`}>
              <circle cx={n.x} cy={n.y} r={narrow ? 12 : 18} fill="url(#beam-pool)" />
              <circle cx={n.x} cy={n.y} r={narrow ? 2.5 : 3.5} fill={CORE} />
            </g>
          ))}
        </svg>
      )}
      {children}
    </div>
  );
}
