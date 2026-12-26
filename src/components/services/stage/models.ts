import * as THREE from "three";
import { box, curve, painted, slab, turned, type Kit } from "./kit";

/** What a service does while it stands on the stage. `t` is the seconds since it came on. */
export type Move = (t: number) => void;
type Build = (kit: Kit, g: THREE.Group) => Promise<Move>;

const TURN = Math.PI * 2;
const wave = (t: number, seconds: number, shift = 0) => Math.sin((t / seconds + shift) * TURN);
const soft = (t: number) => THREE.MathUtils.smoothstep(t, 0, 1);

/** Nedaa: the order is ready, so the bell shakes, the phone rings and the number is on the TV. */
const nedaa: Build = async (kit, g) => {
  const { put, chrome, dark } = kit;
  const [tvMap, phoneMap] = await Promise.all([kit.picture("nedaa-tv"), kit.picture("nedaa-ready-2")]);
  const tv = kit.device(tvMap, 4.7, 2.68, { d: 0.14, r: 0.1, rim: 0.06, power: 0.8 });
  tv.position.set(-1.15, 2.35, -1.5);
  tv.rotation.y = 0.3;
  g.add(tv);
  put(g, new THREE.CylinderGeometry(0.07, 0.07, 1.1, 32), chrome, -1.15, 0.5, -1.55);
  put(g, turned([[0, 0.1], [0.5, 0.1], [0.85, 0.05], [0.9, 0]]), chrome, -1.15, 0, -1.5);

  const phone = kit.device(phoneMap, 1.72, 3.6, { power: 0.95 });
  phone.position.set(1.55, 2.02, 0.5);
  phone.rotation.set(-0.04, -0.36, 0.045);
  g.add(phone);
  const rings = [0, 1, 2].map((i) => {
    const ring = put(g, new THREE.TorusGeometry(1, 0.0055, 8, 140), kit.light("#8fd6ff", 0), 1.5, 2.05, 0.1);
    ring.rotation.y = -0.36;
    return { ring, i };
  });

  const bell = new THREE.Group();
  put(bell, turned([[0, 0.84], [0.3, 0.8], [0.62, 0.56], [0.76, 0.22], [0.8, 0.16]]), chrome);
  put(bell, turned([[0, 0.1], [0.86, 0.1], [0.94, 0.05], [0.92, 0]]), dark);
  const knob = new THREE.Group();
  put(knob, new THREE.CylinderGeometry(0.05, 0.05, 0.2, 24), chrome, 0, 0.9, 0);
  put(knob, new THREE.SphereGeometry(0.1, 32, 16), chrome, 0, 1.02, 0);
  bell.add(knob);
  bell.position.set(-0.35, 0, 1.35);
  bell.scale.setScalar(0.95);
  g.add(bell);

  return (t) => {
    const beat = t % 3.4; // one ring every few seconds
    const shake = Math.exp(-beat * 2.6) * Math.sin(beat * 46);
    phone.rotation.z = 0.045 + shake * 0.035;
    phone.position.y = 2.02 + wave(t, 5) * 0.04;
    bell.rotation.z = shake * 0.05;
    knob.position.y = -0.09 * Math.exp(-beat * 9);
    for (const { ring, i } of rings) {
      const life = (t / 3.4 + i / 3) % 1;
      ring.scale.setScalar(1.95 + life * 1.05);
      ring.material.opacity = Math.min(1, life * 6) * (1 - life) * 0.95;
    }
  };
};

