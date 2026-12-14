import type { Metadata, Viewport } from "next";
import "@/styles/globals.css";
import { alexandria, kufam, michroma, outfit, plex } from "@/lib/fonts";
import { siteConfig } from "@/data/site-config";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Providers } from "@/components/animations/Providers";
import { ScrollProgress } from "@/components/animations/ScrollProgress";
import { FiberBeam } from "@/components/beam/FiberBeam";
import { PointerLight } from "@/components/animations/PointerLight";
import { Preloader } from "@/components/layout/Preloader";
import { OfflineNotice } from "@/components/layout/OfflineNotice";
import { ServiceWorker } from "@/components/layout/ServiceWorker";
import { WhatsAppFloat } from "@/components/ui/SocialIcons";

export const metadata: Metadata = {
  metadataBase: siteConfig.siteUrl ? new URL(siteConfig.siteUrl) : undefined,
  title: {
    default: "BAREEQ | بريق: أدوات للكافيهات والمطاعم، وفيديو وموشن، وأتمتة",
    template: "%s",
  },
  description: siteConfig.description,
  openGraph: {
    siteName: siteConfig.name,
    locale: "ar_EG",
    type: "website",
    images: [{ url: "/brand/logo-wordmark.png", width: 1200, height: 551, alt: "BAREEQ" }],
  },
  icons: { icon: "/brand/logo-b.png" },
};

export const viewport: Viewport = {
  themeColor: "#07090f",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={`${alexandria.variable} ${plex.variable} ${outfit.variable} ${kufam.variable} ${michroma.variable}`}>
      <body>
        {/* first paint of a visit: the B in the dark, before React loads */}
        <Preloader />
        <Providers>
          <a href="#main" className="skip-link">
            تخطّي إلى المحتوى
          </a>
          {/* the ice-blue fiber beam: fixed behind every page */}
          <FiberBeam />
          <PointerLight />
          <ScrollProgress />
          <Navbar />
          <main id="main">{children}</main>
          <Footer />
          <WhatsAppFloat />
          <OfflineNotice />
          <ServiceWorker />
        </Providers>
      </body>
    </html>
  );
}
