{
/* ───────── 기본 도구 ───────── */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, m => '&#' + m.charCodeAt(0) + ';');
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const obj = o => o && typeof o === 'object' && !Array.isArray(o);
const clone = o => JSON.parse(JSON.stringify(o));
function merge(t, s) { for (const k in s) { if (obj(s[k])) t[k] = merge(obj(t[k]) ? t[k] : {}, s[k]); else t[k] = s[k]; } return t; }
function inverse(prev, s) { const r = {}; for (const k in s) r[k] = obj(s[k]) && obj(prev?.[k]) ? inverse(prev[k], s[k]) : prev?.[k] === undefined ? null : clone(prev[k]); return r; }
function same(a, b) { if (a === b) return true; if (!obj(a) || !obj(b)) return a == null && b == null || JSON.stringify(a) === JSON.stringify(b); for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (!same(a[k], b[k])) return false; return true; }
const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const D = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const plus = (s, n) => { const d = D(s); d.setDate(d.getDate() + n); return iso(d); };
const gap = (a, z) => Math.round((D(z) - D(a)) / 864e5);
const WK = '일월화수목금토', { FIRST, LAST, holiday, fun } = BokslCal;
const clampD = s => s < FIRST ? FIRST : s > LAST ? LAST : s;
const today = () => iso(new Date());
const logDay = () => iso(new Date(Date.now() - 4 * 36e5));   // 새벽 4시 전에 쓰는 하루 기록은 전날 것
const list = (m, need) => Object.entries(m || {}).filter(([, v]) => obj(v) && v[need] != null).map(([id, v]) => ({ id, ...v })).sort((a, z) => (a.o || 0) - (z.o || 0));
const LS = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } } };
let toastT; const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2800); };

const QS = ['오늘 제일 크게 웃은 순간은?', '요즘 무한 반복하는 노래는?', '오늘 나에게 별점을 준다면?', '지금 제일 먹고 싶은 건?', '오늘 고마웠던 사람은?', '요즘 푹 빠진 것은?', '오늘의 TMI 하나!', '1년 뒤 나에게 한마디', '오늘 새로 알게 된 것', '나만 아는 작은 행복은?', '요즘 자주 하는 말은?', '오늘 하늘은 어떤 색이었어?', '지금 당장 떠난다면 어디로?', '최근에 용기 냈던 일은?', '요즘 나를 웃게 하는 것 세 가지', '오늘 나를 칭찬한다면?', '버리고 싶은 습관 하나', '친구에게 듣고 싶은 말', '요즘 고민 한 줄로 적기', '오늘 먹은 것 중 최고는?', '가장 편한 장소는 어디?', '다시 보고 싶은 영화는?', '이번 달 꼭 하고 싶은 것', '오늘을 색으로 말하면?', '내가 잘하는 것 세 가지', '요즘 갖고 싶은 것은?', '오늘 가장 집중한 시간은?', '어릴 때 꿈은 뭐였어?', '10년 뒤의 나는 어떨까?', '오늘 놓아 주고 싶은 감정', '내일의 나에게 부탁할 것'];
const PAL = ['#ffb3c0', '#ffd968', '#aee3b9', '#a9dcf3', '#ffc79b', '#d9c8f0', '#e3e0d8'];
const NOTE = ['#fff07c', '#ffb9c8', '#b8ecc4', '#b5e3f8', '#ffcf9e', '#ffffff'];
const TXC = ['#e6324b', '#ff7a1a', '#e0a100', '#2f9e55', '#1779b8', '#e4569b', '#4b2430'];
const TAPES = [['#ffb3c0', 'repeating-linear-gradient(90deg,#e6324b55 0 9px,transparent 9px 18px),repeating-linear-gradient(#e6324b55 0 8px,transparent 8px 16px)'], ['#ffe27a', 'radial-gradient(circle,#fff 4px,transparent 4.500px) 0 0/18px 16px'], ['#a9dcf3', 'repeating-linear-gradient(45deg,#fff 0 6px,transparent 6px 15px)'], ['#aee3b9', 'radial-gradient(circle at 50% 50%,#22804a 3px,transparent 3.500px) 0 0/14px 11px'], ['#e6324b', 'repeating-linear-gradient(90deg,#fff 0 4px,transparent 4px 13px)'], ['#33456b', 'radial-gradient(circle,#ffe27a 2px,transparent 2.500px) 0 0/22px 16px,radial-gradient(circle,#fff 1.300px,transparent 1.700px) 9px 7px/17px 15px'], ['#fff5e8', 'linear-gradient(#ff8fa3 4px,transparent 4px 28px,#ff8fa3 28px)'], ['#ffc79b', 'conic-gradient(#fff 25%,transparent 25% 50%,#fff 50% 75%,transparent 75%) 0 0/16px 16px']];
const tapeBg = i => { const t = TAPES[i] || TAPES[0]; return `background:${t[1]};background-color:${t[0]}`; };
const WORDS = ['갓생 가자', '오늘도 수고했어', '최애 최고', '시험 끝!', '꿀잠 예약', '할 수 있다', '행복 충전', '덕질 중', '불금', '용돈 받은 날', '방학이다', '벼락치기'];
const SKINS = [['cherry', '체리', '#ff9db0', '#e6324b'], ['soda', '소다', '#8fd8f2', '#1779b8'], ['lemon', '레몬', '#ffe270', '#f08a24'], ['clover', '클로버', '#a9e0b4', '#22804a'], ['linen', '리넨', '#d9cfc3', '#7a6455'], ['night', '별밤', '#20283f', '#4a5fa8']];
const FONTS = [['Gaegu', '개구쟁이'], ['Gamja Flower', '감자꽃'], ['Hi Melody', '하이멜로디'], ['Nanum Pen Script', '나눔펜'], ['Poor Story', '푸어스토리'], ['Gowun Dodum', '고운돋움']];
const PAPERS = [['line', '줄'], ['grid', '모눈'], ['dot', '점'], ['heart', '하트'], ['blank', '무지'], ['pink', '딸기우유'], ['sky', '소다'], ['butter', '버터'], ['kraft', '크라프트'], ['black', '블랙']];
const SUB0 = { s1: { n: '국어', c: '#ff9fb0' }, s2: { n: '수학', c: '#8fd3ff' }, s3: { n: '영어', c: '#ffd968' }, s4: { n: '탐구', c: '#93d9a3' }, s5: { n: '독서', c: '#ffb98a' }, s6: { n: '기타', c: '#cfc3ea' } };
const HAB = [['물 마시기', 'drop'], ['책 읽기', 'books'], ['운동', 'trophy'], ['일찍 자기', 'moon'], ['방 정리', 'spark'], ['비타민', 'cherry']];
const MONTHC = ['#ffb3c0', '#ff8fa3', '#ffc1d5', '#c7ebb5', '#8edba5', '#a9e4dc', '#8fd3ff', '#ffe27a', '#ffcf8a', '#ffb07a', '#e2b799', '#ff9a9a'];

/* ───────── 저장소: 항목 단위로 합쳐서 모든 기기에 동기화 ───────── */
const S = { days: {}, meta: {}, boards: {}, ink: {} };
const HOST = window.boksl, NAT = HOST.native, SK = 'boksl27';
let saved = LS.get(SK) || {}, pend = saved.pend || {}, owner = saved.uid || null, fly = {}, db = null, base = '', mode = 'wait', timers = {}, undo = [], lsT, lsOK = true;
for (const k in pend) { const [col, id] = k.split('/'); if (S[col]) S[col][id] = merge(S[col][id] || {}, clone(pend[k])); }
const get = (col, id) => S[col][id] || {};
const keep = () => { clearTimeout(lsT); lsT = setTimeout(keepNow, 250); };
function keepNow() { clearTimeout(lsT); const all = {}; for (const k in fly) all[k] = clone(fly[k]); for (const k in pend) all[k] = merge(all[k] || {}, pend[k]); const ok = LS.set(SK, HOST.lock.state === 'open' ? { uid: owner } : { pend: all, uid: owner }); if (!ok && lsOK && mode === 'local') toast('이 브라우저에는 저장할 수 없어요'); lsOK = ok; }
function patch(col, id, data, o = {}) {
  if (o.undo) { undo.push({ col, id, data: inverse(get(col, id), data) }); if (undo.length > 60) undo.shift(); $$('[data-a=undo]').forEach(u => u.disabled = false); }
  S[col][id] = merge(S[col][id] || {}, clone(data));
  const k = col + '/' + id; pend[k] = merge(pend[k] || {}, clone(data));
  keep(); later(k, o.fast || HOST.lock.state === 'open' ? 120 : 600); badge();
}
function later(k, ms) { clearTimeout(timers[k]); timers[k] = setTimeout(() => flush(k), ms); }
const wait = ms => new Promise(r => setTimeout(r, ms));
async function flush(k) {
  if (!db || !base || fly[k] || !pend[k] || mode === 'local') return;
  const data = pend[k]; delete pend[k]; fly[k] = data; badge();
  const [col, id] = k.split('/'), ref = db.doc(`${base}/${col}/${id}`);
  let again = 0;
  try {
    try { await ref.update(data); }
    catch (e) {
      if (e?.code !== 'invalid_argument') throw e;
      const s = await ref.get();
      if (s.exists) throw e;
      if (s.metadata?.fromCache) throw { code: 'unavailable' };
      await ref.set(data);
    }
  } catch (e) {
    pend[k] = merge(clone(data), pend[k] || {});
    if (['invalid_argument', 'revoked', 'not_granted', 'capability_disabled', 'capability_removed'].includes(e?.code)) { mode = 'local'; toast('클라우드에 저장할 수 없어 이 기기에 보관해요'); }
    else if (e?.code === 'quota_exceeded') { again = 60000; toast('저장 공간이 가득 찼어요. 펜 그림이나 기록을 조금 지워 주세요'); }
    else again = 4000 + Math.random() * 2000;
  }
  delete fly[k]; keep(); badge();
  if (pend[k]) later(k, again || 100);
}
const flushAll = () => Object.keys(pend).forEach(flush);
/* 아직 넘기지 않은 글까지 모두 저장소에 넣고 기다리기 */
HOST.drain = async () => { for (let i = 0; i < 8; i++) { flushAll(); await wait(15); await HOST.settle(); if (!Object.keys(pend).length && !Object.keys(fly).length) break; } keepNow(); };
addEventListener('pagehide', () => { keepNow(); if (HOST.lock.state === 'open') flushAll(); }); addEventListener('online', flushAll);
document.addEventListener('visibilitychange', () => { if (document.hidden) { keepNow(); flushAll(); } });
function badge() {
  const [c, t] = HOST.status(); document.documentElement.dataset.sync = c === 'local' ? 'local' : c === 'wait' ? 'wait' : 'ok';
  $$('.sync').forEach(s => { s.className = 'sync ' + c; $('span', s).textContent = t; s.setAttribute('aria-label', '동기화 상태: ' + t); });
}
HOST.sync.addEventListener('change', badge);
function take(col, id, data) {
  const k = col + '/' + id, next = merge(merge(clone(data || {}), clone(fly[k] || {})), clone(pend[k] || {}));
  if (same(next, S[col][id] || {})) return false;
  S[col][id] = next; return true;
}
let inkOff = null, inkKey = '';
function watchInk(id) {
  if (!db || !base || id === inkKey) return; inkOff?.(); inkKey = id;
  inkOff = db.doc(`${base}/ink/${id}`).onSnapshot(s => { if (s.exists && take('ink', id, s.data())) remote(); }, () => { inkKey = ''; });
}
let ready = false;
async function connect() {
  const use = n => window.claude?.use ? window.claude.use(n).catch(() => null) : Promise.resolve(null);
  use('assets').then(a => { assets = a; if (tray.tab === 'photo') drawTray(); });
  use('downloads').then(d => { downloads = d; });
  const [d, u] = await Promise.all([use('db'), use('user')]);
  const id = d && u ? await u.id() : null;
  if (!id) { mode = 'local'; ready = true; badge(); return; }
  if (owner && owner !== id) { pend = {}; for (const c in S) S[c] = {}; undo = []; render(); }
  owner = id; db = d; base = `data/users/${id}/2027`; keep();
  const got = {};
  for (const col of ['days', 'meta', 'boards']) {
    db.collection(`${base}/${col}`).onSnapshot(q => {
      let ch = false; for (const s of q.docs) if (take(col, s.id, s.data())) ch = true;
      if (!q.metadata.fromCache) { got[col] = 1; if (got.days && got.meta && got.boards && mode === 'wait') { mode = 'sync'; ready = true; badge(); flushAll(); } }
      if (ch) remote();
    }, e => { mode = 'local'; ready = true; badge(); toast('동기화가 끊겼어요. 새로고침하면 다시 연결돼요'); });
  }
  watchInk(cvKey()); flushAll();
}

/* ───────── 화면 상태 ───────── */
let glass = false, view = 'one', part = '', held = false, date = clampD(logDay()), side = {}, sel = null, edit = false, busy = false, composing = false, dirty = false, subj = 's1', assets = null, downloads = null;
const tray = { open: false, tab: 'st', pen: null, shape: '', txs: 'out', txc: TXC[0], frame: 'pola', word: '' };
const month = () => date.slice(0, 7), yearOf = () => +date.slice(0, 4), thisYear = () => Math.max(2027, new Date().getFullYear());
const yy = () => yearOf() === new Date().getFullYear() ? '' : ` ’${date.slice(2, 4)}`;   // 올해가 아니면 연도 표시
const cfg = () => get('meta', 'settings');
/* 꾸미기 설정은 모든 기기에 맞추거나, 이 기기만 따로 둘 수 있음 */
const own = () => LS.get('bokslLook'), look = () => { const o = own(); return o ? { ...cfg(), ...o } : cfg(); };
const setLook = d => { const o = own(); if (o) LS.set('bokslLook', { ...o, ...d }); else patch('meta', 'settings', d); render(); };
const cur = () => clampD(view === 'one' || view === 'day' ? logDay() : today());   // 지금 화면에서 '오늘'
const hasCv = () => view === 'day' || view === 'month';
const cvCol = () => view === 'day' ? 'days' : 'boards', cvId = () => view === 'day' ? date : month();
const cvKey = () => (view === 'day' ? 'd' : 'b') + cvId();
const wrote = d => d && (d.line?.trim() || d.text?.trim() || d.mood || list(d.items, 't').length || list(d.todos, 't').length || list(d.events, 't').length || Object.values(d.plan || {}).some(Boolean));
const count = () => Object.keys(S.days).filter(k => wrote(S.days[k])).length;
/* 복슬이 성장: 선물 사이가 조금씩 길어져 24개를 모으는 데 368일치 기록이 듦. spent는 이미 깎은 털(기록한 날 수)이고, 1.3까지는 늘 3일에 한 번이었음 */
const GAPS = [3, 4, 5, 7, 7, 10, 10, 14, 14, 14, 14, 14], shears = () => cfg().shears || 0, need = () => GAPS[shears()] || 21, spent = () => cfg().spent ?? shears() * 3, wool = () => Math.max(0, count() - spent()), fluff = () => Math.min(5, wool() / need() * 5);
const unlocked = h => REWARDS.findIndex(r => r[0] === h) < shears();
/* 쓰는 방식: 고른 것에 맞는 칸만 보여 줌. 이미 적은 칸은 숨기지 않음 */
const USES = [['study', '공부', 'pencil'], ['work', '일', 'bag'], ['home', '집과 가족', 'tulip'], ['log', '기록만', 'moon']];
const use = () => cfg().use || 'study', shows = k => !(({ work: ['tt'], home: ['tt', 'ten'], log: ['tt', 'ten', 'habit', 'ev'] })[use()] || []).includes(k);
const SUBW = ['업무', '회의', '공부', '집안일', '운동', '기타'];
const subs = () => { const b = clone(SUB0); if (use() !== 'study') Object.values(b).forEach((x, i) => { x.n = SUBW[i]; }); return merge(b, clone(get('meta', 'subjects'))); };
const onSub = c => 'color:#4b2430;--ci:#4b2430;--c:' + c;

