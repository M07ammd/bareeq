"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button } from "@/components/ui/Button";
import { showcaseItems, type ShowcaseItem } from "@/data/showcase";

/** The film itself. Mounted only after a click, so the browser allows sound and nothing loads before that. */
function Film({ item }: { item: ShowcaseItem }) {
  const ref = useRef<HTMLVideoElement>(null);

  // pause when it leaves the screen
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    let seen = false; // on phones it may start below the fold and scroll in
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) seen = true;
        else if (seen) video.pause();
      },
      { threshold: 0.2 },
    );
    io.observe(video);
    return () => io.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      className="absolute inset-0 h-full w-full bg-void object-contain"
      poster={`/showcase/${item.id}.webp`}
      aria-label={`فيديو ${item.title}`}
      controls
      autoPlay
      playsInline
    >
      <source src={`/showcase/${item.id}-sm.mp4`} type="video/mp4" media="(max-width: 767px)" />
      <source src={`/showcase/${item.id}.mp4`} type="video/mp4" />
    </video>
  );
}

/**
 * Creative Lab: one film large with its details, the other three below. Pressing one of the three brings it up
 * and plays it. Until then the section is four small covers: no video is requested.
 */
export function CreativeShowcase() {
  const [activeId, setActiveId] = useState(showcaseItems[0].id);
  const [playing, setPlaying] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const active = showcaseItems.find((i) => i.id === activeId) ?? showcaseItems[0];
  const others = showcaseItems.filter((i) => i.id !== active.id);

  const open = (id: string) => {
    setActiveId(id);
    setPlaying(true);
    // the pressed cover leaves the row: hand focus to the player, and bring it into view if it is off screen
    stage.current?.focus({ preventScroll: true });
    stage.current?.scrollIntoView({ block: "nearest" });
  };

  return (
    <section aria-labelledby="showcase-title" className="section overflow-hidden">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading
          id="showcase-title"
          label="Creative Lab"
          title="فيديو وموشن يوقّفوا الصباع."
          description="فيديوهات عملناها بنفسنا على منتجات تعرفها، عشان تشوف شغلنا قبل ما نتكلم."
        />

        <div className="win mt-12 overflow-hidden md:mt-14">
          <div className="win-bar" aria-hidden>
            <span className="label truncate">CREATIVE LAB / CONCEPT</span>
            <span className="win-dots">
              <i />
              <i />
              <i />
            </span>
          </div>
          <div className="grid lg:grid-cols-[1.75fr_1fr]">
            <div
              ref={stage}
              tabIndex={-1}
              role="group"
              aria-label={active.title}
              className="relative aspect-video scroll-mt-28 self-center overflow-hidden bg-void outline-none"
            >
              {playing ? (
                <Film key={active.id} item={active} />
              ) : (
                <button type="button" onClick={() => open(active.id)} className="group absolute inset-0" aria-label={`شغّل فيديو ${active.title}`}>
                  <Image
                    src={`/showcase/${active.id}.webp`}
                    alt={active.coverAlt}
                    fill
                    sizes="(min-width:1024px) 680px, 100vw"
                    className="object-cover"
                  />
                  <span className="absolute inset-0 grid place-items-center">
                    <span className="icon-disc h-20 w-20 transition-transform duration-300 group-hover:scale-110 group-focus-visible:scale-110">
                      <Play aria-hidden className="h-8 w-8 translate-x-0.5" />
                    </span>
                  </span>
                </button>
              )}
            </div>

            <div aria-live="polite" className="flex flex-col p-6 md:p-8">
              <p className="text-sm text-ice">{active.kind}</p>
              <h3 className="mt-1 text-2xl font-extrabold md:text-3xl">
                <span className="chrome-text">{active.title}</span>
              </h3>
              <p className="mt-4 leading-[1.9] text-text-muted">{active.description}</p>
              <p className="mt-4 text-sm leading-[1.8] text-text-faint">
                فيديو تجريبي (Concept) من بريق، ومش تابع لـ <bdi>{active.brand}</bdi>.
              </p>
              {active.music && (
                <p className="mt-2 text-xs leading-[1.8] text-text-faint">
                  المزيكا:{" "}
                  <bdi>
                    <a className="underline underline-offset-4 hover:text-ice" href={active.music.href} target="_blank" rel="noopener noreferrer">
                      {active.music.text}
                    </a>
                    {", "}
                    <a className="underline underline-offset-4 hover:text-ice" href={active.music.licenceHref} target="_blank" rel="noopener noreferrer">
                      {active.music.licence}
                    </a>
                  </bdi>
                </p>
              )}
              <div className="mt-auto pt-6">
                <Button href={`/services/${active.serviceSlug}`} variant="glass">
                  تفاصيل الخدمة
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* the other three; a swipeable strip on phones */}
        <ul
          aria-label="باقي الفيديوهات"
          className="no-scrollbar -mx-5 mt-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 sm:pb-0"
        >
          {others.map((item) => (
            <li key={item.id} className="w-[72%] shrink-0 snap-start list-none sm:w-auto">
              <button
                type="button"
                onClick={() => open(item.id)}
                aria-label={`شغّل فيديو ${item.title}`}
                className="win lift group block h-full w-full overflow-hidden text-start"
              >
                <span className="relative block aspect-video overflow-hidden">
                  <Image
                    src={`/showcase/${item.id}.webp`}
                    alt=""
                    fill
                    sizes="(min-width:1152px) 350px, (min-width:640px) 31vw, 72vw"
                    className="object-cover"
                  />
                  <span className="icon-disc !absolute bottom-3 end-3 h-10 w-10 transition-transform duration-300 group-hover:scale-110">
                    <Play aria-hidden className="h-4 w-4 translate-x-px" />
                  </span>
                </span>
                <span className="block p-4 md:p-5">
                  <span className="block text-xs text-ice">{item.kind}</span>
                  <span className="mt-1 block text-base font-extrabold leading-snug md:text-lg">
                    <span className="chrome-text">{item.title}</span>
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
