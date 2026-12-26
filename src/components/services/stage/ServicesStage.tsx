"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { useReducedMotion } from "motion/react";
import { getService } from "@/data/services";
import type { ModelId } from "./models";
import type { Show } from "./scene";

type Item = {
  id: ModelId;
  slug: string;
  name: string;
  /** the short name on its button */
  short: string;
  /** how wide its English name is in Michroma, in em: the big word is fitted to the stage with it */
  em: number;
};

const items: Item[] = [
  { id: "nedaa", slug: "nedaa", name: "نداء الزبون", short: "النداء", em: 4.08 },
  { id: "loyalty", slug: "loyalty", name: "كارت الأختام الرقمي", short: "الولاء", em: 4.56 },
  { id: "menu", slug: "menu", name: "المنيو الرقمي", short: "المنيو", em: 3.58 },
  { id: "cashier", slug: "cashier", name: "سيستم الكاشير", short: "الكاشير", em: 4.59 },
  { id: "film", slug: "ai-video-ads", name: "إعلانات الفيديو", short: "الفيديو", em: 2.44 },
  { id: "motion", slug: "ai-motion-graphics", name: "موشن جرافيك", short: "الموشن", em: 4.4 },
  { id: "store", slug: "shopify-store", name: "متاجر Shopify", short: "المتجر", em: 3.53 },
  { id: "flow", slug: "ai-automation", name: "الأتمتة والشات بوت", short: "الأتمتة", em: 2.86 },
];
/** Seconds before the next service comes by itself, and how long one stays that the visitor picked. */
const EVERY = 4;
const PICKED = 9;
const FIRST = items.findIndex(({ id }) => id === "cashier");

const Star = () => (
  <svg aria-hidden viewBox="0 0 24 24" className="svc-star">
    <path d="M12 0c1 7 5 11 12 12-7 1-11 5-12 12-1-7-5-11-12-12C7 11 11 7 12 0z" />
  </svg>
);

/**
 * The home page's services: one stage, one service on it at a time. Pressing a name, or pushing the scene aside,
 * brings the next one, and it also changes by itself every few seconds. The filling button is that clock: it stops
 * while the text is pointed at, something is focused or the scene is held (globals.css). three.js loads after the opening scene has played, or as soon as the stage is on screen.
 * Without WebGL each service is a picture, and with reduced motion nothing slides or moves.
 */
export function ServicesStage() {
  const reduced = !!useReducedMotion();
  const canvas = useRef<HTMLCanvasElement>(null);
  const show = useRef<Show | null>(null);
  const now = useRef(FIRST);
  const [active, setActive] = useState(FIRST);
  const [touched, setTouched] = useState(false);
  const [seen, setSeen] = useState(false);
  const [state, setState] = useState<"waiting" | "ready" | "picture">("waiting");

  /** `way` is the side the new one comes from. The names run right to left, so a later one comes from the left. */
  const go = useCallback((i: number, way?: number, byItself = false) => {
    const next = (i + items.length) % items.length;
    if (next === now.current) return;
    show.current?.pick(items[next].id, way ?? (next > now.current ? -1 : 1));
    now.current = next;
    setActive(next);
    setTouched(!byItself);
  }, []);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const watch = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting), { threshold: 0.4 });
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    let gone = false;
    let started = false;
    const start = async () => {
      if (started || gone) return;
      started = true;
      watch.disconnect();
      try {
        const { createShow } = await import("./scene");
        if (gone) return;
        const first = items[now.current].id;
        const made = await createShow({
          canvas: el,
          first,
          still: reduced,
          // pushed to the right: the one waiting on the left comes in
          onSwipe: (way) => go(now.current + way, -way),
          onReady: () => !gone && setState("ready"),
        });
        if (gone) return made.destroy();
        show.current = made;
        // another name was pressed while it was loading
        if (items[now.current].id !== first) made.pick(items[now.current].id, -1);
      } catch (error) {
        console.warn("[ServicesStage] no 3D here, showing the pictures", error);
        if (!gone) setState("picture");
      }
    };
    const watch = new IntersectionObserver(([entry]) => entry.isIntersecting && start());
    watch.observe(el);
    // while the visitor is still at the top it gets ready on its own, after the opening scene has played
    const later = setTimeout(start, 5500);
    return () => {
      gone = true;
      clearTimeout(later);
      watch.disconnect();
      show.current?.destroy();
      show.current = null;
    };
  }, [reduced, go]);

  return (
    <div
      id="services-stage"
      className="svc"
      data-live={(!reduced && seen && state !== "waiting") || undefined}
      style={{ "--wait": `${touched ? PICKED : EVERY}s` } as CSSProperties}
      onAnimationEnd={(e) => e.animationName === "svc-clock" && go(now.current + 1, -1, true)}
    >
      <h2 id="services-title" className="svc-title">
        <span className="chrome-text">اختار اللي محتاجه،</span> <span className="chrome-text">وسيب الباقي علينا.</span>
      </h2>

      <div className="svc-stage">
        {items.map(({ id, slug, em }, i) => (
          <span key={id} aria-hidden data-on={i === active || undefined} className="svc-word" style={{ "--em": em } as CSSProperties}>
            {getService(slug)?.nameEn}
          </span>
        ))}
        <canvas ref={canvas} aria-hidden className="svc-canvas" data-ready={state === "ready" || undefined} />
        {state === "picture" && (
          // eslint-disable-next-line @next/next/no-img-element -- a fallback that most visitors never load
          <img src={`/services-stage/still-${items[active].id}.webp`} alt="" className="svc-picture" />
        )}
      </div>

      <div className="svc-texts">
        {items.map(({ id, slug, name }, i) => {
          const service = getService(slug);
          if (!service) return null;
          return (
            <article key={id} data-on={i === active || undefined} className="svc-one">
              <div className="svc-text">
                <h3 className="svc-name">
                  <span className="chrome-text">{name}</span>
                  <Star />
                </h3>
                <p>{service.short}</p>
                <Link href={`/services/${slug}`} className="btn btn-chrome">
                  شوف التفاصيل<span className="sr-only">: {name}</span>
                </Link>
              </div>
              <ul className="svc-points">
                {service.features.slice(0, 3).map(({ title }) => (
                  <li key={title}>
                    <Star />
                    {title}
                  </li>
                ))}
              </ul>
            </article>
          );
        })}
      </div>

      <div role="group" aria-label="خدمات بريق" className="svc-names">
        {items.map(({ id, short }, i) => (
          <button key={id} type="button" aria-pressed={i === active} onClick={() => go(i)} className="svc-pick">
            {short}
          </button>
        ))}
      </div>
      <p aria-live="polite" className="sr-only">
        {touched ? `${items[active].name}: ${getService(items[active].slug)?.short}` : ""}
      </p>
    </div>
  );
}
