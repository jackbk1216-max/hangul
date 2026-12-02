// ===== 더하기 · 빼기 놀이터 (30 이하, 1~5씩) — 티니핑 버전 =====
// 배우기(점 그림 + 수직선 + 소리) → 쓰기(답 따라 쓰기) → 퀴즈 → 🎈 풍선 터뜨리기 → 섞어서 도전
(function () {
  const store = () => { save.calc = save.calc || { best: {}, wrong: {} }; save.calc.best = save.calc.best || {}; save.calc.wrong = save.calc.wrong || {}; return save.calc; };
  const K = Kit, btn = K.btn;
  const kOf = i => (i < 5 ? i + 1 : i - 4), addOf = i => i < 5;
  const res = (a, b, add) => (add ? a + b : a - b);
  const sym = add => (add ? '+' : '−');
  const key = (a, b, add) => `${a}${add ? '+' : '-'}${b}`;
  const parse = k => { const m = /^(\d+)([+-])(\d+)$/.exec(k); return m ? { a: +m[1], b: +m[3], add: m[2] === '+' } : null; };
  const chant = (a, b, add) => { const r = res(a, b, add); return `${sinoNum(a)} ${add ? '더하기' : '빼기'} ${sinoNum(b)}${josa(sinoNum(b), '은', '는')} ${sinoNum(r)}`; };
  const askText = (a, b, add) => `${sinoNum(a)} ${add ? '더하기' : '빼기'} ${sinoNum(b)}${josa(sinoNum(b), '은', '는')}?`;
  const range = (add, b) => { const lo = add ? 1 : b, hi = add ? 30 - b : 30, out = []; for (let n = lo; n <= hi; n++) out.push(n); return out; };

  // 점 그림: 10개씩 한 줄. 더하기는 보라색 점이 더해지고, 빼기는 뒤쪽 점이 흐려져요.
  function dots(a, b, add) {
    const total = add ? a + b : a; let h = '<div class="dots">';
    for (let r = 0; r < Math.ceil(total / 10); r++) { h += '<div class="dr">'; for (let c = 0; c < 10; c++) { const n = r * 10 + c; if (n >= total) h += '<i style="visibility:hidden"></i>'; else if (add) h += `<i class="${n >= a ? 't' : 'on'}" style="--d:${Math.max(0, n - a) * .35}s"></i>`; else h += `<i class="${n >= a - b ? 'x' : 'on'}" style="--d:${(n - (a - b)) * .35}s"></i>`; } h += '</div>'; }
    return h + '</div>';
  }
  // 수직선: 시작 숫자에서 한 칸씩 뛰어요
  function line(a, b, add) {
    const r = res(a, b, add), lo = Math.max(0, Math.min(a, r) - 2), hi = Math.min(30, Math.max(a, r) + 2); let h = '<div class="nline">';
    for (let n = lo; n <= hi; n++) h += `<span class="nl${n === a ? ' from' : ''}" data-n="${n}">${n}</span>`;
    return h + '</div>';
  }
  const pitch = i => pitchOf(i);

  // ---------- 허브 ----------
  function startCalc(i) {
    K.toMap(); K.bump();
    if (i === 10) return boss();
    const add = addOf(i), k = kOf(i), ch = charOf(i) || DIANA, best = (store().best[i]) || 0;
    const wr = Object.keys(store().wrong).filter(x => { const p = parse(x); return p && p.b === k && p.add === add; }).length;
    Sound.play('pop');
    openModal(`<h1>${sym(add)}${k} ${add ? '더하기' : '빼기'}</h1>${Art.html(ch, 0, 120)}
      <p>${ch.name}${josa(ch.name, '과', '와')} 함께 ${k}${add ? '씩 더해 봐요!' : '씩 빼 봐요!'}<br><span class="mini">${DN()[i] ? '✅ 통과했어요 ' : ''}${K.stars(best)}</span></p>
      <div class="row" style="margin-bottom:8px"><button class="bigbtn" id="cLearn" ${btn('blue')}>📖 배우기</button><button class="bigbtn" id="cTrace" ${btn('green')}>✏️ 쓰기</button><button class="bigbtn" id="cQuiz">🎯 퀴즈</button></div>
      <div class="row"><button class="bigbtn" id="cBal" ${btn('purple')} style="font-size:.8em">🎈 풍선 터뜨리기</button>${wr ? `<button class="bigbtn" id="cWrong" ${btn('blue')} style="font-size:.8em">🔁 틀린 문제 ${wr}개</button>` : ''}</div>
      <p class="mini">퀴즈에서 7개 이상 맞히면 통과!</p>
      <div class="row"><button class="bigbtn" id="cClose" ${btn('purple')} style="font-size:.7em">닫기</button></div>`);
    $('#cLearn').onclick = () => { Sound.play('tap'); learn(i); };
    $('#cTrace').onclick = () => { Sound.play('tap'); closeModal(); trace(i, 0); };
    $('#cQuiz').onclick = () => { Sound.play('tap'); levelQuiz(i); };
    $('#cBal').onclick = () => { Sound.play('tap'); closeModal(); balloons(pairsFor(add, k, 8), () => startCalc(i)); };
    const w = $('#cWrong'); if (w) w.onclick = () => { Sound.play('tap'); quiz({ items: wrongPairs(add, k), level: -1 }); };
    $('#cClose').onclick = () => { Sound.play('tap'); closeModal(); };
  }

  // ---------- 배우기 ----------
  function exampleAs(add, k) {
    const base = add ? [2, 5, 8, 11, 15, 19, 23, 30 - k] : [k, k + 2, k + 5, 10, 14, 18, 24, 30];
    return [...new Set(base.filter(a => a >= (add ? 1 : k) && a <= (add ? 30 - k : 30)))].sort((x, y) => x - y).slice(0, 8);
  }
  function learn(i) {
    const add = addOf(i), k = kOf(i), list = exampleAs(add, k); let idx = 0, auto = true;
    function go(d) { const n = idx + d; if (n < 0) return; if (n >= list.length) return fin(); idx = n; step(); }
    function step() {
      const s = K.bump(), a = list[idx], r = res(a, k, add), alive = () => K.alive(s);
      openModal(`<h1>${sym(add)}${k} 배우기 <span class="mini">(${idx + 1}/${list.length})</span></h1>
        <div class="geq">${a} ${sym(add)} ${k} = <b id="cAns">?</b></div>
        ${dots(a, k, add)}${line(a, k, add)}
        <div class="gsay" id="cSay" style="visibility:hidden">“${chant(a, k, add)}”</div>
        <div class="row" style="margin-top:6px"><button class="bigbtn" id="cPrev" ${btn('blue')} style="font-size:.7em">◀</button><button class="bigbtn" id="cAuto" style="font-size:.7em">${auto ? '⏸ 멈춤' : '▶ 자동'}</button><button class="bigbtn" id="cNext" ${btn('blue')} style="font-size:.7em">▶</button><button class="bigbtn" id="cEnd" ${btn('purple')} style="font-size:.7em">끝</button></div>`);
      const cells = [...document.querySelectorAll('.nline .nl')]; cells.forEach(c => { if (+c.dataset.n === r) c.classList.add('to'); });
      Sound.speak(askText(a, k, add), pitch(i), .9);
      (async () => {
        await K.wait(1100); if (!alive()) return;
        for (let t = 1; t <= k; t++) { const n = add ? a + t : a - t, c = cells.find(x => +x.dataset.n === n); if (c) c.classList.add('hop'); Sound.play('ting', t + 1); await K.wait(650); if (!alive()) return; }
        $('#cAns').textContent = r; $('#cSay').style.visibility = 'visible'; Sound.play('round');
        Sound.speak(chant(a, k, add), pitch(i), .85, () => { if (alive() && auto) setTimeout(() => { if (alive() && auto) go(1); }, 700); });
      })();
      $('#cPrev').onclick = () => { auto = false; Sound.play('tap'); go(-1); };
      $('#cNext').onclick = () => { auto = false; Sound.play('tap'); go(1); };
      $('#cAuto').onclick = () => { auto = !auto; Sound.play('tap'); if (auto) go(1); else { try { speechSynthesis.cancel(); } catch (e) { } $('#cAuto').textContent = '▶ 자동'; } };
      $('#cEnd').onclick = () => { Sound.play('tap'); K.bump(); startCalc(i); };
    }
    function fin() {
      K.bump(); Sound.play('fanfare'); confetti(40);
      openModal(`<h1>${sym(add)}${k} 끝!</h1><p>${sym(add)}${k}를 다 배웠어요! 🎉<br>이제 쓰기와 퀴즈에 도전해요!</p><div class="row"><button class="bigbtn" id="cBack">메뉴로</button></div>`);
      $('#cBack').onclick = () => { Sound.play('tap'); startCalc(i); };
    }
    step();
  }
  // ---------- 쓰기: 답을 따라 써요 (6문제) ----------
  function trace(i, n) {
    const add = addOf(i), k = kOf(i), list = exampleAs(add, k);
    const picks = [list[0], list[1], list[3], list[4], list[5], list[list.length - 1]].filter(x => x !== undefined);
    if (n >= picks.length) {
      Sound.play('fanfare'); confetti(60); K.toMap();
      openModal(`<h1>✏️ 쓰기 끝!</h1><p>답을 모두 썼어요! 대단해요 💖</p><div class="row"><button class="bigbtn" id="cBack">메뉴로</button></div>`);
      $('#cBack').onclick = () => { Sound.play('tap'); startCalc(i); }; return;
    }
    const a = picks[n], r = res(a, k, add);
    beginWriting(0, { glyph: String(r), eq: `${a} ${sym(add)} ${k} =`, rounds: 1, emoji: add ? '➕' : '➖', say: `${chant(a, k, add)}! 답을 써요!`, onDone: () => trace(i, n + 1), onBack: () => startCalc(i) });
  }

  // ---------- 문제 만들기 ----------
  function pairsFor(add, k, n) { const as = shuffle(range(add, k)); const out = []; for (let j = 0; j < n; j++) out.push({ a: as[j % as.length], b: k, add }); return out; }
  function mixPairs(n) { const out = []; for (let j = 0; j < n; j++) { const add = Math.random() < .5, b = 1 + Math.floor(Math.random() * 5); out.push({ a: rnd(range(add, b)), b, add }); } return out; }
  function wrongPairs(add, k) { return Object.entries(store().wrong).sort((x, y) => y[1] - x[1]).map(([x]) => parse(x)).filter(p => p && (add === undefined || (p.add === add && p.b === k))).slice(0, 10); }
  function opts(p) {
    const r = res(p.a, p.b, p.add), c = new Set([r + 1, r - 1, r + 2, r - 2, r + p.b, r - p.b, r + 10, r - 10]);
    const w = shuffle([...c].filter(v => v >= 0 && v <= 30 && v !== r)).slice(0, 3);
    while (w.length < 3) { const v = (r + 3 + w.length * 2) % 31; if (v !== r && !w.includes(v)) w.push(v); }
    return [{ html: r, correct: true }, ...w.map(v => ({ html: v, correct: false }))];
  }
  function quiz(o) {
    K.quiz(Object.assign({
      bodyHtml: p => `<div class="geq">${p.a} ${sym(p.add)} ${p.b} = <b>?</b></div>${o.boss ? '' : dots(p.a, p.b, p.add)}`,
      options: opts, speakQ: p => Sound.speak(askText(p.a, p.b, p.add), 1.2, .9),
      speakA: (p, to) => (to ? '시간이 다 됐어요! ' : '') + chant(p.a, p.b, p.add) + '! 괜찮아요, 다음에 맞혀봐요!',
      keyOf: p => key(p.a, p.b, p.add), wrong: store().wrong, bestStore: store(), char: charOf(o.level >= 0 ? o.level : 0) || DIANA,
    }, o));
  }
  function levelQuiz(i) { quiz({ items: pairsFor(addOf(i), kOf(i), 10), level: i, again: () => levelQuiz(i) }); }
  function boss() {
    Sound.play('pop'); const ch = charOf(10) || DIANA;
    openModal(`<h1>🏆 섞어서 도전!</h1>${Art.html(ch, 0, 130)}<p>더하기와 빼기가 마구 섞여 나와요!<br>문제마다 <b>12초</b> 안에 골라요!</p><p class="mini">15문제 중 11개 이상 맞히면 성공! ${K.stars(store().best[10] || 0)}</p>
      <div class="row"><button class="bigbtn" id="cGo">도전! 🔥</button><button class="bigbtn" id="cClose" ${btn('purple')}>닫기</button></div>`);
    Sound.speak('더하기 빼기 대결이야! 준비됐니?', 1.2, .9);
    $('#cGo').onclick = () => { Sound.play(FX.sfxRound || 'round'); quiz({ items: mixPairs(15), count: 15, timer: 12, level: 10, boss: true }); };
    $('#cClose').onclick = () => { Sound.play('tap'); closeModal(); };
  }

  // ---------- 🎈 풍선 터뜨리기 ----------
  function balloons(items, back) {
    K.toMap(); const my = K.bump(); let q = 0, ok = 0, over = null;
    const box = document.createElement('div'); box.className = 'balwrap';
    box.innerHTML = '<div class="balhud"><div class="balq" id="balQ"></div><div class="balsc" id="balSc"></div><button class="ibtn" id="balX">✖</button></div><div class="balsky" id="balSky"></div>';
    document.body.appendChild(box); over = box;
    const end = () => { box.remove(); };
    $('#balX').onclick = () => { Sound.play('tap'); K.bump(); end(); if (back) back(); };
    const COLS = ['#ff7ac8', '#7de3ff', '#ffd54f', '#b388ff', '#8be8a8', '#ff9a6b'];
    function nextQ() {
      if (!K.alive(my)) return end();
      if (q >= items.length) { end(); return K.result({ ok, total: items.length, title: '🎈 풍선 끝!', again: () => balloons(pairsRe(items), back) }); }
      const p = items[q], r = res(p.a, p.b, p.add), sky = $('#balSky'); sky.innerHTML = '';
      $('#balQ').textContent = `${p.a} ${sym(p.add)} ${p.b} = ?`; $('#balSc').textContent = `🎈 ${q + 1} / ${items.length}   ⭐ ${ok}`;
      Sound.speak(askText(p.a, p.b, p.add), 1.2, .9);
      const vals = shuffle(opts(p).map(o => o.html)); let fin = false;
      const lanes = shuffle([8, 30, 52, 74]);
      vals.forEach((v, k) => {
        const b = document.createElement('button'); b.className = 'bln'; b.textContent = v; b.style.left = lanes[k] + '%'; b.style.background = `radial-gradient(circle at 35% 30%,#fff9,${COLS[(q + k) % COLS.length]} 60%)`;
        b.style.animationDuration = (7.5 + Math.random() * 2.5) + 's'; b.style.animationDelay = (k * .35) + 's';
        const right = v === r;
        b.onclick = () => {
          if (fin) return;
          if (right) {
            fin = true; ok++; const rc = b.getBoundingClientRect(); Sound.play('pop'); Sound.play(FX.sfxOk || 'ting', 4);
            for (let n = 0; n < 14; n++) fparts.push({ x: rc.left + rc.width / 2, y: rc.top + rc.height / 2, vx: (Math.random() - .5) * 600, vy: -100 - Math.random() * 400, e: rnd(['✨', '⭐', '💖', '🎉']), s: 16 + Math.random() * 16, r: 0, vr: 4, l: .6 });
            sky.querySelectorAll('.bln').forEach(x => { x.disabled = true; x.classList.add(x === b ? 'popped' : 'fade'); });
            praise(); q++; setTimeout(nextQ, 1100);
          } else { Sound.play('soft'); b.classList.add('wob'); b.disabled = true; b.style.filter = 'grayscale(.8)'; setTimeout(() => b.classList.remove('wob'), 400); }
        };
        if (right) b.addEventListener('animationend', () => { // 정답 풍선이 하늘로 날아갔어요
          if (fin || !K.alive(my)) return; fin = true; Sound.play('soft'); Sound.speak(`놓쳤어요! ${chant(p.a, p.b, p.add)}!`, 1.2, .9);
          const w = store().wrong, id = key(p.a, p.b, p.add); w[id] = (w[id] || 0) + 1; persist(); q++; setTimeout(nextQ, 2200);
        });
        sky.appendChild(b);
      });
    }
    const pairsRe = its => its.map(x => ({ a: x.a, b: x.b, add: x.add }));
    nextQ();
  }

  // ---------- 🎯 버튼(자유 연습) ----------
  function free() {
    K.toMap(); K.bump(); const wr = Object.keys(store().wrong).length;
    openModal(`<h1>🎯 더하기·빼기 연습</h1><p>무엇을 연습할까요?</p>
      <div class="row" style="margin-bottom:8px"><button class="bigbtn" id="fAdd" ${btn('blue')} style="font-size:.8em">➕ 더하기</button><button class="bigbtn" id="fSub" ${btn('green')} style="font-size:.8em">➖ 빼기</button></div>
      <div class="row" style="margin-bottom:8px"><button class="bigbtn" id="fMix" style="font-size:.8em">🎲 섞어서</button><button class="bigbtn" id="fBal" ${btn('purple')} style="font-size:.8em">🎈 풍선</button></div>
      ${wr ? `<div class="row"><button class="bigbtn" id="fWr" ${btn('blue')} style="font-size:.75em">🔁 틀린 문제 ${wr}개</button></div>` : ''}
      <div class="row"><button class="bigbtn" id="fClose" style="font-size:.7em">닫기</button></div>`);
    const mk = (add) => { const out = []; for (let j = 0; j < 10; j++) { const b = 1 + Math.floor(Math.random() * 5); out.push({ a: rnd(range(add, b)), b, add }); } return out; };
    $('#fAdd').onclick = () => { Sound.play('tap'); quiz({ items: mk(true), level: -1 }); };
    $('#fSub').onclick = () => { Sound.play('tap'); quiz({ items: mk(false), level: -1 }); };
    $('#fMix').onclick = () => { Sound.play('tap'); quiz({ items: mixPairs(10), level: -1 }); };
    $('#fBal').onclick = () => { Sound.play('tap'); closeModal(); balloons(mixPairs(8), () => free()); };
    const w = $('#fWr'); if (w) w.onclick = () => { Sound.play('tap'); quiz({ items: wrongPairs(), level: -1 }); };
    $('#fClose').onclick = () => { Sound.play('tap'); closeModal(); };
  }

  (window.SPECIAL = window.SPECIAL || {}).calc = startCalc; (window.SPECIAL_FREE = window.SPECIAL_FREE || {}).calc = free;
})();
