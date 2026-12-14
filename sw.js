
const CACHE_NAME = "challenge-bozorg-v3";

const APP_FILES = [
  "/Sheryadet-nare/",
  "/Sheryadet-nare/index.html",
  "/Sheryadet-nare/index-v2.html",
  "/Sheryadet-nare/manifest.json",
  "/Sheryadet-nare/icon-192.png",
  "/Sheryadet-nare/icon-512.png"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_FILES))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(key => key !== CACHE_NAME)
          .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request).then(response => {
      if (response && response.ok) {
        const copy = response.clone();
        caches.open(CACHE_NAME)
          .then(cache => cache.put(event.request, copy));
      }
      return response;
    }).catch(() =>
      caches.match(event.request).then(cached =>
        cached || caches.match("/Sheryadet-nare/index-v2.html")
      )
    )
  );
});
