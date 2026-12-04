"use client";

import { useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";
import { Reveal } from "@/components/animations/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { PLAY_REEL_EVENT, reels } from "@/data/reels";
import type { Service } from "@/data/services";

/**
 * The service's short vertical reel. Nothing is downloaded until the visitor presses play (preload="none"),
 * it never autoplays, and it pauses by itself when scrolled out of view.
 */
export function ServiceReel({ service }: { service: Service }) {
  const reel = reels[service.slug];
  const videoRef = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);

  // pause when the player leaves the screen
  useEffect(() => {
    const video = videoRef.current;
    if (!started || !video) return;
    // only after it has been on screen: when played from the hero cover it starts off screen and scrolls in
    let seen = false;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) seen = true;
      else if (seen && !video.paused) video.pause();
    }, { threshold: 0.25 });
    io.observe(video);
    return () => io.disconnect();
  }, [started]);

  // the hero cover asks to play (still inside the visitor's click, so the browser allows sound)
  useEffect(() => {
    const onPlay = () => {
      setStarted(true);
      void videoRef.current?.play();
    };
    window.addEventListener(PLAY_REEL_EVENT, onPlay);
    return () => window.removeEventListener(PLAY_REEL_EVENT, onPlay);
  }, []);

  if (!reel) return null;

  const play = () => {
    setStarted(true);
    void videoRef.current?.play();
  };

  return (
    <section id="reel" aria-labelledby="reel-title" className="section scroll-mt-4">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 sm:px-8 md:grid-cols-[1.1fr_0.9fr] lg:gap-16">
        <div>
          <SectionHeading id="reel-title" label="The reel" title={reel.title} description={reel.body} />
          <Reveal delay={0.3}>
            <p className="mt-6 text-sm text-text-faint">الفيديو مش بيشتغل لوحده، دوس تشغيل وقت ما تحب تتفرج.</p>
          </Reveal>
        </div>

        <Reveal delay={0.1} className="mx-auto w-full max-w-[19rem]">
          <div className="relative overflow-hidden rounded-[2rem] bg-void p-1.5 shadow-[0_0_0_1px_rgb(244_246_250/0.18),0_40px_90px_-40px_rgb(22_119_255/0.9)]">
            <div className="relative aspect-[9/16] overflow-hidden rounded-[1.6rem] bg-midnight">
              <video
                ref={videoRef}
                className="absolute inset-0 h-full w-full object-cover"
                src={reel.src}
                poster={reel.poster}
                preload="none"
                playsInline
                controls={started}
                aria-label={`فيديو ${service.nameEn}: ${reel.title}`}
              />
              {!started && (
                <button
                  type="button"
                  onClick={play}
                  className="group absolute inset-0 grid place-items-center bg-gradient-to-t from-void/70 via-transparent to-transparent"
                  aria-label={`شغّل فيديو ${service.nameEn}`}
                >
                  <span className="icon-disc h-20 w-20 transition-transform duration-300 group-hover:scale-110 group-focus-visible:scale-110">
                    <Play className="h-8 w-8 translate-x-0.5" />
                  </span>
                  <span className="label absolute bottom-5 left-1/2 -translate-x-1/2 !text-ice">Play reel</span>
                </button>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
