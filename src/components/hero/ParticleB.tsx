"use client";

import { useEffect, useRef } from "react";

type Props = { className?: string; reduced?: boolean };

/**
 * The hero's 3D mark: the logo's B rebuilt from thousands of points of light.
 *
 * The points are sampled from /brand/logo-b.png (each takes the logo's own colour at that spot: platinum
 * highlights, ice and electric blue, the violet of the chrome), fly in from a loose cloud to form the B, drift
 * apart where the cursor passes, and scatter outward as the hero scrolls away. The whole figure turns slowly.
 *
 * Plain three.js, imported on demand so it never weighs on the first load. Pixel ratio is capped, the loop
 * pauses when the hero is off screen or the tab is hidden, phones get fewer points, and reduced motion draws
 * the finished B once with nothing moving. Without WebGL nothing renders (the hero copy stands alone).
 */
export function ParticleB({ className = "", reduced = false }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let disposed = false;
    let cleanup = () => {};

    (async () => {
      const THREE = await import("three");
      if (disposed) return;

      let renderer: import("three").WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
      } catch {
        return; // no WebGL: leave the hero as copy only
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
      camera.position.z = 9;

      // sample the logo
      const img = new Image();
      img.src = "/brand/logo-b.png";
      try {
        await img.decode();
      } catch {
        renderer.dispose();
        return;
      }
      if (disposed) {
        renderer.dispose();
        return;
      }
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
      const platinum = new THREE.Color("#f4f6fa");
      const ice = new THREE.Color("#66c7ff");
      const electric = new THREE.Color("#1677ff");
      const violet = new THREE.Color("#8b7bff");
      // seeded random so the figure is the same on every visit
      let seed = 7;
      const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
      for (let y = 0; y < cv.height; y++)
        for (let x = 0; x < cv.width; x++) {
          const i = (y * cv.width + x) * 4;
          if (px[i + 3] < 120 || rand() > keep) continue;
          target.push((x / cv.width - 0.5) * W, -(y / cv.height - 0.5) * H, (rand() - 0.5) * 0.35);
          const lum = (px[i] + px[i + 1] + px[i + 2]) / 765;
          const c = lum > 0.78 ? platinum : px[i] > px[i + 1] + 20 ? violet : lum > 0.45 ? ice : electric;
          color.push(c.r, c.g, c.b);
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

      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      geo.setAttribute("color", new THREE.BufferAttribute(new Float32Array(color), 3));
      const mat = new THREE.PointsMaterial({
        size: small ? 0.04 : 0.034,
        vertexColors: true,
        transparent: true,
        opacity: small ? 0.6 : 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const points = new THREE.Points(geo, mat);
      scene.add(points);

      // layout: on the beam's side (left) on wide screens, under the actions on phones
      const mouse = { x: 99, y: 99 };
      let visW = 1;
      let visH = 1;
      const layout = () => {
        const w = canvas.clientWidth || window.innerWidth;
        const h = canvas.clientHeight || window.innerHeight;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        visH = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
        visW = visH * camera.aspect;
        const wide = w >= 768;
        const scale = Math.min(1.15, (visW * (wide ? 0.48 : 0.9)) / W, (visH * (wide ? 0.72 : 0.24)) / H);
        points.scale.setScalar(scale);
        points.position.set(wide ? -visW * 0.22 : 0, wide ? 0 : -visH * 0.36, 0);
      };
      layout();

      const onPointer = (e: PointerEvent) => {
        if (e.pointerType === "touch") return;
        const r = canvas.getBoundingClientRect();
        const wx = ((e.clientX - r.left) / r.width - 0.5) * visW;
        const wy = -((e.clientY - r.top) / r.height - 0.5) * visH;
        // into the figure's own (scaled, rotated about y) space, roughly
        mouse.x = (wx - points.position.x) / points.scale.x / Math.max(0.6, Math.cos(points.rotation.y));
        mouse.y = (wy - points.position.y) / points.scale.y;
      };
      const onLeave = () => {
        mouse.x = mouse.y = 99;
      };

      let raf = 0;
      let running = false;
      let last = 0;
      const start = performance.now();
      const scatterAmount = () => {
        const hero = canvas.parentElement;
        const h = hero?.offsetHeight || window.innerHeight;
        return Math.min(1, Math.max(0, window.scrollY / (h * 0.85)));
      };

      const frame = (now: number) => {
        raf = requestAnimationFrame(frame);
        const dt = last ? Math.min(3, (now - last) / 16.67) : 1;
        last = now;
        const t = (now - start) / 1000;
        const s = scatterAmount();
        const sEase = s * s;
        for (let i = 0; i < N; i++) {
          const k = i * 3;
          const wob = Math.sin(t * 1.4 + i * 0.37) * 0.022;
          const tx = target[k] + out[k] * sEase;
          const ty = target[k + 1] + wob + out[k + 1] * sEase;
          const tz = target[k + 2] + out[k + 2] * sEase;
          let ax = (tx - pos[k]) * 0.035;
          let ay = (ty - pos[k + 1]) * 0.035;
          let az = (tz - pos[k + 2]) * 0.035;
          const dx = pos[k] - mouse.x;
          const dy = pos[k + 1] - mouse.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 0.8) {
            const f = (0.8 - d2) * 0.1;
            ax += dx * f;
            ay += dy * f;
            az += 0.06 * f;
          }
          const damp = Math.pow(0.86, dt);
          vel[k] = (vel[k] + ax * dt) * damp;
          vel[k + 1] = (vel[k + 1] + ay * dt) * damp;
          vel[k + 2] = (vel[k + 2] + az * dt) * damp;
          pos[k] += vel[k] * dt;
          pos[k + 1] += vel[k + 1] * dt;
          pos[k + 2] += vel[k + 2] * dt;
        }
        geo.attributes.position.needsUpdate = true;
        points.rotation.y = Math.sin(t * 0.32) * 0.38;
        points.rotation.x = Math.sin(t * 0.24) * 0.08;
        mat.opacity = (small ? 0.6 : 0.95) * (1 - s * 0.85);
        renderer.render(scene, camera);
      };

      const play = () => {
        if (running || reduced) return;
        running = true;
        last = 0;
        raf = requestAnimationFrame(frame);
      };
      const pause = () => {
        running = false;
        cancelAnimationFrame(raf);
      };

      const io = new IntersectionObserver(([e]) => (e.isIntersecting && !document.hidden ? play() : pause()));
      io.observe(canvas);
      const onVisibility = () => (document.hidden ? pause() : play());
      const onResize = () => {
        layout();
        if (reduced) renderer.render(scene, camera);
      };
      document.addEventListener("visibilitychange", onVisibility);
      window.addEventListener("resize", onResize);
      window.addEventListener("pointermove", onPointer, { passive: true });
      document.addEventListener("pointerleave", onLeave);
      canvas.dataset.ready = "true";
      if (reduced) renderer.render(scene, camera);

      cleanup = () => {
        pause();
        io.disconnect();
        document.removeEventListener("visibilitychange", onVisibility);
        window.removeEventListener("resize", onResize);
        window.removeEventListener("pointermove", onPointer);
        document.removeEventListener("pointerleave", onLeave);
        geo.dispose();
        mat.dispose();
        renderer.dispose();
      };
    })();

    return () => {
      disposed = true;
      cleanup();
    };
  }, [reduced]);

  return <canvas ref={canvasRef} aria-hidden className={`particle-b ${className}`} />;
}