/* ───────── 화면 조각 ───────── */
const inp = (path, v, ph, extra = '') => `<input data-f="${esc(path)}" value="${esc(v)}" placeholder="${esc(ph)}" aria-label="${esc(ph)}" maxlength="200" autocomplete="off" ${extra}>`;
const evDate = d => list(get('days', d).events, 't').sort((a, z) => (a.h || '99') < (z.h || '99') ? -1 : 1);
const face = (m, a = '') => `<img src="${stickerSrc('m_' + m)}" alt="${esc((MOODS.find(x => x[0] === m) || [])[1] || '')}" ${a}>`;
const todoRow = (d, t) => `<div class="row ${t.d ? 'done' : ''}"><button class="tick" role="checkbox" aria-checked="${!!t.d}" aria-label="완료" data-a="todo" data-d="${d}" data-id="${esc(t.id)}"><i>${line('check', 18)}</i></button>${inp(`days|${d}|todos.${t.id}.t`, t.t, '할 일')}<button class="del" data-a="tdel" data-d="${d}" data-id="${esc(t.id)}" aria-label="할 일 지우기">${line('x', 18)}</button></div>`;
const dday = s => { const n = gap(today(), s); return n === 0 ? 'D-DAY' : n > 0 ? 'D-' + n : 'D+' + -n; };
function nearest() { const a = list(get('meta', 'dday').list, 'n').filter(x => x.d && x.d >= today()).sort((x, y) => x.d < y.d ? -1 : 1); return a[0] || (today().slice(5, 7) === '12' ? { n: `${new Date().getFullYear() + 1}년 새해`, d: `${new Date().getFullYear() + 1}-01-01` } : null); }

