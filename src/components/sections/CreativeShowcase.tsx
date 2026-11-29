"use client";

import { useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ChromeSparkle } from "@/components/ui/ChromeSparkle";
import { Button } from "@/components/ui/Button";
import { PhotoFill } from "@/components/ui/PhotoFill";
import { showcaseItems, type ShowcaseItem } from "@/data/showcase";

const ease = [0.16, 1, 0.3, 1] as const;

/** The visual of one item: a playing video, a photo, or abstract art when no media exists yet. */
function Art({ item, featured = false }: { item: ShowcaseItem; featured?: boolean }) {
  const style = {
    "--ax": item.art.ax,
    "--ay": item.art.ay,
    "--bx": item.art.bx,
    "--by": item.art.by,
    "--cx": item.art.cx,
    "--cy": item.art.cy,
  } as React.CSSProperties;

  if (item.media?.type === "video") {
    return (
      <video
        key={item.media.src}
        src={item.media.src}
        poster={item.media.poster}
        aria-label={item.media.alt}
        className="absolute inset-0 h-full w-full object-cover"
        controls={featured}
        autoPlay
        muted
        loop
        playsInline
      />
    );
  }
  if (item.media?.type === "image") {
    return (
      <PhotoFill
        src={item.media.src}
        alt={item.media.alt}
        sizes={featured ? "(min-width:1024px) 60vw, 100vw" : "(min-width:640px) 33vw, 70vw"}
      />
    );
  }
  return (
    <div className="holo-art absolute inset-0" style={style} aria-hidden>
      <ChromeSparkle idSuffix={`show-${item.id}${featured ? "-f" : ""}`} className="float-slow absolute start-[14%] top-[16%] w-[22%] max-w-28" />
    </div>
  );
}

/**
 * Creative showcase: the selected piece plays large on top with its details, the other three sit below.
 * Picking one of the three moves it up to the top (and the previous one takes its place below).
 * A WAI-ARIA tab list, so it works with keyboard and screen readers.
 */
export function CreativeShowcase() {
  const reduced = useReducedMotion();
  const [activeId, setActiveId] = useState(showcaseItems[0].id);
  const tabs = useRef<Record<string, HTMLButtonElement | null>>({});
  const active = showcaseItems.find((i) => i.id === activeId) ?? showcaseItems[0];
  const others = showcaseItems.filter((i) => i.id !== active.id);

  const onKeyDown = (e: React.KeyboardEvent, index: number) => {
    const step = e.key === "ArrowLeft" ? 1 : e.key === "ArrowRight" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = others[(index + step + others.length) % others.length];
    tabs.current[next.id]?.focus();
  };

  return (
    <section aria-labelledby="showcase-title" className="section overflow-hidden">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading
          id="showcase-title"
          label="Creative Lab"
          title="الإبداع لما يقابل التكنولوجيا."
          description="إعلانات فيديو، مشاهد منتجات، وموشن جرافيك بالذكاء الاصطناعي. المعروض هنا مفاهيم توضيحية لحد ما نضيف أعمالنا الفعلية."
        />

        <LayoutGroup>
          {/* row 1: the playing piece, large, with its details */}
          <motion.div layout={!reduced} transition={{ duration: 0.6, ease }} className="win mt-12 overflow-hidden md:mt-14">
            <div className="win-bar" aria-hidden>
              <span className="label truncate">NOW PLAYING / {active.kind}</span>
              <span className="win-dots">
                <i />
                <i />
                <i />
              </span>
            </div>
            <div id="showcase-panel" role="tabpanel" aria-live="polite" className="grid lg:grid-cols-[1.55fr_1fr]">
              <div className="relative aspect-video overflow-hidden lg:aspect-auto lg:min-h-[26rem]">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.div
                    key={active.id}
                    className="absolute inset-0"
                    initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 1.04 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.6, ease }}
                  >
                    <Art item={active} featured />
                  </motion.div>
                </AnimatePresence>
                <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-void/60 to-transparent lg:bg-gradient-to-l" />
              </div>

              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={active.id}
                  initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4, ease }}
                  className="flex flex-col p-6 md:p-8"
                >
                  {active.concept && <span className="chip mb-4 w-fit !text-xs">معاينة مفهومية</span>}
                  <p className="text-sm text-ice">{active.kind}</p>
                  <h3 className="mt-1 text-2xl font-extrabold md:text-3xl">
                    <span className="chrome-text">{active.title}</span>
                  </h3>
                  <p className="mt-4 leading-[1.9] text-text-muted">{active.description}</p>
                  {active.concept && (
                    <p className="mt-4 text-sm text-text-faint">معاينة مفهومية توضيحية، وليست مشروعًا لعميل.</p>
                  )}
                  <div className="mt-auto pt-6">
                    <Button href={`/services/${active.serviceSlug}`} variant="glass">
                      تفاصيل الخدمة
                    </Button>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>

          {/* row 2: the other three; a swipeable strip on phones */}
          <div
            role="tablist"
            aria-label="أعمال أخرى"
            className="no-scrollbar -mx-5 mt-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 sm:pb-0"
          >
            {others.map((item, i) => (
              <motion.button
                layout={!reduced}
                layoutId={reduced ? undefined : `show-${item.id}`}
                transition={{ duration: 0.6, ease }}
                key={item.id}
                ref={(el) => void (tabs.current[item.id] = el)}
                type="button"
                role="tab"
                aria-selected={false}
                aria-controls="showcase-panel"
                onClick={() => setActiveId(item.id)}
                onKeyDown={(e) => onKeyDown(e, i)}
                className="win lift group relative block aspect-[4/3] w-[72%] shrink-0 snap-start overflow-hidden text-start sm:w-auto"
              >
                <Art item={item} />
                <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-void/95 via-void/40 to-transparent" />
                <span className="absolute inset-x-0 bottom-0 p-4 md:p-5">
                  <span className="block text-xs text-ice">{item.kind}</span>
                  <span className="mt-1 block text-base font-extrabold leading-snug md:text-lg">
                    <span className="chrome-text">{item.title}</span>
                  </span>
                </span>
                <span
                  aria-hidden
                  className="chrome-disc absolute end-3 top-3 h-10 w-10 text-sm opacity-80 transition-all duration-300 group-hover:scale-110 group-hover:opacity-100"
                >
                  ▶
                </span>
                <span className="sr-only">اعرض في الأعلى</span>
              </motion.button>
            ))}
          </div>
        </LayoutGroup>
      </div>
    </section>
  );
}
