// 복슬 다이어리 웹사이트: 버튼과 버전 표시, 그리고 3D 장면 불러오기
const SERVER = 'https://boksl.cybereunny.workers.dev', $$ = (q, r = document) => [...r.querySelectorAll(q)];
const phone = /Android|iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
let sayT; const say = t => { const n = document.querySelector('#say'); n.textContent = t; n.classList.add('on'); clearTimeout(sayT); sayT = setTimeout(() => n.classList.remove('on'), 4500); };
for (const a of $$('[data-get]')) a.href = SERVER + '/download';
for (const a of $$('[data-web]')) { a.href = SERVER + '/'; if (!phone) { a.target = '_blank'; a.rel = 'noopener'; } }
/* 휴대폰에선 설치 파일이 소용없으니 바로 여는 버튼을 앞에 */
if (phone) {
  for (const g of $$('.go')) { const w = g.querySelector('[data-web]'), d = g.querySelector('[data-get]'); if (w && d) { g.prepend(w); w.classList.remove('alt'); d.classList.add('alt'); } }
  const h = document.querySelector('header [data-get]'); h.href = SERVER + '/'; h.textContent = '열기';
} else for (const a of $$('[data-get]')) a.addEventListener('click', () => say('다운로드를 시작했어요. 받은 파일을 두 번 눌러 주세요'));
/* 새 버전을 올리면 서버가 번호를 알려 주므로, 이 페이지는 고칠 것이 없음 */
fetch(SERVER + '/v1/latest').then(r => r.ok ? r.json() : Promise.reject()).then(v => {
  if (!/^\d+\.\d+\.\d+$/.test(v.version)) return;
  const d = new Date(v.at), day = isNaN(d) ? '' : ` ${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일에 나왔어요.`;
  for (const n of $$('[data-ver]')) n.textContent = `버전 ${v.version}, ${Math.round(v.size / 1048576)}MB. Windows 10, 11.${day}`;
}).catch(() => {});
const root = document.documentElement;
import('./world.js').then(m => m.start()).then(() => root.classList.add('is3d')).catch(e => { console.warn(e); root.classList.add('no3d'); });
