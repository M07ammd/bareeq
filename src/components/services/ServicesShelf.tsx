"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useReducedMotion } from "motion/react";
import { services, type Service } from "@/data/services";
import { ServiceIcon } from "./ServiceIcon";
import { Button } from "@/components/ui/Button";
import { PhotoFill } from "@/components/ui/PhotoFill";

/* ---------------------------------------------------------------------------------------------------------
   The services as a deck of cards on a pinned stage. The section holds the screen while you scroll and the
   cards play four moves under the headline:
     fan (resting along the bottom) → scatter (thrown to the edges) → pile (gathered in the centre)
     → wheel (fanned along a wide arc that turns as you keep scrolling, so every service passes by).
   The services twice over (the second set is decorative and hidden from assistive tech), so
   the wheel is always full. Each card is a link to its service page.
   Positions are computed per frame in JS and written straight to transforms (no React renders while
   scrolling); every card chases its target with its own inertia, so they arrive one after another.
   The loop only runs while the section is on screen. Reduced motion: a plain grid, no pinning.
   --------------------------------------------------------------------------------------------------------- */

type Pose = { x: number; y: number; r: number; s: number; o: number };
/** the services, then the same again (decorative) so the wheel is always full */
const N = services.length;
const CARDS = N * 2;
const deck: { service: Service; dup: boolean }[] = Array.from({ length: CARDS }, (_, i) => ({
  service: services[i % services.length],
  dup: i >= services.length,
}));

/** short Latin tag per practice, printed on the cards */
const practice: Record<Service["category"], string> = {
  automation: "AI · AUTOMATION",
  hospitality: "HOSPITALITY",
  creative: "AI · CREATIVE",
  commerce: "E-COMMERCE",
};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const range = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
const eInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
/* cubic-bezier(.25,.75,.2,1) "glide", approximated by an ease-out quint (close enough for positions) */
const eGlide = (t: number) => 1 - Math.pow(1 - t, 4);
const mix = (a: Pose, b: Pose, t: number): Pose => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
  r: a.r + (b.r - a.r) * t,
  s: a.s + (b.s - a.s) * t,
  o: a.o + (b.o - a.o) * t,
});
const deg = (rad: number) => (rad * 180) / Math.PI;
/** 0 → steps, holding on each whole step for half its share of the scroll and easing between them. */
const steppedTurn = (t: number, steps: number) => {
  const x = t * steps;
  const k = Math.min(steps - 1, Math.floor(x));
  return k + eInOut(clamp01((x - k - 0.25) / 0.5));
};

/** Stage geometry for the current size. Laid out left-to-right, then mirrored for RTL. */
function layout(W: number, H: number) {
  const mobile = W < 820 && W < H * 1.1;
  const cw = mobile ? Math.min(W * 0.46, H * 0.27) : Math.min(Math.min(W / 1440, H / 780) * 218, 220);
  /* angular step that keeps a chord of 1.05 card widths between neighbours on a circle of radius R */
  const step = (R: number) => 2 * Math.asin(Math.min(1, (1.05 * cw) / (2 * R)));
  return { mobile, cw, ch: cw * 1.32, step };
}

const SCATTER_DESKTOP = [
  [0.08, 0.5, -20], [0.2, 0.88, -12], [0.8, 0.86, 14], [0.38, 1.04, -8], [0.92, 0.46, 16], [0.62, 1.04, 9],
] as const;
const SCATTER_MOBILE = [
  [0.14, 0.72, -14], [0.86, 0.68, 12], [0.32, 0.98, -8], [0.7, 1.02, 9], [0.04, 1.06, -18], [0.96, 1.1, 16],
] as const;

