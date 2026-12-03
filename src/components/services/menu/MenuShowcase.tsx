"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { CreditCard, LayoutGrid, ListChecks, MousePointerClick, ReceiptText, ShoppingBag, type LucideIcon } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { menuItems } from "@/data/menu";
import { BrowseScreen, CartScreen, PaymentScreen, PhoneFrame, ProductScreen } from "./MenuPhone";

type Step = { title: string; body: string; icon: LucideIcon };

const steps: Step[] = [
  { title: "يتصفح الأقسام", body: "برجر، بيتزا، حلو، مشروبات: كل قسم بلمسة.", icon: LayoutGrid },
  { title: "يشوف الأصناف", body: "صورة ووصف وسعر لكل أكلة قبل ما يختار.", icon: MousePointerClick },
  { title: "يختار المقاس والإضافات", body: "سينجل ولا دبل، شيدر زيادة، بطاطس جانبية.", icon: ListChecks },
  { title: "يضيف للسلة", body: "الصنف يتضاف والسلة تتحدث قدامه على طول.", icon: ShoppingBag },
  { title: "يراجع طلبه", body: "الأصناف والكميات والملاحظات والإجمالي في شاشة واحدة.", icon: ReceiptText },
  { title: "يختار طريقة الدفع", body: "عند الكاشير أو إلكتروني، حسب اللي متاح في مطعمك.", icon: CreditCard },
];

/** where the demo "finger" taps on each step, as % of the screen */
const taps: Record<number, [number, number]> = {
  0: [62, 33],
  1: [14, 43],
  2: [72, 66],
  3: [58, 93],
  4: [50, 94],
  5: [50, 41],
};

const STEP_MS = 3600;

function Screen({ step, sub }: { step: number; sub: number }) {
  switch (step) {
    case 0:
      return <BrowseScreen category={["burgers", "pizza", "sweets"][sub % 3]} cartCount={0} cartTotal={0} />;
    case 1:
      return <BrowseScreen category="burgers" highlight={menuItems[0].id} cartCount={0} cartTotal={0} />;
    case 2:
      return <ProductScreen size={sub % 2 ? "double" : "single"} extras={sub % 2 ? ["cheese"] : []} added={false} />;
    case 3:
      return <ProductScreen size="double" extras={["cheese"]} added />;
    case 4:
      return <CartScreen />;
    default:
      return <PaymentScreen method={sub % 2 ? "online" : "counter"} />;
  }
}

/** B. The diner's journey, step by step, on the phone. Auto-plays while on screen; the steps are buttons. */
export function MenuShowcase() {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-20% 0px" });
  const [step, setStep] = useState(0);
  const [sub, setSub] = useState(0);
  const [paused, setPaused] = useState(false);
  const playing = inView && !paused && !reduced;

  // advance the journey
  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => {
      setStep((s) => (s + 1) % steps.length);
      setSub(0);
    }, STEP_MS);
    return () => clearTimeout(t);
  }, [playing, step]);

  // small changes inside a step (category switch, option toggle)
  useEffect(() => {
    if (reduced || !inView) return;
    const t = setInterval(() => setSub((v) => v + 1), 1200);
    return () => clearInterval(t);
  }, [reduced, inView, step]);

  const choose = (i: number) => {
    setStep(i);
    setSub(0);
    setPaused(true);
  };

  const [tx, ty] = taps[step];

  return (
    <section id="experience" aria-labelledby="experience-title" className="section scroll-mt-4">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading
          id="experience-title"
          label="The experience"
          title="شوف التجربة من موبايل عميلك"
          description="رحلة العميل من أول ما يفتح المنيو لحد ما يختار طريقة الدفع. ده عرض توضيحي للتجربة، مفيش طلب حقيقي بيتبعت."
        />

        <div ref={ref} className="mt-14 grid items-center gap-12 lg:grid-cols-[1fr_0.9fr]">
          <ol className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-1" aria-label="خطوات تجربة العميل">
            {steps.map((s, i) => {
              const on = i === step;
              const Icon = s.icon;
              return (
                <li key={s.title} className="list-none">
                  <button
                    type="button"
                    onClick={() => choose(i)}
                    aria-current={on ? "step" : undefined}
                    className={`win relative flex w-full items-start gap-4 overflow-hidden !rounded-2xl p-4 text-start transition-[background,box-shadow] duration-300 ${
                      on ? "!bg-electric/15 shadow-[0_0_0_1px_rgb(102_199_255/0.5),0_20px_50px_-25px_rgb(22_119_255/0.8)]" : "opacity-80 hover:opacity-100"
                    }`}
                  >
                    <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${on ? "chrome-disc" : "bg-white/[0.06] text-text-muted"}`}>
                      <Icon className="h-[1.1rem] w-[1.1rem]" />
                    </span>
                    <span className="min-w-0">
                      <span className="flex items-center gap-2">
                        <span aria-hidden className="label !text-ice">{String(i + 1).padStart(2, "0")}</span>
                        <span className="font-display text-[1.05rem] font-bold text-text">{s.title}</span>
                      </span>
                      <span className="mt-1 block text-[0.95rem] leading-[1.8] text-text-muted">{s.body}</span>
                    </span>
                    {on && playing && (
                      <motion.span
                        aria-hidden
                        key={`bar-${step}`}
                        className="absolute inset-x-0 bottom-0 h-[2px] origin-right bg-gradient-to-l from-ice to-electric"
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: STEP_MS / 1000, ease: "linear" }}
                      />
                    )}
                  </button>
                </li>
              );
            })}
          </ol>

          <div aria-hidden className="relative order-first mx-auto w-full max-w-[20rem]">
            <PhoneFrame className="mx-auto w-[16rem] sm:w-[17.5rem]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={step}
                  className="absolute inset-0"
                  initial={{ opacity: 0, x: -30, filter: "blur(6px)" }}
                  animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, x: 30, filter: "blur(6px)" }}
                  transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                >
                  <Screen step={step} sub={sub} />
                </motion.div>
              </AnimatePresence>
              <motion.span
                className="menu-tap z-30"
                animate={{ left: `${tx}%`, top: `${ty}%` }}
                transition={{ type: "spring", stiffness: 120, damping: 20 }}
              />
            </PhoneFrame>
            <p className="label mt-6 text-center !text-ice">
              STEP {String(step + 1).padStart(2, "0")} / {String(steps.length).padStart(2, "0")}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
