import type * as THREE from "three";

/** No scene is drawn with more pixels than this, however large the window is. */
const MOST = 5_600_000;
/** Milliseconds a frame may take before the scene tries fewer pixels. */
const SLOW = 24;

/**
 * How many pixels a 3D scene is drawn with. It is more than the screen has, so edges and small writing come out smooth.
 * When frames are slow it gives some of the extra ones up in steps, but only while that really makes them faster: often
 * the page or the computer is busy with something else, and then a rougher picture would help nobody.
 * `finest` is the most pixels it draws for one of the screen's.
 */
export function sharpness(changed: () => void, finest = 1.7) {
  let extra = 1;
  let sum = 0;
  let count = 0;
  let since = 0;
  /** How slow it was before the last step down. */
  let before = 0;
  let settled = false;
  const step = (to: number) => {
    extra = to;
    since = 0;
    changed();
  };
  return {
    ratio(w: number, h: number) {
      const own = window.devicePixelRatio || 1;
      const least = own < 1.5 ? own * 1.2 : 1.75;
      const best = Math.min(Math.min(own, 2) * finest, 2.4, Math.sqrt(MOST / (w * h)));
      return least + Math.max(0, best - least) * extra;
    },
    /** The scene starts moving again: what the page did meanwhile says nothing about the graphics card. */
    wake() {
      sum = count = since = 0;
    },
    /** Told how long each frame took. */
    frame(ms: number) {
      since += ms;
      if (settled || since < 1200 || ms > 120) return;
      sum += ms;
      count++;
      if (sum < 1500) return;
      const now = sum / count;
      sum = count = 0;
      if (before && now > before * 0.88) {
        // fewer pixels changed nothing, so they were not the reason
        settled = true;
        step(Math.min(1, extra + 0.5));
      } else if (now > SLOW && extra > 0) {
        before = now;
        step(extra - 0.5);
      } else before = 0;
    },
  };
}

/** Reads a screenshot a little sharper than the graphics card would by itself. Small writing needs it. */
export function crisp<M extends THREE.Material>(material: M) {
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace("#include <map_fragment>", "#ifdef USE_MAP\n diffuseColor *= texture2D( map, vMapUv, -0.6 );\n#endif");
  };
  material.customProgramCacheKey = () => "crisp";
  return material;
}
