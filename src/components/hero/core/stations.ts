import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { LIGHT } from "./electric";

/** What a station needs from the scene. */
export type Kit = {
  /** Shiny metal; its reflections come up with the station's power. */
  metal: (color: string, roughness: number, metalness?: number) => THREE.MeshStandardMaterial;
  /** A picture that lights up with the station's power. */
  lit: (map: THREE.Texture | null, color?: string, power?: number) => THREE.MeshBasicMaterial;
  texture: (name: string) => THREE.Texture;
  star: THREE.BufferGeometry;
};
/** Moves a station; `on` is its power from 0 to 1. */
export type Move = (time: number, on: number) => void;
type Builder = (kit: Kit, group: THREE.Group) => Move;

const box = (w: number, h: number, d: number, r: number) => new RoundedBoxGeometry(w, h, d, 4, r);
const put = (group: THREE.Object3D, geometry: THREE.BufferGeometry, material: THREE.Material, x = 0, y = 0, z = 0) => {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  group.add(mesh);
  return mesh;
};

/** A flat face with round corners whose picture fills it. */
function face(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const [x, y] = [w / 2, h / 2];
  s.moveTo(-x + r, -y).lineTo(x - r, -y).quadraticCurveTo(x, -y, x, -y + r).lineTo(x, y - r).quadraticCurveTo(x, y, x - r, y);
  s.lineTo(-x + r, y).quadraticCurveTo(-x, y, -x, y - r).lineTo(-x, -y + r).quadraticCurveTo(-x, -y, -x + r, -y);
  const geometry = new THREE.ShapeGeometry(s, 6);
  const at = geometry.attributes.position;
  const uv = new Float32Array(at.count * 2);
  for (let i = 0; i < at.count; i++) uv.set([at.getX(i) / w + 0.5, at.getY(i) / h + 0.5], i * 2);
  geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return geometry;
}

function phone(kit: Kit, name: string, tall: number) {
  const g = new THREE.Group();
  const w = tall * 0.485;
  put(g, box(w, tall, 0.1, 0.05), kit.metal("#c8cdd4", 0.16));
  put(g, face(w - 0.05, tall - 0.05, 0.09), kit.metal("#05070c", 0.2), 0, 0, 0.0515);
  put(g, face(w - 0.1, tall - 0.1, 0.075), kit.lit(kit.texture(name)), 0, 0, 0.056);
  return g;
}

const cashier: Builder = (kit, group) => {
  const dark = kit.metal("#1a2438", 0.32);
  put(group, box(1.15, 0.08, 0.8, 0.04), dark, 0, 0.06, 0.05);
  const neck = put(group, box(0.26, 0.75, 0.12, 0.05), kit.metal("#c8cdd4", 0.14), 0, 0.4, -0.08);
  neck.rotation.x = -0.25;
  const top = new THREE.Group();
  top.position.set(0, 0.98, 0.02);
  top.rotation.x = -0.24;
  put(top, box(1.92, 1.47, 0.1, 0.05), kit.metal("#c8cdd4", 0.15));
  put(top, face(1.86, 1.41, 0.07), kit.metal("#05070c", 0.2), 0, 0, 0.0515);
  put(top, face(1.78, 1.33, 0.04), kit.lit(kit.texture("cashier-2"), "#ffffff", 1.2), 0, 0, 0.056);
  group.add(top);
  // the receipt printer, with a receipt that comes out when the power does
  put(group, box(0.5, 0.36, 0.5, 0.07), dark, 1.2, 0.2, 0.3);
  const paper = put(group, new THREE.PlaneGeometry(0.34, 0.62).translate(0, 0.31, 0), kit.lit(null, "#dfe6ef"), 1.2, 0.37, 0.28);
  paper.rotation.x = -0.18;
  return (_, on) => {
    paper.scale.y = 0.02 + on * 0.98;
  };
};

const menu: Builder = (kit, group) => {
  const p = phone(kit, "menu-2", 2.15);
  p.position.set(0, 1.18, 0);
  p.rotation.x = -0.12;
  group.add(p);
  put(group, box(0.7, 0.12, 0.42, 0.05), kit.metal("#c8cdd4", 0.14), 0, 0.09, 0.02);
  return () => {};
};

const nedaa: Builder = (kit, group) => {
  const p = phone(kit, "nedaa-2", 1.75);
  p.position.set(0, 1.0, 0);
  p.rotation.x = -0.14;
  group.add(p);
  put(group, box(0.6, 0.12, 0.42, 0.05), kit.metal("#c8cdd4", 0.14), 0, 0.09, 0.02);
  // it rings: circles going out behind the phone
  const rings = [0, 1, 2].map(() => {
    const ring = put(group, new THREE.RingGeometry(0.97, 1, 64), new THREE.MeshBasicMaterial({ ...LIGHT, color: "#66c7ff" }), 0, 1.1, -0.12);
    return ring;
  });
  return (time, on) => {
    rings.forEach((ring, i) => {
      const t = (time * 0.42 + i / 3) % 1;
      ring.scale.setScalar(0.55 + t * 0.95);
      (ring.material as THREE.MeshBasicMaterial).opacity = on * (1 - t) * Math.min(1, t * 6) * 0.75;
    });
    const buzz = time % 3 < 0.45 ? Math.sin(time * 70) * 0.02 * on : 0;
    p.rotation.z = buzz;
  };
};

