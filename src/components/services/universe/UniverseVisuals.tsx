import Image from "next/image";
import { BellRing, Check, Coffee, Gift, Headphones, MessageCircle, Package, Plus, QrCode, ReceiptText, Shirt, ShoppingBag, Watch } from "lucide-react";
import { menuCategories, menuItems } from "@/data/menu";
import { unsplash } from "@/lib/images";

/**
 * The eight animated "stages" of the services universe. Each one is decorative (aria-hidden on the parent) and
 * driven by `t`, a shared tick from ServicesUniverse that only runs while the section is on screen.
 * Continuous motion (particles, scan lines, camera drift) is CSS in globals.css under "SERVICES UNIVERSE",
 * so the global reduced-motion rule stops it.
 */
export type StageProps = { t: number };

/* ------------------------------------------------------------------ 01 · Flow: connected nodes ------------ */

const flowNodes = [
  { x: 46, y: 88, r: 15, label: "TRIGGER" },
  { x: 150, y: 40, r: 13, label: "CHAT" },
  { x: 150, y: 136, r: 13, label: "CRM" },
  { x: 252, y: 88, r: 22, label: "AI" },
  { x: 352, y: 88, r: 15, label: "SEND" },
];
const flowEdges = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4]];

/** The same flow drawn twice: compact for a narrow stage, stretched for a full-width card. CSS shows one of them. */
export function FlowStage({ t }: StageProps) {
  return (
    <>
      <FlowGraph t={t} width={400} id="uf" className="@2xl:hidden" />
      <FlowGraph t={t} width={780} id="ufw" className="hidden @2xl:block" />
    </>
  );
}

