const CACHE_NAME = 'delivery-roma-v3';

const FILES_TO_CACHE = [
  '/estilos.css',
  '/script.js',
  '/cierre.js',
  '/logo.png'
];

/* ===================== INSTALL ===================== */
self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(FILES_TO_CACHE))
  );
});

/* ===================== ACTIVATE ===================== */
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => {
      return Promise.all(
        keys.filter(key => key !== CACHE_NAME)
            .map(key => caches.delete(key))
      );
    })
  );
  self.clients.claim();
});

/* ===================== FETCH ===================== */
self.addEventListener('fetch', event => {

  /* 🔥 HTML SIEMPRE FRESH (nunca cacheado) */
  if (event.request.mode === 'navigate') {
    event.respondWith(fetch(event.request));
    return;
  }

  /* CSS / JS / IMG → cache-first */
  event.respondWith(
    caches.match(event.request).then(response => {
      return response || fetch(event.request);
    })
  );
});