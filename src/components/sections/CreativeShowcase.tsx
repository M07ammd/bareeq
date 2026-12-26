"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button } from "@/components/ui/Button";
import { showcaseItems } from "@/data/showcase";

/**
 * Creative Lab: one film large with its details, the other three below. The large one plays by itself, without
 * sound, while it is on screen. Pressing one of the three brings it up. A visitor who asked for less motion or less
 * data gets the cover and presses play.
 */
export function CreativeShowcase() {
  const [activeId, setActiveId] = useState(showcaseItems[0].id);
  const [near, setNear] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const stage = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  /** the visitor's own word on playing: it wins over the film starting by itself */
  const wish = useRef<"play" | "pause" | null>(null);
  const seen = useRef(false);
  const active = showcaseItems.find((i) => i.id === activeId) ?? showcaseItems[0];
  const others = showcaseItems.filter((i) => i.id !== active.id);

  const start = useCallback(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches || (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    if (!seen.current || wish.current === "pause" || (calm && wish.current !== "play")) return;
    video.current?.play().catch(() => {}); // the browser may refuse: the cover and the button stay
  }, []);

  useEffect(() => {
    const box = stage.current;
    if (!box) return;
    // the file is asked for a screen early, so the film is moving by the time it is seen
    const early = new IntersectionObserver(([entry]) => entry.isIntersecting && setNear(true), { rootMargin: "100% 0px" });
    const here = new IntersectionObserver(
      ([entry]) => {
        seen.current = entry.isIntersecting;
        if (entry.isIntersecting) start();
        else video.current?.pause();
      },
      { threshold: 0.4 },
    );
    early.observe(box);
    here.observe(box);
    return () => {
      early.disconnect();
      here.disconnect();
    };
  }, [start]);

  // a new film, or the first one arriving
  useEffect(() => {
    if (near) start();
  }, [near, activeId, start]);

  const open = (id: string) => {
    wish.current = "play";
    setActiveId(id);
    // the pressed cover leaves the row: hand focus to the player, and bring it into view if it is off screen
    stage.current?.focus({ preventScroll: true });
    stage.current?.scrollIntoView({ block: "nearest" });
  };
  const toggle = () => {
    wish.current = playing ? "pause" : "play";
    if (playing) video.current?.pause();
    else video.current?.play().catch(() => {});
  };
  const toggleSound = () => {
    setMuted(!muted);
    if (!video.current) return;
    video.current.muted = !muted;
    if (muted) {
      wish.current = "play";
      video.current.play().catch(() => {});
    }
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

        <div id="showcase" className="win mt-12 overflow-hidden">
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
              <Image src={`/showcase/${active.id}.webp`} alt={active.coverAlt} fill sizes="(min-width:1024px) 52vw, 100vw" className="object-cover" />
              {near && (
                <video
                  key={active.id}
                  ref={video}
                  className="absolute inset-0 h-full w-full object-cover"
                  aria-label={`فيديو ${active.title}`}
                  muted={muted}
                  loop
                  playsInline
                  preload="auto"
                  poster={`/showcase/${active.id}.webp`}
                  onPlay={() => setPlaying(true)}
                  onPause={() => setPlaying(false)}
                >
                  <source src={`/showcase/${active.id}-sm.mp4`} type="video/mp4" media="(max-width: 767px)" />
                  <source src={`/showcase/${active.id}.mp4`} type="video/mp4" />
                </video>
              )}
              <div className="absolute bottom-3 end-3 flex gap-2 md:bottom-4 md:end-4">
                <button type="button" onClick={toggleSound} aria-label={muted ? "افتح الصوت" : "اقفل الصوت"} className="chrome-disc h-11 w-11 cursor-pointer md:h-12 md:w-12">
                  {muted ? <VolumeX aria-hidden className="h-5 w-5" /> : <Volume2 aria-hidden className="h-5 w-5" />}
                </button>
                <button type="button" onClick={toggle} aria-label={playing ? "وقّف الفيديو" : "شغّل الفيديو"} className="chrome-disc h-11 w-11 cursor-pointer md:h-12 md:w-12">
                  {playing ? <Pause aria-hidden className="h-5 w-5 fill-current" /> : <Play aria-hidden className="h-5 w-5 translate-x-px fill-current" />}
                </button>
              </div>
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
                    sizes="(min-width:640px) 31vw, 72vw"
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