const ask = () => QS[Math.abs(gap('2027-01-01', date)) % QS.length];
/* ───────── 오늘 한 줄: 처음 열리는 화면. 아침엔 꼭 할 한 가지, 밤엔 기분과 한 줄 ───────── */
function vOne() {
  const d = get('days', date), t = D(date), now = logDay(), h = new Date().getHours(), one = d.todos?.one, has = !!one?.t?.trim(), ln = !!d.line?.trim(), n = nearest(), live = date === now;
  const am = part ? part === 'am' : date > now || live && h >= 4 && h < 16 && !d.mood && !ln;
  const y = plus(date, -1), yo = get('days', y).todos?.one, left = live && !has && yo?.t?.trim() && !yo.d;
  const w = wool(), nd = need(), full = w >= nd, ok = am ? has : ln || d.mood, nm = esc(cfg().name || '복슬이');
  const say = am ? has ? one.d ? '벌써 해냈네요!' : '좋아요, 이거 하나면 충분해요' : '하나만 정하면 돼요' : ln && d.mood ? '오늘 기록 끝. 이제 쉬어요' : ok ? '이만큼만 써도 오늘 기록이에요' : '기분만 골라도 괜찮아요';
  const tick = `<button class="tick" role="checkbox" aria-checked="${!!one?.d}" aria-label="완료" data-a="todo" data-d="${date}" data-id="one"><i>${line('check', 18)}</i></button>`;
  const wk = Array.from({ length: 7 }, (_, i) => plus(monday(date), i));
  return `<div class="oh"><b>${t.getDate()}</b><span>${t.getMonth() + 1}월 ${WK[t.getDay()]}요일<small>${esc(holiday(date) || fun(date) || (live && date !== today() ? '어젯밤 기록' : t.getFullYear() + '년'))}</small></span>${n && n.d ? `<button class="chip" data-a="go" data-v="book">${esc(n.n)} <b>${dday(n.d)}</b></button>` : ''}</div>${quietBar()}
  <div class="ap" role="group" aria-label="아침과 밤"><button data-a="part" data-k="am" aria-pressed="${am}">${icon('sun')}아침</button><button data-a="part" data-k="pm" aria-pressed="${!am}">${icon('moon')}밤</button></div>
  <form class="oq" data-form="one">${am ? `<h3><label for="o1">오늘 꼭 할 한 가지는?</label></h3><div class="ol ${one?.d ? 'done' : ''}">${has ? tick : ''}${inp(`days|${date}|todos.one.t`, one?.t, '한 가지만 적어요', 'id="o1"')}</div>${left ? `<button type="button" class="chip" data-a="carry">어제 못 한 것 이어서 하기: ${esc(yo.t.slice(0, 24))}</button>` : ''}` :
  `${has ? `<div class="row ${one.d ? 'done' : ''}">${tick}<span class="ot">${esc(one.t)}</span></div>` : ''}<h3>${live ? '오늘' : '이날'} 기분은?</h3><div class="om">${MOODS.map(m => `<button type="button" data-a="setmood" data-k="${m[0]}" style="--c:${m[2]}" aria-pressed="${d.mood === m[0]}">${face(m[0], 'aria-hidden="true"')}${m[1]}</button>`).join('')}</div><h3><label for="o2">한 줄만 남겨요</label></h3><div class="ol">${inp(`days|${date}|line`, d.line, ask(), 'id="o2"')}</div>`}<button class="btn" id="ok">${ok ? '다 썼어요' : '남기기'}</button></form>
  <div class="os ${ok ? 'ok' : ''}" role="status">${art(sheep(ok ? 'best' : 'calm', cfg().hat || '', fluff()), 'me')}<div><b>${say}</b>${live && !am && ok && D(date).getDay() === 0 ? `<button class="chip" data-a="go" data-v="recap">이번 주 돌아보기</button>` : ''}${full ? `<button class="chip" data-a="go" data-v="sheep">${nm} 털 깎아 주기</button>` : `<small>${nm} 털 ${w}/${nd}</small><div class="wool"><i style="width:${w / nd * 100}%"></i></div>`}</div></div>
  <div class="ow" role="group" aria-label="이번 주">${wk.map(k => { const x = get('days', k), o = k < FIRST || k > LAST; return `<button data-a="oday" data-d="${k}" ${o ? 'disabled' : ''} ${k === date ? 'aria-current="date"' : ''} aria-label="${+k.slice(5, 7)}월 ${+k.slice(8)}일${wrote(x) ? ', 기록함' : ''}">${WK[D(k).getDay()]}${x.mood ? face(x.mood) : `<i class="${wrote(x) ? 'w' : ''}">${+k.slice(8)}</i>`}</button>`; }).join('')}</div>
  <button class="btn sub open" data-a="diary">${icon('daisy')}다이어리 펼치기</button>
  ${cfg().use ? '' : `<section class="ou"><b>어떻게 쓰고 싶어요?</b><small>고른 것에 맞는 칸만 보여 줘요. 설정에서 언제든 바꿀 수 있어요.</small><div class="chips">${USES.map(u => `<button class="chip" data-a="use" data-k="${u[0]}">${icon(u[2])}${u[1]}</button>`).join('')}</div></section>`}`;
}
function vPlan() {
  const d = get('days', date), todos = list(d.todos, 't'), ev = evDate(date), sb = subs(), n = nearest(), w = D(date).getDay();
  const cells = i => { const s = sb[d.plan?.[i]]; return s ? `style="--c:${esc(s.c)}"` : ''; };
  const hour = h => `<span>${pad(h % 24)}</span>` + [0, 1, 2, 3, 4, 5].map(m => `<i data-c="${(h - 6) * 6 + m}" ${cells((h - 6) * 6 + m)}></i>`).join('');
  const total = Object.values(d.plan || {}).filter(Boolean).length * 10, tm = cfg().timer;
  const tt = w > 0 && w < 6 ? Array.from({ length: 8 }, (_, i) => get('meta', 'tt').c?.[`${w}-${i + 1}`]).map((v, i) => v ? [i + 1, v] : 0).filter(Boolean) : [];
  const hs = list(get('meta', 'habits').list, 'n');
  return quietBar('pc') + (n ? `<button class="dd" data-a="go" data-v="book">${icon('alarm')}<span>${esc(n.n)}</span><b>${dday(n.d)}</b></button>` : '') +
  `<section class="sec"><h3>${icon('moon')}오늘 한 줄<button class="chip first" data-a="first">한 줄 화면으로</button></h3><div class="row">${inp(`days|${date}|line`, d.line, '오늘을 한 줄로 남겨요')}</div></section><section class="sec"><h3>${icon('clover')}할 일<small>${todos.length ? `${todos.filter(t => t.d).length}/${todos.length} 완료` : ''}</small></h3>${todos.map(t => todoRow(date, t)).join('') || '<p class="empty">오늘 꼭 할 일 하나부터 적어 볼까요?</p>'}<form class="add" data-form="todo" data-d="${date}"><input id="nt" placeholder="할 일 추가" aria-label="할 일 추가" maxlength="200" autocomplete="off"><button class="btn" aria-label="할 일 넣기">${line('plus')}</button></form></section>
  ${!shows('ev') && !ev.length ? '' : `<section class="sec"><h3>${icon('alarm')}일정</h3>${ev.map(e => `<div class="row"><button class="dotb" data-a="evc" data-id="${esc(e.id)}" aria-label="일정 색 바꾸기"><i class="dot" style="--c:${PAL[e.c % 7] || PAL[0]}"></i></button>${inp(`days|${date}|events.${e.id}.h`, e.h, '시간', 'type="time" class="time"')}${inp(`days|${date}|events.${e.id}.t`, e.t, '일정')}<button class="del" data-a="evdel" data-id="${esc(e.id)}" aria-label="일정 지우기">${line('x', 18)}</button></div>`).join('')}<form class="add" data-form="ev"><input id="nh" type="time" aria-label="시간"><input id="ne" placeholder="약속, 마감, 병원" aria-label="일정 추가" maxlength="100" autocomplete="off"><button class="btn" aria-label="일정 넣기">${line('plus')}</button></form></section>`}` +
  (tt.length && shows('tt') ? `<section class="sec"><h3>${icon('bag')}오늘 시간표</h3><div class="chips">${tt.map(x => `<span class="chip" style="padding:0 13px"><small>${x[0]}</small>${esc(x[1])}</span>`).join('')}</div></section>` : '') +
  (!shows('habit') && !hs.length ? '' : `<section class="sec"><h3>${icon('star')}습관</h3>${hs.length ? `<div class="chips">${hs.map(h => `<button class="chip" data-a="habit" data-id="${esc(h.id)}" data-d="${date}" aria-pressed="${!!get('meta', 'habits').log?.[h.id]?.[date]}">${icon(h.i)}${esc(h.n)}</button>`).join('')}</div>` : `<button class="btn sub" data-a="go" data-v="book">매일 할 습관 고르기</button>`}</section>`) + (!shows('ten') && !total && !tm ? '' : `
  <section class="sec"><h3>${icon('pencil')}10분 플래너<small>${total ? `${total / 60 | 0}시간 ${total % 60}분` : ''}</small></h3>
  <div class="chips">${Object.entries(sb).map(([k, s]) => `<button class="chip" data-a="subj" data-id="${esc(k)}" aria-pressed="${subj === k}" style="${subj === k ? onSub(esc(s.c)) : ''};padding-left:12px"><i class="dot" style="--c:${esc(s.c)}"></i>${esc(s.n)}</button>`).join('')}<button class="chip" data-a="subedit" aria-label="과목 고치기" style="padding:0 11px">${line('pen', 20)}</button></div>
  <div class="timer"><button class="btn" data-a="timer">${tm ? line('stop', 20) + '끝내기' : line('play', 20) + '집중 시작'}</button><b id="clock"></b>${tm ? `<span>${esc(sb[tm.s]?.n)}</span>` : '<span class="note" style="margin:0">칸을 문질러 칠해도 돼요</span>'}</div>
  <div class="ten two" id="ten" style="grid-template-columns:1fr 1fr"><div class="ten" style="margin:0;align-content:start">${Array.from({ length: 12 }, (_, i) => hour(i + 6)).join('')}</div><div class="ten" style="margin:0;align-content:start">${Array.from({ length: 12 }, (_, i) => hour(i + 18)).join('')}</div></div></section>`);
}
function itemHTML(i) {
  const st = `left:${+i.x}px;top:${+i.y}px;--r:${+i.r || 0}deg;--s:${+i.s || 1};z-index:${+i.z || 0};`, on = sel === i.id;
  const a = (cls, css = '') => `<div class="it ${i.t} ${cls} ${i.f ? 'fl' : ''} ${on ? 'on' : ''} ${on && edit ? 'edit' : ''} ${i.id === fresh ? 'pop' : ''}" data-it="${esc(i.id)}" style="${st}${css}">`;
  const f = `${cvCol()}|${cvId()}|items.${i.id}.v`, ro = on && edit ? '' : 'tabindex="-1"';
  if (i.t === 's') return a('') + `<img src="${stickerSrc(i.k)}" alt=""></div>`;
  if (i.t === 'n') return a(esc(i.k), `--c:${NOTE[i.c % 6] || NOTE[0]}`) + (i.k === 'heart' ? '<svg viewBox="0 0 100 100"><path d="M50 90C4 58 8 14 34 14q11 0 16 11 5-11 16-11c26 0 30 44-16 76z"/></svg>' : '') + `<textarea data-f="${esc(f)}" ${ro} maxlength="300" aria-label="포스트잇" placeholder="${on ? '여기에 메모' : ''}">${esc(i.v)}</textarea></div>`;
  if (i.t === 'w') return a('', `width:${+i.w || 180}px;${tapeBg(i.k)}`) + '</div>';
  if (i.t === 'x') return a('') + `<span class="tx ${esc(i.k)}" style="--c:${TXC[i.c % 7] || TXC[0]}">${esc(i.v)}</span></div>`;
  if (i.t === 'p') return a('') + `<span class="ph ${esc(i.k)}" style="--c:${TXC[i.c % 7] || TXC[6]}">${(i.a || []).slice(0, 4).map(x => `<img src="${photoURL(x)}" data-photo="${esc(x)}" alt="내 사진">`).join('')}${i.k === 'pola' || i.k === 'four' ? `<input data-f="${esc(f)}" ${ro} value="${esc(i.v)}" maxlength="24" aria-label="사진 글">` : ''}</span></div>`;
  return '';
}
const inkPath = s => { const n = s.p.split(' ').map(Number); let d = `M${n[0]} ${n[1]}`; if (n.length < 5) d += `l.1 .1`; for (let i = 2; i + 3 < n.length; i += 2) d += `Q${n[i]} ${n[i + 1]} ${(n[i] + n[i + 2]) / 2} ${(n[i + 1] + n[i + 3]) / 2}`; return d; };
const inkHTML = s => { const d = inkPath(s), a = `data-ink="${esc(s.id)}" d="${esc(d)}"`; return s.k === 'hi' ? `<path ${a} stroke="${esc(s.c)}" stroke-width="16" opacity=".42"/>` : `<path ${a} stroke="${esc(s.c)}" stroke-width="${+s.w || 3}"/>` + (s.k === 'gl' ? `<path d="${esc(d)}" stroke="#fff" stroke-width="2" stroke-dasharray="1 9" pointer-events="none"/>` : ''); };
const drawInk = () => list(get('ink', cvKey()).s, 'p').map(inkHTML).join('');
function canvas(inner, paper) {
  return `<div class="cv" id="cv"><div class="pg ${tray.pen && tray.open ? 'pen' : ''}" id="pg" data-p="${['pink', 'sky', 'butter', 'kraft', 'black'].includes(paper) ? paper : ''}"><div class="pp ${esc(paper)}"></div>${inner}<div class="items">${list(get(cvCol(), cvId()).items, 't').map(itemHTML).join('')}</div><svg class="ink">${drawInk()}</svg></div></div>`.replace(' data-p=""', '');
}
function vDiary() {
  const d = get('days', date), t = D(date), m = MOODS.find(x => x[0] === d.mood), w = WEATHER.find(x => x[0] === d.wx);
  
  return canvas(`<div class="dh"><span class="n">${t.getDate()}</span><span class="w">${t.getMonth() + 1}월 ${WK[t.getDay()]}요일<small>${esc(holiday(date) || fun(date) || t.getFullYear() + '년')}</small></span><button data-a="mood" aria-label="기분 고르기">${m ? face(m[0]) : '기분'}</button><button data-a="wx" aria-label="날씨 고르기">${w ? icon(w[0]) : '날씨'}</button></div>
  <label class="song">${icon('cd')}${inp(`days|${date}|song`, d.song, '오늘의 노래')}</label>
  <div class="q">${ask()}</div><textarea class="txt" data-f="days|${date}|text" aria-label="일기" placeholder="여기에 오늘을 적어요" maxlength="20000">${esc(d.text)}</textarea>`, d.paper || cfg().paper || 'line');
}
function vCal() {
  const m = month(), [y, mo] = m.split('-').map(Number), n = new Date(y, mo, 0).getDate(), f = new Date(y, mo - 1, 1).getDay(), t = today();
  const cy = {}, tulip = k => cy[k] ? `<i class="cy ${cy[k][0]}">${icon('tulip')}</i>` : ''; for (const x of rhythms().filter(x => x.k === 'cycle' && x.c !== '0' && x.d)) { for (const d of RH.ahead(x, t, 3)) cy[d] ||= ['next', RH.name(x) + ' 예정']; for (const d of RH.starts(x)) cy[d] = ['on', RH.name(x) + ' 시작한 날']; }
  let h = [...WK].map((w, i) => `<b class="${i ? i === 6 ? 'sat' : '' : 'sun'}">${w}</b>`).join('') + '<u></u>'.repeat(f);
  for (let i = 1; i <= n; i++) {
    const k = `${m}-${pad(i)}`, d = get('days', k), w = D(k).getDay(), it = list(d.items, 't').filter(x => x.t === 's').pop(), ev = evDate(k), hol = holiday(k);
    h += `<button data-a="open" data-d="${k}" class="${k === t ? 'now' : ''}" aria-label="${mo}월 ${i}일 ${esc(hol || fun(k) || '')}${cy[k] ? ' ' + esc(cy[k][1]) : ''}">${tulip(k)}<span class="d ${hol || !w ? 'sun' : w === 6 ? 'sat' : ''}">${i}</span>${hol || fun(k) ? `<span class="h">${hol || fun(k)}</span>` : ''}${ev.slice(0, 2).map(e => `<span class="ev" style="--c:${PAL[e.c % 7] || PAL[0]}">${esc(e.t)}</span>`).join('')}${it ? `<img class="k" src="${stickerSrc(it.k)}" alt="">` : ''}${d.mood ? face(d.mood) : ''}</button>`;
  }
  const g = get('boards', m), goals = list(g.goals, 't');
  return `<section class="sec"><h3 class="mh">${mo}월<small>${y}</small></h3><div class="cal">${h}</div>${Object.keys(cy).some(k => k.startsWith(m)) ? `<p class="cyl"><i class="cy on">${icon('tulip')}</i>시작한 날<i class="cy next">${icon('tulip')}</i>예정일</p>` : ''}</section><section class="sec"><h3>${icon('tulip')}${mo}월에 꼭 할 것</h3>${goals.map(x => `<div class="row ${x.d ? 'done' : ''}"><button class="tick" role="checkbox" aria-checked="${!!x.d}" aria-label="완료" data-a="goal" data-id="${esc(x.id)}"><i>${line('check', 18)}</i></button>${inp(`boards|${m}|goals.${x.id}.t`, x.t, '목표')}<button class="del" data-a="gdel" data-id="${esc(x.id)}" aria-label="목표 지우기">${line('x', 18)}</button></div>`).join('')}<form class="add" data-form="goal"><input id="ng" placeholder="이달의 목표 추가" aria-label="이달의 목표 추가" maxlength="100" autocomplete="off"><button class="btn" aria-label="목표 넣기">${line('plus')}</button></form></section>`;
}
const vBoard = () => { const g = get('boards', month()); return canvas(`<div class="dh" style="height:70px"><span class="n" style="font-size:44px">${+month().slice(5)}월</span><span class="w">콜라주<small>좋아하는 걸 마음껏 붙여요</small></span></div>`, g.paper || 'dot'); };
const monday = s => plus(s, -((D(s).getDay() + 6) % 7));
function vDays(from, n) {
  return Array.from({ length: n }, (_, i) => plus(from, i)).map(k => {
    const d = get('days', k), t = D(k), out = k < FIRST || k > LAST;
    return `<div class="wd"><button data-a="open" data-d="${k}" class="${k === today() ? 'now' : ''}" ${out ? 'disabled' : ''}>${WK[t.getDay()]}<b>${t.getDate()}</b>${d.mood ? face(d.mood) : ''}</button><div>${holiday(k) || fun(k) ? `<div class="evl">${holiday(k) || fun(k)}</div>` : ''}${evDate(k).map(e => `<div class="evl"><i class="dot" style="--c:${PAL[e.c % 7] || PAL[0]}"></i>${esc(e.h || '')} ${esc(e.t)}</div>`).join('')}${list(d.todos, 't').map(x => todoRow(k, x)).join('')}${out ? '' : `<form class="add" data-form="todo" data-d="${k}"><input id="w${k}" placeholder="할 일 추가" aria-label="${t.getDate()}일 할 일 추가" maxlength="200" autocomplete="off"></form>`}${d.line?.trim() ? `<p class="ln">${esc(d.line)}</p>` : ''}${d.text ? `<p>${esc(d.text.slice(0, 120))}</p>` : ''}</div></div>`;
  }).join('');
}
const vWeekMemo = () => { const k = 'w' + monday(date); return `<section class="sec" style="margin-top:16px"><h3>${icon('daisy')}이번 주 메모</h3><textarea class="fld" style="height:170px;padding:12px;resize:vertical;font:22px/1.400 var(--hand),var(--ui)" data-f="meta|weeks|${k}" maxlength="3000" aria-label="이번 주 메모" placeholder="준비물, 약속, 잊으면 안 되는 것">${esc(get('meta', 'weeks')[k])}</textarea></section>`; };
/* ───────── 주간 회고: 남긴 날만 모아 다시 보고, 마음에 남는 한 줄을 고름. 빈 날은 말하지 않음 ───────── */
const said = d => (d.line?.trim() || d.text?.split('\n').map(x => x.trim()).find(Boolean) || '').slice(0, 200);
const wkKeys = m => Array.from({ length: 7 }, (_, i) => plus(m, i)), wkName = m => { const a = D(m), z = D(plus(m, 6)); return `${a.getMonth() + 1}월 ${a.getDate()}일 ~ ${z.getMonth() === a.getMonth() ? '' : z.getMonth() + 1 + '월 '}${z.getDate()}일`; };
const ga = w => (w.charCodeAt(w.length - 1) - 0xAC00) % 28 ? '이' : '가';
const recapBtn = () => { const m = monday(date), v = get('meta', 'picks')[m]?.t?.trim(); return m > today() ? '' : `<button class="rb" data-a="go" data-v="recap">${icon('daisy')}<span>${m === monday(today()) ? '이번 주' : '이 주'} 돌아보기${v ? `<small>${esc(v)}</small>` : ''}</span>${line('right', 20)}</button>`; };
function vRecap() {
  const m = monday(date), now = m === monday(cur()), ds = wkKeys(m).map(k => [k, get('days', k)]).filter(([, d]) => wrote(d)), pk = get('meta', 'picks')[m]?.t || '';
  const head2 = `<div class="rh"><small>${wkName(m)}</small><b>나의 한 주</b></div>`;
  if (!ds.length) return head2 + `<div class="re">${art(sheep('calm', cfg().hat || '', 1), 'me')}<p>${m > today() ? '아직 오지 않은 주예요' : now ? '이번 주 이야기는 이제 시작이에요' : '이 주는 조용히 지나갔어요'}</p>${now ? '<button class="btn sub" data-a="lastweek">지난주 보기</button>' : ''}</div>`;
  const n = MOODS.map(x => [ds.filter(([, d]) => d.mood === x[0]).length, x]).sort((a, z) => z[0] - a[0]), md = ds.filter(([, d]) => d.mood).length;
  const ones = ds.map(([, d]) => d.todos?.one).filter(x => x?.t?.trim()), done = ds.reduce((a, [, d]) => a + list(d.todos, 't').filter(x => x.d && x.id !== 'one').length, 0), min = ds.reduce((a, [, d]) => a + Object.values(d.plan || {}).filter(Boolean).length, 0) * 10, od = ones.filter(x => x.d).length;
  const f = [md > 1 && (n[0][0] > n[1][0] ? [face(n[0][1][0]), `‘${n[0][1][1]}’${ga(n[0][1][1])} 가장 많았어요`] : [icon('rainbow'), '여러 기분이 오간 한 주였어요']), od && [icon('star'), `꼭 할 한 가지, ${ones.length > od ? `${ones.length}개 중 ` : ''}${od}개를 해냈어요`], done && [icon('clover'), `할 일 ${done}개를 끝냈어요`], min && [icon('pencil'), `${min >= 60 ? (min / 60 | 0) + '시간 ' : ''}${min % 60 ? min % 60 + '분 ' : ''}집중했어요`]].filter(Boolean);
  const row = ([k, d]) => { const v = said(d), x = v || (d.song?.trim() ? '♪ ' + d.song.trim() : ''), mo = MOODS.find(q => q[0] === d.mood), ph = list(d.items, 't').find(i => i.t === 'p' && i.a?.[0]), in1 = `<i>${WK[D(k).getDay()]}<small>${+k.slice(8)}</small></i>${mo ? face(mo[0]) : '<u></u>'}<span class="${v ? '' : 'q0'}">${esc(x || (mo ? mo[1] : '기록한 날'))}</span>${ph ? `<img class="rp" src="${photoURL(ph.a[0])}" data-photo="${esc(ph.a[0])}" alt="내 사진">` : ''}`; return v ? `<button class="rr" data-a="pick" data-d="${k}" aria-pressed="${pk === v}">${in1}</button>` : `<div class="rr">${in1}</div>`; };
  const any = ds.some(([, d]) => said(d));
  return head2 + `<div class="rl">${ds.map(row).join('')}</div>${f.length ? `<div class="rf">${f.map(x => `<p>${x[0]}${x[1]}</p>`).join('')}</div>` : ''}
  <section class="rk"><h3><label for="rk">이번 주에 남기고 싶은 한 줄</label></h3><p class="note">${any ? '위에서 하나를 누르거나 직접 적어요. 안 골라도 괜찮아요.' : '생각나는 게 있으면 적어요. 비워 둬도 괜찮아요.'}</p><div class="ol">${inp(`meta|picks|${m}.t`, pk, '이번 주를 한 줄로', 'id="rk"')}</div>${pk.trim() ? '<p class="rs" role="status">남겼어요. 한 해 화면에 차곡차곡 모여요</p>' : ''}</section>
  <div class="rg"><button class="btn sub" data-a="go" data-v="week">주간으로</button><button class="btn sub" data-a="lines">올해의 문장</button></div>`;
}
/* 고른 줄 모아 보기. 해를 걸친 주는 목요일이 든 해로 */
function vLines() {
  const y = yearOf(), a = Object.entries(get('meta', 'picks')).filter(([k, v]) => /^\d{4}-\d\d-\d\d$/.test(k) && v?.t?.trim?.() && plus(k, 3).startsWith(y + '-')).sort((p, q) => p[0] < q[0] ? -1 : 1);
  return `<section class="sec" id="lines"><h3>${icon('daisy')}${y}년의 문장<small>${a.length ? a.length + '개' : ''}</small></h3>${a.map(([k, v]) => `<button class="rv" data-a="rday" data-d="${k}"><small>${wkName(k)}</small>${esc(v.t)}</button>`).join('') || '<p class="empty">주간 화면의 돌아보기에서 고른 한 줄이 여기에 모여요.</p>'}</section>`;
}
function vPixel() {
  const y = yearOf();
  let h = '<span></span>' + Array.from({ length: 12 }, (_, i) => `<b>${i + 1}</b>`).join('');
  for (let d = 1; d <= 31; d++) { h += `<span>${d}</span>`; for (let m = 1; m <= 12; m++) { const k = `${y}-${pad(m)}-${pad(d)}`; if (k < FIRST || d > new Date(y, m, 0).getDate()) { h += '<i></i>'; continue; } const o = MOODS.find(x => x[0] === get('days', k).mood); h += `<button data-a="open" data-d="${k}" aria-label="${m}월 ${d}일 ${o ? o[1] : ''}" title="${m}월 ${d}일${o ? ' ' + o[1] : ''}" class="${k === today() ? 'now' : ''}" ${o ? `style="--c:${o[2]}"` : ''}></button>`; } }
  return `<section class="sec"><h3>${icon('rainbow')}${y}년 마음 색<small>기분을 고르면 색이 채워져요</small></h3><div class="px">${h}</div></section>` + vLines();
}
function vYear() {
  const Y = yearOf(), L = Math.max(2027, Y);
  const ds = Object.entries(S.days).filter(([k]) => k.startsWith(Y + '-')), n = MOODS.map(m => ds.filter(([, d]) => d.mood === m[0]).length), mx = Math.max(1, ...n), bl = list(get('meta', 'bucket').list, 't').filter(x => (x.y || 2027) <= L && (!x.d || (x.dy || 2027) >= L));
  const st = ds.reduce((a, [, d]) => a + list(d.items, 't').length, 0), hr = ds.reduce((a, [, d]) => a + Object.values(d.plan || {}).filter(Boolean).length, 0) / 6;
  return `<div class="nums"><span><b>${ds.filter(([, d]) => wrote(d)).length}</b>기록한 날</span><span><b>${st}</b>붙인 꾸미기</span><span><b>${Math.round(hr * 10) / 10}</b>집중 시간</span></div>
  <section class="sec">${MOODS.map((m, i) => `<div class="bar">${face(m[0])}<span>${m[1]}</span><i style="width:${n[i] / mx * 100}%;--c:${m[2]}"></i><span>${n[i]}일</span></div>`).join('')}</section>
  <section class="sec"><h3>${icon('trophy')}${L} 버킷리스트<small>${bl.filter(x => x.d).length}/${Math.max(L % 100, bl.length)}</small></h3>${bl.map(x => `<div class="row ${x.d ? 'done' : ''}"><button class="tick" role="checkbox" aria-checked="${!!x.d}" aria-label="완료" data-a="buck" data-id="${esc(x.id)}"><i>${line('check', 18)}</i></button>${inp(`meta|bucket|list.${x.id}.t`, x.t, '버킷')}<button class="del" data-a="bdel" data-id="${esc(x.id)}" aria-label="버킷 지우기">${line('x', 18)}</button></div>`).join('') || `<p class="empty">${L}년이니까 ${L % 100}개! 첫 번째는 뭐예요?</p>`}<form class="add" data-form="bucket"><input id="nb" placeholder="이루고 싶은 것 추가" aria-label="버킷 추가" maxlength="120" autocomplete="off"><button class="btn" aria-label="버킷 넣기">${line('plus')}</button></form></section>`;
}
function vHabit() {
  const sn = use() === 'study' && BokslCal.suneung(today());
  const H = get('meta', 'habits'), hs = list(H.list, 'n'), m = month(), n = new Date(+m.slice(0, 4), +m.slice(5), 0).getDate(), dd = list(get('meta', 'dday').list, 'n').sort((a, z) => a.d < z.d ? -1 : 1);
  const streak = id => { let k = today(), c = 0; if (!H.log?.[id]?.[k]) k = plus(k, -1); while (H.log?.[id]?.[k]) { c++; k = plus(k, -1); } return c; };
  const free = HAB.filter(x => !hs.some(h => h.n === x[0]));
  return `<section class="sec"><h3>${icon('star')}${+m.slice(5)}월 습관</h3>${hs.map((h, i) => `<div class="hb"><div class="t">${icon(h.i)}${inp(`meta|habits|list.${h.id}.n`, h.n, '습관 이름')}<small>${streak(h.id)}일 연속</small><button class="mini" data-a="hdel" data-id="${esc(h.id)}" aria-label="습관 지우기">${line('x', 18)}</button></div><div class="hds">${Array.from({ length: n }, (_, j) => { const k = `${m}-${pad(j + 1)}`; return `<button data-a="habit" data-id="${esc(h.id)}" data-d="${k}" aria-pressed="${!!H.log?.[h.id]?.[k]}" aria-label="${j + 1}일" style="--c:${PAL[i % 7]}">${j + 1}</button>`; }).join('')}</div></div>`).join('')}<div class="chips" style="margin-top:12px">${free.map(x => `<button class="chip" data-a="hadd" data-n="${x[0]}" data-i="${x[1]}">${icon(x[1])}${x[0]}</button>`).join('')}</div><form class="add" data-form="habit"><input id="nhb" placeholder="나만의 습관 추가" aria-label="습관 추가" maxlength="30" autocomplete="off"><button class="btn" aria-label="습관 넣기">${line('plus')}</button></form></section>
  <section class="sec"><h3>${icon('alarm')}디데이</h3>${dd.map(x => `<div class="row"><b style="font:20px var(--ttl);width:78px;flex:none;color:var(--acc)">${x.d ? dday(x.d) : ''}</b>${inp(`meta|dday|list.${x.id}.n`, x.n, '이름')}<small style="flex:none">${x.d ? +x.d.slice(5, 7) + '.' + +x.d.slice(8) : ''}</small><button class="del" data-a="ddel" data-id="${esc(x.id)}" aria-label="디데이 지우기">${line('x', 18)}</button></div>`).join('')}${!sn || dd.some(x => x.d === sn) ? '' : `<div class="chips" style="margin-top:8px"><button class="chip" data-a="suneung">${icon('test')}수능 ${+sn.slice(5, 7)}월 ${+sn.slice(8)}일 넣기</button></div>`}<form class="add" data-form="dday"><input id="nd" type="date" aria-label="날짜" value="${date}"><input id="ndn" placeholder="생일, 시험" aria-label="디데이 이름" maxlength="40" autocomplete="off"><button class="btn" aria-label="디데이 넣기">${line('plus')}</button></form></section>` + vRhythm();
}
/* ───────── 조용한 리듬: 직접 적은 일정만, 하루에 하나만 ───────── */
let rid = '', cyAll = false;
const rhythms = () => list(get('meta', 'rhythm').list, 'n'), RH = window.Rhythm;
function quietBar(cls = '') {
  const p = date === cur() && RH.show(rhythms(), today()); if (!p || LS.get('bokslHush') === today()) return '';
  return `<div class="qb ${cls}" role="note">${icon(RH.kind(p.x)[1])}<span><b>${esc(RH.text(p))}</b><small>${RH.tip(p)}</small></span><button class="mini" data-a="hush" aria-label="오늘은 그만 보기">${line('x', 18)}</button></div>`;
}
/* 지난 시작일 모아 보기: 날짜와 사이 날수만 */
function cyLog(x) {
  const s = RH.starts(x), g = RH.gaps(x), ymd = k => `${k.slice(0, 4) === today().slice(0, 4) ? '' : k.slice(0, 4) + '년 '}${+k.slice(5, 7)}월 ${+k.slice(8)}일`;
  return `<div class="w2 cyh"><b>시작한 날 모아 보기</b>${s.length ? `<ul>${s.slice(0, cyAll ? 400 : 6).map((k, i) => `<li><span>${ymd(k)}</span><small>${g[i] ? g[i] + '일 만에' : ''}</small><button class="mini" data-a="rhcut" data-id="${esc(x.id)}" data-d="${k}" aria-label="${ymd(k)} 지우기">${line('x', 16)}</button></li>`).join('')}</ul>` : ''}${s.length > 6 ? `<button class="chip" data-a="cyall" style="padding:0 14px">${cyAll ? '접기' : `모두 보기 (${s.length}번)`}</button>` : ''}${g.length > 1 ? `<p class="note">지금까지 ${Math.min(...g) === Math.max(...g) ? g[0] + '일' : `${Math.min(...g)}일에서 ${Math.max(...g)}일`} 간격이었어요. 평균은 ${Math.round(g.reduce((a, b) => a + b, 0) / g.length)}일이에요.</p>` : ''}<form class="add" data-form="cyc" data-id="${esc(x.id)}"><input type="date" max="${today()}" aria-label="지난 시작일"><button class="btn" aria-label="지난 시작일 넣기">${line('plus')}</button></form></div>`;
}
function vRhythm() {
  const rs = rhythms(), t = today(), md = s => `${+s.slice(5, 7)}월 ${+s.slice(8)}일`, dd = list(get('meta', 'dday').list, 'n').filter(x => x.d >= t && x.n.trim() && !rs.some(r => r.n === x.n && r.d === x.d)).slice(0, 4);
  const opt = (id, k, v, o, l) => `<label>${l}<select data-f="meta|rhythm|list.${id}.${k}">${o.map(x => `<option value="${x[0]}" ${String(v) === x[0] ? 'selected' : ''}>${x[1]}</option>`).join('')}</select></label>`;
  const card = x => {
    const nx = RH.next(x, t), cy = x.k === 'cycle', on = rid === x.id, f = k => `meta|rhythm|list.${x.id}.${k}`, sub = nx ? `${md(nx)}, ${RH.when(gap(t, nx))}` : x.d ? '지나간 일정이에요' : cy ? '시작한 날을 골라 주세요' : '날짜를 골라 주세요';
    return `<div class="rhy"><button class="rt" data-a="rhy" data-id="${esc(x.id)}" aria-expanded="${on}">${icon(RH.kind(x)[1])}<span>${esc(RH.name(x))}<small>${sub}</small></span>${line(on ? 'check' : 'pen', 18)}</button>${on ? `<div class="rfm"><label class="w2">이름${inp(f('n'), x.n, RH.kind(x)[0] || '이름')}</label><label>${cy ? '가장 최근 시작한 날' : '날짜'}${inp(f('d'), x.d, cy ? '시작한 날' : '날짜', 'type="date"')}</label>${cy ? '' : opt(x.id, 'r', x.r, RH.REPEAT, '반복')}${x.r === 'c' ? `<label>며칠마다${inp(f('v'), x.v, '28', 'type="number" min="2" max="400" inputmode="numeric"')}</label>` : ''}${opt(x.id, 'l', x.l, RH.LEADS, '언제 알려 줄까요')}${cy ? opt(x.id, 'c', x.c || '1', [['1', '보이기'], ['0', '숨기기']], '달력에 표시') : ''}<div class="w2 chips">${cy && x.d !== t ? `<button class="chip" data-a="rhnow" data-id="${esc(x.id)}">오늘 시작했어요</button>` : ''}<button class="chip" data-a="rhdel" data-id="${esc(x.id)}">지우기</button></div>${cy ? cyLog(x) : ''}${cy ? '<p class="note w2">적은 날짜에서 날수만 세어요. 건강이나 임신, 피임을 판단하는 데 쓰지 마세요.</p>' : ''}</div>` : ''}</div>`;
  };
  return `<section class="sec" id="rhythm"><h3>${icon('daisy')}조용한 리듬<button class="chip first on" data-a="settings" data-k="noti">알림</button></h3><p class="note">적어 둔 일정만, 하루에 하나만 알려 줘요. 오늘 화면에 살짝 나오고, 알림은 켠 기기에서만 울려요.</p>${rs.map(card).join('')}<div class="chips" style="margin-top:10px">${Object.entries(RH.KINDS).map(([k, v]) => `<button class="chip" data-a="rhadd" data-k="${k}">${icon(v[1])}${v[0] || '직접 넣기'}</button>`).join('')}</div>${dd.length ? `<p class="note" style="margin:12px 0 6px">디데이에서 가져오기</p><div class="chips">${dd.map(x => `<button class="chip" style="padding:0 14px" data-a="rhdd" data-id="${esc(x.id)}">${esc(x.n)}</button>`).join('')}</div>` : ''}</section>`;
}
const hue = s => PAL[[...s.trim()].reduce((a, x) => a + x.charCodeAt(0), 0) % 6];
function vTable() {
  const c = get('meta', 'tt').c || {};
  return (!shows('tt') && !Object.values(c).some(x => x?.trim?.()) ? '' : `<section class="sec"><h3>${icon('bag')}시간표<small>과목마다 색이 생겨요</small></h3><div class="tt5"><b></b>${[...'월화수목금'].map(w => `<b>${w}</b>`).join('')}${[1, 2, 3, 4, 5, 6, 7, 8].map(r => `<b>${r}</b>` + [1, 2, 3, 4, 5].map(w => { const k = `${w}-${r}`, v = c[k] || ''; return `<input data-f="meta|tt|c.${k}" id="t${k}" value="${esc(v)}" maxlength="8" aria-label="${WK[w]}요일 ${r}교시" autocomplete="off" class="${v ? 'f' : ''}" ${v ? `style="--c:${hue(v)}"` : ''}>`; }).join('')).join('')}</div></section>`) + `
  <section class="sec"><h3>${icon('daisy')}소중한 메모</h3><textarea class="fld" style="height:220px;padding:12px;resize:vertical;font:22px/1.400 var(--hand),var(--ui)" data-f="meta|memo|t" maxlength="5000" aria-label="소중한 메모" placeholder="위시리스트, 기억할 것, 생활비 기록">${esc(get('meta', 'memo').t)}</textarea></section>`;
}
let sayN = 0;
/* 놀이터에 놓인 선물: [가로, 세로, 배율] */
const SPOT = { back: { rainbow: [72, 34, 1.56], balloon: [6, 56, .62], house: [-4, 126, .9], apple: [214, 112, .95] }, front: { lights: [0, -6, 1.5, 150], picnic: [2, 216, .8], pond: [200, 214, .96], friend: [236, 156, .62] } };
const put1 = z => Object.entries(SPOT[z]).filter(([k]) => unlocked(k) && cfg().room?.[k] !== 0).map(([k, [x, y, s, x2]]) => [x, x2].filter(v => v != null).map(v => `<g transform="translate(${v} ${y}) scale(${s})" ${G.replace('2.800', (2.6 / s).toFixed(2))}>${ROOM[k]}</g>`).join('')).join('');
function vSheep() {
  const w = wool(), n = cfg().name || '복슬이', nd = need(), full = w >= nd, hat = cfg().hat || '', f = fluff();
  const says = full ? ['털이 다 자랐어! 깎아 줘!'] : ['일기 쓰면 털이 자라!', '오늘 어땠어? 다 들어 줄게', '너 오늘 좀 멋지다', '쓰담쓰담 더 해 줘', '간식 스티커 붙여 줘!', '천천히 써도 괜찮아'];
  return `<div class="room ${put1('back') + put1('front') ? 'full' : ''}" id="room"><svg viewBox="0 0 300 300" preserveAspectRatio="xMidYMax slice"><circle cx="246" cy="52" r="25" fill="#ffd968"/><path d="M28 74q-10-22 13-22 11-17 27 0 22 0 14 22zM196 116q-7-16 10-16 8-12 20 0 16 0 10 16z" fill="#fff"/><path d="M0 214Q70 158 150 196T300 176v124H0z" fill="#9bdba6"/><path d="M0 240q80-32 160-10t140-8v78H0z" fill="#6cc882"/><g stroke="#4b2430" stroke-width="2.500" fill="#fff">${put1('back')}${[8, 36, 64, 228, 256, 284].map(x => `<path d="M${x - 6} 250v-42l6-7 6 7v42z"/>`).join('')}<path d="M0 216h76v8H0zM218 216h82v8h-82z"/></g>${[[30, 276, '#e6324b'], [70, 286, '#ffcf3f'], [240, 280, '#fff'], [274, 268, '#e6324b']].map(q => `<g fill="${q[2]}">${[0, 72, 144, 216, 288].map(a => `<circle cx="${q[0]}" cy="${q[1] - 6}" r="4.500" transform="rotate(${a} ${q[0]} ${q[1]})"/>`).join('')}</g><circle cx="${q[0]}" cy="${q[1]}" r="3.500" fill="#ff8a3d"/>`).join('')}${put1('front')}</svg>${art(sheep(full ? 'best' : w ? 'happy' : 'calm', hat, f), 'me')}<div class="say">${says[sayN % says.length]}</div></div>
  <section class="sec" style="margin-top:18px"><h3 style="font-size:26px">${inp('meta|settings|name', cfg().name, '복슬이', 'style="width:9em;font:26px var(--ttl)" maxlength="12"')}<small>털실 ${shears()}뭉치</small></h3><div class="wool"><i style="width:${Math.min(100, w / nd * 100)}%"></i></div><button class="btn" data-a="shear" ${full ? '' : 'disabled'}>${full ? '털 깎고 선물 받기' : `${nd - w}일 더 기록하면 털을 깎아요`}</button></section>`;
}
const vGift = () => { const s = shears(), left = need() - wool(), more = REWARDS.length - s - 2; return `<section class="sec"><h3>${icon('ribbon')}옷장과 놀이터 선물<small>${Math.min(REWARDS.length, s)}/${REWARDS.length}</small></h3><p class="note">기록한 날만큼 털이 자라요. 털을 깎을 때마다 모자나 놀이터 친구가 하나씩 와요. 쉬었다 와도 자란 털은 그대로예요.</p><div class="rw">${REWARDS.slice(0, s + 2).map(([h, n, room], i) => { const got = i < s, on = room ? cfg().room?.[h] !== 0 : cfg().hat === h; return `<button data-a="${room ? 'deco' : 'hat'}" data-id="${h}" class="${got ? '' : 'no'}" aria-pressed="${got && on}" ${got ? '' : 'disabled'}><img src="${stickerSrc('r_' + h + '1')}" alt="">${n}<small>${got ? room ? on ? '놓았어요' : '놓아 주기' : on ? '쓰고 있어요' : '씌워 주기' : i === s ? left > 0 ? `${left}일 더 기록하면` : '털을 깎으면 와요' : '그다음 선물'}</small></button>`; }).join('')}</div>${more > 0 ? `<p class="note">아직 만나지 못한 선물이 ${more}개 더 있어요.</p>` : ''}</section>`; };