function FlowGraph({ t, width, id, className }: StageProps & { width: number; id: string; className: string }) {
  const active = t % flowNodes.length;
  const nodes = flowNodes.map((n) => ({ ...n, x: (n.x * width) / 400 }));
  const edges = flowEdges.map(([from, to]) => {
    const a = nodes[from];
    const b = nodes[to];
    const mid = (a.x + b.x) / 2;
    return `M${a.x} ${a.y} C ${mid} ${a.y}, ${mid} ${b.y}, ${b.x} ${b.y}`;
  });
  return (
    <svg viewBox={`0 0 ${width} 176`} preserveAspectRatio="xMidYMid meet" className={`absolute inset-0 h-full w-full ${className}`}>
      <defs>
        <linearGradient id={`${id}-chrome`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F4F6FA" />
          <stop offset="0.45" stopColor="#8a93a3" />
          <stop offset="0.6" stopColor="#C8CDD4" />
          <stop offset="1" stopColor="#66C7FF" />
        </linearGradient>
        <radialGradient id={`${id}-glow`}>
          <stop offset="0" stopColor="#36DFFF" stopOpacity="0.55" />
          <stop offset="1" stopColor="#36DFFF" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* faint grid */}
      <g stroke="rgb(255 255 255 / 0.04)">
        {Array.from({ length: width / 50 + 1 }, (_, i) => (
          <line key={`v${i}`} x1={i * 50} y1="0" x2={i * 50} y2="176" />
        ))}
        {Array.from({ length: 4 }, (_, i) => (
          <line key={`h${i}`} x1="0" y1={i * 50 + 13} x2={width} y2={i * 50 + 13} />
        ))}
      </g>

      {edges.map((d, i) => (
        <g key={d}>
          <path d={d} fill="none" stroke="rgb(200 205 212 / 0.18)" strokeWidth="1.5" />
          {/* data particles: short dashes travelling along each wire */}
          <path
            d={d}
            fill="none"
            stroke="#36DFFF"
            strokeWidth="2.5"
            strokeLinecap="round"
            className="uf-wire"
            style={{ animationDelay: `${i * -0.45}s` }}
          />
        </g>
      ))}

      {nodes.map((n, i) => {
        const on = i === active;
        return (
          <g key={n.label} className={`uf-node ${on ? "is-on" : ""}`}>
            <circle cx={n.x} cy={n.y} r={n.r * 2.2} fill={`url(#${id}-glow)`} className="uf-halo" />
            <circle cx={n.x} cy={n.y} r={n.r} fill={i === 3 ? `url(#${id}-chrome)` : "#111c33"} stroke={on ? "#36DFFF" : "rgb(200 205 212 / 0.45)"} strokeWidth="1.5" />
            {i === 3 ? (
              <text x={n.x} y={n.y + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill="#07090F" style={{ fontFamily: "var(--font-latin)" }}>
                AI
              </text>
            ) : (
              <circle cx={n.x} cy={n.y} r={on ? 4.5 : 3} fill={on ? "#36DFFF" : "#C8CDD4"} />
            )}
            <text x={n.x} y={n.y + n.r + 16} textAnchor="middle" fontSize="8" letterSpacing="1.5" fill={on ? "#66C7FF" : "#7c879b"} style={{ fontFamily: "var(--font-latin)" }}>
              {n.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/* ------------------------------------------------------------------ 02 · Nedaa: scan → preparing → ready --- */

const qr = [
  "1110111", "1010101", "1110111", "0001000", "1101011", "0110110", "1011101",
];
const nedaaPhases = ["امسح الكود", "طلبك بيتحضر", "طلبك جاهز!"];

export function NedaaStage({ t }: StageProps) {
  const phase = Math.floor(t / 3) % 3;
  const ready = phase === 2;
  return (
    <div className="un-fit absolute inset-0 flex items-center justify-center gap-4 px-4 @md:gap-7">
      {/* QR with a scan line */}
      <div className={`relative grid shrink-0 grid-cols-7 gap-[2px] rounded-xl bg-platinum p-2 transition-opacity duration-500 ${phase === 0 ? "opacity-100" : "opacity-45"}`}>
        {qr.join("").split("").map((c, i) => (
          <span key={i} className={`h-[0.45rem] w-[0.45rem] rounded-[1px] @xs:h-2 @xs:w-2 ${c === "1" ? "bg-void" : "bg-transparent"}`} />
        ))}
        {phase === 0 && <span className="un-scan" />}
      </div>

      {/* the order ticket */}
      <div className="relative w-[9.5rem] shrink-0 rounded-2xl border border-white/10 bg-deep/80 p-3 text-center shadow-[0_18px_40px_-20px_rgb(22_119_255/0.8)] @md:w-[10.5rem]">
        <span className="label block !text-[0.5rem]">Order</span>
        <span className="chrome-text block font-latin text-[2.4rem] leading-tight">42</span>
        <span key={phase} className={`un-pop mt-1 flex items-center justify-center gap-1.5 rounded-full px-2 py-1 text-[0.72rem] font-bold ${ready ? "bg-ice/20 text-ice" : "bg-white/[0.06] text-text-muted"}`}>
          {phase === 1 && <span className="un-dots" aria-hidden><i /><i /><i /></span>}
          {ready && <Check className="h-3 w-3" />}
          {nedaaPhases[phase]}
        </span>
        <span className="mt-2 flex gap-1" aria-hidden>
          {[0, 1, 2].map((i) => (
            <i key={i} className={`h-1 flex-1 rounded-full transition-colors duration-500 ${i <= phase ? "bg-ice" : "bg-white/10"}`} />
          ))}
        </span>

        {/* notification pulse */}
        {ready && (
          <span className="absolute -end-3 -top-3 grid h-9 w-9 place-items-center rounded-full bg-electric text-platinum shadow-[0_0_24px_rgb(22_119_255/0.9)]">
            <span className="un-ring" />
            <BellRing className="un-bell h-4 w-4" />
          </span>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ 03 · Loyalty: stamps → reward -------- */

const STAMPS = 8;

export function LoyaltyStage({ t }: StageProps) {
  const filled = Math.min(t % (STAMPS + 3), STAMPS);
  const reward = filled === STAMPS;
  return (
    <div className="un-fit absolute inset-0 grid place-items-center px-4">
      <div className="float-slow w-[min(16.5rem,88%)]">
      <div className="un-card relative overflow-hidden rounded-2xl p-3.5">
        <span className="flex items-center justify-between">
          <span className="label !text-[0.5rem] !text-ice">Bareeq.club</span>
          <span className="text-[0.7rem] font-bold text-text-muted">كارت الأختام</span>
        </span>
        <span className="mt-3 grid grid-cols-4 gap-2">
          {Array.from({ length: STAMPS }, (_, i) => {
            const on = i < filled;
            return (
              <span key={i} className={`un-stamp grid aspect-square place-items-center rounded-full ${on ? "is-on" : ""}`}>
                {on && (i === STAMPS - 1 ? <Gift className="h-3.5 w-3.5" /> : <Coffee className="h-3.5 w-3.5" />)}
              </span>
            );
          })}
        </span>
        <span className="mt-3 block h-1 overflow-hidden rounded-full bg-white/10">
          <span className="block h-full origin-right rounded-full bg-gradient-to-l from-ice to-electric transition-transform duration-500" style={{ transform: `scaleX(${filled / STAMPS})` }} />
        </span>
        <span className="mt-1.5 flex justify-between text-[0.62rem] text-text-faint">
          <span>{filled.toLocaleString("ar-EG")} من {STAMPS.toLocaleString("ar-EG")}</span>
          <span>مكافأة مجانية</span>
        </span>

        {/* reward reveal */}
        <span className={`un-reward ${reward ? "is-on" : ""}`}>
          <span className="chrome-disc h-11 w-11">
            <Gift className="h-5 w-5" />
          </span>
          <span className="mt-2 font-display text-sm font-bold text-text">المكافأة اتفتحت!</span>
        </span>
      </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ 04 · Menu: mini menu UI -------------- */

const menuCats = ["burgers", "pizza", "sweets"];

export function MenuStage({ t }: StageProps) {
  const cat = menuCats[Math.floor(t / 4) % menuCats.length];
  const picked = t % 4 >= 2;
  const items = menuItems.filter((m) => m.category === cat).slice(0, 2);
  const previews = menuItems.filter((m) => m.category !== cat).slice(0, 2);
  return (
    <div className="un-fit absolute inset-0 flex items-center justify-center gap-5">
      {/* food previews floating beside the phone on wide stages */}
      {previews.map((p, i) => (
        <span
          key={p.id}
          className={`un-food absolute top-1/2 hidden h-20 w-20 overflow-hidden rounded-2xl border border-white/15 shadow-[0_20px_40px_-18px_rgb(0_0_0/0.9)] @lg:block ${i ? "end-[8%]" : "start-[8%]"}`}
        >
          <Image src={p.image} alt="" fill sizes="80px" className="object-cover" />
        </span>
      ))}

      <div className="relative w-[11.5rem] rounded-[1.4rem] border border-white/15 bg-void p-2 shadow-[0_24px_50px_-22px_rgb(22_119_255/0.8)]">
        <div className="rounded-[1rem] bg-midnight p-2">
          <span className="flex items-center justify-between px-1">
            <span className="text-[0.68rem] font-bold text-text">إمبر جريل</span>
            <span className="label !text-[0.45rem]">Table 12</span>
          </span>
          <span className="mt-1.5 flex gap-1">
            {menuCats.map((c) => (
              <span
                key={c}
                className={`rounded-full px-2 py-0.5 text-[0.6rem] transition-colors duration-300 ${c === cat ? "bg-ice text-void" : "bg-white/[0.06] text-text-muted"}`}
              >
                {menuCategories.find((m) => m.id === c)?.label}
              </span>
            ))}
          </span>
          <span key={cat} className="un-slide mt-2 block space-y-1.5">
            {items.map((m, i) => {
              const sel = picked && i === 0;
              return (
                <span key={m.id} className={`flex items-center gap-2 rounded-xl p-1 transition-[background,box-shadow] duration-300 ${sel ? "bg-electric/20 shadow-[0_0_0_1px_rgb(102_199_255/0.6)]" : "bg-white/[0.04]"}`}>
                  <span className="relative h-8 w-8 shrink-0 overflow-hidden rounded-lg">
                    <Image src={m.image} alt="" fill sizes="32px" className="object-cover" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[0.6rem] font-bold text-text">{m.name}</span>
                    <span className="block text-[0.55rem] text-ice">{m.price.toLocaleString("ar-EG")} ج.م</span>
                  </span>
                  <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full transition-colors duration-300 ${sel ? "bg-ice text-void" : "bg-white/10 text-text"}`}>
                    {sel ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                  </span>
                </span>
              );
            })}
          </span>
          <span className={`mt-2 flex items-center justify-between rounded-lg bg-electric px-2 py-1 text-[0.6rem] font-bold text-platinum transition-[opacity,transform] duration-300 ${picked ? "opacity-100" : "translate-y-1 opacity-0"}`}>
            <span className="flex items-center gap-1">
              <ShoppingBag className="h-3 w-3" /> السلة · ١
            </span>
            <span>{items[0]?.price.toLocaleString("ar-EG")} ج.م</span>
          </span>
        </div>
        <QrCode className="absolute -start-3 -top-3 h-7 w-7 rounded-md bg-platinum p-1 text-void shadow-lg" />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ Cashier: a sale rings up ------------ */

const posItems = [
  { name: "لاتيه", price: 75 },
  { name: "إسبريسو", price: 55 },
  { name: "كرواسون", price: 65 },
  { name: "موكا", price: 85 },
  { name: "شاي", price: 30 },
  { name: "تشيز كيك", price: 95 },
];
/** which items get tapped, in order, before the sale closes */
const posTaps = [0, 2, 3];
const POS_CYCLE = 8;

export function CashierStage({ t }: StageProps) {
  const beat = t % POS_CYCLE;
  const tapped = posTaps.slice(0, Math.min(beat, posTaps.length));
  const closed = beat >= 5;
  const alert = beat >= 6;
  const total = tapped.reduce((sum, i) => sum + posItems[i].price, 0);
  const orderNo = 210 + Math.floor(t / POS_CYCLE);
  return (
    <div className="un-fit absolute inset-0 flex items-center justify-center px-4">
      <div className="relative flex w-[15rem] gap-2 rounded-2xl border border-white/15 bg-void/90 p-2 shadow-[0_24px_50px_-22px_rgb(22_119_255/0.8)]">
        {/* item buttons */}
        <span className="grid flex-1 grid-cols-2 gap-1.5">
          {posItems.map((item, i) => {
            const on = tapped[tapped.length - 1] === i && !closed;
            return (
              <span
                key={item.name}
                className={`flex flex-col items-center justify-center rounded-lg px-1 py-1.5 transition-[background,box-shadow] duration-300 ${on ? "bg-electric/30 shadow-[0_0_0_1px_rgb(102_199_255/0.7)]" : "bg-white/[0.05]"}`}
              >
                <Coffee className={`h-3.5 w-3.5 ${on ? "text-ice" : "text-text-faint"}`} />
                <span className="mt-0.5 text-[0.56rem] font-bold text-text">{item.name}</span>
                <span className="text-[0.5rem] text-ice">{item.price.toLocaleString("ar-EG")}</span>
              </span>
            );
          })}
        </span>

        {/* the ticket */}
        <span className="flex w-[5.6rem] shrink-0 flex-col rounded-xl bg-midnight p-1.5">
          <span className="flex items-center gap-1 text-[0.56rem] font-bold text-text">
            <ReceiptText className="h-3 w-3 text-ice" />
            طلب #{orderNo.toLocaleString("ar-EG", { useGrouping: false })}
          </span>
          <span className="mt-1 flex-1 space-y-0.5">
            {tapped.map((i) => (
              <span key={`${orderNo}-${i}`} className="un-slide flex justify-between text-[0.5rem] text-text-muted">
                <span>{posItems[i].name}</span>
                <span>{posItems[i].price.toLocaleString("ar-EG")}</span>
              </span>
            ))}
          </span>
          <span className="mt-1 flex justify-between border-t border-white/10 pt-1 text-[0.56rem] font-bold text-text">
            <span>الإجمالي</span>
            <span className="text-ice">{total.toLocaleString("ar-EG")}</span>
          </span>
          <span className={`mt-1 rounded-md py-0.5 text-center text-[0.52rem] font-bold transition-colors duration-300 ${closed ? "bg-ice text-void" : "bg-electric text-platinum"}`}>
            {closed ? "اتقفل ✓" : "ادفع"}
          </span>
        </span>

        {/* the owner's WhatsApp summary */}
        {alert && (
          <span key={`${orderNo}-wa`} className="un-pop absolute -bottom-4 -start-3 flex items-center gap-1.5 rounded-full border border-white/15 bg-deep/95 py-1 pe-2.5 ps-1 shadow-[0_10px_30px_-10px_rgb(0_0_0/0.9)]">
            <span className="grid h-5 w-5 place-items-center rounded-full bg-[#25D366] text-void">
              <MessageCircle className="h-3 w-3" />
            </span>
            <span className="text-[0.52rem] font-bold text-text">ملخص اليوم وصلك</span>
          </span>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ 05 · Film: cinematic frame ----------- */

const filmShot = unsplash("photo-1612548403247-aa2873e9422d", 600);

export function FilmStage({ t }: StageProps) {
  const secs = String(Math.floor((t * 0.7) % 60)).padStart(2, "0");
  const frames = String((t * 17) % 24).padStart(2, "0");
  return (
    <div className="absolute inset-0 overflow-hidden bg-void">
      <span className="un-camera absolute inset-0">
        <Image src={filmShot} alt="" fill sizes="(min-width:1024px) 60vw, 100vw" className="object-cover brightness-[1.45] contrast-[1.08] saturate-[1.1]" />
      </span>
      {/* grade, light sweep, letterbox */}
      <span className="absolute inset-0 bg-[radial-gradient(85%_75%_at_50%_45%,transparent_45%,rgb(7_9_15/0.7))]" />
      <span className="un-lightsweep" />
      <span className="un-bar top-0" />
      <span className="un-bar bottom-0" />

      {/* focus brackets */}
      <span className="un-focus absolute left-1/2 top-1/2 h-16 w-24 -translate-x-1/2 -translate-y-1/2">
        <i /><i /><i /><i />
      </span>

      {/* HUD */}
      <span className="absolute left-4 top-[15%] flex items-center gap-1.5 font-latin text-[0.55rem] tracking-[0.2em] text-platinum" dir="ltr">
        <span className="un-rec h-1.5 w-1.5 rounded-full bg-[#ff4d5e]" /> REC
      </span>
      <span className="absolute right-4 top-[15%] hidden font-latin text-[0.55rem] tracking-[0.2em] text-platinum/80 @[16rem]:block" dir="ltr">
        4K · 2.39:1
      </span>
      <span className="absolute bottom-[15%] left-4 font-latin text-[0.6rem] tracking-[0.18em] text-ice" dir="ltr">
        00:00:{secs}:{frames}
      </span>
      <span className="absolute bottom-[15%] right-4 hidden font-latin text-[0.55rem] tracking-[0.2em] text-platinum/70 @[16rem]:block" dir="ltr">
        SCENE 04 · TAKE 02
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ 06 · Motion: chrome kinetic type ------ */

const motionWords = ["MOTION", "KINETIC", "LIQUID"];

export function MotionStage({ t }: StageProps) {
  const word = motionWords[Math.floor(t / 3) % motionWords.length];
  return (
    <div className="un-fit absolute inset-0 grid place-items-center overflow-hidden">
      {/* abstract geometry */}
      <span className="un-ring-geo absolute h-40 w-40 rounded-full" />
      <svg viewBox="0 0 60 60" className="un-tri absolute left-[14%] top-[18%] h-10 w-10">
        <polygon points="30,6 54,50 6,50" fill="none" stroke="#C8CDD4" strokeWidth="2" />
      </svg>
      <span className="un-morph absolute bottom-[16%] right-[14%] h-8 w-8 border-2 border-ice/70" />
      <span className="un-orb absolute right-[24%] top-[20%] h-3 w-3 rounded-full bg-ice shadow-[0_0_16px_#66C7FF]" />

      <span key={word} dir="ltr" className="un-word relative flex font-latin text-[1.9rem] leading-none @md:text-[2.4rem]">
        {word.split("").map((ch, i) => (
          <span key={i} className="chrome-text inline-block" style={{ animationDelay: `${i * 0.05}s` }}>
            {ch}
          </span>
        ))}
      </span>
      <span className="label absolute bottom-[12%] left-1/2 hidden -translate-x-1/2 !text-[0.5rem] @[16rem]:block">Frame {String((t % 48) + 1).padStart(2, "0")} / 48</span>
    </div>
  );
}

/* ------------------------------------------------------------------ 07 · Store: browse → cart → order ---- */

const storeProducts = [
  { name: "سماعة لاسلكي", price: 1450, Icon: Headphones },
  { name: "ساعة سمارت", price: 2200, Icon: Watch },
  { name: "تيشيرت قطن", price: 450, Icon: Shirt },
];
const STORE_CYCLE = 8;
const storeSteps = ["السلة", "الدفع", "اتطلب"];

export function StoreStage({ t }: StageProps) {
  const product = storeProducts[Math.floor(t / STORE_CYCLE) % storeProducts.length];
  const beat = t % STORE_CYCLE;
  const added = beat >= 3;
  const step = beat >= 6 ? 2 : beat >= 5 ? 1 : added ? 0 : -1;
  const ordered = step === 2;
  const orderNo = 1040 + Math.floor(t / STORE_CYCLE);
  return (
    <div className="un-fit absolute inset-0 flex items-center justify-center px-4">
      <div className="relative w-[13.5rem] rounded-2xl border border-white/15 bg-void/90 p-2 shadow-[0_24px_50px_-22px_rgb(22_119_255/0.8)]">
        {/* browser bar */}
        <span className="flex items-center gap-1.5 px-1" dir="ltr">
          <i className="h-1.5 w-1.5 rounded-full bg-white/20" />
          <i className="h-1.5 w-1.5 rounded-full bg-white/20" />
          <i className="h-1.5 w-1.5 rounded-full bg-white/20" />
          <span className="label ms-1 flex-1 truncate rounded-full bg-white/[0.06] px-2 py-0.5 !text-[0.45rem]">yourbrand.store</span>
          <span className="relative grid h-5 w-5 place-items-center rounded-full bg-white/10 text-text">
            <ShoppingBag className="h-3 w-3" />
            {added && (
              <span key={`${orderNo}-badge`} className="un-pop absolute -right-1 -top-1 grid h-3 w-3 place-items-center rounded-full bg-ice font-latin text-[0.45rem] font-bold text-void">
                1
              </span>
            )}
          </span>
        </span>

        <div className="mt-2 rounded-xl bg-midnight p-2">
          {/* product grid: the one being bought is lit */}
          <span className="grid grid-cols-3 gap-1.5">
            {storeProducts.map((p) => {
              const on = p === product;
              return (
                <span
                  key={p.name}
                  className={`grid aspect-square place-items-center rounded-lg transition-[background,box-shadow,color] duration-300 ${on ? "bg-electric/25 text-ice shadow-[0_0_0_1px_rgb(102_199_255/0.6)]" : "bg-white/[0.05] text-text-faint"}`}
                >
                  <p.Icon className="h-5 w-5" />
                </span>
              );
            })}
          </span>

          {ordered ? (
            <span key={orderNo} className="un-pop mt-2 flex items-center gap-2 rounded-lg bg-electric/20 px-1.5 py-1 shadow-[0_0_0_1px_rgb(102_199_255/0.5)]">
              <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-electric text-platinum">
                <Package className="h-3 w-3" />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-[0.6rem] font-bold text-text">طلب جديد #{orderNo.toLocaleString("ar-EG", { useGrouping: false })}</span>
                <span className="block text-[0.54rem] text-ice">{product.price.toLocaleString("ar-EG")} ج.م · اتدفع</span>
              </span>
            </span>
          ) : (
            <span key={product.name} className="un-slide mt-2 flex items-center justify-between gap-2 px-0.5">
              <span className="min-w-0">
                <span className="block truncate text-[0.62rem] font-bold text-text">{product.name}</span>
                <span className="block text-[0.56rem] text-ice">{product.price.toLocaleString("ar-EG")} ج.م</span>
              </span>
              <span className={`flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-[0.56rem] font-bold transition-colors duration-300 ${added ? "bg-ice text-void" : "bg-electric text-platinum"}`}>
                {added ? <Check className="h-2.5 w-2.5" /> : <Plus className="h-2.5 w-2.5" />}
                {added ? "اتضاف" : "أضف للسلة"}
              </span>
            </span>
          )}

          {/* checkout progress */}
          <span className="mt-2 flex items-center gap-1 text-[0.5rem]">
            {storeSteps.map((s, i) => (
              <span key={s} className={`flex-1 rounded-full py-0.5 text-center transition-colors duration-500 ${i <= step ? "bg-ice/20 text-ice" : "bg-white/[0.04] text-text-faint"}`}>
                {s}
              </span>
            ))}
          </span>
        </div>
      </div>
    </div>
  );
}
