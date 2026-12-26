import { Reveal } from "@/components/animations/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { reels } from "@/data/reels";
import type { Service } from "@/data/services";
import { ReelPlayer } from "./ReelPlayer";

/** The service's own short vertical film, beside what it is about. */
export function ServiceReel({ service }: { service: Service }) {
  const reel = reels[service.slug];
  if (!reel) return null;

  return (
    <section id="reel" aria-labelledby="reel-title" className="section scroll-mt-4">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 sm:px-8 md:grid-cols-[1.1fr_0.9fr] lg:gap-16">
        <div>
          <SectionHeading id="reel-title" label="الفيديو" title={reel.title} description={reel.body} />
          <Reveal delay={0.3}>
            <p className="mt-6 text-sm text-text-faint">دوس تشغيل وقت ما تحب تتفرج.</p>
          </Reveal>
        </div>

        <Reveal delay={0.1} className="mx-auto w-full max-w-[19rem]">
          <ReelPlayer src={reel.src} poster={reel.poster} label={`فيديو ${service.nameEn}: ${reel.title}`} button={`شغّل فيديو ${service.nameEn}`} />
        </Reveal>
      </div>
    </section>
  );
}
