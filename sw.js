// Bump this version whenever the site is updated, so old caches are cleared
const CACHE_NAME = 'bcc-v3';

const PRECACHE = [
  '/',
  '/about/',
  '/about/consent/',
  '/about/register/',
  '/stats/',
  '/css/main.css',
  '/app.js',
  '/js/main.js',
  '/js/core.js',
  '/js/db.js',
  '/js/register.js',
  '/js/stars.js',
  '/manifest.webmanifest',
  '/favicon.ico',
  '/images/icon_192.png',
  '/images/icon_512.png',
  '/images/drive.jpg',
  '/images/road.jpg',
  '/images/pavement.jpg',
  '/images/carpark.jpg',
  '/images/other.jpg',
  '/images/notparked.jpg',
  '/images/spinner.svg',
  '/images/tick.png',
  '/images/nointernet.PNG',
];

// How long to wait for the network before falling back to the cache (ms)
const NETWORK_TIMEOUT = 3000;

self.addEventListener('install', evt => {
  evt.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', evt => {
  evt.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys
        .filter(key => key !== CACHE_NAME)
        .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', evt => {
  const request = evt.request;
  const url = new URL(request.url);

  // Uploads to Google Apps Script and anything else off-site go straight to the network
  if (request.method !== 'GET' || url.origin !== self.location.origin) {
    return;
  }

  if (request.destination === 'image') {
    evt.respondWith(cacheFirst(request));
  } else {
    evt.respondWith(networkFirst(request));
  }
});

// Images rarely change, so serve them from the cache
function cacheFirst(request) {
  return caches.match(request).then(cached => {
    return cached || fetch(request).then(response => {
      if (response.ok) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
      }
      return response;
    });
  });
}

// Pages, CSS and JS: try the network so updates arrive, fall back to the cache when offline
function networkFirst(request) {
  const network = fetch(request).then(response => {
    if (response.ok) {
      const copy = response.clone();
      caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
    }
    return response;
  });

  const timeout = new Promise(resolve => setTimeout(resolve, NETWORK_TIMEOUT));

  return Promise.race([network, timeout])
    .then(response => response || caches.match(request, { ignoreSearch: true }).then(cached => cached || network))
    .catch(() => caches.match(request, { ignoreSearch: true }).then(cached => cached || network));
}
