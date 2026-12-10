const CACHE_NAME = 'ayondev-pwa-v5';
const RUNTIME_CACHE = 'ayondev-runtime-v5';
const MAX_CACHED_BUILD_ASSET_BYTES = 600_000;

function shouldCacheBuildAsset(response) {
    if (!response || response.status !== 200) {
        return false;
    }

    const contentType = response.headers.get('content-type') || '';
    const contentLength = Number(response.headers.get('content-length') || 0);
    const isCodeAsset = /javascript|text\/css|font/i.test(contentType);

    return isCodeAsset && contentLength > 0 && contentLength <= MAX_CACHED_BUILD_ASSET_BYTES;
}

// Critical core assets to pre-cache on install
const PRECACHE_ASSETS = [
    '/',
    '/offline.html',
    '/manifest.webmanifest',
    '/icons/icon-192x192.png',
    '/icons/icon-512x512.png',
    '/icons/apple-touch-icon.png',
    '/icons/icon.svg',
    '/images/ayondev.jpeg',
];

// Service Worker Installation
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return cache.addAll(PRECACHE_ASSETS).catch((err) => {
                console.warn('[PWA SW] Precache warning:', err);
            });
        }).then(() => self.skipWaiting())
    );
});

// Service Worker Activation & Cache Cleanup
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames
                    .filter((name) => name !== CACHE_NAME && name !== RUNTIME_CACHE)
                    .map((name) => caches.delete(name))
            );
        }).then(() => self.clients.claim())
    );
});

// Fetch Interception Strategy
self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);

    // Skip non-GET requests and browser-extension requests
    if (request.method !== 'GET' || !url.protocol.startsWith('http')) {
        return;
    }

    const isGoogleFonts =
        url.hostname === 'fonts.googleapis.com' ||
        url.hostname === 'fonts.gstatic.com';

    // Never intercept cross-origin requests (such as Vite dev server on :5173) other than fonts
    if (url.origin !== self.location.origin && !isGoogleFonts) {
        return;
    }

    // Never intercept Vite HMR / module dev endpoints
    if (
        url.pathname.startsWith('/@vite') ||
        url.pathname.startsWith('/@react-refresh') ||
        url.pathname.startsWith('/resources/') ||
        url.pathname.startsWith('/node_modules/')
    ) {
        return;
    }

    // Keep authenticated and token-bearing pages out of Cache Storage.
    const privatePaths = [
        '/admin',
        '/login',
        '/logout',
        '/forgot-password',
        '/reset-password',
        '/two-factor-challenge',
    ];
    if (privatePaths.some((path) => url.pathname === path || url.pathname.startsWith(`${path}/`))) {
        return;
    }

    // 1. Navigation requests (HTML pages)
    if (request.mode === 'navigate') {
        event.respondWith(
            fetch(request)
                .then((networkResponse) => {
                    // Update runtime cache with the latest page version
                    if (networkResponse.status === 200) {
                        const copy = networkResponse.clone();
                        caches.open(RUNTIME_CACHE).then((cache) => {
                            cache.put(request, copy);
                        });
                    }
                    return networkResponse;
                })
                .catch(() => {
                    // If network fails, serve cached page or offline fallback
                    return caches.match(request).then((cachedResponse) => {
                        return cachedResponse || caches.match('/offline.html');
                    });
                })
        );
        return;
    }

    // 2. Build output: network-first so a new deployment is picked up
    //    immediately, falling back to the cached bundle only when offline.
    if (url.pathname.startsWith('/build/')) {
        event.respondWith(
            fetch(request)
                .then((response) => {
                    if (shouldCacheBuildAsset(response)) {
                        const copy = response.clone();
                        caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
                    }
                    return response;
                })
                .catch(() => caches.match(request))
        );
        return;
    }

    // 3. Media and fonts: cache-first with background revalidation.
    const isStaticAsset =
        url.pathname.startsWith('/icons/') ||
        url.pathname.startsWith('/images/') ||
        url.pathname.startsWith('/fonts/') ||
        url.pathname.startsWith('/uploads/portfolio-thumbnails/') ||
        url.hostname.includes('fonts.googleapis.com') ||
        url.hostname.includes('fonts.gstatic.com');

    if (isStaticAsset) {
        event.respondWith(
            caches.match(request).then((cached) => {
                if (cached) {
                    fetch(request).then((fresh) => {
                        if (fresh && fresh.status === 200) {
                            caches.open(CACHE_NAME).then((cache) => cache.put(request, fresh));
                        }
                    }).catch(() => {});
                    return cached;
                }

                // If not in cache, fetch and store
                return fetch(request).then((response) => {
                    if (response.status === 200) {
                        const copy = response.clone();
                        caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
                    }
                    return response;
                });
            })
        );
        return;
    }

    // 4. Default network-first for other GET requests
    event.respondWith(
        fetch(request).catch(() => caches.match(request))
    );
});
