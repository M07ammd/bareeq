"use client";

import { useEffect, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";

/**
 * A short post chain: render, high-threshold bloom (HDR glints, the lit icon and the star flare only), then ACES tone mapping
 * and sRGB output. Uses three's own passes, so no extra dependency. Desktop only; phones render directly.
 */
export function PostFX({ strength = 0.85 }: { strength?: number }) {
  const { gl, scene, camera, size } = useThree();

  const { composer, bloom } = useMemo(() => {
    const c = new EffectComposer(gl);
    c.addPass(new RenderPass(scene, camera));
    const b = new UnrealBloomPass(new THREE.Vector2(256, 256), strength, 0.4, 2.6);
    c.addPass(b);
    c.addPass(new OutputPass());
    return { composer: c, bloom: b };
  }, [gl, scene, camera, strength]);

  useEffect(() => {
    composer.setPixelRatio(gl.getPixelRatio());
    composer.setSize(size.width, size.height);
    bloom.resolution.set(size.width / 2, size.height / 2);
  }, [composer, bloom, gl, size]);

  useEffect(() => () => composer.dispose(), [composer]);

  // priority 1 takes over rendering from R3F
  useFrame((_, dt) => composer.render(dt), 1);
  return null;
}
