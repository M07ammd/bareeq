/* A bundle of light that comes in tangled, is combed into straight strands and leaves as one beam. It is drawn as far
   as `head`, a place along its way from 0 to 1. Close behind the head the strands are still tangled, and further back
   they have settled, so moving the head on untangles them. Every strand is one GPU instance over the same path. */

export type Way = {
  /** The points the bundle passes, in pixels of the canvas. Each step between two of them is an equal part of the way. */
  points: [number, number][];
  /** How far the tangle reaches out, and half the width of the combed strands. */
  loose: number;
  half: number;
  /** Where the tangle begins, is full, begins to end and has ended. */
  knot: [number, number, number, number];
  /** Where the strands begin to come together, and where they are one beam. */
  comb: number;
  beam: number;
  /** Where it starts to fade out. 1: it does not. */
  end: number;
  strands: number;
};
/** Far enough past the end for the whole way to have settled. */
export const SETTLED = 1.45;
const STEPS = 100;

const VERT = `#version 300 es
precision highp float;
layout(location=0) in vec4 aPath;   // x, y and the normal
layout(location=1) in vec3 aMore;   // how far along, pixels for one whole way at this speed, side (-1 or 1)
layout(location=2) in vec4 aRnd;
layout(location=3) in vec4 aRnd2;
uniform vec2 uSize, uShape, uCome; uniform vec4 uKnot; uniform float uHead, uTime, uEnd, uPx; uniform highp int uMode;
out vec3 vLight; out float vSide; out vec4 vBeam;
float mess(float s) { return smoothstep(uKnot.x, uKnot.y, s) * max(1. - smoothstep(uKnot.z, uKnot.w, s), smoothstep(uHead - .42, uHead - .06, s)); }
float one(float s) { return smoothstep(uCome.x, uCome.y, s) * (1. - smoothstep(uHead - .3, uHead - .04, s)); }
vec2 strand(float s, vec2 at, vec2 n) {
  float z = mess(s), tight = 1. - .93 * one(s), m = aRnd2.w * 2. - 1.;
  float o = uShape.y * tight * (m + .16 * sin(aRnd.x * 6.283 + s * 13. + uTime * .35) * tight) * (1. - z * .6);
  vec2 r = uShape.x * (.45 + .62 * aRnd2.xy);
  float turn = uTime * (.1 + .16 * aRnd.w) * (aRnd.w > .5 ? 1. : -1.);
  return at + n * o + z * r * vec2(sin(aRnd.y * 6.283 + turn + s * (26. + 34. * aRnd.z)), cos(aRnd.x * 6.283 - turn + s * (24. + 38. * aRnd.w)));
}
void main() {
  float s = aMore.x, on = one(s), z = mess(s);
  float seen = smoothstep(0., .05, s) * (1. - smoothstep(uHead - .1, uHead, s)) * (uEnd < 1. ? 1. - smoothstep(uEnd, 1., s) : 1.);
  vec2 p, n = aPath.zw;
  vSide = aMore.z; vBeam = vec4(0.);
  if (uMode == 0) {
    float wide = uShape.y * (3. + 3.2 * z);
    p = aPath.xy + n * vSide * wide;
    vBeam = vec4(wide, on, z, seen);
  } else {
    float e = .0012; vec2 t = vec2(n.y, -n.x);
    p = strand(s, aPath.xy, n);
    vec2 d = normalize(strand(s + e, aPath.xy + t * aMore.y * e, n) - p);
    float u = aRnd2.z, wide = uMode == 1 ? 6. : u > .84 ? 1.5 : 1.2;
    p += vec2(-d.y, d.x) * vSide * wide * uPx;
    vec3 tint = u > .84 ? vec3(.95, .98, 1.) : u > .42 ? vec3(.525, .8, 1.) : vec3(.184, .498, .94);
    vLight = tint * (.27 + .33 * aRnd.z) * (.55 + .45 * smoothstep(uCome.x - .1, uCome.y, s)) * seen * (uMode == 1 ? .1 : 1.);
  }
  gl_Position = vec4(p.x / uSize.x * 2. - 1., 1. - p.y / uSize.y * 2., 0., 1.);
}`;
const FRAG = `#version 300 es
precision highp float;
uniform highp int uMode; uniform float uPx; uniform vec2 uShape;
in vec3 vLight; in float vSide; in vec4 vBeam; out vec4 o;
float soft(float d, float w) { return exp(-d * d / (w * w)); }
void main() {
  if (uMode > 0) { o = vec4(vLight * max(exp(-vSide * vSide * 4.) - .018, 0.), 0.); return; }
  float d = abs(vSide) * vBeam.x, on = vBeam.y, z = vBeam.z, h = uShape.y;
  vec3 c = vec3(.04, .22, .56) * (.24 + .16 * z + .26 * on) * soft(d, h * (1.15 + 1.35 * z));
  c += vec3(.1, .4, .92) * .42 * on * soft(d, h * .42);
  c += vec3(.4, .74, 1.) * .75 * on * soft(d, 7. * uPx);
  c += vec3(.8, .84, .86) * on * soft(d, 2.6 * uPx);
  o = vec4(c * vBeam.w, 0.);
}`; // alpha 0: the light is added to the page

