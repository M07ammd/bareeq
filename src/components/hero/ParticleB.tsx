"use client";

import { useEffect, useRef } from "react";

type Props = { className?: string; reduced?: boolean };

const POINT_VERTEX = `
attribute vec3 aPos; attribute vec3 aColor;
uniform mat4 uProj; uniform vec2 uRot; uniform vec3 uAt; uniform float uScale; uniform float uSize;
varying vec3 vColor;
void main(){
  vColor = aColor;
  float cx = cos(uRot.x), sx = sin(uRot.x), cy = cos(uRot.y), sy = sin(uRot.y);
  vec3 p = aPos * uScale;
  p = vec3(p.x * cy + p.z * sy, p.y, -p.x * sy + p.z * cy);
  p = vec3(p.x, p.y * cx - p.z * sx, p.y * sx + p.z * cx) + uAt;
  gl_Position = uProj * vec4(p, 1.0);
  gl_PointSize = uSize / -p.z;
}`;
const POINT_FRAGMENT = `
precision mediump float; varying vec3 vColor; uniform float uAlpha;
void main(){ gl_FragColor = vec4(vColor, uAlpha); }`;

const SHADE_VERTEX = `
attribute vec2 aQuad; uniform mat4 uProj; uniform vec3 uAt; uniform vec2 uHalf; varying vec2 vUv;
void main(){ vUv = aQuad; gl_Position = uProj * vec4(uAt + vec3(aQuad * uHalf, 0.0), 1.0); }`;
const SHADE_FRAGMENT = `
precision mediump float; varying vec2 vUv; uniform float uAlpha;
void main(){ gl_FragColor = vec4(0.027, 0.035, 0.059, (1.0 - smoothstep(0.25, 1.0, length(vUv))) * uAlpha); }`;

function link(gl: WebGLRenderingContext, vs: string, fs: string) {
  const program = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    gl.attachShader(program, sh);
    gl.deleteShader(sh);
  }
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

const PLATINUM = [0xf4, 0xf6, 0xfa];
const ICE = [0x66, 0xc7, 0xff];
const ELECTRIC = [0x16, 0x77, 0xff];
const VIOLET = [0x8b, 0x7b, 0xff];

const FOV = 40;
const CAM_Z = 9;
/** 60 frames a second is plenty here; faster screens would only burn power */
const FRAME_MS = 1000 / 60 - 2;

/**
 * The hero's 3D mark: the logo's B rebuilt from thousands of points of light.
 *
 * The points are sampled from the logo (each takes the logo's own colour at that spot: platinum highlights, ice
 * and electric blue, the violet of the chrome), fly in from a loose cloud to form the B, drift apart where the
 * cursor passes, and scatter outward as the hero scrolls away. The whole figure turns slowly.
 *
 * Plain WebGL, no 3D library. Pixel ratio and frame rate are capped, the loop pauses when the hero is off
 * screen or the tab is hidden, phones get fewer points, and reduced motion draws the finished B once with
 * nothing moving. Without WebGL nothing renders (the hero copy stands alone).
 */
