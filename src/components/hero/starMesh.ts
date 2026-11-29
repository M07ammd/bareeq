/**
 * The hero star model: loading and shading for public/models/chrome_star.web.glb (a lightened copy of
 * chrome_star.glb, made with vertex clustering so it loads quickly; the original file is untouched).
 *
 * Rendered with plain WebGL (no three.js): the GLB is a single mesh with positions, normals and 16-bit
 * indices, so it is parsed directly here.
 */

export const STAR_MODEL_URL = "/models/chrome_star.web.glb";

export type StarMesh = { positions: Float32Array; normals: Float32Array; indices: Uint16Array | Uint32Array };

/** Minimal GLB reader for a single-primitive mesh (POSITION, NORMAL, indices). */
export async function loadStarMesh(url = STAR_MODEL_URL): Promise<StarMesh> {
  const buf = await (await fetch(url)).arrayBuffer();
  const view = new DataView(buf);
  if (view.getUint32(0, true) !== 0x46546c67) throw new Error("not a GLB");
  const jsonLen = view.getUint32(12, true);
  const json = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 20, jsonLen)));
  const binStart = 20 + jsonLen + 8;
  const prim = json.meshes[0].primitives[0];
  const read = (i: number) => {
    const a = json.accessors[i];
    const bv = json.bufferViews[a.bufferView];
    const offset = binStart + (bv.byteOffset ?? 0) + (a.byteOffset ?? 0);
    const n = a.type === "VEC3" ? 3 : 1;
    if (a.componentType === 5126) return new Float32Array(buf, offset, a.count * n);
    if (a.componentType === 5123) return new Uint16Array(buf, offset, a.count * n);
    return new Uint32Array(buf, offset, a.count * n);
  };
  return {
    positions: read(prim.attributes.POSITION) as Float32Array,
    normals: read(prim.attributes.NORMAL) as Float32Array,
    indices: read(prim.indices) as Uint16Array | Uint32Array,
  };
}

export const MESH_VERTEX = /* glsl */ `
attribute vec3 aPos;
attribute vec3 aNormal;
uniform mat4 uModel;
uniform mat4 uProj;
uniform vec3 uCam;
varying vec3 vNormal;
varying vec3 vWorld;
void main() {
  vec4 w = uModel * vec4(aPos, 1.0);
  vWorld = w.xyz;
  vNormal = mat3(uModel) * aNormal;
  gl_Position = uProj * vec4(w.xyz - uCam, 1.0);
}
`;

/**
 * Liquid glass with a chrome reflection, tuned to match public/hero/star.webp: a dark, cool interior,
 * reflections and edges carrying the brightness, a slight prism split and the model's iridescence.
 */
export const MESH_FRAGMENT = /* glsl */ `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform float uTime;
uniform float uSpin;
uniform vec3 uCam;
varying vec3 vNormal;
varying vec3 vWorld;

const vec3 ICE = vec3(0.4, 0.78, 1.0);
const vec3 ELECTRIC = vec3(0.086, 0.467, 1.0);

mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

// a dark studio: white strips, a horizon line, cool fill and a little ice blue
vec3 env(vec3 d) {
  d.xz *= rot(uTime * 0.08 + uSpin * 0.6);
  float y = d.y;
  vec3 c = mix(vec3(0.006, 0.008, 0.016), vec3(0.03, 0.045, 0.08), smoothstep(-0.4, 0.8, y));
  c += vec3(1.5) * exp(-abs(y - 0.03) * 34.0);
  c += vec3(2.4) * smoothstep(0.6, 0.85, y) * (1.0 - smoothstep(0.25, 0.6, abs(d.x)));
  c += vec3(2.0, 2.05, 2.2) * (1.0 - smoothstep(0.0, 0.07, abs(d.x + 0.66))) * (1.0 - smoothstep(0.3, 0.8, abs(y)));
  c += vec3(1.6, 1.7, 1.9) * (1.0 - smoothstep(0.0, 0.05, abs(d.x - 0.72))) * (1.0 - smoothstep(0.2, 0.7, abs(y - 0.2)));
  c += ICE * smoothstep(0.7, 0.98, -d.z) * 0.12;
  c += ELECTRIC * smoothstep(-0.2, -0.9, y) * 0.35;
  return c;
}

vec3 aces(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }

void main() {
  vec3 n = normalize(vNormal);
  vec3 rd = normalize(vWorld - uCam);
  if (dot(n, rd) > 0.0) n = -n;
  float ndv = clamp(dot(n, -rd), 0.0, 1.0);
  float fres = 0.06 + 0.94 * pow(1.0 - ndv, 4.0);
  vec3 refl = env(reflect(rd, n));
  vec3 refr = vec3(
    env(refract(rd, n, 1.0 / 1.42)).r,
    env(refract(rd, n, 1.0 / 1.45)).g,
    env(refract(rd, n, 1.0 / 1.49)).b
  );
  vec3 col = mix(refr * vec3(0.55, 0.62, 0.74), refl, fres);
  // the model's iridescence (KHR_materials_iridescence ~0.8): a thin-film shimmer on grazing angles
  vec3 film = 0.5 + 0.5 * cos(6.2831 * (fres * 1.2 + n.y * 0.2 + vec3(0.0, 0.33, 0.67)));
  col *= mix(vec3(1.0), film * 1.25, 0.28 * smoothstep(0.1, 0.8, 1.0 - ndv));
  // neon edge glow along the silhouette
  col += vec3(0.78, 0.9, 1.0) * pow(1.0 - ndv, 4.0) * 2.8;
  gl_FragColor = vec4(pow(aces(col * 1.1), vec3(1.0 / 2.2)), 1.0);
}
`;
