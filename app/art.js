// 복슬 다이어리: 모든 그림(양, 스티커, 아이콘)은 여기서 SVG로 그립니다. viewBox 100x100.
const INK = '#4b2430';
const c = (x, y, r, f, a = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${a}/>`;
const el = (x, y, rx, ry, f, a = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${a}/>`;
const p = (d, f = 'none', a = '') => `<path d="${d}" fill="${f}" ${a}/>`;
const b = (x, y, w, h, rx, f, a = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${a}/>`;
const NS = 'stroke="none"';
const shine = (x, y, r = 3) => c(x, y, r, '#fff', NS + ' opacity=".8"');
const kawaii = (x, y, w = 8) => c(x - w, y, 2.3, INK, NS) + c(x + w, y, 2.3, INK, NS) + p(`M${x - 3} ${y + 2}q3 4 6 0`, 'none', 'stroke-width="2"') + el(x - w - 4, y + 4, 3, 2, '#ff8fa3', NS) + el(x + w + 4, y + 4, 3, 2, '#ff8fa3', NS);

/* 복슬이: face 표정, fluff 0~5 털 길이, hat 모자 */
const FACES = {
  happy: c(43, 56, 2.6, INK, NS) + c(57, 56, 2.6, INK, NS) + p('M46 61q4 5 8 0'),
  best: p('M39 57q4-6 8 0M53 57q4-6 8 0') + p('M45 61h10q-1 8-5 8t-5-8z', '#e6324b'),
  calm: p('M39 55q4 4 8 0M53 55q4 4 8 0') + p('M47 62q3 3 6 0'),
  soso: c(43, 56, 2.6, INK, NS) + c(57, 56, 2.6, INK, NS) + p('M46 63h8'),
  tired: p('M39 56h8M53 56h8') + el(50, 64, 3, 3.5, '#a34255') + p('M64 44q5 7 0 9q-5-2 0-9z', '#8fd3ff', 'stroke-width="1.6"'),
  angry: p('M38 51l8 4M62 51l-8 4') + c(43, 58, 2.4, INK, NS) + c(57, 58, 2.4, INK, NS) + p('M46 66q4-5 8 0'),
  cry: p('M39 57q4-5 8 0M53 57q4-5 8 0') + p('M46 66q4-4 8 0') + p('M40 60v11M60 60v11', 'none', 'stroke="#59b8f5" stroke-width="4"'),
  love: ['43', '57'].map(x => p(`M${x} 60c-10-7-3-12 0-7 3-5 10 0 0 7z`, '#e6324b', 'stroke-width="1.2"')).join('') + p('M46 64q4 5 8 0'),
};
const HATS = {
  berry: p('M31 36q19-34 38 0q-19 7-38 0z', '#e6324b') + p('M43 17l7-6 7 6-2 5-5-3-5 3z', '#53b867') + [[42, 28], [52, 26], [60, 33], [48, 35]].map(q => el(q[0], q[1], 1.3, 2, '#ffe58a', NS)).join(''),
  crown: p('M32 36l-3-19 12 9 9-15 9 15 12-9-3 19z', '#ffcf3f') + c(50, 29, 3, '#e6324b') + c(29, 16, 2.6, '#fff') + c(71, 16, 2.6, '#fff') + c(50, 10, 2.6, '#fff'),
  beanie: p('M30 36q0-24 20-24t20 24z', '#2aa7c9') + b(27, 31, 46, 9, 4.5, '#fff2c9') + c(50, 11, 6, '#fff2c9'),
  bow: p('M50 27l-19-11v22zM50 27l19-11v22z', '#ff5d7d') + c(50, 27, 6, '#e6324b'),
  grad: p('M32 30v8q18 9 36 0v-8z', '#33456b') + p('M50 12l30 13-30 12-30-12z', '#41598c') + p('M75 26v13', 'none') + c(75, 41, 3, '#ffcf3f'),
  wizard: p('M34 34Q44 24 52 2q4 20 14 32z', '#4257a8') + el(50, 35, 25, 5.5, '#4257a8') + p('M50 17l2 4 4 .5-3 3 .8 4.300-3.800-2-3.800 2 .8-4.300-3-3 4-.5z', '#ffe27a', NS),
  phones: p('M26 52Q24 16 50 16t24 36', 'none', 'stroke="#4b2430" stroke-width="8"') + p('M26 52Q24 16 50 16t24 36', 'none', 'stroke="#ffcf3f" stroke-width="4"') + b(19, 45, 12, 19, 6, '#ffcf3f') + b(69, 45, 12, 19, 6, '#ffcf3f'),
  santa: p('M31 35Q36 10 62 12q14 4 14 18-10-8-12 4z', '#e6324b') + b(27, 31, 43, 9, 4.5, '#fff') + c(76, 31, 5.5, '#fff'),
  flower: [[31, 34, '#ff8fa3'], [40, 27, '#ffcf3f'], [50, 24, '#fff'], [60, 27, '#b79be8'], [69, 34, '#ff8fa3']].map(q => [0, 72, 144, 216, 288].map(a => c(q[0], q[1] - 4, 3.6, q[2], `stroke-width="1.6" transform="rotate(${a} ${q[0]} ${q[1]})"`)).join('') + c(q[0], q[1], 2.6, '#ff8a3d', NS)).join(''),
  straw: el(50, 33, 34, 7, '#f3cf7a') + p('M33 32q0-21 17-21t17 21q-17 6-34 0z', '#f3cf7a') + p('M33 32q17 6 34 0v-7q-17 6-34 0z', '#e6324b'),
  frog: p('M29 38q0-22 21-22t21 22q-21 7-42 0z', '#7ccf95') + c(37, 18, 7, '#7ccf95') + c(63, 18, 7, '#7ccf95') + c(37, 18, 3, INK, NS) + c(63, 18, 3, INK, NS) + p('M44 27q6 5 12 0'),
  sleep: p('M31 35Q32 9 58 12q20 4 24 26-12-12-13-3z', '#8f7bd8') + b(27, 31, 45, 9, 4.5, '#e4dcff') + c(82, 40, 5, '#ffe27a') + c(45, 23, 2, '#fff', NS) + c(57, 20, 2, '#fff', NS),
  chef: p('M35 34v-9q-11-3-7-12 5-7 12-2 4-8 14-7 8 1 9 7 9-3 11 5 0 8-9 9v9z', '#fff') + b(33, 29, 34, 9, 3, '#fff'),
  bunny: el(39, 16, 6, 16, '#fff', 'transform="rotate(-10 39 16)"') + el(61, 16, 6, 16, '#fff', 'transform="rotate(10 61 16)"') + el(39, 17, 2.6, 10, '#ff9fb0', NS + ' transform="rotate(-10 39 17)"') + el(61, 17, 2.6, 10, '#ff9fb0', NS + ' transform="rotate(10 61 17)"') + p('M29 36q21-13 42 0', 'none', 'stroke-width="5"'),
  party: p('M35 36L50 4l15 32q-15 6-30 0z', '#59b8f5') + p('M41 23l14-8M37 32l24-12', 'none', 'stroke="#ffe27a" stroke-width="4"') + p('M35 36L50 4l15 32q-15 6-30 0z') + c(50, 5, 5, '#ff5d7d'),
  star: p('M27 37q23-13 46 0', 'none', 'stroke="#4b2430" stroke-width="7"') + p('M27 37q23-13 46 0', 'none', 'stroke="#ffcf3f" stroke-width="3"') + [[31, 29, 7], [50, 19, 11], [69, 29, 7]].map(q => p(Array.from({ length: 10 }, (_, i) => { const t = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? q[2] * .5 : q[2]; return (i ? 'L' : 'M') + (q[0] + Math.cos(t) * r).toFixed(1) + ' ' + (q[1] + Math.sin(t) * r).toFixed(1); }).join('') + 'z', '#ffe27a', 'stroke-width="2.2"')).join(''),
};
function sheep(face = 'happy', hat = '', fluff = 1, extra = '', wool = '#ff9fb0', wl = '#ffc3cd') {
  const R = 22 + fluff * 1.3, r = 12 + fluff * 1.1, pts = [];
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 - Math.PI / 2; pts.push([50 + Math.cos(a) * (R + 4), 54 + Math.sin(a) * R]); }
  return b(38, 78, 8, 17, 4, '#7a3a48') + b(54, 78, 8, 17, 4, '#7a3a48') +
    pts.map(q => c(q[0].toFixed(1), q[1].toFixed(1), r.toFixed(1), wool)).join('') +
    pts.map(q => c(q[0].toFixed(1), q[1].toFixed(1), (r - 1.2).toFixed(1), wool, NS)).join('') + c(50, 54, R, wool, NS) +
    c(30, 40, 6, wl, NS) + c(69, 78, 4, wl, NS) +
    p('M33 47q-17-3-18 7 9 9 19 1z', '#fff0df') + p('M67 47q17-3 18 7-9 9-19 1z', '#fff0df') +
    el(50, 57, 19, 17, '#fff5e8') + [[38, 42], [50, 38], [62, 42]].map(q => c(q[0], q[1], 8.5, wl)).join('') + c(50, 42, 8, wl, NS) + c(43, 42, 6, wl, NS) + c(57, 42, 6, wl, NS) +
    el(37, 63, 4, 2.6, '#ff8fa3', NS) + el(63, 63, 4, 2.6, '#ff8fa3', NS) + (FACES[face] || FACES.happy) + (hat && HATS[hat] ? HATS[hat] : '') + extra;
}
const book = p('M24 76q13-8 26 0 13-8 26 0v18q-13-7-26 0-13-7-26 0z', '#2aa7c9') + p('M29 75q10-5 21 2 11-7 21-2v14q-11-5-21 1-10-6-21-1z', '#fff') + p('M50 77v13');
const petal = (n, x, y, d, rx, ry, f) => Array.from({ length: n }, (_, i) => el(x, y - d, rx, ry, f, `transform="rotate(${i * 360 / n} ${x} ${y})"`)).join('');
const star = (x, y, R, r, f, n = 5, a = '') => p(Array.from({ length: n * 2 }, (_, i) => { const t = i * Math.PI / n - Math.PI / 2, q = i % 2 ? r : R; return (i ? 'L' : 'M') + (x + Math.cos(t) * q).toFixed(1) + ' ' + (y + Math.sin(t) * q).toFixed(1); }).join('') + 'z', f, a);
const heart = (f, a = '') => p('M50 84C8 58 12 22 34 22q11 0 16 11 5-11 16-11c22 0 26 36-16 62z', f, a);

const PACKS = [
  { id: 'sheep', name: '복슬이', s: {
    sh1: sheep('best'), sh2: sheep('love'), sh3: sheep('calm', '', 1, p('M74 26h9l-9 10h9M84 12h7l-7 8h7', 'none', 'stroke="#4257a8" stroke-width="3"')), sh4: sheep('cry'), sh5: sheep('angry', '', 1, p('M76 20l8-8M82 28l11-3M72 13l2-10', 'none', 'stroke="#e6324b" stroke-width="4"')), sh6: sheep('happy', '', 1, book), sh7: sheep('tired'),
    sh8: sheep('happy', '', 1, p('M72 84C58 75 60 63 67 63q4 0 5 4 1-4 5-4c7 0 9 12-5 21z', '#e6324b')) } },
  { id: 'food', name: '간식', s: {
    cake: p('M14 50L70 26q16 6 16 24v32H14z', '#fff3d6') + p('M14 50h72v10q-4 6-9 0-4 7-9 0-5 7-10 0-4 6-9 0-4 7-9 0-5 7-10 0-4 6-8 0-4 5-8-1z', '#fff') + b(14, 68, 72, 6, 0, '#ff8fa3', NS) + p('M14 50v32h72V50') + p('M46 32q2-20 16-18 14 0 10 17-12 11-26 1z', '#e6324b') + p('M54 13l6-7 7 8', '#53b867') + el(56, 24, 1.3, 2, '#ffe58a', NS) + el(64, 26, 1.3, 2, '#ffe58a', NS),
    pudding: el(50, 83, 40, 8, '#cdeaf5') + p('M26 38h48l9 38q-33 13-66 0z', '#ffd968') + p('M26 38q-1-10 24-10t24 10l3 13q-7 8-12 1-6 9-13 0-6 8-13 0-7 7-16-1z', '#a8552b') + c(50, 22, 7, '#e6324b') + p('M52 15q3-8 10-9') + kawaii(50, 65),
    tanghulu: p('M50 97V8', 'none', 'stroke-width="6"') + p('M50 97V8', 'none', 'stroke="#e8b878" stroke-width="3"') + [24, 48, 72].map((y, i) => c(50, y, 15, ['#e6324b', '#ff8a3d', '#7bc950'][i]) + p(`M41 ${y - 3}q2-8 9-8`, 'none', 'stroke="#fff" stroke-width="3.500"')).join(''),
    boba: p('M56 26L66 4', 'none', 'stroke-width="8"') + p('M56 26L66 4', 'none', 'stroke="#ff5d7d" stroke-width="4"') + p('M24 28h52l-7 62q-19 7-38 0z', '#f0c9a0') + p('M28 66h45l-4 24q-19 7-38 0z', '#dba476', NS) + b(20, 22, 60, 9, 4, '#fff') + [[38, 84], [48, 87], [58, 86], [43, 76], [54, 77], [64, 80]].map(q => c(q[0], q[1], 4, INK, NS)).join('') + kawaii(50, 50),
    bung: p('M12 54q18-32 48-20 6 4 12 10l17-14q4 24 0 46L72 64q-6 8-14 11Q28 84 12 54z', '#e9a24a') + p('M42 38q12 16 0 34M53 44q7 10 0 21M65 48q4 6 0 13M79 46v16') + c(28, 50, 3, INK, NS) + p('M14 58q6 3 11-1') + el(32, 58, 4, 2.500, '#ff8fa3', NS),
    donut: c(50, 50, 38, '#e9b872') + p('M50 14c20 0 34 14 34 33q-3 10-10 6-6 14-14 6-7 12-17 3-9 9-14-4-11 5-13-9c0-20 14-35 34-35z', '#ff8fa3') + c(50, 46, 11, '#fff') + [[30, 36, 20, '#fff'], [50, 23, 80, '#ffcf3f'], [69, 35, 120, '#2aa7c9'], [32, 54, 60, '#ffcf3f'], [70, 51, 30, '#fff'], [40, 27, 140, '#e6324b']].map(q => b(q[0] - 4, q[1] - 1.7, 8, 3.400, 1.700, q[3], NS + ` transform="rotate(${q[2]} ${q[0]} ${q[1]})"`)).join(''),
    icecream: p('M32 52l18 44 18-44z', '#e9b872') + p('M39 68l18-12M44 82l18-20M61 68L43 56') + c(50, 36, 25, '#bdebd6') + p('M25 40q-3 14 6 14 5 0 7-5 4 9 12 9t12-9q3 5 8 5 8 0 5-14', '#bdebd6') + [[40, 30], [55, 24], [62, 38], [47, 42]].map(q => el(q[0], q[1], 3, 2, '#7a4632', NS)).join('') + c(50, 12, 6, '#e6324b'),
    ramen: p('M10 48h80q-2 40-26 42H36Q12 88 10 48z', '#e6324b') + el(50, 48, 40, 11, '#ffdf9a') + p('M22 48q7-7 14 0t14 0 14 0 14 0M28 53q6-5 12 0t12 0 12 0', 'none', 'stroke="#d98a2b" stroke-width="2.500"') + el(38, 43, 9, 7, '#fff') + c(38, 43, 4, '#ffb52e', NS) + p('M62 44L88 8M70 46L96 14', 'none', 'stroke-width="4"') + p('M38 72q12 8 24 0', 'none', 'stroke="#fff" stroke-width="4"'),
    cherry: p('M34 62Q38 30 62 12 70 34 68 60') + p('M62 12q18-6 26 8-16 9-26-8z', '#53b867') + c(31, 72, 17, '#e6324b') + c(69, 70, 17, '#e6324b') + shine(25, 66, 4) + shine(63, 64, 4),
  } },
  { id: 'y2k', name: '반짝', s: {
    heart: heart('#ff4d6d') + p('M25 42q1-10 10-11', 'none', 'stroke="#fff" stroke-width="5"'),
    star: star(50, 53, 43, 22, '#ffd23f', 5, 'stroke-width="6" stroke="#4b2430"') + star(50, 53, 43, 22, '#ffd23f', 5, 'stroke="#ffd23f" stroke-width="2"') + kawaii(50, 53),
    spark: p('M44 8q5 36 38 42-33 6-38 42-5-36-38-42Q39 44 44 8z', '#9be3f5') + p('M80 6q2 13 14 16-12 3-14 16-2-13-14-16 12-3 14-16z', '#fff'),
    ribbon: p('M46 56L28 94l13-5 8 9 5-40zM54 56l18 38-13-5-8 9-5-40z', '#ff6f8b') + p('M50 44Q26 12 9 24q-8 18 4 38 18 6 37-18zM50 44Q74 12 91 24q8 18-4 38-18 6-37-18z', '#ff8fa3') + p('M42 44q-14-8-22-8M58 44q14-8 22-8') + b(41, 35, 18, 20, 7, '#e6324b'),
    butterfly: p('M48 50Q24 6 9 22q-5 22 12 32-13 12 0 26 16 8 27-22zM52 50Q76 6 91 22q5 22-12 32 13 12 0 26-16 8-27-22z', '#5cc4ee') + p('M42 45Q26 24 18 29q0 14 24 19M58 45q16-21 24-16 0 14-24 19', '#d5f3ff', NS) + b(47, 36, 6, 38, 3, INK, NS) + p('M49 37Q44 22 36 20M51 37q5-15 13-17'),
    cd: c(50, 50, 41, '#d7eef7') + p('M50 50L20 23a40 40 0 0 1 24-13z', '#ffc3cd', NS) + p('M50 50l30 27a40 40 0 0 1-24 13z', '#fff1a8', NS) + p('M50 50L10 56a40 40 0 0 0 12 22z', '#bdebd6', NS) + c(50, 50, 41, 'none') + c(50, 50, 14, '#fff') + c(50, 50, 5, '#ff8fa3'),
    daisy: petal(8, 50, 50, 27, 12, 17, '#fff') + c(50, 50, 19, '#ffd23f') + kawaii(50, 48, 6),
    camera: b(9, 28, 82, 56, 11, '#ff8fa3') + b(30, 17, 28, 13, 5, '#ff8fa3') + b(9, 46, 82, 18, 0, '#fff', NS) + b(9, 28, 82, 56, 11, 'none') + c(50, 56, 21, '#fff') + c(50, 56, 14, '#33456b') + shine(45, 51, 4) + b(72, 35, 11, 6, 3, '#ffd23f'),
    lightstick: p('M44 58h12l4 36q-10 4-20 0z', '#fff') + c(50, 35, 28, '#d5f3ff') + p('M50 52C30 40 34 24 43 24q5 0 7 6 2-6 7-6c9 0 13 16-7 28z', '#ff4d6d') + b(39, 58, 22, 7, 3, '#ffd23f') + c(50, 77, 3, '#ff4d6d', NS) + p('M31 26q4-8 10-11', 'none', 'stroke="#fff" stroke-width="4"'),
    cassette: b(8, 22, 84, 58, 8, '#ffcf3f') + b(17, 31, 66, 30, 5, '#fff') + b(28, 40, 44, 15, 7.500, '#33456b') + c(36, 47.500, 4.500, '#fff') + c(64, 47.500, 4.500, '#fff') + p('M27 80l5-13h36l5 13', '#ff8fa3'),
  } },
  { id: 'school', name: '학교', s: {
    pencil: `<g transform="rotate(40 50 50)">` + b(39, 6, 22, 14, 6, '#ff8fa3') + b(39, 18, 22, 7, 0, '#cfd8dc') + b(39, 25, 22, 48, 0, '#ffcf3f') + p('M46 25v48M54 25v48', 'none', 'stroke-width="1.500"') + p('M39 73h22L50 97z', '#fbe3c4') + p('M46 88h8l-4 9z', INK, NS) + '</g>',
    test: `<g transform="rotate(-7 50 50)">` + b(18, 8, 64, 84, 4, '#fff') + p('M28 54h44M28 65h44M28 76h28', 'none', 'stroke="#b9c6cc"') + p('M30 23l6-4v23M50 19q-8 0-8 11t8 11 8-11-8-11zM69 19q-8 0-8 11t8 11 8-11-8-11z', 'none', 'stroke="#e6324b" stroke-width="4"') + p('M30 47q20-5 44-1', 'none', 'stroke="#e6324b" stroke-width="3"') + '</g>',
    books: b(16, 66, 68, 18, 4, '#e6324b') + b(22, 48, 60, 18, 4, '#ffcf3f') + b(14, 30, 64, 18, 4, '#2aa7c9') + b(24, 71, 20, 7, 2, '#fff', NS) + b(30, 53, 20, 7, 2, '#fff', NS) + b(22, 35, 20, 7, 2, '#fff', NS) + c(60, 18, 11, '#e6324b') + p('M60 8q1-5 6-6') + shine(56, 15),
    headset: p('M20 60V48a30 30 0 0 1 60 0v12', 'none', 'stroke-width="10"') + p('M20 60V48a30 30 0 0 1 60 0v12', 'none', 'stroke="#bdebd6" stroke-width="5"') + b(9, 52, 21, 34, 10, '#53b8a0') + b(70, 52, 21, 34, 10, '#53b8a0') + p('M42 66q4-8 8 0t8 0', 'none', 'stroke="#ff5d7d" stroke-width="4"'),
    trophy: p('M26 22H10q0 26 22 28M74 22h16q0 26-22 28') + p('M24 12h52q0 46-26 48-26-2-26-48z', '#ffcf3f') + b(45, 58, 10, 15, 0, '#ffcf3f') + b(29, 72, 42, 17, 4, '#a8552b') + star(50, 33, 13, 6, '#fff'),
    eraser: `<g transform="rotate(-20 50 50)">` + b(10, 32, 80, 38, 7, '#fff') + b(38, 32, 52, 38, 4, '#2aa7c9') + b(38, 45, 52, 11, 0, '#fff', NS) + b(38, 32, 52, 38, 4, 'none') + '</g>' + p('M18 88q4-4 8 0M34 92q3-3 6 0'),
    bag: p('M36 20q0-13 14-13t14 13', 'none', 'stroke-width="5"') + p('M17 88V44q0-27 33-27t33 27v44q0 5-6 5H23q-6 0-6-5z', '#ff8a3d') + b(27, 56, 46, 28, 7, '#ffb35c') + p('M27 66h46') + b(45, 62, 10, 9, 3, '#fff') + p('M34 36h32', 'none', 'stroke="#fff" stroke-width="4"'),
    alarm: p('M26 84l-8 9M74 84l8 9', 'none', 'stroke-width="5"') + c(26, 22, 12, '#ff8fa3') + c(74, 22, 12, '#ff8fa3') + c(50, 54, 37, '#e6324b') + c(50, 54, 28, '#fff') + p('M50 36v18l12 8', 'none', 'stroke-width="4"'),
    milk: p('M28 36l8-16h28l8 16v56H28z', '#fff') + b(34, 9, 32, 12, 3, '#5cc4ee') + p('M28 36h44') + p('M28 74q11-9 22 0t22 0v18H28z', '#5cc4ee', NS) + p('M28 36v56h44V36') + kawaii(50, 54),
  } },
  { id: 'sky', name: '날씨·꽃', s: {
    sun: star(50, 50, 45, 33, '#ffb52e', 12) + c(50, 50, 27, '#ffd968') + kawaii(50, 48),
    cloud: p('M26 78Q6 76 9 59q3-13 17-12 2-22 24-22 19 0 24 18 18-1 18 17 0 17-19 18z', '#eaf7ff') + kawaii(49, 57),
    rainbow: [[42, '#e6324b'], [34, '#ffcf3f'], [26, '#53b867'], [18, '#5cc4ee']].map(q => p(`M${50 - q[0]} 70a${q[0]} ${q[0]} 0 0 1 ${q[0] * 2} 0z`, q[1])).join('') + c(50, 70, 10, '#fff') + p('M8 82q-8-14 7-17 6-9 14 0 13 4 6 17zM65 82q-8-14 7-17 6-9 14 0 13 4 6 17z', '#fff'),
    moon: p('M62 10A41 41 0 1 0 90 66 34 34 0 0 1 62 10z', '#ffe27a') + star(77, 30, 11, 5, '#fff') + p('M29 56q4 4 8 0M46 61q4 4 8 0M38 69q3 3 6 1', 'none', 'stroke-width="2.400"'),
    clover: p('M51 58q7 20 18 34', 'none', 'stroke="#2f8d4c" stroke-width="5"') + [0, 90, 180, 270].map(a => p('M50 47C24 36 32 8 50 20 68 8 76 36 50 47z', '#66c97a', `transform="rotate(${a + 45} 50 48)"`)).join(''),
    tulip: p('M50 50v46', 'none', 'stroke="#2f8d4c" stroke-width="5"') + p('M50 92Q22 88 22 62q24 4 28 30zM50 92q28-4 28-30-24 4-28 30z', '#66c97a') + p('M27 12q12 4 14 12 3-13 9-18 6 5 9 18 2-8 14-12 6 44-23 46-29-2-23-46z', '#ff6f8b'),
    blossom: petal(5, 50, 50, 25, 16, 21, '#ffd3dc') + petal(5, 50, 50, 15, 3, 9, '#ff8fa3') + c(50, 50, 7, '#ffcf3f'),
    snowman: c(50, 68, 27, '#fff') + c(50, 33, 20, '#fff') + p('M31 45q19 10 38 0l1 8q-20 10-40 0z', '#e6324b') + p('M62 50l5 20-9 2-4-18z', '#e6324b') + kawaii(50, 31, 7) + c(50, 74, 2.500, INK, NS) + c(50, 84, 2.500, INK, NS) + p('M24 64L8 52M76 64l16-12'),
    umbrella: p('M50 46v36q0 11 10 11t10-9', 'none', 'stroke-width="5"') + p('M8 52Q12 12 50 12t42 40q-10-9-21 0-10-9-21 0-11-9-21 0-11-9-21 0z', '#5cc4ee') + p('M29 52Q32 24 50 12q18 12 21 40-10-9-21 0-11-9-21 0z', '#fff'),
    drop: p('M50 8q30 38 30 54a30 30 0 0 1-60 0q0-16 30-54z', '#8fd3ff') + kawaii(50, 62) + shine(38, 44, 4),
  } },
];
const REWARDS = [['berry', '딸기 모자'], ['bow', '왕리본'], ['phones', '헤드폰'], ['beanie', '털비니'], ['grad', '학사모'], ['crown', '왕관'], ['wizard', '마법사 모자'], ['santa', '산타 모자'],
  ['apple', '사과나무', 1], ['flower', '꽃 화관'], ['picnic', '소풍 바구니', 1], ['straw', '밀짚모자'], ['pond', '오리 연못', 1], ['frog', '개구리 모자'], ['lights', '꼬마전구', 1], ['sleep', '잠옷 모자'],
  ['house', '빨간 지붕 집', 1], ['chef', '요리사 모자'], ['balloon', '열기구', 1], ['bunny', '토끼 귀'], ['rainbow', '무지개', 1], ['party', '고깔모자'], ['star', '별 왕관'], ['friend', '아기 양 친구', 1]];   // 순서를 바꾸면 이미 받은 선물이 바뀜. 새 선물은 맨 뒤에
/* 놀이터에 놓이는 선물 */
const ROOM = {
  apple: b(43, 56, 14, 38, 3, '#a8734c') + p('M50 8q18-4 23 11 17 5 12 22-2 19-21 18-14 8-28 0-19 1-21-18-5-17 12-22 5-15 23-11z', '#6cc882') + [[34, 30], [58, 24], [68, 43], [44, 47]].map(q => c(q[0], q[1], 5, '#e6324b')).join(''),
  picnic: p('M10 74l80-3 8 21H4z', '#fff') + p('M26 73l-5 19M46 73v19M66 72l4 20M7 82h87', 'none', 'stroke="#ff8fa3" stroke-width="4"') + p('M10 74l80-3 8 21H4z') + p('M34 50Q36 24 52 24t18 26') + p('M28 48h48l-5 29H33z', '#e0a35f') + p('M30 58h44M32 67h40', 'none', 'stroke-width="1.6"') + b(26, 44, 52, 9, 4, '#e6324b'),
  pond: el(50, 74, 47, 19, '#8fd3ff') + p('M16 76q8-4 16 0M64 84q8-4 16 0', 'none', 'stroke="#fff" stroke-width="3"') + p('M32 62q-5-13 6-11 3 6 12 6h20q0 17-18 17-17 0-20-12z', '#ffe27a') + c(38, 46, 10, '#ffe27a') + c(35, 44, 1.8, INK, NS) + p('M29 47l-10 2 10 4z', '#ff8a3d'),
  lights: p('M0 8Q50 40 100 8') + [[12, 15, '#ff5d7d'], [31, 22, '#ffcf3f'], [50, 24, '#59b8f5'], [69, 22, '#7ccf95'], [88, 15, '#b79be8']].map(q => el(q[0], q[1] + 7, 4.5, 6, q[2], 'stroke-width="1.8"')).join(''),
  house: b(20, 46, 60, 46, 3, '#fff2dc') + p('M10 50L50 14l40 36z', '#e6324b') + p('M41 92V70q0-9 9-9t9 9v22z', '#a8734c') + c(50, 39, 6, '#a5e0f7') + b(26, 62, 10, 11, 2, '#a5e0f7') + b(64, 62, 10, 11, 2, '#a5e0f7'),
  balloon: p('M38 66l5 14M62 66l-5 14') + c(50, 38, 32, '#ff9fb0') + p('M50 6q-17 32 0 64 17-32 0-64z', '#fff2dc') + p('M50 6q-46 32 0 64M50 6q46 32 0 64', 'none', 'stroke-width="1.8"') + b(40, 78, 20, 15, 4, '#a8734c'),
  rainbow: [[44, '#ff8a96'], [36, '#ffcf3f'], [28, '#7ccf95'], [20, '#8cc9ea']].map(q => p(`M${50 - q[0]} 74a${q[0]} ${q[0]} 0 0 1 ${q[0] * 2} 0`, 'none', `stroke="${q[1]}" stroke-width="8.500"`)).join('') + [[12, 74], [88, 74]].map(q => el(q[0], q[1], 13, 8, '#fff')).join(''),
  friend: sheep('love', '', 0, '', '#fff', '#fff6e6'),
};
const ART = {};
PACKS.forEach(k => Object.assign(ART, k.s));
REWARDS.forEach(([h,, room]) => { if (room) { ART['r_' + h + '1'] = ROOM[h]; return; } ART['r_' + h + '1'] = sheep('best', h, 2); ART['r_' + h + '2'] = sheep('love', h, 2); ART['r_' + h + '3'] = sheep('calm', h, 2); });
const MOODS = [['best', '최고', '#ffc93c', '#ffe08a'], ['happy', '좋아', '#ff8fa3', '#ffc3cd'], ['calm', '평온', '#7ccf95', '#b4e8c1'], ['soso', '그냥', '#8cc9ea', '#c4e6f8'], ['tired', '지침', '#a9a3b5', '#d0ccd8'], ['cry', '슬픔', '#5b86d6', '#a3bdf0'], ['angry', '화남', '#e6324b', '#ff8a96']];
MOODS.forEach(m => ART['m_' + m[0]] = sheep(m[0], '', 0, '', m[2], m[3]));
const WEATHER = [['sun', '맑음'], ['cloud', '흐림'], ['umbrella', '비'], ['snowman', '눈'], ['rainbow', '갬']];

const G = `stroke="${INK}" stroke-width="2.800" stroke-linejoin="round" stroke-linecap="round" fill="none"`;
const cache = {};
/* 흰 테두리(칼선)를 두른 스티커 이미지 */
function stickerSrc(id) {
  if (cache[id]) return cache[id];
  if (!ART[id]) return '';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="-10 -10 120 120"><filter id="k" x="-12%" y="-12%" width="124%" height="124%"><feMorphology in="SourceAlpha" operator="dilate" radius="2.500"/><feGaussianBlur stdDeviation="1.600"/><feComponentTransfer result="e"><feFuncA type="linear" slope="16" intercept="-2"/></feComponentTransfer><feGaussianBlur in="e" stdDeviation="1"/><feOffset dy="1.300" result="s"/><feFlood flood-color="#4b2430" flood-opacity=".32"/><feComposite in2="s" operator="in" result="sh"/><feFlood flood-color="#fff"/><feComposite in2="e" operator="in" result="w"/><feMerge><feMergeNode in="sh"/><feMergeNode in="w"/><feMergeNode in="SourceGraphic"/></feMerge></filter><g filter="url(#k)"><g ${G}>${ART[id]}</g></g></svg>`;
  return cache[id] = 'data:image/svg+xml,' + encodeURIComponent(svg);
}
const art = (inner, cls = '') => `<svg class="${cls}" viewBox="0 0 100 100" aria-hidden="true"><g ${G}>${inner}</g></svg>`;
const icon = (id, cls = 'ic') => art(ART[id] || '', cls);

/* 선 아이콘 24x24 */
const LINE = {
  search: 'M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13zM15.500 15.500L21 21', undo: 'M8 5L3.500 9.500 8 14M4 9.500h10a5.500 5.500 0 0 1 0 11H9', lock: 'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3', gear: 'M10.4 2.5L13.6 2.5L14.0 5.2L15.4 5.8L17.6 4.2L19.8 6.4L18.2 8.6L18.8 10.0L21.5 10.4L21.5 13.6L18.8 14.0L18.2 15.4L19.8 17.6L17.6 19.8L15.4 18.2L14.0 18.8L13.6 21.5L10.4 21.5L10.0 18.8L8.6 18.2L6.4 19.8L4.2 17.6L5.8 15.4L5.2 14.0L2.5 13.6L2.5 10.4L5.2 10.0L5.8 8.6L4.2 6.4L6.4 4.2L8.6 5.8L10.0 5.2zM12 8.8a3.200 3.200 0 1 0 0 6.400 3.200 3.200 0 0 0 0-6.400z',
  left: 'M14.500 5L8 12l6.500 7', right: 'M9.500 5l6.500 7-6.500 7', x: 'M6 6l12 12M18 6L6 18', trash: 'M5 7h14M9 7V4.500h6V7M7 7l1 13h8l1-13M10.500 11v5M13.500 11v5', copy: 'M9 9h11v11H9zM15 9V4H4v11h5', up: 'M12 19V6M6 11.500L12 5l6 6.500', down: 'M12 5v13M6 12.500l6 6.500 6-6.500', flip: 'M12 3v18M9 7l-6 10h6zM15 7l6 10h-6z', pen: 'M4 20l1-4.500L16 4.500l3.500 3.500L8.500 19zM13.500 7l3.500 3.500', plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', grip: 'M7 9h10M7 14h10', win: 'M4 5h16v14H4zM4 9.500h16', check: 'M5 12.500l4.500 4.500L19 7', turn: 'M20 12a8 8 0 1 1-2.500-5.800M20 3v4.500h-4.500', play: 'M8 5v14l11-7z', stop: 'M7 7h10v10H7z', brush: 'M20 4L10 14M10 14c-3-1-5 1-5 3s-1 3-2 3c5 2 9 0 9-3 0-1-1-2.500-2-3zM15 9l2 2',
};
const line = (n, s = 22) => `<svg class="ln" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${LINE[n]}"/></svg>`;

/* 메뉴 아이콘 */
const NAV = {
  day: b(16, 10, 68, 80, 9, '#fff') + b(16, 10, 18, 80, 9, '#e6324b') + p('M44 34h28M44 48h28M44 62h18', 'none', 'stroke="#ff8fa3" stroke-width="5"') + p('M10 28h12M10 50h12M10 72h12', 'none', 'stroke-width="5"'),
  month: b(10, 18, 80, 72, 10, '#fff') + p('M10 40V28q0-10 10-10h60q10 0 10 10v12z', '#ffcf3f') + p('M30 9v17M70 9v17', 'none', 'stroke-width="6"') + p('M50 80C32 68 36 52 44 52q4 0 6 5 2-5 6-5c8 0 12 16-6 28z', '#e6324b'),
  week: b(8, 14, 84, 20, 8, '#ff8fa3') + b(8, 40, 84, 20, 8, '#ffcf3f') + b(8, 66, 84, 20, 8, '#8fd3ff') + [24, 50, 76].map(y => c(22, y, 4, '#fff')).join(''),
  year: b(8, 8, 84, 84, 10, '#fff') + ['#ffc93c', '#ff8fa3', '#7ccf95', '#8cc9ea', '#ff8fa3', '#ffc93c', '#e6324b', '#7ccf95', '#ffc93c'].map((f, i) => b(18 + i % 3 * 23, 18 + (i / 3 | 0) * 23, 18, 18, 4, f)).join(''),
  book: star(50, 40, 34, 17, '#ffcf3f') + b(14, 66, 72, 24, 9, '#7ccf95') + p('M38 78l8 7 16-14', 'none', 'stroke="#fff" stroke-width="6"'),
  sheep: sheep('happy', '', 1),
};
