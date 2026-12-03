"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { Banknote, Check, ChevronRight, CreditCard, Minus, Plus, ShoppingBag, UtensilsCrossed } from "lucide-react";
import {
  demoRestaurant,
  egp,
  extraOptions,
  menuCategories,
  menuItems,
  sizeOptions,
  type MenuItem,
  type MenuTheme,
} from "@/data/menu";

/* ---------------------------------------------------------------------------------------------------------
   The demo phone for /services/menu. A chrome device frame, and the screens a diner moves through:
   browse → product (size and extras) → cart → payment. Everything is a visual demonstration: no order is
   ever sent and no payment is taken.
   --------------------------------------------------------------------------------------------------------- */

const spring = { type: "spring", stiffness: 260, damping: 26 } as const;

/** The chrome device. Children fill the screen. */
export function PhoneFrame({
  children,
  className = "",
  glow = true,
}: {
  children: React.ReactNode;
  className?: string;
  glow?: boolean;
}) {
  return (
    <div className={`relative ${className}`}>
      {glow && <span aria-hidden className="pointer-events-none absolute -inset-12 rounded-full bg-electric/25 blur-3xl" />}
      <div className="menu-phone-body relative rounded-[2.7rem] p-[7px]">
        <div className="menu-phone-screen relative aspect-[9/19] overflow-hidden rounded-[2.3rem] bg-void">
          {/* the island */}
          <span aria-hidden className="absolute left-1/2 top-2.5 z-30 h-[1.15rem] w-[34%] -translate-x-1/2 rounded-full bg-black" />
          {children}
          <span aria-hidden className="menu-glare z-40" />
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- browse ---------------------------------- */

type BrowseProps = {
  category: string;
  onCategory?: (id: string) => void;
  onAdd?: (item: MenuItem) => void;
  cartCount: number;
  cartTotal: number;
  /** item to ring (demo) */
  highlight?: string;
  /** bump the cart bar when this changes */
  bumpKey?: number;
  interactive?: boolean;
};

/** The restaurant's menu: cover and logo, category chips, dishes, and the cart bar. */
export function BrowseScreen({
  category,
  onCategory,
  onAdd,
  cartCount,
  cartTotal,
  highlight,
  bumpKey = 0,
  interactive = false,
}: BrowseProps) {
  const items = menuItems.filter((i) => i.category === category);
  const tab = interactive ? undefined : -1;

  return (
    <div className="absolute inset-0 flex flex-col text-start" dir="rtl">
      {/* cover */}
      <div className="relative h-[27%] shrink-0">
        <Image src={demoRestaurant.cover} alt="" fill sizes="300px" className="object-cover opacity-80" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-void via-void/50 to-void/10" />
        <span className="absolute end-3 top-9 rounded-full bg-void/70 px-2.5 py-0.5 text-[0.6rem] text-text backdrop-blur">
          {demoRestaurant.table}
        </span>
        <div className="absolute inset-x-3 bottom-2 flex items-center gap-2.5">
          <span className="chrome-disc h-10 w-10 shrink-0">
            <UtensilsCrossed className="h-4 w-4" strokeWidth={2.2} />
          </span>
          <span className="min-w-0">
            <span className="block truncate font-display text-[0.95rem] font-extrabold leading-tight text-text">{demoRestaurant.name}</span>
            <span className="block truncate text-[0.62rem] text-text-muted">{demoRestaurant.meta}</span>
          </span>
        </div>
      </div>

      {/* categories */}
      <div className="no-scrollbar flex shrink-0 gap-1.5 overflow-x-auto px-3 pb-2 pt-3" role={interactive ? "tablist" : undefined} aria-label={interactive ? "أقسام المنيو" : undefined}>
        {menuCategories.map((c) => {
          const on = c.id === category;
          return (
            <button
              key={c.id}
              type="button"
              role={interactive ? "tab" : undefined}
              aria-selected={interactive ? on : undefined}
              tabIndex={tab}
              onClick={() => onCategory?.(c.id)}
              className={`relative shrink-0 rounded-full px-3 py-1 text-[0.68rem] font-semibold transition-colors ${on ? "text-void" : "text-text-muted hover:text-text"}`}
            >
              {on && (
                <motion.span
                  layoutId={interactive ? "menu-cat-live" : "menu-cat-demo"}
                  className="absolute inset-0 -z-0 rounded-full"
                  style={{ background: "var(--chrome-fill)", boxShadow: "0 0 14px -4px rgb(102 199 255 / 0.9)" }}
                  transition={spring}
                />
              )}
              {!on && <span aria-hidden className="absolute inset-0 rounded-full border border-white/10" />}
              <span className="relative">{c.label}</span>
            </button>
          );
        })}
      </div>

      {/* dishes */}
      <div className="relative min-h-0 flex-1 overflow-hidden px-3">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.ul
            key={category}
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 24 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-2"
          >
            {items.map((item, i) => (
              <motion.li
                key={item.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 + i * 0.06, duration: 0.35 }}
                className={`flex items-center gap-2.5 rounded-2xl border p-1.5 transition-colors ${
                  highlight === item.id ? "border-ice/70 bg-electric/15" : "border-white/[0.07] bg-white/[0.04]"
                }`}
              >
                <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl">
                  <Image src={item.image} alt={interactive ? item.name : ""} fill sizes="56px" className="object-cover" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5">
                    <span className="truncate text-[0.72rem] font-bold text-text">{item.name}</span>
                    {item.tag && <span className="shrink-0 rounded-full bg-ice/15 px-1.5 text-[0.5rem] text-ice">{item.tag}</span>}
                  </span>
                  <span className="block truncate text-[0.58rem] text-text-faint">{item.desc}</span>
                  <span className="mt-0.5 block text-[0.66rem] font-bold text-ice">{egp(item.price)}</span>
                </span>
                <motion.button
                  type="button"
                  tabIndex={tab}
                  aria-label={interactive ? `أضف ${item.name} للسلة` : undefined}
                  onClick={() => onAdd?.(item)}
                  whileTap={{ scale: 0.82 }}
                  className="chrome-disc h-7 w-7 shrink-0"
                >
                  <Plus className="h-3.5 w-3.5" strokeWidth={2.6} />
                </motion.button>
              </motion.li>
            ))}
          </motion.ul>
        </AnimatePresence>
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-void to-transparent" />
      </div>

      {/* cart bar */}
      <div className="shrink-0 px-3 pb-4 pt-1">
        <motion.div
          key={bumpKey}
          initial={bumpKey ? { scale: 0.94 } : false}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 500, damping: 14 }}
          className="flex items-center justify-between rounded-2xl bg-electric px-3.5 py-2.5 text-white shadow-[0_10px_30px_rgb(22_119_255/0.5)]"
        >
          <span className="flex items-center gap-2 text-[0.7rem] font-bold">
            <span className="relative">
              <ShoppingBag className="h-4 w-4" />
              <span className="absolute -end-2 -top-2 grid h-4 min-w-4 place-items-center rounded-full bg-white px-1 text-[0.5rem] font-extrabold text-electric">
                {cartCount.toLocaleString("ar-EG")}
              </span>
            </span>
            <span className="ms-1">عرض السلة</span>
          </span>
          <span className="text-[0.7rem] font-bold">{egp(cartTotal)}</span>
        </motion.div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- product --------------------------------- */

/** One dish: size, extras and quantity. `added` shows the add-to-cart confirmation. */
export function ProductScreen({ size, extras, added }: { size: string; extras: string[]; added: boolean }) {
  const item = menuItems[0];
  const sizePrice = sizeOptions.find((s) => s.id === size)?.price ?? 0;
  const extrasPrice = extraOptions.filter((e) => extras.includes(e.id)).reduce((t, e) => t + e.price, 0);
  const total = item.price + sizePrice + extrasPrice;

  return (
    <div className="absolute inset-0 flex flex-col text-start" dir="rtl">
      <div className="relative h-[34%] shrink-0">
        <Image src={item.image} alt="" fill sizes="300px" className="object-cover" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-void via-transparent to-void/40" />
        <span className="absolute start-3 top-9 grid h-7 w-7 place-items-center rounded-full bg-void/70 text-text backdrop-blur">
          <ChevronRight className="h-4 w-4" />
        </span>
      </div>
      <div className="flex min-h-0 flex-1 flex-col px-3.5 pt-2">
        <p className="font-display text-[0.95rem] font-extrabold text-text">{item.name}</p>
        <p className="text-[0.6rem] text-text-faint">{item.desc}</p>

        <p className="mt-3 text-[0.62rem] font-bold text-text-muted">المقاس</p>
        <div className="mt-1.5 grid grid-cols-2 gap-1.5">
          {sizeOptions.map((s) => {
            const on = s.id === size;
            return (
              <span
                key={s.id}
                className={`flex items-center justify-between rounded-xl border px-2.5 py-1.5 text-[0.62rem] transition-colors duration-300 ${
                  on ? "border-ice bg-electric/20 text-text" : "border-white/10 text-text-muted"
                }`}
              >
                {s.label}
                <span className="text-[0.55rem] text-text-faint">{s.price ? `+${egp(s.price)}` : ""}</span>
              </span>
            );
          })}
        </div>

        <p className="mt-3 text-[0.62rem] font-bold text-text-muted">الإضافات</p>
        <ul className="mt-1.5 space-y-1">
          {extraOptions.map((e) => {
            const on = extras.includes(e.id);
            return (
              <li key={e.id} className="flex items-center justify-between rounded-xl bg-white/[0.04] px-2.5 py-1.5 text-[0.62rem] text-text">
                <span className="flex items-center gap-2">
                  <span
                    className={`grid h-3.5 w-3.5 place-items-center rounded-[5px] border transition-colors duration-300 ${
                      on ? "border-ice bg-ice text-void" : "border-white/25"
                    }`}
                  >
                    {on && <Check className="h-2.5 w-2.5" strokeWidth={3.5} />}
                  </span>
                  {e.label}
                </span>
                <span className="text-text-faint">+{egp(e.price)}</span>
              </li>
            );
          })}
        </ul>

        <div className="mt-auto flex items-center gap-2 pb-4 pt-2">
          <span className="flex items-center gap-2 rounded-xl border border-white/10 px-2 py-2 text-[0.65rem] text-text">
            <Plus className="h-3 w-3" />
            {(1).toLocaleString("ar-EG")}
            <Minus className="h-3 w-3 text-text-faint" />
          </span>
          <motion.span
            animate={added ? { scale: [1, 0.92, 1] } : { scale: 1 }}
            transition={{ duration: 0.35 }}
            className="flex flex-1 items-center justify-between rounded-xl bg-electric px-3 py-2 text-[0.66rem] font-bold text-white shadow-[0_10px_30px_rgb(22_119_255/0.45)]"
          >
            {added ? "اتضاف للسلة" : "أضف للسلة"}
            <span>{egp(total)}</span>
          </motion.span>
        </div>
      </div>

      <AnimatePresence>
        {added && (
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10 }}
            transition={spring}
            className="absolute inset-x-4 top-10 z-20 flex items-center gap-2 rounded-2xl border border-ice/40 bg-void/85 px-3 py-2 text-[0.62rem] text-text shadow-[0_0_30px_-6px_rgb(102_199_255/0.7)] backdrop-blur"
          >
            <span className="grid h-5 w-5 place-items-center rounded-full bg-ice text-void">
              <Check className="h-3 w-3" strokeWidth={3.5} />
            </span>
            {item.name} اتضاف للسلة
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ---------------------------------------------------------------- cart ------------------------------------ */

const cartLines = [
  { item: menuItems[0], note: "دبل · شيدر زيادة", qty: 1, price: menuItems[0].price + 60 + 25 },
  { item: menuItems[9], note: "", qty: 2, price: menuItems[9].price * 2 },
  { item: menuItems[7], note: "", qty: 1, price: menuItems[7].price },
];
const cartSum = cartLines.reduce((t, l) => t + l.price, 0);

/** Review the order before sending it. */
export function CartScreen() {
  return (
    <div className="absolute inset-0 flex flex-col px-3.5 pb-4 pt-10 text-start" dir="rtl">
      <div className="flex items-center justify-between">
        <p className="font-display text-[0.95rem] font-extrabold text-text">طلبك</p>
        <span className="rounded-full bg-white/[0.06] px-2.5 py-0.5 text-[0.58rem] text-text-muted">{demoRestaurant.table}</span>
      </div>
      <ul className="mt-3 space-y-2">
        {cartLines.map((l, i) => (
          <motion.li
            key={l.item.id}
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.08 * i, duration: 0.35 }}
            className="flex items-center gap-2.5 rounded-2xl bg-white/[0.04] p-1.5"
          >
            <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl">
              <Image src={l.item.image} alt="" fill sizes="44px" className="object-cover" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[0.68rem] font-bold text-text">{l.item.name}</span>
              {l.note && <span className="block truncate text-[0.55rem] text-text-faint">{l.note}</span>}
              <span className="block text-[0.62rem] font-bold text-ice">{egp(l.price)}</span>
            </span>
            <span className="rounded-lg border border-white/10 px-2 py-0.5 text-[0.6rem] text-text">×{l.qty.toLocaleString("ar-EG")}</span>
          </motion.li>
        ))}
      </ul>
      <p className="mt-3 rounded-xl border border-dashed border-white/15 px-2.5 py-2 text-[0.58rem] text-text-faint">ملاحظة للمطبخ: من غير بصل</p>
      <div className="mt-auto space-y-1.5 border-t border-white/10 pt-3 text-[0.64rem]">
        <p className="flex justify-between text-text-muted">
          <span>عدد الأصناف</span>
          <span>{(4).toLocaleString("ar-EG")}</span>
        </p>
        <p className="flex justify-between font-bold text-text">
          <span>الإجمالي</span>
          <span className="text-ice">{egp(cartSum)}</span>
        </p>
      </div>
      <span className="mt-3 flex items-center justify-center rounded-xl bg-electric py-2.5 text-[0.7rem] font-bold text-white shadow-[0_10px_30px_rgb(22_119_255/0.45)]">
        كمّل للدفع
      </span>
    </div>
  );
}

/* ---------------------------------------------------------------- payment --------------------------------- */

/** Choose how to pay. Which methods exist depends on the restaurant's setup and payment gateway. */
export function PaymentScreen({ method }: { method: "counter" | "online" }) {
  const options = [
    { id: "counter" as const, icon: Banknote, title: "الدفع عند الكاشير", sub: "كاش أو كارت في المكان" },
    { id: "online" as const, icon: CreditCard, title: "دفع إلكتروني", sub: "لو بوابة الدفع مفعّلة للمطعم" },
  ];
  return (
    <div className="absolute inset-0 flex flex-col px-3.5 pb-4 pt-10 text-start" dir="rtl">
      <p className="font-display text-[0.95rem] font-extrabold text-text">طريقة الدفع</p>
      <p className="text-[0.58rem] text-text-faint">اختار اللي يناسبك</p>
      <ul className="mt-4 space-y-2">
        {options.map((o) => {
          const on = o.id === method;
          const Icon = o.icon;
          return (
            <li
              key={o.id}
              className={`flex items-center gap-2.5 rounded-2xl border p-2.5 transition-colors duration-300 ${
                on ? "border-ice bg-electric/20" : "border-white/10 bg-white/[0.03]"
              }`}
            >
              <span className={`grid h-8 w-8 place-items-center rounded-xl ${on ? "bg-ice text-void" : "bg-white/[0.06] text-text-muted"}`}>
                <Icon className="h-4 w-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[0.68rem] font-bold text-text">{o.title}</span>
                <span className="block text-[0.55rem] text-text-faint">{o.sub}</span>
              </span>
              <span className={`grid h-4 w-4 place-items-center rounded-full border ${on ? "border-ice" : "border-white/25"}`}>
                {on && <span className="h-2 w-2 rounded-full bg-ice" />}
              </span>
            </li>
          );
        })}
      </ul>
      <div className="mt-4 rounded-2xl bg-white/[0.04] p-3 text-[0.62rem]">
        <p className="flex justify-between text-text-muted">
          <span>{demoRestaurant.table}</span>
          <span>{(4).toLocaleString("ar-EG")} أصناف</span>
        </p>
        <p className="mt-1 flex justify-between font-bold text-text">
          <span>الإجمالي</span>
          <span className="text-ice">{egp(cartSum)}</span>
        </p>
      </div>
      <span className="mt-auto flex items-center justify-center gap-2 rounded-xl bg-electric py-2.5 text-[0.7rem] font-bold text-white shadow-[0_10px_30px_rgb(22_119_255/0.45)]">
        ابعت الطلب
      </span>
      <p className="mt-2 text-center text-[0.5rem] text-text-faint">عرض توضيحي، مفيش طلب حقيقي بيتبعت</p>
    </div>
  );
}

/* ---------------------------------------------------------------- themed (customization) ------------------ */

const fontVar: Record<MenuTheme["font"], string> = {
  display: "var(--font-display)",
  body: "var(--font-body)",
  latin: "var(--font-latin)",
};

/** A restaurant's menu dressed in its own brand: colours, type, corners and layout. Static. */
export function ThemedScreen({ theme }: { theme: MenuTheme }) {
  const t = theme;
  const card = { background: t.surface, borderRadius: t.radius };
  return (
    <div className="absolute inset-0 flex flex-col px-3 pb-4 pt-10 text-start" dir="rtl" style={{ background: t.bg, color: t.text }}>
      <div className="flex items-center gap-2">
        <span className="grid h-8 w-8 place-items-center text-[0.8rem] font-extrabold" style={{ background: t.accent, color: t.accentText, borderRadius: t.radius }}>
          {t.nameEn.charAt(0)}
        </span>
        <span className="min-w-0">
          <span className="block truncate text-[0.85rem] font-extrabold leading-tight" style={{ fontFamily: fontVar[t.font] }}>
            {t.font === "latin" ? t.nameEn : t.name}
          </span>
          <span className="block text-[0.52rem]" style={{ color: t.muted }}>
            {t.font === "latin" ? t.name : t.nameEn}
          </span>
        </span>
      </div>
      <div className="mt-3 flex gap-1.5">
        {t.categories.map((c, i) => (
          <span
            key={c}
            className="rounded-full px-2.5 py-0.5 text-[0.58rem] font-semibold"
            style={i === 0 ? { background: t.accent, color: t.accentText } : { boxShadow: `inset 0 0 0 1px ${t.muted}55`, color: t.muted }}
          >
            {c}
          </span>
        ))}
      </div>

      {t.layout === "list" && (
        <ul className="mt-3 space-y-2">
          {t.items.map((it) => (
            <li key={it.name} className="flex items-center gap-2 p-1.5" style={card}>
              <span className="relative h-12 w-12 shrink-0 overflow-hidden" style={{ borderRadius: `calc(${t.radius} - 4px)` }}>
                <Image src={it.image} alt="" fill sizes="48px" className="object-cover" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[0.66rem] font-extrabold" style={{ fontFamily: fontVar.display }}>{it.name}</span>
                <span className="block text-[0.6rem] font-bold" style={{ color: t.accent }}>{egp(it.price)}</span>
              </span>
              <span className="grid h-6 w-6 place-items-center rounded-full" style={{ background: t.accent, color: t.accentText }}>
                <Plus className="h-3 w-3" strokeWidth={3} />
              </span>
            </li>
          ))}
        </ul>
      )}

      {t.layout === "grid" && (
        <ul className="mt-3 grid grid-cols-2 gap-2">
          {t.items.map((it) => (
            <li key={it.name} className="overflow-hidden p-1.5 shadow-[0_8px_20px_-12px_rgb(43_33_24/0.4)]" style={card}>
              <span className="relative block aspect-square overflow-hidden" style={{ borderRadius: `calc(${t.radius} - 6px)` }}>
                <Image src={it.image} alt="" fill sizes="110px" className="object-cover" />
              </span>
              <span className="mt-1 block truncate text-[0.6rem] font-semibold">{it.name}</span>
              <span className="block text-[0.56rem] font-bold" style={{ color: t.accent }}>{egp(it.price)}</span>
            </li>
          ))}
        </ul>
      )}

      {t.layout === "feature" && (
        <>
          <div className="relative mt-3 aspect-[4/5] overflow-hidden" style={{ borderRadius: t.radius }}>
            <Image src={t.items[0].image} alt="" fill sizes="220px" className="object-cover" />
            <div aria-hidden className="absolute inset-0" style={{ background: `linear-gradient(to top, ${t.bg}, transparent 60%)` }} />
            <span className="label absolute start-2.5 top-2.5 !text-[0.45rem]" style={{ color: t.accent }}>
              CHEF&apos;S PICK
            </span>
            <span className="absolute inset-x-2.5 bottom-2.5">
              <span className="block text-[0.8rem] font-extrabold" style={{ fontFamily: fontVar.display }}>{t.items[0].name}</span>
              <span className="mt-1 flex items-center justify-between">
                <span className="text-[0.62rem] font-bold" style={{ color: t.accent }}>{egp(t.items[0].price)}</span>
                <span className="rounded-full px-2.5 py-0.5 text-[0.55rem] font-bold" style={{ background: t.accent, color: t.accentText }}>
                  أضف
                </span>
              </span>
            </span>
          </div>
          <div className="mt-2 flex items-center gap-2 p-1.5" style={card}>
            <span className="relative h-9 w-9 shrink-0 overflow-hidden" style={{ borderRadius: `calc(${t.radius} - 6px)` }}>
              <Image src={t.items[1].image} alt="" fill sizes="36px" className="object-cover" />
            </span>
            <span className="flex-1 truncate text-[0.6rem] font-semibold">{t.items[1].name}</span>
            <span className="text-[0.58rem] font-bold" style={{ color: t.accent }}>{egp(t.items[1].price)}</span>
          </div>
        </>
      )}

      <span
        className="mt-auto flex items-center justify-between px-3 py-2 text-[0.6rem] font-bold"
        style={{ background: t.accent, color: t.accentText, borderRadius: t.radius }}
      >
        <span className="flex items-center gap-1.5">
          <ShoppingBag className="h-3.5 w-3.5" />
          عرض السلة
        </span>
        <span>{egp(t.items[0].price)}</span>
      </span>
    </div>
  );
}