/** Loyalty: ten stamps round the card on the phone, and the seven the customer has are lit. */
const loyalty: Build = async (kit, g) => {
  const { put, chrome, mark } = kit;
  const phone = kit.device(await kit.picture("loyalty-phone-2"), 2.05, 3.85, { power: 0.92 });
  phone.position.set(0.1, 2.12, 0.2);
  phone.rotation.set(-0.04, 0.32, -0.05);
  g.add(phone);
  const empty = kit.metal("#24406e", 0.3);
  const stamps = Array.from({ length: 10 }, (_, i) => {
    const t = i / 9;
    const a = Math.PI * (1.12 - t * 1.24);
    const on = i < 7;
    const star = put(g, mark.star, on ? chrome : empty, Math.cos(a) * 2.95, 1.75 + Math.sin(a) * 2.15, -0.7 - Math.sin(t * Math.PI) * 0.7 + (i % 2) * 0.15);
    const light = on ? kit.glow(g, "#4fb4ff", [star.position.x, star.position.y, star.position.z - 0.3], [1.8, 1.8], 0.4) : null;
    return { star, light, i, y: star.position.y, size: on ? 0.82 : 0.62, turn: -0.5 + t };
  });
  const big = put(g, mark.star, chrome, 1.85, 0.98, 1.3);
  big.scale.setScalar(1.7);

  return (t) => {
    phone.rotation.y = 0.32 + wave(t, 7) * 0.05;
    big.rotation.set(0.1, -0.35 + wave(t, 6) * 0.4, 0.12);
    for (const { star, light, i, y, size, turn } of stamps) {
      // they are stamped one after another as the card comes on
      const born = light ? soft((t - 0.35 - i * 0.13) / 0.3) : 1;
      star.scale.setScalar(Math.max(0.001, size * born * (1 + Math.sin(born * Math.PI) * 0.5)));
      star.rotation.y = turn + (1 - born) * 3 + wave(t, 5, i * 0.13) * 0.3;
      star.position.y = y + wave(t, 4, i * 0.17) * 0.05;
      if (light) light.material.opacity = born * (0.4 + wave(t, 2.6, i * 0.14) * 0.14) + Math.sin(born * Math.PI) * 0.6;
    }
  };
};

/** Menu: the cover lifts off the plate beside the menu it came from. */
const menu: Build = async (kit, g) => {
  const { put, chrome } = kit;
  const phone = kit.device(await kit.picture("menu"), 2.02, 4.05);
  phone.position.set(-1.15, 2.2, 0.1);
  phone.rotation.set(-0.05, 0.34, -0.04);
  g.add(phone);
  const dish = new THREE.Group();
  put(dish, turned([[0, 0.12], [1.2, 0.12], [1.62, 0.16], [1.8, 0.2], [1.78, 0.12], [1.2, 0.02], [0, 0]]), chrome);
  const lid = new THREE.Group();
  put(lid, turned([[0, 1.32], [0.5, 1.26], [1.05, 0.92], [1.34, 0.4], [1.4, 0.02], [1.46, 0]]), chrome);
  put(lid, turned([[0, 0.3], [0.12, 0.27], [0.16, 0.18], [0.07, 0.08], [0.12, 0]]), chrome, 0, 1.32, 0);
  dish.add(lid);
  const near = kit.glow(dish, "#bfe6ff", [-0.2, 0.5, 0.4], [3.4, 1.3], 0);
  const wide = kit.glow(dish, "#66c7ff", [-0.3, 0.8, 0.2], [4.6, 3], 0);
  dish.position.set(1.75, 0, 0.75);
  g.add(dish);

  return (t) => {
    phone.rotation.y = 0.34 + wave(t, 7) * 0.04;
    const open = soft((t - 0.45) / 1.1) * (0.94 + wave(t, 4.5) * 0.06);
    lid.position.set(0.12 * open, 0.14 + 0.5 * open, 0);
    lid.rotation.z = -0.31 * open;
    near.material.opacity = open * 0.95;
    wide.material.opacity = open * 0.4;
  };
};

