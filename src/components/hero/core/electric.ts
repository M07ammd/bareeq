import * as THREE from "three";

/** Light that is added to whatever is behind the canvas and never covers it (alpha stays as it is). */
export const LIGHT = {
  transparent: true,
  depthWrite: false,
  blending: THREE.CustomBlending,
  blendEquation: THREE.AddEquation,
  blendSrc: THREE.SrcAlphaFactor,
  blendDst: THREE.OneFactor,
  blendSrcAlpha: THREE.ZeroFactor,
  blendDstAlpha: THREE.OneFactor,
  toneMapped: false,
} as const;

const SEGMENTS = 22;
const LINES = 3; // the bolt itself and two side branches
const tmp = { a: new THREE.Vector3(), b: new THREE.Vector3(), side: new THREE.Vector3(), eye: new THREE.Vector3() };

/** One lightning bolt between two points. It redraws itself a few times while it lives, like a real arc. */
class Bolt {
  readonly mesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  private readonly pos = new Float32Array(LINES * (SEGMENTS + 1) * 2 * 3);
  private readonly from = new THREE.Vector3();
  private readonly to = new THREE.Vector3();
  private left = 0;
  private life = 1;
  private next = 0;
  private width = 0.1;
  private wild = 0.2;

  constructor() {
    const side: number[] = [];
    const index: number[] = [];
    for (let l = 0; l < LINES; l++)
      for (let i = 0; i <= SEGMENTS; i++) {
        const v = (l * (SEGMENTS + 1) + i) * 2;
        side.push(-1, l ? 0.5 : 1, 1, l ? 0.5 : 1);
        if (i < SEGMENTS) index.push(v, v + 1, v + 2, v + 1, v + 3, v + 2);
      }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    geometry.setAttribute("aSide", new THREE.Float32BufferAttribute(side, 2));
    geometry.setIndex(index);
    const material = new THREE.ShaderMaterial({
      ...LIGHT,
      depthTest: false,
      side: THREE.DoubleSide,
      uniforms: { uPower: { value: 0 } },
      vertexShader: "attribute vec2 aSide; varying vec2 vSide; void main(){ vSide = aSide; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }",
      fragmentShader: `varying vec2 vSide; uniform float uPower;
        void main(){ float d = abs(vSide.x); float core = smoothstep(.16, .02, d), glow = pow(1. - d, 3.);
          gl_FragColor = vec4((vec3(.9,.97,1.) * core * 1.6 + vec3(.2,.55,1.) * glow * .75) * uPower * vSide.y, 1.); }`,
    });
    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.frustumCulled = false;
    this.mesh.visible = false;
    this.mesh.renderOrder = 20;
  }

  get free() {
    return this.left <= 0;
  }

  strike(from: THREE.Vector3, to: THREE.Vector3, life: number, width: number, wild: number) {
    this.from.copy(from);
    this.to.copy(to);
    this.left = this.life = life;
    this.width = width;
    this.wild = wild;
    this.next = 0;
  }

  update(dt: number, camera: THREE.Camera) {
    if (this.left <= 0) return;
    this.left -= dt;
    this.next -= dt;
    this.mesh.visible = this.left > 0;
    if (!this.mesh.visible) return;
    if (this.next <= 0) {
      this.next = 0.045 + Math.random() * 0.03;
      this.draw(camera);
    }
    this.mesh.material.uniforms.uPower.value = Math.min(1, (this.left / this.life) * 1.8) * (0.65 + Math.random() * 0.35);
  }

  private draw(camera: THREE.Camera) {
    const main = this.jagged(this.from, this.to, this.wild);
    this.write(0, main, this.width, camera);
    for (let l = 1; l < LINES; l++) {
      const start = main[4 + Math.floor(Math.random() * (SEGMENTS - 8))];
      const reach = this.from.distanceTo(this.to) * (0.18 + Math.random() * 0.2);
      const end = tmp.b.copy(this.to).sub(this.from).normalize().multiplyScalar(reach * 0.7).add(start);
      end.x += (Math.random() - 0.5) * reach * 1.4;
      end.y += (Math.random() - 0.5) * reach * 1.4;
      this.write(l, this.jagged(start, end.clone(), this.wild * 0.5), this.width * 0.55, camera);
    }
    this.mesh.geometry.attributes.position.needsUpdate = true;
  }

