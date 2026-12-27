// 조용한 리듬: 직접 적어 둔 일정만 하루 한 번, 담담하게 알려 줌. 예측이나 판단은 하지 않습니다.
(root => {
  const DAY = 864e5, num = s => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ''); return m ? Date.UTC(+m[1], m[2] - 1, +m[3]) / DAY : NaN; }, day = n => new Date(n * DAY).toISOString().slice(0, 10);
  /* 종류: [이름, 아이콘, 반복, 미리, 하루 전 말, 당일 말] */
  const KINDS = {
    exam: ['시험', 'test', '0', '3', '준비물만 챙겨 두고 일찍 쉬어요', '하던 대로면 충분해요'], due: ['마감', 'pencil', '0', '3', '남은 것 하나만 확인해요', '다 했다면 푹 쉬어요'],
    event: ['약속과 행사', 'daisy', '0', '1', '필요한 게 있으면 미리 챙겨요', '즐거운 하루 보내요'], care: ['병원과 검진', 'heart', '0', '1', '시간과 챙길 것을 확인해요', '잘 다녀와요'],
    home: ['집안일', 'clover', 'm', '0', '여유 될 때 해도 괜찮아요', '여유 될 때 해도 괜찮아요'], cycle: ['내 주기', 'tulip', 'c', '2', '필요한 걸 가방에 넣어 둬요', '몸이 편한 대로 지내요'], etc: ['', 'star', '0', '1', '미리 챙길 게 있는지 봐요', '잊지 않게 알려 줘요'],
  };
  const REPEAT = [['0', '한 번만'], ['w', '매주'], ['m', '매달'], ['y', '매년'], ['c', '며칠마다']], LEAD = { 0: [0], 1: [1], 2: [2], 3: [3, 1], 7: [7, 1] }, LEADS = [['0', '당일에만'], ['1', '하루 전'], ['2', '이틀 전'], ['3', '사흘 전과 하루 전'], ['7', '일주일 전과 하루 전']];
  const every = x => { const n = Math.round(+x.v); return n >= 2 && n <= 400 ? n : 28; };
  /* from 날이나 그 뒤의 가장 가까운 날. 없으면 '' */
  function next(x, from) {
    const a = num(x.d), f = num(from); if (isNaN(a) || isNaN(f)) return '';
    if (x.r === 'w' || x.r === 'c') { const s = x.r === 'w' ? 7 : every(x); return day(a + s * Math.max(x.k === 'cycle' ? 1 : 0, Math.ceil((f - a) / s))); }   // 내 주기는 '시작한 날'을 적으므로 다음번부터
    if (x.r === 'm' || x.r === 'y') {
      const [y, m, d] = x.d.split('-').map(Number), step = x.r === 'm' ? 1 : 12, [fy, fm] = from.split('-').map(Number);
      for (let i = Math.max(0, Math.floor(((fy - y) * 12 + fm - m) / step)); ; i++) { const t = m - 1 + i * step, n = Date.UTC(y, t, Math.min(d, new Date(Date.UTC(y, t + 1, 0)).getUTCDate())) / DAY; if (n >= f) return day(n); }   // 31일은 짧은 달에선 말일로
    }
    return a >= f ? x.d : '';
  }
  const left = (x, on) => { const n = next(x, on); return n ? num(n) - num(on) : -1; }, lead = x => LEAD[x.l] || LEAD[1];
  /* 그날 알릴 것 하나: 가까운 것 먼저. more는 함께 있는 다른 일정 수 */
  function pick(items, on, days) {
    const c = items.map(x => ({ x, left: left(x, on) })).filter(q => q.left >= 0 && days(q.x).includes(q.left)).sort((p, q) => p.left - q.left || (p.x.o || 0) - (q.x.o || 0));
    return c.length ? { ...c[0], more: c.length - 1 } : null;
  }
  const alarm = (items, on) => pick(items, on, lead), show = (items, on) => pick(items, on, x => [0, ...lead(x)]);
  function plan(items, from, n) { const out = []; for (let i = 0; i < n; i++) { const d = day(num(from) + i), p = alarm(items, d); if (p) out.push([d, p]); } return out; }
  /* 내 주기: 시작한 날들(최근 것부터)과 앞으로의 예정일 */
  const starts = x => [...new Set([x.d, ...Object.keys(x.log || {}).filter(k => x.log[k])])].filter(k => !isNaN(num(k))).sort().reverse();
  const gaps = x => { const s = starts(x); return s.slice(0, -1).map((k, i) => num(k) - num(s[i + 1])); };
  function ahead(x, from, n) { const out = []; let f = from; while (out.length < n) { const d = next(x, f); if (!d) break; out.push(d); f = day(num(d) + 1); } return out; }
  /* 시작한 날 더하기, 빼기: 가장 최근 것은 d에, 나머지는 log에 */
  const addStart = (x, d) => !x.d ? { d } : d === x.d ? {} : d > x.d ? { d, log: { [x.d]: 1, [d]: null } } : { log: { [d]: 1 } };
  const dropStart = (x, d) => { if (d !== x.d) return { log: { [d]: null } }; const p = starts(x).find(k => k !== d) || ''; return { d: p, ...(p ? { log: { [p]: null } } : {}) }; };
  const when = n => ['오늘', '내일', '이틀 뒤', '사흘 뒤'][n] || (n === 7 ? '일주일 뒤' : n + '일 뒤');
  const kind = x => KINDS[x.k] || KINDS.etc, name = x => String(x.n || '').trim() || kind(x)[0] || '적어 둔 일정';
  const text = p => `${when(p.left)}, ${name(p.x)}${p.more ? ` 외 ${p.more}개` : ''}`, tip = p => kind(p.x)[p.left ? 4 : 5];
  const api = { KINDS, REPEAT, LEADS, next, left, starts, gaps, ahead, addStart, dropStart, alarm, show, plan, when, kind, name, text, tip };
  if (typeof module === 'object') module.exports = api; else root.Rhythm = api;
})(globalThis);
