import { IBM_Plex_Sans_Arabic, Kufam, Michroma } from "next/font/google";

export const plex = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  variable: "--font-plex",
  display: "swap",
  weight: ["400", "500", "600"],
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
