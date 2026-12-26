import * as THREE from "three";
import { LIGHT } from "@/components/hero/core/electric";
import { sharpness } from "@/components/hero/sharp";
import { NOT_REFLECTED, createKit } from "./kit";
import { models, type ModelId, type Move } from "./models";

/** The camera stands this far from the stage and looks a little down on it. */
const FAR = 26;
const DOWN = 0.13;
/** The moment a still picture shows. */
const REST = 6;
/** Far to the side: where a service waits until it is picked. */
const AWAY = 99;

export type Show = {
  /** Bring a service on. `way` is the side it comes from: 1 right, -1 left. */
  pick: (id: ModelId, way: number) => void;
  destroy: () => void;
};
type Options = {
  canvas: HTMLCanvasElement;
  first: ModelId;
  /** Nothing moves: each service is drawn once. */
  still: boolean;
  /** The visitor pushed the scene aside: 1 to the right, -1 to the left. */
  onSwipe?: (way: number) => void;
  /** Only the first service will ever be on the stage: the others are not made. */
  alone?: boolean;
  /** Where the service stands on a wide stage: how big one unit is, how far down the floor is and how far in it stands. */
  wideAt?: (w: number, h: number) => { unit: number; floor: number; x: number };
  onReady: () => void;
};
type Actor = { group: THREE.Group; move: Move; x: number; v: number; want: number; t: number };