/** Cashier: the till, a cup of coffee, and a receipt coming out. */
const cashier: Build = async (kit, g) => {
  const { put, chrome, dark, black } = kit;
  const logo = new Image();
  logo.src = "/brand/logo-b-small.webp";
  const [screen] = await Promise.all([kit.picture("cashier-2"), logo.decode()]);
  const till = kit.device(screen, 4.75, 3.6, { d: 0.17, r: 0.12, rim: 0.09, power: 1.12 });
  till.position.set(-0.45, 2.45, 0.1);
  till.rotation.set(-0.12, 0.26, 0);
  g.add(till);
  put(g, box(0.7, 1.5, 0.18, 0.08), chrome, -0.55, 0.8, -0.35).rotation.set(-0.22, 0.26, 0);
  put(g, slab(2.5, 1.5, 0.12, 0.2), kit.metal("#141d30", 0.5), -0.45, 0.06, 0).rotation.set(-Math.PI / 2, 0, 0.26);

  const printer = new THREE.Group();
  put(printer, box(1.15, 0.8, 1.1, 0.14), dark, 0, 0.4, 0);
  put(printer, box(0.92, 0.06, 0.1, 0.02), black, 0, 0.8, 0.12);
  put(printer, box(1.17, 0.03, 1.12, 0.01), chrome, 0, 0.3, 0);
  // the receipt is only a shape: no words and no prices on it
  const paperMap = painted(360, 620, (c) => {
    c.fillStyle = "#e9eef5";
    c.fillRect(0, 0, 360, 620);
    c.fillStyle = "#28344a";
    for (let i = 0; i < 6; i++) {
      const long = (i % 3) * 24;
      c.fillRect(250 - long, 168 + i * 40, 76 + long, 10);
      c.fillRect(34, 168 + i * 40, 52, 10);
    }
    c.fillRect(34, 424, 292, 3);
    c.fillRect(210, 448, 116, 18);
    c.fillRect(34, 448, 80, 18);
    for (let x = 60; x < 300; ) {
      const w = 2 + ((x * 7) % 5);
      c.fillRect(x, 510, w, 62);
      x += w + 3 + (x % 4);
    }
    // the logo as a dark shape
    const stamp = document.createElement("canvas");
    stamp.width = 220;
    stamp.height = 170;
    const s = stamp.getContext("2d")!;
    s.drawImage(logo, 0, 0, 220, 170);
    s.globalCompositeOperation = "source-in";
    s.fillStyle = "#1b2536";
    s.fillRect(0, 0, 220, 170);
    c.drawImage(stamp, 125, 34, 110, 85);
  });
  const sheet = new THREE.PlaneGeometry(0.8, 1.38, 1, 24).translate(0, 0.69, 0);
  const rest = Float32Array.from(sheet.attributes.position.array);
  const paperSkin = kit.lit(paperMap, 0.86);
  paperSkin.side = THREE.DoubleSide;
  put(printer, sheet, paperSkin, 0, 0.8, 0.1);
  printer.position.set(2.65, 0, 0.75);
  printer.rotation.y = -0.3;
  g.add(printer);

  const cup = new THREE.Group();
  put(cup, turned([[0, 0.06], [0.5, 0.06], [0.72, 0.13], [0.74, 0.1], [0.45, 0]]), chrome);
  put(cup, turned([[0.24, 0.1], [0.4, 0.26], [0.46, 0.62], [0.47, 0.7], [0.43, 0.7], [0.4, 0.6]]), chrome);
  put(cup, new THREE.TorusGeometry(0.17, 0.045, 16, 48), chrome, 0.55, 0.44, 0);
  put(cup, new THREE.CircleGeometry(0.42, 48).rotateX(-Math.PI / 2), kit.gloss("#2a1408"), 0, 0.62, 0);
  cup.position.set(-2.55, 0, 1.45);
  cup.rotation.y = -0.3;
  g.add(cup);
  const steam = [0, 1, 2].map((i) => ({ i, s: kit.glow(g, "#a9dcff", [-2.55, 1, 1.45], [0.5, 0.9], 0) }));

  let shown = -1;
  return (t) => {
    till.rotation.y = 0.26 + wave(t, 8) * 0.03;
    // it prints in short steps, holds, then prints the next one
    const now = t % 9;
    const step = Math.min(1, (Math.floor(now / 0.16) + soft((now % 0.16) / 0.1)) / 11);
    if (step !== shown) {
      shown = step;
      const p = sheet.attributes.position;
      const uv = sheet.attributes.uv;
      for (let i = 0; i < p.count; i++) {
        const y = rest[i * 3 + 1] * step;
        p.setXYZ(i, rest[i * 3], y, -0.16 * y * y);
        uv.setY(i, 1 - step + (rest[i * 3 + 1] / 1.38) * step);
      }
      p.needsUpdate = uv.needsUpdate = true;
    }
    for (const { i, s } of steam) {
      const life = (t / 4 + i / 3) % 1;
      s.position.set(-2.55 + Math.sin(life * 5 + i * 2) * 0.09, 0.85 + life * 1.1, 1.45);
      s.material.opacity = Math.sin(life * Math.PI) * 0.16;
    }
  };
};

