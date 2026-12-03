"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import { BookOpenText, ScanLine, Send, ShoppingBag, type LucideIcon } from "lucide-react";
import { Reveal } from "@/components/animations/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { Service } from "@/data/services";

const icons: LucideIcon[] = [ScanLine, BookOpenText, ShoppingBag, Send];

/** D. How it works: four chrome stations joined by a beam of light that fills as you scroll. */
export function MenuSteps({ service }: { service: Service }) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 55%"] });
  const fill = useSpring(scrollYProgress, { stiffness: 90, damping: 24 });
  const scale = reduced ? 1 : fill;

  return (
    <section aria-labelledby="steps-title" className="section">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading id="steps-title" label="How it works" title="إزاي بتشتغل؟" align="center" />

        <ol ref={ref} className="relative mt-16 grid gap-12 lg:grid-cols-4 lg:gap-6">
          {/* the beam: vertical on phones, horizontal on desktop */}
          <span aria-hidden className="absolute bottom-6 start-7 top-6 w-px bg-white/10 lg:inset-x-[12.5%] lg:bottom-auto lg:top-7 lg:h-px lg:w-auto" />
          <motion.span
            aria-hidden
            className="absolute bottom-6 start-7 top-6 w-[2px] origin-top bg-gradient-to-b from-ice via-electric to-ice shadow-[0_0_14px_rgb(102_199_255/0.9)] lg:hidden"
            style={{ scaleY: scale }}
          />
          <motion.span
            aria-hidden
            className="absolute inset-x-[12.5%] top-7 hidden h-[2px] origin-right bg-gradient-to-l from-ice via-electric to-ice shadow-[0_0_14px_rgb(102_199_255/0.9)] lg:block"
            style={{ scaleX: scale }}
          />

          {service.steps.map((s, i) => {
            const Icon = icons[i] ?? ScanLine;
            return (
              <Reveal as="li" key={s.title} delay={i * 0.12} className="relative flex list-none gap-5 lg:flex-col lg:items-center lg:text-center">
                <span className="chrome-disc relative z-[1] h-14 w-14 shrink-0">
                  <Icon className="h-6 w-6" strokeWidth={1.9} />
                </span>
                <span>
                  <span aria-hidden className="label !text-ice">{`STEP ${String(i + 1).padStart(2, "0")}`}</span>
                  <h3 className="mt-2 text-xl font-extrabold text-text">{s.title}</h3>
                  <p className="mt-2 leading-[1.9] text-text-muted lg:mx-auto lg:max-w-[15rem]">{s.body}</p>
                </span>
              </Reveal>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
