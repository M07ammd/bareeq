import * as THREE from "three";
import { box, curve, slab, turned, type Kit } from "@/components/services/stage/kit";

/** What a model does. `t` is the seconds since the visitor saw it. */
export type Move = (t: number) => void;
type Build = (kit: Kit, g: THREE.Group) => Move;
export type SparkId = "arm" | "bulb" | "pen";
/** The moment a still picture shows: the arm holds its star, the bulb is on and the line is drawn. */
export const REST = 7;

const { smoothstep, clamp } = THREE.MathUtils;
const TURN = Math.PI * 2;
/** 0, then up to 1 between `a` and `b`, then back to 0 between `c` and `d`. */
const there = (t: number, a: number, b: number, c: number, d: number) => smoothstep(t, a, b) * (1 - smoothstep(t, c, d));

/** What repeats goes by itself: a robot arm lifts the brand's star, turns with it and puts it back. */
const arm: Build = (kit, g) => {
  const { put, chrome, dark, brushed } = kit;
  const body = new THREE.Group();
  g.add(body);
  const blue = kit.gloss("#0b3fc4");
  blue.envMapIntensity = 0.45;
  const steel = kit.metal("#8b98ad", 0.24);
  const ring = kit.light("#8fd6ff", 1);
  const ink = kit.gloss("#071738");
  const can = (r: number, h: number, m: THREE.Material, y: number) => put(body, new THREE.CylinderGeometry(r, r, h, 64), m, -1.7, y, 0);
  can(1.35, 0.3, dark, 0.15);
  can(1.37, 0.05, chrome, 0.32);
  can(0.95, 0.5, steel, 0.58);
  can(0.97, 0.04, ring, 0.85);
  put(body, box(0.9, 1.1, 0.9, 0.2), blue, -1.7, 1.2, 0);

  // shoulder, elbow and wrist: each one turns what comes after it
  const SHOULDER = { x: -1.7, y: 1.45 };
  const UPPER = 2.693;
  const FORE = 2.562;
  const shoulder = new THREE.Group();
  const elbow = new THREE.Group();
  const wrist = new THREE.Group();
  shoulder.position.set(SHOULDER.x, SHOULDER.y, 0);
  elbow.position.x = UPPER;
  wrist.position.x = FORE;
  body.add(shoulder);
  shoulder.add(elbow);
  elbow.add(wrist);
  const link = (to: THREE.Object3D, long: number, w: number, d: number, m: THREE.Material, z = 0) => put(to, slab(long + w, w, d, w / 2 - 0.05), m, long / 2, 0, z);
  link(shoulder, UPPER, 0.86, 0.34, blue, 0.5);
  link(shoulder, UPPER, 0.86, 0.34, blue, -0.5);
  link(elbow, FORE, 0.7, 0.5, steel);
  const joint = (to: THREE.Object3D, r: number, d: number) => {
    put(to, new THREE.CylinderGeometry(r, r, d, 64), chrome).rotation.x = Math.PI / 2;
    put(to, new THREE.CylinderGeometry(r * 0.8, r * 0.8, d + 0.06, 64), ink).rotation.x = Math.PI / 2;
    put(to, new THREE.TorusGeometry(r * 0.5, 0.035, 12, 64), ring, 0, 0, d / 2 + 0.05);
  };
  joint(shoulder, 0.52, 1.5);
  joint(elbow, 0.5, 1.5);
  joint(wrist, 0.42, 0.8);

  // the hand: two fingers round the star
  put(wrist, new THREE.CylinderGeometry(0.24, 0.24, 0.6, 48), brushed, 0, -0.55, 0);
  put(wrist, box(1.25, 0.3, 0.6, 0.1), blue, 0, -0.9, 0);
  for (const k of [-1, 1]) {
    put(wrist, box(0.2, 0.85, 0.42, 0.08), chrome, k * 0.52, -1.35, 0).rotation.z = k * 0.16;
    put(wrist, box(0.18, 0.6, 0.36, 0.07), chrome, k * 0.4, -1.9, 0).rotation.z = -k * 0.5;
  }
  const star = put(wrist, kit.mark.star, chrome, 0, -2.75, 0);
  star.scale.setScalar(2.1);
  const glow = kit.glow(wrist, "#4aa8ff", [0, -2.7, -0.8], [4.4, 4.4], 0.75);

  return (t) => {
    const now = t % 9;
    const up = there(now, 0.5, 1.9, 5.6, 6.8);
    const round = there(now, 1.7, 3.1, 4.4, 5.9);
    const x = 1.55 - round * 0.35;
    const y = 4.12 + up * 0.62;
    // two sides and the way between their ends give the angle of each joint
    const [dx, dy] = [x - SHOULDER.x, y - SHOULDER.y];
    const far = Math.hypot(dx, dy);
    const first = Math.atan2(dy, dx) + Math.acos(clamp((UPPER ** 2 + far ** 2 - FORE ** 2) / (2 * UPPER * far), -1, 1));
    const second = Math.atan2(dy - Math.sin(first) * UPPER, dx - Math.cos(first) * UPPER);
    shoulder.rotation.z = first;
    elbow.rotation.z = second - first;
    wrist.rotation.z = -second + Math.sin(now * 2.1) * 0.035 * up;
    body.rotation.y = -0.3 + round * 0.62;
    star.rotation.y = round * Math.PI;
    glow.material.opacity = 0.62 + up * 0.3;
  };
};

