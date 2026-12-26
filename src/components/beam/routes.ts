import { place } from "./place";
import type { Dot, Route } from "./ribbon";

/** Finds an element of the page and where it stands on it. */
function at(selector: string) {
  const el = document.querySelector<HTMLElement>(selector);
  return el && place(el);
}

/** The way of the ribbon through the home page. Few, wide bends, and it only ever goes down. In the section about how
    we work it is the light of that section (sections/steps): the ribbon runs into its tangle, and goes on from its beam. */
export function homeRoute(): Route {
  const W = document.documentElement.clientWidth;
  const need = { stage: at(".core-stage"), show: at("#services-stage"), scene: at(".svc-stage"), films: at("#showcase-title"), film: at("#showcase"), about: at("#about-title"), pillars: at("#about-pillars"), process: at(".steps"), list: at("#process-steps"), star: at("#end-star") };
  for (const [name, found] of Object.entries(need)) if (!found) throw new Error(`the ribbon has no ${name}`);
  const { stage, show, scene, films, film, about, pillars, process, list, star } = need as { [K in keyof typeof need]: NonNullable<(typeof need)[K]> };
  const wide = W >= 1000 && window.innerWidth > window.innerHeight;
  const k = wide ? parseFloat(getComputedStyle(document.documentElement).fontSize) / 16 : Math.min(1, 0.55 + W / 1800);
  const P = (x: number, y: number, w: number, light: number): Dot => [x * W, y, w * k, light];
  const pools: Route["pools"] = [
    [W * (wide ? 0.3 : 0.5), stage.mid, Math.max(W * 0.5, 420), 0.24],
    // behind the service on the stage
    [W / 2, scene.top + (scene.bottom - scene.top) * (wide ? 0.4 : 0.5), Math.max(W * (wide ? 0.42 : 0.7), 360), 0.36],
    [W / 2, pillars.mid, Math.max(W * 0.5, 420), 0.26],
    [W / 2, process.mid - 40, Math.max(W * 0.5, 420), 0.24],
    [W / 2, star.mid + 120, Math.max(W * 0.5, 420), 0.27],
  ];
  /** Into the tip of the star. */
  const end: Dot[] = [P(0.498, star.top - 8, 11, 1), P(0.4995, star.top + 50, 3, 1), P(0.5, star.mid, 1, 1)];
  if (wide) {
    const high = show.bottom - show.top;
    /** A point of the stage: its height in parts of the stage, its width for a stage 900 high. */
    const S = (x: number, y: number, w: number, light: number): Dot => [x * W, show.top + y * high, (w * high) / 900, light * 0.9];
    /** A point between the steps and the star: how far down it is, from 0 to 1. */
    const D = (x: number, y: number, w: number, light: number) => P(x, list.bottom + (star.top - list.bottom) * y, w, light);
    /** The measure of the story sections (--u in globals.css), and how high the beam runs. */
    const band = at(".steps-band")!;
    const u = (band.bottom - band.top) / 20;
    const beam = band.mid;
    /** On a narrow window the steps reach the edges, so the light beside them moves out by this much. */
    const out = Math.max(0, (98 * u) / W - 1);
    return {
      zoom: k,
      pools,
      points: [
        // the opening: down behind the board
        P(0.345, -160, 62, 1.25), P(0.34, 60, 66, 1.25), P(0.305, stage.top + 90, 78, 1.2), P(0.23, stage.mid + 50, 92, 1.15), P(0.125, stage.bottom - 10, 96, 1.05),
        // one bend, and it hangs behind the services and leaves on the right
        S(0.06, 0.14, 84, 0.95), S(0.075, 0.33, 72, 0.9), S(0.19, 0.5, 66, 0.85), S(0.37, 0.595, 74, 1), S(0.55, 0.605, 78, 1), S(0.73, 0.55, 72, 0.95), S(0.89, 0.47, 62, 0.8), S(1.04, 0.42, 64, 0.85), S(1.15, 0.5, 66, 0.8),
        // down the right side, past the films and the words about us
        S(1.14, 0.86, 68, 0.8), P(1.05, films.top - 20, 72, 0.85), P(0.995, film.top + 120, 74, 0.9), P(0.985, film.mid + 60, 74, 0.9), P(0.99, film.bottom, 74, 0.9), P(0.985 + out / 2, about.bottom + 40, 74, 0.9),
        P(0.99 + out / 2, pillars.mid, 72, 0.9), P(0.985 + out / 2, pillars.bottom - 40, 60, 0.95), P(1.0, (pillars.bottom + process.top) / 2 + 60, 48, 0.95), P(1.05, beam - 13 * u, 40, 0.8), P(1.2, beam - 8 * u, 40, 0),
        // out of the beam on the left, down the side and into the star
        P(-0.25, beam, 40, 0), P(-0.06, beam + 3 * u, 14, 0.9), P(0.0, list.top - 2 * u, 40, 0.95), P(0.035 - out, list.mid, 66, 0.95), P(0.065 - out, list.bottom, 70, 0.95), D(0.16, 0.36, 60, 1), D(0.3, 0.63, 46, 1), D(0.42, 0.78, 28, 1), ...end,
      ],
    };
  }
  const high = scene.bottom - scene.top;
  const disc = document.querySelector("#process-steps .chrome-disc")!.getBoundingClientRect();
  const exit = (disc.left + disc.width / 2) / W;
  return {
    zoom: k,
    pools,
    points: [
      // the opening: down the left side, then behind the board
      P(0.15, -140, 50, 1.3), P(0.05, 90, 50, 1.3), P(-0.03, stage.top - 210, 52, 1.2), P(0.04, stage.top - 40, 62, 1.2), P(0.32, stage.top + 90, 68, 1.2), P(0.68, stage.mid + 40, 70, 1.15), P(1.0, stage.bottom - 60, 66, 1),
      // back once behind the service
      P(1.2, stage.bottom + 90, 60, 0.85), P(1.2, show.top + 90, 60, 0.8), P(1.02, scene.top + high * 0.14, 58, 0.9), P(0.68, scene.top + high * 0.4, 58, 0.95), P(0.3, scene.top + high * 0.62, 58, 0.95), P(0.0, scene.top + high * 0.88, 56, 0.85),
      // down the left side, past the films and the words about us
      P(-0.12, scene.bottom + 150, 56, 0.8), P(-0.1, films.top - 60, 58, 0.85), P(-0.03, films.bottom + 20, 60, 0.9), P(-0.02, film.mid, 60, 0.85), P(-0.05, about.top - 60, 56, 0.9), P(-0.07, about.bottom + 40, 56, 0.9),
      // past the three models, and across between the two sections into the tangle on the right
      P(-0.03, pillars.top + 60, 52, 0.9), P(-0.02, pillars.mid, 52, 0.9), P(-0.05, pillars.bottom - 60, 44, 0.9), P(0.12, pillars.bottom + 34, 30, 0.9), P(0.62, process.top + 6, 26, 0.9), P(1.02, process.top + 60, 26, 0.8), P(1.25, process.top + 150, 26, 0),
      // out of the beam under the last number, and into the star
      P(1.25, process.bottom - 360, 5, 0), P(exit, process.bottom - 240, 4, 0), P(exit, process.bottom - 120, 4, 0), P(exit, process.bottom - 30, 5, 0.7), P(exit, process.bottom + 34, 8, 1), P(exit - 0.07, star.top - 84, 18, 1), P(0.62, star.top - 46, 18, 1), ...end,
    ],
  };
}

