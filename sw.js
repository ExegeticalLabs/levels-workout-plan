// Body-for-LIFE Tracker — Service Worker
// Caches the app for full offline use (gym basements, airplane mode, etc.)

var CACHE_NAME = 'bfl-tracker-v1';
var URLS_TO_CACHE = [
  '/levels-workout-plan/',
  '/levels-workout-plan/index.html',
  '/levels-workout-plan/manifest.json',
  'https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;600;700&display=swap'
];

// Install: cache everything
self.addEventListener('install', function(event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function(cache) {
      return cache.addAll(URLS_TO_CACHE);
    })
  );
  self.skipWaiting();
});

// Activate: clean up old caches when version changes
self.addEventListener('activate', function(event) {
  event.waitUntil(
    caches.keys().then(function(names) {
      return Promise.all(
        names.filter(function(name) { return name !== CACHE_NAME; })
             .map(function(name) { return caches.delete(name); })
      );
    })
  );
  self.clients.claim();
});

// Fetch: serve from cache first, fall back to network
// If network succeeds, update the cache for next time
self.addEventListener('fetch', function(event) {
  event.respondWith(
    caches.match(event.request).then(function(cached) {
      var fetchPromise = fetch(event.request).then(function(response) {
        // Only cache successful same-origin or CORS requests
        if (response && response.status === 200) {
          var responseClone = response.clone();
          caches.open(CACHE_NAME).then(function(cache) {
            cache.put(event.request, responseClone);
          });
        }
        return response;
      }).catch(function() {
        // Network failed — that's fine, we have the cache
      });
      // Return cached version immediately, update in background
      return cached || fetchPromise;
    })
  );
});
