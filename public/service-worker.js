const CACHE_NAME = 'academia-static-v46-covers-r4';
const OFFLINE_PAGE = './offline.html';

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll([
      './',
      './index.html',
      './academia.css', './studio.css', './studio.js', './sekolah.png',
      './lkpd.html',
      './lkpd-asam-basa.html',
      './lkpd-buffer.html',
      './lkpd-hidrolisis.html',
      './lkpd-titrasi.html',
      './lkpd-integration.js',
      './lab-core.js', './lab-ui.css',
      './manifest.webmanifest',
      OFFLINE_PAGE,
      './icons/icon-192.png',
      './icons/icon-512.png'
    ])).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key.startsWith('academia-static-') && key !== CACHE_NAME).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(() => caches.match(OFFLINE_PAGE))
    );
    return;
  }

  const url = new URL(request.url);
  if (url.origin === self.location.origin && !url.search && !request.headers.has('authorization') && /\.(css|js|png|webmanifest)$/.test(url.pathname)) {
    event.respondWith(
      fetch(request).then(response => {
        if (response.ok) {
          const copy = response.clone();
          return caches.open(CACHE_NAME).then(cache => cache.put(request, copy)).catch(()=>{}).then(()=>response);
        }
        return response;
      }).catch(() => caches.match(request))
    );
  }
});