const smooth = (P: [number, number][]) => {
  const out: [number, number][] = [];
  for (let i = 0; i < P.length - 1; i++) {
    const [a, b, c, d] = [P[Math.max(0, i - 1)], P[i], P[i + 1], P[Math.min(P.length - 1, i + 2)]];
    const on = (j: 0 | 1, t: number) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3);
    for (let k = 0; k < STEPS; k++) out.push([on(0, k / STEPS), on(1, k / STEPS)]);
  }
  out.push(P[P.length - 1]);
  return out;
};

/** Returns null when the browser has no WebGL. */
export function tangle(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: true });
  if (!gl) return null;
  const prog = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) || "the tangle's program");
  gl.useProgram(prog);
  const u = (name: string) => gl.getUniformLocation(prog, name);
  const U = { size: u("uSize"), shape: u("uShape"), come: u("uCome"), knot: u("uKnot"), head: u("uHead"), time: u("uTime"), end: u("uEnd"), px: u("uPx"), mode: u("uMode") };
  const [pathBuf, rndBuf] = [gl.createBuffer(), gl.createBuffer()];
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  gl.bindBuffer(gl.ARRAY_BUFFER, rndBuf);
  gl.bufferData(gl.ARRAY_BUFFER, Float32Array.from({ length: 64 * 8 }, rnd), gl.STATIC_DRAW);
  for (const k of [2, 3]) {
    gl.enableVertexAttribArray(k);
    gl.vertexAttribPointer(k, 4, gl.FLOAT, false, 32, (k - 2) * 16);
    gl.vertexAttribDivisor(k, 1);
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, pathBuf);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 28, 0);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 28, 16);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);

  let count = 0;
  let strands = 0;
  let line: [number, number][] = [];
  return {
    /** Lays the bundle out again: `way` is in CSS pixels of the canvas. */
    lay(way: Way, w: number, h: number) {
      line = smooth(way.points);
      count = line.length;
      strands = way.strands;
      const data = new Float32Array(count * 14);
      line.forEach(([x, y], i) => {
        const a = line[Math.max(0, i - 1)];
        const b = line[Math.min(count - 1, i + 1)];
        const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
        const l = Math.hypot(dx, dy) || 1;
        for (const k of [0, 1]) data.set([x, y, -dy / l, dx / l, i / (count - 1), (l / (i && i < count - 1 ? 2 : 1)) * (count - 1), k * 2 - 1], i * 14 + k * 7);
      });
      gl.bindBuffer(gl.ARRAY_BUFFER, pathBuf);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(U.size, w, h);
      gl.uniform2f(U.shape, way.loose, way.half);
      gl.uniform2f(U.come, way.comb, way.beam);
      gl.uniform4f(U.knot, ...way.knot);
      gl.uniform1f(U.end, way.end);
      gl.uniform1f(U.px, Math.max(0.8, Math.min(2, way.half / 34)));
    },
    /** How far along the way a height on the canvas is, for a bundle that runs down. */
    along(y: number) {
      const i = line.findIndex((p) => p[1] >= y);
      return i < 0 ? 1 : i / (count - 1);
    },
    draw(head: number, time: number) {
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(U.head, head);
      gl.uniform1f(U.time, time);
      for (const mode of [0, 1, 2]) {
        gl.uniform1i(U.mode, mode);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, count * 2, mode ? strands : 1);
      }
    },
  };
}
