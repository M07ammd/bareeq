import type { Service } from "@/data/services";
import { ContactCTA } from "@/components/sections/ContactCTA";
import { ServicePricing } from "../ServicePricing";
import { ServiceFAQ } from "../ServiceSections";
import { MenuHero } from "./MenuHero";
import { MenuShowcase } from "./MenuShowcase";
import { MenuSteps } from "./MenuSteps";
import { MenuBenefits, MenuCustomization, MenuFeatures, MenuOverview, MenuTrail } from "./MenuSections";

/**
 * /services/menu: the digital menu service. Same rhythm as the shared service template
 * (overview, product, features, steps, benefits, plans, FAQ, CTA) with the menu's own hero, live phone
 * demo and customization showcase. Text content lives in src/data/services.ts, demo content in src/data/menu.ts.
 */
export function MenuServicePage({ service }: { service: Service }) {
  return (
    <>
      <MenuHero />
      <MenuOverview service={service} />
      <MenuTrail />
      <MenuShowcase />
      <MenuFeatures service={service} />
      <MenuSteps service={service} />
      <MenuBenefits service={service} />
      <MenuTrail />
      <MenuCustomization />
      <ServicePricing service={service} />
      <ServiceFAQ service={service} />
      <ContactCTA
        href={`/contact?service=${service.slug}`}
        title="جاهز تقدّم لعملائك تجربة مختلفة؟"
        body="خلّي منيو مطعمك جزء من هويته، وابدأ تجربة رقمية أذكى مع BAREEQ."
        label="ابدأ مشروعك"
      />
    </>
  );
}
