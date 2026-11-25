"use client";

import { useMemo, useRef } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { AMBIENT_ICONS, type HeroIconKey } from "./iconPaths";
import { glowTexture, iconTexture } from "./textures";

export type Portal = { id: string; icon: HeroIconKey; light: string };

type Props = {
  portals: Portal[];
  /** the star the portals circle (rig space) */
  center: THREE.Vector3;
  activeIndex: number;
  hoveredIndex: number | null;
  ambientCount: number;
  still: boolean;
  onSelect: (index: number) => void;
  onHover: (index: number | null) => void;
};

const damp = THREE.MathUtils.damp;
const UP = new THREE.Vector3(0, 1, 0);
const WHITE = new THREE.Color("#ffffff");

/**
 * Glass tiles orbiting the star, one per room of the universe. The selected room's tile swings to the front
 * and a filament of light joins it to the star; smaller unlabelled tiles drift further out for depth.
 */
export function RoomPortals({ portals, center, activeIndex, hoveredIndex, ambientCount, still, onSelect, onHover }: Props) {
  const groups = useRef<(THREE.Group | null)[]>([]);
  const tileMats = useRef<(THREE.MeshPhysicalMaterial | null)[]>([]);
  const iconMats = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const halos = useRef<(THREE.Sprite | null)[]>([]);
  const ambient = useRef<(THREE.Group | null)[]>([]);
  const filament = useRef<THREE.Mesh>(null);
  const filamentMat = useRef<THREE.MeshBasicMaterial>(null);
  const lights = useMemo(() => portals.map((p) => new THREE.Color(p.light)), [portals]);
  const glow = useMemo(() => glowTexture(), []);
  const ambientIcons = AMBIENT_ICONS.slice(0, ambientCount);
  const spin = useRef(0);
  const tmp = useMemo(() => new THREE.Vector3(), []);
  const dir = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, dt) => {
    const t = still ? 0 : state.clock.elapsedTime;
    const n = portals.length;
    // rotate the ring so the active tile settles at the front (angle -PI/2 + a little to the side)
    const want = -Math.PI / 2 - 0.55 - (activeIndex / n) * Math.PI * 2;
    spin.current = still ? want : damp(spin.current, want, 2.2, dt);

    portals.forEach((_, i) => {
      const g = groups.current[i];
      if (!g) return;
      const active = i === activeIndex;
      const hovered = i === hoveredIndex;
      const a = spin.current + (i / n) * Math.PI * 2;
      tmp.set(
        center.x + Math.cos(a) * 1.0,
        center.y - 0.12 + Math.sin(a) * 0.36 + Math.sin(t * 1.1 + i) * 0.025,
        center.z - Math.sin(a) * 0.55,
      );
      g.position.copy(tmp);
      const s = active ? 0.36 : hovered ? 0.31 : 0.26;
      g.scale.setScalar(still ? s : damp(g.scale.x, s, 6, dt));
      g.rotation.y = damp(g.rotation.y, active ? 0 : Math.sin(t * 0.5 + i) * 0.3 - Math.cos(a) * 0.4, 3, dt);

      const lit = active ? 1 : hovered ? 0.6 : 0.12;
      const tm = tileMats.current[i];
      if (tm) tm.emissiveIntensity = damp(tm.emissiveIntensity, lit * 0.5, 6, dt);
      const im = iconMats.current[i];
      if (im) im.color.copy(WHITE).lerp(lights[i], active ? 0.2 : 0.5).multiplyScalar(active ? 3.2 : hovered ? 1.8 : 1);
      const h = halos.current[i];
      if (h) {
        const hm = h.material as THREE.SpriteMaterial;
        hm.opacity = damp(hm.opacity, lit * 0.8, 6, dt);
      }
    });

    // filament from the star to the active tile
    const ag = groups.current[activeIndex];
    const f = filament.current;
    if (ag && f) {
      dir.subVectors(ag.position, center);
      const len = dir.length();
      f.position.copy(center).addScaledVector(dir, 0.5);
      f.quaternion.setFromUnitVectors(UP, dir.normalize());
      f.scale.set(1, len, 1);
      if (filamentMat.current) {
        filamentMat.current.color.copy(lights[activeIndex]).multiplyScalar(2.4);
        filamentMat.current.opacity = 0.55 + (still ? 0 : Math.sin(t * 3) * 0.15);
      }
    }

    ambientIcons.forEach((_, i) => {
      const g = ambient.current[i];
      if (!g) return;
      const a = (i / ambientIcons.length) * Math.PI * 2 - t * 0.05;
      g.position.set(center.x + Math.cos(a) * 1.75, center.y - 0.5 + Math.sin(a) * 0.95, center.z - 0.6 + Math.sin(a * 2 + i) * 0.3);
      g.rotation.y = Math.sin(t * 0.3 + i) * 0.4;
    });
  });

  const over = (i: number) => (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    onHover(i);
    document.body.style.cursor = "pointer";
  };
  const out = () => {
    onHover(null);
    document.body.style.cursor = "";
  };
  const click = (i: number) => (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelect(i);
  };

  return (
    <group>
      <mesh ref={filament}>
        <cylinderGeometry args={[0.006, 0.006, 1, 6, 1, true]} />
        <meshBasicMaterial ref={filamentMat} transparent depthWrite={false} toneMapped={false} blending={THREE.AdditiveBlending} />
      </mesh>

      {portals.map((p, i) => (
        <group key={p.id} ref={(el) => void (groups.current[i] = el)} scale={0.26}>
          <sprite ref={(el) => void (halos.current[i] = el)} scale={2.6} position={[0, 0, -0.2]}>
            <spriteMaterial map={glow} color={p.light} transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} />
          </sprite>
          <RoundedBox args={[1, 1, 0.2]} radius={0.2} smoothness={4} onPointerOver={over(i)} onPointerOut={out} onClick={click(i)}>
            <meshPhysicalMaterial
              ref={(el) => void (tileMats.current[i] = el)}
              color="#1d2046"
              emissive={p.light}
              emissiveIntensity={0.05}
              metalness={0.5}
              roughness={0.16}
              clearcoat={1}
              clearcoatRoughness={0.05}
              iridescence={0.6}
              envMapIntensity={1.4}
            />
          </RoundedBox>
          <mesh position={[0, 0, 0.11]}>
            <planeGeometry args={[0.78, 0.78]} />
            <meshBasicMaterial ref={(el) => void (iconMats.current[i] = el)} map={iconTexture(p.icon)} transparent depthWrite={false} toneMapped={false} />
          </mesh>
        </group>
      ))}

      {ambientIcons.map((icon, i) => (
        <group key={icon} ref={(el) => void (ambient.current[i] = el)} scale={0.17}>
          <RoundedBox args={[1, 1, 0.2]} radius={0.2} smoothness={3}>
            <meshPhysicalMaterial color="#191b3a" metalness={0.5} roughness={0.25} clearcoat={1} envMapIntensity={0.9} />
          </RoundedBox>
          <mesh position={[0, 0, 0.11]}>
            <planeGeometry args={[0.74, 0.74]} />
            <meshBasicMaterial map={iconTexture(icon)} transparent opacity={0.5} depthWrite={false} toneMapped={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
