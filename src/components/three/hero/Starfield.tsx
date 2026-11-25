"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const vertex = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute vec3 aColor;
  uniform float uTime;
  uniform float uPixelRatio;
  varying vec3 vColor;
  varying float vTwinkle;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    vTwinkle = 0.55 + 0.45 * sin(uTime * (0.6 + aPhase * 0.8) + aPhase * 6.2831);
    vColor = aColor;
    gl_PointSize = aSize * uPixelRatio * (9.0 / -mv.z);
  }
`;

const fragment = /* glsl */ `
  varying vec3 vColor;
  varying float vTwinkle;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    a *= a * vTwinkle;
    gl_FragColor = vec4(vColor * a, a);
  }
`;

const NEBULA_FRAG = /* glsl */ `
  uniform vec3 uTint;
  varying vec2 vUv;
  void main() {
    vec2 p = vUv - 0.5;
    float purple = exp(-dot(p - vec2(-0.22, 0.12), p - vec2(-0.22, 0.12)) * 9.0);
    float blue = exp(-dot(p - vec2(0.25, -0.18), p - vec2(0.25, -0.18)) * 7.0);
    float tint = exp(-dot(p - vec2(-0.12, 0.0), p - vec2(-0.12, 0.0)) * 14.0);
    // linear values: they come out roughly 3x brighter after sRGB output, so keep them low
    vec3 col = vec3(0.022, 0.008, 0.065) * purple + vec3(0.005, 0.011, 0.05) * blue + uTint * tint * 0.02;
    gl_FragColor = vec4(col, 1.0);
  }
`;

/** Deep-space backdrop: a soft nebula wash plus twinkling stars at several depths for parallax. */
export function Starfield({ count = 1400, accent, still }: { count?: number; accent: string; still: boolean }) {
  const points = useRef<THREE.Points>(null);
  const nebulaTint = useRef(new THREE.Color(accent));

  const { geometry, material } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const size = new Float32Array(count);
    const phase = new Float32Array(count);
    const col = new Float32Array(count * 3);
    const palette = [new THREE.Color("#ffffff"), new THREE.Color("#c9c4ff"), new THREE.Color("#9fe9ff"), new THREE.Color("#ffd1f1")];
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rnd() - 0.5) * 34;
      pos[i * 3 + 1] = (rnd() - 0.5) * 20;
      pos[i * 3 + 2] = -3 - rnd() * 16;
      size[i] = 0.6 + Math.pow(rnd(), 6) * 3.2;
      phase[i] = rnd();
      const c = palette[Math.floor(rnd() * palette.length)];
      col.set([c.r, c.g, c.b], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
    g.setAttribute("aPhase", new THREE.BufferAttribute(phase, 1));
    g.setAttribute("aColor", new THREE.BufferAttribute(col, 3));
    const m = new THREE.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      uniforms: { uTime: { value: 0 }, uPixelRatio: { value: 1 } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return { geometry: g, material: m };
  }, [count]);

  const nebula = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
        fragmentShader: NEBULA_FRAG,
        uniforms: { uTint: { value: new THREE.Color(accent) } },
        depthWrite: false,
      }),
    // tint follows the accent per frame
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  useFrame((state, dt) => {
    material.uniforms.uTime.value = still ? 0 : state.clock.elapsedTime;
    material.uniforms.uPixelRatio.value = state.gl.getPixelRatio();
    nebulaTint.current.lerp(new THREE.Color(accent), 1 - Math.exp(-dt * 2));
    (nebula.uniforms.uTint.value as THREE.Color).copy(nebulaTint.current);
    if (points.current && !still) points.current.rotation.z = state.clock.elapsedTime * 0.004;
  });

  return (
    <>
      <mesh position={[0, 0, -20]} material={nebula}>
        <planeGeometry args={[70, 40]} />
      </mesh>
      <points ref={points} geometry={geometry} material={material} />
    </>
  );
}
