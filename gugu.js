// ===== 구구단 놀이터: 배우기 → 따라 쓰기 → 퀴즈 → 섞어서 도전 (+ 틀린 문제 다시) =====
// app.js 다음에 불러와요. app.js 의 save / openModal / beginWriting / chain 등을 그대로 써요.
(function () {
  const GT = () => T.gugu || {};
  const wrongStore = () => { save.gugu = save.gugu || {}; save.gugu.best = save.gugu.best || {}; save.gugu.wrong = save.gugu.wrong || {}; return save.gugu.wrong; };
  const key = (n, k) => n + 'x' + k;
  // 구구단 읽기: 2×3=6 → "이 삼은 육" / 2×6=12 → "이 육 십이" (곱이 한 자리면 은/는이 붙어요)
  function chant(n, k) {
    const a = sinoNum(n), b = sinoNum(k), p = n * k;
    return p < 10 ? `${a} ${b}${josa(b, '은', '는')} ${sinoNum(p)}` : `${a} ${b} ${sinoNum(p)}`;
  }
  const ask = (n, k) => `${sinoNum(n)} 곱하기 ${sinoNum(k)}${josa(sinoNum(k), '은', '는')}?`;
  const groupViz = (n, k) => `<div class="gviz">${Array.from({ length: k }, () => `<span class="gg">${'<i></i>'.repeat(n)}</span>`).join('')}</div>`;
  const btnStyle = c => c === 'blue' ? 'style="background:linear-gradient(180deg,#8fd8ff,#5a8dff);box-shadow:0 8px 0 #3d63c9"' : c === 'green' ? 'style="background:linear-gradient(180deg,#8be8a8,#2fcf8a);box-shadow:0 8px 0 #1a8f5a"' : c === 'purple' ? 'style="background:linear-gradient(180deg,#c9a7ff,#9b6bff);box-shadow:0 8px 0 #6f45c9"' : '';
  const toMap = () => { if (cur !== 'map') show('map'); };
  const stars = s => '⭐'.repeat(s || 0) + '☆'.repeat(3 - (s || 0));
  let session = 0; // 화면이 바뀌면 이전 자동 재생을 멈추기 위한 번호

  // ---------- 허브: 단 하나를 고르면 나오는 화면 ----------
  function startGugu(i) {
    toMap(); session++;
    if (i === 8) return startBoss();
    const n = i + 2, ch = charOf(i) || DIANA, best = (save.gugu && save.gugu.best && save.gugu.best[i]) || 0, wr = Object.keys(wrongStore()).filter(k => k.split('x')[0] === String(n)).length;
    Sound.play('pop');
    openModal(`<h1>${n}단</h1>${Art.html(ch, 0, 130)}
      <p>${ch.name}${josa(ch.name, '과', '와')} 함께 ${n}단을 해봐요!<br><span class="mini">${DN()[i] ? '✅ 통과했어요 ' : ''}${stars(best)}</span></p>
      <div class="row" style="margin-bottom:8px"><button class="bigbtn" id="gSing" ${btnStyle('purple')}>🎵 노래</button><button class="bigbtn" id="gLearn" ${btnStyle('blue')}>📖 배우기</button><button class="bigbtn" id="gTrace" ${btnStyle('green')}>✏️ 쓰기</button><button class="bigbtn" id="gQuiz">🎯 퀴즈</button></div>
      ${wr ? `<div class="row"><button class="bigbtn" id="gWrong" ${btnStyle('purple')} style="font-size:.8em">🔁 틀린 문제 ${wr}개</button></div>` : ''}
      <p class="mini">퀴즈에서 7개 이상 맞히면 ${n}단 통과!</p>
      <div class="row"><button class="bigbtn" id="gClose" ${btnStyle('purple')} style="font-size:.7em">닫기</button></div>`);
    $('#gSing').onclick = () => { Sound.play('tap'); sing(n, i); };
    $('#gLearn').onclick = () => { Sound.play('tap'); learn(n, i); };
    $('#gTrace').onclick = () => { Sound.play('tap'); closeModal(); trace(n, i, 1); };
    $('#gQuiz').onclick = () => { Sound.play('tap'); quiz({ tables: [n], count: 10, level: i }); };
    const w = $('#gWrong'); if (w) w.onclick = () => { Sound.play('tap'); quiz({ tables: [n], wrongOnly: true, count: 10, level: -1, practice: true }); };
    $('#gClose').onclick = () => { Sound.play('tap'); closeModal(); };
  }

  // ---------- 배우기: 소리로 읽어주며 점 그림으로 보여줘요 ----------
  function learn(n, i) {
    const my = ++session; let k = 1, auto = true;
    function line(k) {
      const p = n * k;
      const hist = Array.from({ length: k - 1 }, (_, j) => `<span>${n} × ${j + 1} = <b>${n * (j + 1)}</b></span>`).join('');
      openModal(`<h1>${n}단 배우기</h1>
        <div class="geq">${n} × ${k} = <b>${p}</b></div>
        <div class="gsay">“${chant(n, k)}”</div>
        ${groupViz(n, k)}
        <div class="ghist">${hist}</div>
        <div class="row" style="margin-top:8px"><button class="bigbtn" id="gPrev" ${btnStyle('blue')} style="font-size:.7em">◀</button><button class="bigbtn" id="gAuto" style="font-size:.7em">${auto ? '⏸ 멈춤' : '▶ 자동'}</button><button class="bigbtn" id="gNext" ${btnStyle('blue')} style="font-size:.7em">▶</button><button class="bigbtn" id="gEnd" ${btnStyle('purple')} style="font-size:.7em">끝</button></div>`);
      Sound.play(FX.sfxOk || 'ting', k);
      Sound.speak(chant(n, k), pitchOf(i), .85, () => { if (session === my && auto) { if (k < 9) setTimeout(() => { if (session === my && auto) { k++; line(k); } }, 500); else finish(); } });
      $('#gPrev').onclick = () => { auto = false; Sound.play('tap'); if (k > 1) k--; line(k); };
      $('#gNext').onclick = () => { auto = false; Sound.play('tap'); if (k < 9) { k++; line(k); } else finish(); };
      $('#gAuto').onclick = () => { auto = !auto; Sound.play('tap'); if (auto) { if (k < 9) { k++; line(k); } else finish(); } else { try { speechSynthesis.cancel(); } catch (e) { } line(k); } };
      $('#gEnd').onclick = () => { Sound.play('tap'); session++; startGugu(i); };
    }
    function finish() {
      session++; Sound.play('fanfare'); confetti(40);
      openModal(`<h1>${n}단 끝!</h1><p>${n}단을 다 들었어요! 🎉<br>이제 쓰기와 퀴즈에 도전해요!</p><div class="row"><button class="bigbtn" id="gBack">${n}단 메뉴로</button></div>`);
      $('#gBack').onclick = () => { Sound.play('tap'); startGugu(i); };
    }
    line(1);
  }

  // ---------- 노래로 배우기: 박자에 맞춰 같이 불러요 (따라 불러요 / 내가 불러요) ----------
  const SCALE = ['C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6', 'E6', 'G6'];
  function sing(n, i, mode0) {
    const my = ++session; let k = 1, mode = mode0 || 'follow', slow = false, playing = true, timers = [], shown = true;
    const ch = charOf(i) || DIANA, bpm = () => slow ? 78 : 104;
    const later = (fn, ms) => { const t = setTimeout(() => { if (session === my) fn(); }, ms); timers.push(t); };
    const clearAll = () => { timers.forEach(clearTimeout); timers = []; try { speechSynthesis.cancel(); } catch (e) { } };
    const quit = fn => { session++; clearAll(); Sound.stopBeat(); fn(); };
    function floatNote(e) { const box = document.querySelector('.gsing'); if (!box) return; const s = document.createElement('span'); s.className = 'gnote'; s.textContent = e || rnd(['🎵', '🎶', '✨', '⭐']); s.style.left = (10 + Math.random() * 80) + '%'; box.appendChild(s); setTimeout(() => s.remove(), 1600); }
    function screen() {
      const dots = Array.from({ length: 9 }, (_, j) => `<i class="${j + 1 < k ? 'on' : j + 1 === k ? 'now' : ''}"></i>`).join('');
      openModal(`<h1>🎵 ${n}단 노래</h1>
        <div class="gsing">
          <div class="gsch">${Art.html(ch, 0, 100)}</div>
          <div class="gsline"><div class="geq" id="gsEq">${n} × ${k} = <b id="gsAns">${mode === 'solo' ? '❓' : n * k}</b></div>
          <div class="gslyr" id="gsLyr"></div></div>
          <div class="gsdots">${dots}</div>
        </div>
        <div class="row" style="margin-top:6px"><button class="bigbtn" id="gsPlay" style="font-size:.8em">${playing ? '⏸ 멈춤' : '▶ 계속'}</button><button class="bigbtn" id="gsMode" ${btnStyle('green')} style="font-size:.8em">${mode === 'solo' ? '🎤 내가 불러요' : '👂 따라 불러요'}</button><button class="bigbtn" id="gsSpd" ${btnStyle('blue')} style="font-size:.8em">${slow ? '🐢 느리게' : '🐇 보통'}</button><button class="bigbtn" id="gsEnd" ${btnStyle('purple')} style="font-size:.8em">끝</button></div>
        <p class="mini">${mode === 'solo' ? '답을 내가 먼저 불러 보세요! 박자에 맞춰 짝!' : '박자에 맞춰 같이 따라 불러요!'}</p>`);
      document.querySelector('.gsch').classList.add('bounce');
      $('#gsPlay').onclick = () => { Sound.play('tap'); playing = !playing; if (playing) { Sound.startBeat(bpm()); verse(); } else { clearAll(); Sound.stopBeat(); screen(); } };
      $('#gsMode').onclick = () => { Sound.play('tap'); mode = mode === 'solo' ? 'follow' : 'solo'; clearAll(); screen(); if (playing) verse(); };
      $('#gsSpd').onclick = () => { Sound.play('tap'); slow = !slow; clearAll(); screen(); if (playing) { Sound.startBeat(bpm()); verse(); } };
      $('#gsEnd').onclick = () => { Sound.play('tap'); quit(() => startGugu(i)); };
      renderLyr(-1);
    }
    function words() { const w = chant(n, k).split(' '); if (mode === 'solo' && !shown) w[w.length - 1] = '?'; return w; }
    function renderLyr(hi) { const el = $('#gsLyr'); if (!el) return; const w = words(); el.innerHTML = w.map((t, j) => `<span class="${j < hi ? 'past' : j === hi ? 'hot' : ''}">${t}</span>`).join(' '); }
    function verse() {
      if (session !== my || !playing) return;
      const w = words(), full = chant(n, k).split(' '), q = full.slice(0, -1).join(' '), ans = full[full.length - 1], rate = slow ? .72 : .95, per = (slow ? 520 : 380);
      shown = mode !== 'solo'; Sound.note(SCALE[k - 1], .6); floatNote();
      const a = $('#gsAns'); if (a) a.textContent = mode === 'solo' ? '❓' : n * k;
      const hl = (from, to, ms0) => { for (let j = from; j < to; j++) later(() => { renderLyr(j); floatNote(); }, ms0 + (j - from) * per); };
      const next = () => later(() => { if (k < 9) { k++; screen(); verse(); } else finish(); }, slow ? 900 : 500);
      if (mode === 'follow') {
        hl(0, w.length, 0);
        Sound.speak(chant(n, k), pitchOf(i), rate, () => { if (session === my && playing) { Sound.note(SCALE[Math.min(8, k)] || 'C6', .4, .3); next(); } });
      } else {
        hl(0, w.length - 1, 0);
        Sound.speak(q, pitchOf(i), rate, () => {
          if (session !== my || !playing) return;
          // 아이가 답을 부를 차례: 박자 두 칸 쉬었다가 정답을 알려줘요
          later(() => {
            const aa = $('#gsAns'); shown = true; if (aa) { aa.textContent = n * k; aa.classList.add('pop'); }
            renderLyr(w.length - 1); Sound.play(FX.sfxOk || 'ting', k); confetti(10); floatNote('🎉');
            Sound.speak(ans, pitchOf(i) + .1, rate, () => { if (session === my && playing) next(); });
          }, slow ? 2400 : 1700);
        });
      }
    }
    function finish() {
      session++; clearAll(); Sound.stopBeat(); Sound.play('fanfare'); confetti(60);
      openModal(`<h1>🎉 ${n}단 노래 끝!</h1><p>${n}단을 끝까지 불렀어요! 멋져요 🎤<br><span class="mini">${mode === 'follow' ? '이번엔 “내가 불러요”로 도전해 볼까요?' : '이제 퀴즈에 도전해 봐요!'}</span></p>
        <div class="row"><button class="bigbtn" id="gsAgain" ${btnStyle('green')}>🎵 또 부르기</button><button class="bigbtn" id="gsSolo" ${btnStyle('blue')}>🎤 내가 불러요</button></div>
        <div class="row"><button class="bigbtn" id="gsBack" ${btnStyle('purple')} style="font-size:.7em">${n}단 메뉴로</button></div>`);
      $('#gsAgain').onclick = () => { Sound.play('tap'); sing(n, i, mode); };
      $('#gsSolo').onclick = () => { Sound.play('tap'); sing(n, i, 'solo'); };
      $('#gsBack').onclick = () => { Sound.play('tap'); startGugu(i); };
    }
    // 시작: 짧은 준비 소리와 함께 박자를 켜요 (화면이 바뀌면 박자도 꺼요)
    const watch = setInterval(() => { if (session !== my) { clearInterval(watch); clearAll(); Sound.stopBeat(); } }, 300);
    screen(); Sound.startBeat(bpm());
    Sound.speak(`${n}단 노래! 하나 둘 셋 시작!`, pitchOf(i), .95, () => { if (session === my && playing) later(verse, 150); });
  }

  // ---------- 따라 쓰기: 답(숫자)을 한 번씩 따라 써요 ----------
  function trace(n, i, k) {
    if (k > 9) {
      Sound.play('fanfare'); confetti(60); toMap();
      openModal(`<h1>✏️ ${n}단 쓰기 끝!</h1><p>답을 모두 썼어요! 대단해요 💖</p><div class="row"><button class="bigbtn" id="gBack">${n}단 메뉴로</button></div>`);
      $('#gBack').onclick = () => { Sound.play('tap'); startGugu(i); };
      return;
    }
    beginWriting(0, {
      glyph: String(n * k), eq: `${n} × ${k} =`, rounds: 1, emoji: '✖️', say: `${chant(n, k)}! 답을 써요!`,
      onDone: () => trace(n, i, k + 1), onBack: () => startGugu(i),
    });
  }

  // ---------- 퀴즈 ----------
  function makeItems(o) {
    let items = [];
    if (o.wrongOnly) {
      items = Object.entries(wrongStore()).sort((a, b) => b[1] - a[1]).map(([k]) => k.split('x').map(Number)).slice(0, o.count);
    } else if (o.tables.length === 1) {
      const n = o.tables[0], ks = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]); items = ks.map(k => [n, k]);
      while (items.length < o.count) items.push([n, 1 + Math.floor(Math.random() * 9)]);
    } else {
      const seen = new Set();
      while (items.length < o.count) { const n = rnd(o.tables), k = 1 + Math.floor(Math.random() * 9), id = n + 'x' + k; if (!seen.has(id) || seen.size > 60) { seen.add(id); items.push([n, k]); } }
    }
    return shuffle(items);
  }
  function options(n, k) {
    const p = n * k, cands = new Set([p + n, p - n, p + 1, p - 1, (n + 1) * k, (n - 1) * k, n * (k + 1), n * (k - 1), p + 10, p - 10]);
    const w = shuffle([...cands].filter(v => v > 0 && v !== p && v <= 90)).slice(0, 3);
    while (w.length < 3) { const v = p + 2 + w.length * 3; if (!w.includes(v)) w.push(v); }
    return shuffle([p, ...w]);
  }
  function quiz(o) {
    const items = makeItems(o);
    if (!items.length) { toMap(); openModal(`<h1>🔁 틀린 문제</h1><p>틀린 문제가 없어요! 👏</p><div class="row"><button class="bigbtn" id="gOk">좋아요</button></div>`); $('#gOk').onclick = () => { Sound.play('tap'); closeModal(); }; return; }
    toMap(); const my = ++session;
    const Q = { i: 0, ok: 0, combo: 0, bestCombo: 0, items, o };
    next();
    function next() {
      if (session !== my) return;
      if (Q.i >= Q.items.length) return end();
      const [n, k] = Q.items[Q.i], p = n * k, opts = options(n, k); let done = false, timer = null;
      openModal(`<div class="gqtop"><span>문제 ${Q.i + 1} / ${Q.items.length}</span><span class="gcombo">${Q.combo >= 2 ? '🔥 콤보 ×' + Q.combo : ''}</span></div>
        ${o.timer ? `<div class="gtimer"><i style="animation-duration:${o.timer}s"></i></div>` : ''}
        <div class="geq">${n} × ${k} = <b>?</b></div>
        ${o.boss ? '' : groupViz(n, k)}
        <div class="qopts">${opts.map(v => `<button class="qopt" data-v="${v}">${v}</button>`).join('')}</div>
        <div class="row" style="margin-top:6px"><button class="bigbtn" id="gHear" ${btnStyle('blue')} style="font-size:.6em">🔊 다시 듣기</button><button class="bigbtn" id="gStop" ${btnStyle('purple')} style="font-size:.6em">그만하기</button></div>`);
      setTimeout(() => { if (session === my && !done) Sound.speak(ask(n, k), 1.2, .9); }, 300);
      $('#gHear').onclick = () => { Sound.play('tap'); Sound.speak(ask(n, k), 1.2, .9); };
      $('#gStop').onclick = () => { Sound.play('tap'); session++; clearTimeout(timer); closeModal(); };
      const settle = (v, timeout) => {
        if (done) return; done = true; clearTimeout(timer);
        const good = v === p;
        document.querySelectorAll('.qopt').forEach(b => { b.disabled = true; if (+b.dataset.v === p) b.classList.add('right'); else if (+b.dataset.v === v) b.classList.add('wrong'); });
        const w = wrongStore(), id = key(n, k);
        if (good) { Q.ok++; Q.combo++; Q.bestCombo = Math.max(Q.bestCombo, Q.combo); Sound.play(FX.sfxOk || 'ting', Q.combo); confetti(14 + Q.combo * 3); praise(); if (w[id]) { w[id]--; if (w[id] <= 0) delete w[id]; persist(); } }
        else { Q.combo = 0; Sound.play('soft'); w[id] = (w[id] || 0) + 1; persist(); Sound.speak(timeout ? `시간이 다 됐어요! ${chant(n, k)}!` : `${chant(n, k)}! 괜찮아요, 다음에 맞혀봐요!`, 1.2, .9); }
        setTimeout(() => { Q.i++; next(); }, good ? 1100 : 2300);
      };
      document.querySelectorAll('.qopt').forEach(b => b.onclick = () => settle(+b.dataset.v, false));
      if (o.timer) timer = setTimeout(() => settle(-1, true), o.timer * 1000);
    }
    function end() {
      session++; const total = Q.items.length, pct = Q.ok / total, st = pct >= .9 ? 3 : pct >= .7 ? 2 : 1, pass = pct >= .7;
      let extra = '', friend = null;
      if (o.level >= 0) {
        const prevBest = save.gugu.best[o.level] || 0; if (st > prevBest) save.gugu.best[o.level] = st;
        if (pass) {
          const first = !DN()[o.level]; DN()[o.level] = { perfect: Q.ok === total || (DN()[o.level] && DN()[o.level].perfect) || false };
          if (!save.log) save.log = {}; save.log[dayKey()] = (save.log[dayKey()] || 0) + 1;
          friend = awardFriend(); persist(); checkProgress();
          extra = first ? '<p style="color:#e0489e">✨ 새로 통과했어요! ✨</p>' : '';
        }
      }
      Sound.play(pass ? 'fanfare' : 'soft'); if (pass) confetti(st === 3 ? 120 : 70);
      toMap();
      openModal(`<h1>${o.boss ? (pass ? '도전 성공!' : '아쉬워요!') : (pass ? '통과!' : '조금 더!')}</h1>
        <div class="starrow">${'⭐'.repeat(st).split('').map((s, k) => `<span style="animation-delay:${.1 + k * .25}s">${s}</span>`).join('')}</div>
        <p><b>${Q.ok} / ${total}</b> 맞혔어요!${Q.bestCombo >= 3 ? `<br>🔥 최고 콤보 ×${Q.bestCombo}` : ''}</p>${extra}
        ${friend ? `<div class="bonus"><div class="bt">🎁 보너스 친구!</div>${Art.html(friend, 0, 90)}<b>${friend.name}</b></div>` : ''}
        <div class="row">${o.level >= 0 && o.level < 8 ? '<button class="bigbtn" id="gAgain">다시 🎯</button>' : ''}<button class="bigbtn" id="gDone" ${btnStyle('blue')}>${o.level >= 0 ? '지도 🗺️' : '확인'}</button></div>`);
      if (pass) setTimeout(() => praise(null, st === 3 ? 'best' : 'good'), 500);
      const ag = $('#gAgain'); if (ag) ag.onclick = () => { Sound.play('tap'); quiz(o); };
      $('#gDone').onclick = () => { Sound.play('tap'); closeModal(); if (o.level >= 0 && pass) chain(o.level, () => renderMap()); else renderMap(); };
    }
  }

  // ---------- 섞어서 도전(보스) ----------
  function startBoss() {
    Sound.play('pop');
    const ch = charOf(8) || DIANA;
    openModal(`<h1>${GT().bossTitle || '🏆 섞어서 도전!'}</h1>${Art.html(ch, 0, 130)}
      <p>${GT().bossText || '2단~9단이 마구 섞여 나와요!<br>문제마다 <b>12초</b> 안에 골라요!'}</p>
      <p class="mini">15문제 중 11개 이상 맞히면 성공! ${stars((save.gugu && save.gugu.best && save.gugu.best[8]) || 0)}</p>
      <div class="row"><button class="bigbtn" id="gGo">도전! 🔥</button><button class="bigbtn" id="gClose" ${btnStyle('purple')}>닫기</button></div>`);
    Sound.speak(GT().bossSay || '구구단 대결이야! 준비됐니?', 1.2, .9);
    $('#gGo').onclick = () => { Sound.play(FX.sfxRound || 'round'); quiz({ tables: [2, 3, 4, 5, 6, 7, 8, 9], count: 15, timer: 12, level: 8, boss: true }); };
    $('#gClose').onclick = () => { Sound.play('tap'); closeModal(); };
  }

  // ---------- 퀴즈 버튼(🎯)에서 열리는 자유 연습 ----------
  function startGuguFree() {
    toMap(); session++;
    const wr = Object.keys(wrongStore()).length;
    openModal(`<h1>🎯 구구단 연습</h1><p>어떤 단을 연습할까요?</p>
      <div class="gtabs">${[2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button class="gt" data-n="${n}">${n}단</button>`).join('')}</div>
      <div class="row" style="margin-top:8px"><button class="bigbtn" id="gMix" ${btnStyle('blue')} style="font-size:.75em">🎲 섞어서 10문제</button>${wr ? `<button class="bigbtn" id="gWrongAll" ${btnStyle('purple')} style="font-size:.75em">🔁 틀린 문제 ${wr}개</button>` : ''}</div>
      <div class="row"><button class="bigbtn" id="gClose" style="font-size:.7em">닫기</button></div>`);
    document.querySelectorAll('.gt').forEach(b => b.onclick = () => { Sound.play('tap'); quiz({ tables: [+b.dataset.n], count: 10, level: -1, practice: true }); });
    $('#gMix').onclick = () => { Sound.play('tap'); quiz({ tables: [2, 3, 4, 5, 6, 7, 8, 9], count: 10, level: -1, practice: true }); };
    const w = $('#gWrongAll'); if (w) w.onclick = () => { Sound.play('tap'); quiz({ tables: [], wrongOnly: true, count: 10, level: -1, practice: true }); };
    $('#gClose').onclick = () => { Sound.play('tap'); closeModal(); };
  }

  window.startGugu = startGugu; window.startGuguFree = startGuguFree;
  (window.SPECIAL = window.SPECIAL || {}).gugu = startGugu; (window.SPECIAL_FREE = window.SPECIAL_FREE || {}).gugu = startGuguFree;
})();
