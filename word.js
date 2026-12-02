// ===== 단어 공부 (자음 위주) — 어벤져스 버전 =====
// 단어가 “나왔다가 사라져요” → 기억해서 맞히기. 배우기(눌러서 숨기기) → 쓰기(첫 자음) → 번쩍 퀴즈 → 섞어서 도전
(function () {
  const store = () => { save.word = save.word || { best: {}, wrong: {} }; save.word.best = save.word.best || {}; save.word.wrong = save.word.wrong || {}; return save.word; };
  const K = Kit, btn = K.btn;
  const CONS = Object.keys(WORDS);
  const consName = c => { const l = TRACKS.ko.levels.find(x => x[0] === c); return l ? l[1] : c; };
  const wordsOf = c => WORDS[c];
  const allWords = () => CONS.flatMap(c => WORDS[c].map(([w, e]) => ({ w, e, c })));
  const find = w => allWords().find(x => x.w === w);
  const firstHl = w => `<b>${w[0]}</b>${w.slice(1)}`;
  const sayWord = x => `${x.w}! ${x.w}의 처음 소리는 ${consName(x.c)}!`;

  // ---------- 허브 ----------
  function startWord(i) {
    K.toMap(); K.bump();
    if (i === CONS.length) return boss();
    const c = CONS[i], ch = charOf(i) || DIANA, best = store().best[i] || 0;
    const wr = wordsOf(c).filter(([w]) => store().wrong[w]).length;
    Sound.play('pop');
    openModal(`<h1>${c} <span style="font-size:.5em">${consName(c)}</span></h1>${Art.html(ch, 0, 110)}
      <p>${wordsOf(c).map(([w, e]) => `<span title="${w}" style="font-size:1.5em">${e}</span>`).join(' ')}<br><span class="mini">${DN()[i] ? '✅ 통과했어요 ' : ''}${K.stars(best)}</span></p>
      <div class="row" style="margin-bottom:8px"><button class="bigbtn" id="wLearn" ${btn('blue')}>📖 보기</button><button class="bigbtn" id="wTrace" ${btn('green')}>✏️ 쓰기</button><button class="bigbtn" id="wQuiz">⚡ 번쩍 퀴즈</button></div>
      ${wr ? `<div class="row"><button class="bigbtn" id="wWrong" ${btn('purple')} style="font-size:.8em">🔁 헷갈린 단어 ${wr}개</button></div>` : ''}
      <p class="mini">단어가 나왔다 사라져요! 7개 이상 맞히면 통과!</p>
      <div class="row"><button class="bigbtn" id="wClose" ${btn('purple')} style="font-size:.7em">닫기</button></div>`);
    $('#wLearn').onclick = () => { Sound.play('tap'); learn(i); };
    $('#wTrace').onclick = () => { Sound.play('tap'); closeModal(); trace(i, 0); };
    $('#wQuiz').onclick = () => { Sound.play('tap'); levelQuiz(i); };
    const w = $('#wWrong'); if (w) w.onclick = () => { Sound.play('tap'); quiz({ items: items(wordsOf(c).filter(([x]) => store().wrong[x]).map(([w, e]) => ({ w, e, c }))), level: -1 }); };
    $('#wClose').onclick = () => { Sound.play('tap'); closeModal(); };
  }

  // ---------- 보기: 단어를 눌러 보면 사라져요 ----------
  function learn(i) {
    const c = CONS[i], ws = wordsOf(c).map(([w, e]) => ({ w, e, c })); let idx = 0;
    function show1(hidden) {
      const s = K.bump(), x = ws[idx];
      openModal(`<h1>${c} ${consName(c)} 단어 <span class="mini">(${idx + 1}/${ws.length})</span></h1>
        <div class="wcard" id="wCard" style="cursor:pointer"><div class="wemo">${hidden ? '👻' : x.e}</div><div class="wtxt">${hidden ? '❓' : firstHl(x.w)}</div></div>
        <div class="whint">${hidden ? '기억나요? 눌러서 확인!' : '글자를 누르면 사라져요 👻'} · 처음 소리 <b>${x.c}</b></div>
        <div class="row" style="margin-top:8px"><button class="bigbtn" id="wPrev" ${btn('blue')} style="font-size:.7em">◀</button><button class="bigbtn" id="wFlip" style="font-size:.7em">${hidden ? '👀 보여줘' : '👻 사라져'}</button><button class="bigbtn" id="wNext" ${btn('blue')} style="font-size:.7em">▶</button><button class="bigbtn" id="wEnd" ${btn('purple')} style="font-size:.7em">끝</button></div>`);
      const card = $('#wCard');
      if (!hidden) Sound.speak(sayWord(x), 1.1, .9);
      else Sound.speak('이 단어는 무엇일까요?', 1.2, .92);
      const flip = () => {
        Sound.play(hidden ? 'sparkle' : 'magic');
        if (!hidden) { card.classList.add('poof'); poofSparks(card); setTimeout(() => { if (K.alive(s)) show1(true); }, 500); }
        else show1(false);
      };
      card.onclick = flip; $('#wFlip').onclick = flip;
      $('#wPrev').onclick = () => { Sound.play('tap'); if (idx > 0) { idx--; show1(false); } };
      $('#wNext').onclick = () => { Sound.play('tap'); if (idx < ws.length - 1) { idx++; show1(false); } else fin(); };
      $('#wEnd').onclick = () => { Sound.play('tap'); K.bump(); startWord(i); };
    }
    function fin() {
      K.bump(); Sound.play('fanfare'); confetti(40);
      openModal(`<h1>${c} 단어 끝!</h1><p>단어 ${ws.length}개를 모두 봤어요! 🎉<br>이제 쓰기와 번쩍 퀴즈에 도전해요!</p><div class="row"><button class="bigbtn" id="wBack">메뉴로</button></div>`);
      $('#wBack').onclick = () => { Sound.play('tap'); startWord(i); };
    }
    show1(false);
  }
  function poofSparks(el) {
    const r = el.getBoundingClientRect();
    for (let n = 0; n < 16; n++) fparts.push({ x: r.left + r.width / 2, y: r.top + r.height / 2, vx: (Math.random() - .5) * 700, vy: -100 - Math.random() * 400, e: rnd(['⚡', '✨', '💨', '⭐']), s: 16 + Math.random() * 14, r: 0, vr: 4, l: .6 });
  }

  // ---------- 쓰기: 단어의 첫 자음을 써요 (3단어) ----------
  function trace(i, n) {
    const c = CONS[i], ws = wordsOf(c).slice(0, 3);
    if (n >= ws.length) {
      Sound.play('fanfare'); confetti(60); K.toMap();
      openModal(`<h1>✏️ ${c} 쓰기 끝!</h1><p>첫 자음을 모두 썼어요! 대단해요 💖</p><div class="row"><button class="bigbtn" id="wBack">메뉴로</button></div>`);
      $('#wBack').onclick = () => { Sound.play('tap'); startWord(i); }; return;
    }
    const [w, e] = ws[n];
    beginWriting(0, { glyph: c, eq: w, rounds: 1, emoji: e, say: `${w}의 처음 소리 ${consName(c)}${josa(consName(c), '을', '를')} 써요!`, onDone: () => trace(i, n + 1), onBack: () => startWord(i) });
  }

  // ---------- 번쩍 퀴즈 ----------
  const TYPES = ['pick', 'pic', 'first'];
  function items(list, n) { // [{w,e,c}] → 문제 목록 (유형을 섞어요)
    const out = []; let k = 0; const base = shuffle(list);
    const want = n || Math.max(list.length, Math.min(10, list.length * 2));
    while (out.length < want) { const x = base[out.length % base.length]; out.push(Object.assign({}, x, { type: TYPES[(k++ + Math.floor(Math.random() * 3)) % 3] })); }
    return out;
  }
  const others = (x, n) => shuffle(allWords().filter(y => y.w !== x.w)).slice(0, n);
  function options(x) {
    if (x.type === 'pick') return [{ html: x.w, correct: true }, ...others(x, 2).map(y => ({ html: y.w, correct: false }))];
    if (x.type === 'pic') return [{ html: x.e, correct: true }, ...others(x, 4).filter(y => y.e !== x.e).slice(0, 2).map(y => ({ html: y.e, correct: false }))];
    const cs = shuffle(CONS.filter(c => c !== x.c)).slice(0, 2);
    return [{ html: `<span class="wcons">${x.c}</span>`, correct: true }, ...cs.map(c => ({ html: `<span class="wcons">${c}</span>`, correct: false }))];
  }
  const prompt = x => x.type === 'pick' ? '방금 본 단어는?' : x.type === 'pic' ? '방금 본 단어의 그림은?' : '방금 본 단어의 첫 자음은?';
  function quiz(o) {
    const ms = o.ms || 2600;
    K.quiz(Object.assign({
      cols: 3, txt: true, tag: '⚡ 번쩍',
      bodyHtml: x => `<div class="wcard" id="wCard"><div class="wemo">${x.type === 'pic' ? '👀' : x.e}</div><div class="wtxt">${firstHl(x.w)}</div><div class="wcount"><i style="animation-duration:${ms / 1000}s"></i></div></div>`,
      present: (x, body, alive) => new Promise(res => {
        Sound.speak(x.w + '!', 1.1, .9);
        setTimeout(() => {
          if (!alive()) return res();
          const card = $('#wCard'); if (!card) return res();
          card.classList.add('poof'); poofSparks(card); Sound.play('magic');
          setTimeout(() => { if (!alive()) return res(); card.innerHTML = `<div class="wq">❓ ${prompt(x)}</div>`; card.classList.remove('poof'); res(); }, 520);
        }, ms);
      }),
      options, speakQ: x => Sound.speak(prompt(x), 1.2, .9),
      speakA: (x, to) => (to ? '시간이 다 됐어요! ' : '') + sayWord(x),
      keyOf: x => x.w, wrong: store().wrong, bestStore: store(), char: charOf(o.level >= 0 ? o.level : 0) || DIANA,
    }, o));
  }
  function levelQuiz(i) { const c = CONS[i]; quiz({ items: items(wordsOf(c).map(([w, e]) => ({ w, e, c })), 10), level: i, again: () => levelQuiz(i) }); }
  function boss() {
    Sound.play('pop'); const ch = charOf(CONS.length) || DIANA;
    openModal(`<h1>🏆 섞어서 도전!</h1>${Art.html(ch, 0, 130)}<p>모든 자음의 단어가 섞여 나와요!<br>단어는 <b>짧게</b> 번쩍하고 사라져요!</p><p class="mini">15문제 중 11개 이상 맞히면 성공! ${K.stars(store().best[CONS.length] || 0)}</p>
      <div class="row"><button class="bigbtn" id="wGo">도전! ⚡</button><button class="bigbtn" id="wClose" ${btn('purple')}>닫기</button></div>`);
    Sound.speak('자비스: 단어 스캔 대결이야! 준비됐니?', 1.2, .9);
    $('#wGo').onclick = () => { Sound.play(FX.sfxRound || 'round'); quiz({ items: items(allWords(), 15), level: CONS.length, boss: true, timer: 12, ms: 1700 }); };
    $('#wClose').onclick = () => { Sound.play('tap'); closeModal(); };
  }

  // ---------- ⚡ 버튼(자유 연습) ----------
  function free() {
    K.toMap(); K.bump(); const wr = Object.keys(store().wrong).length;
    openModal(`<h1>⚡ 단어 연습</h1><p>어떤 자음 단어를 연습할까요?</p>
      <div class="gtabs">${CONS.map(c => `<button class="gt" data-c="${c}">${c}</button>`).join('')}</div>
      <div class="row" style="margin-top:8px"><button class="bigbtn" id="fMix" ${btn('blue')} style="font-size:.75em">🎲 섞어서 10문제</button>${wr ? `<button class="bigbtn" id="fWr" ${btn('purple')} style="font-size:.75em">🔁 헷갈린 단어 ${wr}개</button>` : ''}</div>
      <div class="row"><button class="bigbtn" id="fClose" style="font-size:.7em">닫기</button></div>`);
    document.querySelectorAll('.gt').forEach(b => b.onclick = () => { Sound.play('tap'); const c = b.dataset.c; quiz({ items: items(wordsOf(c).map(([w, e]) => ({ w, e, c })), 10), level: -1 }); });
    $('#fMix').onclick = () => { Sound.play('tap'); quiz({ items: items(allWords(), 10), level: -1 }); };
    const w = $('#fWr'); if (w) w.onclick = () => { Sound.play('tap'); quiz({ items: items(Object.keys(store().wrong).map(find).filter(Boolean)), level: -1 }); };
    $('#fClose').onclick = () => { Sound.play('tap'); closeModal(); };
  }

  (window.SPECIAL = window.SPECIAL || {}).word = startWord; (window.SPECIAL_FREE = window.SPECIAL_FREE || {}).word = free;
})();
