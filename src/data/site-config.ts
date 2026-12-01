/**
 * Central, editable site configuration.
 * Every value that needs real business information is `null` until you fill it in.
 * Nothing here is invented: empty values are shown to visitors as "coming soon" placeholders.
 */
function appUrl(value: string | undefined, production: string, local: string): string {
  const url = value?.trim().replace(/\/+$/, "");
  if (url) return url;
  return process.env.NODE_ENV === "development" ? local : production;
}

export const siteConfig = {
  name: "BAREEQ",
  nameAr: "بريق",
  tagline: "AI-Powered Growth Agency",
  description:
    "بنساعد البيزنس يشتغل بذكاء، يطوّر تجربة عملائه، ويخلق حضور أقوى باستخدام الذكاء الاصطناعي والأتمتة والإبداع.",

  /** Production domain, e.g. "https://bareeq.example". Enables canonical URLs + sitemap. */
  siteUrl: null as string | null,

  contact: {
    email: null as string | null,
    phone: "01093637469" as string | null,
    whatsapp: "+201093637469" as string | null,
    /**
     * REQUIRED to make the contact form deliver messages.
     * Any endpoint that accepts a JSON POST works (Formspree, Resend route, your own API...).
     * Payload: { name, email, business, service, message }
     * While null, the form validates but clearly tells the visitor nothing was sent.
     */
    formEndpoint: null as string | null,
  },

  social: {
    instagram: null as string | null,
    facebook: null as string | null,
    tiktok: null as string | null,
    linkedin: null as string | null,
    x: null as string | null,
    youtube: null as string | null,
  },

  /**
   * Set to a real checkout/payment URL only when a payment provider exists.
   * While null, subscription buttons route to the contact form (never to a fake checkout).
   */
  paymentProvider: null as string | null,

  /**
   * The live BAREEQ apps (D:\bareeq-saas). Set the env vars to the deployed URLs;
   * in development they fall back to the apps' local ports, in production a missing one hides its buttons.
   */
  apps: {
    nedaa: appUrl(process.env.NEXT_PUBLIC_NEDAA_URL, "https://bareeq-nedaa.vercel.app", "http://localhost:3000"),
    loyalty: appUrl(process.env.NEXT_PUBLIC_LOYALTY_URL, "https://bareeq-loyalty.vercel.app", "http://localhost:3001"),
  } as Record<string, string | null>,
};

export type SiteConfig = typeof siteConfig;
