// Service worker aplikace Doma: nejdřív síť, při výpadku poslední uložená verze.
// Obsluhuje jen soubory aplikace na vlastním originu; volání GitHub API nechává být.
const MEZIPAMET = 'doma-v1';
const SOUBORY = ['./', './index.html', './manifest.webmanifest', './ikona-192.png', './ikona-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(MEZIPAMET).then(c => c.addAll(SOUBORY)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(klice => Promise.all(klice.filter(k => k !== MEZIPAMET).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const pozadavek = e.request;
  if (pozadavek.method !== 'GET' || new URL(pozadavek.url).origin !== self.location.origin) return;
  e.respondWith(fetch(pozadavek).then(odpoved => {
    if (odpoved.ok) { const kopie = odpoved.clone(); caches.open(MEZIPAMET).then(c => c.put(pozadavek, kopie)); }
    return odpoved;
  }).catch(() => caches.match(pozadavek, { ignoreSearch: true })
    .then(z => z || (pozadavek.mode === 'navigate' ? caches.match('./index.html') : undefined))));
});
