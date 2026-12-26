"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { whenQuiet } from "@/components/hero/rest";
import type { ModelId } from "./models";

/** Milliseconds after which a picture stands in for a service that is not there yet. */
const PATIENCE = 3500;

/** One service on the stage, for its own page. It loads when the page is quiet, so the words never wait for it. */
export function SoloStage({ id }: { id: ModelId }) {
  const reduced = !!useReducedMotion();
  const canvas = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<"waiting" | "ready" | "picture">("waiting");
  const [late, setLate] = useState(false);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    let gone = false;
    let destroy: (() => void) | null = null;
    const timer = setTimeout(() => setLate(true), PATIENCE);
    const start = async () => {
      try {
        const { createShow } = await import("./scene");
        if (gone) return;
        const made = await createShow({
          canvas: el,
          first: id,
          still: reduced,
          alone: true,
          wideAt: (w, h) => ({ unit: Math.min(w * 0.091, h * 0.118), floor: h * 0.8, x: w * 0.46 }),
          onReady: () => {
            clearTimeout(timer);
            if (!gone) setState("ready");
          },
        });
        if (gone) made.destroy();
        else destroy = made.destroy;
      } catch (error) {
        console.warn("[SoloStage] no 3D here, showing the picture", error);
        if (!gone) setState("picture");
      }
    };
    const calm = whenQuiet(start);
    return () => {
      gone = true;
      clearTimeout(timer);
      calm();
      destroy?.();
    };
  }, [id, reduced]);

  return (
    <>
      <canvas ref={canvas} aria-hidden className="svc-canvas" data-ready={state === "ready" || undefined} />
      {(late || state === "picture") && (
        // eslint-disable-next-line @next/next/no-img-element -- most visitors never load it
        <img src={`/services-stage/still-${id}.webp`} alt="" className="svc-picture" />
      )}
    </>
  );
}
