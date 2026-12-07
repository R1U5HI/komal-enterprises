const CACHE_NAME = 'komal-ent-hybrid-v96';
const APP_ASSETS = [
  './',
  './index.html',
  './sales.html',
  './Purchase.html',
  './sales history.html',
  './Purchase History.html',
  './stock.html',
  './contacts.html',
  './s.html',
  './statement-view.html',
  './record.html',
  './overview.html',
  './analytics.html',
  './style.css',
  './mobile.css',
  './sales.css',
  './Purchase.css',
  './contacts.css',
  './statement-view.css',
  './security.js',
  './shortcuts.js',
  './undo.js',
  './cloud-sync.js',
  './html2pdf.bundle.min.js',
  './logo.png.jpg',
  './logo.jpg',
  './manifest.json'
];

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache =>
      Promise.allSettled(APP_ASSETS.map(url => cache.add(url).catch(() => {})))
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
  if (event.request.method !== 'GET') return;

  if (event.request.url.includes('firebase') || event.request.url.includes('googleapis')) {
    return;
  }

  event.respondWith(
    fetch(event.request, { cache: 'no-store' })
      .then(networkResp => {
        if (networkResp && networkResp.status === 200) {
          const copy = networkResp.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
        }
        return networkResp;
      })
      .catch(() => {
        return caches.match(event.request, { ignoreSearch: true }).then(cached => {
          return cached || caches.match('./index.html');
        });
      })
  );
});
