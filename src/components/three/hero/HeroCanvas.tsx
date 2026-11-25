"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";
import { StudioEnvironment } from "../ChromeMaterial";
import { ChromeStar } from "./ChromeStar";
import { HandModel } from "./HandModel";
import { LightBeams } from "./LightBeams";
import { PostFX } from "./PostFX";
import { RoomPortals, type Portal } from "./RoomPortals";
import { Starfield } from "./Starfield";
import { useHandGeometry } from "./useHandGeometry";

export type HeroCanvasProps = {
  portals: Portal[];
  activeIndex: number;
  hoveredIndex: number | null;
  onSelect: (index: number) => void;
  onHover: (index: number | null) => void;
  /** which side of a wide screen the hand stands on (the text takes the other) */
  side: "left" | "right";
  /** 0 at the top of the hero, 1 once it has scrolled away: drives the camera */
  scrollRef: React.RefObject<number>;
  /** element that receives pointer events (the hero section), so overlay text never blocks the scene */
  eventSource: React.RefObject<HTMLElement | null>;
  active: boolean;
  lite: boolean;
  still: boolean;
  onReady: () => void;
  onError: () => void;
};

const damp = THREE.MathUtils.damp;
/** the star floats just above the raised fingertip (rig origin = fingertip) */
const STAR = new THREE.Vector3(0, 0.62, 0.05);
const ENTRANCE_LIGHT = "#a66aff";

/**
 * Wide screens: hand and star beside the text. Tall screens: centred in the lower half, under the text.
 * Sizes come from the visible area, so one layout fits every screen.
 */
function useLayout(side: "left" | "right") {
  const viewport = useThree((s) => s.viewport);
  return useMemo(() => {
    const { width: w, height: h } = viewport;
    const wide = w / h > 1.05;
    const dirX = side === "right" ? 1 : -1;
    if (wide) {
      const scale = Math.min(h * 0.26, w * 0.16);
      return { wide, dirX, scale, anchor: new THREE.Vector3(dirX * w * 0.25, h * 0.02, 0) };
    }
    // phones: text owns the top of the first screen, the hand rises from the bottom edge
    const scale = Math.min(h * 0.13, w * 0.26);
    return { wide, dirX, scale, anchor: new THREE.Vector3(0, -h * 0.35, 0) };
  }, [viewport, side]);
}

