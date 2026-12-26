import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { LIGHT } from "@/components/hero/core/electric";
import { readMark } from "@/components/hero/mark";
import { rest } from "@/components/hero/rest";
import { crisp } from "@/components/hero/sharp";

/* The tools every service on the stage is built with: chrome, gloss, devices with their real screens, light. */

const FILES = "/services-stage/";
/** What is on this layer is left out of the reflection: soft light costs a lot and nobody would miss it there. */
export const NOT_REFLECTED = 1;

/** The studio the chrome reflects: white above, a dark horizon, blue light from below. */
function studio(renderer: THREE.WebGLRenderer) {
  const room = new THREE.Scene();
  const lamp = (color: string, power: number, w: number, h: number, x: number, y: number, z: number) => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
    mesh.position.set(x, y, z);
    mesh.lookAt(0, 0, 0);
    room.add(mesh);
  };
  room.add(
    new THREE.Mesh(
      new THREE.SphereGeometry(20, 32, 16),
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        vertexShader: "varying vec3 v; void main() { v = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
        fragmentShader: `varying vec3 v; void main() {
          float y = v.y;
          vec3 c = mix(vec3(.030, .042, .07), vec3(.50, .60, .76), smoothstep(.02, .34, y));
          c = mix(c, vec3(1.25, 1.36, 1.5), smoothstep(.34, .85, y));
          c = mix(c, vec3(.34, .42, .56), smoothstep(-.05, -.2, y));
          c = mix(c, vec3(.03, .12, .34), smoothstep(-.3, -.85, y));
          gl_FragColor = vec4(c, 1.); }`,
      }),
    ),
  );
  lamp("#ffffff", 9, 12, 4, 0, 10, 3);
  lamp("#dfeaff", 6, 3, 12, 11, 2, 4);
  lamp("#66c7ff", 7, 3.5, 12, -11, 1, 3);
  lamp("#1677ff", 5, 14, 2.5, 0, -8, 5);
  lamp("#9fd8ff", 2.4, 3, 6, -7, -2, 9);
  lamp("#eaf2ff", 4, 5, 5, 8, 6, 8);
  lamp("#ffffff", 7, 10, 1.5, 1, 4.2, 11);
  lamp("#66c7ff", 4, 10, 2, 0, 4, -11);
  const maker = new THREE.PMREMGenerator(renderer);
  const map = maker.fromScene(room, 0.012).texture;
  maker.dispose();
  return map;
}

/** A picture painted by code. */
export function painted(w: number, h: number, paint: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  paint(canvas.getContext("2d")!);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return map;
}

const softDot = () =>
  painted(256, 256, (c) => {
    const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    for (const [at, a] of [[0, 1], [0.2, 0.62], [0.45, 0.22], [0.72, 0.05], [1, 0]]) g.addColorStop(at, `rgba(255,255,255,${a})`);
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
  });

/** The slanted reflection on a glass screen. */
const glassLight = () =>
  painted(256, 256, (c) => {
    const g = c.createLinearGradient(0, 0, 256, 190);
    for (const [at, a] of [[0, 0.3], [0.3, 0.1], [0.44, 0.05], [0.445, 0], [1, 0]]) g.addColorStop(at, `rgba(190,225,255,${a})`);
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
  });

const outline = (w: number, h: number, r: number) => {
  const s = new THREE.Shape();
  const [x, y] = [w / 2, h / 2];
  s.moveTo(-x + r, -y).lineTo(x - r, -y).absarc(x - r, -y + r, r, -Math.PI / 2, 0, false).lineTo(x, y - r).absarc(x - r, y - r, r, 0, Math.PI / 2, false);
  s.lineTo(-x + r, y).absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false).lineTo(-x, -y + r).absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
};
/** A flat sheet with round corners, its picture filling it. */
const face = (w: number, h: number, r: number) => {
  const g = new THREE.ShapeGeometry(outline(w, h, r), 12);
  const p = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  return g;
};
export const slab = (w: number, h: number, d: number, r: number) =>
  new THREE.ExtrudeGeometry(outline(w - 0.06, h - 0.06, r), { depth: d - 0.06, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 5, curveSegments: 14 }).translate(0, 0, -(d - 0.06) / 2);
