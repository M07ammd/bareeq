"use client";

import { useState } from "react";
import { BellRing, Coffee, Play, QrCode, Stamp } from "lucide-react";
import { Reveal } from "@/components/animations/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { Service, ServiceApp } from "@/data/services";

const MOCK_STAMPS = 10;
const MOCK_FILLED = 7;

/** What the customer sees on their phone, in the site's glass-and-chrome look. */
function PhoneMock({ kind }: { kind: ServiceApp["kind"] }) {
  return (
    <div aria-hidden className="float-slow relative mx-auto w-64 sm:w-72">
      <span className="absolute -inset-10 rounded-full bg-electric/25 blur-3xl" />
      <div className="win relative !rounded-[2.4rem] p-2.5">
        <div className="overflow-hidden rounded-[1.9rem] border border-white/10 bg-[rgb(7_9_15)]">
          <div className="flex items-center justify-center gap-2 border-b border-white/10 px-4 pb-4 pt-6">
            <span className="icon-disc h-7 w-7">
              <Coffee className="h-3.5 w-3.5" />
            </span>
            <span className="text-sm font-bold text-text">كافيه نور</span>
          </div>
          {kind === "nedaa" ? <OrderScreen /> : <StampCard />}
        </div>
      </div>
    </div>
  );
}

function OrderScreen() {
  return (
    <div className="flex flex-col items-center gap-3 px-5 py-6">
      <span className="text-xs text-text-muted">رقم طلبك</span>
      <span className="chrome-text font-latin text-7xl font-extrabold leading-none tabular-nums">42</span>
      <span className="chip !text-xs">بيتحضّر · ٤ دقايق تقريباً</span>
      <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
        <div className="h-full w-2/3 rounded-full bg-gradient-to-l from-ice to-electric" />
      </div>
      <div className="mt-1 flex w-full items-center justify-center gap-2 rounded-2xl bg-electric py-3 text-base font-bold text-white shadow-[0_10px_30px_rgb(22_119_255/0.45)]">
        <BellRing className="h-4 w-4" />
        طلبك جاهز!
      </div>
    </div>
  );
}

function StampCard() {
  return (
    <div className="px-4 py-5">
      <div className="rounded-2xl border border-white/15 bg-gradient-to-br from-electric/40 to-white/5">
        <div className="grid grid-cols-5 gap-2 px-4 py-4">
          {Array.from({ length: MOCK_STAMPS }, (_, i) => (
            <span
              key={i}
              className={
                i < MOCK_FILLED
                  ? "grid aspect-square place-items-center rounded-full bg-white text-[rgb(7_9_15)]"
                  : "grid aspect-square place-items-center rounded-full border border-dashed border-white/40"
              }
            >
              {i < MOCK_FILLED && <Coffee className="h-3.5 w-3.5" />}
            </span>
          ))}
        </div>
        <div className="flex items-center justify-between border-t border-white/10 px-4 py-3 text-xs text-text">
          <span className="font-semibold">٧ من ١٠ أختام</span>
          <QrCode className="h-8 w-8 rounded bg-white p-1 text-[rgb(7_9_15)]" />
        </div>
      </div>
      <div className="mt-4 flex items-center justify-center gap-2 rounded-2xl bg-electric py-3 text-sm font-bold text-white shadow-[0_10px_30px_rgb(22_119_255/0.45)]">
        <Stamp className="h-4 w-4" />
        قهوتك الجاية علينا
      </div>
    </div>
  );
}

/** Loads YouTube only when the visitor asks for it. */
function DemoVideo({ id, title }: { id: string; title: string }) {
  const [playing, setPlaying] = useState(false);
  return (
    <div className="win overflow-hidden">
      <div className="win-bar" aria-hidden>
        <span className="label">DEMO.MP4</span>
        <span className="win-dots">
          <i />
          <i />
          <i />
        </span>
      </div>
      <div className="relative aspect-video bg-black">
        {playing ? (
          <iframe
            className="absolute inset-0 h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
            title={title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : (
          <button type="button" onClick={() => setPlaying(true)} className="group absolute inset-0" aria-label={`شغّل الفيديو: ${title}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" className="h-full w-full object-cover opacity-70" loading="lazy" />
            <span className="icon-disc absolute left-1/2 top-1/2 h-20 w-20 -translate-x-1/2 -translate-y-1/2 transition-transform group-hover:scale-110">
              <Play className="h-8 w-8 translate-x-0.5" />
            </span>
          </button>
        )}
      </div>
    </div>
  );
}

/** The product itself: the customer's phone, and the demo when there is one. Only for services with a live app. */
export function ServiceProduct({ service }: { service: Service }) {
  const app = service.app;
  if (!app) return null;
  const hasVideo = Boolean(app.demoYoutubeId);

  return (
    <section id="demo" aria-labelledby="product-title" className="section scroll-mt-4 overflow-x-clip">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading id="product-title" label="المنتج" title={app.demoTitle} description={app.demoSub} />
        <div className={`mt-12 grid items-center gap-12 ${hasVideo ? "md:grid-cols-[0.8fr_1.2fr]" : ""}`}>
          <Reveal>
            <PhoneMock kind={app.kind} />
          </Reveal>
          {app.demoYoutubeId && (
            <Reveal delay={0.1}>
              <DemoVideo id={app.demoYoutubeId} title={app.demoTitle} />
            </Reveal>
          )}
        </div>
      </div>
    </section>
  );
}
