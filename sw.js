// Coffer offline shell: the app's own files are cached so it opens instantly; prices and your
// trades always come fresh from the network and are never cached here.
const CACHE = 'gpe-v24';
const SHELL = ['./', 'index.html', 'app.css', 'engine.js', 'sync.js', 'howto.js', 'night.js', 'app.js', 'data/recipes.json', 'manifest.webmanifest',
  'icons/icon-192.png', 'icons/apple-touch-icon.png', 'icons/favicon.png', 'icons/logo-coin.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;   // price feed, ntfy, fonts: straight to the network
  // network first so updates show at once; the cached copy is the fallback when offline
  // no-cache: always ask the server if a file changed (GitHub lets phones reuse files for 10 minutes otherwise)
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then((r) => { const cp = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, cp)); return r; })
    .catch(() => caches.match(e.request).then((m) => m || caches.match('index.html'))));
});
