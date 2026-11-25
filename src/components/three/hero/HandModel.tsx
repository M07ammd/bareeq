"use client";

import type * as THREE from "three";
import type { HandGeometry } from "./useHandGeometry";

/**
 * The chrome hand. Its local origin is the tip of the raised index finger, so the rig can pivot and dock
 * icons exactly at the fingertip whatever the pose.
 */
export function HandModel({
  hand,
  materialRef,
}: {
  hand: HandGeometry;
  materialRef?: React.Ref<THREE.MeshPhysicalMaterial>;
}) {
  return (
    <mesh geometry={hand.geometry} position={[-hand.tip.x, -hand.tip.y, -hand.tip.z]}>
      {/* satin-polished chrome: metal is a mirror, so the studio environment does the work */}
      <meshPhysicalMaterial
        ref={materialRef}
        color="#e4e8f2"
        metalness={1}
        roughness={0.14}
        clearcoat={0.7}
        clearcoatRoughness={0.08}
        iridescence={0.32}
        iridescenceIOR={1.6}
        iridescenceThicknessRange={[200, 600]}
        envMapIntensity={1.3}
      />
    </mesh>
  );
}
