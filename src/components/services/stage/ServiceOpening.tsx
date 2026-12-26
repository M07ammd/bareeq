import Link from "next/link";
import type { CSSProperties } from "react";
import { Button } from "@/components/ui/Button";
import type { Service } from "@/data/services";
import { ArcLine, Star } from "./Arc";
import { SoloStage } from "./SoloStage";
import { away, items } from "./items";

/**
 * A service page's opening: its name as wide as the screen, the service itself in front of it, one line and the price it
 * starts from. The arc of names under it leads to the other services.
 */
export function ServiceOpening({ service }: { service: Service }) {
  const now = items.findIndex(({ slug }) => slug === service.slug);
  const { id, name, em } = items[now];
  const [price, period] = service.plans[0]?.price.monthly?.split(" / ") ?? [];

  return (
    <section aria-labelledby="service-title" className="svc solo">
      <div className="svc-stage">
        <span aria-hidden data-on className="svc-word" style={{ "--em": em } as CSSProperties}>
          {service.nameEn}
        </span>
        <SoloStage id={id} />
      </div>

      <div className="svc-text">
        <h1 id="service-title" className="svc-name">
          <span className="chrome-text">{name}</span>
          <Star />
        </h1>
        <p>{service.tagline}</p>
        <div className="solo-act">
          <Button href="#plans">شوف الباقات</Button>
          <Button href="/contact" variant="glass">
            كلّمنا
          </Button>
          {price && (
            <span className="solo-price">
              من <b>{price}</b>
              {period && ` / ${period}`}
            </span>
          )}
        </div>
      </div>

      <nav aria-label="باقي الخدمات" className="svc-names">
        <ArcLine />
        <Star className="svc-hub" />
        {items.map(({ id: key, slug, short }, i) => {
          const k = away(i, now);
          const place = { className: "svc-pick", "data-far": Math.abs(k), style: { "--k": k } as CSSProperties };
          return k ? (
            <Link key={key} href={`/services/${slug}`} {...place}>
              <span>{short}</span>
            </Link>
          ) : (
            <b key={key} aria-current="page" {...place}>
              <span>{short}</span>
            </b>
          );
        })}
      </nav>
    </section>
  );
}
