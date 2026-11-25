"use client";

import { useEffect, useState } from "react";
import * as THREE from "three";
import { buildHandMesh, type HandMesh } from "./handGeometry";

export type HandGeometry = { geometry: THREE.BufferGeometry; tip: THREE.Vector3 };

const toGeometry = (mesh: HandMesh): HandGeometry => {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(mesh.positions, 3));
  geometry.setAttribute("normal", new THREE.BufferAttribute(mesh.normals, 3));
  geometry.setIndex(new THREE.BufferAttribute(mesh.indices, 1));
  geometry.computeBoundingSphere();
  return { geometry, tip: new THREE.Vector3(...mesh.tip) };
};

/**
 * Sculpts the hand in a Web Worker (finer mesh on capable devices). If workers are unavailable it falls back
 * to the coarse mesh on the main thread once the browser is idle.
 */
export function useHandGeometry(lite: boolean) {
  const [hand, setHand] = useState<HandGeometry | null>(null);

  useEffect(() => {
    let cancelled = false;
    let built: HandGeometry | null = null;
    const step = lite ? 0.018 : 0.0125;
    const deliver = (mesh: HandMesh) => {
      if (cancelled) return;
      built = toGeometry(mesh);
      setHand(built);
    };

    let worker: Worker | null = null;
    try {
      worker = new Worker(new URL("./hand.worker.ts", import.meta.url), { type: "module" });
      worker.onmessage = (e: MessageEvent<HandMesh>) => deliver(e.data);
      worker.onerror = () => deliver(buildHandMesh(0.018));
      worker.postMessage({ step });
    } catch {
      const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 1));
      idle(() => deliver(buildHandMesh(0.018)));
    }

    return () => {
      cancelled = true;
      worker?.terminate();
      built?.geometry.dispose();
    };
  }, [lite]);

  return hand;
}
