/* The ribbon of light: one bundle of thin strands that follows a path through the whole page.
   The canvas is a little taller than the screen and is placed in page coordinates, so the light stays
   attached to the content while the page scrolls. Every strand is one GPU instance over the same path.
   The ribbon is lit in the opening and faint below it. Scrolling lights the rest: the light runs along it as
   far as the visitor has come, and goes back with them. */

/** The ribbon before the light reaches it, in parts of its full light. */
const FAINT = 0.2;
/** How bright the lit ribbon is. Kept low on purpose: it is behind text and must not tire the eyes. */
const FULL = 0.5;

/** A point of the path: x, y, half the ribbon's width there, brightness. */
export type Dot = [number, number, number, number];
/** Soft light on the page: x, y, radius, strength. */
export type Pool = [number, number, number, number];
export type Route = { zoom: number; points: Dot[]; pools: Pool[] };

const VERT = `#version 300 es
precision highp float;
layout(location=0) in vec4 aPath;   // x, y, normal x, normal y
layout(location=1) in vec4 aMore;   // half width, brightness, length so far, side (-1 or 1)
layout(location=2) in vec4 aStrand; // four random numbers
uniform vec2 uSize; uniform float uTop, uTime, uPulse, uZoom, uHead; uniform int uMode; uniform vec3 uFinger;
out float vSide; out vec3 vLight;
void main() {
  float w = aMore.x, s = aMore.z, a = aStrand.x, b = aStrand.y, c = aStrand.z;
  vec2 n = aPath.zw, t = vec2(n.y, -n.x), p = aPath.xy;
  vec3 ice = vec3(.54, .784, .91), pale = vec3(.745, .87, .94), white = vec3(.925, .953, .98), cyan = vec3(.314, .804, .91);
  float lit = smoothstep(uHead + .22, uHead - .3, s), tip = exp(-pow((s - uHead + .06) / .16, 2.));
  float glow = (mix(${FAINT.toFixed(2)}, 1., lit) + .35 * tip + .4 * lit * exp(-pow((s - uPulse) / .32, 2.))) * ${FULL.toFixed(2)}, wide, light; vec3 tint;
  float f = 1.3 + b * 2.3, ph = a * 6.283 + s * f + uTime * (.12 + c * .3) * (b > .5 ? 1. : -1.);
  float off = w * (.92 * sin(ph) + .3 * (b - .5)), bend = w * .92 * cos(ph) * f / 900. / uZoom;
  p += n * off; vec2 d = normalize(t + n * bend); n = vec2(-d.y, d.x);
  light = (.3 + .7 * (sin(s * (1.3 + a * 3.) + b * 6.283 + uTime * .2) * .5 + .5)) * (.3 + .7 * b) * aMore.y;
  light *= mix(.5, 1., smoothstep(20., 85., w / uZoom)); // a tight bundle would burn out to plain white
  tint = c > .88 ? cyan : a < .34 ? ice : a < .67 ? pale : white;
  if (uMode == 1) { wide = 17. * uZoom; light *= .17; } else { wide = (1.7 + 2.3 * c) * max(uZoom, .75); light *= .8; }
  vec2 away = p - uFinger.xy; float near = length(away);
  p += away / max(near, 1.) * 46. * uZoom * uFinger.z * exp(-near * near / (17000. * uZoom * uZoom));
  p += n * aMore.w * wide;
  vSide = aMore.w; vLight = tint * light * glow;
  gl_Position = vec4(p.x / uSize.x * 2. - 1., 1. - (p.y - uTop) / uSize.y * 2., 0., 1.);
}`;
const FRAG = `#version 300 es
precision highp float;
in float vSide; in vec3 vLight; out vec4 o;
void main() { float e = exp(-vSide * vSide * 4.5) - .0111; o = vec4(vLight * max(e, 0.), 0.); }`; // alpha 0: the light is added to the page

