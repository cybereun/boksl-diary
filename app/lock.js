// 잠금 화면과 자동 잠금
{
  const A = window.bokslApp, L = window.boksl.lock, N = window.boksl.native, { $, esc } = A;
  let step = 'pass', err = '', busy = false;
  const pw = (id, ph, ac) => `<input id="${id}" type="password" maxlength="64" placeholder="${ph}" aria-label="${ph}" autocomplete="${ac}">`;
  const body = {
    pass: () => `${pw('k0', '암호', 'current-password')}<button class="go">${busy ? '여는 중' : '열기'}</button><button type="button" class="lkb" data-lk="code">암호를 잊었어요</button>`,
    code: () => `<b>복구 코드로 열기</b><input id="k3" maxlength="40" placeholder="복구 코드 24자" aria-label="복구 코드" autocomplete="off" autocapitalize="characters">${pw('k1', '새 암호 (4자 이상)', 'new-password')}${pw('k2', '새 암호 한 번 더', 'new-password')}<button class="go">${busy ? '여는 중' : '새 암호로 열기'}</button><button type="button" class="lkb" data-lk="pass">뒤로</button><button type="button" class="lkb" data-lk="gone">코드도 없어요</button>`,
    gone: () => `<b>처음부터 다시 쓰기</b><p>암호와 복구 코드가 없으면 이 기기의 일기는 열 수 없어요. 동기화를 켰다면 다른 기기의 일기는 그대로 있고, 새로 시작한 뒤 다시 연결할 수 있어요.</p><button type="button" class="go" data-lk="erase">이 기기의 일기를 지우고 새로 시작</button><button type="button" class="lkb" data-lk="code">뒤로</button>`,
  };
  function draw(focus = true) {
    const f = $('#cover .lk'); if (!f) return; const keep = ['k3', 'k1', 'k2'].map(i => [i, $('#' + i)?.value]);
    f.innerHTML = body[step]() + (err ? `<p class="er" role="alert">${esc(err)}</p>` : ''); f.dataset.step = step; if (step === 'code') for (const [i, v] of keep) if (v && $('#' + i)) $('#' + i).value = v;
    if (focus) $('input', f)?.focus({ preventScroll: true });
  }
  window.bokslLockScreen = () => {
    A.cover(''); const c = $('#cover'), f = document.createElement('form'); c.classList.add('locked'); f.className = 'lk'; $('.cb', c).append(f); step = 'pass'; draw();
    f.onclick = e => { e.stopPropagation(); const k = e.target.closest('[data-lk]')?.dataset.lk; if (!k || busy) return; if (k === 'erase') return window.boksl.erase(); step = k; err = ''; draw(); };
    f.onkeydown = e => e.stopPropagation();
    f.onsubmit = async e => {
      e.preventDefault(); e.stopPropagation(); if (busy) return; const v = i => $('#' + i)?.value || '', p = v('k0'), n = v('k1'), code = v('k3'); if (step === 'pass' && !p) return;
      if (step === 'code' && n !== v('k2')) { err = '두 암호가 달라요'; return draw(); }
      busy = true; err = ''; draw(false);
      try { if (step === 'pass') await L.open(p); else await L.recover(code, n); f.remove(); c.classList.remove('locked'); } catch (x) { err = x.message; }
      busy = false; draw();
    };
  };
  /* 자리를 비우면 잠그기 */
  let last = Date.now(), going = false, pick = 0;
  const on = () => L.state === 'open';
  const go = () => { if (!on() || going) return; going = true; if (A.dlg.open) A.dlg.close(); document.documentElement.classList.add('veil'); L.now(); };
  const check = () => { if (on() && L.idle > 0 && Date.now() - last > L.idle * 6e4) go(); };
  for (const e of ['pointerdown', 'pointermove', 'keydown', 'input', 'wheel', 'touchstart']) addEventListener(e, () => { check(); if (!going) last = Date.now(); }, { capture: true, passive: true });
  setInterval(check, 5000);
  for (const i of ['photo', 'restore']) $('#' + i).addEventListener('click', () => { pick = Date.now(); });   // 사진을 고르러 나간 동안은 잠그지 않음
  const away = () => { if (on() && L.idle === 0 && Date.now() - pick > 18e4) go(); };
  document.addEventListener('visibilitychange', () => {
    if (!on()) return; if (document.hidden) { if (!N) document.documentElement.classList.add('veil'); away(); } else { check(); if (!going) document.documentElement.classList.remove('veil'); }   // 앱 전환 화면에 일기가 비치지 않게
  });
  N?.on(k => { if (k === 'lock') go(); if (k === 'away') away(); });
}