/** Film: three of the agency's own films, and the clapperboard. */
const film: Build = async (kit, g) => {
  const { put, chrome, dark, mark } = kit;
  const names = ["sea", "three-lines", "night"] as const;
  const maps = await Promise.all(names.map(kit.picture));
  const places: [number, number, number, number, number][] = [[3.5, -2.55, 1.5, -0.6, 0.62], [3.5, 2.55, 1.5, -0.6, -0.62], [5.1, 0, 1.98, 0.7, 0]];
  const screens = places.map(([w, x, y, z, turn], i) => {
    const s = kit.device(maps[i], w, w * 0.5625 + 0.06, { d: 0.12, r: 0.08, rim: 0.05, power: 1.08 });
    s.position.set(x, y, z);
    s.rotation.y = turn;
    g.add(s);
    return { s, y };
  });
  const stripes = kit.lit(
    painted(512, 64, (c) => {
      c.fillStyle = "#0a0f1a";
      c.fillRect(0, 0, 512, 64);
      c.fillStyle = "#eef3fa";
      for (let x = -64; x < 576; x += 64) {
        c.beginPath();
        c.moveTo(x, 64);
        c.lineTo(x + 32, 64);
        c.lineTo(x + 64, 0);
        c.lineTo(x + 32, 0);
        c.fill();
      }
    }),
    0.85,
  );
  const clap = new THREE.Group();
  put(clap, slab(1.5, 1, 0.12, 0.06), dark, 0, 0.5, 0);
  put(clap, new THREE.PlaneGeometry(1.42, 0.19), stripes, 0, 0.87, 0.066);
  const arm = new THREE.Group();
  put(arm, slab(1.5, 0.24, 0.12, 0.04), chrome, 0.75, 0.12, 0);
  put(arm, new THREE.PlaneGeometry(1.42, 0.17), stripes, 0.75, 0.12, 0.066);
  arm.position.set(-0.75, 1.02, 0);
  clap.add(arm);
  put(clap, mark.star, chrome, 0, 0.4, 0.1).scale.setScalar(0.5);
  clap.position.set(1.75, 0, 2.1);
  clap.rotation.y = -0.35;
  g.add(clap);

  return (t) => {
    screens.forEach(({ s, y }, i) => (s.position.y = y + wave(t, 6, i * 0.3) * 0.035));
    // it opens slowly and claps
    const now = (t + 4.2) % 5;
    arm.rotation.z = now < 4.2 ? 0.34 + soft((now - 3.4) / 0.8) * 0.2 : now < 4.32 ? 0.54 * (1 - (now - 4.2) / 0.12) : 0.34 * soft((now - 4.45) / 0.55);
  };
};

