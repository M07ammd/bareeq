/**
 * Short vertical reels (9:16) shown on the service pages. Files live in /public/videos/services.
 * The video only loads when the visitor presses play (see ReelPlayer).
 */
export type Reel = {
  src: string;
  /** 9:16 cover shown on the player */
  poster: string;
  title: string;
  body: string;
};

export const reels: Record<string, Reel> = {
  "ai-automation": {
    src: "/videos/services/ai-automation.mp4",
    poster: "/videos/services/ai-automation-poster.webp",
    title: "بترد على نفس السؤال ميت مرة في اليوم؟",
    body: "شوف Flow وهو بيرد على زباينك في ثانية، حتى وانت نايم، والمهم بس هو اللي يوصل لفريقك.",
  },
  nedaa: {
    src: "/videos/services/nedaa.mp4",
    poster: "/videos/services/nedaa-poster.webp",
    title: "الكاشير نادى على كريم… قاموا تلاتة!",
    body: "حكاية كافيه بيخسر زباين من الزحمة قدام الكاشير، وإزاي نداء خلّى كل واحد ياخد طلبه وهو قاعد.",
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
    body: "لا كاميرا، ولا لوكيشن، ولا يوم تصوير. مع Film منتجك ياخد إعلان سينمائي.",
  },
};
