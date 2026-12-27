// 책장 넘기기: 이전 화면과 새 화면의 사본을 종이 앞뒤에 붙여, 휘면서 넘어가게 합니다. 진짜 화면은 아래에 이미 그려져 있어서 바로 누를 수 있습니다.
const Turn = (() => {
  const calm = matchMedia('(prefers-reduced-motion:reduce)'), ease = x => x * x * (3 - 2 * x), clamp = x => Math.min(1, Math.max(0, x));
  const on = () => { try { return localStorage.getItem('bokslTurn') !== '0'; } catch { return true; } };
  let stop = null;
  const box = (cls, css, into) => { const n = document.createElement('div'); n.className = cls; n.style.cssText = css; into?.append(n); return n; };
  /* 글 칸에 쓴 글은 사본에 따라오지 않으므로 옮겨 적음 */
  function copy(spread) {
    const c = spread.cloneNode(true), q = 'input,textarea,select', b = c.querySelectorAll(q); spread.querySelectorAll(q).forEach((n, i) => { if (n.type !== 'file') b[i].value = n.value; if (n.type === 'checkbox') b[i].checked = n.checked; });
    c.querySelectorAll('.rings,.corner,.sel,.tb').forEach(n => n.remove()); for (const n of c.querySelectorAll('*')) for (const a of ['data-a', 'data-f', 'data-it', 'data-photo', 'data-form', 'data-put', 'data-d', 'data-id']) n.removeAttribute(a); for (const n of c.querySelectorAll('#cv,#pg,#clock,#lines,#rhythm,#o1,#o2,#live')) n.removeAttribute('id'); return c;
  }
  const tops = s => [s, ...s.querySelectorAll('.page')].map(n => n.scrollTop);
  function shot() {
    stop?.(); const s = document.querySelector('#book .spread'); if (!s || !on() || calm.matches || document.hidden || document.body.classList.contains('covered') || document.querySelector('dialog[open]')) return null;
    const r = s.getBoundingClientRect(); return r.width ? { c: copy(s), r, y: tops(s) } : null;
  }
  function run(old, ahead) {
    const s = document.querySelector('#book .spread'); if (!old || !s) return; const r = s.getBoundingClientRect(); if (Math.abs(r.width - old.r.width) > 2 || r.height < 80) return;
    const rings = s.querySelector('.rings'), two = !!rings && getComputedStyle(rings).display !== 'none', now = { c: copy(s), r, get y() { return tops(s); } };
    const top = box('turn', '', document.body), later = [], N = Math.max(old.c.querySelectorAll('*').length, now.c.querySelectorAll('*').length) > 700 ? 5 : 10; top.inert = true; top.setAttribute('aria-hidden', 'true');
    /* 한 면만 남긴 사본을 창(칸) 안에 놓음 */
    const lay = (into, from, keep, x) => { const c = from.c.cloneNode(true), src = from.c.querySelectorAll('textarea,input,select'); c.querySelectorAll('textarea,input,select').forEach((n, i) => { if (n.type !== 'file') n.value = src[i].value; }); if (keep) c.querySelector('.page.' + (keep === 'l' ? 'r' : 'l')).replaceChildren(); c.style.cssText = `position:absolute;top:0;left:${-x}px;width:${from.r.width}px;height:${from.r.height}px`; into.append(c); later.push([c, from]); };
    const at = (q, x, w) => `left:${q.left + x}px;top:${q.top}px;width:${w}px;height:${q.height}px`, W = two ? r.width / 2 : r.width, w = W / N;
    if (two) lay(box('still', at(old.r, ahead ? 0 : W, W), top), old, ahead ? 'l' : 'r', ahead ? 0 : W); else if (!ahead) lay(box('still', at(old.r, 0, W), top), old, '', 0);
    const face = two || ahead ? old : now, left = two && !ahead, leaf = box('leaf', at(face.r, two && ahead ? W : 0, W), top), strips = []; leaf.style.perspectiveOrigin = two ? (ahead ? '0 45%' : '100% 45%') : '50% 45%';
    for (let i = 0, into = leaf; i < N; i++) {
      const st = box('strip', `width:${w}px;${left ? 'right' : 'left'}:${i ? w : 0}px;transform-origin:${left ? '100%' : '0'} 50%`, into), f = box('face', '', st), b = box('face back', '', st);
      lay(f, face, two ? (ahead ? 'r' : 'l') : '', two ? (ahead ? W + i * w : W - (i + 1) * w) : i * w); if (two) lay(b, now, ahead ? 'l' : 'r', ahead ? W - (i + 1) * w : W + i * w);
      strips.push([st, box('shade', '', f), box('shade', '', b)]); into = st;
    }
    if (two) { const g = rings.cloneNode(true); box('rg', at(r, 0, r.width), top).append(g); }
    const T = two ? 800 : 580, far = two ? 180 : 125; let t0 = 0, id = 0;
    const pose = t => { let was = 0, pa = 0, pb = null; const k = two || ahead ? t : 1 - t; strips.forEach(([st, a, b], i) => { const e = ease(clamp(k * 1.5 - .5 * (1 - (i + 1) / N))), g = e * far; st.style.transform = `rotateY(${(left ? 1 : -1) * (g - was)}deg)`; const na = g < 100 ? Math.min(.32, g / 280) : .32, nb = g > 80 ? Math.max(0, (180 - g) / 300) : .3; pb ??= nb; const dir = (n, u, v) => { n.style.setProperty('--p', u); n.style.setProperty('--q', v); }; left ? dir(a, na, pa) : dir(a, pa, na); left ? dir(b, pb, nb) : dir(b, nb, pb); pa = na; pb = nb; was = g; }); if (!two) leaf.style.opacity = clamp((1 - k) * 4); };
    const end = () => { cancelAnimationFrame(id); top.remove(); stop = null; removeEventListener('resize', end); }; stop = end; addEventListener('resize', end);
    const sync = () => { for (const [c, from] of later) tops(c).forEach((_, i) => { const n = i ? c.querySelectorAll('.page')[i - 1] : c; n.scrollTop = from.y[i] || 0; }); };
    pose(0); sync(); id = requestAnimationFrame(function go(ms) { if (!t0) { t0 = ms; sync(); } const t = (ms - t0) / T; if (t >= 1 || !document.contains(top)) return end(); pose(t); id = requestAnimationFrame(go); });
  }
  return { shot, run, on, get busy() { return !!stop; }, end: () => stop?.() };
})();
