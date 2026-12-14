const CACHE_NAME = 'joanne-trips-pwa-v7';
const BASE_PATH = '/Joanne_trips';

const ASSETS_TO_CACHE = [
  `${BASE_PATH}/`,
  `${BASE_PATH}/index.html`,
  `${BASE_PATH}/prague/index.html`,
  `${BASE_PATH}/prague/days.html`,
  `${BASE_PATH}/assets/style.css`,
  `${BASE_PATH}/manifest.webmanifest`,
  `${BASE_PATH}/assets/images/backgrounds/home-page-background.jpg`,
  `${BASE_PATH}/assets/images/backgrounds/prague-page-background.jpg`,
  `${BASE_PATH}/assets/images/thumbs/prague.jpg`,
  `${BASE_PATH}/assets/images/prague/day1.jpg`,
  `${BASE_PATH}/assets/images/prague/day2.jpg`,
  `${BASE_PATH}/assets/images/prague/day3.jpg`,
  `${BASE_PATH}/assets/images/prague/day4.jpg`,
  `${BASE_PATH}/assets/images/prague/day5.jpg`,
  `${BASE_PATH}/assets/images/prague/day6.jpg`,
  `${BASE_PATH}/assets/images/prague/day7.jpg`
];

// Install: cache core pages, stylesheet, manifest, and key images
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE))
  );
  self.skipWaiting();
});

// Activate: remove old cache versions so updates take effect
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// Fetch: network-first for HTML/CSS so edits show up quickly, cache fallback offline
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  const isDocumentOrStyle =
    event.request.mode === 'navigate' ||
    event.request.destination === 'document' ||
    event.request.destination === 'style' ||
    url.pathname.endsWith('.html') ||
    url.pathname.endsWith('.css');

  if (isDocumentOrStyle) {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => caches.match(event.request))
    );
    return;
  }

  // Cache-first for images and static assets
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;

      return fetch(event.request).then((response) => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      });
    })
  );
});

