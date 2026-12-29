// Service Worker: hält die ganze App offline bereit. Version und Dateiliste setzt vite.config.js beim Bauen ein.
const SPEICHER = 'gameboy-__VERSION__';
const DATEIEN = __DATEIEN__;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(SPEICHER)
    .then((c) => c.addAll(DATEIEN.map((d) => new Request(d, { cache: 'no-cache' }))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((k) => Promise.all(k.filter((n) => /^(gameboy|childhood)-/.test(n) && n !== SPEICHER).map((n) => caches.delete(n))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return; // Cover usw. normal laden
  if (request.mode === 'navigate') {
    // Seite: zuerst das Netz (neue Version), nach 3 Sekunden oder offline die gespeicherte
    const netz = fetch(request, { cache: 'no-cache' }).then((r) => (r.ok ? r : Promise.reject(r)));
    const zeit = new Promise((_, nein) => setTimeout(nein, 3000));
    e.respondWith(Promise.race([netz, zeit]).catch(async () => (await caches.match('./', { ignoreVary: true })) || netz));
    return;
  }
  e.respondWith(caches.match(request, { ignoreVary: true }).then((r) => r || fetch(request)));
});
