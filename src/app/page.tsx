import { buildMetadata } from "@/lib/metadata";
import { HeroSection } from "@/components/sections/hero/HeroSection";
import { MarqueeBand } from "@/components/sections/MarqueeBand";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { CreativeShowcase } from "@/components/sections/CreativeShowcase";
import { AboutSection } from "@/components/sections/AboutSection";
import { ProcessSection } from "@/components/sections/ProcessSection";
import { ContactCTA } from "@/components/sections/ContactCTA";
import { EnergyBeam } from "@/components/beam/EnergyBeam";

export const metadata = buildMetadata({
  title: "BAREEQ | حلول ذكية وأتمتة وإبداع بالذكاء الاصطناعي للبيزنس",
  description:
    "BAREEQ وكالة نمو بالذكاء الاصطناعي: أتمتة وحلول ذكية، أنظمة للمطاعم والكافيهات، وإعلانات وموشن جرافيك بالذكاء الاصطناعي.",
  path: "/",
});

export default function HomePage() {
  return (
    <EnergyBeam>
      <HeroSection />
      <MarqueeBand />
      <ServicesSection />
      <CreativeShowcase />
      <AboutSection />
      <ProcessSection />
      <ContactCTA />
    </EnergyBeam>
  );
}
