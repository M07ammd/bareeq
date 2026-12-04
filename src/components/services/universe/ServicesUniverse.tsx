"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ComponentType } from "react";
import { useInView, useReducedMotion } from "motion/react";
import { ArrowUpLeft } from "lucide-react";
import { getService, type Service } from "@/data/services";
import { Reveal } from "@/components/animations/Reveal";
import { SplitReveal } from "@/components/animations/SplitReveal";
import { Button } from "@/components/ui/Button";
import { ChromeSparkle } from "@/components/ui/ChromeSparkle";
import { FilmStage, FlowStage, LoyaltyStage, MenuStage, MotionStage, NedaaStage, type StageProps } from "./UniverseVisuals";

type Tile = {
  slug: string;
  group: string;
  Stage: ComponentType<StageProps>;
  /** subtle per-service light, all from the same blue/chrome family */
  accent: string;
  /** grid placement: 1 col on phones, 2 from 560px, 3 on desktop (zig-zag wide / narrow) */
  span: string;
};

/** display order 01 → 06 (independent of the data order the footer and sitemap use) */
const tiles: Tile[] = [
  { slug: "ai-automation", group: "AI & Automation", Stage: FlowStage, accent: "54 223 255", span: "min-[560px]:col-span-2" },
  { slug: "nedaa", group: "Smart Hospitality", Stage: NedaaStage, accent: "22 119 255", span: "" },
  { slug: "loyalty", group: "Smart Hospitality", Stage: LoyaltyStage, accent: "142 162 255", span: "" },
  { slug: "menu", group: "Smart Hospitality", Stage: MenuStage, accent: "102 199 255", span: "min-[560px]:col-span-2" },
  { slug: "ai-video-ads", group: "AI Creative", Stage: FilmStage, accent: "200 205 212", span: "lg:col-span-2" },
  { slug: "ai-motion-graphics", group: "AI Creative", Stage: MotionStage, accent: "123 140 255", span: "" },
];

const groups = [
  { name: "AI & Automation", count: 1 },
  { name: "Smart Hospitality", count: 3 },
  { name: "AI Creative", count: 2 },
];

const TICK_MS = 750;
/** the frame every stage rests on when motion is reduced: a "finished" moment for each */
const STILL_FRAME = 7;

/** The homepage services section: six clickable service experiences, each with its own live visual. */
export function ServicesUniverse() {
  const reduced = useReducedMotion();
  const gridRef = useRef<HTMLUListElement>(null);
  const inView = useInView(gridRef, { margin: "0px 0px -10% 0px" });
  const [t, setT] = useState(0);
  const playing = inView && !reduced;

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => setT((v) => v + 1), TICK_MS);
    return () => clearInterval(id);
  }, [playing]);

  // light follows the pointer inside the tile under it (mouse only)
  const onPointerMove = (e: React.PointerEvent<HTMLUListElement>) => {
    if (e.pointerType !== "mouse") return;
    const tile = (e.target as HTMLElement).closest<HTMLElement>(".un-tile");
    if (!tile) return;
    const r = tile.getBoundingClientRect();
    tile.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
    tile.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
  };

  const frame = reduced ? STILL_FRAME : t;

  return (
    <div className="section overflow-x-clip">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <p className="mb-5 flex items-center gap-3">
              <ChromeSparkle idSuffix="su-label" className="twinkle h-4 w-4" />
              <span className="font-display text-base font-bold text-ice">اكتشف حلول بريق</span>
              <span aria-hidden className="label hidden sm:inline">Service universe</span>
            </p>
            <h2 id="services-title" className="text-[2.1rem] font-extrabold leading-[1.3] text-text md:text-[3.4rem]">
              <SplitReveal text="كل خدمة بتفتحلك إمكانية جديدة." wordClassName="chrome-text" />
            </h2>
            <Reveal delay={0.25} y={16}>
              <p className="mt-5 max-w-2xl text-lg leading-[1.9] text-text-muted md:text-xl">
                من الأنظمة الذكية لتجارب العملاء والإبداع البصري، اكتشف الحل اللي يناسب مشروعك.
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

        <ul
          ref={gridRef}
          data-play={playing ? "on" : "off"}
          onPointerMove={onPointerMove}
          className="un-grid mt-10 grid grid-cols-2 gap-2.5 min-[560px]:mt-12 min-[560px]:gap-4 lg:mt-16 lg:grid-cols-3 lg:gap-5"
        >
          {tiles.map((tile, i) => {
            const service = getService(tile.slug);
            if (!service) return null;
            return (
              <Reveal as="li" key={tile.slug} delay={(i % 3) * 0.08} className={`list-none ${tile.span}`}>
                <ServiceTile service={service} tile={tile} index={i} t={frame} />
              </Reveal>
            );
          })}
        </ul>

        <Reveal className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-8">
          <p className="text-text-muted">مش متأكد أنهي حل يناسبك؟ احكيلنا عن مشروعك ونقترح عليك.</p>
          <Button href="/contact" variant="glass">
            خلّينا نبدأ مشروعك
          </Button>
        </Reveal>
      </div>
    </div>
  );
}

function ServiceTile({ service, tile, index, t }: { service: Service; tile: Tile; index: number; t: number }) {
  const { Stage } = tile;
  const num = String(index + 1).padStart(2, "0");
  return (
    <Link
      href={`/services/${service.slug}`}
      aria-label={`${service.nameEn}: ${service.descriptor}. اكتشف الخدمة`}
      className="un-tile group"
      style={{ "--accent": tile.accent } as React.CSSProperties}
    >
      <span aria-hidden className="un-stage @container">
        <Stage t={t} />
        <span className="un-sheen" />
      </span>

      <span className="flex min-w-0 flex-1 flex-col px-1 pb-1 pt-2.5 min-[560px]:px-2 min-[560px]:pb-2 min-[560px]:pt-5 sm:px-3">
        <span aria-hidden className="flex items-center justify-between gap-3" dir="ltr">
          <span className="label min-w-0 truncate !text-[0.45rem] !text-ice min-[560px]:!text-[0.6rem]">{tile.group}</span>
          <span className="label hidden !text-[0.6rem] min-[560px]:inline">{num} / 06</span>
        </span>
        <span className="mt-1.5 flex flex-col gap-0.5 min-[560px]:mt-3 min-[560px]:flex-row min-[560px]:flex-wrap min-[560px]:items-baseline min-[560px]:gap-x-3 min-[560px]:gap-y-1">
          <span className="un-name font-latin chrome-text text-base min-[560px]:text-2xl">{service.nameEn}</span>
          <span className="font-display text-[0.82rem] font-bold leading-snug text-text min-[560px]:text-lg">{service.descriptor}</span>
        </span>
        <span className="mt-2 hidden max-w-xl leading-[1.85] text-text-muted min-[560px]:block">{service.short}</span>
        <span className="un-cue mt-auto flex items-center gap-1 pt-2 text-xs font-bold text-ice min-[560px]:pt-5 min-[560px]:text-base">
          اكتشف الخدمة
          <ArrowUpLeft aria-hidden className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </span>
    </Link>
  );
}
