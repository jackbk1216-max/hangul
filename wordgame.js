// ===== 🎮 단어 모험: 듣고 따라 말하고, 그림·글자 게임으로 쉬운 단어를 배워요 =====
// 티니핑: 영어 A~Z (26칸)   아이언맨: 영어 A~Z + 한글 쉬운 낱말 (10칸)
// 칸 하나 = 4단계(따라 말하기 → 첫 글자 → 그림 찾기 → 빈칸/글자 조각) + 선물(별·카드·보물상자)
(function () {
  if (typeof TRACKS === 'undefined' || typeof Kit === 'undefined') return;
  const HERO = !!T.hud;
  const btn = Kit.btn;
  const W = () => {
    const w = (save.wg = save.wg || {});
    w.en = w.en || { best: {}, gold: {} }; w.ko = w.ko || { best: {}, gold: {} };
    w.stars = w.stars || 0; w.wrong = w.wrong || {}; w.owned = w.owned || []; w.worn = w.worn || '';
    w.daily = w.daily || {}; w.boss = w.boss || {}; w.dayN = w.dayN || 0; w.chests = w.chests || 0;
    return w;
  };
  const KO_W = [['고양이', '🐱'], ['강아지', '🐶'], ['토끼', '🐰'], ['사과', '🍎'], ['바나나', '🍌'], ['포도', '🍇'], ['딸기', '🍓'], ['수박', '🍉'], ['우유', '🥛'], ['나무', '🌳'],
    ['구름', '☁️'], ['기차', '🚂'], ['버스', '🚌'], ['자동차', '🚗'], ['비행기', '✈️'], ['모자', '🎩'], ['신발', '👟'], ['가방', '🎒'], ['연필', '✏️'], ['물고기', '🐟'],
    ['오리', '🦆'], ['사자', '🦁'], ['나비', '🦋'], ['거북이', '🐢'], ['코끼리', '🐘'], ['원숭이', '🐵'], ['호랑이', '🐯'], ['병아리', '🐥'], ['무지개', '🌈'], ['풍선', '🎈']];
  const DECO = HERO ? ['🕶️', '🧣', '🎖️', '⚡', '🛡️', '🦸', '👑', '🚀'] : ['🎀', '👑', '🌸', '💎', '🦄', '🎩', '⭐', '🌈'];
  const GREAT = ['잘했어요!', '멋져요!', '최고예요!', '우와!', '대단해요!'];

  // 영어 쉬운 단어 A~Z (두 앱 공통. 아이언맨 앱은 영어 글자 목록이 영웅 이름이라 따로 둬요)
  const EN_W = [['A', 'Apple', '🍎'], ['B', 'Banana', '🍌'], ['C', 'Cat', '🐱'], ['D', 'Dog', '🐶'], ['E', 'Elephant', '🐘'], ['F', 'Fish', '🐟'], ['G', 'Grape', '🍇'], ['H', 'Hat', '🎩'], ['I', 'Ice cream', '🍦'],
    ['J', 'Juice', '🧃'], ['K', 'Kite', '🪁'], ['L', 'Lion', '🦁'], ['M', 'Moon', '🌙'], ['N', 'Nose', '👃'], ['O', 'Orange', '🍊'], ['P', 'Pizza', '🍕'], ['Q', 'Queen', '👸'], ['R', 'Rabbit', '🐰'],
    ['S', 'Star', '⭐'], ['T', 'Tiger', '🐯'], ['U', 'Umbrella', '☂️'], ['V', 'Violin', '🎻'], ['W', 'Whale', '🐳'], ['X', 'Xylophone', '🎹'], ['Y', 'Yo-yo', '🪀'], ['Z', 'Zebra', '🦓']];
  function langs() {
    const en = EN_W.map(([a, t, e]) => [a, '', t, e, t]);
    const out = [{ id: 'en', name: '영어', icon: '🔤', lang: 'en-US', stages: en.map(L => ({ icon: L[3], title: L[0], words: [{ t: L[4] || L[2], e: L[3], k: 'en:' + L[0] }] })) }];
    if (HERO) {
      const st = []; for (let i = 0; i < KO_W.length; i += 3) st.push({ icon: KO_W[i][1], title: String(st.length + 1), words: KO_W.slice(i, i + 3).map(([t, e]) => ({ t, e, k: 'ko:' + t })) });
      out.push({ id: 'ko', name: '한글', icon: '🇰🇷', lang: 'ko-KR', stages: st });
    }
    return out;
  }
  const poolOf = L => L.stages.flatMap(s => s.words);
  const say = (w, L, rate) => L.lang === 'en-US' ? Sound.speak(w.t, 1.1, rate || .8, null, 'en-US') : Sound.speak(w.t, 1.2, rate || .85);
  const guide = i => { const l = (typeof CHAR_LIST !== 'undefined' ? CHAR_LIST : []).filter(o => o.id); return l.length ? l[(i * 3 + 1) % l.length] : DIANA; };
  const deco = () => { const d = W().worn; return d ? `<span class="wgdeco">${d}</span>` : ''; };

  let session = 0, perfRun = 0;
  const alive = my => session === my && $('#modal').classList.contains('show');
  const later = (my, fn, ms) => setTimeout(() => { if (alive(my)) fn(); }, ms);

  // ---------- 허브 ----------
  function hub(langId) {
    session++; if (cur !== 'map') show('map');
    const LS = langs(), L = LS.find(x => x.id === langId) || LS[0], w = W(), data = w[L.id], tot = L.stages.length;
    const done = L.stages.filter((_, i) => data.best[i] > 0).length;
    const open = i => save.free || i === 0 || data.best[i - 1] > 0;
    const wrongN = Object.keys(w.wrong).filter(k => w.wrong[k] > 0 && k.startsWith(L.id + ':')).length;
    const day = dayKey(), dailyDone = w.daily.d === day;
    Sound.play('pop');
    openModal(`<h1>🎮 단어 모험</h1>
      ${LS.length > 1 ? `<div class="row" style="margin-bottom:6px">${LS.map(x => `<button class="bigbtn wgtab" data-l="${x.id}" style="font-size:.7em;${x.id === L.id ? '' : 'opacity:.45;animation:none'}">${x.icon} ${x.name}</button>`).join('')}</div>` : ''}
      <div class="wgsum"><span class="qchar" style="margin:0;position:relative;display:inline-block">${Art.html(guide(done), 0, 54)}${deco()}</span><span>⭐ ${w.stars} · 📇 ${done}/${tot}${w.chests ? ' · 📦' + w.chests : ''}</span></div>
      <div class="wggrid">${L.stages.map((s, i) => { const b = data.best[i] || 0, g = data.gold[i], o = open(i); return `<button class="wgnode${b ? ' done' : ''}${g ? ' gold' : ''}${o ? '' : ' lock'}" data-i="${i}"><span class="wn">${o ? s.icon : '🔒'}</span><small>${s.title}</small><i>${b ? '⭐'.repeat(b) : ''}</i></button>`; }).join('')}
        <button class="wgnode boss${done >= tot ? '' : ' lock'}${w.boss[L.id] ? ' done' : ''}" data-i="boss"><span class="wn">${done >= tot ? '👑' : '🔒'}</span><small>보스전</small><i>${w.boss[L.id] ? '🏅' : ''}</i></button></div>
      <div class="row" style="margin:8px 0 4px"><button class="bigbtn" id="wgDaily" ${btn('green')} style="font-size:.7em">📅 오늘의 단어${dailyDone ? ' ✅' : ''}</button><button class="bigbtn" id="wgAlbum" ${btn('blue')} style="font-size:.7em">📇 카드</button><button class="bigbtn" id="wgDeco" ${btn('purple')} style="font-size:.7em">🎁 꾸미기</button>${wrongN ? `<button class="bigbtn" id="wgRev" style="font-size:.7em">🔁 복습 ${wrongN}</button>` : ''}</div>
      <div class="row"><button class="bigbtn" id="wgClose" ${btn('purple')} style="font-size:.7em">닫기</button></div>`);
    document.querySelectorAll('.wgtab').forEach(b => b.onclick = () => { Sound.play('tap'); hub(b.dataset.l); });
    document.querySelectorAll('.wgnode').forEach(b => b.onclick = () => {
      const i = b.dataset.i;
      if (b.classList.contains('lock')) { Sound.play('soft'); Sound.speak(i === 'boss' ? '카드를 모두 모으면 열려요!' : '앞 칸부터 해볼까요?', 1.3, .9); return; }
      Sound.play('tap'); if (i === 'boss') run({ kind: 'boss', L }); else run({ kind: 'stage', L, idx: +i });
    });
    $('#wgDaily').onclick = () => { Sound.play('tap'); if (dailyDone) { Sound.speak('오늘의 단어는 끝났어요! 내일 또 만나요!', 1.3, .9); return; } run({ kind: 'daily', L }); };
    $('#wgAlbum').onclick = () => { Sound.play('tap'); album(L); };
    $('#wgDeco').onclick = () => { Sound.play('tap'); decoRoom(L); };
    const rv = $('#wgRev'); if (rv) rv.onclick = () => { Sound.play('tap'); run({ kind: 'review', L }); };
    $('#wgClose').onclick = () => { Sound.play('tap'); session++; closeModal(); };
  }

  // ---------- 카드 도감 · 꾸미기 ----------
  function album(L) {
    const data = W()[L.id];
    openModal(`<h1>📇 ${L.name} 단어 카드</h1><div class="wgcards">${L.stages.map((s, i) => data.best[i] ? s.words.map(w => `<div class="wgc${data.gold[i] ? ' gold' : ''}"><span>${w.e}</span><b>${w.t}</b></div>`).join('') : `<div class="wgc off"><span>❓</span><b>${s.title}</b></div>`).join('')}</div>
      <p class="mini">틀리지 않고 끝내면 ✨황금 카드가 돼요!</p><div class="row"><button class="bigbtn" id="wgBk" ${btn('blue')}>돌아가기</button></div>`);
    $('#wgBk').onclick = () => { Sound.play('tap'); hub(L.id); };
  }
  function decoRoom(L) {
    const w = W();
    openModal(`<h1>🎁 꾸미기</h1><div class="wgsum"><span class="qchar" style="margin:0;position:relative;display:inline-block">${Art.html(guide(0), 0, 80)}${deco()}</span></div>
      <div class="wgcards">${DECO.map(d => w.owned.includes(d) ? `<button class="wgc ${w.worn === d ? 'gold' : ''}" data-d="${d}"><span>${d}</span><b>${w.worn === d ? '쓰는 중' : '쓰기'}</b></button>` : `<div class="wgc off"><span>🔒</span><b>상자에서</b></div>`).join('')}</div>
      <div class="row"><button class="bigbtn" id="wgNone" ${btn('purple')} style="font-size:.7em">벗기</button><button class="bigbtn" id="wgBk" ${btn('blue')}>돌아가기</button></div>`);
    document.querySelectorAll('.wgc[data-d]').forEach(b => b.onclick = () => { Sound.play('ting', 2); w.worn = b.dataset.d; persist(); decoRoom(L); });
    $('#wgNone').onclick = () => { Sound.play('tap'); w.worn = ''; persist(); decoRoom(L); };
    $('#wgBk').onclick = () => { Sound.play('tap'); hub(L.id); };
  }

  // ---------- 한 번의 모험(칸·보스·복습·오늘의 단어) ----------
  function run(c) {
    const L = c.L, pool = poolOf(L), my = ++session; c.my = my; c.m = 0; c.pool = pool; c.ti = 0;
    const speakOn = save.wgSpeak !== false;
    let words, tasks = [];
    if (c.kind === 'stage') {
      words = L.stages[c.idx].words; c.ch = guide(c.idx);
      [1, 2, 3, 4].forEach(s => words.forEach(w => tasks.push({ step: s, w })));
      c.tag = `${words[0].e} ${L.id === 'en' ? words[0].t[0] : '칸 ' + L.stages[c.idx].title}`;
    } else if (c.kind === 'daily') {
      const all = pool, w0 = all[(Array.from(dayKey()).reduce((a, ch) => a + ch.charCodeAt(0), 0) * 7) % all.length]; words = [w0]; c.ch = guide(3);
      [1, 2, 3, 4].forEach(s => tasks.push({ step: s, w: w0 })); c.tag = '📅 오늘의 단어';
    } else if (c.kind === 'review') {
      const wr = W().wrong, list = pool.filter(x => wr[x.k] > 0).slice(0, 6); words = list; c.ch = guide(5);
      if (!list.length) { openModal('<h1>🔁 복습</h1><p>틀린 단어가 없어요! 👏</p><div class="row"><button class="bigbtn" id="wgBk">좋아요</button></div>'); $('#wgBk').onclick = () => hub(L.id); return; }
      list.forEach(w => tasks.push({ step: 2 + Math.floor(Math.random() * 3), w })); c.tag = '🔁 복습';
    } else { // boss
      words = shuffle(pool.slice()).slice(0, 10); c.ch = guide(9);
      words.forEach(w => tasks.push({ step: 2 + Math.floor(Math.random() * 3), w })); c.tag = '👑 보스전';
    }
    c.tasks = tasks; c.words = words; c.speakOn = speakOn; c.dots = c.kind === 'stage' || c.kind === 'daily';
    nextTask(c);
  }
  function nextTask(c) {
    if (session !== c.my) return;
    if (c.ti >= c.tasks.length) return finish(c);
    const t = c.tasks[c.ti], fin = () => { c.ti++; nextTask(c); };
    c.step = t.step; c.cq = 0;
    ({ 1: repeatStep, 2: firstStep, 3: popStep, 4: fillStep })[t.step](c, t.w, fin);
  }
  function frame(c, w, inner, footer) {
    const total = c.tasks.length, prog = c.dots
      ? `<div class="wgpath">${[1, 2, 3, 4, 5].map(i => `<i class="${i < c.step ? 'on' : i === c.step ? 'now' : ''}">${i === 5 ? '🎁' : i}</i>`).join('')}</div>`
      : `<div class="wgpath prog"><i class="now" style="width:auto;padding:0 12px">문제 ${c.ti + 1} / ${total}</i></div>`;
    openModal(`<div class="wgtop"><span>${c.tag}</span><span>⭐ ${W().stars}</span></div>${prog}
      <div class="qchar" id="qChar" style="position:relative">${Art.html(c.ch, 0, 56)}${deco()}</div>
      ${inner}
      <div class="row" style="margin-top:6px">${footer || ''}<button class="bigbtn" id="wgStop" ${btn('purple')} style="font-size:.6em">그만하기</button></div>`);
    $('#wgStop').onclick = () => { Sound.play('tap'); session++; hub(c.L.id); };
  }
  const mark = (c, w) => { c.m++; const wr = W().wrong; wr[w.k] = (wr[w.k] || 0) + 1; persist(); };

  // 1단계: 읽어 주면 따라 말해요 (스스로 "말했어요"를 눌러요)
  function repeatStep(c, w, next) {
    const my = c.my;
    frame(c, w, `<div class="wgcard"><div class="wge">${w.e}</div><div class="wgw">${w.t}</div></div><p class="mini wgsub" id="wgSub" style="font-size:1.1em;opacity:1">잘 들어 봐요! 👂</p>`,
      `<button class="bigbtn" id="wgHear" ${btn('blue')} style="font-size:.6em">🔊 다시 듣기</button><button class="bigbtn" id="wgSaid" style="font-size:.8em;opacity:.4" disabled>${c.speakOn ? '🎤 말했어요!' : '다음 ▶'}</button>`);
    const sub = $('#wgSub'), said = $('#wgSaid');
    later(my, () => say(w, c.L), 400); later(my, () => say(w, c.L, .7), 2600);
    later(my, () => { if (sub) sub.textContent = c.speakOn ? '이제 소리 내서 따라 해 봐요! 🎤' : '잘 들었어요! 👏'; said.disabled = false; said.style.opacity = 1; }, 4600);
    $('#wgHear').onclick = () => { Sound.play('tap'); say(w, c.L); };
    said.onclick = () => { if (said.disabled) return; said.disabled = true; Sound.play('ting', 2); confetti(10); const ch = $('#qChar'); if (ch) ch.classList.add('cheer'); Sound.speak(rnd(GREAT), 1.3, .95); setTimeout(() => { if (alive(my)) next(); }, 900); };
  }
  // 공용 보기 고르기
  function choice(c, w, o, next) {
    const my = c.my, opts = shuffle(o.opts.slice());
    frame(c, w, `${o.body}<div class="qopts${opts.length > 3 ? '' : ' c3'}" id="qOpts">${opts.map((p, k) => `<button class="qopt ${o.cls || 'txt'}" data-k="${k}" style="animation-delay:${k * .2}s">${p.h}</button>`).join('')}</div>`,
      `<button class="bigbtn" id="wgHear" ${btn('blue')} style="font-size:.6em">🔊 다시 듣기</button>`);
    later(my, () => say(w, c.L), 300);
    $('#wgHear').onclick = () => { Sound.play('tap'); say(w, c.L); };
    let done = false;
    document.querySelectorAll('#qOpts .qopt').forEach((b, k) => b.onclick = () => {
      if (done) return; const p = opts[k], ch = $('#qChar');
      if (p.ok) {
        done = true; Sound.play('pop'); Sound.play(FX.sfxOk || 'ting', 3); confetti(14); b.classList.add('right'); if (ch) ch.classList.add('cheer');
        if (c.kind === 'review') { const wr = W().wrong; if (wr[w.k] > 0) { wr[w.k]--; if (wr[w.k] <= 0) delete wr[w.k]; persist(); } }
        setTimeout(() => { if (alive(my)) next(); }, 900);
      } else {
        mark(c, w); c.cq++; Sound.play('soft'); b.disabled = true; b.classList.add('wrong'); if (ch) { ch.classList.remove('oops'); void ch.offsetWidth; ch.classList.add('oops'); }
        if (c.cq >= 3) { done = true; document.querySelectorAll('#qOpts .qopt').forEach((x, j) => { x.disabled = true; if (opts[j].ok) x.classList.add('right'); }); Sound.speak(`${w.t}! 이게 정답이에요!`, 1.2, .9); setTimeout(() => { if (alive(my)) next(); }, 2200); }
      }
    });
  }
  const firstOf = (w, L) => L.id === 'en' ? w.t[0].toUpperCase() : w.t[0];
  // 2단계: 그림을 보고 첫 글자 고르기
  function firstStep(c, w, next) {
    const L = c.L, right = firstOf(w, L);
    const others = shuffle(Array.from(new Set(poolOf(L).map(x => firstOf(x, L)))).filter(x => x !== right)).slice(0, 2);
    choice(c, w, { body: `<div class="wgcard"><div class="wge">${w.e}</div><p class="mini" style="font-size:1.1em;opacity:1">${L.id === 'en' ? '첫 글자는 뭘까요?' : '첫 글자는 뭘까요?'} 🤔</p></div>`, opts: [{ h: right, ok: true }].concat(others.map(h => ({ h, ok: false }))), cls: 'txt wgbig' }, next);
  }
  // 3단계: 단어를 듣고 알맞은 그림 찾기
  function popStep(c, w, next) {
    const others = shuffle(poolOf(c.L).filter(x => x.t !== w.t)).slice(0, 3);
    choice(c, w, { body: `<div class="wgcard"><div class="wgw" style="font-size:1.1em">👂 들리는 그림을 찾아요!</div></div>`, opts: [{ h: w.e, ok: true }].concat(others.map(x => ({ h: x.e, ok: false }))), cls: 'wgpic' }, next);
  }
  // 4단계: 영어는 빠진 글자 찾기, 한글은 글자 조각 맞추기
  function fillStep(c, w, next) {
    if (c.L.id === 'en') {
      const cs = Array.from(w.t), idxs = cs.map((ch, i) => /[a-z]/i.test(ch) && i > 0 ? i : -1).filter(i => i > 0), bi = idxs.length ? rnd(idxs) : 0, right = cs[bi].toLowerCase();
      const abc = 'abcdefghijklmnopqrstuvwxyz'.split('').filter(x => x !== right && !w.t.toLowerCase().includes(x));
      const shown = cs.map((ch, i) => i === bi ? '<span class="wgblank">?</span>' : ch).join('');
      choice(c, w, { body: `<div class="wgcard"><div class="wge">${w.e}</div><div class="wgw wgspell">${shown}</div><p class="mini" style="font-size:1.05em;opacity:1">빠진 글자를 찾아요!</p></div>`, opts: [{ h: right, ok: true }].concat(shuffle(abc).slice(0, 2).map(h => ({ h, ok: false }))), cls: 'txt wgbig' }, next);
      return;
    }
    const my = c.my, syl = Array.from(w.t), order = shuffle(syl.map((s, i) => ({ s, i })));
    let at = 0, locked = false;
    frame(c, w, `<div class="wgcard"><div class="wge">${w.e}</div><div class="wgslots" id="wgSl">${syl.map(() => '<span class="slot">?</span>').join('')}</div><p class="mini" style="font-size:1.05em;opacity:1">글자 조각을 순서대로 눌러요!</p></div>
      <div class="qopts c3" id="qOpts">${order.map((o, k) => `<button class="qopt txt wgbig" data-k="${k}">${o.s}</button>`).join('')}</div>`,
      `<button class="bigbtn" id="wgHear" ${btn('blue')} style="font-size:.6em">🔊 다시 듣기</button>`);
    later(my, () => say(w, c.L), 300); $('#wgHear').onclick = () => { Sound.play('tap'); say(w, c.L); };
    document.querySelectorAll('#qOpts .qopt').forEach((b, k) => b.onclick = () => {
      if (locked || b.disabled) return; const ch = $('#qChar');
      if (order[k].s === syl[at]) {
        Sound.play('ting', at); b.disabled = true; b.classList.add('right'); document.querySelectorAll('#wgSl .slot')[at].textContent = syl[at]; document.querySelectorAll('#wgSl .slot')[at].classList.add('on'); at++;
        if (at >= syl.length) { locked = true; Sound.play('pop'); confetti(14); if (ch) ch.classList.add('cheer'); Sound.speak(`${w.t}!`, 1.3, .9); setTimeout(() => { if (alive(my)) next(); }, 1200); }
      } else { mark(c, w); c.cq++; Sound.play('soft'); b.classList.add('wrong'); setTimeout(() => b.classList.remove('wrong'), 400); if (ch) { ch.classList.remove('oops'); void ch.offsetWidth; ch.classList.add('oops'); }
        if (c.cq >= 4) { locked = true; document.querySelectorAll('#wgSl .slot').forEach((s, j) => { s.textContent = syl[j]; s.classList.add('on'); }); Sound.speak(`${w.t}! 이렇게 맞추는 거예요!`, 1.2, .9); setTimeout(() => { if (alive(my)) next(); }, 2200); } }
    });
  }

  // ---------- 끝났을 때 ----------
  function finish(c) {
    const w = W(), data = w[c.L.id], n = c.tasks.length, perfect = c.m === 0;
    const st = perfect ? 3 : c.m <= Math.max(2, Math.round(n / 2)) ? 2 : 1;
    if (c.kind === 'stage') {
      const old = data.best[c.idx] || 0, first = !old; if (st > old) { w.stars += st - old; data.best[c.idx] = st; } if (perfect) data.gold[c.idx] = true;
      if (!save.log) save.log = {}; save.log[dayKey()] = (save.log[dayKey()] || 0) + 1;
      perfRun = perfect ? perfRun + 1 : 0; persist(); if (typeof checkProgress === 'function') checkProgress();
      Sound.play('fanfare'); confetti(perfect ? 110 : 60);
      const ws = c.words, nextOk = c.idx + 1 < c.L.stages.length;
      openModal(`<h1>🎉 ${perfect ? '완벽해요!' : '해냈어요!'}</h1><div class="starrow">${'⭐'.repeat(st).split('').map((s, k) => `<span style="animation-delay:${.1 + k * .25}s">${s}</span>`).join('')}</div>
        <div class="wgcards one">${ws.map(x => `<div class="wgc${perfect ? ' gold' : ''}"><span>${x.e}</span><b>${x.t}</b></div>`).join('')}</div>
        <p>${first ? '🎁 새 단어 카드를 받았어요!' : '다시 해도 멋져요!'}${perfect ? '<br>✨ 황금 카드예요!' : ''}</p>
        <div class="row">${perfect ? '<button class="bigbtn" id="wgBonus" style="font-size:.8em">⚡ 번쩍 보너스</button>' : ''}<button class="bigbtn" id="wgChest" ${btn('green')} style="font-size:.8em">📦 상자 열기</button></div>`);
      const tier = [[10, '👑 10연속 완벽!'], [5, '🎆 5연속 완벽!'], [3, '⭐ 3연속 완벽!']].find(t => perfRun === t[0] || (t[0] === 10 && perfRun > 0 && perfRun % 10 === 0));
      if (tier) { const b = document.createElement('div'); b.className = 'combobanner mid'; b.textContent = tier[1]; document.body.appendChild(b); setTimeout(() => b.remove(), 2200); }
      setTimeout(() => Sound.speak(perfect ? '하나도 안 틀렸어요! 최고예요!' : '잘했어요! 상자를 열어 봐요!', 1.3, .95), 700);
      const after = () => chest(c, nextOk);
      const bo = $('#wgBonus'); if (bo) bo.onclick = () => { Sound.play('tap'); bonus(c, after); };
      $('#wgChest').onclick = () => { Sound.play('tap'); after(); };
    } else if (c.kind === 'daily') {
      w.daily = { d: dayKey() }; w.dayN++; w.stars += 2; persist(); if (typeof checkProgress === 'function') checkProgress();
      Sound.play('fanfare'); confetti(70);
      openModal(`<h1>📅 오늘의 단어 완료!</h1><div class="wgcards one"><div class="wgc gold"><span>${c.words[0].e}</span><b>${c.words[0].t}</b></div></div><p>도장 쾅! ⭐ 보너스 별 2개!</p><div class="row"><button class="bigbtn" id="wgBk" ${btn('blue')}>모험으로</button></div>`);
      $('#wgBk').onclick = () => { Sound.play('tap'); hub(c.L.id); };
    } else if (c.kind === 'review') {
      persist(); Sound.play('fanfare'); confetti(60);
      openModal(`<h1>🔁 복습 끝!</h1><p>잘 기억하고 있어요! 👏</p><div class="row"><button class="bigbtn" id="wgBk" ${btn('blue')}>모험으로</button></div>`); $('#wgBk').onclick = () => { Sound.play('tap'); hub(c.L.id); };
    } else { // boss
      const win = c.m <= 4; if (win) { w.boss[c.L.id] = true; w.stars += 5; w.chests++; } persist(); if (typeof checkProgress === 'function') checkProgress();
      Sound.play(win ? 'fanfare' : 'soft'); if (win) { confetti(130); setTimeout(() => confetti(80), 700); }
      openModal(`<h1>${win ? '🏅 보스 쓰러뜨렸어요!' : '아쉬워요!'}</h1><div class="sticker">${win ? '🏅' : '💪'}</div><p>${win ? '졸업 메달을 받았어요! ⭐ 보너스 별 5개!' : '다시 도전하면 이길 수 있어요!'}</p><div class="row"><button class="bigbtn" id="wgBk" ${btn('blue')}>모험으로</button></div>`);
      setTimeout(() => Sound.speak(win ? '메달을 받았어요! 정말 대단해요!' : '괜찮아요! 다시 해 봐요!', 1.3, .95), 600);
      $('#wgBk').onclick = () => { Sound.play('tap'); hub(c.L.id); };
    }
  }

  // ---------- 보물상자 ----------
  function chest(c, nextOk) {
    const my = c.my; let taps = 0;
    openModal(`<h1>📦 보물상자</h1><div class="wgchest" id="wgBox">📦</div><p class="mini" id="wgCh" style="font-size:1.1em;opacity:1">톡톡 3번 눌러서 열어요!</p>`);
    Sound.speak('톡톡 눌러서 열어 봐요!', 1.3, .95);
    $('#wgBox').onclick = () => {
      if (taps >= 3) return; taps++; Sound.play('tap'); const b = $('#wgBox'); b.classList.remove('shk'); void b.offsetWidth; b.classList.add('shk');
      if (taps < 3) { $('#wgCh').textContent = taps === 1 ? '좋아요! 두 번 더!' : '한 번만 더!'; return; }
      const w = W(), left = DECO.filter(d => !w.owned.includes(d)); let r;
      if (left.length && Math.random() < .65) { const d = rnd(left); w.owned.push(d); if (!w.worn) w.worn = d; r = { e: d, t: `새 꾸미기 아이템이에요! ${w.worn === d ? '바로 달아 줬어요!' : ''}` }; }
      else { w.stars += 2; r = { e: '⭐', t: '반짝 별 2개를 받았어요!' }; }
      persist(); Sound.play('fanfare'); confetti(70);
      openModal(`<h1>🎁 짜잔!</h1><div class="wgchest open">${r.e}</div><p>${r.t}</p>
        <div class="row">${nextOk ? '<button class="bigbtn" id="wgNx" ' + btn('green') + '>다음 칸 ▶</button>' : ''}<button class="bigbtn" id="wgBk" ${btn('blue')}>모험으로</button></div>`);
      Sound.speak('와! 선물이에요!', 1.3, .95);
      const nx = $('#wgNx'); if (nx) nx.onclick = () => { Sound.play('tap'); run({ kind: 'stage', L: c.L, idx: c.idx + 1 }); };
      $('#wgBk').onclick = () => { Sound.play('tap'); hub(c.L.id); };
    };
  }

  // ---------- 번쩍 보너스: 15초 동안 떠오르는 그림 중 알맞은 것을 터뜨려요 (벗어나도 벌 없음) ----------
  function bonus(c, after) {
    if (typeof Balloon !== 'undefined' && Balloon.bonus) { // 풍선 보너스(5문제)로 이어져요
      const items = Balloon.bonusItems(c.L.id === 'en' ? 'wen' : 'wko', 5);
      if (items && items.length) { closeModal(); return Balloon.bonus(items, () => { openModal('<h1>🎈 보너스 끝!</h1><p>잘했어요! 이제 상자를 열어요.</p><div class="row"><button class="bigbtn" id="wgGo" ' + btn('green') + '>📦 상자 열기</button></div>'); $('#wgGo').onclick = () => { Sound.play('tap'); after(); }; }); }
    }
    const my = ++session; c.my = my; const L = c.L, tgt = c.words[0], others = poolOf(L).filter(x => x.t !== tgt.t); let sc = 0, over = false;
    openModal(`<h1>⚡ 번쩍 보너스!</h1><p class="mini" style="font-size:1.1em;opacity:1" id="wgBt">${tgt.t}${L.id === 'en' ? ' ' : josaTxt(tgt.t)}찾아서 터뜨려요! <b id="wgBs">0</b>개</p><div class="wgsky" id="wgSky"></div>`);
    say(tgt, L); const sky = $('#wgSky');
    const spawn = () => {
      if (over || !alive(my)) return; const hit = Math.random() < .4, it = hit ? tgt : rnd(others), b = document.createElement('button'); b.className = 'wgfloat'; b.textContent = it.e; b.style.left = (6 + Math.random() * 76) + '%'; b.style.animationDuration = (4.5 + Math.random() * 1.5) + 's';
      b.onclick = () => { if (b.classList.contains('pop')) return; b.classList.add('pop'); if (hit) { sc++; Sound.play('pop'); Sound.play('ting', sc); const el = $('#wgBs'); if (el) el.textContent = sc; confetti(8, false); } else { Sound.play('soft'); } };
      b.addEventListener('animationend', () => b.remove()); sky.appendChild(b); setTimeout(spawn, 650);
    };
    spawn();
    setTimeout(() => { if (!alive(my)) return; over = true; const w = W(), g = Math.min(3, sc); w.stars += g; persist(); Sound.play('fanfare'); confetti(40);
      openModal(`<h1>⚡ 끝!</h1><p>${sc}개 터뜨렸어요!${g ? `<br>⭐ 보너스 별 ${g}개!` : '<br>다음에 또 해 봐요!'}</p><div class="row"><button class="bigbtn" id="wgGo" ${btn('green')}>📦 상자 열기</button></div>`);
      $('#wgGo').onclick = () => { Sound.play('tap'); after(); }; }, 15000);
  }
  const josaTxt = t => (typeof josa === 'function' ? josa(t, '을', '를') : '를') + ' ';

  // 지도 아래쪽 탭줄(ㄱ·ABC·123·구구단 …)에 🎮 단어 탭을 달아요
  function addTab() {
    const t = $('#tabs'); if (!t || document.getElementById('tabWordGame')) return;
    const n = Object.keys(W().en.best).length, tot = EN_W.length + (HERO ? 10 : 0), nk = HERO ? Object.keys(W().ko.best).length : 0;
    const b = document.createElement('button'); b.className = 'tab'; b.id = 'tabWordGame';
    b.innerHTML = `🎮 ${HERO ? '게임' : '단어'}<small>${n + nk}/${tot}</small>`;
    b.onclick = () => { Sound.play('tap'); hub(); };
    t.appendChild(b);
  }
  const _rt = window.renderTabs;
  if (typeof _rt === 'function') window.renderTabs = function () { const r = _rt.apply(this, arguments); try { addTab(); } catch (e) { } return r; };
  try { addTab(); } catch (e) { }
  window.openWordGame = hub;
  window.wgDebug = { bonus, langs }; // 점검용
  window.WordData = { EN_W, KO_W, HERO }; // 풍선 게임에서 같이 써요
})();
