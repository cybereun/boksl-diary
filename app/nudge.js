// 이 기기의 알림: 켠 기기에서만, 하루 한 번. PC는 앱이 직접, 휴대폰은 서버가 정한 시각에 이름 없는 신호만 보냄
{
  const A = window.bokslApp, B = window.boksl, N = B.native, KEY = 'bokslNudge', R = window.Rhythm;
  const conf = () => ({ on: 0, time: '20:00', names: 0, ...A.LS.get(KEY) }), save = d => { const c = { ...conf(), ...d }; A.LS.set(KEY, c); return c; };
  const ready = () => B.lock.state === 'open' || B.lock.state === 'off', items = () => A.rhythms(), names = () => conf().names && B.lock.state === 'off';
  const plan = () => R.plan(items(), A.today(), 90);
  const at = (d, t) => { const [y, m, k] = d.split('-').map(Number), [h, i] = t.split(':').map(Number); return new Date(y, m - 1, k, h, i).getTime(); };
  const call = async (method, path, body) => { const r = await fetch('/v1/push/' + path, { method, headers: { 'content-type': 'application/json' }, body: body && JSON.stringify(body), cache: 'no-store', signal: AbortSignal.timeout(15000) }); if (!r.ok) throw Error('알림 서버에 연결하지 못했어요. 잠시 뒤에 다시 해 주세요'); return r.json(); };
  const can = () => N || 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  async function subscribe() {
    const reg = await navigator.serviceWorker.ready, { key } = await call('GET', 'key'), raw = Uint8Array.from(atob(key.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)), o = { userVisibleOnly: true, applicationServerKey: raw };
    try { return await reg.pushManager.subscribe(o); } catch (e) { const old = await reg.pushManager.getSubscription(); if (!old) throw Error('이 브라우저에서 알림을 켜지 못했어요'); await old.unsubscribe(); return reg.pushManager.subscribe(o); }
  }
  let run = Promise.resolve();
  /* 앞으로 90일치 알림 날짜를 맡겨 둠. 바뀌었거나 사흘이 지났을 때만 다시 보냄 */
  const apply = force => run = run.catch(() => {}).then(async () => {
    if (!ready()) return; const c = conf();
    if (N) return N.quiet(c.on ? { time: c.time, days: Object.fromEntries(plan().map(([d, p]) => [d, names() ? R.text(p) : ''])) } : { time: '', days: {} });
    if (!c.on) return;
    const list = plan().filter(([d]) => d !== c.skip).map(([d]) => at(d, c.time)).filter(t => t > Date.now()), sig = JSON.stringify(list); if (!force && c.sig === sig && Date.now() - c.sent < 3 * 864e5) return;
    if (Notification.permission !== 'granted') { save({ on: 0, sig: '' }); return; }
    const s = await subscribe(); await call('PUT', c.id, { endpoint: s.endpoint, at: list }); const e = at(A.today(), '23:59'); save({ sig, sent: Date.now(), ...(list[0] <= e ? { due: list[0] } : c.due > Date.now() ? { due: 0 } : {}) });
  });
  async function on() {
    if (!N) { if (!can()) throw Error('먼저 홈 화면에 복슬을 추가하고, 그 아이콘으로 열어 주세요'); if (await Notification.requestPermission() !== 'granted') throw Error('휴대폰 설정에서 복슬의 알림을 허용해 주세요'); }
    save({ on: 1, id: conf().id || SyncCore.token() }); try { await apply(true); } catch (e) { save({ on: 0 }); throw e; }
  }
  async function off() {
    const c = save({ on: 0, sig: '' }); if (N) return N.quiet({ time: '', days: {} });
    if (c.id) await call('DELETE', c.id).catch(() => {}); try { await (await (await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription())?.unsubscribe(); } catch {}
  }
  async function setTime(t) { if (!/^\d\d:\d\d$/.test(t)) return; const c = conf(), d = A.today(); save({ time: t, ...(c.on && c.due <= Date.now() && c.due >= at(d, '00:00') ? { skip: d } : {}) }); await apply(); }   // 오늘 이미 알렸으면 시각을 바꿔도 또 알리지 않음
  B.nudgeOff = async () => { if (N || conf().on) await Promise.race([off(), A.wait(4000)]); localStorage.removeItem(KEY); };
  window.bokslNudge = { conf, on, off, can, plan, setTime, async setNames(v) { save({ names: v ? 1 : 0 }); await apply(); }, async test() { if (N) return N.quietTest(names() && plan()[0] ? R.text(plan()[0][1]) : ''); const r = await navigator.serviceWorker.ready; r.active.postMessage('nudge'); } };
  let t; const soon = () => { clearTimeout(t); t = setTimeout(() => apply().catch(() => {}), 1200); };
  window.claude.use('db').then(db => db.doc('x/meta/rhythm').onSnapshot(soon)); B.lock.addEventListener('change', soon); setInterval(soon, 36e5); document.addEventListener('visibilitychange', () => { if (!document.hidden) soon(); });
}
