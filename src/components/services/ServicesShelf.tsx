"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { services, categories, type Service } from "@/data/services";
import { ServiceIcon } from "./ServiceIcon";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/animations/Reveal";
import { ChromeSparkle } from "@/components/ui/ChromeSparkle";

/** Volume number for each service (VOL. 01 … VOL. 06), in the order of the data file. */
const volume = (i: number) => `VOL. ${String(i + 1).padStart(2, "0")}`;
const ease = [0.16, 1, 0.3, 1] as const;

/**
 * The services, as a Y2K "service explorer" window: a list grouped by the three categories on one side,
 * the selected service in detail on the other. Same content as before (all from data/services.ts).
 * Works with mouse, touch (the list scrolls sideways on phones) and keyboard (a WAI-ARIA tab list).
 */
export function ServicesShelf() {
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const service = services[active];
  const category = categories.find((c) => c.id === service.category);

  const select = (i: number, focus = false) => {
    const next = (i + services.length) % services.length;
    setActive(next);
    if (focus) tabs.current[next]?.focus();
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    const map: Record<string, number> = { ArrowDown: 1, ArrowUp: -1, ArrowLeft: 1, ArrowRight: -1 };
    if (e.key in map) {
      e.preventDefault();
      select(active + map[e.key], true);
    }
    if (e.key === "Home") select(0, true);
    if (e.key === "End") select(services.length - 1, true);
  };

  return (
    <div className="section">
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        {/* heading */}
        <div className="mb-12 flex flex-col gap-6 md:mb-16 md:flex-row md:items-end md:justify-between">
          <div>
            <p aria-hidden className="label mb-5 flex items-center gap-3">
              <span className="hidden h-px w-8 bg-chrome/50 sm:inline-block" />
              Working Volumes • Our Services
            </p>
            <h2 id="services-title" className="font-display text-[2.1rem] font-extrabold leading-[1.3] md:text-[3.4rem]">
              <span className="chrome-text block">كل اللي بيزنسك محتاجه</span>
              <span className="ice-text block">في مكان واحد.</span>
            </h2>
          </div>
          <ChromeSparkle idSuffix="svc-head" className="float-slow hidden w-16 md:block" />
        </div>

        <Reveal>
          <div className="win overflow-hidden">
            <div className="win-bar" aria-hidden>
              <span className="label">BAREEQ://SERVICES</span>
              <span className="label hidden sm:inline">
                {String(active + 1).padStart(2, "0")} / {String(services.length).padStart(2, "0")}
              </span>
              <span className="win-dots">
                <i />
                <i />
                <i />
              </span>
            </div>

            <div className="grid lg:grid-cols-[minmax(0,22rem)_1fr]">
              {/* list: grouped by category; a horizontal strip on phones */}
              <div
                role="tablist"
                aria-label="خدماتنا"
                aria-orientation="vertical"
                onKeyDown={onKeyDown}
                className="no-scrollbar flex gap-2 overflow-x-auto border-b border-white/10 p-4 lg:block lg:space-y-6 lg:overflow-visible lg:border-b-0 lg:border-e lg:p-6"
              >
                {categories.map((cat) => (
                  <div key={cat.id} className="contents lg:block">
                    <p className="hidden pb-2 text-xs text-text-faint lg:block">{cat.title}</p>
                    <div className="contents lg:block lg:space-y-1">
                      {services.map((s, i) =>
                        s.category !== cat.id ? null : (
                          <ServiceTab
                            key={s.slug}
                            ref={(el) => void (tabs.current[i] = el)}
                            service={s}
                            index={i}
                            selected={i === active}
                            onSelect={() => select(i)}
                          />
                        ),
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* detail */}
              <div
                id="service-panel"
                role="tabpanel"
                aria-labelledby={`svc-tab-${service.slug}`}
                className="relative min-h-[28rem] overflow-hidden p-6 md:p-10"
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={service.slug}
                    initial={reduced ? { opacity: 0 } : { opacity: 0, y: 14, filter: "blur(6px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={reduced ? { opacity: 0 } : { opacity: 0, y: -10, filter: "blur(6px)" }}
                    transition={{ duration: reduced ? 0.15 : 0.45, ease }}
                    className="grid gap-8 md:grid-cols-[1fr_auto]"
                  >
                    <div>
                      <p className="label flex items-center gap-2 text-ice">
                        {volume(active)} • {category?.titleEn}
                      </p>
                      <h3 className="mt-4 font-display text-3xl font-extrabold leading-snug md:text-[2.6rem]">
                        <span className="chrome-text">{service.nameAr}</span>
                      </h3>
                      <p className="label mt-2 !text-[0.72rem] !text-text-muted">{service.nameEn}</p>
                      <div className="rule my-6" />
                      <p className="max-w-xl text-base leading-[1.95] text-text-muted md:text-lg">{service.short}</p>
                      <ul className="mt-6 grid gap-3 sm:grid-cols-3">
                        {service.features.slice(0, 3).map((f) => (
                          <li key={f.title} className="chip !justify-start !rounded-xl !px-3 !py-2 text-sm">
                            <ChromeSparkle idSuffix={`f-${service.slug}-${f.title.length}`} className="h-3 w-3 shrink-0" />
                            {f.title}
                          </li>
                        ))}
                      </ul>
                      <div className="mt-8 flex flex-wrap items-center gap-3">
                        <Button href={`/services/${service.slug}`} size="lg" variant="chrome">
                          اكتشف الخدمة
                        </Button>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => select(active - 1)}
                            aria-label="الخدمة السابقة"
                            className="btn btn-glass !min-h-11 !w-11 !p-0"
                          >
                            →
                          </button>
                          <button
                            type="button"
                            onClick={() => select(active + 1)}
                            aria-label="الخدمة التالية"
                            className="btn btn-glass !min-h-11 !w-11 !p-0"
                          >
                            ←
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* the service's icon on a chrome disc, orbited by a thin ring */}
                    <div aria-hidden className="relative hidden h-44 w-44 place-items-center md:grid lg:h-52 lg:w-52">
                      <span className="spin-slow absolute inset-0 rounded-full border border-dashed border-chrome/30" />
                      <span className="absolute inset-5 rounded-full bg-electric/20 blur-2xl" />
                      <span className="chrome-disc relative h-28 w-28 lg:h-32 lg:w-32">
                        <ServiceIcon name={service.icon} className="h-14 w-14" />
                      </span>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  );
}

function ServiceTab({
  service,
  index,
  selected,
  onSelect,
  ref,
}: {
  service: Service;
  index: number;
  selected: boolean;
  onSelect: () => void;
  ref: React.Ref<HTMLButtonElement>;
}) {
  return (
    <button
      ref={ref}
      type="button"
      role="tab"
      id={`svc-tab-${service.slug}`}
      aria-selected={selected}
      aria-controls="service-panel"
      tabIndex={selected ? 0 : -1}
      onClick={onSelect}
      className={`group relative flex w-max shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-start transition-colors lg:w-full ${
        selected ? "bg-electric/15 text-text shadow-[inset_0_0_0_1px_rgb(102_199_255/0.45),0_0_24px_-8px_rgb(102_199_255/0.7)]" : "text-text-muted hover:bg-white/5 hover:text-text"
      }`}
    >
      <span className={`label !text-[0.6rem] ${selected ? "!text-ice" : ""}`}>{String(index + 1).padStart(2, "0")}</span>
      <span className="text-sm font-medium md:text-[0.95rem]">{service.nameAr}</span>
      {selected && <ChromeSparkle idSuffix={`tab-${service.slug}`} className="twinkle ms-auto hidden h-3.5 w-3.5 lg:block" />}
    </button>
  );
}
