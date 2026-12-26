"use client";

import { useState } from "react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { QrCode, ShoppingBag } from "lucide-react";
import { Reveal } from "@/components/animations/Reveal";
import { Button } from "@/components/ui/Button";
import { ChromeSparkle } from "@/components/ui/ChromeSparkle";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { egp, menuItems, type MenuItem } from "@/data/menu";
import { BrowseScreen, PhoneFrame } from "./MenuPhone";

type Line = { item: MenuItem; qty: number };

/** A phone to browse the menu on and fill a cart, right after the opening of /services/menu. */
export function MenuTry() {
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
    <section id="try" aria-labelledby="try-title" className="section scroll-mt-4 overflow-x-clip">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 sm:px-8 md:grid-cols-[1.1fr_0.9fr]">
        <div>
          <SectionHeading
            id="try-title"
            label="جرّبه بنفسك"
            title="امسك المنيو بإيدك."
            description="غيّر القسم وضيف أصناف للسلة، زي ما زبونك هيعمل وهو قاعد على الترابيزة."
          />
          <Reveal delay={0.3} className="mt-8">
            <Button href="/contact?service=menu" size="lg">
              عايز منيو لبراندك
            </Button>
          </Reveal>
        </div>

        {/* the phone, live */}
        <div className="relative mx-auto w-full max-w-[22rem]" onPointerMove={onMove} onPointerLeave={onLeave} style={{ perspective: 1200 }}>
          <motion.div
            initial={{ opacity: 0, y: 60, rotate: -4 }}
            whileInView={{ opacity: 1, y: 0, rotate: 0 }}
            viewport={{ once: true, amount: 0.2 }}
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
          <div aria-hidden className="float-slower win absolute -start-2 top-10 hidden items-center gap-2 !rounded-2xl px-3 py-2 sm:flex xl:-start-14">
            <QrCode className="h-7 w-7 rounded-md bg-platinum p-1 text-void" />
            <span>
              <span className="label block !text-[0.5rem]">Table 12</span>
              <span className="block text-xs font-bold text-text">امسح واطلب</span>
            </span>
          </div>

          {/* cart preview */}
          <div className="win absolute -end-1 bottom-6 hidden w-48 !rounded-2xl sm:-end-8 sm:block md:max-xl:hidden xl:-end-24" aria-live="polite">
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
