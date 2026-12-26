// 복슬 동기화 서버 (Cloudflare Worker + Durable Objects)
// 암호문만 보관합니다. 열쇠는 기기에만 있어서 서버 운영자도 일기를 읽을 수 없습니다.
import { DurableObject } from 'cloudflare:workers';
const LIMIT = { record: 1.9e6, group: 150e6, devices: 12, page: 3e6 };
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET,POST,PUT,DELETE', 'access-control-allow-headers': 'authorization,content-type', 'access-control-max-age': '86400' };
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...CORS } });
const bad = (status, code) => json({ error: code }, status);
const sha = async s => btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const ID = /^[A-Za-z0-9_-]{43}$/, UUID = /^[0-9a-f-]{36}$/;
const str = (v, max) => typeof v === 'string' && v.length > 0 && v.length <= max;
const device = d => d && UUID.test(d.id) && str(d.name, 600) && ID.test(d.tokenHash) ? d : null;

export default {
  async fetch(req, env) {
    const url = new URL(req.url), p = url.pathname;
    if (!p.startsWith('/v1/')) return env.ASSETS.fetch(req);
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    if (p === '/v1/health') return json({ ok: true, name: 'boksl-sync', v: 1 });
    if (Number(req.headers.get('content-length') || 0) > LIMIT.record + 1000) return bad(413, 'too_large');
    const ip = req.headers.get('cf-connecting-ip') || 'local';
    try {
      if (req.method === 'POST' && ['/v1/groups', '/v1/join', '/v1/recover'].includes(p)) {
        if (env.LIMITER && !(await env.LIMITER.limit({ key: ip })).success) return bad(429, 'slow_down');
        const b = await req.json();
        if (!device(b.device)) return bad(400, 'device');
        if (p === '/v1/groups') {
          if (!recovery(b.recovery)) return bad(400, 'recovery');
          const gid = crypto.randomUUID(), r = await group(env, gid).create(gid, b.device, b.recovery);
          return r.error ? bad(r.status, r.error) : json({ gid }, 201);
        }
        if (p === '/v1/join') {
          if (!ID.test(b.invite)) return bad(400, 'invite');
          const inv = await env.INVITES.get(env.INVITES.idFromName(b.invite)).take();
          if (!inv) return bad(404, 'invite_gone');
          const r = await group(env, inv.gid).addDevice(b.device);
          return r.error ? bad(r.status, r.error) : json({ gid: inv.gid, wrapped: inv.wrapped });
        }
        if (!UUID.test(b.gid) || !str(b.auth, 100)) return bad(400, 'recover');
        const r = await group(env, b.gid).recover(await sha(b.auth), b.device);
        return r.error ? bad(r.status, r.error) : json({ gid: b.gid, wrapped: r.wrapped });
      }
      const m = /^\/v1\/g\/([0-9a-f-]{36})\/(.+)$/.exec(p); if (!m) return bad(404, 'not_found');
      const ws = req.headers.get('upgrade') === 'websocket';
      const tok = ws ? (req.headers.get('sec-websocket-protocol') || '').split(',')[1]?.trim() : (req.headers.get('authorization') || '').replace(/^Bearer /, '');
      if (!tok) return bad(401, 'token');
      const g = group(env, m[1]), h = await sha(tok), path = m[2];
      if (ws) { const q = new Request(req); q.headers.set('x-token-hash', h); return g.fetch(q); }
      if (path === 'invites' && req.method === 'POST') {
        const b = await req.json(), me = await g.who(h); if (!me) return bad(401, 'token');
        if (!ID.test(b.id) || !str(b.wrapped, 2000)) return bad(400, 'invite');
        await env.INVITES.get(env.INVITES.idFromName(b.id)).put(m[1], b.wrapped); return json({ ok: true, minutes: 10 });
      }
      const body = ['PUT', 'POST'].includes(req.method) ? await req.json() : null;
      const r = await g.call(h, req.method, path, url.searchParams.get('since'), body);
      return json(r.body ?? { error: r.error }, r.status ?? 200);
    } catch (e) { return e instanceof SyntaxError ? bad(400, 'json') : bad(500, 'server'); }
  },
};
const group = (env, gid) => env.GROUPS.get(env.GROUPS.idFromName(gid));
const recovery = r => r && ID.test(r.authHash) && str(r.wrapped, 2000);

export class Invite extends DurableObject {
  async put(gid, wrapped) { await this.ctx.storage.put('i', { gid, wrapped, exp: Date.now() + 6e5 }); await this.ctx.storage.setAlarm(Date.now() + 6e5); }
  async take() { const i = await this.ctx.storage.get('i'); await this.ctx.storage.deleteAll(); return i && i.exp > Date.now() ? i : null; }
  async alarm() { await this.ctx.storage.deleteAll(); }
}

