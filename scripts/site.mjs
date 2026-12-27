// 웹사이트를 site-dist 폴더에 만듭니다.
import { build } from 'esbuild'; import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
const O = 'site-dist', base = process.env.SITE_BASE || '/';
rmSync(O, { recursive: true, force: true }); mkdirSync(O + '/fonts', { recursive: true });
writeFileSync(O + '/index.html', readFileSync('site/index.html', 'utf8').replaceAll('%BASE%', base)); cpSync('site/style.css', O + '/style.css'); cpSync('site/img', O + '/img', { recursive: true });
let css = ''; for (const n of ['jua', 'gowun-dodum']) { const d = `node_modules/@fontsource/${n}/`, t = readFileSync(d + '400.css', 'utf8').replace(/,\s*url\([^)]*\.woff\)\s*format\([^)]*\)/g, ''); css += t.replace(/url\(\.\/files\/([^)]+)\)/g, (_, f) => { cpSync(d + 'files/' + f, `${O}/fonts/${f}`); return `url(${f})`; }); cpSync(d + 'LICENSE', `${O}/fonts/LICENSE-${n}.txt`); }
writeFileSync(O + '/fonts/fonts.css', css);
const r = await build({ entryPoints: { site: 'site/src/main.js' }, outdir: O, bundle: true, splitting: true, format: 'esm', minify: true, target: 'es2022', legalComments: 'none', metafile: true });
cpSync('node_modules/three/LICENSE', O + '/LICENSE-three.txt'); for (const [f, x] of Object.entries(r.metafile.outputs)) console.log(f, Math.round(x.bytes / 1024) + 'KB');
