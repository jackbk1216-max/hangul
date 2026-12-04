// ===== 🎤 노래방: 자음·모음 / ABC / 숫자 1~20 을 박자에 맞춰 노래로 배워요 =====
// audio.js 의 노래 엔진(Sound.startSong 등)을 gugu.js 와 같이 써요.
(function () {
  const PENT = [0, 2, 4, 7, 9, 12, 14, 16];
  const store = () => { save.songs = save.songs || {}; return save.songs; };

  // 노래 목록: 줄마다 [위에 크게 보일 것, 부르는 말 3마디(마지막은 아이가 맞히는 칸)]
  function sets() {
    const kall = (TRACKS.ko ? TRACKS.ko.levels : []), ko = kall.slice(0, 14), kov = kall.slice(14, 24);
    const en = (TRACKS.en ? TRACKS.en.levels : []);
    const nm = (TRACKS.n100 ? TRACKS.n100.levels : []).slice(0, 20);
    return [
      { id: 'kov', icon: '🌈', title: '모음 노래', song: { bpm: 92, root: -4, prog: ['I', 'V', 'vi', 'IV'], kit: 'soft' }, name: '아야어여 송',
        lines: kov.map(L => ({ big: `${L[0]} ${L[3] || ''}`, words: [{ t: L[1] }, { t: L[1] }, { t: L[2] }] })) },
      { id: 'ko', icon: '🌸', title: '자음 노래', song: { bpm: 100, root: -9, prog: ['I', 'vi', 'IV', 'V'], kit: 'pop' }, name: '가나다 송',
        lines: ko.map(L => ({ big: `${L[0]} ${L[3] || ''}`, words: [{ t: L[1] }, { t: L[1] }, { t: L[2] }] })) },
      { id: 'en', icon: '🔤', title: 'ABC 노래', song: { bpm: 104, root: -2, prog: ['I', 'V', 'vi', 'IV'], kit: 'pop' }, name: 'ABC 송',
        lines: en.map(L => ({ big: `${L[0]} ${L[3] || ''}`, words: [{ t: L[1] }, { t: L[1] }, { t: L[4] || L[2], lang: 'en-US' }] })) },
      { id: 'num', icon: '🔢', title: '숫자 노래 (1~20)', song: { bpm: 96, root: -7, prog: ['I', 'IV', 'V', 'I'], kit: 'march' }, name: '하나 둘 셋',
        lines: nm.map(L => ({ big: `${L[0]} ${L[3] || ''}`, words: [{ t: L[1] }, { t: L[2] }, { t: L[4], lang: 'en-US' }] })) },
    ];
  }

  let session = 0;
  const btn = c => c === 'blue' ? 'style="background:linear-gradient(180deg,#8fd8ff,#5a8dff);box-shadow:0 8px 0 #3d63c9"' : c === 'green' ? 'style="background:linear-gradient(180deg,#8be8a8,#2fcf8a);box-shadow:0 8px 0 #1a8f5a"' : c === 'purple' ? 'style="background:linear-gradient(180deg,#c9a7ff,#9b6bff);box-shadow:0 8px 0 #6f45c9"' : '';

  function room() {
    if (cur !== 'map') show('map'); session++;
    const ss = sets(), done = store();
    Sound.play('pop');
    openModal(`<h1>🎤 노래방</h1><p>어떤 노래를 부를까요?</p>
      <div class="songlist">${ss.map(s => `<button class="songbtn" data-id="${s.id}"><span class="si">${s.icon}</span><span class="st"><b>${s.title}</b><small>“${s.name}” · ${s.lines.length}줄 ${done[s.id] ? '· 🎤 ' + done[s.id] + '번 불렀어요' : ''}</small></span></button>`).join('')}
        <button class="songbtn" data-id="picq"><span class="si">🖼️</span><span class="st"><b>영어 그림 퀴즈</b><small>그림을 보고 영어 단어를 골라요 ${done.picq ? '· ' + done.picq + '번 통과' : ''}</small></span></button>
        ${typeof window.startGuguFree === 'function' ? `<button class="songbtn" data-id="gugu"><span class="si">✖️</span><span class="st"><b>구구단 노래</b><small>2단~9단 · 단마다 다른 노래</small></span></button>` : ''}</div>
      <div class="row"><button class="bigbtn" id="srClose" ${btn('purple')} style="font-size:.7em">닫기</button></div>`);
    document.querySelectorAll('.songbtn').forEach(b => b.onclick = () => {
      Sound.play('tap'); const id = b.dataset.id;
      if (id === 'picq') return picQuiz();
      if (id === 'gugu') { closeModal(); if (typeof startGuguFree === 'function') startGuguFree(); return; }
      sing(ss.find(s => s.id === id), 'follow', false);
    });
    $('#srClose').onclick = () => { Sound.play('tap'); closeModal(); };
  }

  // ---------- 영어 그림 퀴즈: 그림을 보고 영어 단어를 골라요 (Kit 퀴즈 엔진) ----------
  function picQuiz() {
    const lv = (TRACKS.en ? TRACKS.en.levels : []).filter(L => L[4] && L[3]);
    if (typeof Kit === 'undefined' || lv.length < 4) return room();
    const pick = shuffle(lv.slice()).slice(0, 10), say = (t, r) => Sound.speak(t, 1.1, r || .85, null, 'en-US');
    Kit.quiz({
      items: pick, level: -1, tag: '🖼️ 영어 그림', txt: true, cols: 2, char: typeof charOf === 'function' ? charOf(0) : null,
      bodyHtml: L => `<div class="picq"><div class="picq-e">${L[3]}</div><p class="mini" style="font-size:1.1em;opacity:1">영어로 뭘까요? 🤔</p></div>`,
      options: L => [{ html: L[4], correct: true }].concat(shuffle(lv.filter(x => x[4] !== L[4])).slice(0, 3).map(x => ({ html: x[4], correct: false }))),
      speakQ: L => Sound.speak('이 그림은 영어로 뭘까요?', 1.25, .95),
      speakA: (L, timeout) => `${timeout ? '시간이 다 됐어요! ' : ''}${L[4]}! 영어로 ${L[4]}예요!`,
      keyOf: L => L[0],
      onDone: pass => { if (pass) { store().picq = (store().picq || 0) + 1; persist(); if (typeof checkProgress === 'function') checkProgress(); } renderMap(); },
    });
  }

  function sing(S, mode0, slow0) {
    if (!S.lines.length) return room();
    const my = ++session; let k = 0, mode = mode0, slow = slow0, playing = true, timers = [];
    const ch = (typeof charOf === 'function' && charOf(0)) || DIANA;
    const bpm = () => Math.round(S.song.bpm * (slow ? .75 : 1));
    const later = (fn, ms) => { const t = setTimeout(() => { if (session === my) fn(); }, ms); timers.push(t); };
    const clearAll = () => { timers.forEach(clearTimeout); timers = []; try { speechSynthesis.cancel(); } catch (e) { } };
    const stopAll = () => { clearAll(); Sound.stopBeat(); Sound.hush(false); };
    const startAudio = () => { Sound.hush(true); Sound.startSong(Object.assign({}, S.song, { bpm: bpm() })); };
    const pitchFor = semi => Math.max(.5, Math.min(2, (pitchOf ? pitchOf(0) : 1.2) * (.82 + semi * .024)));
    const floatNote = e => { const box = document.querySelector('.gsing'); if (!box) return; const s = document.createElement('span'); s.className = 'gnote'; s.textContent = e || ['🎵', '🎶', '✨', '⭐'][Math.floor(Math.random() * 4)]; s.style.left = (10 + Math.random() * 80) + '%'; box.appendChild(s); setTimeout(() => s.remove(), 1600); };

    function screen() {
      openModal(`<h1>🎤 ${S.title}</h1>
        <div class="gsing"><div class="gsch">${Art.html(ch, 0, 100)}</div>
          <div class="gsline"><div class="geq" id="ksBig"></div><div class="gslyr" id="ksLyr"></div></div>
          <div class="gsdots" id="ksDots"></div></div>
        <div class="row" style="margin-top:6px"><button class="bigbtn" id="ksPlay" style="font-size:.8em">${playing ? '⏸ 멈춤' : '▶ 계속'}</button><button class="bigbtn" id="ksMode" ${btn('green')} style="font-size:.8em">${mode === 'solo' ? '🎤 내가 불러요' : '👂 따라 불러요'}</button><button class="bigbtn" id="ksSpd" ${btn('blue')} style="font-size:.8em">${slow ? '🐢 느리게' : '🐇 보통'}</button><button class="bigbtn" id="ksEnd" ${btn('purple')} style="font-size:.8em">끝</button></div>
        <p class="mini" id="ksHint"></p>`);
      document.querySelector('.gsch').classList.add('bounce');
      $('#ksPlay').onclick = () => { Sound.play('tap'); playing = !playing; if (playing) restart(); else { stopAll(); screen(); paint(null, false); } };
      $('#ksMode').onclick = () => { Sound.play('tap'); mode = mode === 'solo' ? 'follow' : 'solo'; restart(); };
      $('#ksSpd').onclick = () => { Sound.play('tap'); slow = !slow; restart(); };
      $('#ksEnd').onclick = () => { Sound.play('tap'); session++; stopAll(); room(); };
    }
    function paint(hi, ans) {
      const L = S.lines[k], solo = mode === 'solo';
      const big = $('#ksBig'); if (big) big.innerHTML = `<span style="font-size:1.25em">${L.big}</span>`;
      const ly = $('#ksLyr'); if (ly) ly.innerHTML = L.words.map((w, j) => { const hidden = solo && !ans && j === L.words.length - 1; return `<span class="${hi != null && j < hi ? 'past' : j === hi ? 'hot' : ''}">${hidden ? '?' : w.t}</span>`; }).join(' ');
      const dt = $('#ksDots'); if (dt) { const n = S.lines.length; dt.innerHTML = Array.from({ length: n }, (_, j) => `<i class="${j < k ? 'on' : j === k ? 'now' : ''}"></i>`).join(''); }
    }
    function line() {
      if (session !== my || !playing) return;
      const B = Sound.beatMs(), L = S.lines[k], solo = mode === 'solo', rate = slow ? .85 : 1.05, b0 = k % 6;
      const notes = [PENT[b0], PENT[b0 + 1], PENT[Math.min(7, b0 + 2)]];
      if (k === S.lines.length - 1) notes[2] = 12;
      paint(null, false); const h = $('#ksHint'); if (h) h.textContent = solo ? '🎤 질문을 듣고 ... 내가 불러요!' : '🎶 같이 불러요!';
      const sing1 = (j, last) => { paint(j, !solo || last); Sound.songNote(notes[j], last ? B * 1.6 / 1000 : B * .9 / 1000, last ? .4 : .3); Sound.word(L.words[j].t, pitchFor(notes[j]), rate, L.words[j].lang || 'ko-KR'); floatNote(last ? '🎉' : null); };
      const next = () => { if (k < S.lines.length - 1) { k++; later(line, Sound.nextBarMs()); } else finish(); };
      if (!solo) {
        L.words.forEach((w, j) => later(() => sing1(j, j === L.words.length - 1), j * B));
        later(next, 4 * B - B * .4);
      } else {
        L.words.slice(0, -1).forEach((w, j) => later(() => sing1(j, false), j * B));
        later(() => { Sound.play('pop'); floatNote('🎤'); const hh = $('#ksHint'); if (hh) hh.textContent = '🎤 내 차례! 불러요!'; }, 2 * B);
        later(() => Sound.play('pop'), 3 * B);
        later(() => { sing1(L.words.length - 1, true); confetti(8); Sound.play(FX.sfxOk || 'ting', 1); }, 4 * B);
        later(next, 8 * B - B * .4);
      }
    }
    function intro() {
      const B = Sound.beatMs(), w = Sound.nextBarMs() + 4 * B; const h = $('#ksHint'); if (h) h.textContent = '🎵 준비~ 박자를 세어요!';
      for (let j = 0; j < 4; j++) { const off = w - 4 * B + j * B; if (off >= 0) later(() => Sound.play('tap'), off); }
      later(line, w);
    }
    function restart() { clearAll(); screen(); paint(null, false); startAudio(); intro(); }
    function finish() {
      session++; stopAll(); store()[S.id] = (store()[S.id] || 0) + 1; persist(); Sound.play('fanfare'); confetti(70);
      if (typeof checkProgress === 'function') checkProgress();
      openModal(`<h1>🎉 ${S.title} 끝!</h1><div class="sticker">${S.icon}</div><p>“${S.name}”를 끝까지 불렀어요! 멋져요 🎤<br><span class="mini">${mode === 'follow' ? '이번엔 “내가 불러요”로 도전해 볼까요?' : '대단해요! 다른 노래도 불러 봐요.'}</span></p>
        <div class="row"><button class="bigbtn" id="ksAgain" ${btn('green')}>🎵 또 부르기</button><button class="bigbtn" id="ksSolo" ${btn('blue')}>${mode === 'follow' ? '🎤 내가 불러요' : '🎶 노래방'}</button></div>`);
      $('#ksAgain').onclick = () => { Sound.play('tap'); sing(S, mode, slow); };
      $('#ksSolo').onclick = () => { Sound.play('tap'); if (mode === 'follow') sing(S, 'solo', slow); else room(); };
    }
    const watch = setInterval(() => { if (session !== my) { clearInterval(watch); stopAll(); } }, 300);
    screen(); paint(null, false); startAudio(); intro();
  }

  // 지도 위쪽 버튼 옆에 🎤 버튼을 달아요
  function addButton() {
    const bar = document.querySelector('#map .btns'); if (!bar || document.getElementById('btnSongs')) return;
    const b = document.createElement('button'); b.className = 'ibtn'; b.id = 'btnSongs'; b.setAttribute('aria-label', '노래방'); b.textContent = '🎤';
    b.onclick = () => { Sound.play('tap'); room(); };
    bar.insertBefore(b, bar.firstChild);
  }
  addButton();
  window.openSongRoom = room;
})();
