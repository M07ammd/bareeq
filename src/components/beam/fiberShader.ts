/**
 * The ice-blue fiber beam behind the whole site.
 *
 * A ribbon made of many hair-thin strands of light that weave around a sweeping S-shaped centre line, with a
 * soft volumetric core and a few sparks drifting along it. Everything is computed per pixel; nothing is loaded.
 *
 * Uniforms
 *   uTime       seconds (frozen with reduced motion)
 *   uRes        canvas size in pixels
 *   uScroll     page scroll in CSS pixels divided by the viewport height (the beam drifts slower than the page)
 *   uPointer    -1..1, the beam leans gently toward the cursor
 *   uIntensity  overall brightness: full in the hero, calmer behind reading content
 *   uStrands    how many strands to draw (fewer on phones)
 *   uSoft       softness of the light, in screen heights: widens every fine line inside the shader, which looks
 *               like a blur over the canvas but costs nothing and lets the canvas be small
 */

export const FIBER_VERTEX = /* glsl */ `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

export const FIBER_FRAGMENT = /* glsl */ `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform float uTime;
uniform vec2 uRes;
uniform float uScroll;
uniform vec2 uPointer;
uniform float uIntensity;
uniform float uStrands;
uniform float uSoft;

const vec3 VOID = vec3(0.027, 0.035, 0.059);      // #07090F
const vec3 NAVY = vec3(0.043, 0.071, 0.125);      // #0B1220
const vec3 ELECTRIC = vec3(0.086, 0.467, 1.0);    // #1677FF
const vec3 ICE = vec3(0.4, 0.78, 1.0);            // #66C7FF
const vec3 CYAN = vec3(0.212, 0.875, 1.0);        // #36DFFF
const vec3 PLATINUM = vec3(0.957, 0.965, 0.98);   // #F4F6FA

float hash(float n) { return fract(sin(n * 12.9898) * 43758.5453); }
float hash2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

// centre line of the ribbon, as x for a given "world" y (aspect-corrected units)
float centre(float y, float aspect) {
  // starts on the left half in the opening screen (the Arabic text holds the right), then weaves across
  return aspect * (0.5 - 0.34 * sin(y * 1.7 + 0.9) - 0.1 * sin(y * 4.3 + 2.1)) + uPointer.x * 0.04;
}
float slope(float y, float aspect) {
  return -aspect * (0.34 * 1.7 * cos(y * 1.7 + 0.9) + 0.1 * 4.3 * cos(y * 4.3 + 2.1));
}
float width(float y) {
  return 0.07 + 0.045 * sin(y * 2.6 + 1.7) + 0.02 * sin(y * 7.1);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  float aspect = uRes.x / uRes.y;
  float x = uv.x * aspect;
  // world y: the pattern drifts upward at a third of the scroll speed (parallax), and flows slowly by itself
  float y = uv.y - uScroll * 0.33 + uTime * 0.015;

  // backdrop: deep space with a faint navy haze
  vec3 col = mix(VOID, NAVY, 0.35 * smoothstep(1.2, 0.0, length(uv - vec2(0.7, 0.75))));

  float c = centre(y, aspect);
  float w = width(y) * 0.85;
  float perp = 1.0 / sqrt(1.0 + slope(y, aspect) * slope(y, aspect) * 0.25);
  float dx = (x - c) * perp;
  float ad = abs(dx);

  vec3 light = vec3(0.0);

  // volumetric glow around the whole ribbon
  light += ELECTRIC * exp(-ad / (w * 1.8)) * 0.13;
  light += ICE * exp(-ad / (w * 0.45)) * 0.05;

  // the strands: only evaluated near the ribbon
  if (ad < w * 2.2) {
    float edge = 1.0 - smoothstep(w * 1.4, w * 2.2, ad); // no visible border where the strands stop
    for (int i = 0; i < 56; i++) {
      float fi = float(i);
      if (fi >= uStrands) break;
      float r1 = hash(fi + 1.3), r2 = hash(fi + 7.7), r3 = hash(fi + 13.1);
      // each strand weaves across the ribbon at its own frequency and phase: a twisted fibre bundle
      float off = w * (0.95 * sin(r1 * 6.2831 + y * (2.0 + r2 * 5.0) + uTime * (0.08 + r3 * 0.18)) + 0.25 * (r2 - 0.5));
      float d = abs(dx - off);
      float thick = 0.0011 + 0.0022 * r3;
      float t2 = thick * thick + uSoft * uSoft;
      float core = exp(-(d * d) / t2) * thick / sqrt(t2);
      float halo = exp(-d / (thick * 8.0)) * 0.09;
      // strands fade in and out along their length, like the fibres in the reference
      float along = 0.45 + 0.55 * smoothstep(0.15, 0.95, sin(y * (1.3 + r1 * 3.0) + r2 * 6.2831) * 0.5 + 0.5);
      vec3 tint = r3 > 0.9 ? CYAN : mix(ICE, PLATINUM, r1 * 0.7);
      light += tint * (core + halo) * along * edge * (0.35 + 0.55 * r2);
    }
  }

  // hot core along the centre
  light += PLATINUM * exp(-ad / (w * 0.1)) * 0.1;

  // sparks drifting along the beam
  vec2 g = vec2(dx / max(w, 0.02) * 2.5, y * 26.0);
  vec2 cell = floor(g);
  float rnd = hash2(cell);
  vec2 f = fract(g) - 0.5 - (vec2(hash2(cell + 3.1), hash2(cell + 5.7)) - 0.5) * 0.6;
  float tw = 0.5 + 0.5 * sin(uTime * 2.3 + rnd * 40.0);
  float s2 = 1.0 / 140.0 + uSoft * uSoft * 676.0;
  float spark = step(0.9, rnd) * exp(-dot(f, f) / s2) / (140.0 * s2) * tw * exp(-ad / (w * 1.4));
  light += ICE * spark * 1.4;

  // past the opening screen every title and text sits on the right: on wide screens the beam goes quiet there
  float reading = smoothstep(0.42, 0.68, uv.x) * smoothstep(0.25, 0.9, uScroll) * step(1.0, aspect);
  light *= 1.0 - 0.68 * reading;

  col += light * uIntensity;
  // soft highlight roll-off so overlaps glow instead of clipping
  col = 1.0 - exp(-col * 1.35);
  gl_FragColor = vec4(pow(col, vec3(0.92)), 1.0);
}
`;
