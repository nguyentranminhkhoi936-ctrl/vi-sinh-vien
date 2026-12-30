/* =========================================================================
   SERVICE WORKER — Offline Static Cache & PWA Notifications (Ví Sinh Viên)
   ========================================================================= */
const CACHE_NAME = 'vi-sinh-vien-v2';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/theme.css',
  './assets/brand/logo-primary.png',
  './assets/brand/logo-dark.png',
  './assets/brand/icon-192.png',
  './assets/brand/icon-512.png',
  './assets/brand/favicon.png',
  './js/sixJarsService.js',
  './js/utils.js',
  './js/sound.js',
  './js/pet.js',
  './js/notifications.js',
  './js/state.js',
  './js/finance.js',
  './js/ui-helpers.js',
  './js/sample-data.js',
  './js/modals.js',
  './js/views/dashboard.js',
  './js/views/transactions.js',
  './js/views/reports.js',
  './js/views/wallets.js',
  './js/views/social.js',
  './js/views/habits.js',
  './js/views/jars.js',
  './js/views/settings.js',
  './js/app.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const networkFetch = fetch(event.request)
        .then((res) => {
          if (res && res.status === 200 && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      for (const c of clients) {
        if ('focus' in c) return c.focus();
      }
      if (self.clients.openWindow) return self.clients.openWindow('./');
    })
  );
});
