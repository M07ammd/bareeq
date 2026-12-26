/**
 * Films BAREEQ made, shown on the page of the service they belong to.
 * Files live in /public/work: `<id>.mp4` (720 x 1280) and `<id>.webp` (cover).
 */
export type Work = {
  id: string;
  title: string;
  kind: string;
  /** Left out when the film was not made for the brand in it. */
  brand?: string;
  /** Work of others used in the film. Their licences ask for the name, the source and the licence: do not remove. */
  credits?: Credit[];
};
export type Credit = { what: string; name: string; by: string; href: string; licence: string; licenceHref: string };

const BY_3 = { licence: "CC BY 3.0", licenceHref: "https://creativecommons.org/licenses/by/3.0/" };
const BY_4 = { licence: "CC BY 4.0", licenceHref: "https://creativecommons.org/licenses/by/4.0/" };

export const work: Record<string, { title: string; films: Work[] }> = {
  "ai-video-ads": {
    title: "تلات إعلانات، ومفيش كاميرا.",
    films: [
      { id: "twist", title: "كل نكهة ليها انفجار", kind: "إعلان مشروب طاقة", brand: "Twist" },
      { id: "assaf", title: "لكل مزاج عطر", kind: "إعلان عطور", brand: "عسّاف" },
      { id: "rahwa", title: "فوّل من رهوة", kind: "إعلان قهوة", brand: "رهوة" },
    ],
  },
  "ai-motion-graphics": {
    title: "كل براند وليه حركته.",
    films: [
      {
        id: "rb22",
        title: "صوت الموتور لوحده كفاية",
        kind: "موشن 3D من تصميمنا، مش إعلان رسمي",
        credits: [
          { what: "الموسيقى", name: "Krush Me (Phonk Krushfunk)", by: "KRSHMVRK1 & Alexi Action", href: "https://commons.wikimedia.org/w/index.php?curid=153384837", ...BY_3 },
          { what: "مجسم العربية", name: "2026 Redbull RB22", by: "Tyler_Dave", href: "https://sketchfab.com/3d-models/none-0a3d24a58e0549d591a5a48c22eec383", ...BY_4 },
          { what: "صوت الموتور", name: "F1 BR 06 Engine Starts 4", by: "rfhache", href: "https://freesound.org/people/rfhache/sounds/44765", ...BY_3 },
        ],
      },
      { id: "implants", title: "زراعة الفكين، خطوة خطوة", kind: "موشن 3D طبي", brand: "د. محمد الحاج قاسم" },
      { id: "wathba", title: "من وثبة الخيل لوثبة الفنجان", kind: "مونتاج", brand: "وثبة" },
    ],
  },
};
