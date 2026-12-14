import { Suspense } from "react";
import { buildMetadata } from "@/lib/metadata";
import { siteConfig } from "@/data/site-config";
import { ContactForm } from "@/components/sections/ContactForm";
import { ChromeSparkle } from "@/components/ui/ChromeSparkle";
import { SocialRow, WhatsAppIcon, whatsappHref } from "@/components/ui/SocialIcons";

export const metadata = buildMetadata({
  title: "تواصل معنا | ابدأ مشروعك مع BAREEQ",
  description: "احكيلنا عن مشروعك ونرد عليك. أدوات للكافيهات والمطاعم، فيديو وموشن، وأتمتة.",
  path: "/contact",
});

export default function ContactPage() {
  const { contact } = siteConfig;
  const hasDirect = contact.email || contact.whatsapp;

  return (
    <section aria-labelledby="contact-title" className="section relative overflow-hidden !pt-40">
      <div aria-hidden className="hud-frame" />
      <div className="relative mx-auto grid max-w-6xl gap-12 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <p aria-hidden className="label mb-5 flex items-center gap-3">
            <ChromeSparkle idSuffix="contact-a" className="twinkle h-4 w-4" />
            Contact
          </p>
          <h1 id="contact-title" className="font-display text-[2.6rem] font-extrabold leading-[1.25] md:text-[4.2rem]">
            <span className="chrome-text">يلا نبدأ.</span>
          </h1>
          <p className="mt-5 max-w-md text-lg leading-[1.9] text-text-muted">
            احكيلنا شغلك إيه ومحتاج إيه، وهنرد عليك بنفسنا.
          </p>

          <div className="mt-10 space-y-3 text-text-muted">
            {contact.email && (
              <p>
                البريد: <a className="font-semibold text-text underline decoration-ice/40 underline-offset-[6px] transition-colors hover:text-ice" dir="ltr" href={`mailto:${contact.email}`}>{contact.email}</a>
              </p>
            )}
            {contact.whatsapp && (
              <a
                className="inline-flex items-center gap-3 rounded-full bg-[#25D366] px-5 py-3 font-bold text-white transition-transform hover:scale-[1.03]"
                href={whatsappHref(contact.whatsapp)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <WhatsAppIcon className="h-6 w-6" />
                كلّمنا على واتساب
              </a>
            )}
            <SocialRow className="pt-3" />
            {!hasDirect && <p className="text-sm">ابعتلنا من الفورم وهنرد عليك.</p>}
          </div>
        </div>

        <Suspense fallback={<div className="win min-h-[30rem]" aria-busy="true" />}>
          <ContactForm />
        </Suspense>
      </div>
    </section>
  );
}
