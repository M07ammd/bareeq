/**
 * Line icons as SVG path strings on a 48x48 grid. The same strings draw the DOM buttons (<path d>) and the
 * 3D tiles (Path2D on a canvas texture), so the two always match.
 */
export const ICON_PATHS = {
  /** service icons */
  spark:
    "M24 16a8 8 0 1 0 0 16a8 8 0 1 0 0-16M24 4v7M24 37v7M4 24h7M37 24h7M10 10l5 5M33 33l5 5M38 10l-5 5M15 33l-5 5",
  cloche: "M7 34h34M11 34a13 13 0 0 1 26 0M24 17v4M20.5 17h7M5 40h38",
  film: "M10 9h28a5 5 0 0 1 5 5v20a5 5 0 0 1-5 5H10a5 5 0 0 1-5-5V14a5 5 0 0 1 5-5zM20 17l11 7-11 7z",
  cube: "M24 5l17 9.5v19L24 43 7 33.5v-19zM24 24l17-9.5M24 24v19M24 24L7 14.5",
  /** ambient icons that float around without being selectable */
  chat: "M9 10h30a4 4 0 0 1 4 4v15a4 4 0 0 1-4 4H21l-8 7v-7H9a4 4 0 0 1-4-4V14a4 4 0 0 1 4-4zM15 21h18M15 26h11",
  flow: "M10 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8M38 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8M24 32a4 4 0 1 0 0 8a4 4 0 1 0 0-8M14 12h20M12.5 15.5l9.5 17M35.5 15.5L26 32.5",
  star: "M24 5c2 11 8 17 19 19-11 2-17 8-19 19-2-11-8-17-19-19 11-2 17-8 19-19z",
  pin: "M24 44s14-12.5 14-24a14 14 0 1 0-28 0c0 11.5 14 24 14 24zM24 15a5 5 0 1 0 0 10a5 5 0 1 0 0-10",
  wave: "M5 32c6-18 12-18 18-4s12 14 19-8",
  card: "M10 10h28a5 5 0 0 1 5 5v18a5 5 0 0 1-5 5H10a5 5 0 0 1-5-5V15a5 5 0 0 1 5-5zM5 19h38M12 30h9",
} as const;

export type HeroIconKey = keyof typeof ICON_PATHS;

export const AMBIENT_ICONS: HeroIconKey[] = ["chat", "flow", "star", "pin", "wave", "card"];
