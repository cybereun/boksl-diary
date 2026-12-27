'use strict';
// 복슬 다이어리: Windows 본체. 투명 창, 트레이, 백업, 알림, 자동 업데이트.
const { app, BrowserWindow, Tray, Menu, ipcMain, dialog, shell, safeStorage, powerMonitor, protocol, net, screen, globalShortcut, Notification, nativeImage, session } = require('electron');
const fs = require('node:fs'), fsp = require('node:fs/promises'), path = require('node:path'), { pathToFileURL } = require('node:url');
const { startUpdates } = require('./updates.cjs');
const ROOT = path.join(__dirname, '..', 'app'), ORIGIN = 'app://boksl';
const SMOKE = process.env.BOKSL_SMOKE || '';           // 설치본 자동 점검용 (결과를 이 폴더에 적고 종료)
if (process.env.BOKSL_DATA) app.setPath('userData', process.env.BOKSL_DATA);
app.setAppUserModelId('com.cybereun.boksl');
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true, codeCache: true } }]);
if (!app.requestSingleInstanceLock()) app.quit();
else {
  const DATA = app.getPath('userData'), CFG = path.join(DATA, 'window.json'), BACK = path.join(DATA, 'backups');
  const DEF = { onTop: true, topAsked: true, opacity: 1, zoom: 1, through: false, closeToTray: true, autostart: false, hotkey: 'Control+Alt+B', reminder: '', update: 'auto', keep: 14, folder: '', bounds: null, quiet: { time: '', days: {} }, quietDone: '' };
  let cfg = { ...DEF }, win, tray, quitting = false, updates, reminded = '', timer;
  try { const c = JSON.parse(fs.readFileSync(CFG, 'utf8')); cfg = { ...DEF, ...c }; if (!c.topAsked) cfg.onTop = true; } catch {}   // 1.6: 늘 다른 창 위에. 예전 설정도 한 번만 바꾸고, 끄면 그대로 둠
  const atomic = async (file, data) => { await fsp.mkdir(path.dirname(file), { recursive: true }); const t = `${file}.${process.pid}.${Date.now()}.tmp`; await fsp.writeFile(t, data); await fsp.rename(t, file); };
  let saveT; const saveCfg = () => { clearTimeout(saveT); saveT = setTimeout(() => atomic(CFG, JSON.stringify(cfg)).catch(() => {}), 200); };
  const saveNow = () => { try { clearTimeout(saveT); fs.mkdirSync(DATA, { recursive: true }); fs.writeFileSync(CFG, JSON.stringify(cfg)); } catch {} };
  const show = () => { if (!win) return; if (win.isMinimized()) win.restore(); win.show(); win.focus(); };
  const toggle = () => win?.isVisible() && win.isFocused() ? win.hide() : show();

  /* 화면 밖으로 나간 창 되돌리기 */
  function fitBounds(b) {
    const a = screen.getDisplayMatching(b || { x: 0, y: 0, width: 10, height: 10 }).workArea, p = screen.getPrimaryDisplay().workArea;
    if (!b) { const w = Math.min(1160, p.width), h = Math.min(800, p.height); return { width: w, height: h, x: p.x + Math.round((p.width - w) / 2), y: p.y + Math.round((p.height - h) / 2) }; }
    const width = Math.min(Math.max(700, b.width), a.width), height = Math.min(Math.max(540, b.height), a.height);
    return { width, height, x: Math.min(Math.max(b.x, a.x), a.x + a.width - width), y: Math.min(Math.max(b.y, a.y), a.y + a.height - height) };
  }
  /* 꾸미기 서랍을 열면 그만큼 창을 넓혀, 다이어리를 가리지 않게 함. 저장하는 크기는 늘 서랍을 뺀 크기 */
  let ext = 0, moved = 0; const plain = () => { const b = win.getBounds(); return { ...b, x: b.x + moved, width: b.width - ext }; };
  function side(on) {
    const b = plain(); if (!on === !ext) return; if (!on) { ext = moved = 0; win.setBounds(b); return; }
    const z = win.webContents.getZoomFactor(), a = screen.getDisplayMatching(b).workArea, css = b.width / z, width = Math.round(Math.min(a.width, (css < 980 ? Math.max(css, 979) : css + 286) * z)); if (width <= b.width) return;
    const x = Math.min(b.x, Math.max(a.x, a.x + a.width - width)); ext = width - b.width; moved = b.x - x; win.setBounds({ ...b, x, width });
  }
  let hotOK = true;
  function apply() {
    win.setAlwaysOnTop(!!cfg.onTop, 'floating'); win.setOpacity(Math.min(1, Math.max(.4, cfg.opacity))); win.webContents.setZoomFactor(Math.min(1.5, Math.max(.7, cfg.zoom)));
    if (!cfg.through) win.setIgnoreMouseEvents(false);
    globalShortcut.unregisterAll(); hotOK = true; if (cfg.hotkey) try { hotOK = globalShortcut.register(cfg.hotkey, toggle); } catch { hotOK = false; }
    if (process.platform === 'win32' && app.isPackaged && !process.windowsStore && !SMOKE) app.setLoginItemSettings({ openAtLogin: !!cfg.autostart, args: ['--hidden'] });
  }
  /* 쓰던 글이 저장될 시간을 주고 끝내기 */
  const bye = () => { win?.webContents.send('event', 'quit'); setTimeout(() => { quitting = true; app.quit(); }, 1500); };
  function menu() {
    tray?.setContextMenu(Menu.buildFromTemplate([
      { label: '복슬 열기', click: show }, { label: '항상 위에', type: 'checkbox', checked: !!cfg.onTop, click: i => { cfg.onTop = i.checked; saveCfg(); apply(); } },
      { label: '설정', click: () => { show(); win.webContents.send('event', 'settings'); } }, ...(updates.enabled ? [{ label: '업데이트 확인', click: () => { show(); win.webContents.send('event', 'settings', 'update'); updates.check(true); } }] : []),
      { type: 'separator' }, { label: '끝내기', click: bye }]));
  }
  /* 작업표시줄 아이콘: 업데이트로 앱 폴더가 잠깐 비는 사이 Windows가 빈 아이콘을 기억하지 않도록, 지워지지 않는 자리에 두고 알려 줌 */
  function taskbarIcon() {
    if (process.platform !== 'win32' || !app.isPackaged || process.windowsStore) return;
    try {
      const ico = path.join(app.getPath('userData'), 'boksl.ico'), src = fs.readFileSync(path.join(__dirname, 'icon.ico')), ID = 'com.cybereun.boksl';
      if (!fs.existsSync(ico) || !fs.readFileSync(ico).equals(src)) fs.writeFileSync(ico, src);
      win.setAppDetails({ appId: ID, appIconPath: ico, appIconIndex: 0, relaunchCommand: `"${process.execPath}"`, relaunchDisplayName: '복슬 다이어리' });
      if (cfg.iconFor === app.getVersion()) return;
      const roam = app.getPath('appData'), dirs = [app.getPath('desktop'), path.join(roam, 'Microsoft/Windows/Start Menu/Programs'), path.join(roam, 'Microsoft/Internet Explorer/Quick Launch/User Pinned/TaskBar')];
      for (const d of dirs) for (const f of fs.existsSync(d) ? fs.readdirSync(d) : []) {
        if (!/^(복슬|Boksl).*\.lnk$/.test(f)) continue; const l = path.join(d, f);
        try { if (path.resolve(shell.readShortcutLink(l).target).toLowerCase() === process.execPath.toLowerCase()) shell.writeShortcutLink(l, 'update', { target: process.execPath, icon: ico, iconIndex: 0, appUserModelId: ID }); } catch {}
      }
      cfg.iconFor = app.getVersion(); saveCfg();
    } catch {}
  }
  function createWindow() {
    win = new BrowserWindow({ ...fitBounds(cfg.bounds), minWidth: 700, minHeight: 540, frame: false, transparent: true, hasShadow: false, backgroundColor: '#00000000', resizable: false, maximizable: false, fullscreenable: false, show: false, title: '복슬 다이어리', icon: path.join(ROOT, 'icon-512.png'),
      webPreferences: { preload: path.join(__dirname, 'preload.cjs'), contextIsolation: true, sandbox: true, nodeIntegration: false, spellcheck: false, backgroundThrottling: false } });
    taskbarIcon();
    win.once('ready-to-show', () => { apply(); if (!process.argv.includes('--hidden')) show(); });
    const keepB = () => { if (!win.isMinimized() && win.isVisible()) { cfg.bounds = plain(); saveCfg(); } }; win.on('moved', keepB); win.on('resize', keepB); win.on('move', keepB);
    win.on('close', e => { if (!quitting && cfg.closeToTray && !SMOKE) { e.preventDefault(); win.hide(); } });
    win.on('session-end', saveNow); for (const e of ['hide', 'minimize']) win.on(e, () => win.webContents.send('event', 'away'));
    win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:\/\/(github\.com\/cybereun\/|boksl\.cybereunny\.workers\.dev)/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
    win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith(ORIGIN + '/')) e.preventDefault(); });
    win.webContents.on('render-process-gone', () => { if (!quitting) win.reload(); });
    win.loadURL(ORIGIN + '/index.html');
  }

  /* ───────── 화면에서 부르는 기능 ───────── */
  const safe = s => { if (typeof s !== 'string' || !/^[\w~-]{1,80}(\.(json|jpg))?$/.test(s)) throw Error('잘못된 파일 이름'); return s; };
  const folder = f => { if (!cfg.folder || f !== cfg.folder) throw Error('동기화 폴더를 다시 골라 주세요'); return path.join(cfg.folder, 'Boksl2027'); };
  const needCrypt = async () => { if (!await safeStorage.isAsyncEncryptionAvailable()) throw Error('이 PC에서 안전한 보관소를 쓸 수 없어요'); };
  const API = {
    info: () => ({ version: app.getVersion(), store: !!process.windowsStore, updates: updates.enabled, update: updates.state(), host: require('node:os').hostname(), hidden: process.argv.includes('--hidden') }),
    prefs: () => ({ ...cfg, hotOK }),
    setPrefs: p => { for (const k of Object.keys(DEF)) if (!['bounds', 'topAsked', 'folder', 'quiet', 'quietDone'].includes(k) && k in p && typeof p[k] === typeof DEF[k]) cfg[k] = p[k]; saveCfg(); apply(); menu(); updates.mode(cfg.update); return { ...cfg, hotOK }; },
    protect: async s => { await needCrypt(); return (await safeStorage.encryptStringAsync(String(s))).toString('base64'); },
    unprotect: async s => { await needCrypt(); return (await safeStorage.decryptStringAsync(Buffer.from(s, 'base64'))).result; },
    hide: () => win.hide(), quit: () => { quitting = true; app.quit(); },
    side, size: (w, h) => { side(false); const b = win.getBounds(); win.setBounds(fitBounds({ ...b, width: Math.round(w), height: Math.round(h) })); },
    drag: (w, h) => { const b = win.getBounds(); win.setBounds({ ...b, width: Math.max(700, Math.round(w)), height: Math.max(540, Math.round(h)) }); },
    center: () => { side(false); win.setBounds(fitBounds({ ...fitBounds(null), width: win.getBounds().width, height: win.getBounds().height })); },
    ignore: on => { if (cfg.through) win.setIgnoreMouseEvents(!!on, { forward: true }); },
    open: url => { if (/^https:\/\/(github\.com\/cybereun\/|boksl\.cybereunny\.workers\.dev)/.test(url)) return shell.openExternal(url); },
    checkUpdate: () => updates.check(true), download: () => updates.download(), install: () => { quitting = true; saveNow(); updates.install(!win.isVisible()); },
    async saveFile(name, data) { const r = await dialog.showSaveDialog(win, { defaultPath: path.join(app.getPath('documents'), path.basename(String(name))), filters: [{ name: '복슬 백업', extensions: ['json'] }] }); if (r.canceled) return false; await atomic(r.filePath, data); return true; },
    /* 백업: 기록은 날짜별 파일, 사진은 한 번만 보관 */
    async backup(tag, json) {
      const d = new Date(), n = new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 19).replace(/[-:]/g, '').replace('T', '-');
      await atomic(path.join(BACK, `boksl-${n}-${safe(tag)}.json`), json); const l = (await API.backups()).filter(b => b.tag === 'auto'); for (const b of l.slice(Math.max(3, cfg.keep))) await fsp.rm(path.join(BACK, b.file), { force: true });
    },
    async backups() { const l = await fsp.readdir(BACK).catch(() => []); const out = []; for (const f of l) { const m = /^boksl-(\d{8}-\d{6})-([\w-]+)\.json$/.exec(f); if (m) out.push({ file: f, at: m[1], tag: m[2], size: (await fsp.stat(path.join(BACK, f))).size }); } return out.sort((a, z) => a.at < z.at ? 1 : -1); },
    async readBackup(f) { if (!/^boksl-[\w-]+\.json$/.test(f)) throw Error('잘못된 파일 이름'); return fsp.readFile(path.join(BACK, f), 'utf8'); },
    async photoMissing(ids) { const have = new Set(await fsp.readdir(path.join(BACK, 'photos')).catch(() => [])); return ids.filter(i => !have.has(safe(i) + '.jpg')); },
    photoSave: (id, u8) => atomic(path.join(BACK, 'photos', safe(id) + '.jpg'), Buffer.from(u8)),
    photoRead: id => fsp.readFile(path.join(BACK, 'photos', safe(id) + '.jpg')).then(b => new Uint8Array(b)).catch(() => null),
    photoList: async () => (await fsp.readdir(path.join(BACK, 'photos')).catch(() => [])).map(f => /^([\w-]{1,80})\.jpg$/.exec(f)?.[1]).filter(Boolean),
    async rewriteBackup(f, json) { if (!/^boksl-[\w-]+\.json$/.test(f)) throw Error('잘못된 파일 이름'); await fsp.access(path.join(BACK, f)); await atomic(path.join(BACK, f), String(json)); },
    openBackups: async () => { await fsp.mkdir(BACK, { recursive: true }); return shell.openPath(BACK); },
    /* 공유 폴더 동기화 */
    async pickFolder() { const r = await dialog.showOpenDialog(win, { title: '동기화 폴더 고르기 (OneDrive, Google Drive 등)', properties: ['openDirectory', 'createDirectory'] }); if (r.canceled) return ''; cfg.folder = r.filePaths[0]; saveCfg(); return cfg.folder; },
    async folderCheck(f) { const d = folder(f), t = path.join(d, '.check-' + process.pid); await fsp.mkdir(d, { recursive: true }); await fsp.writeFile(t, 'ok'); await fsp.rm(t); },
    async folderList(f) { const d = folder(f), out = []; await fsp.access(d).catch(() => { throw Error('동기화 폴더를 찾을 수 없어요. 드라이브가 연결됐는지 확인해 주세요'); }); for (const dev of await fsp.readdir(d, { withFileTypes: true })) if (dev.isDirectory() && /^[\w-]{1,40}$/.test(dev.name)) for (const n of await fsp.readdir(path.join(d, dev.name))) if (/^[\w~-]+\.(json|jpg)$/.test(n)) { const s = await fsp.stat(path.join(d, dev.name, n)).catch(() => null); if (s) out.push({ dev: dev.name, name: n, path: dev.name + '/' + n, mtime: Math.round(s.mtimeMs), size: s.size }); } return out; },
    async folderRead(f, p) { const [a, b, x] = String(p).split('/'); if (x) throw Error('잘못된 경로'); return new Uint8Array(await fsp.readFile(path.join(folder(f), safe(a), safe(b)))); },
    folderWrite: (f, dev, n, u8) => atomic(path.join(folder(f), safe(dev), safe(n)), Buffer.from(u8)),
    notifyTest: () => remind(),
    /* 조용한 리듬: 화면이 알릴 날짜를 맡겨 두면, 잠겨 있거나 숨겨져 있어도 하루 한 번 알림 */
    quiet: q => { const days = {}; for (const [d, t] of Object.entries(q?.days || {}).slice(0, 120)) if (/^\d{4}-\d\d-\d\d$/.test(d)) days[d] = String(t || '').slice(0, 120); cfg.quiet = { time: /^\d\d:\d\d$/.test(q?.time) ? q.time : '', days }; saveCfg(); },
    quietTest: t => whisper(String(t || '').slice(0, 120)),
  };
  ipcMain.handle('call', async (e, name, args) => {
    if (e.senderFrame !== win?.webContents.mainFrame || !e.senderFrame.url.startsWith(ORIGIN + '/') || !Object.hasOwn(API, name)) throw Error('허용되지 않은 요청');
    return API[name](...(Array.isArray(args) ? args : []));
  });
  function whisper(text) { const n = new Notification({ title: '복슬 다이어리', body: text || '적어 둔 일정이 하나 있어요. 열어서 확인해요', silent: true, icon: path.join(ROOT, 'icon-192.png') }); n.on('click', () => { show(); win.webContents.send('event', 'today'); }); n.show(); }
  /* 정한 시각부터 3시간 안에 한 번. 그 뒤에 켜면 조용히 넘어감 */
  function quietTick(d = new Date()) {
    const q = cfg.quiet, k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; if (!q?.time || !Object.hasOwn(q.days, k)) return false;
    const [h, m] = q.time.split(':').map(Number), late = d.getHours() * 60 + d.getMinutes() - h * 60 - m; if (cfg.quietDone !== k && late >= 0 && late <= 180) { cfg.quietDone = k; saveCfg(); whisper(q.days[k]); }
    return true;
  }
  function remind() { const n = new Notification({ title: '복슬이가 기다려요', body: '오늘 하루도 한 줄 남겨 볼까요?', icon: path.join(ROOT, 'icon-192.png') }); n.on('click', () => { show(); win.webContents.send('event', 'today'); }); n.show(); }

  app.on('second-instance', show); app.on('before-quit', () => { quitting = true; saveNow(); }); app.on('will-quit', () => globalShortcut.unregisterAll()); app.on('window-all-closed', () => app.quit());
  app.whenReady().then(() => {
    if (process.platform === 'linux' && !app.isPackaged) safeStorage.setUsePlainTextEncryption(true); // 개발용
    protocol.handle('app', async req => {
      const u = new URL(req.url), file = path.normalize(path.join(ROOT, decodeURIComponent(u.pathname))); if (u.host !== 'boksl' || !file.startsWith(ROOT + path.sep)) return new Response('', { status: 403 });
      return net.fetch(pathToFileURL(file).toString()).catch(() => new Response('', { status: 404 }));
    });
    session.defaultSession.setPermissionRequestHandler((_, p, ok) => ok(['clipboard-sanitized-write', 'persistent-storage'].includes(p)));
    updates = startUpdates({ app, mode: cfg.update, send: s => win?.webContents.send('event', 'update', s) });
    createWindow(); for (const e of ['lock-screen', 'suspend']) powerMonitor.on(e, () => win.webContents.send('event', 'lock'));
    tray = new Tray(nativeImage.createFromPath(path.join(ROOT, 'icon-192.png')).resize({ width: 32, height: 32 })); tray.setToolTip('복슬 다이어리'); tray.on('click', toggle); menu();
    timer = setInterval(() => { const d = new Date(), hm = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'), k = d.toDateString() + hm; if (quietTick(d)) return; if (cfg.reminder === hm && reminded !== k) { reminded = k; remind(); } }, 15000); timer.unref?.();
    if (SMOKE) win.webContents.once('did-finish-load', async () => {
      const js = c => win.webContents.executeJavaScript(c); let r;
      try {
        await new Promise(ok => setTimeout(ok, 5000));
        r = await js(`(async()=>{const c=boksl.native,s=await c.protect('비밀');await c.backup('smoke','{}');const k=boksl.lock;await k.enable('smoke-1',SyncCore.newLockCode());const os=(await k.rec()).pass.os===1,wrong=await k.unwrap('x').then(()=>0,()=>1);await k.disable('smoke-1');return {lock:os&&!!wrong&&k.state==='off',version:(await c.info()).version,updates:(await c.info()).updates,crypt:await c.unprotect(s)==='비밀',backups:(await c.backups()).length,pages:document.querySelectorAll('.page').length,font:document.fonts.check("20px Gaegu"),glass:document.documentElement.classList.contains('glass')}})()`);
        r.ok = r.crypt && r.lock && r.backups > 0 && r.pages === 2 && r.glass;
        await fsp.mkdir(SMOKE, { recursive: true }); await fsp.writeFile(path.join(SMOKE, 'shot.png'), (await win.webContents.capturePage()).toPNG());
      } catch (e) { r = { ok: false, error: String(e) }; }
      fs.mkdirSync(SMOKE, { recursive: true }); fs.writeFileSync(path.join(SMOKE, 'result.json'), JSON.stringify(r));
      if (!process.env.BOKSL_SMOKE_STAY) app.exit(r.ok ? 0 : 1);
    });
  });
}
