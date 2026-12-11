const CACHE_NAME = 'komal-ent-turbo-v220';
const ALL_PAGES = [
  './',
  './index.html',
  './sales.html',
  './Purchase.html',
  './stock.html',
  './overview.html',
  './s.html',
  './statement-view.html',
  './statement-view.css',
  './record.html',
  './analytics.html',
  './contacts.html',
  './contacts.css',
  './Purchase History.html',
  './Purchase.css',
  './mobile.css',
  './security.js',
  './cloud-sync.js',
  './manifest.json',
  './logo.jpg'
];

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache =>
      Promise.allSettled(ALL_PAGES.map(url => cache.add(url)))
    )
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const url = event.request.url;
  if (url.includes('firebase') || event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then(cached => {
      const bgUpdate = fetch(event.request).then(res => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then(c => c.put(event.request, copy));
        }
        return res;
      }).catch(() => cached);

      return cached || bgUpdate;
    })
  );
});
