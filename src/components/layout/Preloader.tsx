/**
 * The opening screen, shown on the first page of a visit.
 *
 * Server-rendered and finished by a tiny inline script, so it is on screen from the very first paint (before
 * React loads) and never waits on hydration. The logo's B sits in the dark with a glint of light crossing it,
 * a hair of ice-blue light fills underneath, and as soon as the page is readable the B lifts and the screen
 * opens. It stays ~0.6s (so it never flashes) and at most ~1.8s, and never waits for images or fonts. Later pages in the same visit skip it. Reduced motion: no glint, a plain fade.
 */
const script = `(function(){
  var el = document.getElementById("bq-preloader");
  if (!el) return;
  var done = false;
  function finish(){
    if (done) return; done = true;
    el.setAttribute("data-state","done");
    try { sessionStorage.setItem("bq-loaded","1"); } catch(e) {}
    setTimeout(function(){ el.setAttribute("data-state","gone"); }, 600);
  }
  try { if (sessionStorage.getItem("bq-loaded")) { el.setAttribute("data-state","gone"); return; } } catch(e) {}
  el.setAttribute("data-state","on");
  var start = Date.now();
  function ready(){ setTimeout(finish, Math.max(0, 600 - (Date.now() - start))); }
  if (document.readyState !== "loading") ready(); else document.addEventListener("DOMContentLoaded", ready, { once: true });
  setTimeout(finish, 1800);
})();`;

export function Preloader() {
  return (
    <>
      <div id="bq-preloader" className="preloader" aria-hidden="true" data-state="off" suppressHydrationWarning>
        <div className="preloader-beam" />
        <div className="preloader-mark">
          {/* eslint-disable-next-line @next/next/no-img-element -- must paint before React loads */}
          <img src="/brand/logo-b-small.webp" alt="" width={360} height={277} className="preloader-logo" fetchPriority="high" />
          {/* the glint: a bar of light, clipped to the logo's own shape */}
          <span className="preloader-glint" />
        </div>
        <div className="preloader-line">
          <span />
        </div>
        <p className="preloader-word">BAREEQ</p>
      </div>
      <script dangerouslySetInnerHTML={{ __html: script }} />
    </>
  );
}
