/**
 * "The liquid idea": a ray-marched liquid-metal mass that crystallises into the BAREEQ four-point star.
 *
 * Everything is computed per pixel: the shape (signed distance fields), the studio it reflects, the thin-film
 * iridescence, the glint and the dust. No meshes, textures or models are downloaded.
 *
 * Uniforms
 *   uTime    seconds (frozen when reduced motion is on)
 *   uRes     canvas size in pixels
 *   uForm    0 = liquid idea, 1 = finished star
 *   uPull    where the cursor is, relative to the object (-1..1), the liquid reaches toward it
 *   uReach   0..1, how strongly the liquid reaches (0 when the cursor is away)
 *   uEnv     studio rotation driven by the cursor, so reflections slide over the metal
 *   uGlint   0..1 progress of the light sweep when the star locks in, <0 when idle
 */

export const VERTEX = /* glsl */ `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

export const FRAGMENT = /* glsl */ `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform float uTime;
uniform vec2 uRes;
uniform float uForm;
uniform vec2 uPull;
uniform float uReach;
uniform vec2 uEnv;
uniform float uGlint;

const float PI = 3.14159265;

mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

float smin(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * k * 0.25;
}

// four-point star outline (after Inigo Quilez's sdStar, n = 4)
float sdStar4(vec2 p, float r, float m) {
  float an = PI / 4.0;
  float en = PI / m;
  vec2 acs = vec2(cos(an), sin(an));
  vec2 ecs = vec2(cos(en), sin(en));
  float bn = mod(atan(p.x, p.y), 2.0 * an) - an;
  p = length(p) * vec2(cos(bn), abs(sin(bn)));
  p -= r * acs;
  p += ecs * clamp(-dot(p, ecs), 0.0, r * acs.y / ecs.y);
  return length(p) * sign(p.x);
}

float liquid(vec3 p) {
  float t = uTime;
  // a horizontal, slightly tilted mass, like a drop of metal caught mid-flow
  p.xy *= rot(0.22 + sin(t * 0.21) * 0.08);
  vec3 q = p * vec3(0.9, 0.98, 1.0);
  vec3 c1 = vec3(sin(t * 0.53) * 0.16, cos(t * 0.41) * 0.1, sin(t * 0.67) * 0.12);
  vec3 c2 = vec3(0.46 + cos(t * 0.47 + 1.0) * 0.12, sin(t * 0.59 + 2.0) * 0.16, cos(t * 0.37) * 0.14);
  vec3 c3 = vec3(-0.5 + sin(t * 0.38 + 4.0) * 0.12, cos(t * 0.52 + 1.0) * 0.18, sin(t * 0.44 + 3.0) * 0.12);
  vec3 c5 = vec3(sin(t * 0.31 + 2.5) * 0.3, -0.22 + cos(t * 0.43) * 0.08, 0.18);
  vec3 c4 = vec3(uPull * 0.62, 0.22);
  float d = length(q - c1) - 0.44;
  d = smin(d, length(q - c2) - 0.3, 0.34);
  d = smin(d, length(q - c3) - 0.27, 0.34);
  d = smin(d, length(q - c5) - 0.22, 0.3);
  d = smin(d, length(p - c4) - 0.05 - 0.12 * uReach, 0.42);
  // flowing surface: two scales of ripples travelling in different directions
  d += 0.035 * sin(3.6 * p.x + t * 1.1) * sin(4.1 * p.y - t * 0.8) * sin(3.3 * p.z + t * 1.3);
  d += 0.012 * sin(9.0 * p.x - t * 1.7 + 3.0 * p.y) * sin(8.0 * p.z + t * 1.2);
  return d * 0.85;
}

