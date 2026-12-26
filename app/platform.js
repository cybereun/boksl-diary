// 설치형 앱(Electron)과 휴대폰용 웹앱에서 쓰는 저장소와 동기화.
// 화면 코드(app.js)는 window.claude.use(...)로 저장소를 찾으므로 같은 모양으로 내어 줍니다.
{
  const C = window.SyncCore, native = window.bokslNative || null;
  const SERVER = native ? 'https://boksl.cybereunny.workers.dev' : location.origin;
  const COLS = ['days', 'meta', 'boards', 'ink'];
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const mk = m => Object.assign(new EventTarget(), m);

  /* ───────── IndexedDB ───────── */
  const open = new Promise((ok, no) => {
    const r = indexedDB.open('boksl', 1);
    r.onupgradeneeded = () => { r.result.createObjectStore('docs'); r.result.createObjectStore('photos'); r.result.createObjectStore('kv'); };
    r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
  });
  const req = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const idb = {
    async get(s, k) { return req((await open).transaction(s).objectStore(s).get(k)); },
    async put(s, k, v) { return req((await open).transaction(s, 'readwrite').objectStore(s).put(v, k)); },
    async del(s, k) { return req((await open).transaction(s, 'readwrite').objectStore(s).delete(k)); },
    async all(s) { const o = (await open).transaction(s).objectStore(s), [k, v] = await Promise.all([req(o.getAllKeys()), req(o.getAll())]); return k.map((x, i) => [x, v[i]]); },
  };

  /* ───────── 문서 저장소 ───────── */
  const docs = new Map(), subs = new Set(), photos = new Map(), chan = 'BroadcastChannel' in window ? new BroadcastChannel('boksl') : null;
  let clock, saving = new Set(), idle = Promise.resolve();
  const viewOf = d => d.view ||= C.read(d.leaves);
  const tell = keys => { for (const s of [...subs]) if (keys.some(s.hit)) s.run(); };
  function save(key) {
    saving.add(key); return idle = idle.then(async () => {
      if (!saving.delete(key)) return;
      const d = docs.get(key), old = await idb.get('docs', key);
      if (old && C.mergeInto(d.leaves, old.leaves)) d.view = null;       // 다른 탭이 쓴 내용도 지키기
      await idb.put('docs', key, { leaves: d.leaves, seq: d.seq, dirty: d.dirty }); await idb.put('kv', 'clock', clock.last);
      chan?.postMessage({ key });
    }).catch(() => sync.fail('이 기기에 저장하지 못했어요. 저장 공간을 확인해 주세요'));
  }
  const blank = () => ({ leaves: {}, seq: 0, dirty: false, v: 0 });
  function put(key, patch) {
    const d = docs.get(key) || blank(); docs.set(key, d);
    C.write(d.leaves, patch, clock.next()); d.view = null; d.dirty = true; d.v++;
    save(key); tell([key]); sync.soon();
  }
  /* 다른 기기의 내용 합치기 → 내 쪽에만 있는 내용이 남으면 다시 올림 */
  function absorb(key, leaves, seq) {
    C.check(leaves); const d = docs.get(key) || blank(), fresh = !docs.has(key); docs.set(key, d);
    for (const [s] of Object.values(leaves)) clock.see(s);
    const ch = C.mergeInto(d.leaves, leaves); if (ch) d.view = null;
    if (seq != null) d.seq = seq;
    const extra = !C.equal(d.leaves, leaves); if (extra !== d.dirty) { d.dirty = extra; } if (ch) d.v++;
    save(key); if (ch || fresh) tell([key]); return ch;
  }
  chan && (chan.onmessage = async ({ data }) => {
    if (data.key) { const o = await idb.get('docs', data.key), d = docs.get(data.key) || blank(); docs.set(data.key, d); if (o && C.mergeInto(d.leaves, o.leaves)) { d.view = null; tell([data.key]); } if (o && sync.leader && o.dirty) { d.dirty = true; sync.soon(); } }
    if (data.photo) { await loadPhoto(data.photo); sync.leader && sync.soon(); }
    if (data.reload) location.reload();
  });
  const snap = (id, d) => ({ id, exists: !!d, data: () => d ? viewOf(d) : undefined, metadata: { fromCache: false, hasPendingWrites: false } });
  const keyOf = path => path.split('/').slice(-2).join('/');
  const watch = (hit, run) => { const s = { hit, run }; subs.add(s); queueMicrotask(run); return () => subs.delete(s); };
  const dbApi = {
    doc(path) { const key = keyOf(path), id = key.split('/')[1], g = () => snap(id, docs.get(key)); return { id, path, get: async () => g(), update: async p => put(key, p), set: async p => put(key, p), onSnapshot: next => watch(k => k === key, () => next(g())) }; },
    collection(path) { const pre = path.split('/').pop() + '/', g = () => ({ metadata: { fromCache: false }, docs: [...docs].filter(([k]) => k.startsWith(pre)).map(([k, d]) => snap(k.slice(pre.length), d)) }); return { get: async () => g(), onSnapshot: next => watch(k => k.startsWith(pre), () => next(g())) }; },
  };

  /* ───────── 사진 ───────── */
  const loadPhoto = async id => { const r = await idb.get('photos', id); if (!r) return; photos.set(id, { url: URL.createObjectURL(new Blob([r.buf], { type: r.type })), dirty: r.dirty, seq: r.seq }); document.querySelectorAll(`img[data-photo="${CSS.escape(id)}"]`).forEach(i => i.src = photos.get(id).url); };
  window.photoURL = id => photos.get(id)?.url || 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10" fill="#ffd3dc"/></svg>');
  async function addPhoto(id, type, buf, dirty, seq = 0) { await idb.put('photos', id, { type, buf, dirty, seq }); await loadPhoto(id); chan?.postMessage({ photo: id }); }
  const assetsApi = { async upload(blob) { const id = 'p' + C.b64(C.rand(12)); await addPhoto(id, blob.type || 'image/jpeg', await blob.arrayBuffer(), true); sync.soon(); return { id }; } };

  /* ───────── 비밀 값: Windows에서는 운영체제 암호화로 보관 ───────── */
  const vault = {
    async get() { const v = await idb.get('kv', 'creds'); if (!v) return null; return native ? JSON.parse(await native.unprotect(v)) : v; },
    async set(c) { if (!c) return idb.del('kv', 'creds'); return idb.put('kv', 'creds', native ? await native.protect(JSON.stringify(c)) : c); },
  };

  /* ───────── 동기화 ───────── */
  const MSG = { invite_gone: '연결 코드가 틀렸거나 10분이 지났어요', recovery_wrong: '복구 코드가 맞지 않아요', too_many_devices: '기기는 12대까지 연결할 수 있어요', full: '동기화 저장 공간이 가득 찼어요', slow_down: '잠시 뒤에 다시 해 주세요', too_large: '한 날짜의 기록이 너무 커서 올리지 못했어요. 펜 그림을 조금 지워 주세요', removed: '이 기기의 연결이 해제됐어요', group_gone: '동기화 그룹이 삭제됐어요' };
  const sync = mk({
    creds: null, state: 'off', error: '', last: 0, leader: false, running: false, again: false, timer: 0, ws: null, tries: 0,
    set(state, error = '') { this.state = state; this.error = error; this.dispatchEvent(new Event('change')); },
    fail(m) { this.set('error', m); },
    pending() { let n = 0; for (const d of docs.values()) if (d.dirty) n++; if (!this.creds?.noPhotos) for (const p of photos.values()) if (p.dirty) n++; return n; },
    async api(method, path, body, base) {
      const c = this.creds; let r;
      try { r = await fetch((base || c.server) + '/v1/' + path, { method, headers: { 'content-type': 'application/json', ...(c?.token ? { authorization: 'Bearer ' + c.token } : {}) }, body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(30000), cache: 'no-store' }); }
      catch { throw Object.assign(Error('서버에 연결하지 못했어요. 기록은 이 기기에 안전하게 있어요'), { net: true }); }
      let j; try { j = await r.json(); } catch { throw Object.assign(Error('동기화 서버가 아직 준비되지 않았어요'), { net: true }); }
      if (r.status === 409 && 'seq' in j) return { conflict: true, ...j };
      if (!r.ok) throw Object.assign(Error(MSG[j.error] || `동기화 서버 오류 (${r.status})`), { code: j.error }); return j;
    },
    g(method, path, body) { return this.api(method, `g/${this.creds.gid}/${path}`, body); },
    soon(ms = 700) { if (!this.creds || !this.leader) { this.dispatchEvent(new Event('change')); return; } clearTimeout(this.timer); this.dispatchEvent(new Event('change')); this.timer = setTimeout(() => this.now(), ms); },
    async now() {
      if (!this.creds || !this.leader) return; if (this.running) { this.again = true; return; }
      this.running = true; this.again = false; clearTimeout(this.timer); this.set('syncing');
      try { await (this.creds.mode === 'folder' ? this.folder() : this.cloud()); await idle; this.last = Date.now(); this.tries = 0; await idb.put('kv', 'last', this.last); this.set('idle'); }
      catch (e) { this.tries++; if (['removed', 'group_gone', 'token'].includes(e.code)) { await this.forget(); this.set('off', e.message); } else this.fail(e.message); }
      this.running = false;
      if (this.creds) { if (this.again) this.soon(100); else this.soon(this.state === 'error' ? Math.min(3e5, 4000 * 2 ** Math.min(6, this.tries)) : this.creds.mode === 'folder' ? 12000 : this.ws?.readyState === 1 ? 3e5 : 20000); this.listen(); }
    },
    async take(r) {
      const key = C.un64(this.creds.key), v = await C.unseal(key, this.creds.gid + '/' + r.rid, r.ct);
      if (typeof v.name !== 'string' || await C.rid(key, v.name) !== r.rid) throw Error('알 수 없는 동기화 기록이 있어요');
      if (v.name.startsWith('photo/')) { const id = v.name.slice(6); if (/^p[\w-]{16}$/.test(id)) { if (!photos.has(id)) await addPhoto(id, /^image\/(jpeg|png|webp|gif)$/.test(v.type) ? v.type : 'image/jpeg', C.un64(v.b64).buffer, false, r.seq); else await this.photoDone(id, r.seq); } }
      else if (COLS.includes(v.name.split('/')[0]) && /^[a-z]+\/[\w-]{1,60}$/.test(v.name)) absorb(v.name, v.leaves, r.seq);
      return v.name;
    },
    async photoDone(id, seq) { const r = await idb.get('photos', id); if (r) await idb.put('photos', id, { ...r, dirty: false, seq }); const p = photos.get(id); if (p) { p.dirty = false; p.seq = seq; } },
    async cloud() {
      const c = this.creds, key = C.un64(c.key);
      for (;;) { const r = await this.g('GET', 'changes?since=' + (c.head || 0)); for (const x of r.records) { await this.take(x); c.head = x.seq; } if (!r.more) { c.head = Math.max(c.head || 0, r.head); break; } }
      await idle; await vault.set(c);
      const send = async (name, value, base) => { const rid = await C.rid(key, name); return { rid, ...await this.g('PUT', 'r/' + rid, { base, ct: await C.seal(key, c.gid + '/' + rid, { name, ...value }) }) }; };
      for (const [name, d] of docs) for (let i = 0; d.dirty && i < 8; i++) {
        const v = d.v, r = await send(name, { leaves: d.leaves }, d.seq);
        if (r.conflict) { if (r.ct) await this.take(r); else d.seq = r.seq; continue; }
        d.seq = r.seq; if (d.v === v) d.dirty = false; save(name);
      }
      if (!c.noPhotos) for (const [id, p] of photos) if (p.dirty) { const f = await idb.get('photos', id), r = await send('photo/' + id, { type: f.type, b64: C.b64(f.buf) }, p.seq || 0); await this.photoDone(id, r.seq); }
    },
    listen() {
      const c = this.creds; if (!c || c.mode !== 'cloud' || !this.leader || this.ws && this.ws.readyState < 2) return;
      let ws; try { ws = this.ws = new WebSocket(c.server.replace(/^http/, 'ws') + `/v1/g/${c.gid}/ws`, ['boksl', c.token]); } catch { return; }
      const beat = setInterval(() => ws.readyState === 1 && ws.send('ping'), 45000);
      ws.onmessage = e => { if (e.data === 'pong') return; const m = JSON.parse(e.data); if (m.head > (c.head || 0)) this.soon(50); if (m.devices) this.dispatchEvent(new Event('devices')); };
      ws.onclose = e => { clearInterval(beat); if (this.ws === ws) this.ws = null; if (this.creds === c) this.soon(e.code >= 4000 ? 50 : 5000); };
    },
    /* 폴더 방식: OneDrive, Google Drive 같은 공유 폴더에 기기마다 자기 폴더만 씁니다 */
    async folder() {
      const c = this.creds, seen = c.seen ||= {}, files = await native.folderList(c.folder);
      for (const f of files) {
        const tag = f.mtime + ':' + f.size; if (seen[f.path] === tag || f.dev === c.device) continue;
        if (f.dev === 'photos') { const id = f.name.replace(/\.jpg$/, ''); if (!photos.has(id) && /^p[\w-]{16}$/.test(id)) await addPhoto(id, 'image/jpeg', (await native.folderRead(c.folder, f.path)).buffer, false); seen[f.path] = tag; continue; }
        let j; try { j = JSON.parse(new TextDecoder().decode(await native.folderRead(c.folder, f.path))); } catch { continue; } // 아직 다 내려받지 않은 파일
        if (j.app === 'boksl' && /^[a-z]+\/[\w-]{1,60}$/.test(j.name) && COLS.includes(j.name.split('/')[0])) absorb(j.name, j.leaves); seen[f.path] = tag;
      }
      await idle;
      for (const [name, d] of docs) if (d.dirty) { const v = d.v; await native.folderWrite(c.folder, c.device, name.replace('/', '~') + '.json', new TextEncoder().encode(JSON.stringify({ app: 'boksl', name, leaves: d.leaves }))); if (d.v === v) d.dirty = false; save(name); }
      for (const [id, p] of photos) if (p.dirty) { const f = await idb.get('photos', id); await native.folderWrite(c.folder, 'photos', id + '.jpg', new Uint8Array(f.buf)); await this.photoDone(id, 0); }
      await vault.set(c);
    },
    /* 연결 */
    async begin(c) {
      if (HOST.backup) await HOST.backup('before-sync').catch(() => {});
      this.creds = { head: 0, ...c }; for (const [k, d] of docs) { d.dirty = true; d.seq = 0; save(k); } for (const [id, r] of await idb.all('photos')) { await idb.put('photos', id, { ...r, dirty: true, seq: 0 }); photos.get(id).dirty = true; photos.get(id).seq = 0; }
      await vault.set(this.creds); await this.now(); if (this.state === 'error') throw Error(this.error);
    },
    async me(name) { const token = C.token(); return { token, id: crypto.randomUUID(), tokenHash: await C.sha(token), plain: (name || '내 기기').slice(0, 40) }; },
    async named(key, gid, d) { return { id: d.id, tokenHash: d.tokenHash, name: await C.seal(key, 'device', d.plain) }; },
    async recoveryKit(key) { const secret = C.rand(32), wrap = await C.derive(secret, 'boksl', 'recovery-key'), auth = C.b64(await C.derive(secret, 'boksl', 'recovery-auth')); return { secret, body: { authHash: await C.sha(auth), wrapped: await C.seal(wrap, 'recovery', C.b64(key)) } }; },
    async create(name, server) {
      server = clean(server); const key = C.rand(32), d = await this.me(name), kit = await this.recoveryKit(key);
      const r = await this.api('POST', 'groups', { device: await this.named(key, '', d), recovery: kit.body }, server);
      await this.begin({ mode: 'cloud', server, gid: r.gid, key: C.b64(key), token: d.token, device: d.id, name: d.plain }); return `BOKSL-${r.gid}-${C.b64(kit.secret)}`;
    },
    async invite() { const code = C.newCode(), k = await C.codeKeys(code); await this.g('POST', 'invites', { id: k.id, wrapped: await C.seal(k.key, 'invite', this.creds.key) }); return code; },
    async join(code, name, server) {
      server = clean(server); const k = await C.codeKeys(code), d = await this.me(name);
      // 기기 이름은 그룹 열쇠로 가리므로, 먼저 임시 이름으로 들어간 뒤 바꿉니다
      const r = await this.api('POST', 'join', { invite: k.id, device: await this.named(k.key, '', d) }, server), key = C.un64(await C.unseal(k.key, 'invite', r.wrapped));
      await this.begin({ mode: 'cloud', server, gid: r.gid, key: C.b64(key), token: d.token, device: d.id, name: d.plain });
      put('meta/devices', { [d.id]: d.plain });
    },
    async recover(text, name, server) {
      server = clean(server); const m = /^BOKSL-([0-9a-f-]{36})-([\w-]{43})$/i.exec(String(text).trim()); if (!m) throw Error('복구 코드의 형식이 맞지 않아요');
      const secret = C.un64(m[2]), wrap = await C.derive(secret, 'boksl', 'recovery-key'), auth = C.b64(await C.derive(secret, 'boksl', 'recovery-auth')), d = await this.me(name);
      const r = await this.api('POST', 'recover', { gid: m[1].toLowerCase(), auth, device: await this.named(wrap, '', d) }, server);
      await this.begin({ mode: 'cloud', server, gid: r.gid, key: await C.unseal(wrap, 'recovery', r.wrapped), token: d.token, device: d.id, name: d.plain }); put('meta/devices', { [d.id]: d.plain });
    },
    async newRecovery() { const kit = await this.recoveryKit(C.un64(this.creds.key)); await this.g('PUT', 'recovery', kit.body); return `BOKSL-${this.creds.gid}-${C.b64(kit.secret)}`; },
    async devices() {
      const r = await this.g('GET', 'devices'), names = docs.get('meta/devices') ? viewOf(docs.get('meta/devices')) : {}, key = C.un64(this.creds.key);
      for (const d of r.devices) d.label = names[d.id] || await C.unseal(key, 'device', d.name).catch(() => '이름 없는 기기'); return r;
    },
    label: (id, old) => docs.get('meta/devices') && viewOf(docs.get('meta/devices'))[id] || old,
    async removeDevice(id) { await this.g('DELETE', 'devices/' + id); if (id === this.creds.device) await this.forget(); },
    async wipe() { await this.g('DELETE', 'all'); await this.forget(); },
    async useFolder(folder, name) { await native.folderCheck(folder); await this.begin({ mode: 'folder', folder, device: crypto.randomUUID(), name: name || 'PC' }); },
    async setPhotos(on) { this.creds.noPhotos = !on; await vault.set(this.creds); this.soon(50); },
    async forget() { const w = this.ws; this.creds = null; this.ws = null; clearTimeout(this.timer); w?.close(); await vault.set(null); this.set('off'); },
  });
  const clean = s => { const u = new URL(s || SERVER); if (u.protocol !== 'https:' && !/^(localhost|127\.0\.0\.1)$/.test(u.hostname)) throw Error('https로 시작하는 주소만 쓸 수 있어요'); return u.origin; };
  for (const [t, e] of [[window, 'online'], [window, 'focus']]) t.addEventListener(e, () => { if (Date.now() - sync.last > 5000) sync.soon(50); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) sync.soon(50); });

  /* ───────── 화면 코드에 내어 주는 창구 ───────── */
  const HOST = window.boksl = {
    native, sync, docs, SERVER, core: C,
    invited: (location.hash.match(/^#join-([\w-]{12,14})$/) || [])[1] || '',
    status() {
      const n = sync.pending();
      if (!sync.creds) return [sync.error ? 'local' : 'solo', sync.error ? '연결 끊김' : '이 기기만'];
      return sync.state === 'error' ? ['local', '연결 대기'] : sync.state === 'syncing' || n ? ['wait', '동기화 중'] : ['', '동기화됨'];
    },
    dump() { const out = { app: 'boksl2027', at: new Date().toISOString() }; for (const c of COLS) out[c] = {}; for (const [k, d] of docs) { const [c, id] = k.split('/'); out[c][id] = viewOf(d); } return out; },
    async full() { const o = this.dump(); o.photos = {}; for (const [id, r] of await idb.all('photos')) o.photos[id] = { type: r.type, b64: C.b64(r.buf) }; return o; },
    async addPhotos(ph) { for (const [id, r] of Object.entries(ph || {})) if (/^p[\w-]{16}$/.test(id) && !photos.has(id)) await addPhoto(id, r.type, C.un64(r.b64).buffer, true); },
    async erase() { if (sync.creds) await sync.forget(); const d = await open; for (const s of ['docs', 'photos']) await req(d.transaction(s, 'readwrite').objectStore(s).clear()); try { localStorage.removeItem('boksl27'); } catch {} chan?.postMessage({ reload: 1 }); location.reload(); },
    async settle() { await idle; }, hasPhoto: id => photos.has(id), async photoIds() { return [...photos.keys()]; }, async photoBytes(id) { return new Uint8Array((await idb.get('photos', id)).buf); },
    backup: null,
  };
  if (HOST.invited) history.replaceState(null, '', location.pathname);
  const boot = (async () => {
    for (const [k, d] of await idb.all('docs')) docs.set(k, { ...d, v: 0 });
    let node = await idb.get('kv', 'node'); if (!node) { node = C.b64(C.rand(6)); await idb.put('kv', 'node', node); }
    clock = new C.Clock(node, await idb.get('kv', 'clock') || ''); for (const [id] of await idb.all('photos')) await loadPhoto(id);
    sync.last = await idb.get('kv', 'last') || 0;
    try { sync.creds = await vault.get(); if (sync.creds) sync.state = 'idle'; } catch { sync.error = '동기화 열쇠를 읽지 못했어요. 다시 연결해 주세요'; }
    const lead = () => { sync.leader = true; sync.soon(200); return new Promise(() => {}); };
    if (navigator.locks) navigator.locks.request('boksl-sync', lead); else lead();
    navigator.storage?.persist?.().catch(() => {});
  })();
  window.claude = { async use(n) {
    await boot;
    if (n === 'db') return dbApi; if (n === 'user') return { id: async () => 'local' }; if (n === 'assets') return assetsApi;
    if (n === 'downloads') return { async save({ filename, data }) { if (native) { if (!await native.saveFile(filename, data)) throw Error('취소'); return; } const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' })); a.download = filename; a.click(); } };
    return null;
  } };
  if (!native && 'serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
}
