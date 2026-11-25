/**
 * Offline preview of the procedural hand (src/components/three/hero/handGeometry.ts).
 * Builds the mesh exactly as the site does, then software-renders a chrome-shaded PNG so the shape can be
 * judged without a browser.
 *
 *   node scripts/preview-hand.ts                 -> scripts/hand-preview.png
 *   YAW=-0.4 PITCH=0.1 OUT=/tmp/h.png node scripts/preview-hand.ts
 *
 * Needs Node 22.6+ (TypeScript type stripping) and `sharp` (installed with Next.js).
 */
import sharp from "sharp";
import { buildHandMesh } from "../src/components/three/hero/handGeometry.ts";

const STEP = Number(process.env.STEP ?? 0.012);
const YAW = Number(process.env.YAW ?? -0.35);
const PITCH = Number(process.env.PITCH ?? 0.05);
const OUT = process.env.OUT ?? new URL("./hand-preview.png", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");

const t0 = performance.now();
const mesh = buildHandMesh(STEP);
const ms = performance.now() - t0;
const nv = mesh.positions.length / 3;
console.log(`mesh: ${nv} vertices, ${mesh.indices.length / 3} triangles, ${ms.toFixed(0)} ms`);

const W = 700, H = 1000;
const img = new Float32Array(W * H * 3);
const zb = new Float32Array(W * H).fill(-1e9);
const cy = Math.cos(YAW), sy = Math.sin(YAW), cp = Math.cos(PITCH), sp = Math.sin(PITCH);
const rot = (x: number, y: number, z: number): [number, number, number] => {
  const X = x * cy + z * sy, Z = -x * sy + z * cy;
  return [X, y * cp - Z * sp, y * sp + Z * cp];
};
const sm = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
// studio: top softbox, two strips, brand-coloured zones, dark room
const env = (dx: number, dy: number, dz: number): [number, number, number] => {
  let r = 0.015, g = 0.018, b = 0.04;
  const top = sm(0.55, 0.85, dy);
  r += top * 1.6; g += top * 1.6; b += top * 1.7;
  const sl = sm(0.6, 0.85, -dx) * (1 - sm(0.3, 0.6, Math.abs(dy)));
  r += sl * 1.2; g += sl * 1.25; b += sl * 1.4;
  const sr = sm(0.6, 0.85, dx) * (1 - sm(0.2, 0.45, Math.abs(dy + 0.1)));
  r += sr * 0.3; g += sr * 0.75; b += sr * 1.1;
  const pu = sm(0.4, 0.9, -dy * 0.6 + dz * 0.5);
  r += pu * 0.55; g += pu * 0.2; b += pu * 0.9;
  return [r, g, b];
};

const S = 300;
const proj = (p: [number, number, number]) => [W * 0.5 + (p[0] - 0.05) * S, H * 0.36 - (p[1] - 0.0) * S, p[2]] as const;
const P = mesh.positions, N = mesh.normals, I = mesh.indices;
const rp: [number, number, number][] = [], rn: [number, number, number][] = [];
for (let v = 0; v < nv; v++) {
  rp.push(rot(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]));
  rn.push(rot(N[v * 3], N[v * 3 + 1], N[v * 3 + 2]));
}
const sp2 = rp.map(proj);
for (let t = 0; t < I.length; t += 3) {
  const ia = I[t], ib = I[t + 1], ic = I[t + 2];
  const A = sp2[ia], B = sp2[ib], C = sp2[ic];
  const minX = Math.max(0, Math.floor(Math.min(A[0], B[0], C[0])));
  const maxX = Math.min(W - 1, Math.ceil(Math.max(A[0], B[0], C[0])));
  const minY = Math.max(0, Math.floor(Math.min(A[1], B[1], C[1])));
  const maxY = Math.min(H - 1, Math.ceil(Math.max(A[1], B[1], C[1])));
  const den = (B[1] - C[1]) * (A[0] - C[0]) + (C[0] - B[0]) * (A[1] - C[1]);
  if (Math.abs(den) < 1e-9) continue;
  for (let y = minY; y <= maxY; y++)
    for (let x = minX; x <= maxX; x++) {
      const l1 = ((B[1] - C[1]) * (x - C[0]) + (C[0] - B[0]) * (y - C[1])) / den;
      const l2 = ((C[1] - A[1]) * (x - C[0]) + (A[0] - C[0]) * (y - C[1])) / den;
      const l3 = 1 - l1 - l2;
      if (l1 < 0 || l2 < 0 || l3 < 0) continue;
      const z = l1 * A[2] + l2 * B[2] + l3 * C[2];
      const zi = y * W + x;
      if (z < zb[zi]) continue;
      let nx = l1 * rn[ia][0] + l2 * rn[ib][0] + l3 * rn[ic][0];
      let ny = l1 * rn[ia][1] + l2 * rn[ib][1] + l3 * rn[ic][1];
      let nz = l1 * rn[ia][2] + l2 * rn[ib][2] + l3 * rn[ic][2];
      const nl = Math.hypot(nx, ny, nz) || 1;
      nx /= nl; ny /= nl; nz /= nl;
      zb[zi] = z;
      // reflect the view ray (0,0,-1) about the normal
      const d = -nz;
      const e = env(-2 * d * nx, -2 * d * ny, -1 - 2 * d * nz);
      const fres = 0.75 + Math.pow(1 - Math.abs(nz), 3) * 0.5;
      img[zi * 3] = e[0] * fres; img[zi * 3 + 1] = e[1] * fres; img[zi * 3 + 2] = e[2] * fres;
    }
}
const out = Buffer.alloc(W * H * 3);
for (let i = 0; i < W * H; i++)
  for (let c = 0; c < 3; c++) {
    const hit = zb[i] > -1e9;
    const val = hit ? Math.pow(Math.min(1, img[i * 3 + c] / (1 + img[i * 3 + c] * 0.3)), 1 / 2.2) * 255 : [7, 8, 18][c];
    out[i * 3 + c] = Math.max(0, Math.min(255, val));
  }
await sharp(out, { raw: { width: W, height: H, channels: 3 } }).png().toFile(OUT);
console.log("preview ->", OUT);
