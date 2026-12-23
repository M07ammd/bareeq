import { buildMetadata } from "@/lib/metadata";
import { AboutSection } from "@/components/sections/AboutSection";
import { ProcessSection } from "@/components/sections/ProcessSection";
import { ContactCTA } from "@/components/sections/ContactCTA";

export const metadata = buildMetadata({
  title: "مين إحنا",
  shareTitle: "مين بريق؟",
  description:
    "بريق فريق صغير بيعمل أدوات للكافيهات والمطاعم، وفيديو وموشن للبراندات، وأتمتة للشغل المتكرر.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <>
      <AboutSection asPage />
      <ProcessSection />
      <ContactCTA />
    </>
  );
}
