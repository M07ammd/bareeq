"use client";

import Link from "next/link";
import { memo, useEffect, useRef, useState, type ComponentType } from "react";
import { useInView, useReducedMotion } from "motion/react";
import { ArrowUpLeft } from "lucide-react";
import { getService, type Service } from "@/data/services";
import { Reveal } from "@/components/animations/Reveal";
import { SplitReveal } from "@/components/animations/SplitReveal";
import { Button } from "@/components/ui/Button";
import { ChromeSparkle } from "@/components/ui/ChromeSparkle";
import { CashierStage, FilmStage, FlowStage, LoyaltyStage, MenuStage, MotionStage, NedaaStage, StoreStage, type StageProps } from "./UniverseVisuals";

type Tile = {
  slug: string;
  group: string;
  Stage: ComponentType<StageProps>;
  /** subtle per-service light, all from the same blue/chrome family */
  accent: string;
  /** grid placement: 1 col on phones, 2 from 560px, 3 on desktop (two zig-zag rows, a row of three, then Flow full width) */
  span: string;
};

/** display order 01 → 08 (the services data uses the same order for the footer and sitemap) */
const tiles: Tile[] = [
  { slug: "nedaa", group: "Hospitality", Stage: NedaaStage, accent: "22 119 255", span: "min-[560px]:col-span-2" },
  { slug: "loyalty", group: "Hospitality", Stage: LoyaltyStage, accent: "142 162 255", span: "" },
  { slug: "menu", group: "Hospitality", Stage: MenuStage, accent: "102 199 255", span: "" },
  { slug: "cashier", group: "Hospitality", Stage: CashierStage, accent: "54 223 255", span: "min-[560px]:col-span-2" },
  { slug: "ai-video-ads", group: "Creative", Stage: FilmStage, accent: "200 205 212", span: "" },
  { slug: "ai-motion-graphics", group: "Creative", Stage: MotionStage, accent: "123 140 255", span: "" },
  { slug: "shopify-store", group: "E-commerce", Stage: StoreStage, accent: "70 170 255", span: "min-[560px]:col-span-2 lg:col-span-1" },
  { slug: "ai-automation", group: "Automation", Stage: FlowStage, accent: "54 223 255", span: "min-[560px]:col-span-2 lg:col-span-3" },
];

const groups = [
  { name: "Hospitality", count: 4 },
  { name: "Creative", count: 2 },
  { name: "E-commerce", count: 1 },
  { name: "Automation", count: 1 },
];

const TICK_MS = 750;
/** the frame every stage rests on when motion is reduced: a "finished" moment for each */
const STILL_FRAME = 7;

