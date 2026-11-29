"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { MESH_FRAGMENT, MESH_VERTEX, loadStarMesh } from "./starMesh";

const approach = (cur: number, target: number, rate: number, dt: number) => cur + (target - cur) * (1 - Math.exp(-rate * dt));

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const sh = gl.createShader(type);
  if (!sh) throw new Error("shader");
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) ?? "compile");
  return sh;
}

/* tiny column-major 4x4 helpers (WebGL layout) */
type M4 = Float32Array;
const mul = (a: M4, b: M4): M4 => {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
    let s = 0;
    for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k];
    o[c * 4 + r] = s;
  }
  return o;
};
const rotX = (t: number): M4 => new Float32Array([1, 0, 0, 0, 0, Math.cos(t), Math.sin(t), 0, 0, -Math.sin(t), Math.cos(t), 0, 0, 0, 0, 1]);
const rotY = (t: number): M4 => new Float32Array([Math.cos(t), 0, -Math.sin(t), 0, 0, 1, 0, 0, Math.sin(t), 0, Math.cos(t), 0, 0, 0, 0, 1]);
const rotZ = (t: number): M4 => new Float32Array([Math.cos(t), Math.sin(t), 0, 0, -Math.sin(t), Math.cos(t), 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
const scale = (s: number): M4 => new Float32Array([s, 0, 0, 0, 0, s, 0, 0, 0, 0, s, 0, 0, 0, 0, 1]);
const perspective = (fovy: number, aspect: number, near: number, far: number): M4 => {
  const f = 1 / Math.tan(fovy / 2);
  return new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far), 0]);
};

/** camera distance and lens: the star (1.8 units tall) fills about 85% of the frame height */
const CAM_Z = 3.3;
const FOVY = 2 * Math.atan(0.5 / 1.7);

/**
 * The hero object: BAREEQ's chrome star, from public/models/chrome_star.web.glb, in real 3D. It sways
 * slowly, turns toward the cursor and leans like the reference artwork. The cut-out picture
 * (public/hero/star.webp) shows instantly and stays if WebGL or the model is unavailable; the 3D render
 * fades in over it once its first frame is drawn.
 */
export function GlassStar({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = !!useReducedMotion();
  const [live, setLive] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: true, depth: true, powerPreference: "high-performance" });
    if (!gl) return;
    let disposed = false;
    let raf = 0;
    let cleanup = () => {};

    (async () => {
      let program: WebGLProgram;
      let mesh;
      try {
        program = gl.createProgram()!;
        gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, MESH_VERTEX));
        gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, MESH_FRAGMENT));
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? "link");
        mesh = await loadStarMesh();
      } catch (err) {
        console.warn("[GlassStar] 3D unavailable, keeping the picture", err);
        return;
      }
      if (disposed) return;
      if (mesh.indices instanceof Uint32Array && !gl.getExtension("OES_element_index_uint")) return;

      gl.useProgram(program);
      const vbo = (data: Float32Array, name: string) => {
        const b = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, b);
        gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
        const loc = gl.getAttribLocation(program, name);
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 0, 0);
        return b;
      };
      const posBuf = vbo(mesh.positions, "aPos");
      const norBuf = vbo(mesh.normals, "aNormal");
      const ibo = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW);
      const indexType = mesh.indices instanceof Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT;
      const count = mesh.indices.length;

      const uModel = gl.getUniformLocation(program, "uModel");
      const uProj = gl.getUniformLocation(program, "uProj");
      const uCam = gl.getUniformLocation(program, "uCam");
      const uTime = gl.getUniformLocation(program, "uTime");
      const uSpin = gl.getUniformLocation(program, "uSpin");
      gl.enable(gl.DEPTH_TEST);

      const lowPower = window.matchMedia("(max-width: 767px)").matches || (navigator.hardwareConcurrency ?? 8) <= 4;
      const dpr = Math.min(window.devicePixelRatio || 1, lowPower ? 1.5 : 2);
      const resize = () => {
        const r = canvas.getBoundingClientRect();
        canvas.width = Math.max(1, Math.round(r.width * dpr));
        canvas.height = Math.max(1, Math.round(r.height * dpr));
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

      let last = performance.now();
      let clock = reduced ? 2 : 0;
      let first = true;
      let visible = true;

      const draw = () => {
        const spin = (reduced ? 0.35 : Math.sin(clock * 0.45) * 0.6) + pointer.x * 0.5;
        const tilt = -0.1 + pointer.y * 0.22 + (reduced ? 0 : Math.sin(clock * 0.3) * 0.05);
        // lean of the reference artwork, then tilt and turn
        const model = mul(rotZ(-0.2), mul(rotX(tilt), mul(rotY(spin), scale(0.92))));
        gl.uniformMatrix4fv(uModel, false, model);
        gl.uniformMatrix4fv(uProj, false, perspective(FOVY, canvas.width / canvas.height, 0.1, 20));
        gl.uniform3f(uCam, 0, 0, CAM_Z);
        gl.uniform1f(uTime, clock);
        gl.uniform1f(uSpin, spin);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.drawElements(gl.TRIANGLES, count, indexType, 0);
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

      cleanup = () => {
        stop();
        io.disconnect();
        ro.disconnect();
        window.removeEventListener("pointermove", onMove);
        gl.deleteBuffer(posBuf);
        gl.deleteBuffer(norBuf);
        gl.deleteBuffer(ibo);
        gl.deleteProgram(program);
      };
    })();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      cleanup();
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
