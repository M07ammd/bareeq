import { Button } from "@/components/ui/Button";
import { Magnetic } from "@/components/animations/Magnetic";
import { Reveal } from "@/components/animations/Reveal";
import { ChromeSparkle } from "@/components/ui/ChromeSparkle";
import { SectionHeading } from "@/components/ui/SectionHeading";

type Props = { href?: string; title?: string; body?: string; label?: string; external?: boolean; eyebrow?: string };

/** Closing call to action, laid out like the hero: the copy on the reading side, a large chrome star turning on the other. */
export function ContactCTA({
  href = "/contact",
  title = "عندك فكرة أو مشكلة في الشغل؟",
  body = "احكيلنا، وهنقولك بصراحة نقدر نساعدك إزاي.",
  label = "كلّمنا",
  external = false,
  eyebrow = "ابدأ مشروعك",
}: Props) {
  return (
    <section aria-labelledby="cta-title" className="section overflow-hidden">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 sm:px-8 md:grid-cols-[1.4fr_1fr]">
        <div>
          <SectionHeading id="cta-title" label={eyebrow} title={title} description={body} />
          <Reveal delay={0.3} y={16} className="mt-8">
            <Magnetic>
              <Button href={href} size="lg" variant="chrome" external={external}>
                {label}
              </Button>
            </Magnetic>
          </Reveal>
        </div>

        {/* the star, slowly turning, lit from inside */}
        <div aria-hidden className="pointer-events-none relative mx-auto w-40 md:w-72">
          <span className="absolute inset-0 rounded-full bg-electric/25 blur-3xl" />
          <ChromeSparkle idSuffix="cta-star" className="spin-slow relative w-full" />
        </div>
      </div>
    </section>
  );
}
