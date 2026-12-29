// Coffer offline shell: the app's own files are cached so it opens instantly; prices and your
// trades always come fresh from the network and are never cached here.
const CACHE = 'gpe-v76';
const SHELL = ['./', 'index.html', 'app.css', 'engine.js', 'sync.js', 'howto.js', 'night.js', 'app.js', 'simple.js', 'ask.js', 'advice.js', 'desk.css', 'desk.js', 'data/recipes.json', 'manifest.webmanifest',
  'icons/icon-192.png', 'icons/apple-touch-icon.png', 'icons/favicon.png', 'icons/logo-coin.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  // v71: other apps live on this same web address. Only Coffer's own old copies are removed, never theirs.
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => /^gpe-v\d+$/.test(k) && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;   // price feed, ntfy, fonts: straight to the network
  // network first so updates show at once; the cached copy is the fallback when offline
  // no-cache: always ask the server if a file changed (GitHub lets phones reuse files for 10 minutes otherwise)
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then((r) => { const cp = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, cp)); return r; })
    .catch(() => caches.open(CACHE).then((c) => c.match(e.request).then((m) => m || c.match('index.html')))));
});
// v52: an alert from your PC (web push, encrypted for this device). Shows with the Coffer logo.
self.addEventListener('push', (e) => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = { b: e.data ? e.data.text() : '' }; }
  const opt = { body: d.b || 'New update. Open Coffer to see it.', icon: 'icons/icon-192.png', badge: 'icons/favicon.png', data: { href: d.h || '#/trades' }, timestamp: Date.now() };
  if (d.g) { opt.tag = d.g; opt.renotify = !/^u-/.test(d.g); }   // v54: small updates replace quietly
  e.waitUntil(self.registration.showNotification(d.t || 'Coffer', opt));
});
// v25: tapping a "Coffer: offer filled" pop-up opens the app on that item
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const href = (e.notification.data && e.notification.data.href) || '#/trades';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((cs) => {
    for (const c of cs) { if ('focus' in c) { c.navigate ? c.navigate('./' + href).catch(() => {}) : 0; return c.focus(); } }
    return self.clients.openWindow('./' + href);
  }));
});
