// 해마다 바뀌는 달력 정보. 음력 날짜 표는 한국천문연구원 월력 기준(korean_lunar_calendar)입니다.
(root => {
  const FIRST = '2026-12-01', LAST = '2050-12-31';
  // 2026년부터 한 해에 12자: 설날, 부처님 오신날, 추석 (월일 4자씩)
  const LUNAR = '021705240925 020705130915 012705021003 021305200922 020305090912 012305281001 021105160919 013105060908 021905250927 020805150916 012805031004 021505220924 020405110913 012404301002 021205180921 020105070910 012205260928 021005160917 013005051005 021705240925 020605130915 012605021004 021405200922 020205090911 012305280930'.split(' ');
  // 그때그때 정해지는 휴일(임시 공휴일, 선거일)과 수능: 발표되면 여기에 더합니다
  const EXTRA = { '2028-04-12': '국회의원 선거일' };
  const SUNEUNG = { 2027: '2027-11-18' };
  const p2 = n => String(n).padStart(2, '0'), iso = d => `${d.getUTCFullYear()}-${p2(d.getUTCMonth() + 1)}-${p2(d.getUTCDate())}`;
  const day = s => new Date(s + 'T00:00:00Z'), add = (s, n) => { const d = day(s); d.setUTCDate(d.getUTCDate() + n); return iso(d); };
  const memo = {};
  function year(y) {
    if (memo[y]) return memo[y]; const l = LUNAR[y - 2026], hol = {}, all = []; if (!l) return memo[y] = {};
    // sat: 토요일과 겹쳐도 대체 휴일, sub: 대체 휴일이 있는 날
    const put = (d, n, sub = true, sat = sub) => all.push({ d, n, sub, sat }), at = i => `${y}-${l.slice(i, i + 2)}-${l.slice(i + 2, i + 4)}`;
    put(`${y}-01-01`, '새해 첫날', false); put(`${y}-03-01`, '삼일절'); put(`${y}-05-01`, '노동절'); put(`${y}-05-05`, '어린이날'); put(`${y}-06-06`, '현충일', false); put(`${y}-07-17`, '제헌절'); put(`${y}-08-15`, '광복절'); put(`${y}-10-03`, '개천절'); put(`${y}-10-09`, '한글날'); put(`${y}-12-25`, '성탄절');
    for (const [i, n] of [[0, '설'], [8, '추석']]) { const d = at(i); put(add(d, -1), n + ' 연휴', true, false); put(d, n === '설' ? '설날' : n, true, false); put(add(d, 1), n + ' 연휴', true, false); }
    put(at(4), '부처님 오신날');
    all.sort((a, z) => a.d < z.d ? -1 : a.d > z.d ? 1 : 0);
    for (const h of all) hol[h.d] = hol[h.d] ? `${hol[h.d]}, ${h.n}` : h.n;
    for (const d of [...new Set(all.map(h => h.d))]) {
      const same = all.filter(h => h.d === d), w = day(d).getUTCDay();
      let lost = Math.max(same.length > 1 && w ? same.filter(h => h.sub).length - (same.every(h => h.sub) ? 1 : 0) : 0, w === 0 ? same.filter(h => h.sub).length : w === 6 ? same.filter(h => h.sat).length : 0);
      // 연휴는 끝난 다음 첫 평일로
      for (let k = d; lost > 0;) { k = add(k, 1); const x = day(k).getUTCDay(); if (x && x !== 6 && !hol[k]) { hol[k] = '대체 휴일'; lost--; } }
    }
    for (const [d, n] of Object.entries(EXTRA)) if (d.startsWith(y + '-')) hol[d] = hol[d] ? `${hol[d]}, ${n}` : n;
    return memo[y] = hol;
  }
  const FUN = { '02-14': '밸런타인', '03-14': '화이트데이', '05-08': '어버이날', '05-15': '스승의 날', '10-31': '핼러윈', '11-11': '빼빼로데이' };
  const api = { FIRST, LAST, holiday: k => year(+k.slice(0, 4))[k] || '', fun: k => SUNEUNG[k.slice(0, 4)] === k ? '수능' : FUN[k.slice(5)] || '', suneung: today => Object.values(SUNEUNG).find(d => d >= today) || '', year };
  root.BokslCal = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : window);
