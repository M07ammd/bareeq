"use client";

import { useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";

type Props = { src: string; poster: string; label: string; button: string };

/**
 * One vertical film in a phone-like frame. Nothing is downloaded until the visitor presses play (preload="none"),
 * it never starts by itself, and it pauses when it leaves the screen or when another film starts.
 */
export function ReelPlayer({ src, poster, label, button }: Props) {
  const video = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const el = video.current;
    if (!started || !el) return;
    const io = new IntersectionObserver(([entry]) => !entry.isIntersecting && el.pause(), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, [started]);

  const play = () => {
    setStarted(true);
    video.current?.play().catch(() => {}); // the controls are there if the browser refuses
    video.current?.focus();
  };
  const alone = () => {
    for (const other of document.querySelectorAll<HTMLVideoElement>("video[data-reel]")) if (other !== video.current) other.pause();
  };

  return (
    <div className="relative overflow-hidden rounded-[2rem] bg-void p-1.5 shadow-[0_0_0_1px_rgb(244_246_250/0.18),0_40px_90px_-40px_rgb(22_119_255/0.9)]">
      <div className="relative aspect-[9/16] overflow-hidden rounded-[1.6rem] bg-midnight">
        <video
          ref={video}
          data-reel
          className="absolute inset-0 h-full w-full object-cover"
          src={src}
          poster={poster}
          preload="none"
          playsInline
          controls={started}
          onPlay={alone}
          aria-label={label}
        />
        {!started && (
          <button
            type="button"
            onClick={play}
            className="group absolute inset-0 grid cursor-pointer place-items-center bg-gradient-to-t from-void/70 via-transparent to-transparent"
            aria-label={button}
          >
            <span className="icon-disc h-16 w-16 transition-transform duration-300 group-hover:scale-110 group-focus-visible:scale-110">
              <Play aria-hidden className="h-7 w-7 translate-x-0.5" />
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
