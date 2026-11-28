import { buildMetadata } from "@/lib/metadata";
import { HeroSection } from "@/components/sections/hero/HeroSection";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { CreativeShowcase } from "@/components/sections/CreativeShowcase";
import { AboutSection } from "@/components/sections/AboutSection";
import { ProcessSection } from "@/components/sections/ProcessSection";
import { ContactCTA } from "@/components/sections/ContactCTA";
import { Scene } from "@/components/animations/Scene";

export const metadata = buildMetadata({
  title: "BAREEQ | حلول ذكية وأتمتة وإبداع بالذكاء الاصطناعي للبيزنس",
  description:
    "BAREEQ وكالة نمو بالذكاء الاصطناعي: أتمتة وحلول ذكية، أنظمة للمطاعم والكافيهات، وإعلانات وموشن جرافيك بالذكاء الاصطناعي.",
  path: "/",
});

export default function HomePage() {
  return (
    <>
      <HeroSection />
      {/* each section rises out of depth as it enters and settles back as it leaves */}
      <Scene>
        <ServicesSection />
      </Scene>
      <Scene>
        <CreativeShowcase />
      </Scene>
      <Scene>
        <AboutSection />
      </Scene>
      <Scene>
        <ProcessSection />
      </Scene>
      <Scene>
        <ContactCTA />
      </Scene>
    </>
  );
}
