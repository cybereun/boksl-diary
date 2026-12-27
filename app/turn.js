// 책장 넘기기: 이전 화면과 새 화면의 사본을 종이 앞뒤에 붙여, 휘면서 넘어가게 합니다. 진짜 화면은 아래에 이미 그려져 있어서 바로 누를 수 있습니다.
const Turn = (() => {
  const calm = matchMedia('(prefers-reduced-motion:reduce)'), ease = x => x * x * (3 - 2 * x), clamp = x => Math.min(1, Math.max(0, x));
  const on = () => { try { return localStorage.getItem('bokslTurn') !== '0'; } catch { return true; } };
  let stop = null, seek = null, pull = null, drop = null;
  const box = (cls, css, into) => { const n = document.createElement('div'); n.className = cls; n.style.cssText = css; into?.append(n); return n; };
  /* 글 칸에 쓴 글은 사본에 따라오지 않으므로 옮겨 적음 */
  function copy(spread) {
    const c = spread.cloneNode(true), q = 'input,textarea,select', b = c.querySelectorAll(q); spread.querySelectorAll(q).forEach((n, i) => { if (n.type !== 'file') b[i].value = n.value; if (n.type === 'checkbox') b[i].checked = n.checked; });
    c.querySelectorAll('.rings,.curl,.sel,.tb').forEach(n => n.remove()); for (const n of c.querySelectorAll('*')) for (const a of ['data-a', 'data-f', 'data-it', 'data-photo', 'data-form', 'data-put', 'data-d', 'data-id']) n.removeAttribute(a); for (const n of c.querySelectorAll('#cv,#pg,#clock,#lines,#rhythm,#o1,#o2,#live')) n.removeAttribute('id'); return c;
  }
  const tops = s => [s, ...s.querySelectorAll('.page')].map(n => n.scrollTop);
  const can = () => on() && !calm.matches;
  function shot() {
    stop?.(); const s = document.querySelector('#book .spread'); if (!s || !can() || document.hidden || document.body.classList.contains('covered') || document.querySelector('dialog[open]')) return null;
    const r = s.getBoundingClientRect(); return r.width ? { c: copy(s), r, y: tops(s) } : null;
  }
  function run(old, ahead, held) {
    const s = document.querySelector('#book .spread'); if (!old || !s) return; const r = s.getBoundingClientRect(); if (Math.abs(r.width - old.r.width) > 2 || r.height < 80) return;
    const rings = s.querySelector('.rings'), two = !!rings && getComputedStyle(rings).display !== 'none', now = { c: copy(s), r, get y() { return tops(s); } };
    const top = box('turn', '', document.body), later = [], N = Math.max(old.c.querySelectorAll('*').length, now.c.querySelectorAll('*').length) > 700 ? 4 : 8; top.inert = true; top.setAttribute('aria-hidden', 'true');
    /* 한 면만 남긴 사본을 창(칸) 안에 놓음 */
    const lay = (into, from, keep, x) => { const c = from.c.cloneNode(true), src = from.c.querySelectorAll('textarea,input,select'); c.querySelectorAll('textarea,input,select').forEach((n, i) => { if (n.type !== 'file') n.value = src[i].value; }); if (keep) c.querySelector('.page.' + (keep === 'l' ? 'r' : 'l')).replaceChildren(); c.style.cssText = `position:absolute;top:0;left:${-x}px;width:${from.r.width}px;height:${from.r.height}px`; into.append(c); later.push([c, from]); };
    const at = (q, x, w) => `left:${q.left + x}px;top:${q.top}px;width:${w}px;height:${q.height}px`, W = two ? r.width / 2 : r.width, w = W / N;
    if (two) lay(box('still', at(old.r, ahead ? 0 : W, W), top), old, ahead ? 'l' : 'r', ahead ? 0 : W); else if (!ahead) lay(box('still', at(old.r, 0, W), top), old, '', 0);
    const hoops = () => { const n = box('hoops', at(r, 0, r.width), top); n.append(rings.cloneNode(true)); return n; }; if (two) hoops();
    const face = two || ahead ? old : now, left = two && !ahead, leaf = box('leaf', at(face.r, two && ahead ? W : 0, W), top), strips = []; leaf.style.perspectiveOrigin = two ? (ahead ? '0 45%' : '100% 45%') : '50% 45%';
    for (let i = 0, into = leaf; i < N; i++) {
      const st = box('strip', `width:${w}px;${left ? 'right' : 'left'}:${i ? w : 0}px;transform-origin:${left ? '100%' : '0'} 50%`, into), f = box('face', '', st), b = box('face back', '', st);
      lay(f, face, two ? (ahead ? 'r' : 'l') : '', two ? (ahead ? W + i * w : W - (i + 1) * w) : i * w); if (two) lay(b, now, ahead ? 'l' : 'r', ahead ? W - (i + 1) * w : W + i * w);
      strips.push([st, box('shade', '', f), box('shade z', '', f), box('shade', '', b), box('shade z', '', b)]); into = st;
    }
    const front = two && hoops();   // 고리: 종이가 떠 있는 동안은 종이 뒤로
    /* 움직임은 미리 계산해 두고 그래픽 장치에 맡김: 넘어가는 동안 종이를 다시 칠하지 않아 떨리지 않음 */
    const T = two ? 820 : 600, far = two ? 180 : 125, ang = (k, i) => ease(clamp(k * 1.5 - .5 * (1 - (i + 1) / N))) * far, F = 40, turn = strips.map(() => []), dark = strips.map(() => [[], [], [], []]), fade = [];
    for (let s = 0; s <= F; s++) {
      const k = two || ahead ? s / F : 1 - s / F; let was = 0, pa = 0, pb = null; if (!two) fade.push({ opacity: clamp((1 - k) * 4) });
      strips.forEach((_, i) => { const g = ang(k, i), na = Math.min(.3, g / 300), nb = g > 80 ? Math.max(0, (180 - g) / 330) : .3; pb ??= nb;
        turn[i].push({ transform: `rotateY(${((left ? 1 : -1) * (g - was)).toFixed(3)}deg)` }); (left ? [na, pa, pb, nb] : [pa, na, nb, pb]).forEach((v, q) => dark[i][q].push({ opacity: v })); pa = na; pb = nb; was = g; });
    }
    const run = [], play = (n, k) => { const a = n.animate(k, { duration: T, fill: 'both' }); a.pause(); run.push(a); };
    strips.forEach(([st, ...sh], i) => { play(st, turn[i]); sh.forEach((n, q) => play(n, dark[i][q])); }); play(two ? front : leaf, two ? [[1, 0], [1, .3], [0, .4], [0, .62], [1, .74], [1, 1]].map(([opacity, offset]) => ({ opacity, offset })) : fade);
    const end = () => { cancelAnimationFrame(id); if (stop === end) stop = pull = drop = null; removeEventListener('resize', end); run.forEach(a => a.cancel()); top.remove(); }; let id = 0; stop = end; addEventListener('resize', end);
    const sync = () => { for (const [c, from] of later) tops(c).forEach((_, i) => { const n = i ? c.querySelectorAll('.page')[i - 1] : c; n.scrollTop = from.y[i] || 0; }); };
    seek = ms => { sync(); run.forEach(a => { a.pause(); a.currentTime = ms; }); }; sync();
    /* 손을 따라오기: 종이 끝이 옮겨 간 거리로 넘어간 정도를 찾음 */
    const edge = q => { const k = two || ahead ? q : 1 - q; let x = 0; for (let i = 0; i < N; i++) x += Math.cos(ang(k, i) * Math.PI / 180) * w; return x; }, x0 = edge(0), time = q => run.forEach(a => { a.currentTime = Math.min(T - 1, Math.max(1, q * T)); });
    pull = far => { const d = Math.max(0, far) * (two || ahead ? 1 : 1.5); let lo = 0, hi = 1; for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; Math.abs(edge(m) - x0) < d ? lo = m : hi = m; } time(lo); };
    /* 놓기: 마저 넘기거나, 되돌아간 뒤 back() */
    drop = (go, back) => { pull = drop = null; for (const a of run) { a.playbackRate = go ? 1.15 : -1.3; a.play(); } run[0].onfinish = () => { if (!go) back?.(); end(); }; };
    if (held) { time(0); return; }
    /* 종이를 다 그린 다음 출발 */
    id = requestAnimationFrame(() => { sync(); id = requestAnimationFrame(() => { run.forEach(a => a.play()); run[0].onfinish = end; }); });
  }
  return { shot, run, on, can, pull: d => pull?.(d), drop: (go, back) => drop?.(go, back), get busy() { return !!stop; }, end: () => stop?.(), seek: ms => seek?.(ms) };
})();
