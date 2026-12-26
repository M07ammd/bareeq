import { buildMetadata } from "@/lib/metadata";
import { DealSection } from "@/components/sections/about/DealSection";
import { HalvesSection } from "@/components/sections/about/HalvesSection";
import { MeetSection } from "@/components/sections/about/MeetSection";

export const metadata = buildMetadata({
  title: "مين إحنا",
  shareTitle: "بريق: إحنا اللي ورا اللمعة",
  description:
    "بريق نص بيحسبها ونص بيحلم بيها: أدوات تمشّي الكافيهات والمطاعم، وفيديو وموشن للبراندات، وأتمتة للشغل المتكرر.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <>
      <HalvesSection />
      <DealSection />
      <MeetSection />
    </>
  );
}
