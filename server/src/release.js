// 웹사이트의 다운로드 버튼: 늘 가장 새 설치 파일을 찾아 이 서버의 주소로 내려보냅니다.
// 새 버전을 공개하면 latest.yml이 바뀌므로 여기와 웹사이트는 고칠 것이 없습니다.
const HOME = 'https://github.com/cybereun/boksl-diary/releases/';
export function parse(yml) {
  const get = re => (re.exec(yml) || [])[1], version = get(/^version:\s*['"]?(\d+\.\d+\.\d+)['"]?\s*$/m), size = Number(get(/^\s+size:\s*(\d+)\s*$/m)), at = get(/^releaseDate:\s*['"]?([0-9TZ:.+-]+)['"]?\s*$/m) || '';
  return version && size > 0 ? { version, size, at } : null;
}
export async function latest(get = fetch) {
  const r = await get(HOME + 'latest/download/latest.yml', { cf: { cacheTtlByStatus: { '200-299': 60, '300-599': 0 } } });
  return r.ok ? parse(await r.text()) : null;
}
const sorry = () => new Response('<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>복슬 다이어리</title><body style="font:19px/1.7 sans-serif;text-align:center;padding:20vh 24px;background:#ffe3ea;color:#4b1f2e"><h1>지금은 내려받을 수 없어요</h1><p>잠시 뒤에 다시 눌러 주세요.</p><p><a href="/download" style="color:#a01e3a">다시 받기</a></p>', { status: 503, headers: { 'content-type': 'text/html;charset=utf-8', 'cache-control': 'no-store', 'retry-after': '60' } });
export async function download(req, get = fetch) {
  try {
    const v = await latest(get); if (!v) return sorry();
    const name = `Boksl-Setup-${v.version}.exe`, h = { 'content-type': 'application/octet-stream', 'content-disposition': `attachment; filename="${name}"`, 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'accept-ranges': 'bytes' };
    if (req.method === 'HEAD') return new Response(null, { headers: { ...h, 'content-length': String(v.size) } });
    const ask = {}; for (const k of ['range', 'if-range']) if (req.headers.get(k)) ask[k] = req.headers.get(k);
    const r = await get(`${HOME}download/v${v.version}/${name}`, { headers: ask }); if (![200, 206, 416].includes(r.status)) return sorry();
    for (const k of ['content-length', 'content-range', 'etag', 'last-modified']) if (r.headers.get(k)) h[k] = r.headers.get(k);
    return new Response(r.body, { status: r.status, headers: h });
  } catch { return sorry(); }
}
