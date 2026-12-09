// service-worker.js for /Joanne_trips/
// Cache-first for app shell; network fallback for everything else
const CACHE_NAME = 'joanne-trips-pwa-v1';
const ASSETS = [
  "/Joanne_trips/",
  "/Joanne_trips/index.html",
  "/Joanne_trips/prague/index.html",
  "/Joanne_trips/assets/style.css",
  "/Joanne_trips/assets/icons/favicon-32.png",
  "/Joanne_trips/assets/icons/apple-touch-180.png",
  "/Joanne_trips/assets/icons/icon-192.png",
  "/Joanne_trips/assets/icons/icon-512.png",
  "/Joanne_trips/assets/icons/icon-192-maskable.png",
  "/Joanne_trips/assets/icons/icon-512-maskable.png",
  "/Joanne_trips/assets/images/thumbs/prague.jpg",
  "/Joanne_trips/assets/images/thumbs/coming-soon.jpg",
  "/Joanne_trips/assets/images/backgrounds/home-page-background.jpg",
  "/Joanne_trips/assets/images/backgrounds/prague-page-background.jpg"
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.map(k => (k === CACHE_NAME ? null : caches.delete(k)))
    ))
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  const req = event.request;

  // Only handle GET requests
  if (req.method !== 'GET') return;

  event.respondWith(
    caches.match(req).then(cached => {
      if (cached) return cached;

      return fetch(req).then(res => {
        // Cache same-origin navigations and assets dynamically
        try {
          const url = new URL(req.url);
          const sameOrigin = self.location.origin === url.origin;
          const cacheableDest = ['document', 'style', 'script', 'image'].includes(req.destination);

          if (sameOrigin && (req.mode === 'navigate' || cacheableDest)) {
            const resClone = res.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(req, resClone));
          }
        } catch (e) {}

        return res;
      }).catch(() => caches.match("/Joanne_trips/index.html"));
    })
  );
});
