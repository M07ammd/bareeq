"use client";

import { useState } from "react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { QrCode, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ChromeSparkle } from "@/components/ui/ChromeSparkle";
import { egp, menuItems, type MenuItem } from "@/data/menu";
import { BrowseScreen, PhoneFrame } from "./MenuPhone";

type Line = { item: MenuItem; qty: number };

/** Opening of /services/menu: Arabic headline, and a phone you can actually browse and fill a cart on. */
export function MenuHero() {
  const reduced = useReducedMotion();
  const [category, setCategory] = useState("burgers");
  const [lines, setLines] = useState<Line[]>([{ item: menuItems[0], qty: 1 }]);
  const [bump, setBump] = useState(0);

  const count = lines.reduce((t, l) => t + l.qty, 0);
  const total = lines.reduce((t, l) => t + l.qty * l.item.price, 0);

  const add = (item: MenuItem) => {
    setLines((prev) => {
      const found = prev.find((l) => l.item.id === item.id);
      const next = found ? prev.map((l) => (l.item.id === item.id ? { ...l, qty: l.qty + 1 } : l)) : [...prev, { item, qty: 1 }];
      return next.slice(-3);
    });
    setBump((b) => b + 1);
  };

  // the phone leans toward the pointer (mouse only, never with reduced motion)
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const rotY = useSpring(useTransform(px, [-1, 1], [-9, 9]), { stiffness: 120, damping: 18 });
  const rotX = useSpring(useTransform(py, [-1, 1], [7, -7]), { stiffness: 120, damping: 18 });
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set(((e.clientX - r.left) / r.width) * 2 - 1);
    py.set(((e.clientY - r.top) / r.height) * 2 - 1);
  };
  const onLeave = () => {
    px.set(0);
    py.set(0);
  };

  return (
    <section aria-labelledby="service-title" className="grain relative isolate overflow-hidden pb-16 pt-32 md:pb-24 md:pt-40">
      <div aria-hidden className="hud-frame" />
      <div className="relative z-[2] mx-auto grid max-w-6xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="hero-fade flex flex-wrap items-center gap-3 text-sm text-text-muted">
            <ChromeSparkle idSuffix="mh-label" className="twinkle h-4 w-4" />
            <span className="label !text-ice max-[380px]:!tracking-[0.06em]">Hospitality / Digital experience</span>
          </p>
          <p className="hero-fade mt-5 flex flex-wrap items-center gap-x-3 gap-y-1" style={{ animationDelay: "0.05s" }}>
            <span className="font-latin chrome-text text-xl">Menu</span>
            <span className="h-px w-8 bg-chrome/40" aria-hidden />
            <span className="text-text-muted">المنيو الرقمي والطلب الذكي</span>
          </p>
          <h1 id="service-title" className="mt-4 font-display text-[2.5rem] font-extrabold leading-[1.3] md:text-[4rem]">
            <span className="block overflow-hidden pb-1">
              <span className="hero-rise chrome-text block">منيو براندك..</span>
            </span>
            <span className="block overflow-hidden pb-2">
              <span className="hero-rise ice-text block" style={{ animationDelay: "0.12s" }}>
                وتجربة طلب أسهل.
              </span>
            </span>
          </h1>
          <p className="hero-fade mt-6 max-w-xl text-lg leading-[1.95] text-text-muted" style={{ animationDelay: "0.3s" }}>
            حوّل منيو مطعمك لتجربة رقمية تليق بهويته. خلّي عميلك يتصفح الأكلات، يختار إضافاته، ويطلب من مكانه بكل سهولة.
          </p>
          <div className="hero-fade mt-9 flex flex-wrap gap-3" style={{ animationDelay: "0.42s" }}>
            <Button href="/contact?service=menu" size="lg">
              اطلب منيو لبراندك
            </Button>
            <Button href="#experience" size="lg" variant="glass">
              اكتشف التجربة
            </Button>
          </div>
          <p className="hero-fade mt-6 text-sm text-text-faint" style={{ animationDelay: "0.5s" }}>
            جرّب: غيّر القسم وزوّد أصناف للسلة من الموبايل.
          </p>
        </div>

        {/* the phone, live */}
        <div className="relative mx-auto w-full max-w-[22rem]" onPointerMove={onMove} onPointerLeave={onLeave} style={{ perspective: 1200 }}>
          <motion.div
            initial={{ opacity: 0, y: 60, rotate: -4 }}
            animate={{ opacity: 1, y: 0, rotate: 0 }}
            transition={{ type: "spring", stiffness: 60, damping: 16, delay: 0.2 }}
          >
            <motion.div style={reduced ? undefined : { rotateX: rotX, rotateY: rotY, transformStyle: "preserve-3d" }}>
              <div className="float-slow">
                <PhoneFrame className="mx-auto w-[16.5rem] sm:w-[18rem]">
                  <BrowseScreen
                    interactive
                    category={category}
                    onCategory={setCategory}
                    onAdd={add}
                    cartCount={count}
                    cartTotal={total}
                    bumpKey={bump}
                  />
                </PhoneFrame>
              </div>
            </motion.div>
          </motion.div>

          {/* QR tag */}
          <div aria-hidden className="float-slower win absolute -start-2 top-10 hidden items-center gap-2 !rounded-2xl px-3 py-2 sm:flex lg:-start-14">
            <QrCode className="h-7 w-7 rounded-md bg-platinum p-1 text-void" />
            <span>
              <span className="label block !text-[0.5rem]">Table 12</span>
              <span className="block text-xs font-bold text-text">امسح واطلب</span>
            </span>
          </div>

          {/* cart preview */}
          <div className="win absolute -end-1 bottom-6 hidden w-48 !rounded-2xl sm:-end-8 sm:block lg:-end-24" aria-live="polite">
            <div className="win-bar !px-3 !py-1.5" aria-hidden>
              <span className="label !text-[0.5rem]">Cart.preview</span>
              <ShoppingBag className="h-3 w-3 text-ice" />
            </div>
            <ul className="space-y-1 px-3 py-2 text-[0.7rem]">
              <AnimatePresence initial={false}>
                {lines.map((l) => (
                  <motion.li
                    key={l.item.id}
                    layout
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, height: 0 }}
                    className="flex justify-between gap-2 text-text-muted"
                  >
                    <span className="truncate">{l.item.name}</span>
                    <span className="shrink-0 text-text">×{l.qty.toLocaleString("ar-EG")}</span>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
            <p className="flex justify-between border-t border-white/10 px-3 py-1.5 text-[0.7rem] font-bold text-text">
              <span>الإجمالي</span>
              <span className="text-ice">{egp(total)}</span>
            </p>
          </div>

          <ChromeSparkle idSuffix="mh-a" className="float-slow absolute -end-2 -top-6 w-14 drop-shadow-xl" />
        </div>
      </div>
    </section>
  );
}
