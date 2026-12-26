"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { whenQuiet } from "@/components/hero/rest";
import type { ModelId } from "./models";

/** One service on the stage, for its own page. It loads when the page is quiet, so the words never wait for it. */
export function SoloStage({ id }: { id: ModelId }) {
  const reduced = !!useReducedMotion();
  const canvas = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<"waiting" | "ready" | "picture">("waiting");

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    let gone = false;
    let destroy: (() => void) | null = null;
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
          onReady: () => !gone && setState("ready"),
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
      calm();
      destroy?.();
    };
  }, [id, reduced]);

  return (
    <>
      <canvas ref={canvas} aria-hidden className="svc-canvas" data-ready={state === "ready" || undefined} />
      {state === "picture" && (
        // eslint-disable-next-line @next/next/no-img-element -- a fallback that most visitors never load
        <img src={`/services-stage/still-${id}.webp`} alt="" className="svc-picture" />
      )}
    </>
  );
}
