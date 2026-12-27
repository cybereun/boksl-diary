'use strict';
// GitHub 릴리스에서 새 버전 찾기 → 자동 다운로드 → (화면이 기록 저장·백업) → 조용히 설치 → 다시 실행
function startUpdates({ app, mode, send }) {
  const enabled = !process.windowsStore && (app.isPackaged || !!process.env.BOKSL_UPDATE_URL);
  let st = { state: enabled ? 'idle' : 'off' }, busy = null, manual = false, last = 0, fails = 0, again;
  /* 업데이트가 안 될 때 까닭을 볼 수 있게 최근 확인만 적어 둠 (버전과 오류뿐, 일기 내용 없음) */
  const fs = require('node:fs'), file = require('node:path').join(app.getPath('userData'), 'update.log');
  const log = m => { try { const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8').split('\n').slice(-40).join('\n') : ''; fs.writeFileSync(file, `${old}${new Date().toISOString()} ${app.getVersion()} ${m.replace(/\s+/g, ' ').slice(0, 400)}\n`); } catch {} };
  const set = s => { st = { at: Date.now(), manual, ...s }; send(st); };
  if (!enabled) return { enabled, state: () => st, mode() {}, check: async () => st, download: async () => {}, install() {} };
  const { autoUpdater: u } = require('electron-updater');
  u.logger = null; u.allowPrerelease = false; u.allowDowngrade = false; u.autoInstallOnAppQuit = true;
  if (process.env.BOKSL_UPDATE_URL) { u.forceDevUpdateConfig = !app.isPackaged; u.setFeedURL({ provider: 'generic', url: process.env.BOKSL_UPDATE_URL }); }
  const setMode = m => { mode = m; u.autoDownload = m === 'auto'; }; setMode(mode);
  const clean = n => Array.isArray(n) ? n.map(x => x.note).join('\n') : String(n || '');
  const notes = i => clean(i.releaseNotes).replace(/<li>/g, '• ').replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim().slice(0, 1500);
  u.on('checking-for-update', () => set({ state: 'checking' }));
  u.on('update-not-available', i => { fails = 0; log('latest ' + i?.version); set({ state: 'latest' }); });
  u.on('update-available', i => { log('found ' + i.version); set({ state: u.autoDownload ? 'downloading' : 'available', version: i.version, notes: notes(i), percent: 0 }); });
  u.on('download-progress', p => set({ ...st, state: 'downloading', percent: Math.round(p.percent) }));
  u.on('update-downloaded', i => { fails = 0; log('ready ' + i.version); set({ state: 'ready', version: i.version, notes: notes(i) }); });
  u.on('error', e => { log('error ' + e); clearTimeout(again); if (fails < 4) { again = setTimeout(auto, 12e4 * 2 ** fails++); again.unref?.(); }   // 잠깐의 오류는 2, 4, 8, 16분 뒤 다시. 그 뒤엔 30분마다
    set({ state: 'error', message: /net::|ENOTFOUND|ETIMEDOUT|ECONN/.test(String(e)) ? '인터넷에 연결되면 다시 확인할게요' : /404|latest\.yml/.test(String(e)) ? '아직 올라온 업데이트가 없어요' : '업데이트를 받지 못했어요. 잠시 뒤에 다시 확인할게요' }); });
  async function check(byHand = false) {
    if (['downloading', 'ready'].includes(st.state) || busy) return st;
    manual = byHand; last = Date.now(); busy = u.checkForUpdates().catch(() => {}).finally(() => { busy = null; }); await busy; return st;
  }
  const auto = () => { if (mode !== 'off') check(); };
  setTimeout(auto, 4000).unref?.(); setInterval(auto, 30 * 6e4).unref?.(); app.on('browser-window-focus', () => { if (Date.now() - last > 10 * 6e4) auto(); });
  return { enabled, state: () => st, mode: setMode, check, download: () => { set({ ...st, state: 'downloading', percent: 0 }); return u.downloadUpdate().catch(() => {}); }, install: () => { if (st.state === 'ready') setImmediate(() => u.quitAndInstall(true, true)); } };
}
module.exports = { startUpdates };
