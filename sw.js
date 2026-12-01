// Suncity service worker: the page and our own script/json files always come from the network first,
// so a new version of the site shows up right away. Icons and libraries are cached for speed.
const CACHE = 'suncity-v2';
const PRECACHE = ['./', 'manifest.json', 'icon-192.png', 'icon-512.png', 'favicon.png'];

self.addEventListener('install', (e) => {
  // each file is cached on its own, so one missing file can never break the rest
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => Promise.all(PRECACHE.map((u) => c.add(u).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function networkFirst(req, key) {
  return fetch(req)
    .then((res) => {
      if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(key || req, copy)); }
      return res;
    })
    .catch(() => caches.match(key || req).then((hit) => hit || Response.error()));
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;
  // never touch the database, login, images from storage or messages
  if (url.hostname.endsWith('supabase.co')) return;

  // the page: network first, saved copy only when offline
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((res) => { if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put('./', copy)); } return res; })
        .catch(() => caches.match('./').then((hit) => hit || Response.error()))
    );
    return;
  }

  const sameOrigin = url.origin === location.origin;
  const lib = url.hostname === 'cdn.jsdelivr.net' || url.hostname === 'fonts.gstatic.com' || url.hostname === 'fonts.googleapis.com';

  // our own scripts, json and manifest: network first, so fixes reach everyone quickly
  if (sameOrigin && (/\.(js|json|webmanifest|html)$/i.test(url.pathname) || req.destination === 'script' || req.destination === 'manifest')) {
    e.respondWith(networkFirst(req));
    return;
  }

  // icons, images and fixed-version libraries: saved copy first, refreshed in the background
  if (sameOrigin || lib) {
    e.respondWith(
      caches.match(req).then((hit) => {
        const net = fetch(req)
          .then((res) => {
            if (res && (res.ok || res.type === 'opaque')) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
            return res;
          })
          .catch(() => null);
        return hit || net.then((res) => res || Response.error());
      })
    );
  }
});
