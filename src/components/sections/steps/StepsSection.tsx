"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { Reveal } from "@/components/animations/Reveal";
import { SplitReveal } from "@/components/animations/SplitReveal";
import { place } from "@/components/beam/place";
import { SETTLED, tangle, type Way } from "./tangle";

const steps = [
  { title: "نسمعك", body: "نقعد معاك ونسمع: شغلك ماشي إزاي، وإيه اللي تاعبك." },
  { title: "نرتّبها", body: "نقولك هنعمل إيه بالظبط، وهياخد وقت قد إيه." },
  { title: "ننوّرها", body: "نسلّمك الشغل، ولو احتجت حاجة بعدها هتلاقينا." },
];
/** Where on the numbered line each number stands, from its beginning to its end. */
const STOPS = [0.136, 0.5, 0.864];

const clamp = (x: number) => Math.min(1, Math.max(0, x));

/**
 * How we work, told by light: a tangle is combed and leaves as one beam, as far as the visitor has scrolled. On a wide
 * screen the numbers stand on a line of their own under it, and on a phone they stand on the light itself. With reduced
 * motion it is already untangled, and without WebGL the numbered line is there alone.
 */
export function StepsSection() {
  const reduced = !!useReducedMotion();
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const band = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [plain, setPlain] = useState(false);

  useEffect(() => {
    const [box, sheet, gap, rows] = [section.current, canvas.current, band.current, list.current];
    if (!box || !sheet || !gap || !rows) return;
    const items = [...rows.querySelectorAll<HTMLElement>("li")];
    const discs = items.map((li) => li.firstElementChild as HTMLElement);
    let light: ReturnType<typeof tangle> = null;
    try {
      light = tangle(sheet);
    } catch (error) {
      console.warn("[StepsSection] no light here", error);
    }
    if (!light) setPlain(true);

    let wide = false;
    /** The heights on the page between which the scroll moves the light, and the places of the numbers. */
    let from = 0;
    let to = 1;
    let marks: number[] = [];
    let head = -1;
    let clock = 0;

    const layout = () => {
      const [w, h] = [sheet.clientWidth, sheet.clientHeight];
      const top = place(box).top;
      const vh = window.innerHeight;
      wide = getComputedStyle(gap).display !== "none";
      if (wide) {
        const middle = place(gap).mid - top;
        const unit = gap.offsetHeight / 20;
        const at = (x: number, y: number): [number, number] => [x * w, middle + y * unit];
        const way: Way = {
          points: [at(1.042, -11.5), at(0.924, -3.4), at(0.778, 0), at(0.625, 0), at(0.5, 0), at(0.347, 0), at(0.222, 0), at(0.069, 0.45), at(-0.056, 2.5)],
          loose: 7.2 * unit,
          half: 3.1 * unit,
          knot: [0.06, 0.2, 0.27, 0.44],
          comb: 0.56,
          beam: 0.76,
          end: 0.97,
          strands: 46,
        };
        light?.lay(way, w, h);
        from = place(gap).top - vh * 0.78;
        to = Math.max(from + 320, top - vh * 0.05);
      } else {
        const ys = discs.map((el) => place(el).mid - top);
        const x = discs[0].getBoundingClientRect().left - box.getBoundingClientRect().left + discs[0].offsetWidth / 2;
        const way: Way = {
          points: [[x + 138, ys[0] - 68], [x + 60, ys[0] - 30], [x + 4, ys[0] + 22], [x, ys[0] + 110], [x, ys[1] + 22], [x, (ys[1] + ys[2]) / 2 + 52], [x, ys[2] + 72], [x, h]],
          loose: 46,
          half: 24,
          knot: [0.05, 0.16, 0.24, 0.37],
          comb: 0.54,
          beam: 0.72,
          // the canvas reaches a little below the section, and there the ribbon takes over
          end: 0.93,
          strands: 36,
        };
        light?.lay(way, w, h);
        marks = ys.map((y) => light?.along(y) ?? 0);
        from = top + ys[0] - vh * 0.8;
        to = top + ys[2] - vh * 0.62;
      }
    };
    /** Where the head should be now. */
    const reach = () => {
      if (reduced) return SETTLED;
      const p = clamp((window.scrollY - from) / Math.max(1, to - from));
      if (wide) return 0.42 + (SETTLED - 0.42) * p;
      // down to the last number with the reader, then out of the section by itself
      return p < 1 ? 0.3 + (marks[2] - 0.3) * p + 0.06 : SETTLED;
    };
    const show = () => {
      const done = wide ? clamp((head - 0.42) / (SETTLED - 0.42)) : head;
      rows.style.setProperty("--run", String(wide ? done : 1));
      items.forEach((li, i) => li.toggleAttribute("data-lit", done >= (wide ? STOPS[i] : marks[i]) - 0.004));
      light?.draw(head, clock);
    };

    let raf = 0;
    let last = 0;
    let shown = false;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      // 30 frames a second is enough for slow light
      if (now - last < 30) return;
      const dt = Math.min(0.06, (now - last) / 1000);
      last = now;
      clock += dt;
      // it follows the scroll softly, and a jump down the page still shows it being untangled
      const by = (reach() - head) * (1 - Math.exp(-dt * 5));
      head += Math.max(-dt * 1.6, Math.min(dt * 0.95, by));
      show();
    };
    const wake = () => {
      cancelAnimationFrame(raf);
      if (reduced || !shown || document.hidden) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    const refresh = () => {
      layout();
      if (head < 0 || reduced) head = reduced ? SETTLED : 0.3;
      show();
    };
    refresh();
    const watch = new IntersectionObserver(([entry]) => {
      shown = entry.isIntersecting;
      wake();
    });
    watch.observe(box);
    // the page above can change its height too, and then the places on the page are others
    let soon: ReturnType<typeof setTimeout> | undefined;
    const sizes = new ResizeObserver(() => {
      clearTimeout(soon);
      soon = setTimeout(refresh, 120);
    });
    sizes.observe(document.body);
    document.addEventListener("visibilitychange", wake);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(soon);
      watch.disconnect();
      sizes.disconnect();
      document.removeEventListener("visibilitychange", wake);
    };
  }, [reduced]);

  return (
    <section ref={section} aria-labelledby="process-title" className="tale steps" data-plain={plain || undefined}>
      <canvas ref={canvas} aria-hidden className="steps-canvas" />
      <h2 id="process-title" className="tale-title">
        <SplitReveal text="تيجي مكركبة، تطلع منوّرة." wordClassName="bright-text" />
      </h2>
      <Reveal delay={0.2} y={16}>
        <p className="tale-lead">تلات خطوات، ومن غير مفاجآت.</p>
      </Reveal>
      <div ref={band} aria-hidden className="steps-band" />
      <div ref={list} id="process-steps" className="steps-list">
        <span aria-hidden className="steps-rail" />
        <ol>
          {steps.map(({ title, body }, i) => (
            <li key={title}>
              <span className="chrome-disc font-latin">{i + 1}</span>
              <h3>{title}</h3>
              <p>{body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
