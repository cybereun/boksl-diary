// 휴대폰 웹앱: 인터넷이 없어도 열리도록 화면 파일을 보관 (항상 새 파일 먼저)
const NAME = 'boksl-shell';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/v1/')) return;
  e.respondWith((async () => {
    const c = await caches.open(NAME); if (u.pathname.includes('/fonts/')) { const h = await c.match(e.request); if (h) return h; }
    try { const r = await fetch(e.request); if (r.ok) c.put(e.request, r.clone()); return r; } catch (x) { const h = await c.match(e.request, { ignoreSearch: true }) || (e.request.mode === 'navigate' && await c.match('/')); if (h) return h; throw x; }
  })());
});
