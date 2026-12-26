"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { getService } from "@/data/services";
import { whenQuiet } from "../rest";
import type { Core } from "./scene";

/** The six things on the board, from right to left as they are read, and the service each one opens. */
const items = [
  { id: "cashier", name: "الكاشير", slug: "cashier" },
  { id: "menu", name: "المنيو", slug: "menu" },
  { id: "nedaa", name: "النداء", slug: "nedaa" },
  { id: "loyalty", name: "الولاء", slug: "loyalty" },
  { id: "film", name: "الفيديو", slug: "ai-video-ads" },
  { id: "chat", name: "الشات بوت", slug: "ai-automation" },
] as const;

/**
 * The 3D opening scene and its switches. three.js loads after the page, so the copy never waits for it. Without
 * WebGL the same scene shows as a picture, and with reduced motion it is drawn once, already lit.
 */
export function HeroCore({ reduced }: { reduced: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const core = useRef<Core | null>(null);
  const [state, setState] = useState<"waiting" | "ready" | "picture">("waiting");
  const [chosen, setChosen] = useState<string | null>(null);

  useEffect(() => {
    let gone = false;
    const callOff = whenQuiet(async () => {
      try {
        const { createCore } = await import("./scene");
        if (gone || !canvas.current || !stage.current) return;
        const made = await createCore({
          canvas: canvas.current,
          stage: stage.current,
          still: reduced,
          onPick: (id) => setChosen((now) => (now === id ? null : id)),
          onReady: () => !gone && setState("ready"),
        });
        if (gone) made.destroy();
        else core.current = made;
      } catch (error) {
        console.warn("[HeroCore] no 3D here, showing the picture", error);
        if (!gone) setState("picture");
      }
    });
    return () => {
      gone = true;
      callOff();
      core.current?.destroy();
      core.current = null;
    };
  }, [reduced]);

  useEffect(() => {
    core.current?.pick(chosen);
  }, [chosen]);

  const service = getService(items.find(({ id }) => id === chosen)?.slug ?? "");

  return (
    <>
      <canvas ref={canvas} aria-hidden className="core-canvas" data-ready={state === "ready" || undefined} />
      <div className="core-column">
        <div ref={stage} className="core-stage">
          {state === "picture" && (
            // eslint-disable-next-line @next/next/no-img-element -- a fallback that most visitors never load
            <img src="/hero/core/still.webp" alt="" className="core-picture" />
          )}
        </div>
        <div className="hero-fade pointer-events-auto relative" style={{ animationDelay: "1s" }}>
          <div role="group" aria-label="منتجات بريق" className="core-switches flex flex-wrap justify-center gap-2">
            {items.map(({ id, name }) => (
              <button key={id} type="button" aria-pressed={chosen === id} onClick={() => setChosen(chosen === id ? null : id)} className="core-switch">
                {name}
              </button>
            ))}
          </div>
          <p aria-live="polite" className="mx-auto mt-3 flex min-h-[3.6em] max-w-[34rem] items-start justify-center px-2 text-center text-[0.95rem] leading-[1.8] text-text-muted">
            {service ? (
              <span>
                {service.short}{" "}
                <Link href={`/services/${service.slug}`} className="whitespace-nowrap font-bold text-ice underline underline-offset-4">
                  شوف التفاصيل
                </Link>
              </span>
            ) : (
              "دوس على أي واحدة، ووصّلها بالكهربا."
            )}
          </p>
        </div>
      </div>
    </>
  );
}