export class Group extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.sql = ctx.storage.sql;
    this.sql.exec('CREATE TABLE IF NOT EXISTS kv(k TEXT PRIMARY KEY, v TEXT); CREATE TABLE IF NOT EXISTS rec(rid TEXT PRIMARY KEY, seq INTEGER, size INTEGER, ct TEXT); CREATE INDEX IF NOT EXISTS rec_seq ON rec(seq); CREATE TABLE IF NOT EXISTS dev(id TEXT PRIMARY KEY, name TEXT, hash TEXT UNIQUE, seen INTEGER);');
  }
  kv(k) { return this.sql.exec('SELECT v FROM kv WHERE k=?', k).toArray()[0]?.v; }
  setKv(k, v) { this.sql.exec('INSERT INTO kv VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v', k, v); }
  head() { return this.sql.exec('SELECT COALESCE(MAX(seq),0) h FROM rec').one().h; }
  who(hash) { return this.sql.exec('SELECT id FROM dev WHERE hash=?', hash).toArray()[0]?.id ?? null; }
  insert(d) { this.sql.exec('INSERT INTO dev VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name, hash=excluded.hash, seen=excluded.seen', d.id, d.name, d.tokenHash, Date.now()); }
  create(gid, d, rec) { if (this.kv('gid')) return { status: 409, error: 'exists' }; this.setKv('gid', gid); this.setKv('recovery', JSON.stringify(rec)); this.insert(d); return {}; }
  addDevice(d) {
    if (!this.kv('gid')) return { status: 404, error: 'group_gone' };
    if (this.sql.exec('SELECT COUNT(*) n FROM dev WHERE id<>?', d.id).one().n >= LIMIT.devices) return { status: 409, error: 'too_many_devices' };
    this.insert(d); this.tell({ devices: 1 }); return {};
  }
  recover(auth, d) {
    const r = JSON.parse(this.kv('recovery') || 'null'); if (!r || r.authHash !== auth) return { status: 404, error: 'recovery_wrong' };
    const a = this.addDevice(d); return a.error ? a : { wrapped: r.wrapped };
  }
  tell(msg, except) { for (const w of this.ctx.getWebSockets()) if (w !== except && w.deserializeAttachment()?.id !== except) try { w.send(JSON.stringify(msg)); } catch {} }
  drop(id) { this.sql.exec('DELETE FROM dev WHERE id=?', id); for (const w of this.ctx.getWebSockets()) if (w.deserializeAttachment()?.id === id) try { w.close(4001, 'removed'); } catch {} }

  async call(hash, method, path, since, body) {
    const me = this.who(hash); if (!me) return { status: 401, error: this.kv('gid') ? 'removed' : 'group_gone' };
    if (method === 'GET' && path === 'changes') {
      this.sql.exec('UPDATE dev SET seen=? WHERE id=?', Date.now(), me);
      const from = Math.max(0, Number(since) || 0), head = this.head(), records = []; let size = 0, more = false;
      for (const r of this.sql.exec('SELECT rid, seq, size, ct FROM rec WHERE seq>? ORDER BY seq', from)) { if (records.length && size + r.size > LIMIT.page) { more = true; break; } records.push({ rid: r.rid, seq: r.seq, ct: r.ct }); size += r.size; }
      return { body: { head, records, more } };
    }
    const m = /^r\/([A-Za-z0-9_-]{43})$/.exec(path);
    if (m && method === 'PUT') {
      if (!Number.isSafeInteger(body.base) || !str(body.ct, LIMIT.record)) return { status: 413, error: 'too_large' };
      const old = this.sql.exec('SELECT seq, size, ct FROM rec WHERE rid=?', m[1]).toArray()[0];
      if ((old?.seq ?? 0) !== body.base) return { status: 409, body: { seq: old?.seq ?? 0, ct: old?.ct ?? null } };
      if (this.sql.exec('SELECT COALESCE(SUM(size),0) s FROM rec').one().s - (old?.size ?? 0) + body.ct.length > LIMIT.group) return { status: 507, error: 'full' };
      const seq = Number(this.kv('seq') || this.head()) + 1; this.setKv('seq', String(seq));
      this.sql.exec('INSERT INTO rec VALUES(?,?,?,?) ON CONFLICT(rid) DO UPDATE SET seq=excluded.seq, size=excluded.size, ct=excluded.ct', m[1], seq, body.ct.length, body.ct);
      this.tell({ head: seq }, me); return { body: { seq } };
    }
    if (path === 'devices' && method === 'GET') return { body: { me, devices: this.sql.exec('SELECT id, name, seen FROM dev ORDER BY seen DESC').toArray(), used: this.sql.exec('SELECT COALESCE(SUM(size),0) s FROM rec').one().s, limit: LIMIT.group } };
    const dv = /^devices\/([0-9a-f-]{36})$/.exec(path);
    if (dv && method === 'DELETE') { this.drop(dv[1]); this.tell({ devices: 1 }); return { body: { ok: true } }; }
    if (path === 'recovery' && method === 'PUT') { if (!recovery(body)) return { status: 400, error: 'recovery' }; this.setKv('recovery', JSON.stringify(body)); return { body: { ok: true } }; }
    if (path === 'all' && method === 'DELETE') { for (const w of this.ctx.getWebSockets()) try { w.close(4004, 'deleted'); } catch {} this.sql.exec('DELETE FROM rec; DELETE FROM dev; DELETE FROM kv;'); return { body: { ok: true } }; }
    return { status: 404, error: 'not_found' };
  }
  async fetch(req) {
    const id = this.who(req.headers.get('x-token-hash')); if (!id) return bad(401, 'removed');
    const [client, server] = Object.values(new WebSocketPair()); this.ctx.acceptWebSocket(server); server.serializeAttachment({ id });
    this.ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
    server.send(JSON.stringify({ head: this.head() }));
    return new Response(null, { status: 101, webSocket: client, headers: { 'sec-websocket-protocol': 'boksl' } });
  }
  webSocketMessage() {}
  webSocketClose(ws, code) { try { ws.close(code === 1005 || code === 1006 ? 1000 : code); } catch {} }
}