/** The way through a service page that opens on the stage: once behind the service, then down the edge beside the text. */
export function serviceRoute(): Route {
  const W = document.documentElement.clientWidth;
  const [open, cta] = [at(".solo"), at("#cta-title")];
  if (!open || !cta) throw new Error("the ribbon has no opening or no end");
  const wide = W >= 1000 && window.innerWidth > window.innerHeight;
  const k = wide ? parseFloat(getComputedStyle(document.documentElement).fontSize) / 16 : Math.min(1, 0.55 + W / 1800);
  const h = open.bottom - open.top;
  /** A point of the opening, its height in parts of it. */
  const O = (x: number, y: number, w: number, light: number): Dot => [x * W, open.top + y * h, w * k, light];
  const P = (x: number, y: number, w: number, light: number): Dot => [x * W, y, w * k, light];
  /** Down to the end of the page, leaning in and out a little. */
  const long = cta.bottom - open.bottom;
  const parts = Math.max(2, Math.round(long / 900));
  const down = (x: number, lean: number, w: number, light: number) => Array.from({ length: parts }, (_, i) => P(x + (i % 2 ? lean : 0), open.bottom + (long * (i + 1)) / parts, w, light));
  const pools: Route["pools"] = [[W * (wide ? 0.36 : 0.5), open.top + h * (wide ? 0.5 : 0.36), Math.max(W * 0.5, 380), 0.4]];
  for (let i = 1; i <= parts; i++) pools.push([W * (i % 2 ? 0.62 : 0.4), open.bottom + (long * (i - 0.4)) / parts, Math.max(W * 0.5, 420), 0.2]);
  return {
    zoom: k,
    pools,
    points: wide
      ? [O(0.045, -0.16, 70, 1.15), O(0.04, 0.05, 74, 1.15), O(0.055, 0.3, 76, 1.1), O(0.2, 0.58, 74, 1.05), O(0.48, 0.63, 74, 1), O(0.76, 0.37, 72, 0.85), O(0.97, 0.49, 70, 0.75), O(0.995, 0.86, 68, 0.7), ...down(1, 0.012, 66, 0.5), P(1.12, cta.bottom + 500, 66, 0.5)]
      : [O(0.05, -0.08, 46, 1.2), O(0.0, 0.1, 46, 1.2), O(0.1, 0.36, 48, 1.1), O(0.5, 0.49, 48, 1), O(0.93, 0.53, 46, 0.85), O(1.08, 0.68, 40, 0.75), O(1.07, 0.95, 40, 0.65), ...down(1.07, 0.015, 40, 0.6), P(1.3, cta.bottom + 420, 40, 0.6)],
  };
}

