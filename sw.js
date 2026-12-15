// Network first, so new versions show up right away; falls back to the saved copy offline.
const CACHE = 'savage-bastard-v6';
const FILES = ['./', './index.html', './game.js', './poster.jpg', './manifest.json', './icon-192.png', './icon-512.png', './jerry.webp', './mustache.webp', './youngjimmy.webp'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const fresh = new URL(e.request.url).origin === location.origin ? fetch(e.request.url, { cache: 'no-cache' }) : fetch(e.request);
  e.respondWith(fresh.then(r => {
    const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r;
  }).catch(() => caches.match(e.request)));
});
