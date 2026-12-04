"use client";

import Image from "next/image";
import { PLAY_REEL_EVENT, type Reel } from "@/data/reels";

/**
 * The service's own 16:9 cover in the hero. Its artwork has a play button, so pressing it does what it shows:
 * jumps down to the reel and starts it.
 */
export function HeroReelCover({ reel, name }: { reel: Reel; name: string }) {
  return (
    <a
      href="#reel"
      onClick={() => window.dispatchEvent(new Event(PLAY_REEL_EVENT))}
      aria-label={`شغّل فيديو ${name}`}
      className="group relative block aspect-video overflow-hidden"
    >
      <Image
        src={reel.cover}
        alt=""
        fill
        priority
        sizes="(min-width:1024px) 46vw, 92vw"
        className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
      />
      <span aria-hidden className="absolute inset-0 bg-electric/0 transition-colors duration-500 group-hover:bg-electric/10" />
    </a>
  );
}
