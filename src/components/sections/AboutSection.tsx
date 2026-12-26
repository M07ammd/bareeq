import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/animations/Reveal";
import { ChromeSparkle } from "@/components/ui/ChromeSparkle";

export const pillars = [
  { word: "AUTOMATE", title: "أتمتة", body: "نشيل عنك الشغل اللي بيتكرر كل يوم." },
  { word: "INNOVATE", title: "ابتكار", body: "نعمل أدوات يحس زبونك بفرقها من أول زيارة." },
  { word: "CREATE", title: "إبداع", body: "نعمل فيديو وموشن يوقّف الناس عند براندك." },
] as const;

/** Who we are: the statement in chrome, then the three pillars as three Y2K windows. */
export function AboutSection({ asPage = false }: { asPage?: boolean }) {
  // on /about the section title is the page's h1, so the pillars step down to h2, not h3
  const PillarTitle = asPage ? "h2" : "h3";
  return (
    <section aria-labelledby="about-title" className={`${asPage ? "page-hero relative" : "section"} overflow-hidden`}>
      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <ChromeSparkle idSuffix="about-a" className="float-slow pointer-events-none absolute -top-6 end-6 hidden w-14 md:block" />
        <SectionHeading
          as={asPage ? "h1" : "h2"}
          id="about-title"
          label="مين إحنا"
          title="إحنا فريق صغير، وده بيفرق."
          description="بنعمل الأدوات اللي كنا هنحتاجها لو عندنا كافيه: كاشير سريع، ومنيو حلو، ونداء للطلبات، وكارت ولاء. وبنعمل كمان فيديو وموشن للبراندات، وأتمتة للشغل المتكرر. ولما تكلّمنا، هتكلّم اللي عمل الشغل بنفسه."
        />

        <ul id="about-pillars" className="mt-12 grid gap-4 sm:gap-5 md:grid-cols-3">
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
                <div className="@container p-5 sm:p-6 lg:p-7">
                  <p className="font-latin chrome-text text-[min(1.9rem,10cqi)] tracking-[0.12em]" dir="ltr" style={{ textAlign: "start" }}>
                    {p.word}
                  </p>
                  <PillarTitle className="mt-3 text-xl lg:mt-5 lg:text-2xl font-extrabold text-text">{p.title}</PillarTitle>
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
