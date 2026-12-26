import * as THREE from "three";
import { Bolts, LIGHT, cable } from "./electric";
import { readMark } from "../mark";
import { rest } from "../rest";
import { crisp, sharpness } from "../sharp";
import { stations, type Kit, type Move } from "./stations";

const FILES = "/hero/core/";
/** The camera stands this far away; its opening angle makes the board fit its place on the page. */
const FAR = 24;
/** How much of the scene must fit in that place. */
const WIDE = 11.9;
const HIGH = 8.7;
const clamp = THREE.MathUtils.clamp;
const ease = (t: number) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);

/** A lamp catching: a flash, a drop, another try, then it holds. */
const caught = (t: number) => {
  if (t <= 0) return 0;
  if (t >= 0.62) return 1;
  const at = [0, 0.9, 0.12, 0.75, 0.3, 1.15, 1];
  const x = (t / 0.62) * (at.length - 1);
  const i = Math.floor(x);
  return at[i] + (at[i + 1] - at[i]) * (x - i);
};

/** When each thing happens in the opening, in seconds. */
const OPENING = { star: 0.35, core: 0.95, board: 1.35, cables: 1.55, gap: 0.24, run: 0.6 };

/** The studio the chrome reflects: a dark room with long soft lamps, ice blue on one side and white on the other. */
function studio(renderer: THREE.WebGLRenderer) {
  const room = new THREE.Scene();
  const lamp = (color: string, power: number, w: number, h: number, x: number, y: number, z: number) => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
    mesh.position.set(x, y, z);
    mesh.lookAt(0, 0, 0);
    room.add(mesh);
  };
  room.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.MeshBasicMaterial({ color: "#0a101d", side: THREE.BackSide })));
  lamp("#ffffff", 9, 12, 4, 0, 10, 3);
  lamp("#dfeaff", 6, 3, 12, 11, 2, 4);
  lamp("#66c7ff", 7, 3.5, 12, -11, 1, 3);
  lamp("#1677ff", 5, 14, 2.5, 0, -8, 5);
  lamp("#8b7bff", 3.4, 3, 6, -7, -2, 9);
  lamp("#eaf2ff", 4, 5, 5, 8, 6, 8);
  lamp("#ffffff", 7, 10, 1.5, 1, 4.2, 11);
  lamp("#66c7ff", 4, 10, 2, 0, 4, -11);
  // a wide dim one behind the camera, so what faces the visitor is never black
  lamp("#7fa8e8", 0.55, 26, 12, 0, 9, 14);
  const maker = new THREE.PMREMGenerator(renderer);
  const map = maker.fromScene(room, 0.018).texture;
  maker.dispose();
  return map;
}

function softDot() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const c = canvas.getContext("2d")!;
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [at, a] of [[0, 1], [0.2, 0.62], [0.45, 0.22], [0.72, 0.05], [1, 0]]) g.addColorStop(at, `rgba(255,255,255,${a})`);
  c.fillStyle = g;
  c.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}

/** The board: a long hexagon with round corners. */
function hexagon(rx: number, rz: number, r: number) {
  const points = Array.from({ length: 6 }, (_, i) => new THREE.Vector2(Math.cos((i * Math.PI) / 3) * rx, Math.sin((i * Math.PI) / 3) * rz * 1.1547));
  const shape = new THREE.Shape();
  points.forEach((p, i) => {
    const [a, b] = [points[(i + 5) % 6], points[(i + 1) % 6]];
    const from = p.clone().lerp(a, r / p.distanceTo(a));
    const to = p.clone().lerp(b, r / p.distanceTo(b));
    if (i) shape.lineTo(from.x, from.y);
    else shape.moveTo(from.x, from.y);
    shape.quadraticCurveTo(p.x, p.y, to.x, to.y);
  });
  shape.closePath();
  return shape;
}

export type Core = { pick: (id: string | null) => void; destroy: () => void };

type Options = {
  canvas: HTMLCanvasElement;
  /** The place on the page that the board has to fill. */
  stage: HTMLElement;
  /** Everything on and nothing moving. */
  still: boolean;
  onPick: (id: string) => void;
  onReady: () => void;
};

