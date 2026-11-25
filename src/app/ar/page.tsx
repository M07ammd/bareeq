import { buildMetadata } from "@/lib/metadata";
import { HeroSection } from "@/components/sections/hero/HeroSection";
import { MarqueeBand } from "@/components/sections/MarqueeBand";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { CreativeShowcase } from "@/components/sections/CreativeShowcase";
import { AboutSection } from "@/components/sections/AboutSection";
import { ProcessSection } from "@/components/sections/ProcessSection";
import { ContactCTA } from "@/components/sections/ContactCTA";

export const metadata = buildMetadata({
  title: "BAREEQ | بنخلّي الأفكار تتحس حقيقية",
  description:
    "BAREEQ استوديو تكنولوجيا إبداعية: ذكاء اصطناعي وأتمتة، فيديو وموشن وتصميم ثلاثي الأبعاد، وتجارب رقمية ذكية للمطاعم والكافيهات.",
  path: "/ar",
});

/** Arabic home. Until Phase 4 the sections under the hero are the existing Arabic ones on both routes. */
export default function ArabicHomePage() {
  return (
    <>
      <HeroSection locale="ar" />
      <MarqueeBand />
      <ServicesSection />
      <CreativeShowcase />
      <AboutSection />
      <ProcessSection />
      <ContactCTA />
    </>
  );
}
