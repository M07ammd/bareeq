/**
 * The hero's 3D glass star, modelled on the star in Aseets/Hero.jpg: an elongated four-point star with
 * needle-sharp tips, a full liquid centre and a slight lean. Ray-marched per pixel (no model file).
 *
 * Material: liquid glass with a chrome-like reflection. Each pixel mixes a reflected and a refracted view of
 * a dark studio (white strips, a horizon line, a touch of ice blue), splits the refraction slightly per
 * colour channel for a prism edge, and adds a soft neon glow along the silhouette.
 *
 * Uniforms
 *   uTime   seconds (frozen with reduced motion)
 *   uRes    canvas size in pixels
 *   uTurn   rotation: x = turn around the vertical axis, y = tilt toward/away (from time + cursor)
 */

export const STAR_VERTEX = /* glsl */ `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

export const STAR_FRAGMENT = /* glsl */ `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform float uTime;
uniform vec2 uRes;
uniform vec2 uTurn;

const float PI = 3.14159265;
const vec3 ICE = vec3(0.4, 0.78, 1.0);
const vec3 ELECTRIC = vec3(0.086, 0.467, 1.0);

mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

float smin(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * k * 0.25;
}

// one arm of the star along +y: full at the centre, narrowing on a concave curve to a needle tip
float arm(vec2 q, float len, float w0) {
  float y = clamp(q.y, 0.0, len);
  float t = y / len;
  float hw = w0 * pow(1.0 - t, 1.9);
  float slope = w0 * 1.9 * pow(1.0 - t, 0.9) / len;
  float d = (abs(q.x) - hw) / sqrt(1.0 + slope * slope);
  if (q.y > len) d = length(vec2(q.x, q.y - len));
  // behind the centre the other arms take over
  return max(d, -q.y - w0 * 0.6);
}

// the star outline, proportioned on the reference: long top arm, shorter bottom, short sides,
// melted together in a liquid centre
float star2d(vec2 q) {
  float up = arm(q, 1.0, 0.17);
  float down = arm(vec2(q.x, -q.y), 0.8, 0.16);
  float right = arm(vec2(q.y, q.x), 0.62, 0.15);
  float left = arm(vec2(q.y, -q.x), 0.58, 0.15);
  float k = 0.12;
  return smin(smin(up, down, k), smin(right, left, k), k);
}

float map(vec3 p) {
  // pose: turn, tilt, then the lean of the reference image
  p.xz *= rot(uTurn.x);
  p.yz *= rot(uTurn.y);
  p.xy *= rot(-0.2);
  p *= 1.22;
  vec2 q = p.xy + vec2(0.0, -0.08);
  float d2 = star2d(q);
  // full in the middle, blade-thin toward the tips, with a slow liquid swell in the centre
  float r = length(q * vec2(1.4, 1.0));
  float swell = 0.01 * sin(q.x * 11.0 + uTime * 0.9) * sin(q.y * 8.0 - uTime * 0.7) * (1.0 - smoothstep(0.0, 0.35, r));
  float th = 0.1 * (1.0 - smoothstep(0.0, 0.42, r)) + 0.007 + swell;
  vec2 w = vec2(d2, abs(p.z) - th);
  float d = min(max(w.x, w.y), 0.0) + length(max(w, 0.0)) - 0.012;
  return d / 1.22 * 0.75;
}

vec3 calcNormal(vec3 p) {
  const vec2 k = vec2(1.0, -1.0);
  const float e = 0.0012;
  return normalize(k.xyy * map(p + k.xyy * e) + k.yyx * map(p + k.yyx * e) +
                   k.yxy * map(p + k.yxy * e) + k.xxx * map(p + k.xxx * e));
}

// a dark studio: white strips, a horizon line, cool fill and a little ice blue
vec3 env(vec3 d) {
  d.xz *= rot(uTime * 0.08 + uTurn.x * 0.6);
  float y = d.y;
  vec3 c = mix(vec3(0.006, 0.008, 0.016), vec3(0.03, 0.045, 0.08), smoothstep(-0.4, 0.8, y));
  c += vec3(1.5) * exp(-abs(y - 0.03) * 34.0);                                           // horizon
  c += vec3(2.4) * smoothstep(0.6, 0.85, y) * (1.0 - smoothstep(0.25, 0.6, abs(d.x)));     // top softbox
  c += vec3(2.0, 2.05, 2.2) * (1.0 - smoothstep(0.0, 0.07, abs(d.x + 0.66))) * (1.0 - smoothstep(0.3, 0.8, abs(y)));
  c += vec3(1.6, 1.7, 1.9) * (1.0 - smoothstep(0.0, 0.05, abs(d.x - 0.72))) * (1.0 - smoothstep(0.2, 0.7, abs(y - 0.2)));
  c += ICE * smoothstep(0.7, 0.98, -d.z) * 0.12;  // faint: the glass looks through to dark space, not a lit wall
  c += ELECTRIC * smoothstep(-0.2, -0.9, y) * 0.35;
  return c;
}

vec3 aces(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }

vec3 shade(vec3 p, vec3 rd) {
  vec3 n = calcNormal(p);
  float ndv = clamp(dot(n, -rd), 0.0, 1.0);
  float fres = 0.06 + 0.94 * pow(1.0 - ndv, 4.0);
  vec3 refl = env(reflect(rd, n));
  // refraction, split per channel for a prism edge
  vec3 refr = vec3(
    env(refract(rd, n, 1.0 / 1.42)).r,
    env(refract(rd, n, 1.0 / 1.45)).g,
    env(refract(rd, n, 1.0 / 1.49)).b
  );
  // the light passing through stays dim and cool; the reflections and edges carry the brightness (like the reference)
  vec3 glass = mix(refr * vec3(0.42, 0.5, 0.62), refl, fres);
  // neon edge glow along the silhouette
  glass += vec3(0.75, 0.88, 1.0) * pow(1.0 - ndv, 5.0) * 2.2;
  return glass;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  vec3 ro = vec3(0.0, 0.0, 3.3);
  vec3 rd = normalize(vec3(uv, -1.7));

  vec3 col = vec3(0.0);
  float alpha = 0.0;
  float minD = 1e3;
  vec3 pClose = vec3(0.0);

  float b = dot(ro, rd);
  float c = dot(ro, ro) - 1.1 * 1.1;
  float h = b * b - c;
  if (h > 0.0) {
    float t = max(-b - sqrt(h), 0.0);
    float tEnd = -b + sqrt(h);
    bool hit = false;
    for (int i = 0; i < 110; i++) {
      vec3 p = ro + rd * t;
      float d = map(p);
      if (d < minD) { minD = d; pClose = p; }
      if (d < 0.0006 * t) { hit = true; pClose = p; break; }
      t += d * 0.8;
      if (t > tEnd) break;
    }
    // anti-aliased silhouette
    float px = 2.0 / uRes.y * 3.3;
    float cover = hit ? 1.0 : 1.0 - smoothstep(0.0, px, minD);
    if (cover > 0.0) {
      vec3 glass = pow(aces(shade(pClose, rd) * 1.1), vec3(1.0 / 2.2));
      col = glass * cover;
      alpha = cover;
    }
    // soft white-blue bloom around the star
    float aura = exp(-max(minD, 0.0) * 16.0) * 0.2 * (1.0 - alpha);
    col += vec3(0.62, 0.82, 1.0) * aura;
    alpha += aura;
  }
  gl_FragColor = vec4(min(col, vec3(1.0)), clamp(alpha, 0.0, 1.0));
}
`;
