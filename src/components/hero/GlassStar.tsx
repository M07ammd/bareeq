"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { STAR_FRAGMENT, STAR_VERTEX } from "./glassStarShader";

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
 * The hero object: BAREEQ's glass star in real 3D. It sways slowly, turns toward the cursor and keeps a
 * liquid swell in its centre. The star cut from Aseets/Hero.jpg (public/hero/star.webp) shows instantly and
 * stays as the picture if WebGL is unavailable; the 3D render fades in over it once its first frame is drawn.
 */
export function GlassStar({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = !!useReducedMotion();
  const [live, setLive] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "high-performance" });
    if (!gl) return;
    let program: WebGLProgram;
    try {
      program = gl.createProgram()!;
      gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, STAR_VERTEX));
      gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, STAR_FRAGMENT));
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? "link");
    } catch (err) {
      console.warn("[GlassStar] shader failed, keeping the picture", err);
      return;
    }
    gl.useProgram(program);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
    const uTime = gl.getUniformLocation(program, "uTime");
    const uRes = gl.getUniformLocation(program, "uRes");
    const uTurn = gl.getUniformLocation(program, "uTurn");

    const lowPower = window.matchMedia("(max-width: 767px)").matches || (navigator.hardwareConcurrency ?? 8) <= 4;
    let scale = Math.min(window.devicePixelRatio || 1, lowPower ? 1 : 1.5);
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.round(r.width * scale));
      canvas.height = Math.max(1, Math.round(r.height * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.ty = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    let raf = 0;
    let last = performance.now();
    let clock = reduced ? 2 : 0;
    let first = true;
    let visible = true;
    let slow = 0;

    const draw = () => {
      const turnX = (reduced ? 0.35 : Math.sin(clock * 0.45) * 0.55) + pointer.x * 0.5;
      const turnY = -0.12 + pointer.y * 0.22 + (reduced ? 0 : Math.sin(clock * 0.3) * 0.05);
      gl.uniform1f(uTime, clock);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform2f(uTurn, turnX, turnY);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (first) {
        first = false;
        setLive(true);
      }
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!reduced) clock += dt;
      pointer.x = approach(pointer.x, pointer.tx, 3, dt);
      pointer.y = approach(pointer.y, pointer.ty, 3, dt);
      draw();
      slow = dt > 0.028 ? slow + 1 : Math.max(0, slow - 1);
      if (slow > 45 && scale > 0.6) {
        scale = Math.max(0.6, scale - 0.25);
        slow = 0;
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
    start();

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      gl.deleteBuffer(buf);
      gl.deleteProgram(program);
    };
  }, [reduced]);

  return (
    <div aria-hidden className={`relative ${className}`}>
      {/* the cut-out picture: instant, and the fallback without WebGL */}
      <Image
        src="/hero/star.webp"
        alt=""
        fill
        priority
        sizes="(min-width: 768px) 40vw, 80vw"
        className={`object-contain transition-opacity duration-1000 ${live ? "opacity-0" : "opacity-100"}`}
      />
      <canvas ref={canvasRef} className={`absolute inset-0 h-full w-full transition-opacity duration-1000 ${live ? "opacity-100" : "opacity-0"}`} />
    </div>
  );
}
