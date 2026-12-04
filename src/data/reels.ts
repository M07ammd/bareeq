/**
 * Short vertical reels (9:16) shown on the service pages. Files live in /public/videos/services.
 * The video only loads when the visitor presses play (see ServiceReel).
 * Pressing the hero cover fires PLAY_REEL_EVENT, which jumps to the reel and starts it.
 */
export type Reel = {
  src: string;
  /** 9:16 cover shown on the player */
  poster: string;
  /** 16:9 cover for the page hero; it links down to the reel */
  cover: string;
  title: string;
  body: string;
};

export const reels: Record<string, Reel> = {
  "ai-automation": {
    src: "/videos/services/ai-automation.mp4",
    poster: "/videos/services/ai-automation-poster.webp",
    cover: "/images/services/ai-automation-cover.webp",
    title: "بترد على نفس السؤال ميت مرة في اليوم؟",
    body: "شوف Flow وهو بيرد على عملائك في ثانية، حتى وانت نايم، والحالات المهمة بس هي اللي توصل لفريقك.",
  },
  nedaa: {
    src: "/videos/services/nedaa.mp4",
    poster: "/videos/services/nedaa-poster.webp",
    cover: "/images/services/nedaa-cover.webp",
    title: "لسه واقف قدّام الكاشير مستني؟",
    body: "مع نداء، رقم طلبك يبقى له لازمة: الزبون يتابع طلبه من موبايله ويتبلّغ أول ما يجهز.",
  },
  loyalty: {
    src: "/videos/services/loyalty.mp4",
    poster: "/videos/services/loyalty-poster.webp",
    cover: "/images/services/loyalty-cover.webp",
    title: "كارت الأختام الورق بتاعك… راح فين؟",
    body: "مع Loyalty الكارت في موبايل زبونك: كل زيارة ختم، والمكافأة تتفتح لوحدها.",
  },
  "ai-video-ads": {
    src: "/videos/services/ai-video-ads.mp4",
    poster: "/videos/services/ai-video-ads-poster.webp",
    cover: "/images/services/ai-video-ads-cover.webp",
    title: "الإعلان ده… محدش صوّره.",
    body: "لا كاميرا، ولا لوكيشن، ولا يوم تصوير. مع Film إعلان سينمائي لمنتجك بالذكاء الاصطناعي.",
  },
};

/** fired by the hero cover; ServiceReel listens and starts playing */
export const PLAY_REEL_EVENT = "bareeq:play-reel";
