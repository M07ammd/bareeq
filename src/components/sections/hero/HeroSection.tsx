"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "motion/react";
import { heroCopy } from "@/data/hero";
import { Button } from "@/components/ui/Button";
import { Magnetic } from "@/components/animations/Magnetic";
import { LiquidIdea, type LiquidDrive } from "@/components/three/liquid/LiquidIdea";
import { HoldToForm } from "./HoldToForm";
import { HeroBeamFront } from "@/components/beam/HeroBeamFront";

/**
 * Opening scene: "the liquid idea". A mass of liquid metal leans toward the cursor; press and hold (or scroll)
 * and it crystallises into the BAREEQ star, with a glint as it locks. The headline says what the object does.
 *
 * Layers, back to front: backdrop light, headline, the metal (so it can cross the headline), then the
 * interactive copy. The canvas never takes pointer events; the section feeds it pointer and hold state.
 */
export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const holdRef = useRef<HTMLDivElement>(null);
  const drive = useRef<LiquidDrive>({ hold: false, scroll: 0, pointer: null });
  const reduced = !!useReducedMotion();
  const [failed, setFailed] = useState(false);
  const onFail = useCallback(() => setFailed(true), []);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
  useMotionValueEvent(scrollYProgress, "change", (v) => void (drive.current.scroll = v));
  const copyOpacity = useTransform(scrollYProgress, [0, 0.45], [1, 0]);
  const headlineY = useTransform(scrollYProgress, [0, 1], [0, -90]);

  // release the hold wherever the pointer goes up
  useEffect(() => {
    const release = () => void (drive.current.hold = false);
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    window.addEventListener("blur", release);
    return () => {
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
      window.removeEventListener("blur", release);
    };
  }, []);

  const onPointerMove = (e: React.PointerEvent) => {
    if (e.pointerType === "touch") return;
    drive.current.pointer = { x: e.clientX, y: e.clientY };
  };
  const onPointerLeave = () => void (drive.current.pointer = null);
  // press anywhere on the scene (not on links or buttons) to form the idea
  const onPointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest("a, button:not([data-hold])")) return;
    drive.current.hold = true;
    if (e.pointerType === "touch") drive.current.pointer = { x: e.clientX, y: e.clientY };
  };

  const [l1, l2, l3] = heroCopy.headline;

  return (
    <section
      ref={sectionRef}
      aria-labelledby="hero-title"
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      onPointerDown={onPointerDown}
      data-beam="hero"
      className="hero-scene on-dark grain relative isolate min-h-[100svh] overflow-hidden"
    >
      {/* backdrop: a single studio light on the metal and the blue floor it sits over (no solid fill: the page beam shows through) */}
      <div aria-hidden className="hero-backdrop pointer-events-none absolute inset-0 -z-10" />

      {/* the metal: crosses the headline on wide screens, sits above it on phones */}
      <div aria-hidden data-beam="hero-metal" className="hero-metal pointer-events-none absolute z-[2]">
        {failed ? (
          <div className="liquid-fallback h-full w-full" />
        ) : (
          <LiquidIdea drive={drive} formTarget={holdRef} still={reduced} onFail={onFail} className="h-full w-full" />
        )}
        {/* the energy beam passes in front of the metal on the near side of its loop */}
        <HeroBeamFront />
      </div>

      <div className="relative mx-auto flex min-h-[100svh] max-w-[1400px] flex-col px-5 pb-10 pt-28 sm:px-8 md:px-12 md:pb-12 md:pt-32">
        <motion.p
          style={{ opacity: copyOpacity }}
          className="hero-fade relative z-[3] flex items-center gap-3 text-sm text-text-muted md:text-base"
        >
          <span aria-hidden className="h-px w-10 bg-[linear-gradient(90deg,transparent,var(--color-chrome))]" />
          {heroCopy.label}
        </motion.p>

        {/* phones: room for the metal between the label and the headline */}
        <div aria-hidden className="hero-spacer shrink-0 md:hidden" />

        <motion.h1
          id="hero-title"
          data-beam="hero-title"
          style={{ y: reduced ? 0 : headlineY }}
          className="relative z-[1] mt-4 font-hero text-[clamp(2.7rem,7.2vw,7.8rem)] font-extrabold leading-[1.18] text-text md:mt-auto"
        >
          <span className="block overflow-hidden pb-[0.08em]">
            <span className="hero-rise block" style={{ animationDelay: "0.15s" }}>
              {l1}
            </span>
          </span>
          <span className="block overflow-hidden pb-[0.08em] md:whitespace-nowrap">
            <span className="hero-rise block" style={{ animationDelay: "0.3s" }}>
              {l2}
              <span className="md:hidden">
                <br />
              </span>
              <span className="hidden md:inline"> </span>
              {l3}
            </span>
          </span>
        </motion.h1>

        <motion.div
          style={{ opacity: copyOpacity }}
          className="relative z-[3] mt-8 flex flex-col gap-8 md:mt-10 md:flex-row md:items-end md:justify-between"
        >
          <div className="hero-fade max-w-[30rem]" style={{ animationDelay: "0.55s" }}>
            <p className="text-base leading-[1.9] text-text-muted md:text-[1.15rem]">{heroCopy.description}</p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Magnetic>
                <Button href={heroCopy.primary.href} size="lg" variant="chrome">
                  {heroCopy.primary.label}
                </Button>
              </Magnetic>
              <Button href={heroCopy.secondary.href} size="lg" variant="outline">
                {heroCopy.secondary.label}
              </Button>
            </div>
          </div>

          <div className="hero-fade" style={{ animationDelay: "0.9s" }}>
            <HoldToForm
              ref={holdRef}
              drive={drive}
              idle={heroCopy.hold.idle}
              done={heroCopy.hold.done}
              label={heroCopy.hold.a11y}
              disabled={failed}
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
