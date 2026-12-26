"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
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

const HALF = items.length / 2;
const round = (i: number) => ((i % items.length) + items.length) % items.length;
/** How many names lie between this one and the chosen one, the short way round: -4 to 3, and more is further left. */
const away = (i: number, turn: number) => round(i - turn + HALF) - HALF;

const Star = ({ className = "svc-star" }) => (
  <svg aria-hidden viewBox="0 0 24 24" className={className}>
    <path d="M12 0c1 7 5 11 12 12-7 1-11 5-12 12-1-7-5-11-12-12C7 11 11 7 12 0z" />
  </svg>
);

/**
 * The home page's services: one stage, one service on it at a time. Pressing a name, or pushing the scene aside,
 * brings the next one, and it also changes by itself every few seconds. The names stand on an arc of light that turns
 * until the chosen one is under the star. The light running from the star to the next name is the clock: it stops
 * while the text or a name is pointed at, something is focused or the scene is held (globals.css). three.js loads after the opening scene has played, or as soon as the stage is on screen.
 * Without WebGL each service is a picture, and with reduced motion nothing slides or moves.
 */
export function ServicesStage() {
  const reduced = !!useReducedMotion();
  const canvas = useRef<HTMLCanvasElement>(null);
  const show = useRef<Show | null>(null);
  const now = useRef(FIRST);
  /** How far the arc has turned, and how far it had before. It only grows or shrinks, so it never runs back the long way. */
  const [[turn, was], setTurn] = useState([FIRST, FIRST]);
  const active = round(turn);
  const names = useRef<HTMLDivElement>(null);
  const finger = useRef({ from: 0, by: 0, down: false });
  const [touched, setTouched] = useState(false);
  const [seen, setSeen] = useState(false);
  const [state, setState] = useState<"waiting" | "ready" | "picture">("waiting");

  /** `way` is the side the new one comes from. The names run right to left, so a later one comes from the left. */
  const go = useCallback((i: number, way?: number, byItself = false) => {
    const next = round(i);
    if (next === now.current) return;
    const by = away(next, now.current);
    show.current?.pick(items[next].id, way ?? (by > 0 ? -1 : 1));
    now.current = next;
    setTurn(([at]) => [at + by, at]);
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

  /* the arc follows a finger, and a clear push turns it by one name */
  const hold = (e: PointerEvent) => Object.assign(finger.current, { from: e.clientX, by: 0, down: true });
  const pull = (e: PointerEvent) => {
    if (!finger.current.down || e.pointerType === "mouse") return;
    finger.current.by = e.clientX - finger.current.from;
    names.current?.style.setProperty("--pull", `${finger.current.by * 0.7}px`);
  };
  const drop = (e: PointerEvent) => {
    const { by, down } = finger.current;
    finger.current.down = false;
    names.current?.style.removeProperty("--pull");
    if (down && e.type === "pointerup" && Math.abs(by) > 36) go(now.current + Math.sign(by));
  };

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

      <div
        ref={names}
        role="group"
        aria-label="خدمات بريق"
        className="svc-names"
        onPointerDown={hold}
        onPointerMove={pull}
        onPointerUp={drop}
        onPointerCancel={drop}
        onPointerLeave={drop}
      >
        {/* one unit wide is one name further, one unit high is one --drop */}
        <svg aria-hidden viewBox="0 0 9 20.25" preserveAspectRatio="none" className="svc-line">
          <linearGradient id="svc-light">
            <stop offset="0.02" stopColor="#66c7ff" stopOpacity="0" />
            <stop offset="0.3" stopColor="#66c7ff" stopOpacity="0.5" />
            <stop offset="0.5" stopColor="#dff3ff" stopOpacity="0.85" />
            <stop offset="0.7" stopColor="#66c7ff" stopOpacity="0.5" />
            <stop offset="0.98" stopColor="#66c7ff" stopOpacity="0" />
          </linearGradient>
          <path d="M0 20.25Q4.5 -20.25 9 20.25" stroke="url(#svc-light)" />
        </svg>
        <svg key={`run-${turn}`} aria-hidden viewBox="0 0 1 1" preserveAspectRatio="none" className="svc-run">
          <path d="M1 0Q.5 0 0 1" />
        </svg>
        <Star key={turn} className="svc-hub" />
        {items.map(({ id, short }, i) => {
          const k = away(i, turn);
          return (
            <button
              key={id}
              type="button"
              aria-pressed={i === active}
              data-far={Math.abs(k)}
              // it left the arc at one end and comes back at the other: no flying across
              data-round={k - away(i, was) !== was - turn || undefined}
              style={{ "--k": k } as CSSProperties}
              onClick={() => go(i)}
              onFocus={(e) => {
                // on a phone only three names show: a keyboard that reaches another one brings it in
                const { left, right } = e.currentTarget.getBoundingClientRect();
                if ((left < 0 || right > window.innerWidth) && e.currentTarget.matches(":focus-visible")) go(i);
              }}
              className="svc-pick"
            >
              <span>{short}</span>
            </button>
          );
        })}
      </div>
      <p aria-live="polite" className="sr-only">
        {touched ? `${items[active].name}: ${getService(items[active].slug)?.short}` : ""}
      </p>
    </div>
  );
}
