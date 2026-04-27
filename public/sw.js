/**
 * Aether Orchestra Service Worker
 * Caches assets for offline support, handles push notifications,
 * background sync, and provides native-like PWA experience.
 */

const CACHE_NAME = 'aether-orchestra-v1';
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/assets/index.css',
  '/assets/index.js',
];

// Install: cache static assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS);
    })
  );
  (self as any).skipWaiting();
});

// Activate: clean old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      );
    })
  );
  (self as any).clients.claim();
});

// Fetch: cache-first strategy for assets, network-first for API
self.addEventListener('fetch', (event) => {
  const { request } = event as any;
  const url = new URL(request.url);

  // API calls: network first, fallback to cache
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/v1/')) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          }
          return response;
        })
        .catch(() => caches.match(request))
    );
    return;
  }

  // Static assets: cache first
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (response.ok && request.method === 'GET') {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
        }
        return response;
      });
    })
  );
});

// Background Sync: retry failed orchestra commands
self.addEventListener('sync', (event: any) => {
  if (event.tag === 'orchestra-retry') {
    event.waitUntil(retryOrchestraCommands());
  }
});

// Push Notifications: agent heartbeat alerts
self.addEventListener('push', (event: any) => {
  const data = event.data?.json() || {};
  event.waitUntil(
    (self as any).registration.showNotification(data.title || 'Aether Orchestra', {
      body: data.body || 'Your agents are working...',
      icon: '/icons/icon-192.png',
      badge: '/icons/badge-72.png',
      tag: data.tag || 'orchestra-update',
      requireInteraction: data.urgent || false,
      vibrate: data.urgent ? [100, 50, 100] : [50],
      data: data.payload || {},
      actions: data.actions || [
        { action: 'open', title: 'Open' },
        { action: 'dismiss', title: 'Dismiss' },
      ],
    })
  );
});

self.addEventListener('notificationclick', (event: any) => {
  event.notification.close();
  if (event.action === 'open' || !event.action) {
    event.waitUntil(
      (self as any).clients.openWindow('/?view=orchestra_live')
    );
  }
});

async function retryOrchestraCommands() {
  // Retrieve failed commands from IndexedDB and retry
  // Implementation would connect to OpenClaw gateway
  console.log('[SW] Retrying orchestra commands...');
}
