"use client";

import { Fragment, useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { heroCopy } from "@/data/hero";
import { Button } from "@/components/ui/Button";
import { Magnetic } from "@/components/animations/Magnetic";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { HeroCore } from "@/components/hero/core/HeroCore";

/**
 * Opening screen: the copy on the reading side, and on the other a 3D board where the logo's star and B switch on
 * everything Bareeq makes (HeroCore). On scroll the copy fades and lifts while the camera goes up over the board.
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

      {/* phones and upright tablets: copy first, the board under it; wide screens: side by side */}
      <div className="core-grid mx-auto max-w-6xl px-5 sm:px-8">
        {/* copy: the reading side (right in RTL) */}
        <motion.div style={{ opacity: fade, y: reduced ? 0 : textY }} className="core-copy pointer-events-auto relative max-w-[46rem]">
          <SectionLabel id="hero" className="hero-fade">
            {heroCopy.label}
          </SectionLabel>

          <h1 id="hero-title" className="title-opening mt-4 flex flex-col">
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

          <p className="hero-fade lead mt-5 max-w-[30rem]" style={{ animationDelay: "0.6s" }}>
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
        </motion.div>

        <HeroCore reduced={reduced} />
      </div>
    </section>
  );
}
