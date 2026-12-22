"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { Button } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { CONTACT_FOR_PRICING, type BillingPeriod } from "@/data/pricing";
import { siteConfig } from "@/data/site-config";
import type { Service } from "@/data/services";

const periods: { id: BillingPeriod; label: string }[] = [
  { id: "monthly", label: "اشتراك شهري" },
  { id: "yearly", label: "اشتراك سنوي" },
];

export function ServicePricing({ service }: { service: Service }) {
  const [period, setPeriod] = useState<BillingPeriod>("monthly");

  // Subscribe goes to checkout ONLY if a payment provider is configured; otherwise to the contact form.
  const subscribeHref = (planId: string) =>
    siteConfig.paymentProvider
      ? `${siteConfig.paymentProvider}?service=${service.slug}&plan=${planId}&period=${period}`
      : `/contact?service=${service.slug}&plan=${planId}&period=${period}`;

  return (
    <section id="plans" aria-labelledby="plans-title" className="section scroll-mt-4">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading
          id="plans-title"
          label="الأسعار"
          title="الباقات"
          description="اختار اللي يناسبك، ولو مفيش باقة مظبوطة عليك كلّمنا ونعملك واحدة على مقاسك."
        />

        <div
          role="radiogroup"
          aria-label="فترة الاشتراك"
          className="nav-glass chrome-ring relative isolate mt-8 flex w-fit rounded-full p-1.5"
        >
          {periods.map((p) => {
            const selected = period === p.id;
            return (
              <button
                key={p.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setPeriod(p.id)}
                className="relative rounded-full px-6 py-2.5 font-display text-[0.95rem] font-semibold"
              >
                {selected && (
                  <motion.span
                    layoutId={`period-pill-${service.slug}`}
                    className="absolute inset-0 -z-[1] rounded-full"
                    style={{ background: "var(--chrome-fill)", boxShadow: "inset 0 1px 0 #fff, 0 0 20px -6px rgb(102 199 255 / 0.7)" }}
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                <span className={`relative ${selected ? "text-void" : "text-text-muted"}`}>{p.label}</span>
              </button>
            );
          })}
        </div>

        <ul className="mt-12 grid gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
          {service.plans.map((plan) => {
            const price = plan.custom ? null : plan.price[period];
            return (
              <li key={plan.id} className="list-none md:last:odd:col-span-2 lg:last:odd:col-span-1">
                <article
                  className={`win lift relative flex h-full flex-col p-6 lg:p-8 ${
                    plan.highlighted ? "shadow-[0_0_0_1px_rgb(102_199_255/0.55),0_30px_80px_-30px_rgb(22_119_255/0.8)]" : ""
                  }`}
                >
                  <h3 className="text-2xl font-extrabold text-text">{plan.name}</h3>
                  <p className="mt-2 text-text-muted">
                    {plan.description}
                  </p>

                  <p
                    className="mt-4 lg:mt-6 lg:min-h-[3.5rem] font-display text-lg font-bold text-ice"
                  >
                    {price ?? CONTACT_FOR_PRICING}
                  </p>

                  <ul className="mt-4 flex-1 space-y-2.5 lg:mt-6 lg:space-y-3">
                    {plan.features.map((f) => (
                      <li key={f} className="flex gap-3">
                        <span aria-hidden className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-ice shadow-[0_0_8px_rgb(102_199_255)]" />
                        <span className="text-text-muted">{f}</span>
                      </li>
                    ))}
                  </ul>

                  <Button
                    href={plan.custom ? `/contact?service=${service.slug}&plan=custom` : subscribeHref(plan.id)}
                    variant={plan.highlighted ? "chrome" : "glass"}
                    className="mt-6 w-full lg:mt-8"
                  >
                    {plan.custom ? "كلّمنا نظبطها" : siteConfig.paymentProvider ? "اشترك الآن" : "عايز الباقة دي"}
                  </Button>
                </article>
              </li>
            );
          })}
        </ul>

        {service.plansNote && (
          <p className="mt-10 max-w-2xl leading-[1.9] text-text-muted">{service.plansNote}</p>
        )}

        {!siteConfig.paymentProvider && (
          <p className="mt-8 max-w-2xl text-sm text-text-faint">
            لما تختار باقة هيفتحلك فورم التواصل، ونأكد معاك التفاصيل قبل أي دفع.
          </p>
        )}
      </div>
    </section>
  );
}
