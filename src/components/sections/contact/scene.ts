import * as THREE from "three";
import { rest } from "@/components/hero/rest";
import { sharpness } from "@/components/hero/sharp";
import { createKit } from "@/components/services/stage/kit";

const FAR = 30;
/** The picture is this many units wide and high. The numbers match .talk-scene in globals.css. */
const [WIDE, HIGH] = [8.8, 7.6];

/** 2 makes a bubble an egg, more makes it squarer. */
const SQUARE = 2.9;

/** A soft round speech bubble: `a`, `b` and `d` are half its width, height and thickness. */
function pillow(a: number, b: number, d: number) {
  const g = new THREE.SphereGeometry(1, 128, 80);
  // where the ball is sewn together goes to the back
  g.rotateY(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    const r = 1 / Math.sqrt((Math.abs(x) ** SQUARE + Math.abs(y) ** SQUARE) ** (2 / SQUARE) + z * z);
    p.setXYZ(i, x * r * a, y * r * b, z * r * d);
  }
  g.computeVertexNormals();
  return g;
}

/** The tail of a bubble, bent to one side: `side` 1 is right. */
function tail(side: 1 | -1) {
  const g = new THREE.ConeGeometry(0.62, 1.7, 48, 24).rotateX(Math.PI);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const down = 0.5 - p.getY(i) / 1.7;
    p.setX(i, p.getX(i) + side * down * down * 0.75);
    p.setZ(i, p.getZ(i) * 0.62);
  }
  g.computeVertexNormals();
  return g;
}

export type Talk = {
  /** Which of the five answers are given. */
  done: boolean[];
  /** When the visitor last typed, in milliseconds. */
  typed: number;
};
type Options = { canvas: HTMLCanvasElement; still: boolean; talk: () => Talk; onReady: () => void };

/**
 * Two speech bubbles. The blue one is the visitor's: it has a light for every answer, and the lights hop while they
 * type. The chrome one is ours: its star lights up when the visitor has told us everything.
 */