float star(vec3 p) {
  // sway rather than spin, so the star face (the logo) always stays readable
  p.xz *= rot(sin(uTime * 0.6) * 0.5 + uPull.x * 0.45);
  p.yz *= rot(-uPull.y * 0.3);
  // needle-sharp points, the vertical pair stretched longer (the glass star reference)
  vec2 sp = vec2(p.x * 1.08, p.y * 0.74);
  float d2 = sdStar4(sp, 0.86, 2.1) * 0.78;
  // thick in the heart, blade-thin at the tips
  float th = 0.13 * (1.0 - smoothstep(0.0, 0.55, length(sp))) + 0.012;
  vec2 w = vec2(d2, abs(p.z) - th);
  return min(max(w.x, w.y), 0.0) + length(max(w, 0.0)) - 0.035;
}

const float SCALE = 1.32; // larger = smaller object in frame

float map(vec3 p) {
  p *= SCALE;
  float f = smoothstep(0.0, 1.0, uForm);
  float d;
  if (f <= 0.001) d = liquid(p);
  else if (f >= 0.999) d = star(p);
  else d = mix(liquid(p), star(p), f);
  return d / SCALE;
}

vec3 calcNormal(vec3 p) {
  const vec2 k = vec2(1.0, -1.0);
  const float e = 0.0015;
  return normalize(k.xyy * map(p + k.xyy * e) + k.yyx * map(p + k.yyx * e) +
                   k.yxy * map(p + k.yxy * e) + k.xxx * map(p + k.xxx * e));
}

// the studio the metal reflects: deep navy room, white key, ice and electric strips, and the energy beam
const vec3 ELECTRIC = vec3(0.086, 0.467, 1.0);
const vec3 ICE = vec3(0.4, 0.78, 1.0);
vec3 env(vec3 d) {
  d.xz *= rot(uEnv.x + 0.35);
  d.yz *= rot(uEnv.y);
  float y = d.y;
  vec3 sky = mix(vec3(0.008, 0.014, 0.035), vec3(0.02, 0.05, 0.13), smoothstep(0.0, 0.7, y));
  vec3 ground = mix(vec3(0.003, 0.004, 0.009), vec3(0.01, 0.05, 0.2), smoothstep(-0.25, -0.95, y));
  vec3 c = y > 0.0 ? sky : ground;
  // the horizon: the bright line that makes metal read as chrome
  c += vec3(1.25, 1.32, 1.45) * exp(-abs(y - 0.02) * 38.0) * 0.9;
  c += ICE * exp(-abs(y) * 9.0) * 0.18;
  // big key softbox overhead
  float key = smoothstep(0.62, 0.82, y) * (1.0 - smoothstep(0.35, 0.75, abs(d.x)));
  c += vec3(2.0, 2.05, 2.15) * key;
  // tall strips: ice on one side, electric on the other
  float s1 = (1.0 - smoothstep(0.02, 0.22, abs(d.x + 0.7))) * (1.0 - smoothstep(0.25, 0.8, abs(y - 0.15)));
  c += ICE * s1 * 1.5;
  float s2 = (1.0 - smoothstep(0.02, 0.2, abs(d.x - 0.74))) * (1.0 - smoothstep(0.2, 0.75, abs(y - 0.2)));
  c += ELECTRIC * s2 * 2.0;
  // the energy beam wrapping the object, seen as a hot blue streak in the reflection
  float beam = exp(-abs(dot(d, normalize(vec3(0.24, 1.0, 0.3)))) * 22.0);
  c += (ELECTRIC * 2.6 + vec3(0.6, 0.8, 1.0) * exp(-abs(dot(d, normalize(vec3(0.24, 1.0, 0.3)))) * 70.0) * 2.0) * beam;
  // electric bounce behind, a cool silver fill in front
  c += ELECTRIC * smoothstep(0.4, 0.95, -d.z) * smoothstep(-0.2, 0.3, y) * 0.55;
  c += vec3(0.45, 0.5, 0.6) * smoothstep(0.5, 1.0, d.z) * 0.2;
  return c;
}

vec3 aces(vec3 x) {
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}