/** Motion: shapes on one path of light round the brand's star. */
const motion: Build = async (kit, g) => {
  const { put, chrome, mark } = kit;
  const star = put(g, mark.star, chrome, 0, 2.15, 0);
  star.scale.setScalar(3.3);
  kit.glow(g, "#1f7dff", [0, 2.1, -1.2], [8, 6.4], 0.55);
  const ring = put(g, new THREE.TorusGeometry(2.55, 0.085, 24, 160), chrome, 0, 2.1, 0);
  const points: [number, number, number][] = [[-3.6, 0.8, 1], [-2.4, 3.2, 0.4], [0, 4.05, -1.2], [2.4, 3, -0.7], [3.3, 1.3, 0.7], [1.2, 0.5, 2.1], [-1.4, 0.55, 2.1]];
  const path = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), true);
  kit.wire(g, path, 0.014);
  const shapes: [THREE.BufferGeometry, THREE.Material][] = [
    [box(0.72, 0.72, 0.72, 0.09), chrome],
    [new THREE.SphereGeometry(0.4, 48, 24), kit.gloss("#1b6dff")],
    [new THREE.TorusGeometry(0.4, 0.15, 24, 64), chrome],
    [new THREE.ConeGeometry(0.42, 0.82, 3, 1), kit.gloss("#66c7ff")],
    [new THREE.SphereGeometry(0.46, 48, 24), chrome],
  ];
  const riders = shapes.map(([geometry, material], i) => ({ mesh: put(g, geometry, material), light: kit.glow(g, "#4fb4ff", [0, 0, 0], [1.8, 1.8], 0.35), i }));
  const at = new THREE.Vector3();

  return (t) => {
    star.rotation.set(0.12, -0.42 + wave(t, 9) * 0.55, 0.1);
    ring.rotation.set(1.18 + wave(t, 11) * 0.12, 0.3 + wave(t, 8) * 0.16, 0);
    for (const { mesh, light, i } of riders) {
      path.getPointAt((i / riders.length + 0.06 + t * 0.022) % 1, at);
      mesh.position.copy(at);
      mesh.rotation.set(0.5 + t * 0.3, 0.6 + t * 0.4, 0.2);
      light.position.set(at.x, at.y, at.z - 0.4);
    }
  };
};

/** Store: two of the shop's bags and the parcels ready to go. */
const store: Build = async (kit, g) => {
  const { put, chrome, black, mark } = kit;
  const bag = (w: number, h: number, d: number, skin: THREE.Material) => {
    const b = new THREE.Group();
    const body = box(w, h, d, 0.05);
    const p = body.attributes.position;
    for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) * (1 - 0.06 * (0.5 - p.getY(i) / h)));
    body.computeVertexNormals();
    put(b, body, skin, 0, h / 2, 0);
    put(b, box(w - 0.1, 0.02, d - 0.1, 0.01), black, 0, h + 0.002, 0);
    for (const z of [-d / 2 + 0.06, d / 2 - 0.06]) {
      const handle = curve([[-w * 0.23, h - 0.2, z], [-w * 0.22, h + 0.35, z], [-w * 0.1, h + 0.72, z], [w * 0.1, h + 0.72, z], [w * 0.22, h + 0.35, z], [w * 0.23, h - 0.2, z]]);
      put(b, new THREE.TubeGeometry(handle, 60, 0.05, 14), chrome);
    }
    g.add(b);
    return b;
  };
  const blue = kit.gloss("#1a62f5");
  const big = bag(2.6, 2.95, 1.1, blue);
  big.position.set(-0.35, 0, 0.3);
  put(big, mark.b, chrome, 0, 1.5, 0.62).scale.setScalar(1.85);
  const small = bag(1.75, 2, 0.8, chrome);
  small.position.set(2.05, 0, -0.35);
  put(small, mark.star, blue, 0, 1, 0.46).scale.setScalar(0.95);
  const card = kit.gloss("#dfe7f2");
  const parcels = ([[1.15, 0.72, 0.95, 1.35, 1.65, -0.5], [1, 0.85, 0.9, -2.6, 0.1, 0.5]] as const).map(([w, h, d, x, z, turn]) => {
    const p = new THREE.Group();
    put(p, box(w, h, d, 0.05), card, 0, h / 2, 0);
    put(p, box(w + 0.01, h + 0.01, 0.2, 0.02), chrome, 0, h / 2, 0);
    p.position.set(x, 0, z);
    p.rotation.y = turn;
    g.add(p);
    return p;
  });

  return (t) => {
    big.rotation.y = 0.38 + wave(t, 8) * 0.07;
    small.rotation.y = -0.34 + wave(t, 7, 0.3) * 0.07;
    // the parcels land after the bags
    parcels.forEach((p, i) => {
      const fall = Math.min(1, Math.max(0, (t - 0.4 - i * 0.22) / 0.45));
      p.position.y = 2.6 * (1 - fall * fall) * (fall < 1 ? 1 : 0) + Math.max(0, Math.sin((t - 0.85 - i * 0.22) * 11)) * 0.16 * Math.exp(-Math.max(0, t - 0.85 - i * 0.22) * 6) * (fall < 1 ? 0 : 1);
      p.visible = fall > 0;
    });
  };
};