/** Where card i should be at story progress p (0 → 1 across the pinned section). */
function target(i: number, p: number, W: number, H: number): Pose {
  const { mobile, cw, step } = layout(W, H);

  // 1. fan: the front cards (one per service) resting along a gentle arc at the bottom; the rest wait off stage
  let fan: Pose;
  if (i < N) {
    const R = mobile ? W * 1.6 : (1250 * W) / 1440;
    // phones fit about two cards: centre the fan on the first two so the deck opens on service 01 (right edge in RTL)
    const th = (i - (mobile ? 0.5 : (N - 1) / 2)) * step(R);
    const cx = mobile ? W * 0.5 : W * 0.55;
    const cy = H * 0.7 + R;
    fan = { x: cx + R * Math.sin(th) - (mobile ? 0 : W * 0.02), y: cy - R * Math.cos(th) + (mobile ? cw * 0.2 : 0), r: deg(th), s: 1, o: 1 };
  } else {
    fan = { x: W * 0.5, y: H * 1.4, r: 0, s: 1, o: 0 };
  }

  // 2. scatter: thrown toward the edges, clear of the headline
  const sc = i < N ? (mobile ? SCATTER_MOBILE : SCATTER_DESKTOP)[i % 6] : null;
  const scatter: Pose = sc ? { x: W * sc[0], y: H * sc[1], r: sc[2], s: 1, o: 1 } : fan;

  // 3. pile: gathered in the centre, each card a few degrees off
  const pile: Pose = {
    x: W * 0.5 + ((i % 3) - 1) * cw * 0.08,
    y: H * (mobile ? 0.64 : 0.66) + (((i * 7) % 5) - 2) * cw * 0.04,
    r: (i % 2 ? 1 : -1) * (4 + i * 1.3),
    s: 1,
    o: 1,
  };

  // 4. wheel: one slot per card on a wide arc along the bottom, turning with the scroll
  // phones: a flatter, larger arc with one card resting dead centre
  const R = mobile ? W * 1.7 : (900 * W) / 1440;
  // desktop: one smooth turn of N slots, every service passes the centre.
  // phones show about one card at a time, so step through them, resting on each card before moving to the next.
  const turn = mobile ? steppedTurn(range(p, 0.44, 0.96), N - 1) : eInOut(range(p, 0.46, 0.94)) * N;
  const slot = ((((i - turn) % CARDS) + CARDS) % CARDS) - (mobile ? CARDS / 2 : CARDS / 2 - 0.5);
  const ang = slot * step(R);
  const cx = W * 0.5;
  // short phones (e.g. 360×640) sit the wheel a little lower so it clears the button
  const cy = H * (mobile ? (H < 720 ? 0.69 : 0.64) : 0.74) + R;
  const edge = Math.abs(deg(ang));
  const wheel: Pose = { x: cx + R * Math.sin(ang), y: cy - R * Math.cos(ang), r: deg(ang), s: 1, o: edge < 50 ? 1 : clamp01((62 - edge) / 12) };

  // blend the moves
  let pose = mix(fan, scatter, eInOut(range(p, 0.004, 0.1)));
  if (i >= N) pose = { ...pose, o: 0 };
  const toPile = eInOut(range(p, 0.16, 0.28));
  pose = mix(pose, { ...pile, o: i < N ? 1 : toPile }, toPile);
  pose = mix(pose, wheel, eGlide(range(p, 0.28, 0.42)));
  return pose;
}

/** RTL: mirror the stage so the deck reads (and the wheel travels) in the reading direction. */
const mirror = (q: Pose, W: number): Pose => ({ ...q, x: W - q.x, r: -q.r });

function Card({ service, dup, index }: { service: Service; dup: boolean; index: number }) {
  return (
    <Link
      href={`/services/${service.slug}`}
      aria-hidden={dup || undefined}
      tabIndex={dup ? -1 : undefined}
      className="svc-card group"
    >
      <span className="svc-card-inner">
        <PhotoFill src={service.image.src} alt="" sizes="260px" />
        <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-void via-void/55 to-transparent" />
        <span aria-hidden className="icon-disc absolute start-[7%] top-[6%] h-[18%] w-auto aspect-square">
          <ServiceIcon name={service.icon} className="h-1/2 w-1/2" />
        </span>
        <span aria-hidden className="label absolute left-[8%] top-[8%] !text-[0.55em] !text-chrome/80">
          {String((index % services.length) + 1).padStart(2, "0")}
        </span>
        <span className="absolute inset-x-[8%] bottom-[7%] text-start">
          <span aria-hidden className="label block text-right !text-[0.5em] !tracking-[0.12em] !text-ice">
            {practice[service.category]}
          </span>
          <span className="mt-[0.3em] block font-display text-[max(1.35em,18px)] font-extrabold leading-[1.3] text-text">{service.nameAr}</span>
          {/* what the service does, in one short line (up to three lines on narrow cards) */}
          <span className="svc-card-desc mt-[0.35em] block text-[max(0.66em,11px)] leading-[1.6] text-text-muted">{service.short}</span>
        </span>
      </span>
    </Link>
  );
}

