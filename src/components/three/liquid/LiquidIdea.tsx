"use client";

import { useEffect, useRef } from "react";
import { FRAGMENT, VERTEX } from "./liquidShader";

/** What the page feeds the scene every frame (mutated in place, never re-rendered). */
export type LiquidDrive = {
  /** visitor is pressing and holding */
  hold: boolean;
  /** 0..1 progress of the hero scrolling away */
  scroll: number;
  /** cursor position in client pixels, or null when it is outside the hero */
  pointer: { x: number; y: number } | null;
};

type Props = {
  drive: React.RefObject<LiquidDrive>;
  /** element that receives `--form` (0..1) every frame, e.g. to draw the hold ring */
  formTarget?: React.RefObject<HTMLElement | null>;
  still: boolean;
  /** called once if WebGL is missing or the shader fails, so the page can show its fallback */
  onFail: () => void;
  className?: string;
};

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const approach = (cur: number, target: number, rate: number, dt: number) => cur + (target - cur) * (1 - Math.exp(-rate * dt));

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const sh = gl.createShader(type);
  if (!sh) throw new Error("shader");
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) ?? "compile");
  return sh;
}

/**
 * A single full-screen triangle running the ray-marched liquid shader. Plain WebGL, so the hero ships without
 * three.js. Resolution adapts to the device: it starts at up to 1.5x and steps down if frames run slow.
 * The loop stops when the canvas is off screen or the tab is hidden.
 */
export function LiquidIdea({ drive, formTarget, still, onFail, className }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false, powerPreference: "high-performance" });
    if (!gl) {
      onFail();
      return;
    }

    let program: WebGLProgram;
    try {
      program = gl.createProgram()!;
      gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX));
      gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT));
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? "link");
    } catch (err) {
      console.warn("[LiquidIdea] shader failed, showing fallback", err);
      onFail();
      return;
    }
    gl.useProgram(program);

    // one triangle that covers the screen
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const u = (name: string) => gl.getUniformLocation(program, name);
    const uTime = u("uTime"), uRes = u("uRes"), uForm = u("uForm"), uPull = u("uPull");
    const uReach = u("uReach"), uEnv = u("uEnv"), uGlint = u("uGlint");

    // adaptive resolution
    const lowPower = window.matchMedia("(max-width: 767px)").matches || (navigator.hardwareConcurrency ?? 8) <= 4;
    let scale = Math.min(window.devicePixelRatio || 1, lowPower ? 1 : 1.5);
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const w = Math.max(1, Math.round(r.width * scale));
      const h = Math.max(1, Math.round(r.height * scale));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const onLost = (e: Event) => {
      e.preventDefault();
      onFail();
    };
    canvas.addEventListener("webglcontextlost", onLost);

    // state that eases every frame
    const state = { form: 0, pullX: 0, pullY: 0, reach: 0, envX: 0, envY: 0, glintStart: -1, glintArmed: true };
    let visible = true;
    let raf = 0;
    let last = performance.now();
    let clock = still ? 7 : 0;
    let slowFrames = 0;

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!still) clock += dt;
      const d = drive.current;

      // form: held to crystallise, also follows the scroll; melts back slower than it forms
      const target = Math.max(d?.hold ? 1 : 0, clamp((d?.scroll ?? 0) * 1.6, 0, 1));
      state.form = still ? target : approach(state.form, target, target > state.form ? 1.9 : 1.2, dt);

      // the liquid reaches toward the cursor
      const rect = canvas.getBoundingClientRect();
      let px = 0, py = 0, active = 0;
      if (d?.pointer) {
        px = (d.pointer.x - (rect.left + rect.width / 2)) / (rect.width / 2);
        py = -(d.pointer.y - (rect.top + rect.height / 2)) / (rect.height / 2);
        const len = Math.hypot(px, py);
        if (len > 1.1) { px *= 1.1 / len; py *= 1.1 / len; }
        active = 1;
      }
      const rate = still ? 50 : 3;
      state.pullX = approach(state.pullX, px, rate, dt);
      state.pullY = approach(state.pullY, py, rate, dt);
      state.reach = approach(state.reach, active * (1 - state.form), rate, dt);
      state.envX = approach(state.envX, px * 0.7, 2, dt);
      state.envY = approach(state.envY, py * 0.3, 2, dt);

      // glint once each time the star locks in
      if (state.form > 0.97 && state.glintArmed) {
        state.glintStart = now;
        state.glintArmed = false;
      }
      if (state.form < 0.6) state.glintArmed = true;
      const glint = state.glintStart > 0 ? (now - state.glintStart) / 900 : -1;

      gl.uniform1f(uTime, clock);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uForm, state.form);
      gl.uniform2f(uPull, state.pullX, state.pullY);
      gl.uniform1f(uReach, state.reach);
      gl.uniform2f(uEnv, state.envX, state.envY);
      gl.uniform1f(uGlint, glint >= 0 && glint <= 1 ? glint : -1);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      formTarget?.current?.style.setProperty("--form", state.form.toFixed(3));

      // step resolution down if the device struggles (sustained frames over ~28ms)
      slowFrames = dt > 0.028 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
      if (slowFrames > 45 && scale > 0.6) {
        scale = Math.max(0.6, scale - 0.25);
        slowFrames = 0;
        resize();
      }

      if (visible) raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && document.visibilityState === "visible";
      if (visible) start();
      else stop();
    });
    io.observe(canvas);
    const onVis = () => {
      visible = document.visibilityState === "visible";
      if (visible) start();
      else stop();
    };
    document.addEventListener("visibilitychange", onVis);
    start();

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      canvas.removeEventListener("webglcontextlost", onLost);
      gl.deleteBuffer(buf);
      gl.deleteProgram(program);
    };
  }, [drive, formTarget, still, onFail]);

  return <canvas ref={canvasRef} aria-hidden className={className} />;
}
