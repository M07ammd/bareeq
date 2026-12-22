"use client";

import { Fragment, useRef } from "react";
import dynamic from "next/dynamic";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { heroCopy } from "@/data/hero";
import { Button } from "@/components/ui/Button";
import { Magnetic } from "@/components/animations/Magnetic";
import { ChromeSparkle } from "@/components/ui/ChromeSparkle";

// the 3D mark loads after the page (three.js is not part of the first load)
const ParticleB = dynamic(() => import("@/components/hero/ParticleB").then((m) => m.ParticleB), { ssr: false });

/**
 * Opening screen: the copy on the reading side, the logo's B rebuilt from points of light on the beam's side
 * (ParticleB), and the ice-blue fiber beam (site background) running behind both. On scroll the copy fades and
 * lifts while the B scatters outward.
 */
export function HeroSection() {
  const ref = useRef<HTMLElement>(null);
  const reduced = !!useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const fade = useTransform(scrollYProgress, [0, 0.55], [1, 0]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, -90]);

  return (
    <section ref={ref} aria-labelledby="hero-title" className="grain relative isolate min-h-[100svh] overflow-hidden">
      <div aria-hidden className="hud-frame" />
      <ParticleB reduced={reduced} />

      {/* phones: copy first, the B under the actions; portrait tablets: the B crowns the top, copy below; landscape: side by side */}
      <div className="relative mx-auto grid min-h-[100svh] max-w-[1680px] items-center px-5 pb-12 pt-24 sm:px-8 md:px-12 md:pt-28 sm:portrait:items-end sm:portrait:pb-14 sm:portrait:pt-[44svh] max-sm:items-start max-sm:pt-28 max-sm:pb-[36svh]">
        {/* copy: the reading side (right in RTL) */}
        <motion.div style={{ opacity: fade, y: reduced ? 0 : textY }} className="relative z-[2] max-w-[46rem]">
          <p className="hero-fade flex items-center gap-3 text-sm text-text-muted md:text-base">
            <ChromeSparkle idSuffix="hero-label" className="twinkle h-4 w-4" />
            {heroCopy.label}
          </p>

          <h1 id="hero-title" className="mt-6 flex flex-col font-hero text-[clamp(2rem,3.6vw,3.8rem)] font-extrabold leading-[1.18] portrait:text-[clamp(2.3rem,7.2vw,4.5rem)] max-sm:portrait:text-[clamp(2.2rem,11.5vw,3.6rem)] max-sm:mt-4 portrait:[filter:drop-shadow(0_0_3px_rgb(7_9_15/0.9))_drop-shadow(0_2px_14px_rgb(7_9_15/0.9))]">
            {heroCopy.headline.map((parts, i) => (
              <span key={parts[0]} className="-my-[0.3em] block overflow-hidden py-[0.3em]">
                <span className="hero-rise block" style={{ animationDelay: `${0.15 + i * 0.12}s` }}>
                  {parts.map((part) => (
                    <Fragment key={part}>
                      <span className="chrome-text inline-block max-sm:block">{part}</span>{" "}
                    </Fragment>
                  ))}
                </span>
              </span>
            ))}
          </h1>

          <p className="hero-fade mt-6 max-w-[30rem] text-base leading-[1.95] text-text-muted md:text-lg" style={{ animationDelay: "0.6s" }}>
            {heroCopy.description}
          </p>

          <div className="hero-fade mt-8 flex flex-wrap items-center gap-3" style={{ animationDelay: "0.75s" }}>
            <Magnetic>
              <Button href={heroCopy.primary.href} size="lg" variant="chrome">
                {heroCopy.primary.label}
              </Button>
            </Magnetic>
            <Button href={heroCopy.secondary.href} size="lg" variant="glass">
              {heroCopy.secondary.label}
            </Button>
          </div>

          <div aria-hidden className="hero-fade mt-10 hidden items-center gap-4 md:flex" style={{ animationDelay: "0.9s" }}>
            <span className="barcode" />
            <span className="label">{heroCopy.tags}</span>
          </div>
        </motion.div>

      </div>

      {/* scroll cue */}
      <a
        href={heroCopy.primary.href}
        aria-hidden
        tabIndex={-1}
        className="hero-fade absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 md:flex portrait:!hidden"
        style={{ animationDelay: "1.1s" }}
      >
        <span className="label">SCROLL</span>
        <span className="relative block h-10 w-px overflow-hidden bg-chrome/25">
          <span className="scroll-cue absolute inset-x-0 top-0 h-4 bg-gradient-to-b from-transparent via-ice to-transparent" />
        </span>
      </a>
    </section>
  );
}
