// 설정 창과 업데이트 안내
{
  const A = window.bokslApp, B = window.boksl, N = B.native, Y = B.sync, { $, esc, line, toast, dlg } = A;
  let tab = 'look', prefs = null, info = null, up = null, pane = '', extra = {}, seen = 0;
  const TABS = [['look', '꾸미기'], ['lock', '잠금'], ...(N ? [['win', '창']] : []), ['sync', '동기화'], ['noti', '알림'], ...(N ? [['update', '업데이트']] : []), ['back', '백업'], ['about', '정보']];
  const row = (t, d, c) => `<div class="opt"><div><b>${t}</b>${d ? `<small>${d}</small>` : ''}</div>${c}</div>`;
  const tg = (k, on, l) => `<button class="tg" role="switch" data-a="${k}" aria-checked="${!!on}" aria-label="${l}"></button>`;
  const sel = (k, v, o, l) => `<select data-pref="${k}" aria-label="${l}">${o.map(x => `<option value="${x[0]}" ${String(v) === String(x[0]) ? 'selected' : ''}>${x[1]}</option>`).join('')}</select>`;
  const chips = (a, cur, o) => `<div class="chips">${o.map(x => `<button class="chip" style="padding:0 16px" data-a="${a}" data-k="${x[0]}" aria-pressed="${cur === x[0]}">${x[1]}</button>`).join('')}</div>`;
  const ago = t => { if (!t) return '아직 없음'; const m = (Date.now() - t) / 6e4; return m < 1 ? '방금' : m < 60 ? `${m | 0}분 전` : m < 1440 ? `${m / 60 | 0}시간 전` : `${m / 1440 | 0}일 전`; };
  const size = n => n > 1e6 ? (n / 1e6).toFixed(1) + 'MB' : Math.ceil(n / 1e3) + 'KB';

  const L = B.lock, pw = (id, ph, ac = 'new-password') => `<input id="${id}" class="fld" type="password" style="width:100%;margin-top:8px" maxlength="64" placeholder="${ph}" aria-label="${ph}" autocomplete="${ac}">`;
  const P = {
    lock() {
      const err = extra.err ? `<p class="note bad" role="alert">${esc(extra.err)}</p>` : '', dis = extra.busy ? 'disabled' : '', back = '<button type="button" class="btn sub" data-a="s_pane">그만두기</button>';
      const form = (k, h, body, ok) => `<h4>${h}</h4><form data-lk="${k}">${body}${err}<div class="chips" style="margin-top:14px"><button class="btn" ${dis}>${extra.busy ? '잠시만요' : ok}</button>${back}</div></form>`;
      if (extra.lcode) return `<h4>복구 코드를 적어 두세요</h4><p class="note">암호를 잊었을 때 일기를 여는 유일한 방법이에요. 다시 보여 줄 수 없고, 만든 사람도 열어 줄 수 없어요. 이 PC나 휴대폰이 아닌 곳에 적어 두세요.</p><div class="code">${extra.lcode}</div><div class="chips" style="margin:12px 0"><button class="btn sub" data-a="l_copy">복사</button><button class="btn sub" data-a="l_file">파일로 저장</button></div>${form(extra.lnew ? 'renew' : 'on', '적은 코드의 마지막 4자를 넣어 주세요', '<input id="l4" class="fld" style="width:9em;text-transform:uppercase" maxlength="4" autocomplete="off" aria-label="복구 코드 마지막 4자">', extra.lnew ? '새 코드로 바꾸기' : '잠금 켜기')}`;
      if (L.state !== 'open') return pane === 'set' ? form('make', '암호 정하기', pw('l1', '암호 (4자 이상)') + pw('l2', '한 번 더') + '<p class="note">숫자 4자리는 옆 사람이 보는 것만 막아 줘요. 8자 이상이면 훨씬 안전해요.</p>', '다음')
        : `<div class="stat"><img src="${A.stickerSrc('sh1')}" alt=""><div><b>잠금이 꺼져 있어요</b><small>켜면 열 때마다 암호를 물어요.</small></div><button class="btn" data-a="s_pane" data-k="set">잠금 켜기</button></div><h4>켜면 이렇게 돼요</h4><p class="note">일기, 사진${N ? ', 자동 백업' : ''}, 저장한 백업 파일이 암호 없이는 읽을 수 없게 바뀌어요. 자리를 비우면 스스로 잠겨요. 암호는 이 기기에서만 쓰고, 다른 기기는 그 기기에서 따로 켜요.</p><p class="note bad">암호와 복구 코드를 모두 잃으면 이 기기의 일기를 아무도 열 수 없어요.</p>`;
      if (pane === 'pw') return form('pw', '암호 바꾸기', pw('l0', '지금 암호', 'current-password') + pw('l1', '새 암호 (4자 이상)') + pw('l2', '새 암호 한 번 더'), '바꾸기');
      if (pane === 'code') return form('code', '새 복구 코드', pw('l0', '지금 암호', 'current-password') + '<p class="note">앞으로는 새 코드만 쓸 수 있어요. 지금까지 만든 백업은 이 기기에서는 그대로 열리지만, 다른 기기에서는 예전 코드가 필요해요.</p>', '만들기');
      if (pane === 'off') return form('off', '잠금 끄기', pw('l0', '지금 암호', 'current-password') + `<p class="note">일기와 사진${N ? ', 자동 백업' : ''}을 다시 암호 없이 저장해요.</p>`, '잠금 끄기');
      return `<div class="stat"><img src="${A.stickerSrc('sh1')}" alt=""><div><b>잠금을 쓰고 있어요</b><small>일기와 사진${N ? ', 백업' : ''}이 암호로 잠겨 있어요</small></div><button class="btn" data-a="lock">지금 잠그기</button></div>
      ${Y.creds?.mode === 'folder' ? '<p class="note bad">클라우드 폴더로 동기화하는 중이에요. 그 폴더에 있는 파일은 잠기지 않아요. 함께 지키려면 동기화를 [동기화 시작하기] 방식으로 바꿔 주세요.</p>' : ''}
      ${row('자동으로 잠그기', N ? 'PC를 잠그거나 절전으로 들어가도 바로 잠겨요.' : '다른 앱을 보는 시간도 함께 세요.', `<select data-lidle aria-label="자동으로 잠그기">${[[0, N ? '창을 숨기면 바로' : '화면을 벗어나면 바로'], [1, '1분 뒤'], [5, '5분 뒤'], [15, '15분 뒤'], [60, '1시간 뒤']].map(x => `<option value="${x[0]}" ${L.idle === x[0] ? 'selected' : ''}>${x[1]}</option>`).join('')}</select>`)}
      ${row('암호 바꾸기', '', '<button class="chip" style="padding:0 14px" data-a="s_pane" data-k="pw">바꾸기</button>')}${row('새 복구 코드', '적어 둔 코드를 잃어버렸다면 새로 만드세요.', '<button class="chip" style="padding:0 14px" data-a="s_pane" data-k="code">만들기</button>')}${row('잠금 끄기', '', '<button class="chip" style="padding:0 14px" data-a="s_pane" data-k="off">끄기</button>')}`;
    },
    look() {
      const s = A.look(), sk = document.documentElement.dataset.skin;
      return `<h4>앱을 열면</h4>${chips('s_home', A.spread() ? 'day' : 'one', [['day', '펼친 다이어리'], ['one', '오늘 한 줄']])}<h4>쓰는 방식</h4>${chips('use', A.use(), A.USES)}<p class="note">고른 것에 맞는 칸만 보여 줘요. 이미 적은 기록은 숨기거나 지우지 않아요.</p><h4>표지</h4><div class="skins">${A.SKINS.map(x => `<button data-a="s_skin" data-k="${x[0]}" style="--a:${x[2]};--b:${x[3]};${x[0] === 'night' ? '' : 'color:#4b2430'}" aria-pressed="${sk === x[0]}">${x[1]}</button>`).join('')}</div>
      <h4>손글씨</h4><div class="fonts">${A.FONTS.map(x => `<button data-a="s_font" data-k="${x[0]}" style="font-family:'${x[0]}'" aria-pressed="${(s.font || 'Gaegu') === x[0]}">${x[1]}</button>`).join('')}</div>
      <h4>도구바 위치</h4>${chips('s_bar', s.bar || 'right', [['right', '오른쪽'], ['left', '왼쪽']])}
      <h4>양 이름</h4><input class="fld" data-f="meta|settings|name" value="${esc(A.cfg().name || '')}" placeholder="복슬이" maxlength="12" aria-label="양 이름">
      <h4>매일 쓰는 속지</h4>${chips('s_paper', A.cfg().paper || 'line', A.PAPERS)}
      <h4>책장 넘기기</h4>${row('종이처럼 넘기기', '날짜나 화면을 옮길 때 책장이 휘며 넘어가요.', tg('s_turn', Turn.on(), '종이처럼 넘기기'))}
      <h4>기기</h4>${row('이 기기만 다르게 꾸미기', '켜면 표지, 손글씨, 도구바 위치가 다른 기기를 따라가지 않아요.', tg('s_own', A.own(), '이 기기만 다르게 꾸미기'))}`;
    },
    win() {
      const p = prefs;
      return `<h4>창 크기</h4>${chips('s_size', '', [['860,660', '작게'], ['1160,800', '보통'], ['1440,960', '크게'], ['center', '가운데로']])}<p class="note">표지 테두리나 도구바 맨 위 손잡이를 끌면 움직이고, 오른쪽 아래 모서리를 끌면 크기가 바뀌어요.</p>
      ${row('화면 배율', '', sel('zoom', p.zoom, [[.8, '80%'], [.9, '90%'], [1, '100%'], [1.1, '110%'], [1.25, '125%'], [1.5, '150%']], '화면 배율'))}
      ${row('다이어리 투명도', '낮추면 다이어리 뒤로 바탕화면이 비쳐요.', `<input type="range" data-pref="opacity" min=".4" max="1" step=".05" value="${p.opacity}" aria-label="투명도">`)}
      ${row('항상 위에 두기', '', tg('p_onTop', p.onTop, '항상 위에 두기'))}
      ${row('빈 곳은 바탕화면 누르기', '투명한 부분을 누르면 뒤에 있는 아이콘이나 창이 눌려요.', tg('p_through', p.through, '빈 곳은 바탕화면 누르기'))}
      ${row('닫아도 트레이에 남기기', '끄면 창을 닫을 때 앱이 끝나요.', tg('p_closeToTray', p.closeToTray, '트레이에 남기기'))}
      ${info.store ? row('Windows 시작할 때 열기', 'Windows 설정의 시작 앱에서 켤 수 있어요.', '') : row('Windows 시작할 때 열기', '트레이에서 조용히 시작해요.', tg('p_autostart', p.autostart, 'Windows 시작할 때 열기'))}
      ${row('불러내는 단축키', p.hotOK ? '어느 화면에서든 다이어리를 열고 숨겨요.' : '<span class="bad">다른 앱이 쓰는 단축키예요. 다른 것을 골라 주세요.</span>', sel('hotkey', p.hotkey, [['', '쓰지 않기'], ['Control+Alt+B', 'Ctrl + Alt + B'], ['Control+Shift+D', 'Ctrl + Shift + D'], ['Alt+Shift+Space', 'Alt + Shift + Space']], '단축키'))}`;
    },
    noti() {
      const U = window.bokslNudge, c = U.conf(), lk = L.state !== 'off', nx = U.plan()[0], d = nx && new Date(nx[0] + 'T00:00'), rs = A.rhythms().length;
      return `<h4>조용한 리듬</h4><p class="note" style="margin:0 0 4px">직접 적어 둔 시험, 마감, 내 주기 같은 일정을 하루에 한 번만 알려 줘요. 광고나 재촉은 없어요.</p>${row('이 기기에서 알림 받기', N ? '앱이 트레이에 있어야 해요. 기기마다 따로 켜요.' : U.can() ? '기기마다 따로 켜요. 서버에는 이름 없이 알릴 시각만 맡겨요.' : '아이폰은 공유 버튼의 [홈 화면에 추가]로 넣은 뒤, 그 아이콘으로 열면 켤 수 있어요.', `<button class="tg" role="switch" data-a="q_on" aria-checked="${!!c.on}" aria-label="조용한 리듬 알림" ${extra.busy ? 'disabled' : ''}></button>`)}
      ${c.on ? row('알림 시각', '', `<input type="time" data-qtime value="${c.time}" aria-label="조용한 리듬 알림 시각">`) + (N ? row('알림에 이름 보이기', lk ? '잠금을 쓰는 동안에는 이름을 보이지 않아요.' : '끄면 무슨 일정인지 알림에 나오지 않아요.', `<button class="tg" role="switch" data-a="q_names" aria-checked="${!!c.names && !lk}" aria-label="알림에 이름 보이기" ${lk ? 'disabled' : ''}></button>`) : '') + `<p class="note">${nx ? `다음 알림은 ${d.getMonth() + 1}월 ${d.getDate()}일이에요.` : rs ? '앞으로 90일 안에 알릴 일정이 없어요.' : '아직 적어 둔 일정이 없어요.'}</p>` : ''}
      <div class="chips" style="margin-top:12px"><button class="btn sub" data-a="rhgo">일정 적으러 가기</button>${c.on ? '<button class="btn sub" data-a="q_try">알림 미리 보기</button>' : ''}</div>${N ? '<h4>매일 일기 알림</h4>' + P.diary() : ''}`;
    },
    diary: () => row('일기 알림', '매일 이 시각에 알려 줘요. 조용한 리듬이 있는 날은 그것만 알려요.', tg('p_rem', prefs.reminder, '일기 알림')) + (prefs.reminder ? row('알림 시각', '', `<input type="time" data-pref="reminder" value="${prefs.reminder}" aria-label="알림 시각">`) + '<div class="chips" style="margin-top:14px"><button class="btn sub" data-a="s_try">알림 미리 보기</button></div>' : ''),
    update() {
      const u = up || info.update, v = esc(u.version || '');
      const now = { off: info.store ? 'Microsoft Store가 업데이트해요' : '개발 중인 화면이라 업데이트하지 않아요', idle: '곧 새 버전을 확인해요', checking: '새 버전을 찾는 중', latest: '최신 버전이에요', available: `새 버전 ${v}이 나왔어요`, downloading: `새 버전 ${v} 받는 중 ${u.percent || 0}%`, ready: `새 버전 ${v} 설치 준비 끝`, error: esc(u.message) }[u.state];
      return `<div class="stat"><img src="${A.stickerSrc('spark')}" alt=""><div><b>${now}</b><small>지금 버전 ${esc(info.version)}</small></div></div>${u.state === 'downloading' ? `<div class="ubar"><i style="width:${u.percent || 0}%"></i></div>` : ''}
      <div class="chips" style="margin:12px 0">${u.state === 'ready' ? '<button class="btn" data-a="u_now">설치하고 다시 열기</button>' : u.state === 'available' ? '<button class="btn" data-a="u_get">받아서 설치하기</button>' : info.updates && u.state !== 'downloading' ? `<button class="btn" data-a="u_check" ${u.state === 'checking' ? 'disabled' : ''}>지금 확인</button>` : ''}</div>
      ${u.notes ? `<h4>새로운 점</h4><div class="notes">${esc(u.notes)}</div>` : ''}
      ${info.updates ? row('새 버전이 나오면', '자동으로 하면 기록을 저장하고 백업한 뒤 설치하고 다시 열어요. 글을 쓰는 중에는 기다려요.', sel('update', prefs.update, [['auto', '자동으로 설치'], ['ask', '먼저 물어보기'], ['off', '확인하지 않기']], '업데이트 방식')) : ''}`;
    },
    back() {
      return `<h4>파일로 옮기기</h4><div class="chips"><button class="btn" data-a="b_save">파일로 저장</button><button class="btn sub" data-a="b_load">백업 불러오기</button></div><p class="note">사진까지 한 파일에 담아요. 불러오면 지금 기록과 합쳐지고, 같은 칸은 백업 내용으로 바뀌어요. ${L.state === 'open' ? '파일은 잠겨 있어서, 다른 기기에서 열 때는 잠금 복구 코드가 필요해요.' : '파일은 암호로 잠기지 않으니 안전한 곳에 두세요.'}</p>
      ${N ? `<h4>자동 백업</h4>${row('보관할 개수', '하루에 한 번, 동기화를 새로 연결할 때, 업데이트하기 전에 백업해요.', sel('keep', prefs.keep, [[7, '7개'], [14, '14개'], [30, '30개'], [90, '90개']], '보관할 개수'))}<div class="chips" style="margin:12px 0"><button class="btn sub" data-a="b_now">지금 백업</button><button class="btn sub" data-a="b_dir">폴더 열기</button></div>${(extra.backs || []).slice(0, 12).map(b => `<div class="dev"><div><b>${b.at.slice(0, 4)}.${b.at.slice(4, 6)}.${b.at.slice(6, 8)} ${b.at.slice(9, 11)}:${b.at.slice(11, 13)}</b><small>${{ auto: '자동', manual: '직접 만듦', 'before-sync': '동기화 연결 전', 'before-update': '업데이트 전', 'before-restore': '불러오기 전' }[b.tag] || ''} ${size(b.size)}</small></div><button class="chip" style="padding:0 14px" data-a="b_back" data-k="${esc(b.file)}">불러오기</button></div>`).join('')}` : ''}
      <h4>모두 지우기</h4>${pane === 'erase' ? `<p class="note bad">이 기기의 일기, 꾸미기, 사진${L.state === 'open' ? ', 잠금' : ''}이 모두 사라져요. 다른 기기의 기록은 그대로 있어요.${N && L.state === 'open' ? ' 남는 백업은 복구 코드로만 열 수 있어요.' : ''}</p><div class="chips"><button class="btn warn" data-a="x_erase">이 기기에서 모두 지우기</button><button class="btn sub" data-a="s_pane">그만두기</button></div>` : '<div class="chips"><button class="btn sub" data-a="s_pane" data-k="erase">이 기기의 기록 지우기</button></div>'}`;
    },
    about: () => `<div class="stat"><img src="${A.stickerSrc('sh1')}" alt=""><div><b>복슬 다이어리</b><small>${N ? '버전 ' + esc(info.version) : '웹 버전'}</small></div></div><p class="note">일기는 이 기기에 저장돼요. 동기화를 켜면 기기에서 암호로 잠근 뒤 보내서, 서버를 운영하는 사람도 읽을 수 없어요. 광고와 사용 기록 수집은 없어요.</p><h4>개발자 정보</h4><p class="note">개발자: <b>Lebi_Cybereun</b></p><h4>글꼴과 도구</h4><p class="note">개구쟁이, 감자꽃, 하이멜로디, 나눔손글씨 펜, 푸어스토리, 고운돋움, 주아: SIL Open Font License 1.1. QR 코드: Kazuhiko Arase, MIT License.</p>${N ? '<div class="chips"><button class="btn sub" data-a="s_quit">앱 끝내기</button></div>' : ''}`,
    sync() {
      const c = Y.creds, nameF = `<label class="note" for="dn">이 기기 이름</label><input id="dn" class="fld" style="width:100%" maxlength="40" value="${esc(extra.name ?? (N ? info.host : /iPhone|iPad/.test(navigator.userAgent) ? '아이폰' : /Android/.test(navigator.userAgent) ? '안드로이드' : '웹 브라우저'))}">`;
      const err = extra.err ? `<p class="note bad" role="alert">${esc(extra.err)}</p>` : '', back = '<button class="btn sub" data-a="s_pane">뒤로</button>', dis = extra.busy ? 'disabled' : '';
      const srv = `<details style="margin-top:14px" ${extra.server ? 'open' : ''}><summary class="note" style="cursor:pointer;min-height:36px">다른 동기화 서버 쓰기</summary><input id="sv" class="fld" style="width:100%" placeholder="${esc(B.SERVER)}" value="${esc(extra.server || '')}" aria-label="서버 주소"></details>`;
      if (extra.recovery) return `<h4>복구 코드를 적어 두세요</h4><p class="note">모든 기기를 잃어버렸을 때 일기를 되찾는 유일한 방법이에요. 다시 보여 줄 수 없고, 우리도 알 수 없어요. 이 코드를 가진 사람은 일기를 볼 수 있으니 남에게 보여 주지 마세요.</p><div class="code long">${esc(extra.recovery)}</div><div class="chips" style="margin-top:14px"><button class="btn sub" data-a="y_copy" data-k="recovery">복사</button><button class="btn sub" data-a="y_file">파일로 저장</button><button class="btn" data-a="y_kept">보관했어요</button></div>`;
      if (!c) {
        if (pane === 'new') return `<h4>동기화 시작하기</h4>${nameF}${srv}${err}<div class="chips" style="margin-top:14px"><button class="btn" data-a="y_create" ${dis}>${extra.busy ? '만드는 중' : '시작하기'}</button>${back}</div>`;
        if (pane === 'join') return `<h4>다른 기기와 연결하기</h4><p class="note">먼저 쓰던 기기의 설정, 동기화에서 [기기 추가]를 누르면 12자 코드가 나와요. 두 기기의 기록은 합쳐져요.</p><input id="jc" class="fld" style="width:100%;font:700 22px ui-monospace,Consolas,monospace;text-transform:uppercase" maxlength="16" placeholder="ABCD-EFGH-JKLM" value="${esc(extra.code || '')}" autocomplete="off" aria-label="연결 코드">${nameF}${srv}${err}<div class="chips" style="margin-top:14px"><button class="btn" data-a="y_join" ${dis}>${extra.busy ? '연결하는 중' : '연결하기'}</button>${back}</div>`;
        if (pane === 'rec') return `<h4>복구 코드로 되찾기</h4><textarea id="rc" class="fld" style="width:100%;height:84px;padding:10px" placeholder="BOKSL-..." aria-label="복구 코드"></textarea>${nameF}${srv}${err}<div class="chips" style="margin-top:14px"><button class="btn" data-a="y_rec" ${dis}>${extra.busy ? '되찾는 중' : '되찾기'}</button>${back}</div>`;
        return `<div class="stat"><img src="${A.stickerSrc('sh1')}" alt=""><div><b>이 기기에만 저장하고 있어요</b><small>동기화를 켜면 PC, 노트북, 태블릿, 휴대폰에 똑같이 남아요. 회원 가입은 없어요.</small></div></div>${Y.error ? `<p class="note bad">${esc(Y.error)}</p>` : ''}${err}<div class="ways">
          <button data-a="s_pane" data-k="new"><b>동기화 시작하기</b><small>처음 켜는 기기에서 눌러요</small></button><button data-a="s_pane" data-k="join"><b>연결 코드 넣기</b><small>이미 동기화 중인 기기가 있어요</small></button><button data-a="s_pane" data-k="rec"><b>복구 코드로 되찾기</b><small>쓰던 기기가 모두 없어졌어요</small></button>${N ? '<button data-a="y_folder"><b>내 클라우드 폴더로 동기화</b><small>OneDrive나 Google Drive 폴더로 PC끼리만 맞춰요. 휴대폰은 연결되지 않고, 파일이 암호로 잠기지 않아요.</small></button>' : ''}</div>`;
      }
      if (pane === 'add' && extra.invite) { const q = window.qrcode(0, 'M'); q.addData(c.server + '/#join-' + extra.invite.replace(/-/g, '')); q.make(); return `<h4>기기 추가</h4><p class="note">휴대폰은 카메라로 QR 코드를 찍고, 다른 PC는 복슬을 설치한 뒤 [연결 코드 넣기]에 코드를 넣어 주세요. 10분 동안 한 번만 쓸 수 있어요.</p><div class="code">${extra.invite}</div><div class="qr" role="img" aria-label="연결 QR 코드">${q.createSvgTag({ cellSize: 4, margin: 0, scalable: true })}</div><p class="note">연결된 기기는 일기를 모두 볼 수 있어요. 내 기기에만 알려 주세요.</p><div class="chips"><button class="btn sub" data-a="y_copy" data-k="invite">코드 복사</button><button class="btn" data-a="s_pane">다 했어요</button></div>`; }
      if (pane === 'leave' || pane === 'wipe') return `<h4>${pane === 'leave' ? '이 기기 연결 끊기' : '서버의 기록 모두 지우기'}</h4><p class="note">${pane === 'leave' ? '이 기기의 일기는 그대로 남고, 앞으로 다른 기기와 맞추지 않아요.' : '서버에 있는 암호화된 기록이 지워지고 모든 기기의 연결이 끊겨요. 각 기기에 있는 일기는 그대로 남아요. 되돌릴 수 없어요.'}</p>${err}<div class="chips"><button class="btn warn" data-a="${pane === 'leave' ? 'y_leave' : 'y_wipe'}" ${dis}>${pane === 'leave' ? '연결 끊기' : '서버에서 지우기'}</button>${back}</div>`;
      const n = Y.pending(), st = Y.state === 'error' ? '연결을 기다리고 있어요' : Y.state === 'syncing' ? '맞추는 중' : n ? '올릴 기록이 있어요' : '모두 맞춰졌어요', d = extra.devices;
      return `<div class="stat"><img src="${A.stickerSrc(Y.state === 'error' ? 'cloudy' : 'sh1')}" alt=""><div><b>${st}</b><small>${Y.state === 'error' ? esc(Y.error) : `마지막 동기화 ${ago(Y.last)}${n ? `, 남은 기록 ${n}개` : ''}`}</small></div><button class="btn" data-a="y_now" ${Y.state === 'syncing' ? 'disabled' : ''}>지금 맞추기</button></div>${err}
      ${c.mode === 'folder' ? `<h4>폴더</h4><p class="note" style="overflow-wrap:anywhere">${esc(c.folder)}</p><p class="note">다른 PC에서도 같은 폴더를 고르면 연결돼요.</p>` : `<h4>연결된 기기</h4>${d ? d.devices.map(x => `<div class="dev"><div><b>${esc(Y.label(x.id, x.label))}</b><small>${x.id === d.me ? '이 기기' : '마지막 접속 ' + ago(x.seen)}</small></div>${x.id === d.me ? '' : extra.drop === x.id ? `<button class="btn warn" data-a="y_drop" data-k="${x.id}">연결 해제</button>` : `<button class="chip" style="padding:0 14px" data-a="y_ask" data-k="${x.id}">해제</button>`}</div>`).join('') : '<p class="note">불러오는 중</p>'}<div class="chips" style="margin:12px 0"><button class="btn" data-a="y_add" ${dis}>${line('plus')}기기 추가</button></div>
      <h4>더 보기</h4>${row('사진도 동기화', '끄면 이 기기에서 새로 붙인 사진은 다른 기기로 보내지 않아요.', tg('y_photo', !c.noPhotos, '사진도 동기화'))}${row('새 복구 코드', '전에 받은 코드는 더 쓸 수 없게 돼요.', '<button class="chip" style="padding:0 14px" data-a="y_newrec">만들기</button>')}${row('저장 공간', d ? `${size(d.used)} 사용, 최대 ${size(d.limit)}` : '', '')}${row('서버', esc(new URL(c.server).host), '')}`}
      <h4>그만하기</h4><div class="chips"><button class="btn sub" data-a="s_pane" data-k="leave">이 기기 연결 끊기</button>${c.mode === 'folder' ? '' : '<button class="btn sub" data-a="s_pane" data-k="wipe">서버의 기록 지우기</button>'}</div>`;
    },
  };
  const isOpen = () => dlg.open && dlg.classList.contains('set');
  function draw(keep) {
    if (keep && dlg.contains(document.activeElement) && document.activeElement.matches('.sp1 input,.sp1 textarea,.sp1 select')) return;
    const y = keep ? $('.sp1')?.scrollTop : 0;
    dlg.classList.add('set'); A.open(A.head('설정') + `<div class="sn" role="tablist">${TABS.map(t => `<button role="tab" data-a="s_tab" data-k="${t[0]}" aria-selected="${tab === t[0]}">${t[1]}${t[0] === 'update' && ['ready', 'available'].includes(up?.state) ? '<i class="new"></i>' : ''}</button>`).join('')}</div><div class="sp1" role="tabpanel">${P[tab]()}</div>`);
    if (y) $('.sp1').scrollTop = y;
  }
  const load = async () => {
    if (tab === 'back' && N) { extra.backs = await N.backups(); if (isOpen() && tab === 'back') draw(true); }
    if (tab === 'sync' && Y.creds?.mode === 'cloud' && !pane) { const my = ++seen; try { const d = await Y.devices(); if (my !== seen) return; extra.devices = d; } catch { extra.devices ||= null; } if (isOpen() && tab === 'sync' && !pane) draw(true); }
  };
  window.bokslSettings = async (k) => {
    if (A.shut()) return;
    if (N) { prefs = await N.prefs(); info = await N.info(); up = info.update; } if (k && P[k]) tab = k;
    extra = extra.recovery ? extra : {}; pane = ''; draw(); load();
  };
  L.addEventListener('change', () => A.render());
  dlg.addEventListener('close', () => dlg.classList.remove('set'));
  Y.addEventListener('change', () => { if (isOpen() && tab === 'sync' && !pane && !extra.recovery) draw(true); });
  Y.addEventListener('devices', () => { if (isOpen() && tab === 'sync') { if (pane === 'add') { pane = ''; toast('새 기기가 연결됐어요'); } load(); } });
  const pref = async p => { prefs = await N.setPrefs(p); window.bokslThrough = prefs.through; draw(); };
  const grab = () => { for (const [id, k] of [['dn', 'name'], ['jc', 'code'], ['sv', 'server']]) if ($('#' + id)) extra[k] = $('#' + id).value; };
  const busy = async f => { const rc = $('#rc')?.value; grab(); extra.err = ''; extra.busy = true; draw(); try { await f(rc); extra.busy = false; } catch (e) { extra.busy = false; extra.err = e.message; } draw(); load(); };
  const backupNow = async tag => { if (A.shut()) return; A.keepNow(); await B.settle(); const ids = await N.photoMissing(await B.photoIds()); for (const id of ids) await N.photoSave(id, await B.sealPhoto(id, await B.photoBytes(id))); await N.backup(tag, await B.sealText(JSON.stringify(B.dump()))); };
  if (N) B.backup = backupNow;
  Object.assign(A.ACT, {
    s_tab: t => { tab = t.dataset.k; pane = ''; extra = extra.recovery ? extra : {}; draw(); load(); $('.sn [aria-selected=true]').scrollIntoView({ inline: 'center', block: 'nearest' }); },
    s_pane: t => { grab(); extra.err = ''; extra.drop = ''; pane = t.dataset.k || ''; draw(); load(); },
    s_skin: t => { A.setLook({ skin: t.dataset.k }); draw(true); }, s_font: t => { A.setLook({ font: t.dataset.k }); draw(true); document.fonts.load(`20px '${t.dataset.k}'`).then(A.fit); }, s_bar: t => { A.setLook({ bar: t.dataset.k }); draw(true); },
    s_paper: t => { A.patch('meta', 'settings', { paper: t.dataset.k }); A.render(); draw(true); },
    s_home: t => { A.LS.set('bokslSpread', t.dataset.k === 'day' ? 1 : 0); A.home(); draw(true); },
    s_turn: () => { localStorage.setItem('bokslTurn', Turn.on() ? '0' : '1'); draw(true); },
    s_own: () => { const s = A.look(); if (A.own()) localStorage.removeItem('bokslLook'); else A.LS.set('bokslLook', { skin: s.skin, font: s.font, bar: s.bar }); A.render(); draw(true); },
    s_size: t => { if (t.dataset.k === 'center') N.center(); else N.size(...t.dataset.k.split(',').map(Number)); }, s_try: () => N.notifyTest(), s_quit: async () => { await B.drain(); N.quit(); },
    l_copy: async () => { try { await navigator.clipboard.writeText(extra.lcode); toast('복사했어요'); } catch { toast('코드를 길게 눌러 복사해 주세요'); } }, l_file: () => A.downloads().save({ filename: '복슬-잠금-복구코드.txt', data: extra.lcode }).then(() => toast('저장했어요')).catch(() => {}),
    ...Object.fromEntries(['onTop', 'through', 'closeToTray', 'autostart'].map(k => ['p_' + k, () => pref({ [k]: !prefs[k] })])), p_rem: () => pref({ reminder: prefs.reminder ? '' : '21:00' }),
    u_check: () => N.checkUpdate(), u_get: () => N.download(), u_now: () => installNow(),
    y_now: () => Y.now(), y_add: () => busy(async () => { extra.invite = await Y.invite(); pane = 'add'; }), y_create: () => busy(async () => { extra.recovery = await Y.create(extra.name, extra.server); pane = ''; }),
    y_join: () => busy(async () => { await Y.join(extra.code, extra.name, extra.server); pane = ''; toast('연결했어요. 기록을 합쳤어요'); }), y_rec: () => busy(async rc => { await Y.recover(rc, extra.name, extra.server); pane = ''; toast('일기를 되찾았어요'); }),
    y_folder: () => busy(async () => { const f = await N.pickFolder(); if (f) await Y.useFolder(f, info.host); }), y_leave: () => busy(async () => { if (Y.creds.mode === 'cloud') await Y.removeDevice(Y.creds.device); else await Y.forget(); pane = ''; }), y_wipe: () => busy(async () => { await Y.wipe(); pane = ''; toast('서버의 기록을 지웠어요'); }),
    y_ask: t => { extra.drop = t.dataset.k; draw(true); }, y_drop: t => busy(async () => { await Y.removeDevice(t.dataset.k); toast('기기 연결을 해제했어요'); }), y_newrec: () => busy(async () => { extra.recovery = await Y.newRecovery(); }),
    y_copy: async t => { try { await navigator.clipboard.writeText(extra[t.dataset.k]); toast('복사했어요'); } catch { toast('코드를 길게 눌러 복사해 주세요'); } }, y_file: () => A.downloads().save({ filename: '복슬-복구코드.txt', data: extra.recovery }).then(() => toast('저장했어요')).catch(() => {}),
    y_kept: () => { extra.recovery = ''; draw(); load(); }, y_photo: async () => { await Y.setPhotos(!!Y.creds.noPhotos); draw(true); },
    b_save: async () => { try { A.keepNow(); await A.downloads().save({ filename: `boksl-${A.today()}.json`, data: await B.sealText(JSON.stringify(await B.full())) }); toast('백업 파일을 저장했어요'); } catch { toast('저장하지 않았어요'); } }, b_load: () => $('#restore').click(),
    b_now: async () => { await backupNow('manual'); toast('백업했어요'); load(); }, b_dir: () => N.openBackups(),
    b_back: async t => { try { await backupNow('before-restore'); await A.restore(await N.readBackup(t.dataset.k), async text => { const o = {}; for (const id of new Set(text.match(/"p[\w-]{16}"/g)?.map(x => x.slice(1, -1)) || [])) if (!B.hasPhoto(id)) { const u = await B.openPhoto(id, await N.photoRead(id)); if (u) o[id] = { type: 'image/jpeg', b64: B.core.b64(u) }; } await B.addPhotos(o); }); dlg.close(); } catch (e) { if (!e?.cancel) toast('이 백업은 읽을 수 없어요'); } },
    x_erase: async () => { if (N) await backupNow('manual').catch(() => {}); localStorage.removeItem('bokslLook'); await B.erase(); },
  });
  dlg.addEventListener('change', e => { const k = e.target.dataset.pref; if (!k) return; const v = e.target.value; e.target.blur(); if (k === 'reminder' && !v) return; pref({ [k]: ['zoom', 'opacity', 'keep'].includes(k) ? +v : v }); });

  /* 잠금 화면의 입력: 앱의 다른 폼 처리에 섞이지 않게 여기서 끝냄 */
  dlg.addEventListener('submit', async e => {
    const f = e.target.dataset.lk; if (!f) return; e.preventDefault(); e.stopPropagation(); if (extra.busy) return;
    const v = id => $('#' + id)?.value || '', old = v('l0'), a = v('l1'), b = v('l2'), last = v('l4');
    extra.err = ''; extra.busy = true; draw();
    try {
      if (f === 'make' || f === 'pw') { if ([...a].length < 4) throw Error('암호는 4자 이상으로 해 주세요'); if (a !== b) throw Error('두 암호가 달라요'); }
      if (['on', 'renew'].includes(f) && last.toUpperCase() !== extra.lcode.slice(-4)) throw Error('마지막 4자가 달라요. 적어 둔 코드를 확인해 주세요');
      if (f === 'make') { extra.lpass = a; extra.lcode = B.core.newLockCode(); extra.lnew = false; }
      if (f === 'on') { await L.enable(extra.lpass, extra.lcode); extra = {}; pane = ''; toast('이제 일기가 잠겨요'); }
      if (f === 'pw') { await L.change(old, a); pane = ''; toast('암호를 바꿨어요'); }
      if (f === 'code') { await L.unwrap(old); extra.lpass = old; extra.lcode = B.core.newLockCode(); extra.lnew = true; }
      if (f === 'renew') { await L.newCode(extra.lpass, extra.lcode); extra = {}; pane = ''; toast('복구 코드를 바꿨어요'); }
      if (f === 'off') { await L.disable(old); pane = ''; toast('잠금을 껐어요'); }
    } catch (x) { extra.err = x.message; }
    extra.busy = false; draw(); $('.sp1 input')?.focus();
  });
  dlg.addEventListener('close', () => { if (extra.lpass) { extra = {}; pane = ''; } });
  dlg.addEventListener('change', e => { if ('lidle' in e.target.dataset) L.setIdle(+e.target.value); });
  /* 잠긴 백업 열기: 이 기기의 열쇠로 안 열리면 복구 코드를 물어봄 */
  window.bokslOpenBackup = async text => {
    try { return await B.openText(text); } catch (e) { if (!e.need) throw e; }
    return new Promise((ok, no) => {
      dlg.classList.remove('set'); A.open(A.head('잠긴 백업이에요') + `<p class="note">백업을 만든 기기의 잠금 복구 코드를 넣어 주세요.</p><form data-bk><input id="bk" class="fld" style="width:100%;text-transform:uppercase;font:700 18px ui-monospace,Consolas,monospace" maxlength="40" autocomplete="off" aria-label="잠금 복구 코드"><p class="note bad" role="alert"></p><button class="btn">열기</button></form>`); $('#bk').focus();
      const bye = () => no({ cancel: true }); dlg.addEventListener('close', bye, { once: true });
      $('[data-bk]').onsubmit = async e => { e.preventDefault(); e.stopPropagation(); try { const t = await B.openText(text, $('#bk').value); dlg.removeEventListener('close', bye); ok(t); } catch (x) { $('[data-bk] .bad').textContent = x.message; } };
    });
  };

  /* ───────── 업데이트: 쓰는 중이면 기다렸다가 저장, 백업, 설치, 다시 실행 ───────── */
  let lastKey = Date.now(), later = false, count = null, going = false;
  for (const e of ['keydown', 'pointerdown', 'input']) addEventListener(e, () => { lastKey = Date.now(); }, true);
  const bar = h => { let b = $('#up'); if (!h) return b?.remove(); if (!b) { b = document.createElement('div'); b.id = 'up'; b.setAttribute('role', 'status'); document.body.append(b); } b.innerHTML = h; };
  async function installNow() { if (going) return; going = true; bar('저장하고 새 버전을 설치하는 중이에요'); if (document.activeElement?.blur) document.activeElement.blur(); A.keepNow(); await A.flushAll(); try { await backupNow('before-update'); await Promise.race([Y.now(), new Promise(r => setTimeout(r, 4000))]); } catch {} N.install(); setTimeout(() => { going = false; bar(''); }, 60000); }
  const quietly = async f => { extra.busy = 1; draw(true); try { await f(); } catch (e) { toast(e.message); } extra.busy = 0; if (isOpen() && tab === 'noti') draw(true); };
  Object.assign(A.ACT, { q_on: () => quietly(() => window.bokslNudge.conf().on ? window.bokslNudge.off() : window.bokslNudge.on()), q_names: () => quietly(() => window.bokslNudge.setNames(!window.bokslNudge.conf().names)), q_try: () => window.bokslNudge.test().catch(e => toast(e.message)) });
  document.addEventListener('change', e => { if (e.target.matches('[data-qtime]')) { const v = e.target.value; e.target.blur(); quietly(() => window.bokslNudge.setTime(v)); } });
  navigator.serviceWorker?.addEventListener('message', e => { if (e.data === 'today' && !A.shut()) A.home(); });
  A.ACT.u_later = () => { later = true; count = null; bar(''); toast('앱을 끝낼 때 설치할게요'); };
  if (N) {
    N.on((k, v) => { if (k === 'settings') window.bokslSettings(v); if (k === 'quit') B.drain().then(() => N.quit()); if (k === 'today') A.home(); if (k === 'update') { up = v; if (isOpen() && tab === 'update') draw(true); if (v.state === 'available' && !later) bar(`새 버전 ${esc(v.version)}이 나왔어요 <button class="btn" data-a="u_get">설치하기</button><button class="btn sub" data-a="u_later">나중에</button>`); if (v.state === 'downloading') bar(''); if (v.state === 'ready') { later = false; count = null; } } });
    N.info().then(i => { info = i; up ||= i.update; }); N.prefs().then(p => { prefs = p; });
    setInterval(() => {
      if (up?.state !== 'ready' || later || going) return;
      if (count === null) { if (Date.now() - lastKey < 20000 && !document.hidden) return; count = document.hidden ? 1 : 15; }
      if (Date.now() - lastKey < 1000 && A.typing()) { count = null; return bar(''); }
      if (--count <= 0) return installNow();
      bar(`새 버전 ${esc(up.version)}: ${count}초 뒤 다시 열려요 <button class="btn" data-a="u_now">지금</button><button class="btn sub" data-a="u_later">나중에</button>`);
    }, 1000);
    const daily = async () => { const l = (await N.backups()).filter(b => b.tag === 'auto'), d = new Date(), t = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`; if (!l[0]?.at.startsWith(t) && B.docs.size) await backupNow('auto'); };
    setTimeout(() => daily().catch(() => {}), 9000); setInterval(() => daily().catch(() => {}), 36e5);
  }
  /* QR 코드로 들어온 휴대폰 */
  if (B.invited) setTimeout(async () => { await L.opened; await A.wait(400); await window.bokslSettings('sync'); if (Y.creds) return toast('이 기기는 이미 연결돼 있어요'); extra.code = B.invited.replace(/(.{4})(?=.)/g, '$1-'); pane = 'join'; draw(); }, 2600);
}
