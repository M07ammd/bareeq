import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/animations/Reveal";

export const processSteps = [
  { n: "01", title: "نفهم احتياجك", body: "نتعرف على بيزنسك ومتطلباته وأهدافك." },
  { n: "02", title: "نصمم الحل", body: "نطوّر حل أتمتة أو تكنولوجيا أو إبداع مناسب لك." },
  { n: "03", title: "ننفذ ونطوّر", body: "نبني ونسلّم ونحسّن الحل حسب نطاق المشروع." },
] as const;

/** Timeline (horizontal on desktop, vertical on mobile) drawn by the page beam. A real sequence, hence the numbering. */
export function ProcessSection() {
  return (
    <section aria-labelledby="process-title" className="room on-dark py-24 md:py-32">
      <div className="mx-auto max-w-6xl px-6">
        <SectionHeading id="process-title" tone="dark" title="إزاي بنشتغل معاك؟" description="ثلاث خطوات واضحة من أول فكرة لحد التنفيذ." />

        <ol className="relative mt-16 grid gap-10 md:grid-cols-3 md:gap-8">
          {/* the connecting line is the page's energy beam itself: it threads through each step marker */}
          {processSteps.map((s, i) => (
            <Reveal as="li" key={s.n} delay={i * 0.12} className="relative list-none ps-20 md:ps-0 md:text-center">
              <span
                data-beam="step"
                className="step-node chrome-ring absolute start-0 top-0 grid h-[3.2rem] w-[3.2rem] place-items-center rounded-full font-latin text-lg font-semibold text-text md:static md:mx-auto"
              >
                {s.n}
              </span>
              <h3 className="mt-0 text-xl font-bold text-text md:mt-6">{s.title}</h3>
              <p className="mt-2 text-text-muted md:mx-auto md:max-w-xs">{s.body}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
