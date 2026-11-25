/**
 * BAREEQ hand, built entirely from code.
 *
 * A right hand in the "pointing up" pose (index finger raised, the other fingers curled, thumb across them),
 * sculpted as a signed-distance field and meshed with Surface Nets. No model file is downloaded: the mesh is
 * generated on the visitor's device (inside a Web Worker, see hand.worker.ts).
 *
 * Space: palm faces +Z, fingers point +Y, thumb on +X. 1 unit = 10 cm (real proportions keep it believable).
 * Pure TypeScript, no three.js import, so it runs in a worker and in Node (scripts/preview-hand.ts).
 */

export type HandMesh = {
  positions: Float32Array;
  normals: Float32Array;
  indices: Uint32Array;
  /** fingertip of the raised index finger, in mesh space: where the active icon docks */
  tip: [number, number, number];
};

type V3 = readonly [number, number, number];

/* ---------------- distance primitives ---------------- */

const len3 = (x: number, y: number, z: number) => Math.sqrt(x * x + y * y + z * z);

/** polynomial smooth minimum: blends two surfaces with a fillet of size k */
const smin = (a: number, b: number, k: number) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};

/** tapered capsule between a (radius ra) and b (radius rb): exact round-cone distance */
function roundCone(px: number, py: number, pz: number, a: V3, b: V3, ra: number, rb: number) {
  const bax = b[0] - a[0], bay = b[1] - a[1], baz = b[2] - a[2];
  const l2 = bax * bax + bay * bay + baz * baz;
  const rr = ra - rb;
  const a2 = l2 - rr * rr;
  const il2 = 1 / l2;
  const pax = px - a[0], pay = py - a[1], paz = pz - a[2];
  const y = pax * bax + pay * bay + paz * baz;
  const z = y - l2;
  const xvx = pax * l2 - bax * y, xvy = pay * l2 - bay * y, xvz = paz * l2 - baz * y;
  const x2 = xvx * xvx + xvy * xvy + xvz * xvz;
  const y2 = y * y * l2;
  const z2 = z * z * l2;
  const k = Math.sign(rr) * rr * rr * x2;
  if (Math.sign(z) * a2 * z2 > k) return Math.sqrt(x2 + z2) * il2 - rb;
  if (Math.sign(y) * a2 * y2 < k) return Math.sqrt(x2 + y2) * il2 - ra;
  return (Math.sqrt(x2 * a2 * il2) + y * rr) * il2 - ra;
}

/** ellipsoid (good approximation of the true distance) */
function ellipsoid(px: number, py: number, pz: number, c: V3, r: V3) {
  const x = (px - c[0]) / r[0], y = (py - c[1]) / r[1], z = (pz - c[2]) / r[2];
  const k0 = len3(x, y, z);
  const k1 = len3(x / r[0], y / r[1], z / r[2]);
  return k1 < 1e-9 ? -Math.min(r[0], r[1], r[2]) : (k0 * (k0 - 1)) / k1;
}

/** rounded box centred at c with half-size h and corner radius r */
function roundBox(px: number, py: number, pz: number, c: V3, h: V3, r: number) {
  const qx = Math.abs(px - c[0]) - h[0] + r;
  const qy = Math.abs(py - c[1]) - h[1] + r;
  const qz = Math.abs(pz - c[2]) - h[2] + r;
  const outside = len3(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0));
  return outside + Math.min(Math.max(qx, qy, qz), 0) - r;
}

/* ---------------- anatomy ---------------- */

/** One finger: joints from knuckle (MCP) to tip, with a radius at each joint. */
type Finger = { joints: V3[]; radii: number[] };

const INDEX: Finger = {
  joints: [
    [0.29, -0.02, 0.0],
    [0.305, 0.4, 0.03],
    [0.307, 0.63, 0.035],
    [0.302, 0.78, 0.02],
  ],
  radii: [0.108, 0.094, 0.083, 0.074],
};