/**
 * The opening scene: Bareeq as a machine. Lightning strikes the star, the star wakes the B, and the B sends light
 * down its cables to the six things Bareeq makes, which come on one after another.
 */
export async function createCore({ canvas, stage, still, onPick, onReady }: Options): Promise<Core> {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0, 0);

  const loader = new THREE.TextureLoader();
  const waiting: Promise<unknown>[] = [];
  const maps: THREE.Texture[] = [];
  const texture = (name: string) => {
    const done = loader.loadAsync(`${FILES}${name}.webp`).then((t) => {
      map.image = t.image;
      map.needsUpdate = true;
    });
    const map = new THREE.Texture();
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 16;
    waiting.push(done);
    maps.push(map);
    return map;
  };
  const films = loader.loadAsync(`${FILES}films-2.webp`);
  const [mark, filmSheet] = await Promise.all([readMark(), films]);
  filmSheet.colorSpace = THREE.SRGBColorSpace;
  filmSheet.anisotropy = 16;

  const scene = new THREE.Scene();
  const world = new THREE.Group();
  scene.add(world);
  const camera = new THREE.PerspectiveCamera(20, 1, 1, 80);
  // built in steps, with a rest after each heavy one
  await rest();
  const reflections = studio(renderer);
  await rest();
  const dot = softDot();
  const lamp = new THREE.PointLight("#66c7ff", 0, 14, 1.6);
  lamp.position.set(0, 2.4, -1.9);
  const moon = new THREE.DirectionalLight("#9fc4ff", 0.55);
  moon.position.set(-4, 7, -5);
  world.add(lamp, moon);

  const metal = (color: string, roughness: number, metalness = 1) => new THREE.MeshStandardMaterial({ color, roughness, metalness, envMap: reflections, envMapIntensity: 0.1 });
  const glow = (color: string, x: number, y: number, z: number, size: number, tall = size) => {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ ...LIGHT, map: dot, color, opacity: 0, depthTest: false }));
    sprite.position.set(x, y, z);
    sprite.scale.set(size, tall, 1);
    world.add(sprite);
    return sprite;
  };
  /** Light lying on the board. */
  const pool = (color: string, x: number, z: number, size: number) => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ ...LIGHT, map: dot, color, opacity: 0 }));
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, 0.012, z);
    world.add(mesh);
    return mesh;
  };

  /* the board */
  const slab = metal("#22304e", 0.42);
  const rim = metal("#c8cdd4", 0.16);
  const boardShape = hexagon(5.75, 3.85, 0.9);
  const board = new THREE.Mesh(new THREE.ExtrudeGeometry(boardShape, { depth: 0.3, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.07, bevelSegments: 4, curveSegments: 10 }), slab);
  board.rotation.x = Math.PI / 2;
  board.position.y = -0.07;
  const under = new THREE.Mesh(new THREE.ExtrudeGeometry(hexagon(5.86, 3.95, 0.92), { depth: 0.05, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3, curveSegments: 10 }), rim);
  under.rotation.x = Math.PI / 2;
  under.position.y = -0.2;
  world.add(board, under);
  // a line of light along its edge
  const line = hexagon(5.5, 3.65, 0.86);
  line.holes.push(new THREE.Path(hexagon(5.46, 3.615, 0.85).getPoints(10).reverse()));
  const edge = new THREE.Mesh(new THREE.ShapeGeometry(line, 10), new THREE.MeshBasicMaterial({ ...LIGHT, color: "#66c7ff", opacity: 0, side: THREE.DoubleSide }));
  edge.rotation.x = Math.PI / 2;
  edge.position.y = 0.012;
  world.add(edge);

  /* the B, floating over its socket */
  const size = 4.3 / (mark.b.boundingBox!.max.x - mark.b.boundingBox!.min.x);
  const chromeB = metal("#eef2f8", 0.07);
  const chromeStar = metal("#f4f6fa", 0.06);
  const b = new THREE.Mesh(mark.b, chromeB);
  b.scale.setScalar(size);
  const star = new THREE.Mesh(mark.star, chromeStar);
  star.scale.setScalar(size * 0.92);
  world.add(b, star);
  const socket = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 1.08, 0.16, 64), rim);
  socket.position.y = 0.05;
  const well = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.02, 64), metal("#05070c", 0.25));
  well.position.y = 0.135;
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.64, 0.7, 64), new THREE.MeshBasicMaterial({ ...LIGHT, color: "#9adcff", opacity: 0 }));
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.15;
  world.add(socket, well, ring);
  const coreGlow = glow("#1f6fff", 0, 1.9, -0.8, 7.5, 6);
  const underGlow = glow("#66c7ff", 0, 0.35, 0.2, 2.6, 0.9);
  const starGlow = glow("#8fd2ff", 0, 0, 0, 3.4);
  const corePool = pool("#1f7dff", 0, 0.3, 8);

  /* the stations */
  await rest();
  const starSmall = mark.star.clone();
  starSmall.computeBoundingBox();
  starSmall.scale(...(Array(3).fill(1 / (starSmall.boundingBox!.max.x - starSmall.boundingBox!.min.x)) as [number, number, number]));
  const station = ({ id, build, at: [x, z], way, pad, big }: (typeof stations)[number], i: number) => {
    const metals: THREE.MeshStandardMaterial[] = [];
    const lights: { material: THREE.MeshBasicMaterial; color: THREE.Color }[] = [];
    const kit: Kit = {
      star: starSmall,
      texture: (name) => (name === "films" ? filmSheet : texture(name)),
      metal: (...args) => {
        const m = metal(...args);
        metals.push(m);
        return m;
      },
      lit: (map, color = "#ffffff", power = 1) => {
        const material = new THREE.MeshBasicMaterial({ map, color: "#000000", toneMapped: false });
        if (map) crisp(material);
        lights.push({ material, color: new THREE.Color(color).multiplyScalar(power) });
        return material;
      },
    };
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    group.rotation.y = -x * 0.055;
    const thing = new THREE.Group();
    thing.scale.setScalar(big);
    group.add(thing);
    const move: Move = build(kit, thing);
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(pad, pad + 0.05, 0.06, 6).rotateY(Math.PI / 6).scale(1, 1, 0.8), kit.metal("#2a3b5e", 0.3));
    plate.position.y = 0.02;
    group.add(plate);
    // what the visitor can point at
    const reach = new THREE.Mesh(new THREE.BoxGeometry(pad * 2.1, 2.3, 1.2), new THREE.MeshBasicMaterial({ visible: false }));
    reach.position.y = 1.05;
    reach.userData.station = i;
    group.add(reach);
    world.add(group);
    const wire = cable(way, 0.21);
    wire.mesh.position.y = 0.022;
    world.add(wire.mesh);
    return { id, x, z, group, move, metals, lights, reach, wire, pool: pool("#2f8bff", x, z + 0.25, pad * 4.2), on: 0, want: 1, surge: 0, top: new THREE.Vector3(x, 1.5, z) };
  };
  const spots: ReturnType<typeof station>[] = [];
  for (const [i, one] of stations.entries()) {
    spots.push(station(one, i));
    await rest();
  }
  await Promise.all(waiting);
  for (const map of [filmSheet, ...maps]) {
    renderer.initTexture(map);
    await rest();
  }

  const bolts = new Bolts(world);
  const skin = mark.b.attributes.position;
  /** Somewhere on the B's surface. */
  const onB = () => b.localToWorld(new THREE.Vector3().fromBufferAttribute(skin, Math.floor(Math.random() * skin.count)));
  const onStar = () => star.position.clone();

  /* where it is on the page */
  const sharp = sharpness(() => layout());
  const place = { w: 1, h: 1, x: 0, y: 0 };
  const layout = () => {
    const c = canvas.getBoundingClientRect();
    const s = stage.getBoundingClientRect();
    place.w = c.width;
    place.h = c.height;
    const perUnit = Math.min(s.width / WIDE, s.height / HIGH);
    camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(c.height / perUnit / 2 / FAR));
    camera.aspect = c.width / c.height;
    camera.setViewOffset(c.width, c.height, c.width / 2 - (s.left - c.left + s.width / 2), c.height / 2 - (s.top - c.top + s.height / 2), c.width, c.height);
    renderer.setPixelRatio(sharp.ratio(c.width, c.height));
    renderer.setSize(c.width, c.height, false);
  };

  /* the visitor */
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const ray = new THREE.Raycaster();
  const mouse = new THREE.Vector2();
  const front = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const hits = [...spots.map((s) => s.reach), b];
  let nextArc = 0;
  let powered = still;
  const below = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
    ray.setFromCamera(mouse, camera);
    return ray.intersectObjects(hits, false)[0];
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
    if (e.target !== canvas) return;
    const hit = below(e);
    canvas.style.cursor = hit?.object.userData.station !== undefined ? "pointer" : "";
    // near the B, it reaches for the cursor
    if (powered && !still && time > nextArc && hit?.object === b) {
      nextArc = time + 0.12;
      const at = ray.ray.intersectPlane(front, new THREE.Vector3());
      if (at) bolts.strike(onB(), at.setZ(0.7), { life: 0.22, width: 0.07, wild: 0.35 });
    }
  };
  const onClick = (e: PointerEvent) => {
    const hit = below(e);
    if (!hit) return;
    const i = hit.object.userData.station as number | undefined;
    if (i !== undefined) onPick(spots[i].id);
    else if (powered && !still) for (let k = 0; k < 4; k++) bolts.strike(onB(), hit.point.clone().setZ(0.8), { life: 0.4, width: 0.1, wild: 0.4 });
  };
  window.addEventListener("pointermove", onMove, { passive: true });
  canvas.addEventListener("click", onClick as unknown as EventListener);

  /* one moment of it */
  let time = 0;
  let raf = 0;
  let last = 0;
  let lean = 0;
  let near = 0;
  let chosen = -1;
  let idle = 6;
  const aim = new THREE.Vector3();
  const seen = { strike: false, star: false, core: false, wires: spots.map(() => false) };
  const level = (t: number) => (still ? 1 : caught(t));

  const frame = (dt: number) => {
    time += dt;
    const t = time;
    const starOn = level(t - OPENING.star);
    const coreOn = level(t - OPENING.core);
    const boardOn = still ? 1 : ease((t - OPENING.board) / 0.9);
    powered = coreOn === 1;

    // the opening, in order: sky to star, star to B, B to each station
    if (!still) {
      if (!seen.strike && t > OPENING.star - 0.08) {
        seen.strike = true;
        for (const x of [-1.5, 0.6]) bolts.strike(new THREE.Vector3(x, 9.5, -2), onStar(), { life: 0.5, width: 0.2, wild: 0.16 });
      }
      if (!seen.core && t > OPENING.core - 0.12) {
        seen.core = true;
        for (let k = 0; k < 4; k++) bolts.strike(onStar(), onB(), { life: 0.6, width: 0.13, wild: 0.3 });
      }
    }

    b.position.set(-0.14, 1.96 + Math.sin(t * 0.9) * 0.06, 0);
    b.rotation.y = Math.sin(t * 0.5) * 0.16 + pointer.x * 0.12;
    star.position.set(2.12, 3.86 + Math.sin(t * 0.9 + 0.8) * 0.09, 0.05);
    star.rotation.y = still ? 0.35 : t * 0.55;
    chromeB.envMapIntensity = 0.13 + coreOn * 1.12;
    chromeStar.envMapIntensity = 0.13 + starOn * 1.25;
    rim.envMapIntensity = 0.1 + boardOn * 0.75;
    slab.envMapIntensity = 0.16 + boardOn * 0.5;
    const breath = 0.88 + Math.sin(t * 1.7) * 0.12;
    const strike = still ? 0 : Math.max(0, 1 - Math.abs(t - OPENING.star - 0.06) / 0.22) * 1.2;
    coreGlow.material.opacity = coreOn * 0.42 * breath;
    underGlow.material.opacity = coreOn * 0.75 * breath;
    starGlow.position.copy(star.position);
    starGlow.material.opacity = starOn * 0.42 * breath + strike;
    starGlow.scale.setScalar(3.4 + strike * 5);
    corePool.material.opacity = coreOn * 0.42 * breath;
    ring.material.opacity = coreOn * breath;
    edge.material.opacity = boardOn * 0.85;
    lamp.intensity = coreOn * 7 * breath + strike * 30;

    spots.forEach((s, i) => {
      const start = OPENING.cables + i * OPENING.gap;
      const head = still ? 1 : clamp((t - start) / OPENING.run, 0, 1);
      if (!still && !seen.wires[i] && head > 0.86) {
        seen.wires[i] = true;
        bolts.strike(new THREE.Vector3(s.x, 0.05, s.z), s.top.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.9, 0.3, 0.3)), { life: 0.3, width: 0.08, wild: 0.35 });
      }
      const power = level(t - start - OPENING.run * 0.9);
      s.want += ((chosen < 0 || chosen === i ? 1 : 0.26) - s.want) * (still ? 1 : Math.min(1, dt * 6));
      s.surge = Math.max(0, s.surge - dt * 1.5);
      s.on = power * s.want;
      for (const m of s.metals) m.envMapIntensity = 0.12 + s.on * 0.95;
      for (const { material, color } of s.lights) material.color.copy(color).multiplyScalar(0.05 + s.on * 0.95);
      (s.pool.material as THREE.MeshBasicMaterial).opacity = s.on * (chosen === i ? 0.75 : 0.42);
      s.wire.uniforms.uTime.value = t;
      s.wire.uniforms.uHead.value = head;
      s.wire.uniforms.uPower.value = 0.35 + s.want * 0.65;
      s.wire.uniforms.uSurge.value = s.surge;
      s.move(still ? 7.4 : Math.max(0, t - start), s.on);
      const up = chosen === i ? 0.16 : 0;
      s.group.position.y += (up - s.group.position.y) * (still ? 1 : Math.min(1, dt * 7));
    });

    // now and then the star feeds the B again
    if (!still && powered && t > idle) {
      idle = t + 3.5 + Math.random() * 3.5;
      bolts.strike(onStar(), onB(), { life: 0.3, width: 0.08, wild: 0.3 });
    }

    // the camera: a slow sway, a lean towards the cursor and the chosen station, and up and over as the page leaves
    const gone = clamp(-canvas.getBoundingClientRect().top / Math.max(1, place.h), 0, 1);
    pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 3);
    pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 3);
    const target = chosen < 0 ? null : spots[chosen];
    lean += ((target ? target.x : 0) - lean) * Math.min(1, still ? 1 : dt * 3.2);
    near += ((target ? 1 : 0) - near) * Math.min(1, still ? 1 : dt * 3.2);
    const come = still ? 0 : (1 - ease(t / 3.2)) * 0.32;
    const yaw = (still ? 0 : Math.sin(t * 0.22) * 0.05) + pointer.x * 0.1 + lean * 0.025 + come;
    const pitch = 0.5 - pointer.y * 0.045 + gone * 0.45 + come * 0.25;
    const far = FAR * (1 - near * 0.03);
    aim.set(lean * 0.05, 1.32, 0);
    camera.position.set(Math.sin(yaw) * Math.cos(pitch) * far, Math.sin(pitch) * far, Math.cos(yaw) * Math.cos(pitch) * far).add(aim);
    camera.lookAt(aim);
    camera.updateProjectionMatrix();
    bolts.update(dt, camera);
    renderer.render(scene, camera);
  };

  layout();
  // the graphics card gets its programs ready on the side: the page stays free meanwhile
  await renderer.compileAsync(scene, camera);
  last = performance.now();

  let shown = true;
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
  watch.observe(canvas);
  document.addEventListener("visibilitychange", wake);
  const sizes = new ResizeObserver(() => {
    layout();
    if (still) frame(0);
  });
  sizes.observe(canvas);
  sizes.observe(stage);
  if (still) frame(0);
  onReady();

  return {
    pick(id) {
      chosen = spots.findIndex((s) => s.id === id);
      if (still) return frame(0);
      const s = spots[chosen];
      if (!s) return;
      s.surge = 1;
      for (let k = 0; k < 2; k++) bolts.strike(onB(), s.top, { life: 0.42, width: 0.12, wild: 0.22 });
    },
    destroy() {
      cancelAnimationFrame(raf);
      watch.disconnect();
      sizes.disconnect();
      document.removeEventListener("visibilitychange", wake);
      window.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("click", onClick as unknown as EventListener);
      scene.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        o.geometry.dispose();
        for (const m of [o.material].flat()) m.dispose();
      });
      reflections.dispose();
      renderer.dispose();
    },
  };
}
