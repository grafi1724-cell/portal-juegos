/* Guarda el portal y los juegos para usarlos sin internet.
   Al cambiar algún archivo, sube el número de VERSION para que los aparatos se actualicen. */
const VERSION = 'portal-v13';
const ASSETS = ['./', 'index.html', 'manifest.webmanifest', 'games/guatemala.html', 'games/numeros.html', 'games/lectura.html', 'games/english.html', 'games/maquina-tiempo.html', 'avatars/futbolin.webp', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-180.png', 'icons/favicon.png'];
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return; const url = new URL(req.url);
  if (url.origin !== location.origin && !FONT_HOSTS.includes(url.hostname)) return;
  e.respondWith(caches.open(VERSION).then(async cache => {
    const hit = await cache.match(req, { ignoreSearch:true });
    const net = fetch(req).then(res => { if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone()); return res; }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }
    const res = await net; if (res) return res;
    if (req.mode === 'navigate') { const home = await cache.match('index.html'); if (home) return home; }
    return new Response('Sin conexión', { status:503, headers:{ 'Content-Type':'text/plain; charset=utf-8' } });
  }));
});
