"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { heroCopy } from "@/data/hero";
import { Button } from "@/components/ui/Button";
import { Magnetic } from "@/components/animations/Magnetic";
import { ChromeSparkle } from "@/components/ui/ChromeSparkle";
import { GlassStar } from "@/components/hero/GlassStar";

/**
 * Opening screen: the copy on the right (reading side), BAREEQ's 3D glass star on the left, the ice-blue
 * fiber beam (site background) running behind both. Layers move at different speeds on scroll for depth.
 */
export function HeroSection() {
  const ref = useRef<HTMLElement>(null);
  const reduced = !!useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const fade = useTransform(scrollYProgress, [0, 0.55], [1, 0]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, -90]);
  // the star drifts slower than the text and leans back as the hero leaves: a second depth layer
  const starY = useTransform(scrollYProgress, [0, 1], [0, 140]);
  const starScale = useTransform(scrollYProgress, [0, 1], [1, 0.86]);
  const starRotate = useTransform(scrollYProgress, [0, 1], [0, -8]);
  const [l1, l2, l3] = heroCopy.headline;

  return (
    <section ref={ref} aria-labelledby="hero-title" className="grain relative isolate min-h-[100svh] overflow-hidden">
      <div aria-hidden className="hud-frame" />

      <div className="relative mx-auto grid min-h-[100svh] max-w-[1400px] items-center gap-6 px-5 pb-12 pt-24 sm:px-8 md:grid-cols-[1fr_1.05fr] md:gap-10 md:px-12 md:pt-28">
        {/* copy: the reading side (right in RTL) */}
        <motion.div style={{ opacity: fade, y: reduced ? 0 : textY }} className="relative z-[2] order-2 md:order-1">
          <p className="hero-fade flex items-center gap-3 text-sm text-text-muted md:text-base">
            <ChromeSparkle idSuffix="hero-label" className="twinkle h-4 w-4" />
            {heroCopy.label}
          </p>

          <h1 id="hero-title" className="mt-6 flex flex-col font-hero text-[clamp(2.4rem,4.8vw,5.2rem)] font-extrabold leading-[1.18]">
            {[l1, l2, l3].map((line, i) => (
              <span key={line} className="-my-[0.3em] block overflow-hidden py-[0.3em]">
                <span className="hero-rise chrome-text block" style={{ animationDelay: `${0.15 + i * 0.12}s` }}>
                  {line}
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
            <span className="label">AI · AUTOMATION · CREATIVE</span>
          </div>
        </motion.div>

        {/* the object: the 3D glass star (left in RTL; on phones it opens the screen above the copy) */}
        <motion.div
          style={reduced ? undefined : { y: starY, scale: starScale, rotate: starRotate }}
          className="relative z-[1] order-1 md:order-2"
        >
          <div className="star-in relative mx-auto aspect-[3/4] w-full max-w-[22rem] md:max-w-none md:h-[min(80svh,46rem)] md:w-auto">
            <span aria-hidden className="absolute inset-[18%] rounded-full bg-electric/20 blur-3xl" />
            <GlassStar className="h-full w-full" />
          </div>
        </motion.div>
      </div>

      {/* scroll cue */}
      <a
        href={heroCopy.primary.href}
        aria-hidden
        tabIndex={-1}
        className="hero-fade absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 md:flex"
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
