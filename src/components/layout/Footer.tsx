import Image from "next/image";
import Link from "next/link";
import { navLinks } from "@/data/navigation";
import { services } from "@/data/services";
import { siteConfig } from "@/data/site-config";
import { ChromeSparkle } from "@/components/ui/ChromeSparkle";
import { SocialRow } from "@/components/ui/SocialIcons";

const linkCls = "text-text-muted transition-colors hover:text-ice";

/** Footer as one wide Y2K window: brand, site links, services and contact, with a chrome status strip. */
export function Footer() {
  const { contact } = siteConfig;

  return (
    <footer className="relative px-3 pb-3 md:px-6 md:pb-6">
      <div className="win mx-auto max-w-6xl overflow-hidden">
        <div className="win-bar" aria-hidden>
          <span className="label">BAREEQ://FOOTER</span>
          <span className="barcode !h-4" />
          <span className="win-dots">
            <i />
            <i />
            <i />
          </span>
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-8 px-5 py-8 text-sm sm:gap-10 sm:px-6 sm:py-12 sm:text-base lg:grid-cols-[1.2fr_0.65fr_1.3fr_1.25fr] lg:gap-8 lg:px-10 lg:py-14">
          {/* phones: brand and contact span the row, the two link lists sit side by side */}
          <div className="col-span-2 sm:col-span-1">
            <Image
              src="/brand/logo-b.webp"
              alt="BAREEQ"
              width={900}
              height={693}
              className="h-11 w-auto drop-shadow-[0_8px_30px_rgb(22_119_255/0.45)] sm:h-16 lg:h-20"
            />
            <p className="mt-5 max-w-xs text-[0.95rem] leading-[1.9] text-text-muted max-sm:hidden">
              أدوات تمشّي الكافيهات والمطاعم، وفيديو وموشن للبراندات، وأتمتة تشيل عنك الشغل المتكرر.
              عليك الشغل الحلو، وعلينا النور.
            </p>
          </div>

          <nav aria-label="روابط الموقع">
            <h2 className="font-display text-base font-bold text-text">الموقع</h2>
            <ul className="mt-3 space-y-2 sm:mt-4 sm:space-y-2.5">
              {navLinks.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className={linkCls}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="روابط الخدمات">
            <h2 className="font-display text-base font-bold text-text">خدماتنا</h2>
            <ul className="mt-3 space-y-2 sm:mt-4 sm:space-y-2.5">
              {services.map((s) => (
                <li key={s.slug}>
                  <Link href={`/services/${s.slug}`} className={linkCls}>
                    {s.nameAr}
                    <span className="ms-2 text-xs text-text-faint max-sm:hidden">· {s.descriptor}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="col-span-2 sm:col-span-1">
            <h2 className="font-display text-base font-bold text-text">كلّمنا</h2>
            <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-text-muted sm:mt-4 sm:block sm:space-y-2.5">
              {contact.email && (
                <li>
                  <a href={`mailto:${contact.email}`} className="hover:text-ice" dir="ltr">
                    {contact.email}
                  </a>
                </li>
              )}
              <li>
                <Link href="/contact" className="font-bold text-text underline decoration-ice/40 underline-offset-[6px] hover:text-ice">
                  ابعتلنا رسالة
                </Link>
              </li>
              {services.map((s) => {
                const url = siteConfig.apps[s.slug];
                return url ? (
                  <li key={`app-${s.slug}`}>
                    <a href={`${url}/login`} target="_blank" rel="noopener noreferrer" className={linkCls}>
                      دخول {s.nameAr}
                    </a>
                  </li>
                ) : null;
              })}
            </ul>

            <SocialRow className="mt-5" />
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-white/10 px-5 py-4 sm:px-6 sm:py-5 lg:px-10">
          <p className="text-xs text-text-faint sm:text-sm">© {new Date().getFullYear()} BAREEQ. كل الحقوق محفوظة.</p>
          <ChromeSparkle idSuffix="footer-star" className="twinkle h-5 w-5" />
        </div>
      </div>
    </footer>
  );
}