/** curled fingers: proximal phalanx points out of the palm, middle hangs down, distal tucks back */
const MIDDLE: Finger = {
  joints: [
    [0.095, 0.0, 0.0],
    [0.095, 0.06, 0.42],
    [0.09, -0.2, 0.46],
    [0.085, -0.34, 0.3],
  ],
  radii: [0.112, 0.1, 0.09, 0.08],
};

const RING: Finger = {
  joints: [
    [-0.1, -0.02, 0.0],
    [-0.105, 0.03, 0.4],
    [-0.105, -0.21, 0.44],
    [-0.1, -0.34, 0.28],
  ],
  radii: [0.106, 0.096, 0.086, 0.077],
};

const PINKY: Finger = {
  joints: [
    [-0.28, -0.09, 0.0],
    [-0.29, -0.05, 0.32],
    [-0.29, -0.23, 0.35],
    [-0.28, -0.34, 0.22],
  ],
  radii: [0.092, 0.083, 0.074, 0.067],
};

/** thumb rests across the middle phalanges of the curled fingers */
const THUMB: Finger = {
  joints: [
    [0.2, -0.8, 0.03],
    [0.42, -0.48, 0.23],
    [0.32, -0.22, 0.62],
    [0.08, -0.18, 0.69],
  ],
  radii: [0.15, 0.125, 0.108, 0.092],
};

function finger(px: number, py: number, pz: number, f: Finger, blend: number) {
  const j = f.joints, r = f.radii;
  let d = roundCone(px, py, pz, j[0], j[1], r[0], r[1]);
  for (let s = 1; s < j.length - 1; s++) {
    d = smin(d, roundCone(px, py, pz, j[s], j[s + 1], r[s], r[s + 1]), blend);
  }
  return d;
}

/** fingertip of the raised index finger, i.e. the end of the last segment plus its radius */
export const INDEX_TIP: [number, number, number] = [0.302, 0.78 + 0.074, 0.02];

/** the hand's signed distance at (x, y, z) */
export function handSDF(x: number, y: number, z: number): number {
  // palm: a broad slab, rounder across the knuckles, softly convex on the back
  let palm = roundBox(x, y, z, [0.01, -0.44, 0.0], [0.37, 0.42, 0.1], 0.1);
  palm = smin(palm, roundCone(x, y, z, [-0.28, -0.08, 0.0], [0.3, -0.03, 0.0], 0.115, 0.12), 0.12);
  palm = smin(palm, ellipsoid(x, y, z, [0.0, -0.42, -0.05], [0.37, 0.46, 0.1]), 0.1);
  // pads on the palm side: thumb muscle, outer edge, and the ridge under the fingers
  palm = smin(palm, ellipsoid(x, y, z, [0.25, -0.62, 0.1], [0.2, 0.28, 0.14]), 0.12);
  palm = smin(palm, ellipsoid(x, y, z, [-0.26, -0.56, 0.07], [0.13, 0.32, 0.09]), 0.1);
  palm = smin(palm, ellipsoid(x, y, z, [0.0, -0.12, 0.07], [0.34, 0.1, 0.07]), 0.1);

  // wrist narrower than the palm, then the forearm widens; flatter front-to-back than side-to-side
  const fz = z * 1.45;
  let arm = roundCone(x, y, fz, [0.0, -0.92, -0.03], [-0.02, -1.35, -0.04], 0.255, 0.27) / 1.45;
  arm = smin(arm, roundCone(x, y, fz, [-0.02, -1.35, -0.04], [-0.04, -2.3, -0.06], 0.27, 0.34) / 1.45, 0.2);
  arm = smin(arm, ellipsoid(x, y, z, [-0.28, -1.05, -0.05], [0.06, 0.07, 0.06]), 0.07); // wrist bone
  let d = smin(palm, arm, 0.22);

  // fingers: the three curled ones press together first, then join the palm as one fist
  let fist = finger(x, y, z, MIDDLE, 0.06);
  fist = smin(fist, finger(x, y, z, RING, 0.06), 0.045);
  fist = smin(fist, finger(x, y, z, PINKY, 0.06), 0.045);
  d = smin(d, fist, 0.05);
  d = smin(d, finger(x, y, z, INDEX, 0.06), 0.08);
  d = smin(d, finger(x, y, z, THUMB, 0.07), 0.13);

  // the nail on the back of the raised finger
  d = smin(d, ellipsoid(x, y, z, [0.302, 0.72, -0.058], [0.058, 0.09, 0.022]), 0.015);

  // forearm ends off-screen; cap it flat
  return Math.max(d, -(y + 2.25));
}