/** The homepage services section: eight clickable service experiences, each with its own live visual. */
export function ServicesUniverse() {
  const reduced = useReducedMotion();
  const gridRef = useRef<HTMLUListElement>(null);
  const inView = useInView(gridRef, { margin: "0px 0px -10% 0px" });
  const playing = inView && !reduced;

  // light follows the pointer inside the tile under it (mouse only)
  const onPointerMove = (e: React.PointerEvent<HTMLUListElement>) => {
    if (e.pointerType !== "mouse") return;
    const tile = (e.target as HTMLElement).closest<HTMLElement>(".un-tile");
    if (!tile) return;
    const r = tile.getBoundingClientRect();
    tile.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
    tile.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
  };

  // phones: which card is centred in the swipe row
  const [active, setActive] = useState(0);
  const cardCenters = () => {
    const ul = gridRef.current;
    if (!ul) return null;
    const box = ul.getBoundingClientRect();
    const mid = box.left + box.width / 2;
    return { ul, mid, items: [...ul.children].map((li) => li.getBoundingClientRect()) };
  };
  const onSwipe = () => {
    const c = cardCenters();
    if (!c || c.ul.scrollWidth <= c.ul.clientWidth) return;
    let best = 0;
    c.items.forEach((r, i) => {
      if (Math.abs(r.left + r.width / 2 - c.mid) < Math.abs(c.items[best].left + c.items[best].width / 2 - c.mid)) best = i;
    });
    setActive(best);
  };
  const goTo = (i: number) => {
    const c = cardCenters();
    const r = c?.items[i];
    if (!c || !r) return;
    c.ul.scrollBy({ left: r.left + r.width / 2 - c.mid, behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <div className="section overflow-x-clip">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <p className="mb-5 flex items-center gap-3">
              <ChromeSparkle idSuffix="su-label" className="twinkle h-4 w-4" />
              <span className="font-display text-base font-bold text-ice">خدمات بريق</span>
              <span aria-hidden className="label hidden sm:inline">Service universe</span>
            </p>
            <h2 id="services-title" className="text-[2.1rem] font-extrabold leading-[1.3] text-text md:text-[3.4rem]">
              <SplitReveal text="اختار اللي محتاجه، وسيب الباقي علينا." wordClassName="chrome-text" />
            </h2>
            <Reveal delay={0.25} y={16}>
              <p className="mt-5 max-w-2xl text-lg leading-[1.9] text-text-muted md:text-xl">
                أدوات للكافيهات والمطاعم، وفيديو وموشن، ومتاجر أونلاين، وأتمتة. دوس على أي خدمة وشوف بتشتغل إزاي.
              </p>
            </Reveal>
          </div>

          {/* the three practices at a glance */}
          <Reveal delay={0.3} className="hidden shrink-0 min-[560px]:block">
            <ul aria-hidden className="flex flex-wrap gap-2 lg:flex-col lg:items-end">
              {groups.map((g) => (
                <li key={g.name} className="chip list-none" dir="ltr">
                  <span className="label !text-[0.55rem] !text-ice">{String(g.count).padStart(2, "0")}</span>
                  <span className="label !text-[0.55rem]">{g.name}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        {/* phones: a row of cards you swipe through; from 560px: the zig-zag grid */}
        <Reveal>
          <ul
            ref={gridRef}
            data-play={playing ? "on" : "off"}
            onPointerMove={onPointerMove}
            onScroll={onSwipe}
            aria-label="خدمات بريق"
            className="un-grid no-scrollbar -mx-5 mt-10 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 min-[560px]:mx-0 min-[560px]:mt-12 min-[560px]:grid min-[560px]:grid-cols-2 min-[560px]:gap-4 min-[560px]:overflow-visible min-[560px]:px-0 min-[560px]:pb-0 lg:mt-16 lg:grid-cols-3 lg:gap-5"
          >
            {tiles.map((tile, i) => {
              const service = getService(tile.slug);
              if (!service) return null;
              return (
                <li key={tile.slug} className={`w-[82%] max-w-[21rem] shrink-0 snap-center list-none min-[560px]:w-auto min-[560px]:max-w-none ${tile.span}`}>
                  <ServiceTile service={service} tile={tile} index={i} total={tiles.length} />
                </li>
              );
            })}
          </ul>
        </Reveal>

        {/* phones: where you are in the row; each dot jumps to its card */}
        <div className="mt-5 flex items-center justify-center gap-2 min-[560px]:hidden">
          {tiles.map((tile, i) => (
            <button
              key={tile.slug}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`الخدمة ${i + 1} من ${tiles.length}`}
              aria-current={i === active ? "true" : undefined}
              className={`h-2 rounded-full transition-all duration-300 ${i === active ? "w-6 bg-ice" : "w-2 bg-white/25"}`}
            />
          ))}
        </div>
        <p aria-hidden className="label mt-3 text-center !text-[0.55rem] min-[560px]:hidden">← Swipe →</p>

        <Reveal className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-8">
          <p className="text-text-muted">مش عارف تبدأ منين؟ احكيلنا عن شغلك، ونقولك إيه اللي هيفرق معاك.</p>
          <Button href="/contact" variant="glass">
            كلّمنا
          </Button>
        </Reveal>
      </div>
    </div>
  );
}

/** One service's live visual. It keeps its own clock, so a tick redraws this stage only, and only while it is on screen. */
function LiveStage({ Stage }: { Stage: ComponentType<StageProps> }) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref);
  const [t, setT] = useState(0);
  useEffect(() => {
    if (!inView || reduced) return;
    const id = setInterval(() => setT((v) => v + 1), TICK_MS);
    return () => clearInterval(id);
  }, [inView, reduced]);
  return (
    <span ref={ref} aria-hidden className="un-stage @container">
      <Stage t={reduced ? STILL_FRAME : t} />
      <span className="un-sheen" />
    </span>
  );
}

const ServiceTile = memo(function ServiceTile({ service, tile, index, total }: { service: Service; tile: Tile; index: number; total: number }) {
  const num = String(index + 1).padStart(2, "0");
  return (
    <Link
      href={`/services/${service.slug}`}
      aria-label={`${service.nameEn}: ${service.descriptor}. اكتشف الخدمة`}
      className="un-tile group"
      style={{ "--accent": tile.accent } as React.CSSProperties}
    >
      <LiveStage Stage={tile.Stage} />

      <span className="flex min-w-0 flex-1 flex-col px-2 pb-2 pt-4 min-[560px]:pt-5 sm:px-3">
        <span aria-hidden className="flex items-center justify-between gap-3" dir="ltr">
          <span className="label min-w-0 truncate !text-[0.55rem] !text-ice min-[560px]:!text-[0.6rem]">{tile.group}</span>
          <span className="label !text-[0.55rem] min-[560px]:!text-[0.6rem]">{num} / {String(total).padStart(2, "0")}</span>
        </span>
        <span className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="un-name font-latin chrome-text text-xl min-[560px]:text-2xl">{service.nameEn}</span>
          <span className="font-display text-base font-bold text-text min-[560px]:text-lg">{service.descriptor}</span>
        </span>
        <span className="mt-2 block max-w-xl text-[0.95rem] leading-[1.8] text-text-muted min-[560px]:text-base min-[560px]:leading-[1.85]">{service.short}</span>
        <span className="un-cue mt-auto flex items-center gap-1.5 pt-4 text-sm font-bold text-ice min-[560px]:pt-5 min-[560px]:text-base">
          اكتشف الخدمة
          <ArrowUpLeft aria-hidden className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </span>
    </Link>
  );
});