function Headline({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`mx-auto max-w-3xl px-5 text-center ${compact ? "" : "pointer-events-auto"}`}>
      <p aria-hidden className="label mx-auto mb-5 flex w-fit items-center gap-3 !text-ice">
        <span className="hidden h-px w-8 bg-ice/50 sm:inline-block" />
        Services
        <span className="hidden h-px w-8 bg-ice/50 sm:inline-block" />
      </p>
      <h2 id="services-title" className="text-[clamp(1.9rem,3.3vw,3.3rem)] font-extrabold leading-[1.3]">
        <span className="glint">كل اللي مشروعك محتاجه</span>
        <br />
        <span className="ice-text">في مكان واحد.</span>
      </h2>
      <p className="mx-auto mt-4 max-w-md text-base text-text-muted max-sm:hidden [@media(max-height:700px)]:hidden">سبع خدمات في أربع مجالات. اختار اللي يناسبك وادخل على تفاصيله.</p>
      <div className="mt-5 [@media(max-height:700px)]:mt-3">
        <Button href="/contact" variant="chrome">
          خلّينا نبدأ مشروعك
        </Button>
      </div>
    </div>
  );
}

export function ServicesShelf() {
  const reduced = !!useReducedMotion();
  const sectionRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (reduced) return;
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return;

    let W = stage.clientWidth;
    let H = stage.clientHeight;
    const shown: Pose[] = [];
    let raf = 0;
    let last = 0;
    let visibleAt = 0;
    // entrance order (from the middle out), like a hand being laid down
    const mid = Math.floor((N - 1) / 2);
    const order = Array.from({ length: CARDS }, (_, k) => k).sort((a, b) => (a < N ? Math.abs(a - mid) : 99 + a) - (b < N ? Math.abs(b - mid) : 99 + b));

    const applySize = () => {
      W = stage.clientWidth;
      H = stage.clientHeight;
      const { cw, ch } = layout(W, H);
      stage.style.setProperty("--cw", `${cw}px`);
      stage.style.setProperty("--ch", `${ch}px`);
    };
    applySize();

    const progress = () => {
      const r = section.getBoundingClientRect();
      return clamp01(-r.top / Math.max(1, r.height - window.innerHeight));
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = last ? Math.min(64, now - last) : 16.67;
      last = now;
      const p = progress();
      for (let i = 0; i < CARDS; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;
        let t = target(i, p, W, H);
        // entrance: each card waits its turn below the stage, then rises
        if (now - visibleAt < order.indexOf(i) * 70 + 120 && p < 0.004) t = { ...t, y: H + layout(W, H).ch, r: t.r + 8, o: t.o };
        const goal = mirror(t, W);
        const cur = shown[i] ?? { ...goal, y: H + layout(W, H).ch * 1.2, r: goal.r + 8 };
        const w = 0.07 + (i % 4) * 0.01;
        const k = 1 - Math.pow(1 - w, dt / 16.67);
        const next = mix(cur, goal, k);
        shown[i] = next;
        el.style.transform = `translate3d(${(next.x).toFixed(1)}px, ${(next.y).toFixed(1)}px, 0) translate(-50%, -50%) rotate(${next.r.toFixed(2)}deg) scale(${next.s.toFixed(3)})`;
        el.style.opacity = next.o.toFixed(3);
        el.style.visibility = next.o < 0.02 ? "hidden" : "visible";
      }
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (!visibleAt) visibleAt = performance.now();
          if (!raf) {
            last = 0;
            raf = requestAnimationFrame(frame);
          }
        } else if (raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      },
      { rootMargin: "200px 0px" },
    );
    io.observe(section);
    const ro = new ResizeObserver(applySize);
    ro.observe(stage);
    setReady(true);

    return () => {
      io.disconnect();
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [reduced]);

  if (reduced) {
    return (
      <div className="section">
        <Headline compact />
        <ul className="mx-auto mt-14 grid max-w-6xl grid-cols-2 gap-4 px-5 sm:px-8 md:grid-cols-3 md:gap-6">
          {services.map((s, i) => (
            <li key={s.slug} className="svc-static list-none">
              <Card service={s} dup={false} index={i} />
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div ref={sectionRef} className="relative h-[520svh]">
      <div ref={stageRef} className="svc-stage sticky top-0 h-[100svh] overflow-clip">
        {/* the headline sits above the deck */}
        <div className="pointer-events-none absolute inset-x-0 top-[13%] z-[4] md:top-[12%]">
          <Headline />
        </div>
        {/* the deck */}
        <ul aria-label="خدماتنا" className={`absolute inset-0 z-[2] transition-opacity duration-500 ${ready ? "opacity-100" : "opacity-0"}`}>
          {deck.map(({ service, dup }, i) => (
            <li key={`${service.slug}-${i}`} aria-hidden={dup || undefined} className="list-none">
              <div ref={(el) => void (cardRefs.current[i] = el)} className="svc-card-pos">
                <Card service={service} dup={dup} index={i} />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