export const box = (w: number, h: number, d: number, r: number) => new RoundedBoxGeometry(w, h, d, 6, r);
/** A round thing, turned from its side line of [radius, height] points. */
export const turned = (points: [number, number][]) => new THREE.LatheGeometry(new THREE.SplineCurve(points.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(40), 64);
export const curve = (points: [number, number, number][]) => new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));

export type Kit = Awaited<ReturnType<typeof createKit>>;

export async function createKit(renderer: THREE.WebGLRenderer) {
  // the brand's B and its star, each one unit wide
  const mark = await readMark();
  for (const shape of [mark.b, mark.star]) {
    const s = 1 / (shape.boundingBox!.max.x - shape.boundingBox!.min.x);
    shape.scale(s, s, s);
  }
  await rest();
  const envMap = studio(renderer);
  await rest();
  const dot = softDot();
  const sheen = glassLight();
  const loader = new THREE.TextureLoader();
  const metal = (color: string, roughness: number) => new THREE.MeshStandardMaterial({ color, roughness, metalness: 1, envMap });
  const chrome = metal("#eef2f8", 0.06);
  const brushed = metal("#c8cdd4", 0.2);
  const dark = metal("#1b2740", 0.28);
  const black = metal("#05070c", 0.18);
  const gloss = (color: string) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.32, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.06, envMap, envMapIntensity: 0.75 });
  const lit = (map: THREE.Texture | null, power = 1) => new THREE.MeshBasicMaterial({ map, color: new THREE.Color(power, power, power), toneMapped: false });
  const light = (color: string, opacity: number, map: THREE.Texture | null = null) => new THREE.MeshBasicMaterial({ ...LIGHT, color, opacity, map });

  const put = <M extends THREE.Material>(to: THREE.Object3D, geometry: THREE.BufferGeometry, material: M, x = 0, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    to.add(mesh);
    return mesh;
  };
  const glow = (to: THREE.Object3D, color: string, [x, y, z]: [number, number, number], [w, h]: [number, number], opacity: number) => {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ ...LIGHT, map: dot, color, opacity }));
    sprite.position.set(x, y, z);
    sprite.scale.set(w, h, 1);
    sprite.layers.set(NOT_REFLECTED);
    to.add(sprite);
    return sprite;
  };
  const picture = async (name: string) => {
    const map = await loader.loadAsync(`${FILES}${name}.webp`);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 16;
    renderer.initTexture(map);
    return map;
  };
  /** A device: a metal body, a black rim and its real screen, filled from the top like a scrolled page. */
  const device = (map: THREE.Texture, w: number, h: number, { d = 0.16, r = 0.2, rim = 0.07, power = 1 } = {}) => {
    const g = new THREE.Group();
    const z = d / 2;
    put(g, slab(w, h, d, r), brushed);
    put(g, face(w - 0.05, h - 0.05, r), black, 0, 0, z + 0.002);
    const [sw, sh] = [w - rim * 2, h - rim * 2];
    const corner = Math.max(0.03, r - rim * 0.6);
    const screen = face(sw, sh, corner);
    const image = map.image as { width: number; height: number };
    const [a, b] = [image.width / image.height, sw / sh];
    const uv = screen.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      if (a < b) uv.setY(i, 1 - ((1 - uv.getY(i)) * a) / b);
      else uv.setX(i, 0.5 + ((uv.getX(i) - 0.5) * b) / a);
    }
    put(g, screen, crisp(lit(map, power)), 0, 0, z + 0.006);
    put(g, face(sw, sh, corner), light("#ffffff", 1, sheen), 0, 0, z + 0.01).layers.set(NOT_REFLECTED);
    return g;
  };
  /** A line of light. */
  const wire = (to: THREE.Object3D, path: THREE.CatmullRomCurve3, r = 0.02) => {
    put(to, new THREE.TubeGeometry(path, 120, r, 8), light("#9fdcff", 0.95));
    put(to, new THREE.TubeGeometry(path, 120, r * 4, 8), light("#1677ff", 0.22));
    return path;
  };

  return { mark, envMap, dot, chrome, brushed, dark, black, metal, gloss, lit, light, put, glow, picture, device, wire };
}
