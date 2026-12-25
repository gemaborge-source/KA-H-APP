const CACHE = 'kash-v2';
const ASSETS = ['/', '/vendor/supabase.js', '/manifest.json', '/icon-192.png', '/icon-512.png', '/apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  const mine = u.origin === location.origin, font = /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (!mine && !font) return;
  const save = res => { if (res.ok) { const c = res.clone(); caches.open(CACHE).then(x => x.put(r, c)); } return res; };
  // La app: primero la red (siempre lo último) y, sin conexión o si tarda, la copia guardada
  if (r.mode === 'navigate') {
    const net = fetch(r).then(save);
    e.respondWith(Promise.race([net, new Promise((_, no) => setTimeout(no, 4000))]).catch(() => caches.match('/').then(c => c || net)));
    return;
  }
  e.respondWith(caches.match(r).then(c => { const net = fetch(r).then(save); if (c) { net.catch(() => {}); return c; } return net; }));
});
