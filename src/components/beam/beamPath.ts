/**
 * Geometry for the energy beam: turns anchor points measured on the page into smooth SVG paths.
 * Pure functions, no DOM access, so they are easy to reason about and test.
 */

export type Pt = { x: number; y: number };

/** Catmull-Rom spline through every point, written as cubic Béziers (passes exactly through each point). */
export function smoothPath(pts: Pt[], tension = 1): string {
  if (pts.length < 2) return "";
  const p = [pts[0], ...pts, pts[pts.length - 1]];
  let d = `M${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 1; i < p.length - 2; i++) {
    const p0 = p[i - 1], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2];
    const c1x = p1.x + ((p2.x - p0.x) / 6) * tension;
    const c1y = p1.y + ((p2.y - p0.y) / 6) * tension;
    const c2x = p2.x - ((p3.x - p1.x) / 6) * tension;
    const c2y = p2.y - ((p3.y - p1.y) / 6) * tension;
    d += ` C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

/** The same route nudged sideways by a slowly varying amount: a second strand of the ribbon. */
export function offsetPoints(pts: Pt[], amount: number, phase: number): Pt[] {
  return pts.map((pt, i) => {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    const dx = b.x - a.x, dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    const k = amount * Math.sin(i * 1.3 + phase);
    return { x: pt.x + (-dy / len) * k, y: pt.y + (dx / len) * k };
  });
}

/**
 * Points around a tilted ellipse (the beam wrapping the hero's chrome object).
 * Angles in radians; y grows downward, so negative angles travel over the top (behind the object).
 */
export function ellipsePoints(c: Pt, rx: number, ry: number, tilt: number, from: number, to: number, steps: number): Pt[] {
  const out: Pt[] = [];
  const ct = Math.cos(tilt), st = Math.sin(tilt);
  for (let i = 0; i <= steps; i++) {
    const t = from + ((to - from) * i) / steps;
    const ex = Math.cos(t) * rx, ey = Math.sin(t) * ry;
    out.push({ x: c.x + ex * ct - ey * st, y: c.y + ex * st + ey * ct });
  }
  return out;
}

/** Shape of the wrap around the hero object, shared by the page beam and the hero's front arc. */
export const WRAP = {
  rx: 0.48,
  ry: 0.13,
  tilt: -0.2,
  /** start at the top-right (behind the object), go over the far side, end under the front */
  from: -Math.PI * 0.3,
  to: -Math.PI * 1.55,
} as const;
