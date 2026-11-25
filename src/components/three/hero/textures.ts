import * as THREE from "three";
import { ICON_PATHS, type HeroIconKey } from "./iconPaths";

/** Small canvas-drawn textures, generated once at boot (no image downloads). */

const cache = new Map<string, THREE.Texture>();

function canvasTexture(key: string, size: number, draw: (ctx: CanvasRenderingContext2D, s: number) => void) {
  const hit = cache.get(key);
  if (hit) return hit;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) draw(ctx, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  cache.set(key, tex);
  return tex;
}

/** white line icon with a soft glow, tinted by the material colour */
export const iconTexture = (icon: HeroIconKey) =>
  canvasTexture(`icon-${icon}`, 256, (ctx, s) => {
    const path = new Path2D(ICON_PATHS[icon]);
    ctx.translate(s * 0.2, s * 0.2);
    ctx.scale((s * 0.6) / 48, (s * 0.6) / 48);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#ffffff";
    ctx.shadowColor = "rgba(255,255,255,0.9)";
    ctx.shadowBlur = 10;
    ctx.lineWidth = 2.6;
    ctx.stroke(path);
    ctx.shadowBlur = 0;
    ctx.stroke(path);
  });

/** radial glow used for halos and the fingertip light */
export const glowTexture = () =>
  canvasTexture("glow", 128, (ctx, s) => {
    const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.18, "rgba(255,255,255,0.55)");
    g.addColorStop(0.5, "rgba(255,255,255,0.12)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  });

/** the four-point star from the BAREEQ logo, as a lens flare */
export const starTexture = () =>
  canvasTexture("star", 256, (ctx, s) => {
    const c = s / 2;
    const ray = (w: number, l: number, a: number) => {
      ctx.save();
      ctx.translate(c, c);
      ctx.rotate(a);
      const g = ctx.createLinearGradient(0, -l, 0, l);
      g.addColorStop(0, "rgba(255,255,255,0)");
      g.addColorStop(0.5, "rgba(255,255,255,1)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, -l);
      ctx.quadraticCurveTo(w * 0.12, -w * 0.12, w, 0);
      ctx.quadraticCurveTo(w * 0.12, w * 0.12, 0, l);
      ctx.quadraticCurveTo(-w * 0.12, w * 0.12, -w, 0);
      ctx.quadraticCurveTo(-w * 0.12, -w * 0.12, 0, -l);
      ctx.fill();
      ctx.restore();
    };
    ray(s * 0.09, s * 0.48, 0);
    ray(s * 0.06, s * 0.3, Math.PI / 4);
    const g = ctx.createRadialGradient(c, c, 0, c, c, s * 0.16);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  });