function Scene(props: HeroCanvasProps & { bloom: boolean }) {
  const { portals, activeIndex, still, lite, scrollRef, onReady, side } = props;
  const hand = useHandGeometry(lite);
  const { anchor, scale, wide, dirX } = useLayout(side);
  const rig = useRef<THREE.Group>(null);
  const handPose = useRef<THREE.Group>(null);
  const intro = useRef(still ? 1 : 0);
  const selectedAt = useRef(-10);
  const light = portals[activeIndex]?.light ?? ENTRANCE_LIGHT;
  const rimLight = useRef<THREE.PointLight>(null);
  const lightColor = useMemo(() => new THREE.Color(), []);
  const scene = useThree((s) => s.scene);

  useEffect(() => {
    if (hand) onReady();
  }, [hand, onReady]);

  useEffect(() => {
    selectedAt.current = performance.now() / 1000;
  }, [activeIndex]);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const px = still ? 0 : state.pointer.x;
    const py = still ? 0 : state.pointer.y;
    const scroll = scrollRef.current ?? 0;

    if (hand) intro.current = Math.min(1, intro.current + dt / 1.6);
    const e = 1 - Math.pow(1 - intro.current, 3);

    const r = rig.current;
    if (r) {
      const bob = still ? 0 : Math.sin(t * 0.8) * 0.05;
      r.position.set(anchor.x, anchor.y + bob - (1 - e) * 0.6, anchor.z);
      r.scale.setScalar(scale * (0.9 + 0.1 * e));
      // the rig leans toward the cursor, pivoting on the fingertip
      r.rotation.y = damp(r.rotation.y, px * 0.22, 2.5, dt);
      r.rotation.x = damp(r.rotation.x, -py * 0.12, 2.5, dt);
    }

    const hp = handPose.current;
    if (hp) {
      // the finger reaches up toward the star each time a room is picked
      const since = performance.now() / 1000 - selectedAt.current;
      const reach = still ? 0 : Math.max(0, Math.sin(Math.min(1, since / 0.5) * Math.PI)) * 0.07;
      hp.position.y = reach;
      hp.rotation.z = -dirX * 0.06 + (still ? 0 : Math.sin(t * 0.5) * 0.02);
      hp.rotation.y = wide ? -dirX * 0.42 : -0.2;
      hp.rotation.x = -0.08;
    }

    // the studio turns with the cursor, so reflections slide across the chrome
    scene.environmentRotation.set(py * 0.45, -px * 0.8 + 0.4, 0);

    lightColor.set(light);
    if (rimLight.current) rimLight.current.color.lerp(lightColor, 1 - Math.exp(-dt * 4));

    // scroll story: dolly toward the star as the hero leaves
    const cam = state.camera;
    const focusX = anchor.x * scroll * 0.6;
    const focusY = (anchor.y + (STAR.y + 0.1) * scale) * scroll;
    cam.position.x = damp(cam.position.x, px * 0.25 + focusX, 2.2, dt);
    cam.position.y = damp(cam.position.y, py * 0.15 + focusY, 2.2, dt);
    cam.position.z = damp(cam.position.z, 7 - scroll * 2.6, 2.2, dt);
    cam.lookAt(focusX, focusY * 0.9, 0);
  });

  return (
    <>
      <color attach="background" args={["#05060f"]} />
      <Starfield count={lite ? 500 : 1400} accent={light} still={still} />
      <StudioEnvironment />
      <ambientLight intensity={0.15} />
      <directionalLight position={[-4, 5, 4]} intensity={1.4} />

      <group ref={rig}>
        <pointLight ref={rimLight} position={[0.3, 0.9, -0.6]} intensity={6} distance={4} color={light} />
        <group ref={handPose}>{hand && <HandModel hand={hand} />}</group>
        <LightBeams accent={light} origin={STAR} still={still} count={lite ? 4 : 9} />
        <group position={STAR}>
          <ChromeStar light={light} still={still} />
        </group>
        <RoomPortals
          portals={portals}
          center={STAR}
          activeIndex={activeIndex}
          hoveredIndex={props.hoveredIndex}
          ambientCount={lite ? 2 : 6}
          still={still}
          onSelect={props.onSelect}
          onHover={props.onHover}
        />
      </group>

      {props.bloom && <PostFX strength={0.7} />}
    </>
  );
}

/** The hero's single WebGL canvas. Loaded lazily (see HeroStage) and never rendered on the server. */
export default function HeroCanvas(props: HeroCanvasProps) {
  const [dpr, setDpr] = useState(props.lite ? 1 : 1.75);
  const [bloom, setBloom] = useState(!props.lite);
  const { onError } = props;

  return (
    <Canvas
      dpr={[1, dpr]}
      camera={{ position: [0, 0, 7], fov: 35, near: 0.1, far: 60 }}
      gl={{ antialias: props.lite, alpha: false, powerPreference: "high-performance" }}
      frameloop={props.active ? "always" : "never"}
      eventSource={props.eventSource as React.RefObject<HTMLElement>}
      eventPrefix="client"
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        gl.domElement.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          onError();
        });
      }}
      style={{ position: "absolute", inset: 0 }}
    >
      {/* adaptive quality: step resolution down first, then drop bloom */}
      <PerformanceMonitor
        onDecline={() => {
          setDpr((d) => {
            if (d > 1.01) return 1;
            setBloom(false);
            return d;
          });
        }}
      />
      <Suspense fallback={null}>
        <Scene {...props} bloom={bloom} />
      </Suspense>
    </Canvas>
  );
}
