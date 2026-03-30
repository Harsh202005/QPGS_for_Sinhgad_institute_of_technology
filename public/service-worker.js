// 📱 QPGS Service Worker - Cache-First Strategy for PWA Offline Support
// This SW caches assets and API responses for offline access

const CACHE_NAME = 'qpgs-v1';
const RUNTIME_CACHE = 'qpgs-runtime-v1';

// Assets to precache on install (App Shell)
const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/favicon.ico',
  '/logo192.png',
  '/logo512.png',
];

// Regex patterns for different asset types
const ASSET_PATTERNS = {
  // Static assets - cache aggressively
  static: /\.(js|css|woff2?|ttf|eot|svg|otf)$/i,
  images: /\.(png|jpg|jpeg|gif|webp|ico|svg)$/i,
  // API calls to Firestore/Firebase
  api: /firestore\.googleapis\.com|firebaseio\.com/,
  // External CDN images
  cdn: /cloudinary\.com|images\.unsplash\.com|cdn\./i,
};

// ✅ INSTALL: Precache app shell
self.addEventListener('install', (event) => {
  console.log('📦 Service Worker installing...');
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('📌 Precaching app shell:', PRECACHE_URLS.length, 'assets');
      return cache.addAll(PRECACHE_URLS);
    })
  );
  // Skip waiting - activate immediately
  self.skipWaiting();
});

// ✅ ACTIVATE: Clean up old cache versions
self.addEventListener('activate', (event) => {
  console.log('🧹 Service Worker activating...');
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          // Delete old versions
          if (cacheName !== CACHE_NAME && cacheName !== RUNTIME_CACHE) {
            console.log('🗑️ Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// ✅ FETCH: Cache-first strategy
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests
  if (request.method !== 'GET') {
    return;
  }

  // Skip chrome extensions
  if (url.protocol === 'chrome-extension:') {
    return;
  }

  // Cache-first strategy (return cached version, update in background)
  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      if (cachedResponse) {
        // Return cached response immediately
        // Update cache in background
        if (!isApiCall(url)) {
          updateCacheInBackground(request);
        }
        return cachedResponse;
      }

      // Not in cache, fetch from network
      return fetch(request)
        .then((response) => {
          // Cache successful responses
          if (!response || response.status !== 200 || response.type === 'error') {
            return response;
          }

          // Clone response (can only read once)
          const responseToCache = response.clone();

          // Cache based on request type
          const cacheName = isApiCall(url) ? RUNTIME_CACHE : CACHE_NAME;
          caches.open(cacheName).then((cache) => {
            cache.put(request, responseToCache);
          });

          return response;
        })
        .catch(() => {
          // Network error: return offline page or fallback
          console.warn('❌ Fetch failed for:', request.url);

          // Try to return cached version if available
          return caches.match(request).then((cachedResponse) => {
            if (cachedResponse) {
              return cachedResponse;
            }

            // Return offline page for navigation requests
            if (request.mode === 'navigate') {
              return caches.match('/index.html');
            }

            // Return offline response
            return new Response('Offline - resource not cached', {
              status: 503,
              statusText: 'Service Unavailable',
              headers: new Headers({
                'Content-Type': 'text/plain',
              }),
            });
          });
        });
    })
  );
});

// ✅ UTILITY: Check if URL is an API call
function isApiCall(url) {
  return ASSET_PATTERNS.api.test(url.toString());
}

// ✅ UTILITY: Update cache in background
function updateCacheInBackground(request) {
  return fetch(request)
    .then((response) => {
      if (!response || response.status !== 200) {
        return;
      }

      const responseToCache = response.clone();
      caches.open(RUNTIME_CACHE).then((cache) => {
        cache.put(request, responseToCache);
      });
    })
    .catch(() => {
      // Background update failed, that's okay - we served from cache
    });
}

// 📱 PUSH NOTIFICATIONS: Listen for messages from app
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

console.log('✅ QPGS Service Worker loaded (Cache-First Strategy)');