const VIEWS = { one: ['오늘', '', '', 'solo'], day: ['일기', '플래너', '일기', 'r'], month: ['달력', '달력', '콜라주', 'l'], week: ['주간', '', '', 'stack'], recap: ['돌아보기', '', '', 'solo'], year: ['한 해', '마음 색', '버킷', 'l'], book: ['모음', '습관·디데이', '시간표·메모', 'l'], sheep: ['복슬이', '놀이터', '옷장', 'l'] };
function title() {
  const t = D(date), m = t.getMonth() + 1;
  if (view === 'day' || view === 'one') return `${m}월 ${t.getDate()}일${yy()}`; if (view === 'week' || view === 'recap') { const a = D(monday(date)); return `${a.getMonth() + 1}월 ${a.getDate()}일 주${yy()}`; }
  if (view === 'year') return yearOf() + '년'; if (view === 'sheep') return cfg().name || '복슬이'; return m + '월' + yy();
}
/* ───────── 그리기 ───────── */
function render() {
  dirty = false;
  const a = document.activeElement, key = a?.dataset?.f ? `[data-f="${CSS.escape(a.dataset.f)}"]` : a?.id && $('#book').contains(a) ? '#' + CSS.escape(a.id) : '';
  const pos = key && 'selectionStart' in a ? [a.selectionStart, a.selectionEnd] : null, unsaved = key && !a.dataset.f ? a.value : null, SC = ['#main', '.spread', '.page.l', '.page.r', '#nav'], ys = SC.map(q => $(q)?.scrollTop || 0);
  const de = document.documentElement, dark = de.dataset.theme === 'dark' || !de.dataset.theme && matchMedia('(prefers-color-scheme:dark)').matches;
  de.dataset.skin = look().skin || HOST.lock?.state === 'locked' && LS.get('bokslSkin') || (dark ? 'night' : 'cherry'); if (HOST.lock.state === 'open' && ready) LS.set('bokslSkin', de.dataset.skin); de.style.setProperty('--hand', `'${(look().font || 'Gaegu').replace(/[^\w ]/g, '')}'`);
  const V = VIEWS[view], mv = view !== 'sheep', cm = date.slice(0, 7);
  const T = (act, ic, l, x = '') => `<button class="bt" data-a="${act}" aria-label="${l}" title="${l}" ${x}>${line(ic, 20)}</button>`, U = undo.length ? '' : 'disabled';
  de.dataset.bar = look().bar === 'left' ? 'left' : 'right';
  $('#nav').innerHTML = `<div class="grip x">${line('grip', 20)}${glass ? T('hidewin', 'minus', '창 내리기') : ''}</div>` + Object.entries(VIEWS).filter(x => x[0] !== 'day' && x[0] !== 'recap').map(([k, v]) => `<button class="nv" data-a="go" data-v="${k}" ${k === view || k === 'one' && view === 'day' || k === 'week' && view === 'recap' ? 'aria-current="page"' : ''}>${art(NAV[k] || NAV.day)}<span>${v[0]}</span></button>`).join('') +
  `<div class="x">${mv ? `<hr><b class="when">${esc(title())}</b><div class="g2">${T('prev', 'left', '이전')}${T('next', 'right', '다음')}</div>${date !== cur() ? '<button class="wide" data-a="today">오늘로</button>' : ''}` : ''}${hasCv() ? `<button class="wide deco" data-a="tray" aria-pressed="${tray.open}">${icon('spark')}꾸미기</button>` : ''}<hr><div class="g3" role="group" aria-label="표지 색">${SKINS.map(x => `<button data-a="skinq" data-k="${x[0]}" style="--a:${x[2]};--b:${x[3]}" aria-label="${x[1]} 표지" title="${x[1]}" aria-pressed="${de.dataset.skin === x[0]}"></button>`).join('')}</div><hr><div class="g2">${T('undo', 'undo', '되돌리기', U)}${T('search', 'search', '검색')}${T('lock', 'lock', HOST.lock.state === 'open' ? '잠그기' : '표지 덮기')}${T('settings', 'gear', '설정')}</div><button class="sync" data-a="settings" data-k="sync"><i></i><span></span></button></div>`;
  $('#top').innerHTML = (mv ? `<button class="tool" data-a="prev" aria-label="이전">${line('left')}</button>` : '') + `<h2>${esc(title())}</h2>` + (mv ? `<button class="tool" data-a="next" aria-label="다음">${line('right')}</button>` + (date !== cur() ? `<button class="pill today" data-a="today">오늘로</button>` : '') : '') + `<span class="sp"></span><button class="tool" data-a="undo" aria-label="되돌리기" ${undo.length ? '' : 'disabled'}>${line('undo')}</button><button class="tool" data-a="search" aria-label="검색">${line('search')}</button><button class="tool" data-a="lock" aria-label="${HOST.lock.state === 'open' ? '잠그기' : '표지 덮기'}">${line('lock')}</button><button class="tool gear" data-a="settings" aria-label="설정">${line('gear')}</button>`;
  const [l, r] = { one: [vOne, () => ''], day: [vPlan, vDiary], month: [vCal, vBoard], recap: [vRecap, () => ''], week: [() => recapBtn() + vDays(monday(date), 4), () => vDays(plus(monday(date), 4), 3) + vWeekMemo()], year: [vPixel, vYear], book: [vHabit, vTable], sheep: [vSheep, vGift] }[view];
  de.dataset.view = view; const sd = V[3] === 'stack' || V[3] === 'solo' ? '' : side[view] || V[3];
  const ty = Math.max(2027, yearOf()), y2 = n => '’' + String(n).slice(2), tabs = [[`${ty - 1}-12`, y2(ty - 1), '#fff'], ...MONTHC.map((c, i) => [`${ty}-${pad(i + 1)}`, i + 1, c]), ...(ty < 2050 ? [[`${ty + 1}-01`, y2(ty + 1), '#fff']] : [])];
  $('#book').innerHTML = `<div class="binder"><div class="tabs">${tabs.map(t => `<button data-a="mtab" data-m="${t[0]}" style="--t:${t[2]}" ${mv && t[0] === cm ? 'aria-current="true"' : ''} aria-label="${t[0].slice(0, 4)}년 ${+t[0].slice(5)}월">${t[1]}</button>`).join('')}</div>${sd ? `<div class="flip"><button data-a="side" data-s="l" aria-pressed="${sd === 'l'}">${V[1]}</button><button data-a="side" data-s="r" aria-pressed="${sd === 'r'}">${V[2]}</button>${view === 'day' ? '<button data-a="first">한 줄</button>' : ''}</div>` : ''}${view === 'day' ? quietBar('ph') : ''}<div class="spread ${sd ? '' : 'stack'}" data-side="${sd}"><div class="page l">${l()}</div><div class="page r ${hasCv() ? 'cvp' : ''}">${r()}</div><div class="rings">${'<i></i>'.repeat(6)}</div>${mv ? '<i class="curl pv"></i><i class="curl nx"></i>' : ''}</div></div>`;
  $('#fab').hidden = !hasCv(); $('#tray').classList.toggle('open', tray.open && hasCv());
  badge(); fit(); tick();
  if (key) { const n = $(key); if (n) { if (unsaved != null) n.value = unsaved; n.focus({ preventScroll: true }); try { if (pos) n.setSelectionRange(...pos); } catch {} } }
  SC.forEach((q, i) => { const n = $(q); if (n) n.scrollTop = ys[i]; });
  const tc = $('.tabs [aria-current]'); if (tc && innerWidth <= 640) tc.parentNode.scrollLeft = tc.offsetLeft - 120;
}
function fit() {
  const cv = $('#cv'), pg = $('#pg'); if (!pg || !cv.clientWidth) { selBox(); return; }
  const ta = $('textarea.txt', pg); if (ta) { ta.style.height = '0'; ta.style.height = Math.max(476, Math.ceil(ta.scrollHeight / 34) * 34) + 'px'; }
  const low = Math.max(0, ...list(get(cvCol(), cvId()).items, 't').map(i => i.y + 60)); const k = cv.clientWidth / 440, pr = $('.page.r'), cs = getComputedStyle(pr), wide = innerWidth > 640;
  pg.style.minHeight = Math.max(660, low, wide ? (pr.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom)) / k - .5 : 0) + 'px';
   pg.style.transform = `scale(${k})`; cv.dataset.k = k; cv.style.height = pg.offsetHeight * k + 'px'; selBox();
}
const K = () => +$('#cv')?.dataset.k || 1;
const ro = new ResizeObserver(() => fit()); ro.observe($('#book'));
document.fonts?.ready.then(() => fit());
const typing = () => { const a = document.activeElement; return a && /INPUT|TEXTAREA/.test(a.tagName) && $('#book').contains(a); };
/* 다른 기기에서 온 변경: 입력 중이면 그 칸을 건드리지 않고 나중에 다시 그림 */
function remote() {
  if (busy || composing) { dirty = true; return; }
  if (typing()) {
    dirty = true; const a = document.activeElement, f = a.dataset.f; if (!f) return;
    const [col, id, path] = f.split('|'); if (pend[col + '/' + id] || fly[col + '/' + id]) return;
    const v = path.split('.').reduce((o, k) => o?.[k], get(col, id)) ?? ''; if (a.value !== v) { const s = a.selectionStart; a.value = v; try { a.setSelectionRange(s, s); } catch {} fit(); } return;
  }
  render(); if ($('#dlg').open) dirty = true;
}
const settle = () => setTimeout(() => { if (!dirty || typing() || busy) return; if (held) return settle(); render(); }, 60);
document.addEventListener('focusout', settle); addEventListener('pointerdown', () => held = true, true); for (const x of ['pointerup', 'pointercancel']) addEventListener(x, () => held = false, true);
document.addEventListener('compositionstart', () => composing = true); document.addEventListener('compositionend', () => composing = false);

