"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { SectionLabel } from "@/components/ui/SectionLabel";

const halves = [
  {
    id: "counts",
    title: "نص بيحسبها",
    body: "سيستم يمشّي يومك من غير لخبطة.",
    links: [
      ["cashier", "الكاشير"],
      ["menu", "المنيو"],
      ["nedaa", "النداء"],
      ["loyalty", "الولاء"],
      ["shopify-store", "المتجر"],
      ["ai-automation", "الأتمتة"],
    ],
  },
  {
    id: "dreams",
    title: "نص بيحلم بيها",
    body: "صورة توقّف الناس عند براندك.",
    links: [
      ["ai-video-ads", "الفيديو"],
      ["ai-motion-graphics", "الموشن"],
    ],
  },
] as const;

/** Who we are, told by the logo's star: a half that counts and a half that dreams, and what happens when they meet. */
export function HalvesSection() {
  const reduced = !!useReducedMotion();
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const mark = useRef<HTMLDivElement>(null);
  const [met, setMet] = useState(false);
  const [state, setState] = useState<"waiting" | "ready" | "failed">("waiting");

  useEffect(() => {
    const [box, sheet, place] = [section.current, canvas.current, mark.current];
    if (!box || !sheet || !place) return;
    let gone = false;
    let destroy = () => {};
    const open = () => {
      const p = Math.min(1, Math.max(0, -box.getBoundingClientRect().top / Math.max(1, box.offsetHeight - window.innerHeight)));
      const t = Math.min(1, Math.max(0, (p - 0.12) / 0.5));
      return 1 - t * t * (3 - 2 * t);
    };
    const spot = () => ({ x: sheet.clientWidth / 2, y: place.offsetTop + place.offsetHeight / 2, high: Math.min(place.offsetHeight, place.offsetWidth * 0.82) });
    const look = () => setMet(open() < 0.3);
    look();
    window.addEventListener("scroll", look, { passive: true });
    import("./scene")
      .then(({ createHalves }) => createHalves({ canvas: sheet, still: reduced, open, spot, onReady: () => !gone && setState("ready") }))
      .then((stop) => (gone ? stop() : (destroy = stop)))
      .catch((error) => {
        console.warn("[HalvesSection] no 3D here", error);
        if (!gone) setState("failed");
      });
    return () => {
      gone = true;
      window.removeEventListener("scroll", look);
      destroy();
    };
  }, [reduced]);

  return (
    <section ref={section} aria-labelledby="about-title" className="halves" data-met={met || undefined}>
      <div className="halves-view">
        <canvas ref={canvas} aria-hidden data-ready={state === "ready" || undefined} />
        <div className="halves-head">
          <SectionLabel id="halves">مين إحنا</SectionLabel>
          <h1 id="about-title" className="bright-text">
            إحنا اللي ورا اللمعة.
          </h1>
        </div>
        <div ref={mark} aria-hidden className="halves-spot">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {state === "failed" && ["open", "joined"].map((name) => <img key={name} src={`/about/star-${name}.webp`} alt="" />)}
        </div>
        {halves.map(({ id, title, body, links }) => (
          <div key={id} className="half" data-side={id}>
            <h2>{title}</h2>
            <p>{body}</p>
            <ul>
              {links.map(([slug, name]) => (
                <li key={slug}>
                  <Link href={`/services/${slug}`}>{name}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div className="halves-end">
          <h2 className="bright-text">ولما يتقابلوا، شغلك يبرق.</h2>
          <p>
            <span>سيستم شاطر من غير صورة حلوة، محدش هيعرفه.</span> <span>وصورة حلوة من غير سيستم، هتكسف صاحبها.</span>{" "}
            <span>عشان كده بنعمل الاتنين.</span>
          </p>
        </div>
      </div>
    </section>
  );
}
