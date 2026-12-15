// ===== 🎈 풍선 터뜨리기 (공용): 소리를 듣고 맞는 풍선을 찾아 터뜨려요 =====
// 한글·ABC·숫자·구구단·영어 단어·(아이언맨) 한글 낱말 + 끝낼 때 나오는 풍선 보너스
const Balloon = (function () {
  const K = typeof Kit !== 'undefined' ? Kit : null;
  if (!K) return {};
  const btn = K.btn;
  const COLS = ['#ff7ac8', '#7de3ff', '#ffd54f', '#b388ff', '#8be8a8', '#ff9a6b'];
  const rec = () => (save.bal = save.bal || { popped: 0, games: 0, perfect: 0 });
  const dur = () => save.balSpeed === 'normal' ? [9, 11] : [14, 17];   // 기본은 천천히
  const NATIVE = ['하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열'];
  const doneN = id => { const t = TRACKS[id]; return t ? Object.keys(save[t.doneKey] || {}).length : 0; };

  // ---------- 풍선 한 판 ----------
  // o: { items:[{say, lang, q, ans, wrong:[…]}], title, back?, onEnd?(ok,total), again?, bonus? }
  function play(o) {
    K.toMap(); const my = K.bump(); let q = 0, ok = 0;
    const box = document.createElement('div'); box.className = 'balwrap';
    box.innerHTML = '<div class="balhud"><div class="balq" id="balQ" style="cursor:pointer"></div><div class="balsc" id="balSc"></div><button class="ibtn" id="balX">✖</button></div><div class="balsky" id="balSky"></div>';
    document.body.appendChild(box);
    const end = () => box.remove();
    $('#balX').onclick = () => { Sound.play('tap'); K.bump(); end(); if (o.back) o.back(); };
    const say = it => Sound.speak(it.say, 1.2, .9, it.twice ? () => setTimeout(() => { if (K.alive(my)) Sound.speak(it.say, 1.2, .9, null, it.lang || 'ko-KR'); }, 500) : null, it.lang || 'ko-KR');
    function nextQ() {
      if (!K.alive(my)) return end();
      if (q >= o.items.length) { end(); return finish(); }
      const it = o.items[q], sky = $('#balSky'); sky.innerHTML = '';
      $('#balQ').textContent = it.q || '🔊'; $('#balQ').onclick = () => { Sound.play('tap'); say(it); };
      $('#balSc').textContent = `🎈 ${q + 1} / ${o.items.length}   ⭐ ${ok}`;
      say(it);
      const vals = shuffle([{ h: it.ans, right: true }].concat(it.wrong.slice(0, 3).map(h => ({ h, right: false })))), lanes = shuffle([8, 30, 52, 74]);
      let fin = false; const [d0, d1] = dur();
      const heroes = (typeof CHAR_LIST !== 'undefined' && typeof Art !== 'undefined') ? shuffle(CHAR_LIST.filter(c => c.img || c.hero || !c.maskArt).slice()) : [];
      vals.forEach((v, k) => {
        const b = document.createElement('button'); b.className = 'bln'; b.style.left = lanes[k] + '%';
        const ch = heroes[(k + q) % Math.max(1, heroes.length)];
        b.innerHTML = ch ? `<span class="bc">${Art.html(ch, 0, 64)}</span><span class="ba${/[가-힣]{3,}/.test(v.h) ? ' long' : ''}">${v.h}</span>` : v.h;
        if (ch) b.classList.add('wch');
        b.style.background = `radial-gradient(circle at 35% 30%,#fff9,${COLS[(q + k) % COLS.length]} 60%)`;
        b.style.animationDuration = (d0 + Math.random() * (d1 - d0)) + 's'; b.style.animationDelay = (k * .45) + 's';
        b.onclick = () => {
          if (fin) return;
          if (v.right) {
            fin = true; ok++; rec().popped++; persist();
            const rc = b.getBoundingClientRect(); Sound.play('pop'); Sound.play(FX.sfxOk || 'ting', 4);
            for (let n = 0; n < 14; n++) fparts.push({ x: rc.left + rc.width / 2, y: rc.top + rc.height / 2, vx: (Math.random() - .5) * 600, vy: -100 - Math.random() * 400, e: rnd(['✨', '⭐', '💖', '🎉']), s: 16 + Math.random() * 16, r: 0, vr: 4, l: .6 });
            sky.querySelectorAll('.bln').forEach(x => { x.disabled = true; x.classList.add(x === b ? 'popped' : 'fade'); });
            if (typeof praise === 'function') praise(); q++; setTimeout(nextQ, 1100);
          } else { Sound.play('soft'); b.classList.add('wob'); b.disabled = true; b.style.filter = 'grayscale(.8)'; setTimeout(() => b.classList.remove('wob'), 400); }
        };
        if (v.right) b.addEventListener('animationend', () => { // 정답 풍선이 날아갔어요: 정답을 알려 주고 넘어가요
          if (fin || !K.alive(my)) return; fin = true; Sound.play('soft'); Sound.speak(`놓쳤어요! ${it.reveal || it.say}!`, 1.2, .9); q++; setTimeout(nextQ, 2200);
        });
        sky.appendChild(b);
      });
    }
    function finish() {
      const r = rec(); r.games++; const total = o.items.length; if (ok === total) r.perfect++; persist();
      if (typeof checkProgress === 'function') checkProgress();
      if (o.onEnd) return o.onEnd(ok, total);
      K.result({ ok, total, title: o.title || '🎈 풍선 끝!', again: o.again });
    }
    nextQ();
  }

  // ---------- 문제 만들기 ----------
  const pickN = (arr, n) => { let out = []; while (out.length < n && arr.length) out = out.concat(shuffle(arr.slice())); return out.slice(0, n); };
  const sample = (arr, n) => shuffle(arr.slice()).slice(0, n);
  const mk = (say, q, ans, pool, o) => { const w = sample(pool.filter(x => String(x) !== String(ans)), 3); return Object.assign({ say, q, ans, wrong: w }, o || {}); };
  const poolIdx = (id, lim) => { const k = TRACKS[id]; if (!k) return []; const n = Math.min(lim || k.levels.length, k.levels.length), d = Object.keys(save[k.doneKey] || {}).map(Number).filter(i => i < n); return d.length >= 4 ? d : Array.from({ length: Math.min(n, 8) }, (_, i) => i); };

  const SUBJ = {
    ko: { icon: '🌸', name: '한글 자음·모음', ok: () => !!TRACKS.ko, items(n) { const L = TRACKS.ko.levels, ix = poolIdx('ko', 24), gl = ix.map(i => L[i][0]); return pickN(ix, n).map(i => mk(L[i][1], '🔊', L[i][0], gl, { reveal: L[i][1] })); } },
    en: { icon: '🔤', name: 'ABC 알파벳', ok: () => !!TRACKS.en, items(n) { const ix = poolIdx('en', 26), gl = ix.map(i => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[i]); return pickN(gl, n).map(c => mk(c, '🔊', c, gl, { lang: 'en-US', reveal: c })); } },
    num: { icon: '🔢', name: '숫자', ok: () => true, items(n) { const mx = Math.max(10, Math.min(500, doneN('n100') + 6)), all = Array.from({ length: mx }, (_, i) => i + 1); return pickN(all, n).map(v => mk(v <= 10 ? NATIVE[v - 1] : String(v), '🔊', String(v), all.map(String), { reveal: v <= 10 ? NATIVE[v - 1] : String(v) })); } },
    gugu: { icon: '✖️', name: '구구단', ok: () => !!TRACKS.gugu, items(n) {
      const dans = poolIdx('gugu', 8).map(i => i + 2), out = [];
      for (let k = 0; k < n; k++) { const a = rnd(dans), b = 1 + Math.floor(Math.random() * 9), p = a * b; const w = Array.from(new Set([p + a, p - a, p + b, p - b, p + 1, p - 1])).filter(x => x > 0 && x !== p); out.push({ say: `${a} 곱하기 ${b}`, q: `${a} × ${b} = ?`, ans: String(p), wrong: sample(w, 3).map(String), reveal: `${a} 곱하기 ${b}, ${p}` }); }
      return out; } },
    wen: { icon: '🍎', name: '영어 단어', ok: () => !!window.WordData, items(n) { const W = window.WordData.EN_W, st = (save.wg && save.wg.en && save.wg.en.best) || {}, ix = Object.keys(st).map(Number), use = ix.length >= 4 ? ix : [0, 1, 2, 3, 4, 5, 6, 7], em = use.map(i => W[i][2]); return pickN(use, n).map(i => mk(W[i][1], '🔊', W[i][2], em, { lang: 'en-US', reveal: W[i][1] })); } },
    wko: { icon: '🐱', name: '한글 낱말', ok: () => !!(window.WordData && window.WordData.HERO), items(n) { const W = window.WordData.KO_W, st = (save.wg && save.wg.ko && save.wg.ko.best) || {}, ix = Object.keys(st).map(Number).flatMap(s => [s * 3, s * 3 + 1, s * 3 + 2]), use = ix.length >= 4 ? ix : [0, 1, 2, 3, 4, 5, 6, 7], em = use.map(i => W[i][0]); return pickN(use, n).map(i => mk(W[i][0], '🔊', W[i][0], em, { reveal: W[i][0], twice: true })); } },
  };
  const subjects = () => Object.keys(SUBJ).filter(k => SUBJ[k].ok());
  // 지금 하고 있는 항목에 맞는 문제 (보너스용). 없으면 null
  const MAP = { ko: 'ko', en: 'en', n100: 'num', num: 'num', gugu: 'gugu' };
  function bonusItems(trackId, n) { const s = SUBJ[MAP[trackId] || trackId]; if (!s || !s.ok()) return null; try { return s.items(n || 5); } catch (e) { return null; } }

  // ---------- 풍선 보너스: 5개 중 몇 개 터뜨리나 (별로 보상, 놓쳐도 벌 없음) ----------
  function bonus(items, done) {
    if (!items || !items.length) return done && done(0, 0, 0);
    play({ items, bonus: true, back: () => done && done(0, items.length, 0), onEnd: (ok, total) => {
      const g = ok >= total ? 3 : ok >= Math.ceil(total / 2) ? 2 : ok >= 1 ? 1 : 0;
      if (g) { save.wg = save.wg || {}; save.wg.stars = (save.wg.stars || 0) + g; persist(); }
      Sound.play(ok ? 'fanfare' : 'soft'); if (ok) confetti(50);
      if (typeof toast === 'function') toast(g ? `🎈 ${ok}개 터뜨렸어요! ⭐ 별 ${g}개!` : '🎈 다음에 또 해 봐요!');
      if (done) done(ok, total, g);
    } });
  }

  // ---------- 풍선 메뉴 ----------
  function menu() {
    K.bump(); if (cur !== 'map') show('map');
    const r = rec(), ss = subjects(), slow = save.balSpeed !== 'normal';
    Sound.play('pop');
    openModal(`<h1>🎈 풍선 터뜨리기</h1><p class="mini" style="font-size:1.05em;opacity:1">소리를 듣고 맞는 풍선을 터뜨려요!</p>
      <div class="row" style="margin-bottom:8px"><button class="bigbtn" id="balSlow" ${btn('green')} style="font-size:.7em;${slow ? '' : 'opacity:.45;animation:none'}">${slow ? '✔ ' : ''}🐢 천천히</button><button class="bigbtn" id="balNorm" ${btn('blue')} style="font-size:.7em;${slow ? 'opacity:.45;animation:none' : ''}">${slow ? '' : '✔ '}🐇 보통</button></div>
      <div class="songlist">${ss.map(k => `<button class="songbtn" data-k="${k}"><span class="si">${SUBJ[k].icon}</span><span class="st"><b>${SUBJ[k].name}</b><small>10문제</small></span></button>`).join('')}</div>
      <p class="mini">🎈 지금까지 터뜨린 풍선 <b>${r.popped}</b>개</p>
      <div class="row"><button class="bigbtn" id="balClose" ${btn('purple')} style="font-size:.7em">닫기</button></div>`);
    $('#balSlow').onclick = () => { save.balSpeed = 'slow'; persist(); Sound.play('ting', 2); menu(); };
    $('#balNorm').onclick = () => { save.balSpeed = 'normal'; persist(); Sound.play('ting', 2); menu(); };
    document.querySelectorAll('.songbtn[data-k]').forEach(b => b.onclick = () => { Sound.play('tap'); closeModal(); game(b.dataset.k); });
    $('#balClose').onclick = () => { Sound.play('tap'); closeModal(); };
  }
  function game(k) {
    const s = SUBJ[k]; let items; try { items = s.items(10); } catch (e) { items = []; }
    if (!items.length) { openModal('<h1>🎈</h1><p>아직 문제가 없어요!</p><div class="row"><button class="bigbtn" id="balBk">돌아가기</button></div>'); $('#balBk').onclick = menu; return; }
    play({ items, title: `🎈 ${s.name} 끝!`, back: menu, again: () => game(k) });
  }

  // 지도 위쪽에 🎈 버튼
  function addButton() {
    const bar = document.querySelector('#map .btns'); if (!bar || document.getElementById('btnBalloon')) return;
    const b = document.createElement('button'); b.className = 'ibtn'; b.id = 'btnBalloon'; b.setAttribute('aria-label', '풍선 터뜨리기'); b.textContent = '🎈';
    b.onclick = () => { Sound.play('tap'); menu(); };
    bar.insertBefore(b, bar.firstChild);
  }
  addButton();
  return { play, bonus, menu, bonusItems, SUBJ };
})();



