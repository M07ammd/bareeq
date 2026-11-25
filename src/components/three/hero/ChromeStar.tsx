"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/**
 * The four-point star from the BAREEQ logo, built from code: a 2D outline with concave sides, extruded with
 * a deep rounded bevel so it reads as puffy liquid chrome. Two materials, per the live-3D guide: an
 * iridescent satin face and a mirror-polished edge, because edges are where the light lives.
 */
function starGeometry() {
  const R = 1;
  const c = 0.13; // how far the concave sides pull toward the centre
  const s = new THREE.Shape();
  s.moveTo(0, R);
  s.quadraticCurveTo(c, c, R * 0.82, 0);
  s.quadraticCurveTo(c, -c, 0, -R);
  s.quadraticCurveTo(-c, -c, -R * 0.82, 0);
  s.quadraticCurveTo(-c, c, 0, R);
  const g = new THREE.ExtrudeGeometry(s, {
    depth: 0.16,
    curveSegments: 64,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.075,
    bevelSegments: 10,
  });
  g.center();
  g.computeVertexNormals();
  return g;
}

export function ChromeStar({ light, still, size = 0.34 }: { light: string; still: boolean; size?: number }) {
  const mesh = useRef<THREE.Mesh>(null);
  const geometry = useMemo(starGeometry, []);
  const target = useMemo(() => new THREE.Color(), []);

  const [face, edge] = useMemo(
    () => [
      new THREE.MeshPhysicalMaterial({
        color: "#dfe3ee",
        metalness: 1,
        roughness: 0.2,
        iridescence: 0.85,
        iridescenceIOR: 1.8,
        iridescenceThicknessRange: [220, 680],
        envMapIntensity: 1.5,
        emissive: new THREE.Color(light),
        emissiveIntensity: 0.06,
      }),
      new THREE.MeshPhysicalMaterial({
        color: "#f1f3f8",
        metalness: 1,
        roughness: 0.04,
        clearcoat: 1,
        clearcoatRoughness: 0.02,
        envMapIntensity: 1.8,
      }),
    ],
    // created once; the light colour is eased per frame below
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  useFrame((state, dt) => {
    const m = mesh.current;
    if (!m) return;
    const t = state.clock.elapsedTime;
    target.set(light);
    face.emissive.lerp(target, 1 - Math.exp(-dt * 4));
    if (still) {
      m.rotation.set(0, 0.35, 0);
      return;
    }
    // a slow turn, a lean toward the cursor and a soft breathing scale
    m.rotation.y = t * 0.45 + state.pointer.x * 0.5;
    m.rotation.x = THREE.MathUtils.damp(m.rotation.x, -state.pointer.y * 0.35, 3, dt);
    m.rotation.z = Math.sin(t * 0.7) * 0.06;
    m.scale.setScalar(size * (1 + Math.sin(t * 1.4) * 0.02));
  });

  return <mesh ref={mesh} geometry={geometry} material={[face, edge]} scale={size} />;
}
