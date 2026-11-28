"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { heroCopy } from "@/data/hero";
import { Button } from "@/components/ui/Button";
import { Magnetic } from "@/components/animations/Magnetic";
import { ChromeSparkle } from "@/components/ui/ChromeSparkle";

/**
 * Opening screen. No object: the ice-blue fiber beam (site background) is the visual, and the headline is
 * set in chrome over it. Y2K details (HUD corners, a barcode, small Latin labels) frame the screen quietly.
 */
export function HeroSection() {
  const ref = useRef<HTMLElement>(null);
  const reduced = !!useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const fade = useTransform(scrollYProgress, [0, 0.55], [1, 0]);
  const drift = useTransform(scrollYProgress, [0, 1], [0, -80]);
  const [l1, l2, l3] = heroCopy.headline;

  return (
    <section ref={ref} aria-labelledby="hero-title" className="grain relative isolate min-h-[100svh] overflow-hidden">
      <div aria-hidden className="hud-frame" />

      <motion.div
        style={{ opacity: fade, y: reduced ? 0 : drift }}
        className="relative mx-auto flex min-h-[100svh] max-w-[1400px] flex-col px-5 pb-12 pt-28 sm:px-8 md:px-12 md:pt-36"
      >
        {/* top row: studio label on the reading side, Y2K system marks on the other */}
        <div className="hero-fade flex items-center justify-between gap-6">
          <p className="flex items-center gap-3 text-sm text-text-muted md:text-base">
            <ChromeSparkle idSuffix="hero-label" className="twinkle h-4 w-4" />
            {heroCopy.label}
          </p>
          <div aria-hidden className="hidden items-center gap-4 md:flex">
            <span className="label">AI · AUTOMATION · CREATIVE</span>
            <span className="barcode" />
          </div>
        </div>

        {/* the headline, in chrome, carrying the opening screen */}
        <h1
          id="hero-title"
          className="relative mt-auto pt-16 font-hero text-[clamp(3rem,9vw,9.6rem)] font-extrabold leading-[1.12] md:pt-0"
        >
          <span className="block overflow-hidden pb-[0.1em]">
            <span className="hero-rise chrome-text block" style={{ animationDelay: "0.15s" }}>
              {l1}
            </span>
          </span>
          <span className="block overflow-hidden pb-[0.1em] md:whitespace-nowrap">
            <span className="hero-rise chrome-text block" style={{ animationDelay: "0.3s" }}>
              {l2}
              <span className="md:hidden">
                <br />
              </span>
              <span className="hidden md:inline"> </span>
              {l3}
            </span>
          </span>
          <ChromeSparkle
            idSuffix="hero-star"
            className="hero-fade float-slow pointer-events-none absolute -top-4 end-[2%] hidden w-16 md:block lg:w-24"
          />
        </h1>

        <div className="mt-10 grid gap-8 md:mt-12 md:grid-cols-[minmax(0,32rem)_1fr] md:items-end">
          <div className="hero-fade" style={{ animationDelay: "0.55s" }}>
            <p className="text-base leading-[1.95] text-text-muted md:text-lg">{heroCopy.description}</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Magnetic>
                <Button href={heroCopy.primary.href} size="lg" variant="chrome">
                  {heroCopy.primary.label}
                </Button>
              </Magnetic>
              <Button href={heroCopy.secondary.href} size="lg" variant="glass">
                {heroCopy.secondary.label}
              </Button>
            </div>
          </div>

          {/* scroll cue */}
          <a
            href={heroCopy.primary.href}
            aria-hidden
            tabIndex={-1}
            className="hero-fade hidden items-center gap-3 justify-self-end md:flex"
            style={{ animationDelay: "0.9s" }}
          >
            <span className="label">SCROLL</span>
            <span className="relative block h-12 w-px overflow-hidden bg-chrome/25">
              <span className="scroll-cue absolute inset-x-0 top-0 h-5 bg-gradient-to-b from-transparent via-ice to-transparent" />
            </span>
          </a>
        </div>
      </motion.div>
    </section>
  );
}
