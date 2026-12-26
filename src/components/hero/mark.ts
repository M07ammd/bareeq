import * as THREE from "three";

type Part = { position: Float32Array; normal: Float32Array; index: Uint16Array };

/** The logo's B and star as numbers. Two scenes use them, so they are fetched once for the whole visit. */
let parts: Promise<Part[]> | null = null;

/** mark.pack is written by scripts/art/pack-mark.py: differences between neighbours, low bytes first, gzipped. */
async function unpack(): Promise<Part[]> {
  const packed = await fetch("/hero/core/mark.pack");
  if (!packed.ok || !packed.body) throw new Error("the logo's shape did not load");
  const data = new Uint8Array(await new Response(packed.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer());
  const view = new DataView(data.buffer);
  let at = 0;
  /** `count` whole numbers of two bytes, each one added to the one before it. */
  const two = (count: number, lanes: number, put: (i: number, lane: number, value: number) => void) => {
    const all = count * lanes;
    for (let lane = 0; lane < lanes; lane++)
      for (let i = 0, sum = 0; i < count; i++) {
        const k = at + lane * count + i;
        sum = (sum + (data[k] | (data[k + all] << 8))) & 0xffff;
        put(i, lane, sum);
      }
    at += all * 2;
  };
  return [0, 1].map(() => {
    const points = view.getUint32(at, true);
    const faces = view.getUint32(at + 4, true);
    at += 8;
    const position = new Float32Array(points * 3);
    const normal = new Float32Array(points * 3);
    const index = new Uint16Array(faces * 3);
    two(points, 3, (i, lane, value) => (position[i * 3 + lane] = (value << 16) >> 16));
    for (let lane = 0; lane < 3; lane++) for (let i = 0, sum = 0; i < points; i++) normal[i * 3 + lane] = (((sum = (sum + data[at++]) & 0xff) << 24) >> 24) / 127;
    two(faces * 3, 1, (i, _, value) => (index[i] = value));
    return { position, normal, index };
  });
}

/** The B and the star, centred. Each call gives new geometries, for the caller to change and to free. */
export async function readMark(): Promise<{ b: THREE.BufferGeometry; star: THREE.BufferGeometry }> {
  parts ??= unpack().catch((error) => {
    parts = null;
    throw error;
  });
  const [b, star] = (await parts).map(({ position, normal, index }) => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(position.slice(), 3));
    geometry.setAttribute("normal", new THREE.BufferAttribute(normal, 3));
    geometry.setIndex(new THREE.BufferAttribute(index, 1));
    geometry.center();
    geometry.computeBoundingBox();
    return geometry;
  });
  return { b, star };
}
