/**
 * The Creative Lab films on the home page: BAREEQ's own concept pieces (not client work, and labelled so).
 *
 * Files live in /public/showcase: `<id>.mp4` (720p), `<id>-sm.mp4` (480p, phones) and `<id>.webp` (cover).
 * The first film is downloaded when the visitor comes near the section, the others when they are pressed.
 */
export type ShowcaseItem = {
  id: string;
  title: string;
  kind: string;
  description: string;
  serviceSlug: string;
  /** the brand the concept was made around; shown in the "not affiliated" line */
  brand: string;
  coverAlt: string;
  /** required by the music's Creative Commons licence: keep it next to the film */
  music?: { text: string; href: string; licence: string; licenceHref: string };
};

export const showcaseItems: ShowcaseItem[] = [
  {
    id: "wear-time",
    title: "البس وقتك",
    kind: "موشن 3D",
    description: "قبل ما تبقى ساعة، كانت قطع. ترس ورا ترس ومسمار ورا مسمار، لحد ما تكمل وتلمع.",
    serviceSlug: "ai-motion-graphics",
    brand: "TAG Heuer",
    coverAlt: "ساعة TAG Heuer Carrera بمينا أزرق وسوار معدن",
    music: {
      text: "Petrichor, Scott Buckley",
      href: "https://www.scottbuckley.com.au",
      licence: "CC BY 4.0",
      licenceHref: "https://creativecommons.org/licenses/by/4.0/",
    },
  },
  {
    id: "night",
    title: "الليل لسه بادئ",
    kind: "إعلان فيديو",
    description: "خط نور واحد بيرسم العلبة، وتتفتح، وتتصبّ على التلج، لحد ما المدينة كلها تنوّر.",
    serviceSlug: "ai-video-ads",
    brand: "PepsiCo",
    coverAlt: "علبة بيبسي زرقا بإضاءة نيون ونقط مية",
  },
  {
    id: "sea",
    title: "البحر ما بيستأذنش",
    kind: "إعلان فيديو",
    description: "ضباب بيجمّد الإزازة، وكل حتة بتركب في مكانها، وبعدها رشّة واحدة وأثرها يفضل.",
    serviceSlug: "ai-video-ads",
    brand: "Dior",
    coverAlt: "إزازة عطر Sauvage متغطية بالتلج وسط ضباب",
  },
  {
    id: "three-lines",
    title: "٣ خطوط",
    kind: "موشن وإعلان",
    description: "من ماكرو القماش، للوجو وهو بيتبني خط ورا خط، لحد أرض الملعب.",
    serviceSlug: "ai-motion-graphics",
    brand: "adidas",
    coverAlt: "لاعب بتيشيرت أبيض بيجري ناحية الكاميرا",
    music: {
      text: "Negative (Phonk House), Alexi Action & Dedpled (edited)",
      href: "https://commons.wikimedia.org/w/index.php?curid=153384747",
      licence: "CC BY 3.0",
      licenceHref: "https://creativecommons.org/licenses/by/3.0/",
    },
  },
];