/** The idea: a bulb whose light is the brand's star. It comes on when it is seen. */
const bulb: Build = (kit, g) => {
  const { put, chrome, dark } = kit;
  const side: [number, number][] = [[0.62, 1.35], [0.68, 1.65], [1.02, 2.2], [1.5, 2.85], [1.62, 3.55], [1.32, 4.3], [0.72, 4.76], [0.001, 4.9]];
  const glass = turned(side);
  /** Glass is only seen where it is looked at from the side, so its edge is light and its middle is empty. */
  const rim = (which: THREE.Side, power: number) =>
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: which,
      blending: THREE.AdditiveBlending,
      uniforms: { p: { value: power } },
      vertexShader: "varying vec3 n; varying vec3 e; void main() { vec4 m = modelViewMatrix * vec4(position, 1.); n = normalize(normalMatrix * normal); e = normalize(-m.xyz); gl_Position = projectionMatrix * m; }",
      fragmentShader: `uniform float p; varying vec3 n; varying vec3 e; void main() {
        float f = 1. - abs(dot(normalize(n), normalize(e)));
        vec3 c = mix(vec3(.12, .42, 1.), vec3(.86, .95, 1.), pow(f, 3.));
        float a = (.05 + .95 * pow(f, 2.4)) * p;
        gl_FragColor = vec4(c * a, a); }`,
    });
  const back = rim(THREE.BackSide, 0.55);
  const front = rim(THREE.FrontSide, 1);
  const shine = new THREE.MeshPhysicalMaterial({ color: "#000000", metalness: 0, roughness: 0.03, envMap: kit.envMap, envMapIntensity: 0.22, clearcoat: 0.2, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  put(g, glass, back);
  put(g, glass, shine).renderOrder = 3;
  put(g, glass, front).renderOrder = 4;

  // the screw it stands on
  put(g, turned([[0.001, 0], [0.44, 0], [0.5, 0.06], [0.5, 0.2], [0.44, 0.26], [0.001, 0.26]]), dark);
  put(g, new THREE.CylinderGeometry(0.6, 0.6, 1.05, 64), chrome, 0, 0.76, 0);
  for (let i = 0; i < 4; i++) put(g, new THREE.TorusGeometry(0.62, 0.105, 20, 80), chrome, 0, 0.4 + i * 0.25, 0).rotation.x = Math.PI / 2 + 0.06;
  put(g, new THREE.TorusGeometry(0.66, 0.08, 20, 80), dark, 0, 1.36, 0).rotation.x = Math.PI / 2;

  const core = kit.light("#9fdcff", 0.95);
  const haze = kit.light("#1677ff", 0.22);
  for (const k of [-1, 1]) {
    const path = curve([[k * 0.22, 1.35, 0], [k * 0.26, 2.0, 0], [k * 0.5, 2.55, 0], [k * 0.2, 3.0, 0]]);
    put(g, new THREE.TubeGeometry(path, 60, 0.022, 8), core);
    put(g, new THREE.TubeGeometry(path, 60, 0.088, 8), haze);
  }
  const skin = chrome.clone();
  const star = put(g, kit.mark.star, skin, 0, 3.35, 0);
  star.scale.setScalar(1.95);
  const hot = kit.glow(g, "#dff3ff", [0, 3.35, -0.3], [2.6, 2.6], 0);
  const air = kit.glow(g, "#2d86ff", [0, 3.3, -1.2], [7, 7], 0);

  return (t) => {
    // the wires first, one soft try, then it stays on
    const wires = 0.12 + 0.88 * smoothstep(t, 0.3, 0.9);
    const on = Math.max(there(t, 0.7, 0.85, 0.9, 1.1) * 0.4, smoothstep(t, 1.25, 2.3)) * (1 + Math.sin((t / 4.5) * TURN) * 0.07);
    core.opacity = 0.95 * wires;
    haze.opacity = 0.22 * wires;
    skin.envMapIntensity = 0.28 + 0.72 * on;
    hot.material.opacity = 0.75 * on;
    air.material.opacity = 0.1 + 0.7 * on;
    back.uniforms.p.value = 0.3 + 0.25 * on;
    front.uniforms.p.value = 0.55 + 0.45 * on;
    star.rotation.y = -0.3 + Math.sin((t / 9) * TURN) * 0.35;
  };
};

/** The story: a chrome nib from which a line of light runs up to the star. */
const pen: Build = (kit, g) => {
  const { put, chrome, dark, brushed } = kit;
  // it turns round its tip, which stands on the floor
  const p = new THREE.Group();
  g.add(p);
  p.position.set(-0.35, 0.12, 0.5);
  p.scale.setScalar(0.98);

  // the nib is one bent sheet: wide in the middle, and closed towards its tip
  const half = new THREE.SplineCurve([[0.012, 0], [0.13, 0.42], [0.36, 0.9], [0.56, 1.35], [0.6, 1.75], [0.5, 2.2], [0.44, 2.65]].map(([x, y]) => new THREE.Vector2(x, y)));
  const nib = new THREE.PlaneGeometry(1, 1, 40, 80);
  const at = nib.attributes.position;
  const q = new THREE.Vector2();
  for (let i = 0; i < at.count; i++) {
    half.getPoint(at.getY(i) + 0.5, q);
    const u = at.getX(i) * 2;
    at.setXYZ(i, u * q.x, q.y, 0.44 - u * u * q.x * 0.55 - 0.44 * (1 - Math.min(1, q.y / 1.7)) ** 2);
  }
  nib.computeVertexNormals();
  const shell = kit.metal("#eef2f8", 0.09);
  shell.side = THREE.DoubleSide;
  const ink = kit.lit(null, 0.02);
  put(p, nib, shell);
  put(p, new THREE.CircleGeometry(0.11, 40), ink, 0, 1.62, 0.452);
  put(p, new THREE.TubeGeometry(curve([[0, 0.1, 0.05], [0, 0.5, 0.232], [0, 1.0, 0.374], [0, 1.6, 0.446]]), 40, 0.012, 8), ink);
  put(p, turned([[0.001, 0.7], [0.2, 1.0], [0.34, 1.6], [0.4, 2.5]]), dark, 0, 0, -0.02);
  put(p, turned([[0.42, 2.35], [0.5, 2.5], [0.56, 3.0], [0.6, 3.45]]), dark);
  put(p, new THREE.TorusGeometry(0.6, 0.09, 20, 80), chrome, 0, 3.5, 0).rotation.x = Math.PI / 2;
  put(p, turned([[0.62, 3.55], [0.7, 4.2], [0.7, 4.9], [0.6, 5.55]]), kit.gloss("#1a62f5"));
  put(p, new THREE.TorusGeometry(0.6, 0.07, 20, 80), chrome, 0, 5.56, 0).rotation.x = Math.PI / 2;
  put(p, turned([[0.58, 5.56], [0.5, 5.8], [0.2, 5.95], [0.001, 5.98]]), brushed);

  // the strands leave the tip together and meet again under the star
  const core = kit.light("#9fdcff", 0.95);
  const haze = kit.light("#1677ff", 0.22);
  const LONG = 120;
  const tubes: THREE.TubeGeometry[] = [];
  const lines = Array.from({ length: 7 }, (_, k) => {
    const o = (k - 3) * 0.11;
    const path = curve([[-0.35, 0.12, 0.5], [-1.3, 0.16 + o * 0.25, 0.9], [-2.6 - o * 0.5, 0.62 + o * 0.7, 0.7], [-3.1 - o, 1.55 + o * 0.2, 0.2], [-2.5 - o * 0.4, 2.3 + o * 0.8, -0.1], [-1.8 + o * 0.5, 2.85 + o * 0.5, -0.2], [-1.6, 3.8, -0.3]]);
    const r = k === 3 ? 0.032 : k % 2 ? 0.016 : 0.009;
    for (const [thick, skin] of [[r, core], [r * 4, haze]] as const) {
      const tube = new THREE.TubeGeometry(path, LONG, thick, 6);
      tubes.push(tube);
      put(g, tube, skin);
    }
    return path;
  });
  const star = put(g, kit.mark.star, chrome, -1.55, 3.95, -0.3);
  const lamp = kit.glow(g, "#bfe4ff", [-1.55, 3.95, -0.6], [2.6, 2.6], 0);
  const head = kit.glow(g, "#dff3ff", [0, 0, 0], [0.9, 0.9], 0);
  kit.glow(g, "#dff3ff", [-0.35, 0.16, 0.6], [1.5, 1.5], 1);
  const air = kit.glow(g, "#2d86ff", [-2.4, 1.8, -0.8], [5.5, 4.5], 0);

  return (t) => {
    const now = t % 10;
    const drawn = smoothstep(now, 0.5, 3);
    const stays = 1 - smoothstep(now, 8.6, 9.7);
    const rings = Math.round(drawn * LONG);
    for (const tube of tubes) tube.setDrawRange(0, rings * 6 * 6);
    core.opacity = 0.95 * stays;
    haze.opacity = 0.22 * stays;
    air.material.opacity = 0.6 * drawn * stays;
    lines[3].getPoint(drawn, head.position);
    head.material.opacity = there(now, 0.5, 0.8, 2.8, 3.1);
    // the star answers when the light arrives
    const hit = smoothstep(now, 2.75, 3.1) * stays;
    lamp.material.opacity = 0.8 * hit;
    star.scale.setScalar(1.13 + 0.12 * hit + 0.16 * there(now, 2.75, 3, 3.05, 3.8));
    star.rotation.y = 0.35 + Math.sin((now / 10) * TURN) * 0.3;
    const writing = there(now, 0.3, 0.8, 2.6, 3.3);
    p.rotation.set(0.12, -0.35 + Math.sin((now / 10) * TURN) * 0.05, -0.62 + Math.sin(now * 7) * 0.022 * writing);
  };
};

export const models: Record<SparkId, Build> = { arm, bulb, pen };
