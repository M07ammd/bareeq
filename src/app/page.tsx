import { buildMetadata } from "@/lib/metadata";
import { HeroSection } from "@/components/sections/hero/HeroSection";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { CreativeShowcase } from "@/components/sections/CreativeShowcase";
import { AboutSection } from "@/components/sections/AboutSection";
import { ProcessSection } from "@/components/sections/ProcessSection";
import { EndStar } from "@/components/sections/EndStar";
import { Scene } from "@/components/animations/Scene";

export const metadata = buildMetadata({
  shareTitle: "بريق: شغل أذكى، وزباين أكتر رضا",
  description:
    "كاشير ومنيو رقمي ونداء للطلبات وكارت ولاء للكافيهات والمطاعم. ومعاهم فيديو وموشن لبراندك، وأتمتة تشيل عنك الشغل المتكرر.",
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
      {/* not in a Scene: the ribbon ends exactly at its star */}
      <EndStar />
    </>
  );
}