/** The services stage: one service at a time on a dark mirror floor. The next one slides in and pushes it out. */
export async function createShow({ canvas, first, still, onSwipe, alone, wideAt, onReady }: Options): Promise<Show> {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.setClearColor(0, 0);
  renderer.autoClear = false;
  const kit = await createKit(renderer);
  const scene = new THREE.Scene();
  const world = new THREE.Group();
  const ground = new THREE.Group();
  scene.add(world, ground);
  const camera = new THREE.PerspectiveCamera(20, 1, 1, 90);

  /* the floor: a dark, nearly solid sheet over the upside-down scene, with light lying on it */
  const sheet = new THREE.Mesh(
    new THREE.PlaneGeometry(60, 26),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader: "varying vec2 v; void main() { v = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
      fragmentShader: "varying vec2 v; void main() { float d = length(v * vec2(.13, .2)); gl_FragColor = vec4(.0275, .0353, .0588, (.8 + .2 * smoothstep(.2, .9, d)) * smoothstep(7.5, 3.6, v.y)); }",
    }),
  );
  sheet.rotation.x = -Math.PI / 2;
  sheet.position.z = 3;
  sheet.renderOrder = 5;
  const pool = (color: string, z: number, w: number, h: number, opacity: number) => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ ...LIGHT, map: kit.dot, color, opacity }));
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(0, 0.004, z);
    mesh.renderOrder = 6;
    ground.add(mesh);
    return mesh.material;
  };
  ground.add(sheet);
  const blue = pool("#1f7dff", 0.4, 11, 7, 0.5);
  const ice = pool("#9fdcff", 0.6, 5, 2.6, 0.22);
  const behind = kit.glow(ground, "#1456c8", [0, 2, -3.5], [12, 8], 0.32).material;

  let current: ModelId = first;

  /* the services: each one is built the first time it is needed, or when there is a quiet moment */
  const actors = new Map<ModelId, Promise<Actor>>();
  const ready = new Map<ModelId, Actor>();
  let gone = false;
  const cast = (id: ModelId) => {
    let one = actors.get(id);
    if (!one) {
      one = (async () => {
        const group = new THREE.Group();
        const move = await models[id](kit, group);
        move(still ? REST : 0);
        // ready before it is asked for: its shaders are made here, not in the middle of its entrance
        const alone = new THREE.Scene();
        alone.add(group);
        await renderer.compileAsync(alone, camera);
        alone.remove(group);
        const x = id === current ? 0 : AWAY;
        const actor: Actor = { group, move, x, v: 0, want: x, t: 0 };
        ready.set(id, actor);
        return actor;
      })();
      actors.set(id, one);
    }
    return one;
  };

  /* where it is on the page. The numbers match .svc-stage in globals.css. */
  const gl = renderer.getContext();
  const sharp = sharpness(() => layout());
  const place = { w: 1, h: 1, unit: 1, edge: 12 };
  const layout = () => {
    const [w, h] = [canvas.clientWidth, canvas.clientHeight];
    if (!w || !h) return;
    const wide = getComputedStyle(canvas).getPropertyValue("--wide").trim() === "1";
    const { unit, floor, x } = !wide
      ? { unit: Math.min(w / 7.3, h / 7.17), floor: h * 0.76, x: w / 2 }
      : (wideAt?.(w, h) ?? { unit: Math.min((w * 0.42) / 7.4, h * 0.11), floor: h * 0.835, x: w / 2 });
    Object.assign(place, { w, h, unit, edge: w / unit / 2 + 4.8 });
    camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(h / unit / 2 / FAR));
    camera.aspect = w / h;
    camera.setViewOffset(w, h, w / 2 - x, h / 2 - floor, w, h);
    renderer.setPixelRatio(sharp.ratio(w, h));
    renderer.setSize(w, h, false);
  };

  let surge = 0;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const drag = { id: -1, from: 0, by: 0, speed: 0, at: 0 };

  /** On the stage or off it. What is off it costs nothing. */
  const stand = (a: Actor, here: boolean) => {
    if (here && !a.group.parent) world.add(a.group);
    else if (!here && a.group.parent) world.remove(a.group);
  };

  const frame = (dt: number) => {
    pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 3);
    pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 3);
    surge = Math.max(0, surge - dt * 1.3);
    blue.opacity = 0.5 + surge * 0.45;
    ice.opacity = 0.22 + surge * 0.4;
    behind.opacity = 0.32 + surge * 0.3;
    for (const [id, a] of ready) {
      if (still) {
        a.x = a.want;
        stand(a, id === current);
      } else {
        const held = id === current && drag.id >= 0;
        if (held) a.x = drag.by / place.unit;
        else {
          // a spring, in small steps so a slow frame cannot throw it
          for (let k = 0; k < 4; k++) {
            a.v += ((a.want - a.x) * 58 - a.v * 12.5) * (dt / 4);
            a.x += a.v * (dt / 4);
          }
        }
        stand(a, id === current || Math.abs(a.x) < place.edge);
        if (a.group.parent) a.move((a.t += dt));
      }
      a.group.position.x = a.x;
      a.group.rotation.y = a.x * 0.06 + pointer.x * 0.09;
    }
    const pitch = DOWN + pointer.y * 0.02;
    camera.position.set(0, FAR * Math.sin(pitch), FAR * Math.cos(pitch));
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    // the reflection gets the far half of the depth and the rest the near one: clearing it in between is slow
    gl.depthRange(0, 1);
    renderer.clear();
    gl.depthRange(0.5, 1);
    // first the reflection: the same scene upside down, then the floor and the scene itself over it
    ground.visible = false;
    camera.layers.set(0);
    world.scale.y = -1;
    renderer.render(scene, camera);
    gl.depthRange(0, 0.5);
    ground.visible = true;
    camera.layers.enable(NOT_REFLECTED);
    world.scale.y = 1;
    renderer.render(scene, camera);
  };

  /* the visitor */
  const stop = new AbortController();
  const on = { passive: true, signal: stop.signal };
  window.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType === "mouse") {
        pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
        pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
      }
      if (e.pointerId !== drag.id) return;
      const by = e.clientX - drag.from;
      const ms = Math.max(1, e.timeStamp - drag.at);
      drag.speed = drag.speed * 0.5 + ((by - drag.by) / ms) * 0.5;
      drag.by = by;
      drag.at = e.timeStamp;
    },
    on,
  );
  canvas.addEventListener(
    "pointerdown",
    (e) => {
      if (drag.id >= 0 || e.button) return;
      const x = (ready.get(current)?.x ?? 0) * place.unit;
      Object.assign(drag, { id: e.pointerId, from: e.clientX - x, by: x, speed: 0, at: e.timeStamp });
      if (!still) canvas.dataset.held = "";
    },
    on,
  );
  const release = (e: PointerEvent) => {
    if (e.pointerId !== drag.id) return;
    drag.id = -1;
    delete canvas.dataset.held;
    const a = ready.get(current);
    if (a) a.v = (drag.speed * 1000) / place.unit;
    // far enough, or fast enough
    const go = drag.by + drag.speed * 160;
    if (e.type === "pointerup" && Math.abs(go) > Math.min(90, place.w * 0.16)) onSwipe?.(Math.sign(go));
  };
  window.addEventListener("pointerup", release, on);
  window.addEventListener("pointercancel", release, on);

  /* one frame after another, only while it is on screen */
  let raf = 0;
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
    if (shown) callOthers();
    wake();
  });
  const sizes = new ResizeObserver(() => {
    layout();
    frame(0);
  });

  const destroy = () => {
    gone = true;
    cancelAnimationFrame(raf);
    stop.abort();
    watch.disconnect();
    sizes.disconnect();
    for (const a of ready.values()) world.add(a.group);
    scene.traverse((o) => {
      if (!(o instanceof THREE.Mesh || o instanceof THREE.Sprite)) return;
      o.geometry.dispose();
      for (const m of [o.material].flat() as (THREE.Material & { map?: THREE.Texture | null })[]) {
        m.map?.dispose();
        m.dispose();
      }
    });
    kit.envMap.dispose();
    renderer.dispose();
  };

  try {
    await cast(first);
  } catch (error) {
    destroy();
    throw error;
  }
  layout();
  watch.observe(canvas);
  sizes.observe(canvas);
  document.addEventListener("visibilitychange", wake, on);
  frame(0);
  onReady();

  // the others get ready one by one once the stage is seen, with a pause after each so the page never stops for them
  let called = false;
  const callOthers = async () => {
    if (called || alone) return;
    called = true;
    for (const id of Object.keys(models) as ModelId[]) {
      if (gone) return;
      await new Promise((r) => setTimeout(r, 220));
      await cast(id).catch(() => actors.delete(id));
    }
  };

  return {
    async pick(id, way) {
      if (id === current) return;
      const before = ready.get(current);
      current = id;
      const next = await cast(id).catch(() => null);
      if (gone) return;
      if (before) before.want = -way * (place.edge + 1);
      if (!next || current !== id) return;
      if (!next.group.parent) Object.assign(next, { x: way * place.edge, v: 0, t: 0 });
      for (const a of ready.values()) if (a !== next && a.want === 0) a.want = -way * (place.edge + 1);
      next.want = 0;
      surge = 1;
      if (still) {
        next.move(REST);
        frame(0);
      }
    },
    destroy,
  };
}
