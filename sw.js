const V = 'nota-v1';
const SHELL = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const same = new URL(req.url).origin === location.origin;
  const store = res => { if (res && (res.ok || res.type === 'opaque')) { const copy = res.clone(); caches.open(V).then(c => c.put(req, copy)); } return res; };
  if (same) {
    // pages: try the network first so updates arrive, fall back to the saved copy offline
    e.respondWith(fetch(req).then(store).catch(() => caches.match(req).then(r => r || caches.match('./index.html'))));
  } else {
    // fonts and libraries: use the saved copy, refresh it in the background
    e.respondWith(caches.match(req).then(hit => {
      const net = fetch(req).then(store).catch(() => hit);
      return hit || net;
    }));
  }
});
