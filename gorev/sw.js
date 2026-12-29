/* Shopresso Görev — service worker: keeps the app shell, and shows task notifications */
const V = 'gorev-v1';
const API = 'https://shopresso-backend-production.up.railway.app/api/gorev';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(V).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // the app itself: network first, so a new version shows at once; the cache only when offline
  e.respondWith(fetch(e.request).then((r) => {
    const copy = r.clone();
    caches.open(V).then((c) => c.put(e.request, copy)).catch(() => {});
    return r;
  }).catch(() => caches.match(e.request).then((r) => r || caches.match('./'))));
});

async function hex(s) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
}

self.addEventListener('push', (e) => {
  e.waitUntil((async () => {
    let title = 'Shopresso Görev', body = 'Yeni görev var';
    try {
      const sub = await self.registration.pushManager.getSubscription();
      if (sub) {
        const r = await fetch(`${API}/peek/${await hex(sub.endpoint)}`, { cache: 'no-store' });
        const j = await r.json();
        if (j.title) title = j.title;
        if (j.body) body = j.body;
      }
    } catch (_) {}
    const wins = await self.clients.matchAll({ type: 'window' });
    wins.forEach((w) => w.postMessage({ type: 'refresh' }));
    await self.registration.showNotification(title, { body, icon: 'icon-192.png', badge: 'icon-192.png', tag: 'gorev', renotify: true, vibrate: [200, 100, 200] });
  })());
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const w = wins.find((x) => x.url.includes('/gorev/'));
    if (w) return w.focus();
    return self.clients.openWindow('/gorev/');
  })());
});