/* ───────── 이동 ───────── */
let hashing = false;
let grip = false, calmly = false;   // 손으로 잡고 넘기는 중, 소리 없이 되돌리는 중
function go(v, d) {
  const from = [view, date], old = ready && !calmly ? Turn.shot() : null;
  if (v && VIEWS[v]) view = v; part = ''; if (d) date = clampD(d);
  sel = null; edit = false; const h = '#' + view + '-' + date; if (location.hash !== h) { hashing = true; try { history.replaceState(null, '', h); } catch { location.hash = h; } hashing = false; }
  ['#main', '.spread', '.page.l', '.page.r'].forEach(q => { const n = $(q); if (n) n.scrollTop = 0; }); render(); drawTray(); watchInk(cvKey());
  const vs = Object.keys(VIEWS), dv = vs.indexOf(view) - vs.indexOf(from[0]); if (dv || date !== from[1]) Turn.run(old, dv ? dv > 0 : date > from[1], grip);
}
/* 다이어리를 한 번 펼치면 그 뒤로는 늘 펼친 다이어리로 시작. 한 줄 화면은 다이어리 안의 버튼이나 설정으로 */
const spread = () => !!LS.get('bokslSpread');
const home = () => go(spread() ? 'day' : 'one', logDay());
const fromHash = () => { const m = location.hash.match(/^#([a-z]+)-(\d{4}-\d\d-\d\d)$/); if (m && VIEWS[m[1]] && !isNaN(D(m[2]))) { view = m[1]; date = clampD(m[2]); return true; } };
addEventListener('hashchange', () => { if (!hashing && fromHash()) go(); });
const shiftM = n => { const [y, m] = month().split('-').map(Number), x = new Date(y, m - 1 + n, 1), t = Math.min(+date.slice(8), new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate()); return iso(new Date(x.getFullYear(), x.getMonth(), t)); };
const step = n => go(null, view === 'day' || view === 'one' ? plus(date, n) : view === 'week' || view === 'recap' ? plus(date, n * 7) : shiftM(view === 'year' ? n * 12 : n));

/* 손으로 책장 넘기기. 아래 모서리를 누르면 한 장, 잡아끌면 종이가 따라오고, 덜 넘기고 놓으면 제자리로. 휴대폰은 책장 어디서나 옆으로 밀면 됨 */
const CORNER = 60; let page = null;
const cornerAt = (x, y, t) => {
  const s = $('#book .spread'); if (!s || view === 'sheep' || dlg.open || document.body.classList.contains('covered') || !t?.closest?.('#book')) return 0;
  const b = s.getBoundingClientRect(), bot = Math.min(b.bottom, $('#main').getBoundingClientRect().bottom); if (y > bot + 6 || y < bot - CORNER || x < b.left - 6 || x > b.right + 6) return 0;
  if (t.closest('button,a,input,select,.it,.sel,.tb,#ten') || t.closest('.ink') && tray.pen) return 0;
  return x > b.right - CORNER && x - (b.right - CORNER) > bot - y - 6 ? 1 : x < b.left + CORNER && b.left + CORNER - x > bot - y - 6 ? -1 : 0;
};
/* 잡기: 새 장을 아래에 깔고 종이만 손에 남김 */
function lift(n) {
  if (typing()) document.activeElement.blur();
  const was = [view, date, ['#main', '.spread', '.page.l', '.page.r'].map(q => $(q)?.scrollTop || 0)]; grip = Turn.can(); step(n); grip = false; page.n = n; page.on = Turn.busy; $('#book').dataset.curl = '';
  page.back = () => { calmly = true; go(was[0], was[1]); calmly = false; ['#main', '.spread', '.page.l', '.page.r'].forEach((q, i) => { const e = $(q); if (e) e.scrollTop = was[2][i]; }); };
}
function pullTo(x) { const now = Date.now(); page.tr.push([now, x]); while (page.tr.length > 2 && now - page.tr[0][0] > 90) page.tr.shift(); page.x = x; if (page.on) Turn.pull((page.x0 - x) * page.n); }
function letGo(cancel) {
  const p = page; page = null; if (!p?.n || !p.on) return; const far = (p.x0 - p.x) * p.n, a = p.tr[0], b = p.tr.at(-1), v = b[0] > a[0] && Date.now() - b[0] < 90 ? (a[1] - b[1]) * p.n / (b[0] - a[0]) : 0, wide = $('#book .spread')?.clientWidth || 400;
  Turn.drop(!cancel && (v > .3 || v > -.3 && far > wide * .28), p.back);
}
/* 마우스와 펜 */
addEventListener('pointerdown', e => {
  if (e.pointerType === 'touch' || e.button || page) return; const n = cornerAt(e.clientX, e.clientY, e.target); if (!n) return;
  e.preventDefault(); e.stopPropagation(); page = { m: 1, c: n, x0: e.clientX, x: e.clientX, tr: [[Date.now(), e.clientX]] }; document.documentElement.classList.add('grabbing');
}, true);
addEventListener('pointermove', e => {
  if (!page?.m) { if (e.pointerType !== 'touch' && !e.buttons) { const n = cornerAt(e.clientX, e.clientY, e.target), c = n > 0 ? 'nx' : n < 0 ? 'pv' : ''; if (($('#book').dataset.curl || '') !== c) $('#book').dataset.curl = c; } return; }
  e.stopPropagation(); if (!e.buttons) return letMouse(e); if (!page.n && (page.x0 - e.clientX) * page.c > 5 && Turn.can()) lift(page.c); if (page.n) pullTo(e.clientX);
}, true);
const letMouse = e => { if (!page?.m) return; e.stopPropagation(); document.documentElement.classList.remove('grabbing'); const eatClick = c => { c.stopPropagation(); c.preventDefault(); }; addEventListener('click', eatClick, { capture: true, once: true }); setTimeout(() => removeEventListener('click', eatClick, true), 60);
  if (page.n) return letGo(e.type === 'pointercancel'); const c = page.c; page = null; if (e.type === 'pointerup') { $('#book').dataset.curl = ''; if (typing()) document.activeElement.blur(); step(c); } };
addEventListener('pointerup', letMouse, true); addEventListener('pointercancel', letMouse, true);
/* 손가락: 다시 그려도 끊기지 않게 처음 닿은 곳에서 계속 들음. 스티커를 옮기거나 그리거나 글을 쓰는 중에는 넘기지 않음 */
$('#book').addEventListener('touchstart', e => {
  const t = e.target, f = e.touches[0]; if (e.touches.length > 1 || page) { if (page?.n) letGo(true); page = null; return; }
  const c = cornerAt(f.clientX, f.clientY, t); if (!c && (view === 'sheep' || typing() || busy || sel || tray.pen && tray.open || t.closest('.it,.tabs,.flip,#ten,.sel,.tb,select,input'))) return;
  const me = page = { c, x0: f.clientX, y0: f.clientY, x: f.clientX, tr: [[Date.now(), f.clientX]] }, at = Date.now();
  const move = e => {
    if (page !== me) return; const f = e.touches[0], dx = f.clientX - me.x0, dy = f.clientY - me.y0;
    if (!me.n) { if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx) && !c) { page = null; return; } if (Math.abs(dx) < 9 || Math.abs(dx) < Math.abs(dy) * 1.2) return; if (e.cancelable) e.preventDefault(); if (busy || !Turn.can()) { me.x = f.clientX; return; } me.x0 = f.clientX; lift(dx < 0 ? 1 : -1); }
    if (e.cancelable) e.preventDefault(); pullTo(f.clientX);
  };
  const done = e => {
    t.removeEventListener('touchmove', move); t.removeEventListener('touchend', done); t.removeEventListener('touchcancel', done); if (page !== me) return; const off = e.type === 'touchcancel'; if (me.n) { if (e.cancelable) e.preventDefault(); return letGo(off); }
    page = null; const f = e.changedTouches[0], dx = f.clientX - me.x0; if (off) return; if (!Turn.can() && Math.abs(dx) > 60) { e.preventDefault(); step(dx < 0 ? 1 : -1); } else if (c && Math.abs(dx) < 9 && Date.now() - at < 500) { e.preventDefault(); step(c); }
  };
  t.addEventListener('touchmove', move, { passive: false }); t.addEventListener('touchend', done); t.addEventListener('touchcancel', done);
}, { passive: true });

