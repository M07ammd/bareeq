import { buildMetadata } from "@/lib/metadata";
import { HeroSection } from "@/components/sections/hero/HeroSection";
import { MarqueeBand } from "@/components/sections/MarqueeBand";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { CreativeShowcase } from "@/components/sections/CreativeShowcase";
import { AboutSection } from "@/components/sections/AboutSection";
import { ProcessSection } from "@/components/sections/ProcessSection";
import { ContactCTA } from "@/components/sections/ContactCTA";

export const metadata = buildMetadata({
  title: "BAREEQ | We make ideas feel real",
  description:
    "BAREEQ is a creative technology studio: AI and automation, AI video, motion and 3D, and smart digital experiences for restaurants and cafés.",
  path: "/",
});

export default function HomePage() {
  return (
    <>
      <HeroSection locale="en" />
      <MarqueeBand />
      <ServicesSection />
      <CreativeShowcase />
      <AboutSection />
      <ProcessSection />
      <ContactCTA />
    </>
  );
}
