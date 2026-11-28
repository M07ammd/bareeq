"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { FIBER_FRAGMENT, FIBER_VERTEX } from "./fiberShader";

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
 * The site-wide background: a fixed full-screen canvas running the fiber-beam shader behind every page.
 * Plain WebGL (no three.js). Renders below native resolution (the beam is soft light), steps resolution down
 * if frames run slow, pauses when the tab is hidden, and freezes into a still frame with reduced motion.
 * Without WebGL the page keeps a static CSS version of the beam.
 */
export function FiberBeam() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = !!useReducedMotion();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "high-performance" });
    if (!gl) {
      setFailed(true);
      return;
    }
    let program: WebGLProgram;
    try {
      program = gl.createProgram()!;
      gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, FIBER_VERTEX));
      gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FIBER_FRAGMENT));
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? "link");
    } catch (err) {
      console.warn("[FiberBeam] shader failed, using the static background", err);
      setFailed(true);
      return;
    }
    gl.useProgram(program);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
    const u = (n: string) => gl.getUniformLocation(program, n);
    const uTime = u("uTime"), uRes = u("uRes"), uScroll = u("uScroll"), uPointer = u("uPointer");
    const uIntensity = u("uIntensity"), uStrands = u("uStrands");

    const phone = window.matchMedia("(max-width: 767px)").matches;
    const lowPower = phone || (navigator.hardwareConcurrency ?? 8) <= 4;
    // the beam is light, not detail: render below native resolution
    let scale = Math.min(window.devicePixelRatio || 1, 1.5) * (lowPower ? 0.6 : 0.8);
    const strands = phone ? 26 : 48;

    const resize = () => {
      const w = Math.max(1, Math.round(window.innerWidth * scale));
      const h = Math.max(1, Math.round(window.innerHeight * scale));
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    };
    resize();
    window.addEventListener("resize", resize);

    const onLost = (e: Event) => {
      e.preventDefault();
      setFailed(true);
    };
    canvas.addEventListener("webglcontextlost", onLost);

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.ty = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    let raf = 0;
    let last = performance.now();
    let clock = 0;
    let scroll = window.scrollY / window.innerHeight;
    let slow = 0;

    const draw = (dt: number) => {
      const vh = window.innerHeight;
      const target = window.scrollY / vh;
      scroll = reduced ? target : approach(scroll, target, 6, dt);
      pointer.x = approach(pointer.x, pointer.tx, 2, dt);
      pointer.y = approach(pointer.y, pointer.ty, 2, dt);
      // brightest in the opening screen, calmer behind reading content, lifting again at the very end
      const maxScroll = Math.max(1, (document.documentElement.scrollHeight - vh) / vh);
      const nearEnd = Math.max(0, 1 - (maxScroll - scroll) / 1.2);
      const intensity = Math.max(0.4, 1 - Math.min(1, scroll / 0.9) * 0.6) + nearEnd * 0.35;

      gl.uniform1f(uTime, clock);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uScroll, scroll);
      gl.uniform2f(uPointer, reduced ? 0 : pointer.x, reduced ? 0 : pointer.y);
      gl.uniform1f(uIntensity, Math.min(1.15, intensity));
      gl.uniform1f(uStrands, strands);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      clock += dt;
      draw(dt);
      // step resolution down on sustained slow frames
      slow = dt > 0.028 ? slow + 1 : Math.max(0, slow - 1);
      if (slow > 45 && scale > 0.4) {
        scale = Math.max(0.4, scale - 0.15);
        slow = 0;
        resize();
      }
      raf = requestAnimationFrame(frame);
    };

    // reduced motion: a still frame, redrawn only when the page scrolls or resizes
    const still = () => requestAnimationFrame(() => draw(1));
    const onVis = () => {
      cancelAnimationFrame(raf);
      if (document.visibilityState === "visible" && !reduced) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    if (reduced) {
      clock = 12;
      still();
      window.addEventListener("scroll", still, { passive: true });
      window.addEventListener("resize", still);
    } else {
      raf = requestAnimationFrame(frame);
      document.addEventListener("visibilitychange", onVis);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", still);
      window.removeEventListener("resize", still);
      document.removeEventListener("visibilitychange", onVis);
      canvas.removeEventListener("webglcontextlost", onLost);
      gl.deleteBuffer(buf);
      gl.deleteProgram(program);
    };
  }, [reduced]);

  return (
    <div aria-hidden className="beam-layer">
      {failed ? <div className="beam-fallback" /> : <canvas ref={canvasRef} className="beam-canvas" />}
    </div>
  );
}
