import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/animations/Reveal";
import { Magnetic } from "@/components/animations/Magnetic";
import { ChromeSparkle } from "@/components/ui/ChromeSparkle";

type Props = { href?: string; title?: string; body?: string; label?: string; external?: boolean; eyebrow?: string };

/** Closing call to action: one large chrome star turning slowly behind a chrome headline, inside HUD corners. */
export function ContactCTA({
  href = "/contact",
  title = "عندك فكرة أو مشكلة في الشغل؟",
  body = "احكيلنا عنها، وهنقولك بصراحة نقدر نساعد إزاي.",
  label = "كلّمنا",
  external = false,
  eyebrow = "Start a project",
}: Props) {
  return (
    <section aria-labelledby="cta-title" className="section overflow-hidden">
      <div className="relative mx-auto max-w-5xl px-5 sm:px-8">
        <div className="relative overflow-hidden rounded-[28px] px-6 py-20 text-center md:py-28">
          <div aria-hidden className="hud-frame !inset-0 !opacity-60" />
          {/* the star, slowly turning, lit from inside */}
          <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
            <span className="absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-electric/25 blur-3xl md:h-96 md:w-96" />
            <ChromeSparkle idSuffix="cta-star" className="spin-slow relative w-64 opacity-25 md:w-[26rem]" />
          </div>

          <Reveal className="relative">
            <p aria-hidden className="label mb-6 flex items-center justify-center gap-3">
              <span className="hidden h-px w-8 bg-chrome/50 sm:inline-block" />
              {eyebrow}
              <span className="hidden h-px w-8 bg-chrome/50 sm:inline-block" />
            </p>
            <h2 id="cta-title" className="font-display text-[2.2rem] font-extrabold leading-[1.3] md:text-[3.8rem]">
              <span className="chrome-text">{title}</span>
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-lg text-text-muted md:text-xl">{body}</p>
            <Magnetic className="mt-10">
              <Button href={href} size="lg" variant="chrome" external={external}>
                {label}
              </Button>
            </Magnetic>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
