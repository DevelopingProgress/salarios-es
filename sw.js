// Service worker mínimo para poder instalar la web como aplicación (PWA).
// Siempre intenta la red primero, para que la lista esté al día; la copia guardada
// solo se usa si no hay conexión.
const CACHE = 'salarios-es-v7';
const SHELL = ['./', 'index.html', 'caso.html', 'archivo.html', 'itss.html', 'manifest.webmanifest', 'stats-config.js', 'i18n.js', 'i18n-en.js', 'sectores.js', 'itss.js',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  // Solo GET de esta misma web; la API de GitHub (votos) va directa a la red.
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: req.mode === 'navigate' })
        .then((hit) => hit || (req.mode === 'navigate' ? caches.match('index.html') : Response.error())))
  );
});
