import { Reveal } from "@/components/animations/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { Service } from "@/data/services";
import { work } from "@/data/work";
import { ReelPlayer } from "./ReelPlayer";

/** Films we made with this service: three in a row, a strip to swipe on phones. */
export function ServiceWork({ service }: { service: Service }) {
  const shown = work[service.slug];
  if (!shown) return null;
  const credits = shown.films.flatMap((film) => film.credits ?? []);

  return (
    <section id="work" aria-labelledby="work-title" className="section scroll-mt-4 overflow-x-clip">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading id="work-title" label="من شغلنا" title={shown.title} />
        <Reveal delay={0.1}>
          <ul className="work-films no-scrollbar">
            {shown.films.map(({ id, title, kind, brand }) => (
              <li key={id}>
                <ReelPlayer src={`/work/${id}.mp4`} poster={`/work/${id}.webp`} label={`${kind}: ${title}`} button={`شغّل فيديو ${title}`} />
                <h3>{title}</h3>
                <p>
                  {kind}
                  {brand && (
                    <>
                      ، <bdi>{brand}</bdi>
                    </>
                  )}
                </p>
              </li>
            ))}
          </ul>
        </Reveal>
        {credits.length > 0 && (
          <p className="work-credits">
            في فيديو العربية، بعد تعديلنا:{" "}
            {credits.map(({ what, name, by, href, licence, licenceHref }) => (
              <span key={href}>
                {what}{" "}
                <bdi>
                  <a href={href} target="_blank" rel="noopener noreferrer">
                    {name}
                  </a>{" "}
                  by {by} (
                  <a href={licenceHref} target="_blank" rel="noopener noreferrer">
                    {licence}
                  </a>
                  )
                </bdi>
              </span>
            ))}
          </p>
        )}
      </div>
    </section>
  );
}
