import * as THREE from "three";
import { LIGHT } from "@/components/hero/core/electric";
import { rest } from "@/components/hero/rest";
import { sharpness } from "@/components/hero/sharp";
import { NOT_REFLECTED, createKit } from "@/components/services/stage/kit";
import { REST, models, type Move, type SparkId } from "./models";

const FAR = 26;
const DOWN = 0.13;
/** A spot is this many units wide, and its floor is this far down in it. The numbers match .spark-spot in globals.css. */
const WIDE = 7.4;
const FLOOR = 0.81;
/** Units drawn round each spot, so soft light is not cut at its edge. */
const ROUND = 1.5;

type Options = {
  canvas: HTMLCanvasElement;
  /** Where each model stands on the page. */
  spots: { id: SparkId; el: HTMLElement }[];
  /** Nothing moves: the models are drawn once. */
  still: boolean;
  onReady: () => void;
};
type Actor = { el: HTMLElement; group: THREE.Group; move: Move; t: number; seen: boolean };

/**
 * The three models of «خلّي شغلك يبرق»: one canvas behind the whole list, and each model is drawn where its spot is, side
 * by side or one under the other. A model starts when the visitor reaches it, and nothing is drawn off screen.
 */
export async function createSpark({ canvas, spots, still, onReady }: Options): Promise<() => void> {
  // this canvas is wide. Smoothing by the graphics card is the slow part of it, and the extra pixels (sharpness) smooth the edges too
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.setClearColor(0, 0);
  renderer.autoClear = false;
  let gone = false;
  const stop = new AbortController();
  const scene = new THREE.Scene();
  const world = new THREE.Group();
  const ground = new THREE.Group();
  scene.add(world, ground);
  const camera = new THREE.PerspectiveCamera(20, 1, 1, 90);
  const actors: Actor[] = [];
  let raf = 0;
  let clean = () => {};

  const destroy = () => {
    gone = true;
    cancelAnimationFrame(raf);
    stop.abort();
    clean();
    for (const a of actors) world.add(a.group);
    scene.traverse((o) => {
      if (!(o instanceof THREE.Mesh || o instanceof THREE.Sprite)) return;
      o.geometry.dispose();
      for (const m of [o.material].flat() as THREE.Material[]) m.dispose();
    });
    renderer.dispose();
  };

  try {
    const kit = await createKit(renderer);
    clean = () => {
      kit.envMap.dispose();
      kit.dot.dispose();
    };

    // the floor only dims what is reflected in it, and more of it further down, so the page behind stays as it is
    const sheet = new THREE.Mesh(
      new THREE.PlaneGeometry(60, 60),
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.CustomBlending,
        blendSrc: THREE.ZeroFactor,
        blendDst: THREE.SrcAlphaFactor,
        vertexShader: "varying float near; void main() { near = -position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
        fragmentShader: "varying float near; void main() { gl_FragColor = vec4(0., 0., 0., .3 * (1. - smoothstep(-.5, 9., near))); }",
      }),
    );
    sheet.rotation.x = -Math.PI / 2;
    sheet.renderOrder = -2;
    ground.add(sheet);
    const pool = (color: string, w: number, h: number, opacity: number) => {
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ ...LIGHT, map: kit.dot, color, opacity }));
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(0, 0.004, 0.5);
      mesh.renderOrder = -1;
      ground.add(mesh);
    };
    pool("#1f7dff", 7.6, 5, 0.5);
    pool("#9fdcff", 4, 2, 0.24);

    for (const { id, el } of spots) {
      const group = new THREE.Group();
      const move = models[id](kit, group);
      move(still ? REST : 0);
      world.add(group);
      actors.push({ el, group, move, t: 0, seen: false });
      await rest();
      if (gone) return destroy;
    }
    await renderer.compileAsync(scene, camera);
    if (gone) return destroy;
  } catch (error) {
    destroy();
    throw error;
  }

  const sharp = sharpness(() => layout(), 2);
  let size = [0, 0];
  const layout = () => {
    const [w, h] = (size = [canvas.clientWidth, canvas.clientHeight]);
    if (!w || !h) return;
    renderer.setPixelRatio(sharp.ratio(w, h));
    renderer.setSize(w, h, false);
  };

  const gl = renderer.getContext();
  /** Each drawing gets a slice of the depth to itself, nearer than the one before. Clearing the depth between them is slow. */
  const slice = (i: number) => {
    const n = actors.length * 2;
    gl.depthRange(1 - (i + 1) / n, 1 - i / n);
  };

  const pointer = { x: 0, want: 0 };
  const frame = (dt: number) => {
    const [w, h] = size;
    if (!w || !h) return;
    pointer.x += (pointer.want - pointer.x) * Math.min(1, dt * 3);
    gl.depthRange(0, 1);
    renderer.clear();
    camera.position.set(0, FAR * Math.sin(DOWN), FAR * Math.cos(DOWN));
    camera.lookAt(0, 0, 0);
    for (const [i, a] of actors.entries()) {
      if (!still) {
        if (a.seen) a.move((a.t += dt));
        a.group.rotation.y = pointer.x * 0.1;
      }
      const unit = a.el.offsetWidth / WIDE;
      const pad = ROUND * unit;
      const [vw, vh] = [a.el.offsetWidth + pad * 2, a.el.offsetHeight + pad * 2];
      const x = a.el.offsetLeft - canvas.offsetLeft - pad;
      const y = a.el.offsetTop - canvas.offsetTop - pad;
      const floor = pad + a.el.offsetHeight * FLOOR;
      renderer.setViewport(x, h - y - vh, vw, vh);
      camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(vh / unit / 2 / FAR));
      camera.aspect = vw / vh;
      camera.setViewOffset(vw, vh, 0, vh / 2 - floor, vw, vh);
      for (const other of actors) other.group.visible = other === a;
      // first the reflection: the model upside down, then the floor and the model itself over it
      slice(i * 2);
      ground.visible = false;
      camera.layers.set(0);
      world.scale.y = -1;
      renderer.render(scene, camera);
      slice(i * 2 + 1);
      ground.visible = true;
      camera.layers.enable(NOT_REFLECTED);
      world.scale.y = 1;
      renderer.render(scene, camera);
    }
  };

  let last = 0;
  let shown = false;
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    const ms = now - last;
    last = now;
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
  const watch = new IntersectionObserver(([entry]) => {
    shown = entry.isIntersecting;
    wake();
  });
  // each one begins when it is really in front of the visitor
  const meet = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) for (const a of actors) if (a.el === target && isIntersecting) a.seen = true;
    },
    { threshold: 0.55 },
  );
  const sizes = new ResizeObserver(() => {
    layout();
    frame(0);
  });
  const release = clean;
  clean = () => {
    release();
    for (const o of [watch, meet, sizes]) o.disconnect();
  };
  const on = { passive: true, signal: stop.signal };
  window.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType === "mouse") pointer.want = (e.clientX / window.innerWidth) * 2 - 1;
    },
    on,
  );
  document.addEventListener("visibilitychange", wake, on);

  layout();
  frame(0);
  watch.observe(canvas);
  sizes.observe(canvas);
  for (const a of actors) meet.observe(a.el);
  onReady();
  return destroy;
}
