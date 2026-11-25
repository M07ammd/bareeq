/**
 * Hero copy (Arabic first). Edit freely: the 3D scene reads none of this.
 */
export const heroCopy = {
  label: "استوديو بريق للتقنية والإبداع",
  /** desktop shows two lines; phones break the second line once more */
  headline: ["نحوّل الأفكار", "إلى تجارب", "استثنائية."],
  description:
    "نجمع بين الذكاء الاصطناعي، والأتمتة، والتصميم الإبداعي لبناء حلول رقمية تصنع فرقًا حقيقيًا.",
  primary: { label: "اكتشف عالم بريق", href: "#services" },
  secondary: { label: "خلّينا نبدأ مشروعك", href: "/contact" },
  hold: {
    idle: "اضغط مطوّلًا، وشوف الفكرة وهي بتتشكّل",
    done: "دي فكرتك… بقت حقيقية",
    a11y: "اضغط مع الاستمرار لتحويل الفكرة السائلة إلى نجمة بريق",
  },
} as const;
