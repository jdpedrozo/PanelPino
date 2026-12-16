/* Panel de Pino: guarda la app en el teléfono y la actualiza cuando se sube una versión nueva.
   Para publicar una versión nueva, cambiá VERSION (por ejemplo 1.0.0-2) y subí la carpeta otra vez. */
const VERSION = '1.0.0-1';
const CACHE = 'panel-pino-' + VERSION;
const ARCHIVOS = [
  './', 'index.html', 'manifest.webmanifest',
  'lib/xlsx.full.min.js', 'lib/exceljs.min.js',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS.map(u => new Request(u, { cache: 'reload' })))));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('panel-pino-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('message', e => { if (e.data === 'actualizar') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(c =>
    c.match(r, { ignoreSearch: true }).then(hit => hit ||
      (r.mode === 'navigate' ? c.match('index.html') : null)).then(hit => hit || fetch(r))));
});
