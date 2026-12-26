import Link from "next/link";
import type { CSSProperties } from "react";
import { Button } from "@/components/ui/Button";
import type { Service } from "@/data/services";
import { siteConfig } from "@/data/site-config";
import { ArcLine, Star } from "./Arc";
import { SoloStage } from "./SoloStage";
import { away, hangs, items } from "./items";

/** Letters that a title takes at its full size. A longer one is made smaller, so that it stays on one line. */
const LONG = 15;

/**
 * A service page's opening: its name as wide as the screen, the service itself in front of it, one line and the price it
 * starts from. The arc of names under it leads to the other services.
 */
export function ServiceOpening({ service }: { service: Service }) {
  const now = items.findIndex(({ slug }) => slug === service.slug);
  const { id, name, em, more = { href: "/contact", label: "كلّمنا" } } = items[now];
  const appUrl = siteConfig.apps[service.slug];
  const [price, period] = service.plans[0]?.price.monthly?.split(" / ") ?? [];

  return (
    <section aria-labelledby="service-title" className="svc solo">
      <div className="svc-stage">
        <span aria-hidden data-on data-low={hangs(service.nameEn)} className="svc-word" style={{ "--em": em } as CSSProperties}>
          {service.nameEn}
        </span>
        <SoloStage id={id} />
      </div>

      <div className="svc-text">
        <h1 id="service-title" className="svc-name" style={{ "--fit": Math.min(1, LONG / name.length) } as CSSProperties}>
          <span className="chrome-text">{name}</span>
          <Star />
        </h1>
        <p>{service.tagline}</p>
        <div className="solo-act">
          <Button href="#plans">شوف الباقات</Button>
          <Button href={more.href} variant="glass">
            {more.label}
          </Button>
          {price && (
            <span className="solo-price">
              من <b>{price}</b>
              {period && ` / ${period}`}
            </span>
          )}
        </div>
        {appUrl && (
          <a href={`${appUrl}/login`} target="_blank" rel="noopener noreferrer" className="solo-login">
            مشترك معانا؟ <b>ادخل لوحة التحكم</b>
          </a>
        )}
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