/** The way through the page about us: behind the star while its halves meet, then down beside the promises to the last question. */
export function aboutRoute(): Route {
  const W = document.documentElement.clientWidth;
  const vh = window.innerHeight;
  const [star, deal, meet] = [at(".halves"), at(".deal"), at(".meet")];
  if (!star || !deal || !meet) throw new Error("the ribbon has no star, no promises or no end");
  const wide = W >= 1000 && W > vh;
  const k = wide ? parseFloat(getComputedStyle(document.documentElement).fontSize) / 16 : Math.min(1, 0.55 + W / 1800);
  const P = (x: number, y: number, w: number, light: number): Dot => [x * W, y, w * k, light];
  const S = (x: number, y: number, w: number, light: number) => P(x, star.top + (star.bottom - star.top) * y, w, light);
  const D = (x: number, y: number, w: number, light: number) => P(x, deal.top + (deal.bottom - deal.top) * y, w, light);
  const pools: Route["pools"] = [
    [W / 2, star.top + vh * 0.55, Math.max(W * 0.46, 380), 0.36],
    [W / 2, star.bottom - vh * 0.45, Math.max(W * 0.46, 380), 0.36],
    [W * 0.3, deal.mid, Math.max(W * 0.5, 420), 0.2],
    [W / 2, meet.mid, Math.max(W * 0.5, 420), 0.3],
  ];
  return {
    zoom: k,
    pools,
    points: wide
      ? [S(0.95, -0.1, 62, 1.1), S(0.945, 0.03, 62, 1.1), S(0.87, 0.115, 64, 1), S(0.6, 0.185, 72, 0.95), S(0.4, 0.3, 74, 0.95), S(0.29, 0.41, 74, 1), S(0.09, 0.52, 74, 1), S(0.03, 0.68, 74, 0.95), S(0.055, 0.84, 74, 0.95), S(0.02, 0.97, 72, 0.9), D(0.03, 0.3, 70, 0.9), D(0.05, 0.62, 66, 0.9), D(0.16, 0.9, 58, 0.9), P(0.45, meet.top + 40, 44, 0.9), P(0.78, meet.top + 60, 48, 0.9), P(0.96, meet.mid - 60, 54, 0.9), P(1.1, meet.bottom, 60, 0.8)]
      : [S(-0.04, -0.06, 46, 1.1), S(-0.02, 0.06, 46, 1.1), S(0.16, 0.145, 46, 0.95), S(0.5, 0.2, 46, 0.95), S(0.86, 0.255, 46, 0.9), S(1.1, 0.35, 44, 0.85), S(1.12, 0.6, 44, 0.8), S(1.1, 0.86, 44, 0.8), P(0.8, deal.top - 30, 34, 0.85), P(0.25, deal.top + 14, 34, 0.85), D(-0.05, 0.2, 42, 0.8), D(-0.06, 0.75, 44, 0.8), P(0.3, meet.top - 10, 32, 0.85), P(0.85, meet.top + 40, 34, 0.85), P(1.12, meet.mid, 40, 0.8)],
  };
}

/** The way through the contact page: in from the side, behind the two bubbles, then under the form and out. */
export function contactRoute(): Route {
  const W = document.documentElement.clientWidth;
  const vh = window.innerHeight;
  const [talk, scene, form] = [at(".talk"), at(".talk-scene"), at(".talk-form")];
  if (!talk || !scene || !form) throw new Error("the ribbon has no bubbles or no form");
  const wide = W >= 1000 && W > vh;
  const k = wide ? parseFloat(getComputedStyle(document.documentElement).fontSize) / 16 : Math.min(1, 0.55 + W / 1800);
  const P = (x: number, y: number, w: number, light: number): Dot => [x * W, y, w * k, light];
  const end = talk.bottom;
  return {
    zoom: k,
    pools: [
      [W * (wide ? 0.73 : 0.5), scene.mid, Math.max(W * 0.36, 300), 0.36],
      [W * (wide ? 0.3 : 0.5), form.mid, Math.max(W * 0.42, 380), 0.24],
    ],
    points: wide
      ? [P(1.03, -70, 60, 1.1), P(1.0, 60, 64, 1.1), P(0.965, scene.top - 40, 68, 1), P(0.87, scene.mid - 60, 74, 1), P(0.72, scene.mid + 50, 76, 0.95), P(0.57, scene.bottom - 20, 72, 0.95), P(0.42, end - 90, 64, 0.95), P(0.2, end - 40, 58, 0.9), P(-0.08, end - 110, 60, 0.85)]
      : [P(-0.06, -50, 42, 1.1), P(-0.04, scene.top - 90, 42, 1.1), P(0.12, scene.top + 10, 44, 0.95), P(0.5, scene.mid + 10, 44, 0.95), P(0.88, scene.bottom - 50, 44, 0.9), P(1.2, form.top + 90, 42, 0.85), P(1.3, form.mid, 42, 0.8), P(1.14, form.bottom - 40, 42, 0.8), P(0.78, end - 70, 38, 0.9), P(0.3, end - 20, 38, 0.9), P(-0.12, end - 70, 42, 0.8)],
  };
}
