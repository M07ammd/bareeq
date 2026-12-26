import * as THREE from "three";
import { rest } from "@/components/hero/rest";
import { sharpness } from "@/components/hero/sharp";
import { box, createKit, curve, painted } from "@/components/services/stage/kit";
import { halfStars } from "./star";

const FAR = 30;
const HIGH = 7.6;
const WIDE = 6.4;
/** How far each half moves away when the star is open. */
const APART = 1.02;
const { lerp, smoothstep } = THREE.MathUtils;

/** The lines of a circuit board, painted flat: they glow on the half that counts. */
const circuit = () =>
  painted(1024, 1536, (c) => {
    let seed = 11;
    const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
    c.fillStyle = "#000";
    c.fillRect(0, 0, 1024, 1536);
    c.lineCap = "round";
    c.lineJoin = "round";
    const G = 32;
    const taken = new Set<string>();
    for (let n = 0; n < 190; n++) {
      let [x, y] = [Math.floor(rnd() * 32), Math.floor(rnd() * 48)];
      if (taken.has(`${x},${y}`)) continue;
      const way = [[x, y]];
      let turn = Math.floor(rnd() * 4) * 2;
      for (let step = 0; step < 5 + rnd() * 9; step++) {
        if (rnd() < 0.3) turn = (turn + (rnd() < 0.5 ? 1 : 7)) % 8;
        const nx = x + Math.round(Math.cos((turn * Math.PI) / 4));
        const ny = y + Math.round(Math.sin((turn * Math.PI) / 4));
        if (taken.has(`${nx},${ny}`)) break;
        [x, y] = [nx, ny];
        way.push([x, y]);
      }
      if (way.length < 3) continue;
      for (const p of way) taken.add(p.join());
      const strong = 0.35 + rnd() * 0.65;
      c.strokeStyle = c.fillStyle = `rgba(255,255,255,${strong})`;
      c.lineWidth = 5;
      c.beginPath();
      way.forEach(([px, py], i) => (i ? c.lineTo(px * G + 16, py * G + 16) : c.moveTo(px * G + 16, py * G + 16)));
      c.stroke();
      for (const [px, py] of [way[0], way[way.length - 1]]) {
        c.beginPath();
        c.arc(px * G + 16, py * G + 16, 10, 0, 7);
        c.fill();
      }
    }
  });

type Options = { canvas: HTMLCanvasElement; still: boolean; /** 1: the halves are apart, 0: one star. */ open: () => number; /** Where the star stands, in pixels of the canvas, and its height. */ spot: () => { x: number; y: number; high: number }; onReady: () => void };

