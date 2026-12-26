import { buildMetadata } from "@/lib/metadata";
import { HeroSection } from "@/components/sections/hero/HeroSection";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { CreativeShowcase } from "@/components/sections/CreativeShowcase";
import { SparkSection } from "@/components/sections/spark/SparkSection";
import { StepsSection } from "@/components/sections/steps/StepsSection";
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
        <SparkSection />
      </Scene>
      {/* not in a Scene: the ribbon runs into its light, and out of it into the star */}
      <StepsSection />
      <EndStar />
    </>
  );
}
