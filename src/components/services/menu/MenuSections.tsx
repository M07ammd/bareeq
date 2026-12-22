import {
  Brush,
  CreditCard,
  Globe,
  Layers,
  LayoutGrid,
  Palette,
  QrCode,
  RefreshCw,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Store,
  Type,
  UtensilsCrossed,
  Wand,
  X,
  Check,
  type LucideIcon,
} from "lucide-react";
import { Reveal } from "@/components/animations/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { customizationPoints, menuThemes } from "@/data/menu";
import type { Service } from "@/data/services";
import { PhoneFrame, ThemedScreen } from "./MenuPhone";

/** A beam of light handing the eye from one section to the next. */
export function MenuTrail() {
  return <span aria-hidden className="menu-trail" />;
}

/* ---------------------------------------------------------------- A. overview ----------------------------- */

const paper = ["بيتطبع من جديد كل ما سعر يتغير", "صور قليلة أو مفيش خالص", "الزبون يستنى حد ياخد طلبه"];
const digital = ["بلوجو مطعمك وألوانه وخطوطه", "صورة ووصف وسعر لكل صنف", "طلب من الترابيزة، حسب نظام مطعمك"];

export function MenuOverview({ service }: { service: Service }) {
  const { whatIs } = service;
  return (
    <section aria-labelledby="what-title" className="section">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-2 lg:gap-16">
        <div>
          <SectionHeading id="what-title" label="الفكرة" title={whatIs.title} />
          <Reveal className="mt-8 space-y-5 text-lg leading-[1.95] text-text-muted">
            <p>{whatIs.body}</p>
            <p>{whatIs.problem}</p>
          </Reveal>
        </div>

        <Reveal delay={0.1} className="relative grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
          <div className="win opacity-75 lg:me-20">
            <div className="win-bar" aria-hidden>
              <span className="label">Paper.menu</span>
              <span className="win-dots">
                <i />
                <i />
                <i />
              </span>
            </div>
            <div className="p-6">
              <h3 className="font-display text-lg font-bold text-text-muted">المنيو الورقي</h3>
              <ul className="mt-4 space-y-3">
                {paper.map((t) => (
                  <li key={t} className="flex gap-3 text-text-faint">
                    <X aria-hidden className="mt-1.5 h-4 w-4 shrink-0" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="win shadow-[0_0_0_1px_rgb(102_199_255/0.45),0_30px_80px_-30px_rgb(22_119_255/0.8)] lg:-mt-10 lg:ms-20">
            <div className="win-bar" aria-hidden>
              <span className="label !text-ice">Bareeq.menu</span>
              <span className="win-dots">
                <i />
                <i />
                <i />
              </span>
            </div>
            <div className="p-6">
              <h3 className="font-display text-lg font-bold text-text">المنيو الرقمي</h3>
              <ul className="mt-4 space-y-3">
                {digital.map((t) => (
                  <li key={t} className="flex gap-3 text-text">
                    <Check aria-hidden className="mt-1.5 h-4 w-4 shrink-0 text-ice" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- C. features ----------------------------- */

const featureIcons: LucideIcon[] = [Palette, QrCode, UtensilsCrossed, ShoppingBag, Smartphone, CreditCard, RefreshCw];

export function MenuFeatures({ service }: { service: Service }) {
  return (
    <section aria-labelledby="features-title" className="section">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading
          id="features-title"
          label="المميزات"
          title="كل اللي منيو مطعمك محتاجه"
          description="من الـ QR على الترابيزة لحد آخر خطوة في الطلب."
        />
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
          {service.features.map((f, i) => {
            const Icon = featureIcons[i] ?? Sparkles;
            const wide = i === 0;
            return (
              <Reveal as="li" key={f.title} delay={(i % 4) * 0.08} className={`min-w-0 list-none ${wide ? "sm:col-span-2" : ""}`}>
                <article className="win lift group relative grid h-full grid-cols-[auto_1fr] items-center gap-x-4 overflow-hidden p-5 sm:block sm:p-6 lg:p-7">
                  <span aria-hidden className="absolute -end-10 -top-10 h-32 w-32 rounded-full bg-electric/0 blur-2xl transition-colors duration-500 group-hover:bg-electric/30" />
                  <span aria-hidden className="label absolute left-6 top-6 hidden sm:block">{`F.${String(i + 1).padStart(2, "0")}`}</span>
                  <span className="icon-disc relative h-11 w-11 sm:mb-6 sm:h-12 sm:w-12">
                    <Icon aria-hidden className="service-icon h-6 w-6" strokeWidth={1.75} />
                  </span>
                  <h3 className="relative text-xl font-extrabold text-text">{f.title}</h3>
                  <p className="relative col-span-2 mt-3 leading-[1.9] text-text-muted">{f.body}</p>
                  {wide && (
                    <div aria-hidden className="relative col-span-2 mt-4 flex flex-wrap sm:mt-6 items-center gap-2">
                      {["#ff7a2f", "#5b6b3a", "#66c7ff", "#f4f6fa", "#1677ff"].map((c) => (
                        <span key={c} className="h-7 w-7 rounded-full shadow-[inset_0_1px_0_rgb(255_255_255/0.5),0_6px_16px_-6px_rgb(0_0_0/0.8)] transition-transform duration-500 group-hover:-translate-y-1" style={{ background: c }} />
                      ))}
                      <span className="label ms-2">Brand.kit</span>
                    </div>
                  )}
                </article>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- E. benefits ----------------------------- */

const benefitIcons: LucideIcon[] = [Sparkles, UtensilsCrossed, LayoutGrid, RefreshCw, Brush, Store];

export function MenuBenefits({ service }: { service: Service }) {
  return (
    <section aria-labelledby="benefits-title" className="section">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading id="benefits-title" label="الفايدة" title="إيه اللي هيتغير في مطعمك؟" />
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {service.benefits.map((b, i) => {
            const Icon = benefitIcons[i] ?? Sparkles;
            return (
              <Reveal as="li" key={b.title} delay={(i % 3) * 0.1} className="list-none">
                <div className="win lift h-full p-5 sm:p-6 lg:p-7">
                  <span className="flex items-center justify-between">
                    <Icon aria-hidden className="service-icon h-6 w-6" strokeWidth={1.75} />
                    <span aria-hidden className="label !text-ice">{`0${i + 1}`}</span>
                  </span>
                  <h3 className="mt-3 text-xl font-extrabold sm:mt-5 text-text">{b.title}</h3>
                  <p className="mt-3 leading-[1.9] text-text-muted">{b.body}</p>
                </div>
              </Reveal>
            );
          })}
        </ul>
        <p className="mt-8 text-sm text-text-faint">
          النتيجة بتختلف من مطعم للتاني، وإحنا ما بنوعدش بأرقام مش متأكدين منها.
        </p>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- F. customization ------------------------ */

const pointIcons: LucideIcon[] = [Palette, Type, LayoutGrid, Wand, Globe, Layers];

export function MenuCustomization() {
  return (
    <section aria-labelledby="custom-title" className="section overflow-hidden">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading
          id="custom-title"
          label="على مقاسك"
          title="منيو بشخصية براندك."
          description="نفس الخدمة، بس كل مطعم ليه شكله: ألوانه، وخطوطه، والطريقة اللي بيعرض بيها أكله."
        />

        {/* three directions, side by side (a swipeable row on phones) */}
        <Reveal>
        <ul className="no-scrollbar -mx-5 mt-12 flex snap-x snap-mandatory gap-6 overflow-x-auto px-5 pb-6 md:mx-0 md:mt-20 md:grid md:grid-cols-3 md:overflow-visible md:px-0">
          {menuThemes.map((t, i) => (
            <li key={t.id} className="w-[13.5rem] shrink-0 snap-center list-none sm:w-[15rem] md:w-auto">
              <figure className={i === 1 ? "md:-translate-y-8" : ""}>
                <PhoneFrame className="mx-auto w-[12.5rem] sm:w-[14rem] md:w-full md:max-w-[14.5rem]" glow={i === 2}>
                  <ThemedScreen theme={t} />
                </PhoneFrame>
                <figcaption className="mt-6 text-center">
                  <span aria-hidden className="label block !text-ice">{t.code}</span>
                  <span className="mt-2 block font-display text-lg font-bold text-text">{t.name}</span>
                  <span className="mt-1 block text-sm text-text-muted">{t.style}</span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
        </Reveal>
        <p aria-hidden className="label text-center !text-ice md:hidden">← Swipe →</p>
        <p className="mt-2 text-center text-sm text-text-faint">المطاعم دي مش حقيقية، دي أمثلة بس.</p>

        <ul className="mt-12 grid gap-3 sm:gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {customizationPoints.map((p, i) => {
            const Icon = pointIcons[i] ?? Sparkles;
            return (
              <Reveal as="li" key={p.title} delay={(i % 3) * 0.08} className="list-none">
                <div className="flex h-full items-start gap-4 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4 sm:p-5 transition-colors hover:border-ice/40 hover:bg-electric/10">
                  <Icon aria-hidden className="service-icon mt-1 h-5 w-5 shrink-0" strokeWidth={1.75} />
                  <span>
                    <span className="block font-display font-bold text-text">{p.title}</span>
                    <span className="mt-1 block text-[0.95rem] leading-[1.8] text-text-muted">{p.body}</span>
                  </span>
                </div>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
