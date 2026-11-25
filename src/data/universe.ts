/**
 * Content for the BAREEQ universe, in both languages. Copy only: the 3D scene reads `id`, `icon` and
 * `light` from each room and nothing else.
 *
 * Each room is one section of the home page (built in Phase 4). Its `anchor` is that section's id.
 */
import type { HeroIconKey } from "@/components/three/hero/iconPaths";

export type Locale = "en" | "ar";

export type RoomId = "intelligence" | "creative" | "smart" | "showcase";

type Localized = Record<Locale, string>;

export type Room = {
  id: RoomId;
  anchor: string;
  name: Localized;
  line: Localized;
  icon: HeroIconKey;
  /** the room's light (DESIGN.md §1): tints the star, the beams and the portal */
  light: string;
};

export const rooms: Room[] = [
  {
    id: "intelligence",
    anchor: "intelligence",
    name: { en: "Intelligence", ar: "الذكاء" },
    line: {
      en: "AI and automation that turn repetitive work into workflows that run themselves.",
      ar: "ذكاء اصطناعي وأتمتة بتحوّل الشغل المتكرر لسير عمل بيشتغل لوحده.",
    },
    icon: "flow",
    light: "#4de3ff",
  },
  {
    id: "creative",
    anchor: "creative-lab",
    name: { en: "Creative Lab", ar: "معمل الإبداع" },
    line: {
      en: "AI video, motion and 3D, directed like film.",
      ar: "فيديو بالذكاء الاصطناعي، موشن، وتصميم ثلاثي الأبعاد، بإخراج سينمائي.",
    },
    icon: "film",
    light: "#f18ddb",
  },
  {
    id: "smart",
    anchor: "smart-experiences",
    name: { en: "Smart Experiences", ar: "التجارب الذكية" },
    line: {
      en: "Digital products for restaurants and cafés: queues, loyalty and offers.",
      ar: "منتجات رقمية للمطاعم والكافيهات: الانتظار، الولاء، والعروض.",
    },
    icon: "cloche",
    light: "#a66aff",
  },
  {
    id: "showcase",
    anchor: "showcase",
    name: { en: "Showcase", ar: "أعمالنا" },
    line: {
      en: "Selected work and experiments, each told as its own story.",
      ar: "أعمال مختارة وتجارب، كل واحدة بتتحكي كقصة لوحدها.",
    },
    icon: "star",
    light: "#dce0e9",
  },
];

export const hero = {
  headline: { en: ["We make", "ideas", "feel real."], ar: ["بنخلّي الأفكار", "تتحس حقيقية."] },
  support: {
    en: "Where artificial intelligence meets creative imagination and intelligent digital experiences.",
    ar: "المكان اللي الذكاء الاصطناعي فيه بيقابل الخيال الإبداعي والتجارب الرقمية الذكية.",
  },
  primary: { en: "Explore our universe", ar: "استكشف عالمنا" },
  secondary: { en: "Let's create together", ar: "يلا نبتكر سوا" },
  roomsLabel: { en: "Rooms in the BAREEQ universe", ar: "غرف عالم BAREEQ" },
  enter: { en: "Enter", ar: "ادخل" },
  hint: { en: "Point at the star, pick a room.", ar: "شاور على النجمة واختار غرفة." },
} as const;
