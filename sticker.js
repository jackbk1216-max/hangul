// ===== 📒 스티커북: 열심히 하면 스티커가 모여요 (글자·노래·출석·구구단 …) =====
(function () {
  const n = o => Object.keys(o || {}).length;
  const hero = () => !!T.hud; // 아이언맨 모드면 영웅 스티커
  const CAT = [
    { id: 'l1', e: '🌟', h: '⚡', name: '첫 글자', how: '글자를 1개 써요', t: () => doneCount() >= 1 },
    { id: 'l10', e: '🍀', h: '🔧', name: '글자 10개', how: '글자를 10개 써요', t: () => doneCount() >= 10 },
    { id: 'l30', e: '🌈', h: '🛡️', name: '글자 30개', how: '글자를 30개 써요', t: () => doneCount() >= 30 },
    { id: 'l60', e: '👑', h: '🦾', name: '글자 60개', how: '글자를 60개 써요', t: () => doneCount() >= 60 },
    { id: 'l100', e: '🏆', h: '🏆', name: '글자 100개', how: '글자를 100개 써요', t: () => doneCount() >= 100 },
    { id: 'h1', e: '💖', h: '🎯', name: '오늘의 목표', how: '오늘의 목표를 한 번 이뤄요', t: () => (save.hearts || 0) >= 1 || (save.missions || 0) >= 1 },
    { id: 'h5', e: '💝', h: '🎖️', name: '목표 5번', how: '오늘의 목표를 5번 이뤄요', t: () => (save.hearts || 0) >= 5 || (save.missions || 0) >= 5 },
    { id: 's3', e: '🔥', h: '🔥', name: '3일 연속', how: '3일 연속으로 와요', t: () => streakDays() >= 3 },
    { id: 's7', e: '☀️', h: '☀️', name: '7일 연속', how: '7일 연속으로 와요', t: () => streakDays() >= 7 },
    { id: 's14', e: '🌙', h: '🌙', name: '14일 연속', how: '14일 연속으로 와요', t: () => streakDays() >= 14 },
    { id: 'pf', e: '💎', h: '💎', name: '완벽해요', how: '틀리지 않고 한 글자를 끝내요', t: () => typeof countPerfect === 'function' && countPerfect() >= 1 },
    { id: 'fr5', e: '🤝', h: '🤝', name: '친구 5명', how: '친구를 5명 모아요', t: () => (typeof CHAR_LIST !== 'undefined' && typeof charUnlocked === 'function') ? CHAR_LIST.filter(o => charUnlocked(o.id)).length >= 5 : false },
    { id: 'sk', e: '🎤', h: '🎤', name: '자음 노래', how: '자음 노래를 끝까지 불러요', t: () => (save.songs || {}).ko > 0 },
    { id: 'sv', e: '🌈', h: '🌈', name: '모음 노래', how: '모음 노래를 끝까지 불러요', t: () => (save.songs || {}).kov > 0 },
    { id: 'pq', e: '🖼️', h: '🖼️', name: '영어 그림 박사', how: '영어 그림 퀴즈를 통과해요', t: () => (save.songs || {}).picq > 0 },
    { id: 'df', e: '🦁', h: '🦁', name: '용감한 도전', how: '글자 쓰기 난이도를 어려움으로 바꿔요', t: () => save.diff === 'hard' },
    { id: 'se', e: '🔤', h: '🔤', name: 'ABC 노래', how: 'ABC 노래를 끝까지 불러요', t: () => (save.songs || {}).en > 0 },
    { id: 'sn', e: '🔢', h: '🔢', name: '숫자 노래', how: '숫자 노래를 끝까지 불러요', t: () => (save.songs || {}).num > 0 },
    { id: 'g1', e: '🎵', h: '🎵', name: '구구단 노래 1', how: '구구단 노래를 한 단 불러요', t: () => n(save.gugu && save.gugu.sung) >= 1 },
    { id: 'g4', e: '🎶', h: '🎶', name: '구구단 노래 4', how: '구구단 노래를 네 단 불러요', t: () => n(save.gugu && save.gugu.sung) >= 4 },
    { id: 'g8', e: '🎼', h: '🎼', name: '구구단 가수', how: '구구단 노래를 여덟 단 모두 불러요', t: () => n(save.gugu && save.gugu.sung) >= 8 },
    { id: 'gq', e: '✖️', h: '✖️', name: '구구단 통과', how: '구구단 퀴즈를 한 단 통과해요', t: () => n(save.doneGugu) >= 1 },
    { id: 'gm', e: '🧮', h: '🧮', name: '구구단 박사', how: '구구단 퀴즈를 모두 통과해요', t: () => n(save.doneGugu) >= 9 },
    { id: 'ex', e: '➕', h: '📖', name: '더하기·단어', how: hero() ? '단어 공부를 한 번 해요' : '더하기 빼기를 한 번 해요', t: () => n(save.doneCalc) >= 1 || n(save.doneWord) >= 1 },
    { id: 'hs', tp: 1, e: '🔍', h: '🔍', name: '숨바꼭질 왕', how: '숨은 친구 3명을 하루에 모두 찾아요', t: () => (save.hideWin || 0) >= 1 },
    { id: 'we5', e: '🔤', h: '🔤', name: '영어 단어 5', how: '단어 모험에서 영어 단어 5칸을 끝내요', t: () => wgN('en') >= 5 },
    { id: 'we13', e: '🍎', h: '🍎', name: '영어 단어 13', how: '단어 모험에서 영어 단어 13칸을 끝내요', t: () => wgN('en') >= 13 },
    { id: 'we26', e: '🎓', h: '🎓', name: '영어 단어 박사', how: '단어 모험에서 A~Z를 모두 끝내요', t: () => wgN('en') >= 26 },
    { id: 'wk5', hero: 1, e: '📖', h: '📖', name: '한글 낱말 5', how: '단어 모험에서 한글 5칸을 끝내요', t: () => wgN('ko') >= 5 },
    { id: 'wk10', hero: 1, e: '🏅', h: '🏅', name: '한글 낱말 박사', how: '단어 모험에서 한글 10칸을 모두 끝내요', t: () => wgN('ko') >= 10 },
    { id: 'wgd', e: '✨', h: '✨', name: '황금 카드 5', how: '틀리지 않고 5칸을 끝내요', t: () => ['en', 'ko'].reduce((a, l) => a + Object.keys(((save.wg || {})[l] || {}).gold || {}).length, 0) >= 5 },
    { id: 'wgb', e: '👑', h: '👑', name: '단어 보스', how: '단어 모험 보스전에서 이겨요', t: () => Object.keys((save.wg || {}).boss || {}).length >= 1 },
    { id: 'bp10', e: '🎈', h: '🎈', name: '풍선 10개', how: '풍선을 10개 터뜨려요', t: () => balN() >= 10 },
    { id: 'bp50', e: '🎉', h: '🎉', name: '풍선 50개', how: '풍선을 50개 터뜨려요', t: () => balN() >= 50 },
    { id: 'bp100', e: '🏆', h: '🏆', name: '풍선 대장', how: '풍선을 100개 터뜨려요', t: () => balN() >= 100 },
    { id: 'bpf', e: '💯', h: '💯', name: '풍선 만점', how: '풍선 게임에서 10문제를 모두 맞혀요', t: () => ((save.bal || {}).perfect || 0) >= 1 },
    { id: 'wgn', e: '📅', h: '📅', name: '오늘의 단어 3', how: '오늘의 단어를 3번 해요', t: () => ((save.wg || {}).dayN || 0) >= 3 },
  ].filter(s => !s.hero || (typeof hero === 'function' && hero()));
  const balN = () => (save.bal || {}).popped || 0;
  const wgN = l => Object.keys((((save.wg || {})[l]) || {}).best || {}).length;
  const got = () => { save.stk = save.stk || {}; return save.stk; };
  const em = s => hero() ? s.h : s.e;

  function check() {
    try {
      const g = got(), fresh = [];
      CAT.forEach(s => { if (!g[s.id] && s.t()) { g[s.id] = 1; fresh.push(s); } });
      if (fresh.length) {
        persist();
        fresh.slice(0, 3).forEach((s, k) => setTimeout(() => { toast(`📒 새 스티커! ${em(s)} ${s.name}`); try { Sound.play('ting', 3); } catch (e) { } }, 1200 + k * 3300));
        if (fresh.length > 3) setTimeout(() => toast(`📒 스티커 ${fresh.length - 3}개가 더 모였어요!`), 1200 + 3 * 3300);
      }
      chip();
    } catch (e) { }
  }
  function chip() {
    const st = document.querySelector('#map .stats'); if (!st) return;
    let c = document.getElementById('stickerChip');
    if (!c) { c = document.createElement('button'); c.id = 'stickerChip'; c.className = 'stickerchip'; c.setAttribute('aria-label', '스티커북'); c.onclick = () => { Sound.play('tap'); book(); }; st.appendChild(c); }
    c.textContent = `📒${Object.keys(got()).length}`;
  }
  function book() {
    const g = got(), total = CAT.length, have = CAT.filter(s => g[s.id]).length;
    openModal(`<h1>📒 스티커북 <small style="font-size:.55em;opacity:.7">${have} / ${total}</small></h1>
      <div class="stkgrid">${CAT.map(s => g[s.id] ? `<div class="stk on"><i>${em(s)}</i><b>${s.name}</b></div>` : `<div class="stk"><i>🔒</i><b>${s.name}</b><small>${s.how}</small></div>`).join('')}</div>
      <div class="row"><button class="bigbtn" id="stkClose" style="background:linear-gradient(180deg,#c9a7ff,#9b6bff);box-shadow:0 8px 0 #6f45c9;font-size:.8em">닫기</button></div>`);
    $('#stkClose').onclick = () => { Sound.play('tap'); closeModal(); };
    Sound.speak(have >= total ? '스티커를 모두 모았어요! 대단해요!' : `스티커가 ${have}개 모였어요!`, 1.25, .95);
  }

  // 지도가 다시 그려질 때·진행 상황이 바뀔 때마다 새 스티커를 확인해요
  const _rm = window.renderMap, _cp = window.checkProgress;
  if (typeof _rm === 'function') window.renderMap = function () { const r = _rm.apply(this, arguments); check(); return r; };
  if (typeof _cp === 'function') window.checkProgress = function () { const r = _cp.apply(this, arguments); check(); return r; };
  window.openStickerBook = book; window.stickerCheck = check;
  setTimeout(check, 400);
})();