vec3 shade(vec3 p, vec3 rd, vec2 uv) {
  vec3 n = calcNormal(p);
  vec3 v = -rd;
  float ndv = max(dot(n, v), 0.0);
  float fres = pow(1.0 - ndv, 3.0);
  vec3 refl = env(reflect(rd, n));
  // thin-film iridescence, kept inside the brand's ice / electric / silver range
  vec3 film = 0.5 + 0.5 * cos(6.2831 * (fres * 1.25 + n.y * 0.22 + vec3(0.5, 0.42, 0.3) + uTime * 0.025));
  // keep the thin film inside the blue-silver family
  film = mix(vec3(dot(film, vec3(0.33))), film, 0.55) * vec3(0.72, 0.88, 1.08);
  float f = smoothstep(0.0, 1.0, uForm);
  vec3 tint = mix(vec3(0.9, 0.92, 0.97), film, 0.12 + 0.5 * fres * (1.0 - 0.35 * f));
  vec3 col = refl * tint;
  col += fres * ELECTRIC * 0.16;
  // the glint: a sweep of light across the finished star (بريق)
  if (uGlint >= 0.0) {
    float band = dot(uv, normalize(vec2(1.0, 0.8))) - mix(-0.9, 0.9, uGlint);
    col += exp(-band * band * 90.0) * vec3(1.5, 1.65, 1.9) * f * (1.0 - uGlint * 0.4);
  }
  return col;
}

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }


void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;

  // camera drifts a little with the cursor
  vec3 ro = vec3(uPull.x * 0.18, uPull.y * 0.12, 3.6);
  vec3 cw = normalize(-ro);
  vec3 cu = normalize(cross(cw, vec3(0.0, 1.0, 0.0)));
  vec3 cv = cross(cu, cw);
  vec3 rd = normalize(uv.x * cu + uv.y * cv + 1.75 * cw);

  vec3 col = vec3(0.0);
  float alpha = 0.0;

  // bounding sphere: skip the march for rays that cannot hit
  float b = dot(ro, rd);
  float c = dot(ro, ro) - 1.45 * 1.45;
  float h = b * b - c;
  float minD = 1e3;
  vec3 pClose = vec3(0.0);
  if (h > 0.0) {
    float t = max(-b - sqrt(h), 0.0);
    float tEnd = -b + sqrt(h);
    bool hit = false;
    for (int i = 0; i < 90; i++) {
      vec3 p = ro + rd * t;
      float d = map(p);
      if (d < minD) { minD = d; pClose = p; }
      if (d < 0.0008 * t) { hit = true; pClose = p; break; }
      t += d * 0.75;
      if (t > tEnd) break;
    }
    // anti-aliased edge: rays that pass within about a pixel of the surface get partial coverage
    float px = 2.2 / uRes.y * 3.6;
    float cover = hit ? 1.0 : 1.0 - smoothstep(0.0, px, minD);
    if (cover > 0.0) {
      // tone map in linear light, then premultiply by coverage
      vec3 metal = pow(aces(shade(pClose, rd, uv) * 1.05), vec3(1.0 / 2.2));
      col = metal * cover;
      alpha = cover;
    }
    // soft electric-blue aura around the metal
    float aura = exp(-max(minD, 0.0) * 6.0) * 0.13 * (1.0 - alpha);
    col += vec3(0.12, 0.45, 1.0) * aura;
    alpha += aura;
  }

  // dust drifting up through the light, fading before the canvas edge
  vec2 g = uv * 26.0 + vec2(0.0, -uTime * 0.35);
  vec2 cell = floor(g);
  float rnd = hash(cell);
  vec2 off = vec2(hash(cell + 7.1), hash(cell + 3.3)) - 0.5;
  float dist = length(fract(g) - 0.5 - off * 0.7);
  float tw = 0.5 + 0.5 * sin(uTime * 1.7 + rnd * 40.0);
  float dust = step(0.93, rnd) * smoothstep(0.06, 0.0, dist) * tw;
  dust *= 1.0 - smoothstep(0.32, 0.5, length(uv));
  col += vec3(0.75, 0.86, 1.0) * dust * 0.8 * (1.0 - alpha);
  alpha += dust * 0.6 * (1.0 - alpha);

  // col is already display-referred and premultiplied
  gl_FragColor = vec4(min(col, vec3(1.0)), clamp(alpha, 0.0, 1.0));
}
`;
