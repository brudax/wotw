// Words of the week. Bei jeder Änderung an einer Datei VERSION hochzählen.
// Wichtig: Alle Apps auf der github.io-Adresse teilen sich einen Cache-Speicher.
// Deshalb sucht dieser Service Worker nur in seinem eigenen Cache und räumt
// fremde Einträge auf, die unter seiner eigenen Adresse (/wotw/…) liegen.
const VERSION = 'wotw-app-7';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon.svg', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  const scope = self.registration.scope;
  e.waitUntil((async () => {
    for (const k of await caches.keys()) {
      if (k === VERSION) continue;
      if (k.startsWith('wotw-app')) { await caches.delete(k); continue; }
      // Cache einer anderen App: nur die Einträge unter unserer Adresse entfernen, den Rest nicht anfassen
      const c = await caches.open(k);
      for (const req of await c.keys()) if (req.url.startsWith(scope)) await c.delete(req);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(VERSION).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});

// Versionsabfrage für die Anzeige in den Einstellungen
self.addEventListener('message', e => { if (e.data === 'version' && e.ports && e.ports[0]) e.ports[0].postMessage(VERSION); });
