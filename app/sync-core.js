// 동기화 핵심: 값 하나하나에 시각을 붙여 합치기(마지막에 쓴 값이 남음) + 종단간 암호화.
// 브라우저, Electron, Node 테스트에서 똑같이 쓰는 순수 코드입니다.
(root => {
  const SEP = '\n', te = new TextEncoder(), td = new TextDecoder();
  const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
  const BAD = new Set(['__proto__', 'constructor', 'prototype']);
  const DAY = 864e5;

  /* ── 시계: 기기 시각 + 순번 + 기기 이름. 글자 순서가 곧 시간 순서 ── */
  class Clock {
    constructor(node, last = '') { this.node = node; this.last = last; }
    next(now = Date.now()) {
      const [t, n] = this.last ? [parseInt(this.last.slice(0, 9), 36), parseInt(this.last.slice(9, 13), 36)] : [0, 0];
      const ms = Math.max(now, t), c = ms === t ? n + 1 : 0;
      return this.last = ms.toString(36).padStart(9, '0') + c.toString(36).padStart(4, '0') + this.node;
    }
    see(stamp, now = Date.now()) { if (stamp > this.last && parseInt(stamp.slice(0, 9), 36) < now + DAY) this.last = stamp; }
  }

  /* ── 문서 = { 경로: [시각, 값] } ── */
  function flatten(patch, path = [], out = []) {
    for (const k of Object.keys(patch)) {
      if (BAD.has(k) || k.includes(SEP)) continue;
      const v = patch[k]; if (v === undefined) continue;
      if (isObj(v)) flatten(v, [...path, k], out); else out.push([[...path, k].join(SEP), v]);
    }
    return out;
  }
  function compact(leaves) {
    for (const k of Object.keys(leaves)) {
      let i = k.lastIndexOf(SEP);
      while (i > 0) { const up = leaves[k.slice(0, i)]; if (up && up[0] > leaves[k][0]) { delete leaves[k]; break; } i = k.lastIndexOf(SEP, i - 1); }
    }
    return leaves;
  }
  const write = (leaves, patch, stamp) => { for (const [k, v] of flatten(patch)) leaves[k] = [stamp, v]; return compact(leaves); };
  /* 바뀐 것이 있으면 true */
  function mergeInto(a, b) {
    let ch = false;
    for (const k of Object.keys(b)) if (!a[k] || b[k][0] > a[k][0] || b[k][0] === a[k][0] && JSON.stringify(b[k][1]) > JSON.stringify(a[k][1])) { a[k] = b[k]; ch = true; }
    if (!ch) return false;
    const before = Object.keys(a).length; compact(a); return ch || before !== Object.keys(a).length;
  }
  function read(leaves) {
    const out = {};
    for (const [k, [, v]] of Object.entries(leaves).sort((x, y) => x[1][0] < y[1][0] ? -1 : x[1][0] > y[1][0] ? 1 : x[0] < y[0] ? -1 : 1)) {
      const p = k.split(SEP); let o = out; for (let i = 0; i < p.length - 1; i++) o = isObj(o[p[i]]) ? o[p[i]] : o[p[i]] = {}; o[p.at(-1)] = v;
    }
    return out;
  }
  const equal = (a, b) => { const x = Object.keys(a), y = Object.keys(b); return x.length === y.length && x.every(k => b[k] && a[k][0] === b[k][0]); };
  function check(leaves) {
    if (!isObj(leaves)) throw Error('동기화 기록의 형식이 올바르지 않아요');
    for (const [k, v] of Object.entries(leaves)) if (k.split(SEP).some(s => BAD.has(s)) || !Array.isArray(v) || v.length !== 2 || !/^[0-9a-z]{13}[\w-]{1,40}$/.test(v[0]) || isObj(v[1])) throw Error('동기화 기록의 형식이 올바르지 않아요');
    return leaves;
  }

  /* ── 암호화 ── */
  const b64 = u8 => { let s = ''; u8 = new Uint8Array(u8); for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode(...u8.subarray(i, i + 32768)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), x => x.charCodeAt(0));
  const rand = n => crypto.getRandomValues(new Uint8Array(n));
  const token = () => b64(rand(32));
  const sha = async s => b64(await crypto.subtle.digest('SHA-256', te.encode(s)));
  async function derive(secret, salt, info) {
    const k = await crypto.subtle.importKey('raw', secret, 'HKDF', false, ['deriveBits']);
    return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt: te.encode(salt), info: te.encode(info) }, k, 256));
  }
  const pipe = async (u8, T) => new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(T)).arrayBuffer());
  const aes = (raw, use) => crypto.subtle.importKey('raw', raw, 'AES-GCM', false, [use]);
  async function seal(key, context, value) {
    const iv = rand(12), zip = await pipe(te.encode(JSON.stringify(value)), new CompressionStream('deflate-raw'));
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: te.encode(context) }, await aes(key, 'encrypt'), zip));
    const out = new Uint8Array(12 + ct.length); out.set(iv); out.set(ct, 12); return b64(out);
  }
  async function unseal(key, context, text) {
    const u = un64(text), zip = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.subarray(0, 12), additionalData: te.encode(context) }, await aes(key, 'decrypt'), u.subarray(12));
    return JSON.parse(td.decode(await pipe(zip, new DecompressionStream('deflate-raw'))));
  }
  /* 서버는 어떤 날짜의 기록인지도 알 수 없도록 이름도 가립니다 */
  async function rid(key, name) {
    const k = await crypto.subtle.importKey('raw', key, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    return b64(await crypto.subtle.sign('HMAC', k, te.encode(name)));
  }
  /* 연결 코드(12자, 60비트, 헷갈리는 글자 제외)와 복구 코드(256비트) */
  const ABC = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  const newCode = () => [...rand(12)].map(x => ABC[x & 31]).join('').replace(/(.{4})(?=.)/g, '$1-');
  const cleanCode = s => String(s).toUpperCase().replace(/[^0-9A-Z]/g, '');
  async function codeKeys(code) {
    const c = cleanCode(code); if (c.length !== 12) throw Error('연결 코드는 12자예요');
    const k = await crypto.subtle.importKey('raw', te.encode(c), 'PBKDF2', false, ['deriveBits']);
    const raw = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: te.encode('boksl-invite-v1'), iterations: 210000 }, k, 256));
    return { id: b64(await derive(raw, 'boksl', 'invite-id')), key: await derive(raw, 'boksl', 'invite-key') };
  }
  /* ── 이 기기 잠금 ── 자료 열쇠는 무작위이고, 암호와 복구 코드는 그 열쇠를 감싸는 데만 씁니다 */
  const boxKey = raw => crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
  async function box(k, context, u8) { const iv = rand(12), ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: te.encode(context) }, k, u8)), out = new Uint8Array(12 + ct.length); out.set(iv); out.set(ct, 12); return out; }
  const unbox = async (k, context, u8) => new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u8.subarray(0, 12), additionalData: te.encode(context) }, k, u8.subarray(12)));
  async function passKey(pass, salt, iterations) {
    const k = await crypto.subtle.importKey('raw', te.encode(String(pass).normalize('NFKC')), 'PBKDF2', false, ['deriveBits']);
    return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, k, 256));
  }
  const newLockCode = () => [...rand(24)].map(x => ABC[x & 31]).join('').replace(/(.{4})(?=.)/g, '$1-');
  async function lockCodeKey(code) { const c = cleanCode(code); if (c.length !== 24) throw Error('복구 코드는 24자예요'); return derive(te.encode(c), 'boksl', 'lock-recovery'); }
  const zip = s => pipe(te.encode(s), new CompressionStream('deflate-raw')), unzip = async u8 => td.decode(await pipe(u8, new DecompressionStream('deflate-raw')));
  const api = { boxKey, box, unbox, passKey, newLockCode, lockCodeKey, zip, unzip, Clock, write, mergeInto, read, equal, check, flatten, seal, unseal, rid, sha, token, rand, b64, un64, derive, newCode, cleanCode, codeKeys };
  root.SyncCore = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : window);