/** Flow: a chat that answers by itself, wired to the rest of the work. */
const flow: Build = async (kit, g) => {
  const { put, chrome } = kit;
  const bubble = (w: number, h: number, r: number, tail: number) => {
    const s = new THREE.Shape();
    const [x, y] = [w / 2, h / 2];
    s.moveTo(-x + r, -y).lineTo(tail * 0.1, -y).lineTo(tail * 0.62, -y - 0.5).lineTo(tail * 0.7, -y);
    s.lineTo(x - r, -y).absarc(x - r, -y + r, r, -Math.PI / 2, 0, false).lineTo(x, y - r).absarc(x - r, y - r, r, 0, Math.PI / 2, false);
    s.lineTo(-x + r, y).absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false).lineTo(-x, -y + r).absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false);
    return new THREE.ExtrudeGeometry(s, { depth: 0.34, bevelEnabled: true, bevelThickness: 0.14, bevelSize: 0.14, bevelSegments: 10, curveSegments: 24 }).translate(0, 0, -0.17);
  };
  const back = put(g, bubble(2.3, 1.3, 0.6, -1.2), kit.gloss("#dfe9f6"), -1.45, 3.45, -0.6);
  back.rotation.y = 0.3;
  const front = put(g, bubble(3.3, 1.75, 0.8, 1.5), kit.gloss("#1a62f5"), 0.35, 1.75, 0.6);
  front.rotation.y = -0.22;
  const dots = [-0.85, 0, 0.85].map((x) => put(front, new THREE.SphereGeometry(0.23, 32, 20), kit.lit(null, 1.1), x, 0, 0.34));
  const ways = [
    curve([[-3.3, 0.55, 0.9], [-3.4, 1.9, 0.2], [-2.6, 3.2, -0.5]]),
    curve([[-0.3, 3.6, -0.7], [1.3, 4.25, -1], [2.9, 3.6, -0.9]]),
    curve([[2.9, 3.6, -0.9], [3.7, 2.2, -0.3], [3.35, 0.75, 0.4]]),
    curve([[3.35, 0.75, 0.4], [0.8, 0.3, 1.8], [-1.6, 0.3, 1.8], [-3.3, 0.55, 0.9]]),
  ];
  const pulses = ways.map((way) => {
    kit.wire(g, way);
    return { way, light: kit.glow(g, "#d8f1ff", [0, 0, 0], [0.75, 0.75], 0) };
  });
  const nodes = ([[-3.3, 0.55, 0.9], [2.9, 3.6, -0.9], [3.35, 0.75, 0.4]] as const).map(([x, y, z]) => {
    put(g, new THREE.SphereGeometry(0.42, 48, 24), chrome, x, y, z);
    return put(g, new THREE.TorusGeometry(0.58, 0.03, 12, 64), kit.light("#8fd6ff", 1), x, y, z);
  });
  const at = new THREE.Vector3();

  return (t) => {
    front.position.y = 1.75 + wave(t, 5) * 0.05;
    back.position.y = 3.45 + wave(t, 5, 0.35) * 0.06;
    dots.forEach((d, i) => (d.position.y = Math.max(0, Math.sin(t * 4.2 - i * 0.7)) * 0.2));
    nodes.forEach((n, i) => n.rotation.set(1.3 + wave(t, 6, i * 0.3) * 0.25, wave(t, 7, i * 0.2) * 0.3, 0));
    // the light goes round, one wire after another
    const round = (t * 0.55) % pulses.length;
    pulses.forEach(({ way, light }, i) => {
      const along = round - i;
      const on = along >= 0 && along < 1;
      light.material.opacity = on ? Math.sin(along * Math.PI) : 0;
      if (on) light.position.copy(way.getPointAt(along, at));
    });
  };
};

export const models = { nedaa, loyalty, menu, cashier, film, motion, store, flow };
export type ModelId = keyof typeof models;