const loyalty: Builder = (kit, group) => {
  const card = new THREE.Group();
  card.position.set(0, 0.86, 0);
  card.rotation.set(-0.42, 0, 0);
  put(card, box(1.95, 1.18, 0.07, 0.035), kit.metal("#1a2c4d", 0.24));
  put(card, box(1.99, 1.22, 0.045, 0.02), kit.metal("#c8cdd4", 0.14));
  // ten stamps, each the logo's star; they fill one by one and start again
  const stamps = new THREE.InstancedMesh(kit.star, kit.metal("#ffffff", 0.12), 10);
  const m = new THREE.Matrix4();
  const spot = (i: number) => new THREE.Vector3(-0.72 + (i % 5) * 0.36, i < 5 ? 0.25 : -0.22, 0.06);
  const color = new THREE.Color();
  for (let i = 0; i < 10; i++) stamps.setColorAt(i, color.setScalar(0.1));
  card.add(stamps);
  group.add(card);
  put(group, box(0.8, 0.3, 0.3, 0.05), kit.metal("#c8cdd4", 0.14), 0, 0.2, -0.05);
  return (time, on) => {
    const filled = on > 0.5 ? Math.min(10, (time * 1.5) % 14) : 0;
    for (let i = 0; i < 10; i++) {
      const t = THREE.MathUtils.clamp(filled - i, 0, 1);
      const size = 0.31 * (1 + Math.sin(t * Math.PI) * 0.7);
      stamps.setMatrixAt(i, m.makeScale(size, size, size * 0.6).setPosition(spot(i)));
      stamps.setColorAt(i, color.setScalar(0.09 + t * 0.91));
    }
    stamps.instanceMatrix.needsUpdate = true;
    stamps.instanceColor!.needsUpdate = true;
  };
};

const film: Builder = (kit, group) => {
  const top = new THREE.Group();
  top.position.set(0, 1.78, 0);
  top.rotation.x = -0.05;
  put(top, box(3.0, 1.74, 0.1, 0.05), kit.metal("#c8cdd4", 0.14));
  put(top, face(2.94, 1.68, 0.06), kit.metal("#05070c", 0.2), 0, 0, 0.0515);
  const picture = kit.texture("films").clone();
  picture.repeat.set(0.5, 0.5);
  put(top, face(2.86, 1.6, 0.04), kit.lit(picture), 0, 0, 0.056);
  group.add(top);
  for (const x of [-0.7, 0.7]) put(group, new THREE.CylinderGeometry(0.045, 0.045, 1, 16), kit.metal("#c8cdd4", 0.14), x, 0.5, -0.06);
  return (time) => {
    const i = Math.floor(time / 2.6) % 4;
    picture.offset.set((i % 2) * 0.5, i < 2 ? 0.5 : 0);
  };
};

const chat: Builder = (kit, group) => {
  const bubble = (w: number, h: number, r: number, tail: number) => {
    const s = new THREE.Shape();
    const [x, y] = [w / 2, h / 2];
    s.moveTo(-x + r, -y).lineTo(tail * 0.2, -y).lineTo(tail * 0.62, -y - 0.3).lineTo(tail * 0.72, -y).lineTo(x - r, -y).quadraticCurveTo(x, -y, x, -y + r).lineTo(x, y - r);
    s.quadraticCurveTo(x, y, x - r, y).lineTo(-x + r, y).quadraticCurveTo(-x, y, -x, y - r).lineTo(-x, -y + r).quadraticCurveTo(-x, -y, -x + r, -y);
    return new THREE.ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.07, bevelSegments: 5, curveSegments: 12 }).translate(0, 0, -0.07);
  };
  const back = put(group, bubble(1.05, 0.62, 0.28, -0.6), kit.metal("#e8edf4", 0.08), -0.42, 1.62, -0.35);
  const front = put(group, bubble(1.5, 0.86, 0.38, 0.62), kit.metal("#86b9ff", 0.24), 0.14, 0.98, 0.1);
  const dots = [-0.4, 0, 0.4].map((x) => put(front, new THREE.SphereGeometry(0.105, 24, 16), kit.lit(null, "#eaf5ff"), x, 0, 0.17));
  return (time, on) => {
    front.position.y = 0.98 + Math.sin(time * 1.1) * 0.05 * on;
    back.position.y = 1.62 + Math.sin(time * 1.1 + 1.4) * 0.05 * on;
    dots.forEach((dot, i) => {
      dot.position.y = Math.max(0, Math.sin(time * 5 - i * 0.7)) * 0.13 * on;
    });
  };
};

/** Where each station stands on the board (x to the right, z towards the visitor), the way its cable takes, and how much larger it stands than it was drawn. */
export const stations: { id: string; build: Builder; at: [number, number]; way: [number, number][]; pad: number; big: number }[] = [
  { id: "cashier", build: cashier, at: [-2.05, 2.5], way: [[-0.75, 0.55], [-1.1, 1.0], [-1.75, 1.5], [-2.05, 1.95]], pad: 1.05, big: 1.24 },
  { id: "menu", build: menu, at: [3.35, -2.1], way: [[0.95, -0.2], [1.7, -0.45], [2.6, -1.1], [3.25, -1.7]], pad: 0.8, big: 1.24 },
  { id: "nedaa", build: nedaa, at: [1.95, 2.6], way: [[0.75, 0.55], [1.1, 1.0], [1.7, 1.5], [1.95, 2.1]], pad: 0.8, big: 1.26 },
  { id: "loyalty", build: loyalty, at: [4.35, 1.0], way: [[1.0, 0.2], [1.9, 0.4], [2.8, 0.85], [3.6, 1.0]], pad: 0.9, big: 1 },
  { id: "film", build: film, at: [-3.5, -2.0], way: [[-0.95, -0.2], [-1.7, -0.45], [-2.7, -1.0], [-3.35, -1.5]], pad: 1.1, big: 1.1 },
  { id: "chat", build: chat, at: [-4.35, 0.75], way: [[-1.0, 0.2], [-1.9, 0.35], [-2.8, 0.7], [-3.6, 0.75]], pad: 0.9, big: 1 },
];