/* ───────── 꾸미기 ───────── */
let fresh = '';
const items = () => list(get(cvCol(), cvId()).items, 't');
const item = id => items().find(i => i.id === id);
const put = (id, d, u = true) => patch(cvCol(), cvId(), { items: { [id]: d } }, { undo: u, fast: true });
const topZ = () => Math.max(0, ...items().map(i => i.z || 0));
function place(d, x, y) {
  const pg = $('#pg'); if (!pg) return;
  if (view && innerWidth < 980 && (side[view] || VIEWS[view][3]) !== 'r') { side[view] = 'r'; render(); }
  if (x == null) { const b = $('#cv').getBoundingClientRect(), m = $('#main').getBoundingClientRect(), top = Math.max(b.top, m.top), bot = Math.min(b.bottom, tray.open && innerWidth <= 640 ? $('#tray').getBoundingClientRect().top : m.bottom); y = ((top + Math.max(top + 80, bot)) / 2 - b.top) / K() + Math.random() * 60 - 30; y = Math.max(d.k === 'four' ? 215 : 90, y); x = 220 + Math.random() * 120 - 60; }
  const id = uid(); fresh = id; sel = id; edit = d.t === 'n';
  put(id, { x: Math.round(Math.min(420, Math.max(20, x))), y: Math.round(Math.max(20, y)), r: Math.round(Math.random() * 14 - 7), s: 1, z: topZ() + 1, o: Date.now(), ...d });
  penOff(); render(); fresh = ''; if (edit) $(`[data-it="${id}"] textarea`)?.focus({ preventScroll: true });
}
function selBox() {
  $('.sel')?.remove(); $('.tb')?.remove(); const i = sel && item(sel), n = i && $(`[data-it="${sel}"]`); if (!n) return;
  const s = +i.s || 1, w = n.offsetWidth * s + 8, h = n.offsetHeight * s + 8, k = K();
  $('#pg').insertAdjacentHTML('beforeend', `<div class="sel" style="left:${+i.x}px;top:${+i.y}px;width:${w}px;height:${h}px;--r:${+i.r || 0}deg"><button data-h="1" aria-label="크기와 각도 조절" style="scale:${1 / k}">${line('turn', 20)}</button></div>`);
  const txt = i.t === 'n' || i.t === 'p' && (i.k === 'pola' || i.k === 'four') || i.t === 'x', col = 'nxp'.includes(i.t) && !(i.t === 'p' && i.k !== 'four');
  const B = (a, ic, l) => `<button data-a="${a}" aria-label="${l}" title="${l}">${line(ic, 20)}</button>`;
  const cw = $('#cv').clientWidth, n2 = 4 + (txt ? 1 : 0) + (col ? 1 : 0) + (i.t === 's' ? 1 : 0), half = n2 * 20 + 6, rad = (Math.abs(Math.sin((i.r || 0) * Math.PI / 180)) * w + Math.abs(Math.cos((i.r || 0) * Math.PI / 180)) * h) / 2;
  let y = (i.y - rad) * k - 54; if (y < 0) y = innerWidth > 640 ? (i.y + rad) * k + 28 : Math.max(-50, y);
  $('#cv').insertAdjacentHTML('beforeend', `<div class="tb" style="left:${Math.min(cw - half, Math.max(half, i.x * k))}px;top:${y}px">${txt ? B('iedit', 'pen', '글 쓰기') : ''}${col ? B('icol', 'brush', '색 바꾸기') : ''}${B('icopy', 'copy', '하나 더')}${B('iup', 'up', '맨 앞으로')}${B('idown', 'down', '맨 뒤로')}${i.t === 's' ? B('iflip', 'flip', '뒤집기') : ''}${B('idel', 'trash', '떼기')}</div>`);
}
const pt = e => { const b = $('#cv').getBoundingClientRect(), k = K(); return [(e.clientX - b.left) / k, (e.clientY - b.top) / k]; };
function deselect() { if (!sel) return; sel = null; edit = false; $$('.it.on').forEach(n => n.classList.remove('on', 'edit')); selBox(); }
let drag = null, ghost = null, stroke = null, paint = null, eat = false;
document.addEventListener('pointerdown', e => {
  eat = false; if (e.button > 0) return;
  const t = e.target, h = t.closest?.('[data-h]'), n = t.closest?.('.it');
  if (h && sel) { const i = item(sel); drag = { h: 1, i, x0: i.x, y0: i.y }; const [x, y] = pt(e); drag.d0 = Math.hypot(x - i.x, y - i.y); drag.a0 = Math.atan2(y - i.y, x - i.x); drag.n = $(`[data-it="${sel}"]`); drag.hw = drag.n.offsetWidth; busy = true; h.setPointerCapture(e.pointerId); e.preventDefault(); return; }
  if (n) {
    const id = n.dataset.it, was = sel === id;
    if (was && edit && t.matches('textarea,input')) return;
    if (!was) { if (e.pointerType === 'touch') return; if (typing()) document.activeElement.blur(); sel = id; edit = false; $$('.it.on').forEach(x => x.classList.remove('on', 'edit')); n.classList.add('on'); selBox(); }
    const i = item(id), [x, y] = pt(e); if (!i) return; drag = { i, n, dx: x - i.x, dy: y - i.y }; busy = true; n.setPointerCapture(e.pointerId); e.preventDefault(); return;
  }
  if (t.closest?.('.ink') && tray.pen) { e.preventDefault(); busy = true; const [x, y] = pt(e); $('.ink').setPointerCapture(e.pointerId); if (tray.pen.k === 'er') { stroke = { er: 1 }; wipe(e); return; } stroke = { p: [x | 0, y | 0], id: uid() }; $('.ink').insertAdjacentHTML('beforeend', '<g id="live"></g>'); return; }
  const c = t.closest?.('#ten i[data-c]'); if (c) { const v = get('days', date).plan?.[c.dataset.c] === subj ? null : subj; paint = { v, m: {}, pt: e.pointerType }; if (e.pointerType === 'mouse') e.preventDefault(); dab(c); busy = true; return; }
  const g = t.closest?.('[data-put]'); if (g && e.pointerType === 'mouse' && !g.closest('.lockd')) { ghost = { g, x: e.clientX, y: e.clientY }; e.preventDefault(); return; }
  if (sel && !t.closest?.('.tb,#tray,#nav,dialog')) { if (edit) document.activeElement?.blur?.(); deselect(); }
});
const dab = c => { const k = c.dataset.c; if (k in paint.m) return; paint.m[k] = paint.v; c.style.setProperty('--c', paint.v ? subs()[subj].c : 'var(--soft)'); };
const wipe = e => document.elementsFromPoint(e.clientX, e.clientY).concat(...[[6, 0], [-6, 0], [0, 6], [0, -6]].map(q => document.elementsFromPoint(e.clientX + q[0], e.clientY + q[1]))).filter(n => n.dataset?.ink).forEach(n => { if (!n.isConnected) return; patch('ink', cvKey(), { s: { [n.dataset.ink]: null } }, { undo: true }); n.remove(); });
document.addEventListener('pointermove', e => {
  if (drag) {
    const [x, y] = pt(e), i = drag.i; drag.moved = 1;
    if (drag.h) { const d = Math.hypot(x - i.x, y - i.y), r = (i.r || 0) + (Math.atan2(y - i.y, x - i.x) - drag.a0) * 180 / Math.PI; drag.r = Math.round(Math.abs(((r % 90) + 90) % 90) < 3 ? Math.round(r / 90) * 90 : r); if (i.t === 'w') { drag.w = Math.round(Math.min(560, Math.max(60, (i.w || 180) * d / drag.d0))); drag.n.style.width = drag.w + 'px'; } else drag.s = Math.min(3.5, Math.max(.35, (i.s || 1) * d / drag.d0)); drag.n.style.setProperty('--r', drag.r + 'deg'); if (drag.s) drag.n.style.setProperty('--s', drag.s); const s = $('.sel'), z = drag.s || 1; s.style.setProperty('--r', drag.r + 'deg'); s.style.width = drag.n.offsetWidth * z + 8 + 'px'; s.style.height = drag.n.offsetHeight * z + 8 + 'px'; $('.tb')?.remove(); return; }
    drag.x = Math.round(Math.min(436, Math.max(4, x - drag.dx))); drag.y = Math.round(Math.max(4, y - drag.dy)); drag.n.style.left = drag.x + 'px'; drag.n.style.top = drag.y + 'px'; const s = $('.sel'); if (s) { s.style.left = drag.x + 'px'; s.style.top = drag.y + 'px'; } $('.tb')?.remove(); return;
  }
  if (stroke) { if (stroke.er) return wipe(e); for (const v of e.getCoalescedEvents?.() || [e]) { const [x, y] = pt(v), p = stroke.p; if (Math.hypot(x - p.at(-2), y - p.at(-1)) > 2.2) p.push(Math.round(x), Math.round(y)); } const l = $('#live'); if (l) l.innerHTML = inkHTML({ ...tray.pen, id: stroke.id, p: stroke.p.join(' ') }); return; }
  if (paint) { const c = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('#ten i[data-c]'); if (c) dab(c); return; }
  if (ghost) { if (!ghost.el && Math.hypot(e.clientX - ghost.x, e.clientY - ghost.y) > 7) { ghost.el = ghost.g.cloneNode(true); ghost.el.className = 'ghost' + (ghost.g.querySelector('.tx') ? ' xs' : ''); if (ghost.g.dataset.put.includes('"n"')) ghost.el.style.cssText += ';height:104px;background:var(--c)'; document.body.append(ghost.el); } if (ghost.el) { ghost.el.style.left = e.clientX + 'px'; ghost.el.style.top = e.clientY + 'px'; } }
});
function up(e) {
  if (drag) { const { i, moved, h, x, y, r, s, w } = drag; drag = null; busy = false; if (moved) { eat = true; put(i.id, h ? { r, ...(s ? { s: +s.toFixed(3) } : {}), ...(w ? { w } : {}) } : { x, y }); fit(); } if (dirty) render(); return; }
  if (stroke) { const s = stroke; stroke = null; busy = false; if (!s.er) patch('ink', cvKey(), { s: { [s.id]: { ...tray.pen, p: s.p.join(' '), o: Date.now() } } }, { undo: true }); $('.ink').innerHTML = drawInk(); return; }
  if (paint) { const m = paint.m, c = e.type === 'pointercancel'; paint = null; busy = false; if (!c) patch('days', date, { plan: m }, { undo: true }); render(); return; }
  if (ghost) { const g = ghost; ghost = null; if (g.el) { g.el.remove(); eat = true; const b = $('#cv')?.getBoundingClientRect(); if (b && e.clientX > b.left && e.clientX < b.right && e.clientY > b.top && e.clientY < b.bottom) place(JSON.parse(g.g.dataset.put), ...pt(e)); } }
}
document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
document.addEventListener('dblclick', e => { const n = e.target.closest?.('.it'); if (n && sel === n.dataset.it) ACT.iedit(); });
const penOff = () => { if (tray.pen) { tray.pen = null; if (tray.tab === 'pen') tray.tab = 'st'; drawTray(); } };

