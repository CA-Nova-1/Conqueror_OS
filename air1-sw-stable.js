/* CA Final AIR-1 Battlefield PWA service worker — install ready, stable, no refresh loop. */
const AIR1_VERSION = 'ca-final-air1-battlefield-pwa-install-ready-20260616-v6';
const AIR1_CACHE = 'ca-final-air1-battlefield-' + AIR1_VERSION;
const CORE_ASSETS = [
  './',
  './index.html',
  './CA_Final_AIR1_Battlefield_PWA_INSTALL_READY_FINAL.html',
  './manifest.json',
  './manifest.webmanifest',
  './apple-touch-icon.png',
  './favicon-32.png',
  './favicon.ico',
  './icon-192.png',
  './icon-512.png',
  './icons/icon-48.png',
  './icons/icon-72.png',
  './icons/icon-96.png',
  './icons/icon-128.png',
  './icons/icon-144.png',
  './icons/icon-152.png',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/maskable-192.png',
  './icons/icon-384.png',
  './icons/icon-512.png',
  './icons/maskable-512.png'
];

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(caches.open(AIR1_CACHE).then(cache => cache.addAll(CORE_ASSETS).catch(() => undefined)));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.map(key => {
      if (key !== AIR1_CACHE && /air1|ca[-_ ]?final|battlefield|command[-_ ]?study|study[-_ ]?os|precache|old/i.test(key)) {
        return caches.delete(key).catch(() => undefined);
      }
    }));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const fresh = await fetch(req, { cache: 'no-store' });
        const cache = await caches.open(AIR1_CACHE);
        cache.put('./index.html', fresh.clone()).catch(() => undefined);
        return fresh;
      } catch (e) {
        return (await caches.match('./index.html')) || (await caches.match('./CA_Final_AIR1_Battlefield_PWA_INSTALL_READY_FINAL.html')) || Response.error();
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cached = await caches.match(req);
    if (cached) return cached;
    try {
      const fresh = await fetch(req);
      if (fresh && fresh.ok) {
        const cache = await caches.open(AIR1_CACHE);
        cache.put(req, fresh.clone()).catch(() => undefined);
      }
      return fresh;
    } catch (e) {
      return cached || Response.error();
    }
  })());
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil((async () => {
    const all = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of all) { if ('focus' in client) return client.focus(); }
    if (clients.openWindow) return clients.openWindow('./index.html#time');
  })());
});
