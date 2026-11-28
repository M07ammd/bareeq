import { Reveal } from "@/components/animations/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Accordion } from "@/components/ui/Accordion";
import { ChromeSparkle } from "@/components/ui/ChromeSparkle";
import type { Service } from "@/data/services";

/** B. What is this service? */
export function ServiceWhatIs({ service }: { service: Service }) {
  const { whatIs } = service;
  return (
    <section aria-labelledby="what-title" className="section">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 sm:px-8 lg:grid-cols-2 lg:gap-16">
        <SectionHeading id="what-title" label="Overview" title={whatIs.title} />
        <Reveal className="space-y-6 text-lg leading-[1.9] text-text-muted">
          <p>{whatIs.body}</p>
          <div className="win">
            <div className="win-bar" aria-hidden>
              <span className="label">PROBLEM.TXT</span>
              <span className="win-dots">
                <i />
                <i />
                <i />
              </span>
            </div>
            <p className="p-6 text-text">{whatIs.problem}</p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/** C. Key features, as small Y2K windows. */
export function ServiceFeatures({ service }: { service: Service }) {
  return (
    <section aria-labelledby="features-title" className="section">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading id="features-title" label="Features" title="المميزات الأساسية" />
        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {service.features.map((f, i) => (
            <Reveal as="li" key={f.title} delay={(i % 3) * 0.08} className="list-none">
              <article className="win lift h-full p-7">
                <ChromeSparkle idSuffix={`feat-${i}`} className="mb-5 h-6 w-6" />
                <h3 className="text-xl font-extrabold text-text">{f.title}</h3>
                <p className="mt-3 leading-[1.9] text-text-muted">{f.body}</p>
              </article>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** D. How it works. A real sequence, so it is numbered. */
export function ServiceSteps({ service }: { service: Service }) {
  return (
    <section aria-labelledby="steps-title" className="section">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading id="steps-title" label="How it works" title="إزاي بتشتغل الخدمة؟" />
        <ol className="relative mt-12 grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {service.steps.map((s, i) => (
            <Reveal as="li" key={s.title} delay={i * 0.1} className="relative list-none">
              <span className="font-latin chrome-text block text-5xl" dir="ltr" style={{ textAlign: "start" }}>
                {String(i + 1).padStart(2, "0")}
              </span>
              <div aria-hidden className="rule my-5" />
              <h3 className="text-xl font-extrabold text-text">{s.title}</h3>
              <p className="mt-2 leading-[1.9] text-text-muted">{s.body}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** E. Business benefits, with no invented statistics or guarantees. */
export function ServiceBenefits({ service }: { service: Service }) {
  return (
    <section aria-labelledby="benefits-title" className="section">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading id="benefits-title" label="Benefits" title="إيه الفايدة لبيزنسك؟" />
        <ul className="mt-12 grid gap-5 md:grid-cols-3">
          {service.benefits.map((b, i) => (
            <Reveal as="li" key={b.title} delay={i * 0.1} className="list-none">
              <div className="win lift h-full p-7">
                <span aria-hidden className="label !text-ice">{`0${i + 1}`}</span>
                <h3 className="mt-3 text-xl font-extrabold text-text">{b.title}</h3>
                <p className="mt-3 leading-[1.9] text-text-muted">{b.body}</p>
              </div>
            </Reveal>
          ))}
        </ul>
        <p className="mt-8 text-sm text-text-faint">
          النتائج الفعلية بتختلف من بيزنس لآخر، ومش بنقدّم أرقام أو وعود غير مضمونة.
        </p>
      </div>
    </section>
  );
}

/** G. FAQ */
export function ServiceFAQ({ service }: { service: Service }) {
  return (
    <section aria-labelledby="faq-title" className="section">
      <div className="mx-auto max-w-3xl px-5 sm:px-8">
        <SectionHeading id="faq-title" label="FAQ" title="أسئلة شائعة" align="center" />
        <div className="mt-12">
          <Accordion items={service.faqs} />
        </div>
      </div>
    </section>
  );
}
