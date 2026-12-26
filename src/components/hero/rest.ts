/**
 * Lets the page breathe between two pieces of heavy work: taps, scrolling and painting go first, then the work
 * goes on.
 */
export const rest = () => new Promise<void>((go) => setTimeout(go, 0));

/** Runs `work` when the page has loaded and has a quiet moment. Returns a way to call it off. */
export function whenQuiet(work: () => void) {
  let idle = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const ask = () => {
    // Safari has no requestIdleCallback
    if ("requestIdleCallback" in window) idle = window.requestIdleCallback(work, { timeout: 1200 });
    else timer = setTimeout(work, 200);
  };
  if (document.readyState === "complete") ask();
  else window.addEventListener("load", ask, { once: true });
  return () => {
    window.removeEventListener("load", ask);
    clearTimeout(timer);
    if (idle) window.cancelIdleCallback(idle);
  };
}
