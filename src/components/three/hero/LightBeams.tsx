"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { glowTexture, starTexture } from "./textures";

const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform float uTime;
  uniform float uPhase;
  varying vec2 vUv;
  void main() {
    float along = pow(1.0 - vUv.y, 1.7);
    float across = pow(1.0 - abs(vUv.x - 0.5) * 2.0, 2.2);
    float flicker = 0.7 + 0.3 * sin(uTime * 1.3 + uPhase);
    float a = along * across * flicker * uOpacity;
    gl_FragColor = vec4(uColor * a, a);
  }
`;

const WHITE = new THREE.Color("#ffffff");

type Beam = { angle: number; width: number; length: number; phase: number };

/**
 * Light rays fanning out from the docked icon, plus a halo and the BAREEQ four-point star as a flare.
 * Everything is additive and tinted with the active service's accent.
 */
export function LightBeams({ accent, origin, still, count = 9 }: { accent: string; origin: THREE.Vector3; still: boolean; count?: number }) {
  const group = useRef<THREE.Group>(null);
  const flare = useRef<THREE.Sprite>(null);
  const halo = useRef<THREE.Sprite>(null);
  const target = useMemo(() => new THREE.Color(), []);
  const color = useRef(new THREE.Color(accent));

  const beams = useMemo<Beam[]>(
    () =>
      Array.from({ length: count }, (_, i) => ({
        angle: (i / count) * Math.PI * 2 + Math.sin(i * 12.9898) * 0.35,
        width: 0.14 + ((i * 7) % 5) * 0.05,
        length: 2.6 + ((i * 3) % 4) * 0.55,
        phase: i * 1.7,
      })),
    [count],
  );

  const materials = useMemo(
    () =>
      beams.map(
        (b) =>
          new THREE.ShaderMaterial({
            vertexShader: vertex,
            fragmentShader: fragment,
            uniforms: {
              uColor: { value: new THREE.Color(accent) },
              uOpacity: { value: 0.32 },
              uTime: { value: 0 },
              uPhase: { value: b.phase },
            },
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          }),
      ),
    // accent is applied per frame below; materials are built once
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [beams],
  );

  const geometries = useMemo(
    () =>
      beams.map((b) => {
        const g = new THREE.PlaneGeometry(b.width, b.length);
        g.translate(0, b.length / 2, 0);
        return g;
      }),
    [beams],
  );

  useFrame((state, dt) => {
    target.set(accent);
    color.current.lerp(target, 1 - Math.exp(-dt * 4));
    const t = still ? 0 : state.clock.elapsedTime;
    materials.forEach((m) => {
      (m.uniforms.uColor.value as THREE.Color).copy(color.current);
      m.uniforms.uTime.value = t;
    });
    if (group.current && !still) group.current.rotation.z = t * 0.05;
    if (flare.current) {
      (flare.current.material as THREE.SpriteMaterial).color.copy(color.current).lerp(WHITE, 0.55).multiplyScalar(3.2);
      (flare.current.material as THREE.SpriteMaterial).rotation = still ? 0 : Math.sin(t * 0.6) * 0.25;
      flare.current.scale.setScalar(0.62 + (still ? 0 : Math.sin(t * 2.1) * 0.05));
    }
    if (halo.current) (halo.current.material as THREE.SpriteMaterial).color.copy(color.current);
  });

  return (
    <group position={origin}>
      <group ref={group} position={[0, 0, -0.25]}>
        {beams.map((b, i) => (
          <mesh key={i} geometry={geometries[i]} material={materials[i]} rotation={[0, 0, b.angle]} />
        ))}
      </group>
      <sprite ref={halo} scale={2.2} position={[0, 0, -0.15]}>
        <spriteMaterial map={glowTexture()} transparent opacity={0.32} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
      <sprite ref={flare} position={[0.2, 0.22, 0.25]} scale={0.62}>
        <spriteMaterial map={starTexture()} transparent depthWrite={false} toneMapped={false} blending={THREE.AdditiveBlending} />
      </sprite>
    </group>
  );
}