/* 서랍 */
const TT = [['st', '스티커'], ['note', '포스트잇'], ['tape', '테이프'], ['word', '글자'], ['photo', '사진'], ['pen', '펜'], ['paper', '속지']];
const PENC = ['#4b2430', '#e6324b', '#ff7a1a', '#ffcf3f', '#2f9e55', '#1779b8', '#e4569b', '#ffffff'];
const putA = o => `data-a="put" data-put="${esc(JSON.stringify(o))}"`;
function drawTray() {
  const T = tray, el = $('#tray'), wide = T.open && hasCv() && !document.body.classList.contains('covered'); if (NAT && wide !== T.wide) { T.wide = wide; NAT.side(wide); }
  if (!T.open || !hasCv()) { el.classList.remove('open'); el.innerHTML = ''; return; } el.classList.add('open');
  const sy = $('.bd', el)?.scrollTop || 0, sx = $('.tt', el)?.scrollLeft || 0, was = el.dataset.tab;
  const stk = ids => ids.map(k => `<button ${putA({ t: 's', k })} aria-label="스티커 붙이기"><img src="${stickerSrc(k)}" alt=""></button>`).join('');
  const tx = v => `<button ${putA({ t: 'x', k: T.txs, c: TXC.indexOf(T.txc), v })}><span class="tx ${T.txs}" style="--c:${T.txc}">${esc(v)}</span></button>`;
  const sw = (cs, cur, a) => `<div class="sw">${cs.map((c, i) => `<button data-a="${a}" data-i="${i}" style="--c:${c}" aria-pressed="${c === cur}" aria-label="색 ${i + 1}"></button>`).join('')}</div>`;
  const body = {
    st: () => PACKS.map(k => `<h4>${k.name}</h4><div class="st">${stk(Object.keys(k.s))}</div>`).join('') + REWARDS.slice(0, shears() + 1).map(([h, n, room]) => `<h4>${n} ${unlocked(h) ? '' : '<small class="note">다음 선물</small>'}</h4><div class="st ${unlocked(h) ? '' : 'lockd'}">${stk((room ? [1] : [1, 2, 3]).map(x => 'r_' + h + x))}</div>`).join(''),
    note: () => [['', '기본'], ['line', '줄'], ['grid', '모눈'], ['heart', '하트'], ['bub', '말풍선']].map(([k, n]) => `<h4>${n}</h4><div class="nt">${NOTE.map((c, i) => `<button ${putA({ t: 'n', k, c: i, v: '' })} style="--c:${c}" aria-label="${n} 포스트잇"></button>`).join('')}</div>`).join(''),
    tape: () => `<div class="ws">${TAPES.map((_, i) => `<button ${putA({ t: 'w', k: i, w: 200 })} aria-label="마스킹테이프 ${i + 1}"><i style="${tapeBg(i)}"></i></button>`).join('')}</div><p class="note">붙인 뒤 모서리 손잡이를 끌면 길이와 각도가 바뀌어요.</p>`,
    word: () => `<form class="add" data-form="word" style="margin:0 0 12px"><input id="word" value="${esc(T.word)}" placeholder="내 글자 스티커 만들기" aria-label="글자 스티커 문구" maxlength="24" autocomplete="off"><button class="btn">붙이기</button></form><div class="chips">${[['out', '통통'], ['tag', '알약'], ['dymo', '라벨']].map(([k, n]) => `<button class="chip" style="padding:0 14px" data-a="txs" data-k="${k}" aria-pressed="${T.txs === k}">${n}</button>`).join('')}</div>${sw(TXC, T.txc, 'txc')}<div class="xs">${WORDS.map(tx).join('')}</div>`,
    photo: () => `<div class="chips">${[['pola', '폴라로이드'], ['four', '네컷'], ['round', '동그라미'], ['cloud', '하트']].map(([k, n]) => `<button class="chip" style="padding:0 14px" data-a="frame" data-k="${k}" aria-pressed="${T.frame === k}">${n}</button>`).join('')}</div><p class="note">${T.frame === 'four' ? '사진을 4장까지 한꺼번에 골라 주세요.' : '여러 장을 고르면 한 장씩 붙어요.'}</p><button class="btn" data-a="photo" ${assets ? '' : 'disabled'}>${line('plus')}사진 고르기</button>`,
    pen: () => `<div class="chips">${[['pen', '펜'], ['hi', '형광펜'], ['gl', '반짝이'], ['er', '지우개']].map(([k, n]) => `<button class="chip" style="padding:0 14px" data-a="penk" data-k="${k}" aria-pressed="${T.pen?.k === k}">${n}</button>`).join('')}</div><h4>색</h4>${sw(PENC, T.pen?.c, 'penc')}<h4>굵기</h4><input type="range" id="penw" min="2" max="16" value="${T.pen?.w || 4}" aria-label="펜 굵기" style="height:44px;accent-color:var(--acc)"><p class="note">손가락이나 펜으로 종이 위에 바로 그려요. 다른 서랍을 열면 펜이 꺼져요.</p>`,
    paper: () => { const cur = get(cvCol(), cvId()).paper || (view === 'day' ? cfg().paper || 'line' : 'dot'); return `<div class="pps">${PAPERS.map(([k, n]) => `<button data-a="paper" data-k="${k}" aria-pressed="${cur === k}"><div class="pp ${k}"></div><span>${n}</span></button>`).join('')}</div>${view === 'day' ? `<button class="btn sub" data-a="paperall" style="margin-top:14px">이 속지를 매일 쓰기</button>` : ''}`; },
  }[T.tab]();
  el.innerHTML = `<div class="hd"><h3>꾸미기 서랍</h3><button class="mini" style="width:44px" data-a="tray" aria-label="서랍 닫기">${line('x')}</button></div><div class="tt" role="tablist">${TT.map(([k, n]) => `<button role="tab" data-a="ttab" data-k="${k}" aria-selected="${T.tab === k}">${n}</button>`).join('')}</div><div class="bd">${body}</div>`;
  el.dataset.tab = T.tab; $('.tt', el).scrollLeft = sx; if (was === T.tab) $('.bd', el).scrollTop = sy;
}
async function addPhotos(files) {
  if (!assets || !files.length) return; toast('사진을 붙이는 중이에요'); const ids = [];
  try {
    for (const f of files.slice(0, tray.frame === 'four' ? 4 : 8)) {
      const u = URL.createObjectURL(f), im = new Image(); im.src = u; await im.decode(); const k = Math.min(1, 1000 / Math.max(im.width, im.height)), cv = document.createElement('canvas'); cv.width = im.width * k; cv.height = im.height * k; const x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height); x.drawImage(im, 0, 0, cv.width, cv.height); URL.revokeObjectURL(u);
      ids.push((await assets.upload(await new Promise(r => cv.toBlob(r, 'image/jpeg', .84)))).id);
    }
  } catch (e) { toast(e?.message && e.code ? e.message : '이 사진은 열 수 없어요. JPG나 PNG로 해 주세요'); }
  if (!ids.length) return; const cap = `${+date.slice(5, 7)}.${+date.slice(8)}`;
  if (tray.frame === 'four') place({ t: 'p', k: 'four', a: ids, c: 0, v: date.slice(0, 4) + '.' + cap }); else ids.forEach(id => place({ t: 'p', k: tray.frame, a: [id], c: 6, v: tray.frame === 'pola' ? cap : '' }));
}
$('#photo').onchange = e => { const f = [...e.target.files]; e.target.value = ''; addPhotos(f); };

/* ───────── 창 ───────── */
const dlg = $('#dlg'); const head = t => `<div class="hd"><h3>${t}</h3><button class="tool" data-a="close" aria-label="닫기">${line('x')}</button></div>`;
const open = h => { dlg.innerHTML = h; if (!dlg.open) dlg.showModal(); };
dlg.addEventListener('close', () => { if (dirty) render(); }); dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
const settings = t => window.bokslSettings(t?.dataset?.k);
function search(q = '') {
  open(head('검색') + `<input id="sq" class="fld" type="search" placeholder="일기, 할 일, 메모, 노래" aria-label="검색어" autocomplete="off"><div id="sr" style="margin-top:10px"></div>`);
  $('#sq').oninput = e => {
    const s = e.target.value.trim().toLowerCase(), out = [];
    if (s) for (const k of Object.keys(S.days).sort().reverse()) { const d = S.days[k]; for (const v of [d.line, d.text, d.song, ...list(d.todos, 't').map(x => x.t), ...list(d.events, 't').map(x => x.t), ...list(d.items, 't').map(x => x.v)]) { const i = v ? String(v).toLowerCase().indexOf(s) : -1; if (i >= 0) { out.push([k, String(v).slice(Math.max(0, i - 14), i + 60)]); break; } } }
    $('#sr').innerHTML = out.slice(0, 60).map(o => `<button class="res" data-a="open" data-d="${o[0]}"><b>${+o[0].slice(5, 7)}월 ${+o[0].slice(8)}일</b>${esc(o[1])}</button>`).join('') || (s ? '<p class="empty">찾는 기록이 없어요.</p>' : '');
  }; $('#sq').focus();
}
/* ───────── Windows 앱: 테두리와 배경이 없는 투명 창 ───────── */
function desktop() {
  if (!NAT) return; glass = true; document.documentElement.classList.add('glass');
  const g = document.createElement('div'); g.id = 'rz'; g.title = '끌어서 창 크기 바꾸기'; document.body.append(g); let st;
  g.onpointerdown = e => { g.setPointerCapture(e.pointerId); st = [e.screenX, e.screenY, innerWidth * devicePixelRatio, innerHeight * devicePixelRatio, outerWidth, outerHeight]; };
  let raf = 0; g.onpointermove = e => { if (!st || raf) return; const w = st[4] + e.screenX - st[0], h = st[5] + e.screenY - st[1]; raf = requestAnimationFrame(() => { raf = 0; NAT.drag(w, h); }); };
  g.onpointerup = g.onpointercancel = () => { st = null; };
  let ig = false; window.bokslThrough = false;
  addEventListener('mousemove', e => { const on = window.bokslThrough && !dlg.open && !e.buttons && [document.documentElement, document.body, $('#app'), $('#main'), $('#cover')].includes(document.elementFromPoint(e.clientX, e.clientY)); if (on !== ig) { ig = on; NAT.ignore(on); } });
  NAT.prefs().then(p => { window.bokslThrough = p.through; });
}
/* 표지 */
function cover(tip) {
  const c = $('#cover'); c.className = ''; document.body.classList.add('covered');
  c.innerHTML = `<div class="cb"><h1>${thisYear()}<small>${esc(cfg().name || '복슬이')} 다이어리</small></h1><img src="${stickerSrc(cfg().hat ? 'r_' + cfg().hat + '1' : 'sh1')}" style="width:74%;left:20%;bottom:12%" alt="분홍 양">${(look().skin === 'linen' ? [] : [['cherry', 10, 41, 25, -14], ['ribbon', 75, 36, 25, 13], ['star', 77, 72, 23, 10], ['tulip', 8, 70, 25, -9]]).map(s => `<img src="${stickerSrc(s[0])}" style="left:${s[1]}%;top:${s[2]}%;width:${s[3]}%;transform:rotate(${s[4]}deg)" alt="">`).join('')}<div class="tip">${tip}</div></div>`;
}
const shut = () => HOST.lock.state === 'locked' || HOST.lock.state === 'checking';
const uncover = () => { if (shut()) return; const c = $('#cover'); c.classList.add('go'); document.body.classList.remove('covered'); setTimeout(() => c.classList.add('gone'), 850); };
$('#cover').onclick = e => { if (e.target.closest('.cb')) uncover(); };   // 표지 바깥은 눌러도 열리지 않음
$('#cover').onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') uncover(); };

/* ───────── 타이머: 시작 시각을 저장하므로 다른 기기에서 끝내도 됨 ───────── */
function tick() { const c = $('#clock'), t = cfg().timer; if (!c) return; if (!t) { c.textContent = ''; return; } const s = Math.max(0, (Date.now() - t.at) / 1000 | 0); c.textContent = `${s / 3600 | 0}:${pad((s / 60 | 0) % 60)}:${pad(s % 60)}`; }
setInterval(tick, 1000);
/* 켜 둔 채로 날이 바뀌면 오늘(새해면 새 연도)로 넘기기. 쓰는 중이면 기다림 */
let lastDay = today(), lastLog = logDay();
setInterval(() => { const t = today(), l = logDay(); if (t === lastDay && l === lastLog || typing() || dlg.open || busy) return; const was = date === clampD(view === 'one' || view === 'day' ? lastLog : lastDay); lastDay = t; lastLog = l; const old = date; if (was && view === 'day') home(); else if (was) go(null, cur()); else render(); if (date !== old && !$('#cover').classList.contains('go')) { if (HOST.lock.state === 'locked') window.bokslLockScreen(); else cover('오늘도 와 줘서 고마워'); } }, 20000);
function endTimer(t) {
  const end = Math.min(Date.now(), t.at + 12 * 36e5), by = {}; let n = 0;
  for (let x = Math.floor(t.at / 6e5) * 6e5; x < end; x += 6e5) { const on = Math.min(end, x + 6e5) - Math.max(t.at, x); if (on < 3e5) continue; const d = new Date(x), h = d.getHours(), k = h < 6 ? plus(iso(d), -1) : iso(d); (by[k] ||= {})[((h + 18) % 24) * 6 + (d.getMinutes() / 10 | 0)] = t.s; n++; }
  patch('meta', 'settings', { timer: null }, { fast: true }); for (const k in by) patch('days', k, { plan: by[k] });
  toast(n ? `${n * 10}분을 플래너에 칠했어요` : '5분이 안 되어 칠하지 않았어요');
}