  private jagged(from: THREE.Vector3, to: THREE.Vector3, wild: number) {
    const long = from.distanceTo(to);
    // a slow bend and a fast shake, both still at the two ends
    const bend = [0, 1, 2].map(() => (Math.random() - 0.5) * wild * long * 0.9);
    let drift = [0, 0, 0];
    return Array.from({ length: SEGMENTS + 1 }, (_, i) => {
      const t = i / SEGMENTS;
      const hold = Math.sin(Math.PI * t);
      drift = drift.map((d) => d * 0.72 + (Math.random() - 0.5) * wild * long * 0.3);
      return new THREE.Vector3().lerpVectors(from, to, t).add(tmp.a.set((bend[0] + drift[0]) * hold, (bend[1] + drift[1]) * hold, (bend[2] + drift[2]) * hold));
    });
  }

  private write(line: number, points: THREE.Vector3[], width: number, camera: THREE.Camera) {
    points.forEach((p, i) => {
      const along = tmp.a.copy(points[Math.min(SEGMENTS, i + 1)]).sub(points[Math.max(0, i - 1)]);
      tmp.side.crossVectors(along, tmp.eye.copy(camera.position).sub(p)).normalize().multiplyScalar(width * (line ? 1 - i / SEGMENTS : 1));
      const o = (line * (SEGMENTS + 1) + i) * 6;
      this.pos.set([p.x - tmp.side.x, p.y - tmp.side.y, p.z - tmp.side.z, p.x + tmp.side.x, p.y + tmp.side.y, p.z + tmp.side.z], o);
    });
  }
}

/** A few bolts that are used again and again. */
export class Bolts {
  private readonly all = Array.from({ length: 10 }, () => new Bolt());
  constructor(scene: THREE.Object3D) {
    for (const bolt of this.all) scene.add(bolt.mesh);
  }
  strike(from: THREE.Vector3, to: THREE.Vector3, { life = 0.35, width = 0.1, wild = 0.2 } = {}) {
    this.all.find((bolt) => bolt.free)?.strike(from, to, life, width, wild);
  }
  update(dt: number, camera: THREE.Camera) {
    for (const bolt of this.all) bolt.update(dt, camera);
  }
}

/** A cable of light lying on the board: three woven strands, dead until the current reaches them. */
export function cable(points: [number, number][], width: number) {
  const curve = new THREE.CatmullRomCurve3(points.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, "centripetal");
  const N = 56;
  const dots = curve.getSpacedPoints(N);
  const long = curve.getLength();
  const pos: number[] = [];
  const uv: number[] = [];
  const index: number[] = [];
  dots.forEach((p, i) => {
    const t = curve.getTangentAt(i / N);
    pos.push(p.x - t.z * width, 0, p.z + t.x * width, p.x + t.z * width, 0, p.z - t.x * width);
    uv.push((i / N) * long, -1, (i / N) * long, 1);
    if (i < N) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(index);
  const uniforms = { uTime: { value: 0 }, uHead: { value: 0 }, uLong: { value: long }, uPower: { value: 1 }, uSurge: { value: 0 } };
  const material = new THREE.ShaderMaterial({
    ...LIGHT,
    side: THREE.DoubleSide,
    uniforms,
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `varying vec2 vUv; uniform float uTime, uHead, uLong, uPower, uSurge;
      float strand(float at){ float d = abs(vUv.y - at); return smoothstep(.085, .015, d) + .28 * exp(-d * d * 26.); }
      void main(){
        float s = vUv.x, live = smoothstep(0., .12, uHead * (uLong + .2) - s);
        float woven = strand(.42 * sin(s * 3.1 + uTime * .7)) + strand(.42 * sin(s * 3.1 + 2.1 + uTime * .7)) + strand(.42 * sin(s * 3.1 + 4.2 + uTime * .7));
        float pulse = exp(-pow(fract(s * .22 - uTime * .42) - .5, 2.) * 130.) * 1.6 + uSurge * exp(-pow((s / uLong) - (1. - uSurge) * 1.3, 2.) * 30.) * 4.;
        float tip = exp(-pow(uHead * (uLong + .2) - s, 2.) * 16.) * step(uHead, .995) * 3.;
        float edge = 1. - smoothstep(.75, 1., abs(vUv.y));
        vec3 on = mix(vec3(.16, .5, 1.), vec3(.75, .92, 1.), clamp(pulse * .4 + tip * .3, 0., 1.)) * (.62 + pulse + tip) * live * uPower;
        vec3 off = vec3(.05, .075, .12) * (1. - live);
        gl_FragColor = vec4(woven * (on + off) * edge, 1.);
      }`,
  });
  return { mesh: new THREE.Mesh(geometry, material), uniforms };
}
