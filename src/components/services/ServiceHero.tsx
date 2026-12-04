import { Button } from "@/components/ui/Button";
import { ChromeSparkle } from "@/components/ui/ChromeSparkle";
import { PhotoFill } from "@/components/ui/PhotoFill";
import { categories, type Service } from "@/data/services";
import { siteConfig } from "@/data/site-config";
import { reels } from "@/data/reels";
import { HeroReelCover } from "./HeroReelCover";
import { ServiceIcon } from "./ServiceIcon";

/** Service page opening: chrome title on the beam, the service photo in a Y2K window beside it. */
export function ServiceHero({ service }: { service: Service }) {
  const category = categories.find((c) => c.id === service.category)!;
  const appUrl = siteConfig.apps[service.slug] ?? null;
  const reel = reels[service.slug];

  return (
    <section aria-labelledby="service-title" className="grain relative isolate overflow-hidden pb-20 pt-36 md:pb-28 md:pt-44">
      <div aria-hidden className="hud-frame" />
      <div className={`relative z-[2] mx-auto grid max-w-6xl items-center gap-12 px-5 sm:px-8 ${reel ? "lg:grid-cols-[1fr_1.05fr]" : "lg:grid-cols-[1.15fr_0.85fr]"}`}>
        <div>
          <p className="flex items-center gap-3 text-sm text-text-muted">
            <ChromeSparkle idSuffix="sh-label" className="twinkle h-4 w-4" />
            {category.title}
            <span aria-hidden className="label">/ {category.titleEn}</span>
          </p>
          <h1 id="service-title" className="mt-4 font-display text-[2.6rem] font-extrabold leading-[1.25] md:text-[4.2rem]">
            <span className="chrome-text">{service.nameAr}</span>
            <span className="mt-3 block font-body text-lg font-medium text-text-muted md:text-2xl">{service.descriptor}</span>
          </h1>
          <p className="ice-text mt-5 text-2xl font-bold md:text-3xl">{service.tagline}</p>
          <p className="mt-6 max-w-xl text-lg leading-[1.9] text-text-muted">{service.intro}</p>

          {service.notice && (
            <p className="chip mt-6 max-w-xl !items-start !rounded-xl !px-5 !py-4 text-[0.95rem] leading-[1.8]">{service.notice}</p>
          )}

          <div className="mt-9 flex flex-wrap gap-3">
            {appUrl ? (
              <>
                <Button href={`${appUrl}/login`} size="lg" external>
                  ادخل لوحة التحكم
                </Button>
                <Button href={`/contact?service=${service.slug}`} size="lg" variant="glass">
                  اشترك في الخدمة
                </Button>
                {service.app?.demoYoutubeId && (
                  <Button href="#demo" size="lg" variant="glass">
                    شوف الفيديو
                  </Button>
                )}
              </>
            ) : (
              <>
                <Button href={`/contact?service=${service.slug}`} size="lg">
                  اشترك في الخدمة
                </Button>
                <Button href="/contact" size="lg" variant="glass">
                  تواصل معنا
                </Button>
              </>
            )}
          </div>
        </div>

        {/* the service's cover (it links to the reel), or its photo, as a Y2K window */}
        {reel ? (
          <div className="relative mx-auto w-full max-w-xl">
            <div className="win overflow-hidden">
              <div className="win-bar" aria-hidden>
                <span className="label truncate">{service.nameEn}.MP4</span>
                <span className="win-dots">
                  <i />
                  <i />
                  <i />
                </span>
              </div>
              <HeroReelCover reel={reel} name={service.nameEn} />
            </div>
            <ChromeSparkle idSuffix="sh-a" className="float-slow absolute -end-5 -top-7 w-16 drop-shadow-xl" />
          </div>
        ) : (
          <div className="relative mx-auto w-full max-w-md">
            <div className="win overflow-hidden">
              <div className="win-bar" aria-hidden>
                <span className="label truncate">{service.nameEn}.JPG</span>
                <span className="win-dots">
                  <i />
                  <i />
                  <i />
                </span>
              </div>
              <div className="relative aspect-[4/5]">
                <PhotoFill src={service.image.src} alt={service.image.alt} sizes="(min-width:1024px) 34vw, 90vw" priority />
                <div aria-hidden className="absolute inset-0" style={{ background: "linear-gradient(to top, rgb(7 9 15 / 0.75), transparent 55%)" }} />
                <span aria-hidden className="icon-disc absolute bottom-5 start-5 h-16 w-16">
                  <ServiceIcon name={service.icon} className="h-9 w-9" />
                </span>
              </div>
            </div>
            <ChromeSparkle idSuffix="sh-a" className="float-slow absolute -end-5 -top-7 w-16 drop-shadow-xl" />
          </div>
        )}
      </div>
    </section>
  );
}
