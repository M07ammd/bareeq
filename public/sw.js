/*
 * BAREEQ service worker: offline fallback only.
 * Pages always come from the network; if the network is gone, the visitor gets /offline.html (branded) instead
 * of the browser's error page. Nothing else is cached, so deploys are never stuck behind a stale cache.
 */
const CACHE = "bareeq-offline-v1";
const OFFLINE_ASSETS = ["/offline.html", "/brand/logo-b.webp"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(OFFLINE_ASSETS)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("bareeq-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  // page navigations: network first, branded offline page when that fails
  if (req.mode === "navigate") {
    event.respondWith(fetch(req).catch(() => caches.match("/offline.html")));
    return;
  }

  // the offline page's own logo, when offline
  const url = new URL(req.url);
  if (url.origin === self.location.origin && OFFLINE_ASSETS.includes(url.pathname)) {
    event.respondWith(fetch(req).catch(() => caches.match(url.pathname)));
  }
});
