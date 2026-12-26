"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { Reveal } from "@/components/animations/Reveal";
import { SplitReveal } from "@/components/animations/SplitReveal";
import type { SparkId } from "./models";

const offers: { id: SparkId; title: string; body: string }[] = [
  { id: "arm", title: "سيبلنا المتكرر", body: "اللي بيتعاد كل يوم، نخلّيه يمشي لوحده." },
  { id: "bulb", title: "هاتلنا الفكرة", body: "نرجّعهالك أداة زبونك يحس بيها من أول زيارة." },
  { id: "pen", title: "احكيلنا الحكاية", body: "نرجّعهالك فيديو وموشن يوقّف الناس عند براندك." },
];

/** Milliseconds the section may stand without its models before their pictures fill in. */
const PATIENCE = 900;

/**
 * What the visitor gives us, and what they get back: three models that come alive when they are reached. three.js loads
 * when the section is near, and pictures of the models fill in while it is late. Without WebGL they stay, and with reduced
 * motion nothing moves.
 */
export function SparkSection() {
  const reduced = !!useReducedMotion();
  const canvas = useRef<HTMLCanvasElement>(null);
  const spots = useRef<(HTMLDivElement | null)[]>([]);
  const [state, setState] = useState<"waiting" | "ready" | "picture">("waiting");
  const [late, setLate] = useState(false);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    let gone = false;
    let destroy: (() => void) | null = null;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const start = async () => {
      try {
        const { createSpark } = await import("./scene");
        if (gone) return;
        const made = await createSpark({
          canvas: el,
          spots: offers.flatMap(({ id }, i) => (spots.current[i] ? [{ id, el: spots.current[i] }] : [])),
          still: reduced,
          onReady: () => {
            clearTimeout(timer);
            if (!gone) setState("ready");
          },
        });
        if (gone) made();
        else destroy = made;
      } catch (error) {
        console.warn("[SparkSection] no 3D here, showing the pictures", error);
        if (!gone) setState("picture");
      }
    };
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        timer = setTimeout(() => setLate(true), PATIENCE);
        start();
      },
      { rootMargin: "900px 0px" },
    );
    near.observe(el);
    return () => {
      gone = true;
      clearTimeout(timer);
      near.disconnect();
      destroy?.();
    };
  }, [reduced]);

  return (
    <section aria-labelledby="about-title" className="tale">
      <h2 id="about-title" className="tale-title">
        <SplitReveal text="خلّي شغلك يبرق." wordClassName="bright-text" />
      </h2>
      <Reveal delay={0.2} y={16}>
        <p className="tale-lead">عليك الشغل الحلو، وعلينا النور.</p>
      </Reveal>

      <div id="about-pillars" className="spark">
        <canvas ref={canvas} aria-hidden data-ready={state === "ready" || undefined} />
        <ul>
          {offers.map(({ id, title, body }, i) => (
            <li key={id} className="spark-one">
              <div
                ref={(el) => {
                  spots.current[i] = el;
                }}
                aria-hidden
                className="spark-spot"
              >
                {(late || state === "picture") && (
                  // eslint-disable-next-line @next/next/no-img-element -- small, and most visitors never load it
                  <img src={`/spark/${id}.webp`} alt="" />
                )}
              </div>
              <Reveal delay={i * 0.1} className="spark-text">
                <h3>{title}</h3>
                <p>{body}</p>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