/* ---------------- Surface Nets mesher (narrow band) ---------------- */

const BOUNDS = { x0: -0.48, x1: 0.6, y0: -2.3, y1: 0.95, z0: -0.4, z1: 0.82 } as const;

const CORNERS = [
  [0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0],
  [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1],
] as const;
const EDGES = [
  [0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3],
  [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7],
] as const;

/**
 * Meshes the hand at grid spacing `step` (0.012 = detailed, 0.018 = phones).
 * Only blocks near the surface are sampled finely, which keeps it well under a second.
 */
export function buildHandMesh(step = 0.012): HandMesh {
  const { x0, x1, y0, y1, z0, z1 } = BOUNDS;
  const nx = Math.ceil((x1 - x0) / step) + 1;
  const ny = Math.ceil((y1 - y0) / step) + 1;
  const nz = Math.ceil((z1 - z0) / step) + 1;
  const field = new Float32Array(nx * ny * nz);
  const gi = (i: number, j: number, k: number) => i + nx * (j + ny * k);

  // narrow band: one distance per 4x4x4 block decides if the block can contain surface at all
  const B = 4;
  const reach = Math.sqrt(3) * (B / 2) * step * 1.35;
  for (let bk = 0; bk < nz; bk += B)
    for (let bj = 0; bj < ny; bj += B)
      for (let bi = 0; bi < nx; bi += B) {
        const cx = x0 + (bi + B / 2) * step, cy = y0 + (bj + B / 2) * step, cz = z0 + (bk + B / 2) * step;
        const dc = handSDF(cx, cy, cz);
        const near = Math.abs(dc) < reach;
        for (let k = bk; k < Math.min(bk + B + 1, nz); k++)
          for (let j = bj; j < Math.min(bj + B + 1, ny); j++)
            for (let i = bi; i < Math.min(bi + B + 1, nx); i++)
              field[gi(i, j, k)] = near ? handSDF(x0 + i * step, y0 + j * step, z0 + k * step) : dc;
      }

  const cx = nx - 1, cy = ny - 1, cz = nz - 1;
  const cellVert = new Int32Array(cx * cy * cz).fill(-1);
  const ci = (i: number, j: number, k: number) => i + cx * (j + cy * k);
  const pos: number[] = [];
  const v = new Float32Array(8);

  for (let k = 0; k < cz; k++)
    for (let j = 0; j < cy; j++)
      for (let i = 0; i < cx; i++) {
        let mask = 0;
        for (let n = 0; n < 8; n++) {
          v[n] = field[gi(i + CORNERS[n][0], j + CORNERS[n][1], k + CORNERS[n][2])];
          if (v[n] < 0) mask |= 1 << n;
        }
        if (mask === 0 || mask === 255) continue;
        let sx = 0, sy = 0, sz = 0, cnt = 0;
        for (const [a, b] of EDGES) {
          if (v[a] < 0 === v[b] < 0) continue;
          const t = v[a] / (v[a] - v[b]);
          sx += CORNERS[a][0] + (CORNERS[b][0] - CORNERS[a][0]) * t;
          sy += CORNERS[a][1] + (CORNERS[b][1] - CORNERS[a][1]) * t;
          sz += CORNERS[a][2] + (CORNERS[b][2] - CORNERS[a][2]) * t;
          cnt++;
        }
        cellVert[ci(i, j, k)] = pos.length / 3;
        pos.push(x0 + (i + sx / cnt) * step, y0 + (j + sy / cnt) * step, z0 + (k + sz / cnt) * step);
      }

  // snap each vertex onto the exact surface and use the field gradient as its normal (smooth, no seams)
  const nv = pos.length / 3;
  const positions = new Float32Array(pos);
  const normals = new Float32Array(nv * 3);
  const e = step * 0.25;
  const grad = (x: number, y: number, z: number, out: Float32Array, o: number) => {
    const gx = handSDF(x + e, y, z) - handSDF(x - e, y, z);
    const gy = handSDF(x, y + e, z) - handSDF(x, y - e, z);
    const gz = handSDF(x, y, z + e) - handSDF(x, y, z - e);
    const l = len3(gx, gy, gz) || 1;
    out[o] = gx / l; out[o + 1] = gy / l; out[o + 2] = gz / l;
  };
  const g = new Float32Array(3);
  for (let n = 0; n < nv; n++) {
    let x = positions[n * 3], y = positions[n * 3 + 1], z = positions[n * 3 + 2];
    for (let it = 0; it < 2; it++) {
      const d = handSDF(x, y, z);
      grad(x, y, z, g, 0);
      x -= g[0] * d; y -= g[1] * d; z -= g[2] * d;
    }
    positions[n * 3] = x; positions[n * 3 + 1] = y; positions[n * 3 + 2] = z;
    grad(x, y, z, normals, n * 3);
  }

  const tris: number[] = [];
  const quad = (a: number, b: number, c: number, d: number, flip: boolean) => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return;
    if (flip) tris.push(a, c, b, a, d, c);
    else tris.push(a, b, c, a, c, d);
  };
  for (let k = 0; k < nz; k++)
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        const f0 = field[gi(i, j, k)] < 0;
        if (i < nx - 1 && j > 0 && k > 0 && f0 !== field[gi(i + 1, j, k)] < 0)
          quad(cellVert[ci(i, j - 1, k - 1)], cellVert[ci(i, j, k - 1)], cellVert[ci(i, j, k)], cellVert[ci(i, j - 1, k)], f0);
        if (j < ny - 1 && i > 0 && k > 0 && f0 !== field[gi(i, j + 1, k)] < 0)
          quad(cellVert[ci(i - 1, j, k - 1)], cellVert[ci(i - 1, j, k)], cellVert[ci(i, j, k)], cellVert[ci(i, j, k - 1)], f0);
        if (k < nz - 1 && i > 0 && j > 0 && f0 !== field[gi(i, j, k + 1)] < 0)
          quad(cellVert[ci(i - 1, j - 1, k)], cellVert[ci(i, j - 1, k)], cellVert[ci(i, j, k)], cellVert[ci(i - 1, j, k)], f0);
      }

  // consistent outward winding
  const P = positions, N = normals;
  for (let t = 0; t < tris.length; t += 3) {
    const a = tris[t] * 3, b = tris[t + 1] * 3, c = tris[t + 2] * 3;
    const e1x = P[b] - P[a], e1y = P[b + 1] - P[a + 1], e1z = P[b + 2] - P[a + 2];
    const e2x = P[c] - P[a], e2y = P[c + 1] - P[a + 1], e2z = P[c + 2] - P[a + 2];
    const fx = e1y * e2z - e1z * e2y, fy = e1z * e2x - e1x * e2z, fz = e1x * e2y - e1y * e2x;
    const s = fx * (N[a] + N[b] + N[c]) + fy * (N[a + 1] + N[b + 1] + N[c + 1]) + fz * (N[a + 2] + N[b + 2] + N[c + 2]);
    if (s < 0) {
      const tmp = tris[t + 1];
      tris[t + 1] = tris[t + 2];
      tris[t + 2] = tmp;
    }
  }

  return { positions, normals, indices: new Uint32Array(tris), tip: INDEX_TIP };
}
