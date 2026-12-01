import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/animations/Reveal";
import { ChromeSparkle } from "@/components/ui/ChromeSparkle";

export const pillars = [
  { word: "AUTOMATE", title: "أتمتة", body: "نبسّط التشغيل ونقلل الشغل المتكرر." },
  { word: "INNOVATE", title: "ابتكار", body: "نبني تجارب رقمية أذكى لعملائك." },
  { word: "CREATE", title: "إبداع", body: "نصنع محتوى بصري إبداعي بالذكاء الاصطناعي." },
] as const;

/** Who we are: the statement in chrome, then the three pillars as three Y2K windows. */
export function AboutSection({ asPage = false }: { asPage?: boolean }) {
  // on /about the section title is the page's h1, so the pillars step down to h2, not h3
  const PillarTitle = asPage ? "h2" : "h3";
  return (
    <section aria-labelledby="about-title" className={`section overflow-hidden ${asPage ? "!pt-40" : ""}`}>
      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <ChromeSparkle idSuffix="about-a" className="float-slow pointer-events-none absolute -top-6 end-6 hidden w-14 md:block" />
        <SectionHeading
          as={asPage ? "h1" : "h2"}
          id="about-title"
          label="About BAREEQ"
          title="بنصمّم مستقبل أذكى للبيزنس."
          description="BAREEQ وكالة تجمع بين الذكاء الاصطناعي، الأتمتة الذكية، تطوير تجربة العملاء، والإبداع البصري لمساعدة البيزنس على التطور والنمو."
        />

        <ul className="mt-14 grid gap-5 md:grid-cols-3">
          {pillars.map((p, i) => (
            <Reveal as="li" key={p.word} delay={i * 0.1} className="list-none">
              <article className="win lift h-full">
                <div className="win-bar" aria-hidden>
                  <span className="label">{`0${i + 1}.SYS`}</span>
                  <span className="win-dots">
                    <i />
                    <i />
                    <i />
                  </span>
                </div>
                <div className="p-7">
                  <p className="font-latin chrome-text text-[1.7rem] tracking-[0.12em] md:text-[1.9rem]" dir="ltr" style={{ textAlign: "start" }}>
                    {p.word}
                  </p>
                  <PillarTitle className="mt-5 text-2xl font-extrabold text-text">{p.title}</PillarTitle>
                  <p className="mt-2 leading-[1.9] text-text-muted">{p.body}</p>
                </div>
              </article>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
