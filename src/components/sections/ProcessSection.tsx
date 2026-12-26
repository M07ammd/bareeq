import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/animations/Reveal";

export const processSteps = [
  { n: "01", title: "نفهم احتياجك", body: "نقعد معاك ونسمع: شغلك ماشي إزاي، وإيه اللي تاعبك." },
  { n: "02", title: "نقترح الحل", body: "نقولك هنعمل إيه بالظبط وهياخد وقت قد إيه، من غير لف." },
  { n: "03", title: "ننفذ ونفضل معاك", body: "نسلّمك الشغل، ولو احتجت حاجة بعدها هتلاقينا." },
] as const;

/**
 * How we work: a real sequence, so it is numbered. Chrome discs on a glowing ice-blue line
 * (horizontal on desktop, vertical on phones).
 */
export function ProcessSection() {
  return (
    <section aria-labelledby="process-title" className="section">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading
          id="process-title"
          label="طريقة الشغل"
          title="إزاي بنشتغل معاك؟"
          description="تلات خطوات، ومن غير مفاجآت."
        />

        <ol id="process-steps" className="relative mt-12 grid gap-12 md:grid-cols-3 md:gap-8">
          <span aria-hidden className="process-line" />
          {processSteps.map((s, i) => (
            <Reveal as="li" key={s.n} delay={i * 0.12} className="relative list-none ps-20 md:ps-0">
              {/* dir stays on the number only: on the disc itself it would flip `start` to the left in RTL */}
              <span className="chrome-disc font-latin absolute start-0 top-0 h-14 w-14 text-sm md:static">
                <span dir="ltr">{s.n}</span>
              </span>
              <h3 className="text-2xl font-extrabold text-text md:mt-7">{s.title}</h3>
              <p className="mt-2 leading-[1.9] text-text-muted md:max-w-xs">{s.body}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
