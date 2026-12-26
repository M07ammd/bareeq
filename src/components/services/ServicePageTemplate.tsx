import type { Service } from "@/data/services";
import { ContactCTA } from "@/components/sections/ContactCTA";
import { ServiceHero } from "./ServiceHero";
import { ServiceOpening } from "./stage/ServiceOpening";
import { opensOnStage } from "./stage/items";
import {
  ServiceBenefits,
  ServiceFAQ,
  ServiceFeatures,
  ServiceSteps,
  ServiceWhatIs,
} from "./ServiceSections";
import { ServicePricing } from "./ServicePricing";
import { ServiceProduct } from "./ServiceProduct";
import { ServiceReel } from "./ServiceReel";
import { siteConfig } from "@/data/site-config";

/** The one shared template behind every /services/[slug] page. All content comes from src/data/services.ts. */
export function ServicePageTemplate({ service }: { service: Service }) {
  const appUrl = service.app ? siteConfig.apps[service.app.kind] : null;
  return (
    <>
      {opensOnStage(service.slug) ? <ServiceOpening service={service} /> : <ServiceHero service={service} />}
      <ServiceWhatIs service={service} />
      <ServiceReel service={service} />
      <ServiceProduct service={service} />
      <ServiceFeatures service={service} />
      <ServiceSteps service={service} />
      <ServiceBenefits service={service} />
      <ServicePricing service={service} />
      <ServiceFAQ service={service} />
      {service.app && appUrl ? (
        <ContactCTA
          href={`${appUrl}/login`}
          external
          eyebrow="لوحة التحكم"
          title={service.app.band.title}
          body={service.app.band.sub}
          label="ادخل لوحة التحكم"
        />
      ) : (
        <ContactCTA href={`/contact?service=${service.slug}`} />
      )}
    </>
  );
}
