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
/* 조용한 리듬: 서버 신호에는 내용이 없음. 무엇인지는 앱을 열어야 보임 */
const nudge = () => self.registration.showNotification('복슬 다이어리', { body: '적어 둔 일정이 하나 있어요. 열어서 확인해요', tag: 'rhythm', icon: 'icon-192.png', lang: 'ko' });
self.addEventListener('push', e => e.waitUntil(nudge()));
self.addEventListener('message', e => { if (e.data === 'nudge') e.waitUntil(nudge()); });
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil((async () => { const w = (await self.clients.matchAll({ type: 'window' }))[0]; if (w) { w.postMessage('today'); return w.focus(); } return self.clients.openWindow('/'); })()); });
