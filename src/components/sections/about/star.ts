import * as THREE from "three";

/** How deep the sides of the star curve in: 2 is a circle, 1 has straight sides. */
const BEND = 0.62;
/** Steps from the middle to the edge, and round one half. */
const [OUT, ROUND] = [72, 160];

/**
 * The brand's star in two halves, made by numbers so that both are clean where they were cut: from the top point to the
 * bottom one. `a` and `b` are half its width and half its height, `d` is half its thickness in the middle.
 */
export function halfStars(a: number, b: number, d: number) {
  const power = 2 / BEND;
  const height = (x: number, y: number) => {
    // a little roundness on the ridges, so that light runs over them
    const soft = (v: number) => (Math.sqrt(v * v + 0.0009) - 0.03) / 0.97;
    return d * Math.max(0, 1 - soft(x / a) ** BEND - soft(y / b) ** BEND) ** 0.78;
  };
  const half = (side: 1 | -1) => {
    const at: number[] = [];
    const uv: number[] = [];
    const index: number[] = [];
    for (const front of [1, -1]) {
      const first = at.length / 3;
      for (let j = 0; j <= ROUND; j++) {
        const t = (j / ROUND - 0.5) * Math.PI;
        const [ex, ey] = [side * a * Math.abs(Math.cos(t)) ** power, Math.sign(t) * b * Math.abs(Math.sin(t)) ** power];
        for (let i = 0; i <= OUT; i++) {
          const r = (i / OUT) ** 1.35;
          const [x, y] = [ex * r, ey * r];
          at.push(x, y, i === OUT ? 0 : front * height(x, y));
          uv.push(x / a / 2 + 0.5, y / b / 2 + 0.5);
          if (j === ROUND || i === OUT) continue;
          const p = first + j * (OUT + 1) + i;
          const q = p + OUT + 1;
          if (side * front > 0) index.push(p, p + 1, q, q, p + 1, q + 1);
          else index.push(p, q, p + 1, q, q + 1, p + 1);
        }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(at, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(index);
    g.computeVertexNormals();
    return g;
  };

  // the face of the cut: white-hot at its edge, deep blue inside
  const face: number[] = [];
  const color: number[] = [];
  const edge = new THREE.Color("#c9ecff").multiplyScalar(1.5);
  const deep = new THREE.Color("#0b46e8").multiplyScalar(0.75);
  const steps = 120;
  const rim = Array.from({ length: steps * 2 }, (_, i) => {
    const up = i < steps;
    const y = b * (1 - (2 * (up ? i : i - steps)) / steps) * (up ? 1 : -1);
    return [0, y, (up ? 1 : -1) * height(0, y)];
  });
  rim.forEach((p, i) => {
    const next = rim[(i + 1) % rim.length];
    const [p2, n2] = [p, next].map(([, y, z]) => [0, y * 0.9, z * 0.72]);
    face.push(...p2, ...p, ...next, ...p2, ...next, ...n2, 0, 0, 0, ...p2, ...n2);
    for (const c of [deep, edge, edge, deep, edge, deep, deep, deep, deep]) color.push(c.r, c.g, c.b);
  });
  const cut = new THREE.BufferGeometry();
  cut.setAttribute("position", new THREE.Float32BufferAttribute(face, 3));
  cut.setAttribute("color", new THREE.Float32BufferAttribute(color, 3));
  return { right: half(1), left: half(-1), cut };
}