/* A smooth curve through [x, y, half width, brightness] points, about 60 steps between each two. */
const curve = (P: Dot[], zoom: number) => {
  const out: number[][] = [];
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)];
    for (let k = 0; k < 60; k++) {
      const t = k / 60, t2 = t * t, t3 = t2 * t;
      out.push(b.map((_, j) => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
    }
  }
  let far = 0;
  const data = new Float32Array(out.length * 16);
  out.forEach((q, i) => {
    const m = out[Math.max(0, i - 1)], n = out[Math.min(out.length - 1, i + 1)], dx = n[0] - m[0], dy = n[1] - m[1], l = Math.hypot(dx, dy) || 1;
    if (i) far += Math.hypot(q[0] - m[0], q[1] - m[1]);
    for (const [k, side] of [[0, -1], [8, 1]]) data.set([q[0], q[1], -dy / l, dx / l, Math.max(.6, q[2]), Math.max(0, q[3]), far / 900 / zoom, side], i * 16 + k);
  });
  // how low the ribbon has been by each step, and how long it is there: where the light stands for a height on the page
  let low = -Infinity;
  const depth = out.map((q) => (low = Math.max(low, q[1])));
  return { data, dots: out, ys: out.map((q) => q[1]), depth, along: out.map((_, i) => data[i * 16 + 6]), length: far / 900 / zoom };
};

/* The soft glow around the ribbon does not move, so it is painted once, at a third of the size, for the whole page. */
const halo = (canvas: HTMLCanvasElement, dots: number[][], W: number, H: number, pools: Pool[]) => {
  const S = 3, c = canvas.getContext("2d", { alpha: false })!;
  canvas.width = Math.ceil(W / S); canvas.height = Math.ceil(H / S); c.scale(1 / S, 1 / S);
  c.fillStyle = "#07090f"; c.fillRect(0, 0, W, H); c.globalCompositeOperation = "lighter"; // solid, so the faint light has no visible steps
  for (const [x, y, R, a] of pools) {
    const g = c.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, `rgba(22,84,190,${a})`); g.addColorStop(1, "rgba(22,84,190,0)");
    c.fillStyle = g; c.fillRect(x - R, y - R, R * 2, R * 2);
  }
  for (let i = 6; i < dots.length; i += 6) {
    const [x, y, w, l] = dots[i], step = Math.hypot(x - dots[i - 6][0], y - dots[i - 6][1]), R = w * 2.4 + 50;
    if (x < -R || x > W + R) continue;
    const g = c.createRadialGradient(x, y, 0, x, y, R), a = Math.min(.3, .62 * l * step / R);
    for (const [at, k] of [[0, 1], [.25, .72], [.5, .3], [.75, .07], [1, 0]]) g.addColorStop(at, `rgba(58,140,225,${(a * k * 0.42).toFixed(4)})`);
    c.fillStyle = g; c.fillRect(x - R, y - R, R * 2, R * 2);
  }
  // Softened here, once: the same blur as a CSS filter is worked out again for every frame. Old browsers skip it.
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = "source-over"; c.filter = "blur(2px)"; c.drawImage(canvas, 0, 0); c.filter = "none";
};

