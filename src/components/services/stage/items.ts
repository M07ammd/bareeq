import type { ModelId } from "./models";

type Item = {
  id: ModelId;
  slug: string;
  name: string;
  /** the short name on its button */
  short: string;
  /** how wide its English name is in Michroma, in em: the big word is fitted to the stage with it */
  em: number;
  /** where the second button leads, when the page has something to watch or to try */
  more?: { href: string; label: string };
};

/** The services in the order they stand on the arc. */
export const items: Item[] = [
  { id: "nedaa", slug: "nedaa", name: "نداء الزبون", short: "النداء", em: 4.08, more: { href: "#demo", label: "شوف الفيديو" } },
  { id: "loyalty", slug: "loyalty", name: "كارت الأختام الرقمي", short: "الولاء", em: 4.56, more: { href: "#reel", label: "شوف الفيديو" } },
  { id: "menu", slug: "menu", name: "المنيو الرقمي", short: "المنيو", em: 3.58, more: { href: "#try", label: "جرّبه بنفسك" } },
  { id: "cashier", slug: "cashier", name: "سيستم الكاشير", short: "الكاشير", em: 4.59 },
  { id: "film", slug: "ai-video-ads", name: "إعلانات الفيديو", short: "الفيديو", em: 2.44, more: { href: "#work", label: "شوف شغلنا" } },
  { id: "motion", slug: "ai-motion-graphics", name: "موشن جرافيك", short: "الموشن", em: 4.4, more: { href: "#work", label: "شوف شغلنا" } },
  { id: "store", slug: "shopify-store", name: "متاجر Shopify", short: "المتجر", em: 3.53 },
  { id: "flow", slug: "ai-automation", name: "الأتمتة والشات بوت", short: "الأتمتة", em: 2.86, more: { href: "#reel", label: "شوف الفيديو" } },
];
const HALF = items.length / 2;
export const round = (i: number) => ((i % items.length) + items.length) % items.length;
/** How many names lie between this one and the chosen one, the short way round: -4 to 3, and more is further left. */
export const away = (i: number, turn: number) => round(i - turn + HALF) - HALF;

/** Every service page opens with the stage (ServiceOpening), and the ribbon of light runs through it. */
export const opensOnStage = (slug: string) => items.some((item) => item.slug === slug);

/** A word with a letter that hangs under the line, like the y of Loyalty: its colour must reach further down. */
export const hangs = (word = "") => /[gjpqy]/.test(word) || undefined;
