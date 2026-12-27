import test from 'node:test'; import assert from 'node:assert/strict';
import { download, latest, parse } from '../server/src/release.js';
const yml = v => `version: ${v}\nfiles:\n  - url: Boksl-Setup-${v}.exe\n    sha512: abc==\n    size: 128179389\npath: Boksl-Setup-${v}.exe\nsha512: abc==\nreleaseDate: '2026-12-27T10:47:01.000Z'\n`;
const net = (v, seen = []) => async (u, o) => { seen.push([u, o]); return u.endsWith('latest.yml') ? new Response(yml(v)) : new Response('MZ', { status: o.headers.range ? 206 : 200, headers: { 'content-length': '2', server: 'x' } }); };
test('다운로드: 새 버전을 올리면 번호와 파일이 저절로 바뀜', async () => {
  for (const v of ['1.5.1', '1.6.0', '2.10.3']) {
    assert.deepEqual(await latest(net(v)), { version: v, size: 128179389, at: '2026-12-27T10:47:01.000Z' });
    const r = await download(new Request('https://x/download'), net(v)); assert.equal(r.status, 200); assert.equal(await r.text(), 'MZ'); assert.equal(r.headers.get('content-disposition'), `attachment; filename="Boksl-Setup-${v}.exe"`);
    assert.ok(!/github/i.test(JSON.stringify([...r.headers])));
  }
});
test('다운로드: 이어받기, 크기 확인, 실패 안내', async () => {
  const seen = [], r = await download(new Request('https://x/download', { headers: { range: 'bytes=5-' } }), net('1.6.0', seen)); assert.equal(r.status, 206); assert.equal(seen[1][1].headers.range, 'bytes=5-');
  const h = await download(new Request('https://x/download', { method: 'HEAD' }), net('1.6.0')); assert.equal(h.headers.get('content-length'), '128179389');
  for (const f of [async () => new Response('', { status: 404 }), async () => { throw new Error('net'); }, async () => new Response('version: ../../x')]) { const r = await download(new Request('https://x/download'), f), t = await r.text(); assert.equal(r.status, 503); assert.ok(!/github/i.test(t)); }
  assert.equal(parse('version: 1.2\n'), null);
});
