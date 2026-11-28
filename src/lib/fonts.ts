import { Alexandria, IBM_Plex_Sans_Arabic, Kufam, Michroma, Outfit } from "next/font/google";

export const alexandria = Alexandria({
  subsets: ["arabic", "latin"],
  variable: "--font-alexandria",
  display: "swap",
});

export const plex = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  variable: "--font-plex",
  display: "swap",
  weight: ["300", "400", "500", "600"],
});

export const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

/** hero display face (DESIGN.md): architectural Kufi forms that echo the logo's blade strokes */
export const kufam = Kufam({
  subsets: ["arabic", "latin"],
  variable: "--font-kufam",
  display: "swap",
  weight: ["700", "800"],
});

/** Y2K space-age face for short Latin labels (VOL. 01, English service names, the marquee words) */
export const michroma = Michroma({
  subsets: ["latin"],
  variable: "--font-michroma",
  display: "swap",
  weight: "400",
});
