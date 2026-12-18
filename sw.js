const CACHE_NAME = "challenge-bozorg-v4";
const APP_FILES = [
  "/Sheryadet-nare/",
  "/Sheryadet-nare/index.html",
  "/Sheryadet-nare/index-v2.html",
  "/Sheryadet-nare/manifest.json",
  "/Sheryadet-nare/icon-192.png",
  "/Sheryadet-nare/icon-512.png"
];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith("challenge-bozorg-") && key !== CACHE_NAME).map(key => caches.delete(key))
  )).then(() => self.clients.claim()));
});
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith("/Sheryadet-nare/")) return;
  event.respondWith((async () => {
    try {
      const response = await fetch(request);
      if (response && response.ok && response.type !== "opaque") {
        const cache = await caches.open(CACHE_NAME);
        event.waitUntil(cache.put(request, response.clone()));
      }
      return response;
    } catch (error) {
      const cached = await caches.match(request);
      if (cached) return cached;
      if (request.mode === "navigate") {
        const fallback = await caches.match("/Sheryadet-nare/index-v2.html");
        if (fallback) return fallback;
      }
      return new Response("این بخش در حالت آفلاین در دسترس نیست.", {
        status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" }
      });
    }
  })());
});
