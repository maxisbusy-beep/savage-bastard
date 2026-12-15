// Network first, so new versions show up right away; falls back to the saved copy offline.
const CACHE = 'savage-bastard-v4';
const FILES = ['./', './index.html', './game.js', './poster.jpg', './manifest.json', './icon-192.png', './icon-512.png', './jerry.webp', './mustache.webp', './youngjimmy.webp'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', e => {
  e.respondWith(fetch(e.request).then(r => {
    const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r;
  }).catch(() => caches.match(e.request)));
});