export async function createTalk({ canvas, still, talk, onReady }: Options): Promise<() => void> {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.setClearColor(0, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(20, 1, 1, 90);
  camera.position.z = FAR;
  const kit = await createKit(renderer);
  await rest();

  const all = new THREE.Group();
  scene.add(all);
  kit.glow(all, "#1f7dff", [0, 0, -2.5], [12, 11], 0.5);

  const yours = new THREE.Group();
  const ours = new THREE.Group();
  all.add(ours, yours);
  const blue = kit.gloss("#0f47e0");
  kit.put(yours, pillow(2.75, 1.62, 0.95), blue);
  kit.put(yours, tail(1), blue, 1.35, -1.75, 0);
  const steel = kit.metal("#c2d0e8", 0.05);
  kit.put(ours, pillow(1.9, 1.24, 0.8), steel);
  kit.put(ours, tail(-1), steel, -0.85, -1.35, -0.05).scale.setScalar(0.78);

  const ball = new THREE.SphereGeometry(0.235, 40, 28);
  const dots = Array.from({ length: 5 }, (_, i) => {
    const x = (2 - i) * 0.84;
    const off = kit.put(yours, ball, kit.gloss("#082a94"), x, 0, 0.93);
    const on = kit.put(yours, ball, kit.lit(null, 1.25), x, 0, 0.94);
    const halo = kit.glow(yours, "#9fdcff", [x, 0, 1.25], [1.5, 1.5], 0);
    return { off, on, halo, k: 0 };
  });

  const star = new THREE.Group();
  star.position.z = 0.86;
  ours.add(star);
  const enamel = kit.gloss("#0b3fd0");
  enamel.emissive = new THREE.Color("#8fd6ff");
  kit.put(star, kit.mark.star.clone().center(), enamel).scale.setScalar(1.15);
  const shine = kit.glow(ours, "#9fdcff", [0, 0, 1.5], [5, 5], 0);

  const drops = ([[-3.6, -0.4, 0.17], [-2.9, -1.7, 0.27], [3.5, 1.9, 0.24], [2.5, 2.8, 0.13], [0.9, 3.1, 0.1], [-3.3, 3.2, 0.11]] as const).map(([x, y, r]) => kit.put(all, new THREE.SphereGeometry(r, 32, 24), kit.chrome, x, y, 0.3));

  const sharp = sharpness(() => layout(), 2);
  let size = [0, 0];
  const layout = () => {
    const [w, h] = (size = [canvas.clientWidth, canvas.clientHeight]);
    if (!w || !h) return;
    renderer.setPixelRatio(sharp.ratio(w, h));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.max(HIGH, (WIDE * h) / w) / 2 / FAR));
    camera.updateProjectionMatrix();
  };

  let clock = still ? 2 : 0;
  let full = 0;
  let typing = 0;
  const pointer = { x: 0, y: 0, wx: 0, wy: 0 };
  const frame = (dt: number) => {
    if (!size[0] || !size[1]) return;
    clock += dt;
    const near = (speed: number) => (still ? 1 : 1 - Math.exp(-dt * speed));
    const { done, typed } = talk();
    typing += ((!still && performance.now() - typed < 700 ? 1 : 0) - typing) * near(9);
    full += ((done.every(Boolean) ? 1 : 0) - full) * near(4);
    pointer.x += (pointer.wx - pointer.x) * near(3);
    pointer.y += (pointer.wy - pointer.y) * near(3);
    all.rotation.set(pointer.y * 0.08, pointer.x * 0.16, 0);

    dots.forEach((dot, i) => {
      dot.k += ((done[i] ? 1 : 0) - dot.k) * near(7);
      const y = Math.max(0, Math.sin(clock * 9 - i * 0.75)) * 0.2 * typing;
      dot.on.scale.setScalar(Math.max(0.001, dot.k * (1 + Math.sin(dot.k * Math.PI) * 0.5)));
      for (const m of [dot.off, dot.on, dot.halo]) m.position.y = y;
      dot.halo.material.opacity = dot.k * 0.75;
    });
    yours.position.set(0.75, -0.85 + Math.sin(clock * 0.8) * 0.07, 0.5);
    yours.rotation.set(0.02, -0.22 + Math.sin(clock * 0.45) * 0.05, 0.03);
    ours.position.set(-1.75, 2.0 + Math.sin(clock * 0.8 + 1.6) * 0.08, -0.7 + full * 0.8);
    ours.rotation.set(0.04, 0.3 - full * 0.2 + Math.sin(clock * 0.5 + 1) * 0.05, -0.05);
    ours.scale.setScalar(1 + full * 0.09);
    star.rotation.z = (1 - full) * -0.5;
    enamel.emissiveIntensity = full * 1.5;
    shine.material.opacity = full * (0.8 + Math.sin(clock * 2) * 0.12);
    drops.forEach((d, i) => (d.position.y += Math.sin(clock * 0.7 + i * 1.9) * 0.0012));
    renderer.render(scene, camera);
  };

  let [raf, last] = [0, 0];
  let shown = false;
  const tick = (t: number) => {
    raf = requestAnimationFrame(tick);
    const ms = t - last;
    last = t;
    sharp.frame(ms);
    frame(Math.min(0.05, ms / 1000));
  };
  const wake = () => {
    cancelAnimationFrame(raf);
    if (still || !shown || document.hidden) return;
    last = performance.now();
    sharp.wake();
    raf = requestAnimationFrame(tick);
  };
  const watch = new IntersectionObserver(([e]) => {
    shown = e.isIntersecting;
    wake();
  });
  const sizes = new ResizeObserver(() => {
    layout();
    frame(0);
  });
  const stop = new AbortController();
  const on = { passive: true, signal: stop.signal };
  window.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType !== "mouse") return;
      pointer.wx = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.wy = (e.clientY / window.innerHeight) * 2 - 1;
    },
    on,
  );
  document.addEventListener("visibilitychange", wake, on);
  // nothing moves by itself, but a new answer still lights its dot
  if (still) document.addEventListener("input", () => requestAnimationFrame(() => frame(0)), on);

  layout();
  await renderer.compileAsync(scene, camera);
  frame(0);
  watch.observe(canvas);
  sizes.observe(canvas);
  onReady();
  return () => {
    cancelAnimationFrame(raf);
    watch.disconnect();
    sizes.disconnect();
    stop.abort();
    scene.traverse((o) => {
      if (!(o instanceof THREE.Mesh || o instanceof THREE.Sprite)) return;
      o.geometry.dispose();
      for (const m of [o.material].flat() as THREE.Material[]) m.dispose();
    });
    kit.envMap.dispose();
    renderer.dispose();
  };
}
