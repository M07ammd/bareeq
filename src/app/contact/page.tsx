import { buildMetadata } from "@/lib/metadata";
import { TalkSection } from "@/components/sections/contact/TalkSection";

export const metadata = buildMetadata({
  title: "كلّمنا",
  shareTitle: "احكيلنا عن مشروعك",
  description: "احكيلنا عن مشروعك ونرد عليك. أدوات للكافيهات والمطاعم، فيديو وموشن، وأتمتة.",
  path: "/contact",
});

export default function ContactPage() {
  return <TalkSection />;
}