export function ParticleB({ className = "", reduced = false }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let disposed = false;
    let cleanup = () => {};

    (async () => {
      // sample the logo (the same file the navbar and the opening screen already loaded)
      const img = new Image();
      img.src = "/brand/logo-b.webp";
      try {
        await img.decode();
      } catch {
        return;
      }
      if (disposed) return;

      const gl = canvas.getContext("webgl", { alpha: true, antialias: true, depth: false });
      if (!gl) return; // no WebGL: leave the hero as copy only
      const pointProg = link(gl, POINT_VERTEX, POINT_FRAGMENT);
      const shadeProg = link(gl, SHADE_VERTEX, SHADE_FRAGMENT);
      if (!pointProg || !shadeProg) return;

      const small = window.innerWidth < 768;
      const S = small ? 170 : 230;
      const keep = small ? 0.5 : 0.55;
      const cv = document.createElement("canvas");
      cv.width = S;
      cv.height = Math.round((S * img.height) / img.width);
      const cx = cv.getContext("2d", { willReadFrequently: true });
      if (!cx) return;
      cx.drawImage(img, 0, 0, cv.width, cv.height);
      const px = cx.getImageData(0, 0, cv.width, cv.height).data;

      const W = 6; // the B's width in world units before scaling
      const H = (W * cv.height) / cv.width;
      const target: number[] = [];
      const color: number[] = [];
      // seeded random so the figure is the same on every visit
      let seed = 7;
      const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
      for (let y = 0; y < cv.height; y++)
        for (let x = 0; x < cv.width; x++) {
          const i = (y * cv.width + x) * 4;
          if (px[i + 3] < 120 || rand() > keep) continue;
          target.push((x / cv.width - 0.5) * W, -(y / cv.height - 0.5) * H, (rand() - 0.5) * 0.35);
          const lum = (px[i] + px[i + 1] + px[i + 2]) / 765;
          color.push(...(lum > 0.78 ? PLATINUM : px[i] > px[i + 1] + 20 ? VIOLET : lum > 0.45 ? ICE : ELECTRIC));
        }
      const N = target.length / 3;

      // where each point flies to when the hero scrolls away (a direction out from the centre)
      const out = new Float32Array(N * 3);
      for (let i = 0; i < N; i++) {
        const k = i * 3;
        const len = Math.hypot(target[k], target[k + 1]) || 1;
        out[k] = (target[k] / len) * (2 + rand() * 4);
        out[k + 1] = (target[k + 1] / len) * (2 + rand() * 4);
        out[k + 2] = (rand() - 0.2) * 6;
      }

      const pos = new Float32Array(N * 3);
      const vel = new Float32Array(N * 3);
      for (let i = 0; i < N * 3; i++) pos[i] = reduced ? target[i] : (rand() - 0.5) * 16;

      const buffer = (data: BufferSource, usage: number) => {
        const b = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, b);
        gl.bufferData(gl.ARRAY_BUFFER, data, usage);
        return b;
      };
      const posBuf = buffer(pos, gl.DYNAMIC_DRAW);
      const colBuf = buffer(new Uint8Array(color), gl.STATIC_DRAW);
      const quadBuf = buffer(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const at = (p: WebGLProgram, n: string) => gl.getAttribLocation(p, n);
      const aPos = at(pointProg, "aPos"), aColor = at(pointProg, "aColor"), aQuad = at(shadeProg, "aQuad");
      const un = (p: WebGLProgram, n: string) => gl.getUniformLocation(p, n);
      const P = { proj: un(pointProg, "uProj"), rot: un(pointProg, "uRot"), at: un(pointProg, "uAt"), scale: un(pointProg, "uScale"), size: un(pointProg, "uSize"), alpha: un(pointProg, "uAlpha") };
      const Q = { proj: un(shadeProg, "uProj"), at: un(shadeProg, "uAt"), half: un(shadeProg, "uHalf"), alpha: un(shadeProg, "uAlpha") };
      gl.enable(gl.BLEND);
      gl.clearColor(0, 0, 0, 0);

      // layout: landscape screens put the B on the beam's side (left) beside the copy; portrait tablets crown the
      // hero with it; phones show it under the actions
      const mouse = { x: 99, y: 99 };
      const place = { x: 0, y: 0, scale: 1, size: 1 };
      const proj = new Float32Array(16);
      let visW = 1;
      let visH = 1;
      const layout = () => {
        const w = canvas.clientWidth || window.innerWidth;
        const h = canvas.clientHeight || window.innerHeight;
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        gl.viewport(0, 0, canvas.width, canvas.height);
        const aspect = w / h;
        const f = 1 / Math.tan((FOV * Math.PI) / 360);
        proj.set([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, -100.1 / 99.9, -1, 0, 0, -20 / 99.9, 0]);
        visH = (2 * CAM_Z) / f;
        visW = visH * aspect;
        const phone = w < 640;
        const portrait = !phone && h > w * 1.05;
        const scale = phone
          ? Math.min(1.15, (visW * 0.86) / W, (visH * 0.27) / H)
          : portrait
            ? Math.min(1.15, (visW * 0.84) / W, (visH * 0.34) / H)
            : Math.min(1.15, (visW * 0.42) / W, (visH * 0.66) / H);
        place.scale = scale;
        // points don't shrink with the object's scale: size them with the figure so the B stays crisp when small
        place.size = 0.04 * Math.max(0.55, Math.min(1, scale)) * (small ? 1.1 : 1) * canvas.height * 0.5;
        // phones: under the actions (lower part of the hero); portrait tablets: top third; landscape: left
        place.x = phone || portrait ? 0 : -visW * 0.24;
        place.y = phone ? -visH * 0.32 : portrait ? visH * 0.25 : 0;
      };
      layout();

      const rot = { x: 0, y: 0 };
      const render = (s: number) => {
        gl.clear(gl.COLOR_BUFFER_BIT);
        // a soft pool of shadow behind the figure: it dims the fiber beam just behind the B so the points stay
        // readable where the beam crosses them (the same idea as the dark halo behind the reading text)
        gl.useProgram(shadeProg);
        gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
        gl.enableVertexAttribArray(aQuad);
        gl.vertexAttribPointer(aQuad, 2, gl.FLOAT, false, 0, 0);
        gl.uniformMatrix4fv(Q.proj, false, proj);
        gl.uniform3f(Q.at, place.x, place.y, -0.6 - CAM_Z);
        gl.uniform2f(Q.half, W * 0.725 * place.scale, H * 0.775 * place.scale);
        gl.uniform1f(Q.alpha, 0.82 * (1 - s));
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        // the points: light on light
        gl.useProgram(pointProg);
        gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE, gl.ONE, gl.ONE);
        gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, pos);
        gl.enableVertexAttribArray(aPos);
        gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, colBuf);
        gl.enableVertexAttribArray(aColor);
        gl.vertexAttribPointer(aColor, 3, gl.UNSIGNED_BYTE, true, 0, 0);
        gl.uniformMatrix4fv(P.proj, false, proj);
        gl.uniform2f(P.rot, rot.x, rot.y);
        gl.uniform3f(P.at, place.x, place.y, -CAM_Z);
        gl.uniform1f(P.scale, place.scale);
        gl.uniform1f(P.size, place.size);
        gl.uniform1f(P.alpha, (small ? 0.85 : 1) * (1 - s * 0.85));
        gl.drawArrays(gl.POINTS, 0, N);
      };

      const onPointer = (e: PointerEvent) => {
        if (e.pointerType === "touch" || !running) return;
        const r = canvas.getBoundingClientRect();
        const wx = ((e.clientX - r.left) / r.width - 0.5) * visW;
        const wy = -((e.clientY - r.top) / r.height - 0.5) * visH;
        // into the figure's own (scaled, rotated about y) space, roughly
        mouse.x = (wx - place.x) / place.scale / Math.max(0.6, Math.cos(rot.y));
        mouse.y = (wy - place.y) / place.scale;
      };
      const onLeave = () => {
        mouse.x = mouse.y = 99;
      };

      let raf = 0;
      let running = false;
      let onScreen = false;
      let last = 0;
      const start = performance.now();

      const frame = (now: number) => {
        raf = requestAnimationFrame(frame);
        if (last && now - last < FRAME_MS) return;
        // frame-rate independent; capped so a slow device still assembles the B in a few seconds without overshoot
        const dt = last ? Math.min(5, (now - last) / 16.67) : 1;
        last = now;
        const t = (now - start) / 1000;
        const s = Math.min(1, Math.max(0, window.scrollY / ((canvas.clientHeight || window.innerHeight) * 0.85)));
        const sEase = s * s;
        const damp = Math.pow(0.86, dt);
        for (let i = 0; i < N; i++) {
          const k = i * 3;
          const wob = Math.sin(t * 1.4 + i * 0.37) * 0.022;
          let ax = (target[k] + out[k] * sEase - pos[k]) * 0.035;
          let ay = (target[k + 1] + wob + out[k + 1] * sEase - pos[k + 1]) * 0.035;
          let az = (target[k + 2] + out[k + 2] * sEase - pos[k + 2]) * 0.035;
          const dx = pos[k] - mouse.x;
          const dy = pos[k + 1] - mouse.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 0.8) {
            const f = (0.8 - d2) * 0.1;
            ax += dx * f;
            ay += dy * f;
            az += 0.06 * f;
          }
          vel[k] = (vel[k] + ax * dt) * damp;
          vel[k + 1] = (vel[k + 1] + ay * dt) * damp;
          vel[k + 2] = (vel[k + 2] + az * dt) * damp;
          pos[k] += vel[k] * dt;
          pos[k + 1] += vel[k + 1] * dt;
          pos[k + 2] += vel[k + 2] * dt;
        }
        rot.y = Math.sin(t * 0.32) * 0.38;
        rot.x = Math.sin(t * 0.24) * 0.08;
        render(s);
      };

      const sync = () => {
        const want = onScreen && !document.hidden && !reduced;
        if (want === running) return;
        running = want;
        last = 0;
        if (want) raf = requestAnimationFrame(frame);
        else cancelAnimationFrame(raf);
      };
      const io = new IntersectionObserver(([e]) => {
        onScreen = e.isIntersecting;
        sync();
      });
      io.observe(canvas);
      const onResize = () => {
        layout();
        if (reduced) render(0);
      };
      const onLost = () => {
        onScreen = false;
        sync();
        io.disconnect();
      };
      document.addEventListener("visibilitychange", sync);
      window.addEventListener("resize", onResize);
      window.addEventListener("pointermove", onPointer, { passive: true });
      document.addEventListener("pointerleave", onLeave);
      canvas.addEventListener("webglcontextlost", onLost);
      canvas.dataset.ready = "true";
      if (reduced) render(0);

      cleanup = () => {
        cancelAnimationFrame(raf);
        io.disconnect();
        document.removeEventListener("visibilitychange", sync);
        window.removeEventListener("resize", onResize);
        window.removeEventListener("pointermove", onPointer);
        document.removeEventListener("pointerleave", onLeave);
        canvas.removeEventListener("webglcontextlost", onLost);
        for (const b of [posBuf, colBuf, quadBuf]) gl.deleteBuffer(b);
        gl.deleteProgram(pointProg);
        gl.deleteProgram(shadeProg);
      };
    })();

    return () => {
      disposed = true;
      cleanup();
    };
  }, [reduced]);

  return <canvas ref={canvasRef} aria-hidden className={`particle-b ${className}`} />;
}
