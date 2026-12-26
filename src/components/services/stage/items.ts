import type { ModelId } from "./models";

type Item = {
  id: ModelId;
  slug: string;
  name: string;
  /** the short name on its button */
  short: string;
  /** how wide its English name is in Michroma, in em: the big word is fitted to the stage with it */
  em: number;
};

/** The services in the order they stand on the arc. */
export const items: Item[] = [
  { id: "nedaa", slug: "nedaa", name: "نداء الزبون", short: "النداء", em: 4.08 },
  { id: "loyalty", slug: "loyalty", name: "كارت الأختام الرقمي", short: "الولاء", em: 4.56 },
  { id: "menu", slug: "menu", name: "المنيو الرقمي", short: "المنيو", em: 3.58 },
  { id: "cashier", slug: "cashier", name: "سيستم الكاشير", short: "الكاشير", em: 4.59 },
  { id: "film", slug: "ai-video-ads", name: "إعلانات الفيديو", short: "الفيديو", em: 2.44 },
  { id: "motion", slug: "ai-motion-graphics", name: "موشن جرافيك", short: "الموشن", em: 4.4 },
  { id: "store", slug: "shopify-store", name: "متاجر Shopify", short: "المتجر", em: 3.53 },
  { id: "flow", slug: "ai-automation", name: "الأتمتة والشات بوت", short: "الأتمتة", em: 2.86 },
];
const HALF = items.length / 2;
export const round = (i: number) => ((i % items.length) + items.length) % items.length;
/** How many names lie between this one and the chosen one, the short way round: -4 to 3, and more is further left. */
export const away = (i: number, turn: number) => round(i - turn + HALF) - HALF;

/** The services whose page opens with the stage (ServiceOpening). The others still have the older opening. */
const staged = ["cashier", "nedaa"];
export const opensOnStage = (slug: string) => staged.includes(slug);
