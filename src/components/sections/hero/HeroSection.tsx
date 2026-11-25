"use client";

import Link from "next/link";
import { useCallback, useMemo, useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useTransform } from "motion/react";
import { hero, rooms, type Locale } from "@/data/universe";
import { Button } from "@/components/ui/Button";
import { Magnetic } from "@/components/animations/Magnetic";
import { HeroStage } from "./HeroStage";
import { RoomSelector } from "./RoomSelector";

/**
 * Experience 01, the Entrance. A chrome hand reaches for BAREEQ's chrome star; the universe's rooms orbit it.
 * Selection state lives here; the 3D layer only reflects it. Text sits on the reading-start side, the hand on
 * the other.
 */
export function HeroSection({ locale = "en" }: { locale?: Locale }) {
  const sectionRef = useRef<HTMLElement>(null);
  const scrollRef = useRef(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const rtl = locale === "ar";

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
  useMotionValueEvent(scrollYProgress, "change", (v) => void (scrollRef.current = v));
  const contentOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const contentY = useTransform(scrollYProgress, [0, 1], [0, -70]);

  const portals = useMemo(() => rooms.map(({ id, icon, light }) => ({ id, icon, light })), []);
  const onSelect = useCallback((i: number) => setActiveIndex(i), []);
  const onHover = useCallback((i: number | null) => setHoveredIndex(i), []);

  const lines = hero.headline[locale];

  return (
    <section
      ref={sectionRef}
      aria-labelledby="hero-title"
      lang={locale}
      dir={rtl ? "rtl" : "ltr"}
      className="on-dark grain relative isolate overflow-hidden bg-void"
    >
      <HeroStage
        portals={portals}
        activeIndex={activeIndex}
        hoveredIndex={hoveredIndex}
        onSelect={onSelect}
        onHover={onHover}
        side={rtl ? "left" : "right"}
        scrollRef={scrollRef}
        eventSource={sectionRef}
        light={rooms[activeIndex].light}
      />

      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-40 bg-gradient-to-t from-[#101224] to-transparent" />

      <motion.div
        style={{ opacity: contentOpacity, y: contentY }}
        className="pointer-events-none relative z-[3] mx-auto flex min-h-[100svh] max-w-7xl flex-col px-4 pt-28 sm:px-8 md:justify-center md:pb-20"
      >
        <div className="pointer-events-auto">
          <h1
            id="hero-title"
            className={`font-display text-text ${
              rtl
                ? "text-[clamp(2.6rem,7vw,6.5rem)] font-bold leading-[1.2]"
                : "text-[clamp(2.3rem,5.3vw,5.9rem)] font-extrabold uppercase leading-[0.9] tracking-[-0.03em] md:max-w-[62vw]"
            }`}
          >
            {lines.map((line, i) => (
              <span key={line} className="block overflow-hidden pb-[0.06em]">
                {/* CSS entrance: runs before hydration, so the headline is never hidden waiting for JS */}
                <span className="hero-rise block" style={{ animationDelay: `${0.2 + i * 0.12}s` }}>
                  {line}
                </span>
              </span>
            ))}
          </h1>

          <p
            style={{ animationDelay: "0.65s" }}
            className="hero-fade mt-5 max-w-[38ch] text-base leading-relaxed text-text-muted md:mt-6 md:max-w-[34rem] md:text-body-l"
          >
            {hero.support[locale]}
          </p>

          <div style={{ animationDelay: "0.8s" }} className="hero-fade mt-6 flex flex-wrap items-center gap-3 md:mt-8"
          >
            <Magnetic>
              <Button href="#services" size="lg" variant="chrome">
                {hero.primary[locale]}
              </Button>
            </Magnetic>
            <Button href="/contact" size="lg" variant="outline">
              {hero.secondary[locale]}
            </Button>
          </div>
        </div>

        {/* phones: room picker sits under the hand, which fills the lower half of the first screen */}
        <div className="pointer-events-auto mt-[34svh] pb-14 md:mt-12 md:max-w-[56%] md:pb-0">
          <RoomSelector
            rooms={rooms}
            locale={locale}
            label={hero.roomsLabel[locale]}
            activeIndex={activeIndex}
            hoveredIndex={hoveredIndex}
            onSelect={onSelect}
            onHover={onHover}
          />
          <Link
            href={rtl ? "/" : "/ar"}
            lang={rtl ? "en" : "ar"}
            className="mt-4 inline-flex min-h-11 items-center text-sm text-text-faint underline decoration-[var(--color-line)] underline-offset-[6px] transition-colors hover:text-text"
          >
            {rtl ? "Read in English" : "اقرأ بالعربي"}
          </Link>
        </div>
      </motion.div>
    </section>
  );
}