/* ───────── 동작 ───────── */
const upd = (col, id, d) => { patch(col, id, d, { undo: true }); render(); };
const setI = d => { put(sel, d); render(); };
const ACT = {
  go: t => { const v = t.dataset.v; if (v === 'one') return home(); go(v); }, diary: () => { LS.set('bokslSpread', 1); go('day'); }, first: () => go('one'), oday: t => go('one', t.dataset.d), part: t => { part = t.dataset.k; render(); }, use: t => upd('meta', 'settings', { use: t.dataset.k }),
  carry: () => upd('days', date, { todos: { one: { t: get('days', plus(date, -1)).todos.one.t, d: 0, o: 0 } } }), open: t => { if (dlg.open) dlg.close(); go('day', t.dataset.d); }, prev: () => step(-1), next: () => step(1), today: () => go(null, cur()),
  mtab: t => { const m = t.dataset.m, d = m === month() ? date : m === today().slice(0, 7) ? today() : m + '-01'; go(view === 'book' ? 'book' : 'month', d); },
  side: t => { side[view] = t.dataset.s; deselect(); render(); }, undo: () => { const u = undo.pop(); if (!u) return; patch(u.col, u.id, u.data, { fast: true }); sel = null; render(); drawTray(); },
  lock: () => { if (typing()) document.activeElement.blur(); cover(HOST.lock.state === 'open' ? '' : '눌러서 열기'); if (HOST.lock.state === 'open') return HOST.lock.now(); $('#cover').focus(); if (!LS.get('bokslTip')) { LS.set('bokslTip', 1); toast('설정의 잠금에서 암호를 정하면 진짜로 잠겨요'); } }, settings, search: () => search(), close: () => dlg.close(),
  todo: t => { const d = t.dataset.d, v = get('days', d).todos[t.dataset.id]; upd('days', d, { todos: { [t.dataset.id]: { d: v.d ? 0 : 1 } } }); }, tdel: t => upd('days', t.dataset.d, { todos: { [t.dataset.id]: null } }),
  evdel: t => upd('days', date, { events: { [t.dataset.id]: null } }), evc: t => upd('days', date, { events: { [t.dataset.id]: { c: ((get('days', date).events[t.dataset.id].c || 0) + 1) % 7 } } }),
  goal: t => upd('boards', month(), { goals: { [t.dataset.id]: { d: get('boards', month()).goals[t.dataset.id].d ? 0 : 1 } } }), gdel: t => upd('boards', month(), { goals: { [t.dataset.id]: null } }),
  buck: t => { const d = get('meta', 'bucket').list[t.dataset.id].d; upd('meta', 'bucket', { list: { [t.dataset.id]: { d: d ? 0 : 1, dy: d ? null : Math.max(2027, yearOf()) } } }); }, bdel: t => upd('meta', 'bucket', { list: { [t.dataset.id]: null } }),
  habit: t => { const { id, d } = t.dataset; upd('meta', 'habits', { log: { [id]: { [d]: get('meta', 'habits').log?.[id]?.[d] ? null : 1 } } }); }, hadd: t => upd('meta', 'habits', { list: { [uid()]: { n: t.dataset.n, i: t.dataset.i, o: Date.now() } } }), hdel: t => upd('meta', 'habits', { list: { [t.dataset.id]: null } }),
  ddel: t => upd('meta', 'dday', { list: { [t.dataset.id]: null } }), suneung: () => upd('meta', 'dday', { list: { [uid()]: { n: '수능', d: BokslCal.suneung(today()), o: Date.now() } } }),
  subj: t => { subj = t.dataset.id; render(); }, subedit: () => open(head('과목 고치기') + Object.entries(subs()).map(([k, s]) => `<div class="row"><i class="dot" style="--c:${esc(s.c)}"></i>${inp(`meta|subjects|${k}.n`, s.n, '과목 이름')}</div>`).join('') + '<p class="note">이름을 바꾸면 이미 칠한 칸도 새 이름으로 바뀌어요.</p>'),
  timer: () => { const t = cfg().timer; if (t) endTimer(t); else patch('meta', 'settings', { timer: { s: subj, at: Date.now() } }, { fast: true }); render(); },
  mood: () => open(head('오늘 기분은?') + `<div class="mood">${MOODS.map(m => `<button data-a="setmood" data-k="${m[0]}" style="--c:${m[2]}" aria-pressed="${get('days', date).mood === m[0]}">${face(m[0])}${m[1]}</button>`).join('')}</div>`),
  wx: () => open(head('오늘 날씨는?') + `<div class="mood">${WEATHER.map(m => `<button data-a="setwx" data-k="${m[0]}" style="--c:var(--soft)" aria-pressed="${get('days', date).wx === m[0]}">${icon(m[0])}${m[1]}</button>`).join('')}</div>`),
  setmood: t => { const k = t.dataset.k; upd('days', date, { mood: get('days', date).mood === k ? null : k }); dlg.close(); }, setwx: t => { const k = t.dataset.k; upd('days', date, { wx: get('days', date).wx === k ? null : k }); dlg.close(); },
  tray: () => { tray.open = !tray.open; if (!tray.open) tray.pen = null; else if (innerWidth < 980) side[view] = 'r'; deselect(); render(); drawTray(); }, ttab: t => { tray.tab = t.dataset.k; tray.pen = tray.tab === 'pen' ? { k: 'pen', c: PENC[1], w: 4 } : null; deselect(); render(); drawTray(); },
  put: t => { if (t.closest('.lockd')) return toast('일기를 더 쓰면 받을 수 있어요'); place(JSON.parse(t.dataset.put)); },
  txs: t => { tray.txs = t.dataset.k; drawTray(); }, txc: t => { tray.txc = TXC[t.dataset.i]; drawTray(); }, frame: t => { tray.frame = t.dataset.k; drawTray(); }, photo: () => $('#photo').click(),
  penk: t => { tray.pen = { ...tray.pen, k: t.dataset.k }; drawTray(); }, penc: t => { tray.pen = { ...tray.pen, c: PENC[t.dataset.i], k: tray.pen.k === 'er' ? 'pen' : tray.pen.k }; drawTray(); },
  paper: t => { upd(cvCol(), cvId(), { paper: t.dataset.k }); drawTray(); }, paperall: () => { patch('meta', 'settings', { paper: get('days', date).paper || cfg().paper || 'line' }); toast('이제 매일 이 속지로 시작해요'); },
  iedit: () => { const i = item(sel); if (!i) return; if (i.t === 'x') { open(head('글자 바꾸기') + `<form class="add" data-form="itx"><input id="itx" value="${esc(i.v)}" maxlength="24" aria-label="글자"><button class="btn">바꾸기</button></form>`); $('#itx').select(); return; } edit = true; const n = $(`[data-it="${sel}"]`), f = $('textarea,input', n); if (f) { n.classList.add('edit'); f.focus({ preventScroll: true }); } },
  icol: () => { const i = item(sel); setI({ c: ((i.c || 0) + 1) % (i.t === 'n' ? 6 : 7) }); }, icopy: () => { const { id, ...i } = item(sel); place({ ...i, x: Math.min(420, i.x + 26), y: i.y + 26, z: topZ() + 1, o: Date.now() }); }, iup: () => setI({ z: topZ() + 1 }), idown: () => setI({ z: Math.min(0, ...items().map(i => i.z || 0)) - 1 }), iflip: () => setI({ f: item(sel).f ? 0 : 1 }), idel: () => { put(sel, null); sel = null; render(); },
  shear: () => { if (wool() < need()) return; const r = REWARDS[shears()]; patch('meta', 'settings', { shears: shears() + 1, spent: spent() + need(), ...(r && !r[2] ? { hat: r[0] } : {}) }, { fast: true }); render(); open(head('털실 한 뭉치 완성!') + (r ? `<div style="text-align:center"><img src="${stickerSrc('r_' + r[0] + '1')}" width="200" alt=""><p style="font:22px var(--ttl);margin:4px 0">${r[1]} 선물이에요</p><p class="note">${r[2] ? '놀이터에 놓아 뒀어요. 스티커도 1장 들어왔어요.' : '새 스티커 3장도 서랍에 넣어 뒀어요.'}</p></div>` : '<p>선물을 모두 모았어요. 털실이 한 뭉치 더 쌓였어요.</p>')); },
  deco: t => { const k = t.dataset.id; upd('meta', 'settings', { room: { [k]: cfg().room?.[k] === 0 ? null : 0 } }); },
  pick: t => { const k = monday(date), v = said(get('days', t.dataset.d)); upd('meta', 'picks', { [k]: { t: get('meta', 'picks')[k]?.t === v ? null : v } }); }, lines: () => { side.year = 'l'; go('year', plus(monday(date), 3)); $('#lines').scrollIntoView({ block: 'start' }); }, lastweek: () => go('recap', plus(date, -7)), rday: t => go('recap', t.dataset.d),
  cyall: () => { cyAll = !cyAll; render(); }, rhcut: t => { const id = t.dataset.id; upd('meta', 'rhythm', { list: { [id]: RH.dropStart(get('meta', 'rhythm').list[id], t.dataset.d) } }); },
  hush: () => { LS.set('bokslHush', today()); render(); }, rhy: t => { rid = rid === t.dataset.id ? '' : t.dataset.id; render(); },
  rhadd: t => { const k = t.dataset.k, v = RH.KINDS[k]; rid = uid(); upd('meta', 'rhythm', { list: { [rid]: { k, n: v[0], d: '', r: v[2], l: v[3], v: '28', o: Date.now() } } }); $(`[data-f="meta|rhythm|list.${rid}.${k === 'etc' ? 'n' : 'd'}"]`)?.focus(); },
  rhdd: t => { const x = get('meta', 'dday').list[t.dataset.id], k = /수능|시험|고사|평가/.test(x.n) ? 'exam' : 'event'; upd('meta', 'rhythm', { list: { [uid()]: { k, n: x.n, d: x.d, r: '0', l: RH.KINDS[k][3], v: '28', o: Date.now() } } }); },
  rhnow: t => { const id = t.dataset.id; upd('meta', 'rhythm', { list: { [id]: RH.addStart(get('meta', 'rhythm').list[id], today()) } }); toast('오늘부터 다시 세어요'); }, rhdel: t => { rid = ''; upd('meta', 'rhythm', { list: { [t.dataset.id]: null } }); }, rhgo: () => { dlg.close(); side.book = 'l'; go('book'); $('#rhythm').scrollIntoView({ block: 'start' }); },
  hat: t => upd('meta', 'settings', { hat: cfg().hat === t.dataset.id ? null : t.dataset.id }),
  skinq: t => setLook({ skin: t.dataset.k }), hidewin: () => NAT.hide(),
};
async function restore(text, getPhotos) {
  text = await window.bokslOpenBackup(text);
  const j = JSON.parse(text); if (j.app !== 'boksl2027') throw 0;
  await HOST.addPhotos(j.photos); if (getPhotos) await getPhotos(text);
  for (const c in S) for (const id in j[c] || {}) if (/^[\w-]+$/.test(id) && obj(j[c][id])) patch(c, id, j[c][id]);
  render(); toast('백업을 불러왔어요');
}
$('#restore').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { await restore(await f.text()); dlg.close(); } catch (e) { if (!e?.cancel) toast('복슬 다이어리 백업 파일이 아니에요'); } };
document.addEventListener('click', e => {
  if (eat) { eat = false; return; }
  const n = e.target.closest('.it'); if (n) { const id = n.dataset.it; if (sel !== id) { if (typing()) document.activeElement.blur(); sel = id; edit = false; $$('.it.on').forEach(x => x.classList.remove('on', 'edit')); $(`[data-it="${CSS.escape(id)}"]`)?.classList.add('on'); selBox(); } return; }
  if (e.target.closest('.me')) { sayN++; render(); return; }
  const t = e.target.closest('[data-a]'); if (t && !t.disabled) ACT[t.dataset.a]?.(t);
});
document.addEventListener('submit', e => {
  e.preventDefault(); const f = e.target, k = f.dataset.form, i = $('input:not([type=date]):not([type=time])', f); if (k === 'one') { if (i.id === 'o1' && !i.value.trim()) return i.focus(); const d = get('days', date); if (i.id === 'o2' && !i.value.trim() && !d.mood) return i.focus(); i.blur(); keepNow(); render(); $('.os').classList.add('hop'); return; }
  if (k === 'cyc') { const n = $('input', f), d = n.value, id = f.dataset.id; if (!d || d > today()) return n.focus(); n.value = ''; upd('meta', 'rhythm', { list: { [id]: RH.addStart(get('meta', 'rhythm').list[id], d) } }); return; }
  const v = i.value.trim(), o = Date.now(), id = uid(); if (!v) return i.focus(); const fid = i.id; i.value = '';
  if (k === 'todo') upd('days', f.dataset.d, { todos: { [id]: { t: v, d: 0, o } } });
  if (k === 'ev') { const h = $('#nh').value; $('#nh').value = ''; upd('days', date, { events: { [id]: { t: v, h, c: evDate(date).length % 7, o } } }); }
  if (k === 'goal') upd('boards', month(), { goals: { [id]: { t: v, d: 0, o } } }); if (k === 'bucket') upd('meta', 'bucket', { list: { [id]: { t: v, d: 0, o, y: Math.max(2027, yearOf()) } } });
  if (k === 'habit') upd('meta', 'habits', { list: { [id]: { n: v, i: ['heart', 'daisy', 'butterfly', 'tulip'][o % 4], o } } });
  if (k === 'dday') upd('meta', 'dday', { list: { [id]: { n: v, d: $('#nd').value || date, o } } });
  if (k === 'word') { tray.word = ''; place({ t: 'x', k: tray.txs, c: TXC.indexOf(tray.txc), v }); return; } if (k === 'itx') { dlg.close(); setI({ v }); return; }
  document.getElementById(fid)?.focus({ preventScroll: true });
});
document.addEventListener('input', e => {
  const t = e.target; if (t.id === 'penw') { tray.pen.w = +t.value; return; } if (t.id === 'word') { tray.word = t.value; return; }
  const f = t.dataset.f; if (!f) return; const [col, id, path] = f.split('|'), ks = path.split('.'); const d = {}; let o = d; ks.forEach((k, i) => { o = o[k] = i === ks.length - 1 ? t.value : {}; }); patch(col, id, d);
  if (t.matches('.txt')) fit(); if (dlg.contains(t) || view === 'one' || view === 'recap' || id === 'rhythm') dirty = true; if (col === 'meta' && id === 'tt') { t.classList.toggle('f', !!t.value.trim()); t.style.setProperty('--c', t.value.trim() ? hue(t.value) : 'var(--soft)'); }
});
document.addEventListener('change', e => { const f = e.target.dataset?.f; if (f?.startsWith('meta|rhythm|') && e.target.matches('select')) render(); if (f?.endsWith('|todos.one.t') && !e.target.value.trim()) { const [c, id] = f.split('|'); patch(c, id, { todos: { one: null } }); dirty = true; } });   // 비우면 할 일에서도 지움
document.addEventListener('keydown', e => {
  const inF = /INPUT|TEXTAREA|SELECT/.test(e.target.tagName); if (dlg.open || !$('#cover').classList.contains('go')) return;
  if (inF) { if (e.key === 'Escape') { e.target.blur(); deselect(); } return; }
  if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); return ACT.undo(); }
  const mv = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, -4], ArrowDown: [0, 4] }[e.key];
  if (sel) { if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); ACT.idel(); } else if (e.key === 'Escape') deselect(); else if (mv) { e.preventDefault(); const i = item(sel); setI({ x: i.x + mv[0], y: i.y + mv[1] }); } return; }
  if (mv && mv[0] && !e.altKey && !e.metaKey && !e.ctrlKey && view !== 'year' && view !== 'sheep') step(Math.sign(mv[0]));
});
new MutationObserver(() => render()).observe(document.documentElement, { attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme:dark)').addEventListener('change', () => render());

/* ───────── 시작 ───────── */
document.body.insertAdjacentHTML('beforeend', '<svg width="0" height="0" style="position:absolute"><clipPath id="hc" clipPathUnits="objectBoundingBox"><path d="M.5 .95C-.05 .6 0 .06 .3 .06q.14 0 .2 .14 .06-.14 .2-.14c.3 0 .35 .54-.2 .89z"/></clipPath></svg>');
$('#fab').innerHTML = `<img src="${stickerSrc('spark')}" alt="">꾸미기`;
fromHash(); if (view === 'one' && spread()) view = 'day'; render(); drawTray(); cover('오늘도 와 줘서 고마워'); connect(); desktop();
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
HOST.lock.known.then(async () => { if (document.readyState === 'loading') await new Promise(r => document.addEventListener('DOMContentLoaded', r)); let min = calm ? 0 : 1500; if (HOST.lock.state === 'locked') { min = 0; render(); window.bokslLockScreen(); await HOST.lock.opened; } const t0 = Date.now(), t = setInterval(() => { const el = Date.now() - t0; if (el >= min && ready || el > 5000) { clearInterval(t); if (!$('#cover').classList.contains('go')) uncover(); } }, 80); });
window.bokslApp = { $, $$, S, ACT, dlg, open, head, line, esc, toast, patch, cfg, look, own, setLook, LS, render, restore, go, home, spread, rhythms, today, logDay, USES, use, badge, keepNow, flushAll, typing, SKINS, FONTS, PAPERS, stickerSrc, downloads: () => downloads, fit, cover, shut, wait };
}
