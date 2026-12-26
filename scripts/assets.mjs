// 글꼴과 QR 코드 도구를 npm 꾸러미에서 app/ 안으로 복사하고, 웹앱용 폴더도 만듭니다.
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
const F = { gaegu: [400, 700], 'gamja-flower': [400], 'gowun-dodum': [400], 'hi-melody': [400], jua: [400], 'nanum-pen-script': [400], 'poor-story': [400] };
rmSync('app/fonts', { recursive: true, force: true }); mkdirSync('app/fonts', { recursive: true }); mkdirSync('app/vendor', { recursive: true });
let css = '';
for (const [n, w] of Object.entries(F)) {
  const d = `node_modules/@fontsource/${n}/`;
  for (const x of w) css += readFileSync(d + x + '.css', 'utf8').replace(/,\s*url\([^)]*\.woff\)\s*format\([^)]*\)/g, '').replace(/url\(\.\/files\//g, 'url(');
  for (const f of readdirSync(d + 'files')) if (f.endsWith('.woff2') && w.some(x => f.includes(`-${x}-`))) cpSync(d + 'files/' + f, 'app/fonts/' + f);
  cpSync(d + 'LICENSE', `app/fonts/LICENSE-${n}.txt`);
}
writeFileSync('app/fonts/fonts.css', css);
cpSync('node_modules/qrcode-generator/dist/qrcode.js', 'app/vendor/qrcode.js');
rmSync('server/public', { recursive: true, force: true }); cpSync('app', 'server/public', { recursive: true });
