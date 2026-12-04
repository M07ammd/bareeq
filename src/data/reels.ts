/**
 * Short vertical reels (9:16) shown on the service pages. Files live in /public/videos/services.
 * The video only loads when the visitor presses play (see ServiceReel).
 */
export type Reel = {
  src: string;
  poster: string;
  title: string;
  body: string;
};

export const reels: Record<string, Reel> = {
  "ai-automation": {
    src: "/videos/services/ai-automation.mp4",
    poster: "/videos/services/ai-automation-poster.webp",
    title: "بترد على نفس السؤال ميت مرة في اليوم؟",
    body: "شوف Flow وهو بيرد على عملائك في ثانية، حتى وانت نايم، والحالات المهمة بس هي اللي توصل لفريقك.",
  },
  nedaa: {
    src: "/videos/services/nedaa.mp4",
    poster: "/videos/services/nedaa-poster.webp",
    title: "لسه واقف قدّام الكاشير مستني؟",
    body: "مع نداء، رقم طلبك يبقى له لازمة: الزبون يتابع طلبه من موبايله ويتبلّغ أول ما يجهز.",
  },
  loyalty: {
    src: "/videos/services/loyalty.mp4",
    poster: "/videos/services/loyalty-poster.webp",
    title: "كارت الأختام الورق بتاعك… راح فين؟",
    body: "مع Loyalty الكارت في موبايل زبونك: كل زيارة ختم، والمكافأة تتفتح لوحدها.",
  },
  "ai-video-ads": {
    src: "/videos/services/ai-video-ads.mp4",
    poster: "/videos/services/ai-video-ads-poster.webp",
    title: "الإعلان ده… محدش صوّره.",
    body: "لا كاميرا، ولا لوكيشن، ولا يوم تصوير. مع Film إعلان سينمائي لمنتجك بالذكاء الاصطناعي.",
  },
};