/** The star of the page about us: one half counts, one half dreams, and light runs between them until they meet. */
export async function createHalves({ canvas, still, open, spot, onReady }: Options): Promise<() => void> {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.setClearColor(0, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(20, 1, 1, 90);
  camera.position.z = FAR;
  const kit = await createKit(renderer);
  const star = halfStars(WIDE / 2, HIGH / 2, 1.3);
  await rest();

  const all = new THREE.Group();
  scene.add(all);
  const counts = new THREE.Group();
  const dreams = new THREE.Group();
  all.add(counts, dreams);

  // the half that counts: blue enamel with a lit circuit in it
  const board = kit.gloss("#0a2f9e");
  board.envMapIntensity = 0.7;
  board.emissiveMap = circuit();
  board.emissive = new THREE.Color("#58bdff");
  board.emissiveIntensity = 1.5;
  kit.put(counts, star.right, board);
  // the half that dreams: liquid chrome with a film of colour on it
  const liquid = new THREE.MeshPhysicalMaterial({ color: "#c2d0e8", roughness: 0.04, metalness: 1, envMap: kit.envMap, envMapIntensity: 0.95, iridescence: 0.18, iridescenceIOR: 1.6, iridescenceThicknessRange: [220, 420] });
  kit.put(dreams, star.left, liquid);
  const hot = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, toneMapped: false });
  for (const half of [counts, dreams]) kit.put(half, star.cut, hot);

  // light between the two faces
  const strands = new THREE.Group();
  all.add(strands);
  let seed = 5;
  const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < 26; i++) {
    const y = (rnd() - 0.5) * 5.6;
    const z = (rnd() - 0.5) * 0.8 * (1 - Math.abs(y) / 3.4);
    const end = y * 0.82 + (rnd() - 0.5) * 1.3;
    const path = curve([[-1, y, z], [-0.45, y + (rnd() - 0.5) * 0.7, z], [0.4, end + (rnd() - 0.5) * 0.7, z], [1, end, z]]);
    kit.put(strands, new THREE.TubeGeometry(path, 40, 0.008 + rnd() * 0.013, 6), kit.light(i % 3 ? "#bfe6ff" : "#4aa8ff", 0.5 + rnd() * 0.5));
  }
  kit.glow(all, "#1f7dff", [0, 0, -2], [13, 13], 0.55);
  const joined = kit.glow(all, "#6cc4ff", [0, 0, -1.6], [15, 15], 0);
  const core = kit.glow(all, "#9fdcff", [0, 0, 0.6], [3.4, 6.4], 0.5);

  // what comes off each half: square pieces on one side, drops on the other
  const bits: { mesh: THREE.Mesh; home: THREE.Vector3; out: THREE.Vector3; spin: number }[] = [];
  const enamel = kit.gloss("#1450e0");
  const cube = box(1, 1, 1, 0.14);
  const drop = new THREE.SphereGeometry(0.5, 32, 24);
  for (let i = 0; i < 40; i++) {
    const side = i % 2 ? 1 : -1;
    const h = (rnd() - 0.5) * 6.6;
    // the higher or lower, the slimmer the star is there, and the pieces keep near its edge
    const edge = (WIDE / 2) * (1 - Math.abs(h) / (HIGH / 2)) ** 2.2;
    const far = rnd() ** 1.6 * 1.5;
    const mesh = kit.put(side > 0 ? counts : dreams, side > 0 ? cube : drop, side > 0 && i % 3 ? enamel : kit.chrome);
    mesh.scale.setScalar((0.34 - far * 0.12) * (0.35 + rnd() * 0.65));
    mesh.rotation.set(rnd() * 3, rnd() * 3, 0);
    bits.push({ mesh, home: new THREE.Vector3(0, h * 0.6, 0), out: new THREE.Vector3(side * (edge + 0.3 + far), h, (rnd() - 0.4) * 1.4), spin: rnd() * 6 });
  }

  const sharp = sharpness(() => layout(), 2);
  let size = [0, 0];
  const layout = () => {
    const [w, h] = (size = [canvas.clientWidth, canvas.clientHeight]);
    if (!w || !h) return;
    renderer.setPixelRatio(sharp.ratio(w, h));
    renderer.setSize(w, h, false);
  };
  let clock = still ? 3 : 0;
  let now = open();
  let { x, y, high } = spot();
  const frame = (dt: number) => {
    const [w, h] = size;
    if (!w || !h) return;
    clock += dt;
    now += (open() - now) * (still ? 1 : 1 - Math.exp(-dt * 6));
    // the place of the star changes when the halves meet, and it glides there
    const to = spot();
    const by = dt && !still ? 1 - Math.exp(-dt * 5) : 1;
    x = to.x;
    y += (to.y - y) * by;
    high += (to.high - high) * by;
    const unit = high / HIGH;
    camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(h / unit / 2 / FAR));
    camera.aspect = w / h;
    camera.setViewOffset(w, h, w / 2 - x, h / 2 - y, w, h);
    const gap = APART * now;
    counts.position.set(gap, 0.3 * now, 0);
    dreams.position.set(-gap, -0.3 * now, 0);
    counts.rotation.y = 0.5 * now;
    dreams.rotation.y = -0.5 * now;
    all.rotation.set(Math.sin(clock * 0.5) * 0.03, Math.sin(clock * 0.4) * 0.12 * (1 - now * 0.6), -0.14);
    all.position.y = Math.sin(clock * 0.8) * 0.07;
    strands.scale.x = Math.max(0.01, gap);
    strands.children.forEach((s, i) => {
      ((s as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = smoothstep(now, 0.04, 0.4) * (0.45 + 0.4 * Math.sin(clock * (1.4 + (i % 5) * 0.4) + i * 2));
    });
    core.material.opacity = lerp(0.12, 0.62, smoothstep(now, 0, 0.6));
    joined.material.opacity = 1 * (1 - smoothstep(now, 0, 0.35));
    board.emissiveIntensity = 1.35 + 0.35 * Math.sin(clock * 1.7);
    for (const b of bits) {
      b.mesh.visible = now > 0.02;
      b.mesh.position.lerpVectors(b.home, b.out, now);
      b.mesh.position.y += Math.sin(clock * 0.9 + b.spin) * 0.08;
      b.mesh.rotation.y = b.spin + clock * 0.3;
    }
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
  layout();
  await renderer.compileAsync(scene, camera);
  frame(0);
  watch.observe(canvas);
  sizes.observe(canvas);
  document.addEventListener("visibilitychange", wake);
  onReady();
  return () => {
    cancelAnimationFrame(raf);
    watch.disconnect();
    sizes.disconnect();
    document.removeEventListener("visibilitychange", wake);
    scene.traverse((o) => {
      if (!(o instanceof THREE.Mesh || o instanceof THREE.Sprite)) return;
      o.geometry.dispose();
      for (const m of [o.material].flat() as THREE.Material[]) m.dispose();
    });
    board.emissiveMap?.dispose();
    kit.envMap.dispose();
    renderer.dispose();
  };
}
