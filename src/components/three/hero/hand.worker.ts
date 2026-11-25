/// <reference lib="webworker" />
/**
 * Builds the procedural hand mesh off the main thread so the page never stalls while it is sculpted.
 * Receives the grid step, posts back transferable typed arrays.
 */
import { buildHandMesh } from "./handGeometry";

self.onmessage = (event: MessageEvent<{ step: number }>) => {
  const mesh = buildHandMesh(event.data.step);
  (self as unknown as DedicatedWorkerGlobalScope).postMessage(mesh, [
    mesh.positions.buffer,
    mesh.normals.buffer,
    mesh.indices.buffer,
  ]);
};