export function ribbon(canvas: HTMLCanvasElement, glow: HTMLCanvasElement, route: () => Route, still: boolean): (() => void) | null {
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "low-power" });
  if (!gl) return null;
  const prog = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) || "the ribbon's program");
  gl.useProgram(prog);
  const u = (n: string) => gl.getUniformLocation(prog, n);
  const U = { size: u("uSize"), top: u("uTop"), time: u("uTime"), pulse: u("uPulse"), zoom: u("uZoom"), head: u("uHead"), mode: u("uMode"), finger: u("uFinger") };
  const pathBuf = gl.createBuffer(), strandBuf = gl.createBuffer();
  let seed = 7; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  gl.bindBuffer(gl.ARRAY_BUFFER, strandBuf);
  gl.bufferData(gl.ARRAY_BUFFER, Float32Array.from({ length: 64 * 4 }, rnd), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(2, 1);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);

  let path: ReturnType<typeof curve> | undefined, W = 1, H = 1, spare = 0, zoom = 1, strands = 40, drawnAt = -1e9, last = 0, clock = still ? 12 : 0, frame = 0, lost = false;
  let painted = "";
  const finger = { x: 0, y: 0, on: 0, want: 0 };
  /** How far along the ribbon the light should be now: near the bottom of the screen, and all the way at the page's end. */
  let head = -.4;
  const reach = () => {
    if (!path) return -1;
    const left = document.documentElement.scrollHeight - innerHeight - scrollY;
    const done = 1 - Math.min(1, Math.max(0, left) / (innerHeight * .4));
    const y = scrollY + innerHeight * (.85 + .15 * done), i = path.depth.findIndex((d) => d > y);
    return i < 0 ? path.length + 1 : path.along[i];
  };
  const layout = () => {
    const r = route(); zoom = r.zoom; path = curve(r.points, zoom);
    W = document.documentElement.clientWidth; spare = Math.round(innerHeight * .3); H = innerHeight + spare * 2;
    strands = W < 1000 ? 40 : 64;
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = W * dpr; canvas.height = H * dpr; canvas.style.width = `${W}px`; canvas.style.height = `${H}px`;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.bindBuffer(gl.ARRAY_BUFFER, pathBuf); gl.bufferData(gl.ARRAY_BUFFER, path.data, gl.STATIC_DRAW);
    if (still) head = reach();
    // pages change size a few times while they load: paint again only when something really moved
    const now = JSON.stringify([W, document.body.offsetHeight, r]);
    if (now !== painted) halo(glow, path.dots, W, document.body.offsetHeight, r.pools);
    painted = now;
    draw();
  };
  const draw = () => {
    if (lost || !path) return;
    const top = Math.round(scrollY) - spare;
    let a = path.ys.length, b = -1;
    path.ys.forEach((y, i) => { if (y > top - 240 && y < top + H + 240) { a = Math.min(a, i); b = Math.max(b, i); } });
    canvas.style.transform = `translateY(${top}px)`; drawnAt = scrollY;
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    if (b <= a) return;
    gl.uniform2f(U.size, W, H); gl.uniform1f(U.top, top); gl.uniform1f(U.time, clock); gl.uniform1f(U.zoom, zoom); gl.uniform1f(U.head, head);
    gl.uniform1f(U.pulse, still ? -9 : ((clock * 1.15) % (path.length + 2)) - 1);
    gl.uniform3f(U.finger, finger.x, finger.y, finger.on);
    gl.bindBuffer(gl.ARRAY_BUFFER, pathBuf);
    for (const k of [0, 1]) { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, 4, gl.FLOAT, false, 32, a * 64 + k * 16); }
    for (const mode of [1, 2]) { gl.uniform1i(U.mode, mode); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (b - a + 1) * 2, strands); }
  };
  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    // 30 frames a second is enough for slow light; a fast scroll gets its frame at once
    if (now - last < 30 && Math.abs(scrollY - drawnAt) < spare * .4) return;
    const dt = Math.min(.06, (now - last) / 1000); last = now; clock += dt;
    finger.on += (finger.want - finger.on) * Math.min(1, dt * 5);
    // the light runs after the visitor: quick when it is far behind, soft when it arrives
    head += (reach() - head) * (1 - Math.exp(-dt * 3.6));
    draw();
  };
  const wake = () => { cancelAnimationFrame(frame); if (!document.hidden && !still) { last = performance.now(); frame = requestAnimationFrame(tick); } };
  const stop = new AbortController(), on = { passive: true, signal: stop.signal };
  canvas.addEventListener("webglcontextlost", () => { lost = true; }, on);
  if (still) addEventListener("scroll", () => requestAnimationFrame(() => { head = reach(); draw(); }), on);
  else {
    addEventListener("pointermove", (e) => { finger.x = e.pageX; finger.y = e.pageY; finger.want = 1; }, on);
    for (const t of ["pointerup", "pointercancel"] as const) addEventListener(t, (e) => { if (e.pointerType !== "mouse") finger.want = 0; }, on);
    document.documentElement.addEventListener("pointerleave", () => { finger.want = 0; }, on);
    document.addEventListener("visibilitychange", wake, on);
  }
  layout(); wake();
  // Only a new size of the page moves the ribbon, and pages change size often while pictures load.
  let soon = 0;
  const sizes = new ResizeObserver(() => { clearTimeout(soon); soon = window.setTimeout(layout, 120); });
  sizes.observe(document.body);
  return () => { stop.abort(); sizes.disconnect(); clearTimeout(soon); cancelAnimationFrame(frame); lost = true; };
}
