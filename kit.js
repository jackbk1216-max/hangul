// ===== 공용 퀴즈 엔진 (더하기·빼기 / 단어 공부에서 같이 써요) =====
// app.js 다음에 불러와요. 문제 열 개를 내고, 콤보·시간·틀린 문제 저장·별·보너스 친구까지 맡아요.
const Kit = (function () {
  let session = 0;
  const btn = c => c === 'blue' ? 'style="background:linear-gradient(180deg,#8fd8ff,#5a8dff);box-shadow:0 8px 0 #3d63c9"' : c === 'green' ? 'style="background:linear-gradient(180deg,#8be8a8,#2fcf8a);box-shadow:0 8px 0 #1a8f5a"' : c === 'purple' ? 'style="background:linear-gradient(180deg,#c9a7ff,#9b6bff);box-shadow:0 8px 0 #6f45c9"' : '';
  const stars = s => '⭐'.repeat(s || 0) + '☆'.repeat(3 - (s || 0));
  const toMap = () => { if (cur !== 'map') show('map'); };
  const wait = ms => new Promise(r => setTimeout(r, ms));

  // o: { items, bodyHtml(it), options(it)→[{html,correct}], present?(it,bodyEl,alive)→Promise, speakQ?(it), speakA?(it,timeout),
  //      keyOf?(it), wrong?(저장 객체), level(-1=연습), bestStore?({best:{}}), boss?, timer?, count?, char?, tag?, txt?(글자 보기), cols?, onDone?(pass) }
  function quiz(o) {
    const items = o.items;
    if (!items.length) { toMap(); openModal('<h1>🔁 틀린 문제</h1><p>틀린 문제가 없어요! 👏</p><div class="row"><button class="bigbtn" id="kOk">좋아요</button></div>'); $('#kOk').onclick = () => { Sound.play('tap'); closeModal(); }; return; }
    toMap(); const my = ++session;
    const Q = { i: 0, ok: 0, combo: 0, best: 0 };
    next();
    function next() {
      if (session !== my) return;
      if (Q.i >= items.length) return end();
      const it = items[Q.i], opts = shuffle(o.options(it));
      let done = false, timer = null, ready = false;
      openModal(`<div class="gqtop"><span>${o.tag ? o.tag + ' · ' : ''}문제 ${Q.i + 1} / ${items.length}</span><span class="gcombo">${Q.combo >= 2 ? '🔥 콤보 ×' + Q.combo : ''}</span></div>
        ${o.char ? `<div class="qchar" id="qChar">${Art.html(o.char, 0, 60)}</div>` : ''}
        ${o.timer ? `<div class="gtimer"><i id="kTimer" style="animation-duration:${o.timer}s;animation-play-state:paused"></i></div>` : ''}
        <div id="qBody">${o.bodyHtml(it)}</div>
        <div class="qopts${o.cols === 3 ? ' c3' : ''}" id="qOpts" style="visibility:hidden">${opts.map((p, k) => `<button class="qopt${o.txt ? ' txt' : ''}" data-k="${k}">${p.html}</button>`).join('')}</div>
        <div class="row" style="margin-top:6px"><button class="bigbtn" id="kHear" ${btn('blue')} style="font-size:.6em">🔊 다시 듣기</button><button class="bigbtn" id="kStop" ${btn('purple')} style="font-size:.6em">그만하기</button></div>`);
      const alive = () => session === my && !done;
      const show_ = () => {
        if (!alive()) return; ready = true;
        $('#qOpts').style.visibility = 'visible';
        const tm = $('#kTimer'); if (tm) tm.style.animationPlayState = 'running';
        if (o.timer) timer = setTimeout(() => settle(-1, true), o.timer * 1000);
        if (o.speakQ) o.speakQ(it);
      };
      if (o.present) o.present(it, $('#qBody'), alive).then(show_); else setTimeout(show_, 250);
      $('#kHear').onclick = () => { Sound.play('tap'); if (o.speakQ) o.speakQ(it); };
      $('#kStop').onclick = () => { Sound.play('tap'); session++; clearTimeout(timer); closeModal(); };
      const settle = (k, timeout) => {
        if (done || !ready) return; done = true; clearTimeout(timer);
        const tm = $('#kTimer'); if (tm) tm.style.animationPlayState = 'paused';
        const good = k >= 0 && opts[k].correct;
        document.querySelectorAll('#qOpts .qopt').forEach((b, j) => { b.disabled = true; if (opts[j].correct) b.classList.add('right'); else if (j === k) b.classList.add('wrong'); });
        const ch = $('#qChar'); if (ch) ch.classList.add(good ? 'cheer' : 'oops');
        const w = o.wrong, id = o.keyOf ? o.keyOf(it) : null;
        if (good) {
          Q.ok++; Q.combo++; Q.best = Math.max(Q.best, Q.combo);
          Sound.play(FX.sfxOk || 'ting', Q.combo); confetti(12 + Q.combo * 3); praise();
          if (w && id && w[id]) { w[id]--; if (w[id] <= 0) delete w[id]; persist(); }
        } else {
          Q.combo = 0; Sound.play('soft');
          if (w && id) { w[id] = (w[id] || 0) + 1; persist(); }
          if (o.speakA) Sound.speak(o.speakA(it, timeout), 1.2, .9);
        }
        setTimeout(() => { Q.i++; next(); }, good ? 1100 : 2400);
      };
      document.querySelectorAll('#qOpts .qopt').forEach((b, j) => b.onclick = () => settle(j, false));
    }
    function end() {
      session++;
      const total = items.length, pct = Q.ok / total, st = pct >= .9 ? 3 : pct >= .7 ? 2 : 1, pass = pct >= .7;
      let extra = '', friend = null;
      if (o.level >= 0) {
        const bs = o.bestStore; if (bs && st > (bs.best[o.level] || 0)) bs.best[o.level] = st;
        if (pass) {
          const first = !DN()[o.level];
          DN()[o.level] = { perfect: Q.ok === total || !!(DN()[o.level] && DN()[o.level].perfect) };
          if (!save.log) save.log = {}; save.log[dayKey()] = (save.log[dayKey()] || 0) + 1;
          friend = awardFriend(); persist(); checkProgress();
          extra = first ? '<p style="color:#e0489e">✨ 새로 통과했어요! ✨</p>' : '';
        } else persist();
      }
      Sound.play(pass ? 'fanfare' : 'soft'); if (pass) confetti(st === 3 ? 120 : 70);
      toMap();
      openModal(`<h1>${o.boss ? (pass ? '도전 성공!' : '아쉬워요!') : (pass ? '통과!' : '조금 더!')}</h1>
        <div class="starrow">${'⭐'.repeat(st).split('').map((s, k) => `<span style="animation-delay:${.1 + k * .25}s">${s}</span>`).join('')}</div>
        <p><b>${Q.ok} / ${total}</b> 맞혔어요!${Q.best >= 3 ? `<br>🔥 최고 콤보 ×${Q.best}` : ''}</p>${extra}
        ${friend ? `<div class="bonus"><div class="bt">🎁 보너스 친구!</div>${Art.html(friend, 0, 90)}<b>${friend.name}</b></div>` : ''}
        <div class="row">${o.level >= 0 && !o.boss ? '<button class="bigbtn" id="kAgain">다시 🎯</button>' : ''}<button class="bigbtn" id="kDone" ${btn('blue')}>${o.level >= 0 ? '지도 🗺️' : '확인'}</button></div>`);
      if (pass) setTimeout(() => praise(null, st === 3 ? 'best' : 'good'), 500);
      const ag = $('#kAgain'); if (ag) ag.onclick = () => { Sound.play('tap'); (o.again || (() => quiz(o)))(); };
      $('#kDone').onclick = () => { Sound.play('tap'); closeModal(); if (o.onDone) return o.onDone(pass); if (o.level >= 0 && pass) chain(o.level, () => renderMap()); else renderMap(); };
    }
  }

  // 연습 결과 화면(풍선 등): 별 + 맞힌 수
  function result(o) { // {ok,total,title,again,done}
    const pct = o.ok / o.total, st = pct >= .9 ? 3 : pct >= .6 ? 2 : 1;
    Sound.play(pct >= .6 ? 'fanfare' : 'soft'); if (pct >= .6) confetti(80);
    toMap();
    openModal(`<h1>${o.title || '끝!'}</h1><div class="starrow">${'⭐'.repeat(st).split('').map((s, k) => `<span style="animation-delay:${.1 + k * .25}s">${s}</span>`).join('')}</div>
      <p><b>${o.ok} / ${o.total}</b> 맞혔어요!</p><div class="row">${o.again ? '<button class="bigbtn" id="kAgain">또 하기 🎈</button>' : ''}<button class="bigbtn" id="kDone" ${btn('blue')}>확인</button></div>`);
    const ag = $('#kAgain'); if (ag) ag.onclick = () => { Sound.play('tap'); o.again(); };
    $('#kDone').onclick = () => { Sound.play('tap'); closeModal(); renderMap(); };
  }

  return { quiz, result, btn, stars, toMap, wait, bump: () => ++session, alive: s => session === s, cur: () => session };
})();
