import { Suspense } from "react";
import { buildMetadata } from "@/lib/metadata";
import { siteConfig } from "@/data/site-config";
import { ContactForm } from "@/components/sections/ContactForm";
import { ChromeSparkle } from "@/components/ui/ChromeSparkle";

export const metadata = buildMetadata({
  title: "تواصل معنا | ابدأ مشروعك مع BAREEQ",
  description: "ابعتلنا تفاصيل مشروعك ونرد عليك. أتمتة، حلول للمطاعم والكافيهات، وإعلانات بالذكاء الاصطناعي.",
  path: "/contact",
});

export default function ContactPage() {
  const { contact } = siteConfig;
  const hasDirect = contact.email || contact.phone || contact.whatsapp;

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
            <span className="chrome-text">خلينا نبدأ مشروعك.</span>
          </h1>
          <p className="mt-5 max-w-md text-lg leading-[1.9] text-text-muted">
            احكيلنا عن بيزنسك واللي محتاجه، ونرجعلك بخطوة واضحة.
          </p>

          <div className="mt-10 space-y-3 text-text-muted">
            {contact.email && (
              <p>
                البريد: <a className="font-semibold text-text underline decoration-ice/40 underline-offset-[6px] transition-colors hover:text-ice" dir="ltr" href={`mailto:${contact.email}`}>{contact.email}</a>
              </p>
            )}
            {contact.phone && (
              <p>
                الهاتف: <a className="font-semibold text-text underline decoration-ice/40 underline-offset-[6px] transition-colors hover:text-ice" dir="ltr" href={`tel:${contact.phone}`}>{contact.phone}</a>
              </p>
            )}
            {contact.whatsapp && (
              <p>
                <a
                  className="font-semibold text-text underline decoration-ice/40 underline-offset-[6px] transition-colors hover:text-ice"
                  href={`https://wa.me/${contact.whatsapp.replace(/\D/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  راسلنا على واتساب
                </a>
              </p>
            )}
            {!hasDirect && <p className="text-sm">وسائل التواصل المباشر هتتضاف قريبًا. النموذج هو الطريق حاليًا.</p>}
          </div>
        </div>

        <Suspense fallback={<div className="win min-h-[30rem]" aria-busy="true" />}>
          <ContactForm />
        </Suspense>
      </div>
    </section>
  );
}
