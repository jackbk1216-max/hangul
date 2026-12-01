// ===== 티니핑 한글 쓰기 — 메인 로직 =====
const $ = s => document.querySelector(s);
const rnd = a => a[Math.floor(Math.random() * a.length)];
const KEY = 'tp_hangul_v1';

// ---------- 저장 ----------
let save = { done: {}, grad: false, bonusGrad: false, aurora: false, music: true, sfx: true };
try { Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { }
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { } };
const doneCount = () => Object.keys(save.done).length;
const baseDone = () => { let n = 0; for (let i = 0; i < BASE_COUNT; i++) if (save.done[i]) n++; return n; };
const isOpen = i => save.free || i === 0 || (i < BASE_COUNT ? !!save.done[i - 1] : (baseDone() === BASE_COUNT && (i === BASE_COUNT || !!save.done[i - 1])));
const charOf = i => CHAR_BY_ID[LEVEL_CHARS[i]];
const pitchOf = i => 0.95 + (i % 7) * 0.1;

// ---------- 화면 ----------
function show(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  $('#' + id).classList.add('active');
  cur = id;
  $('#btnHome').classList.toggle('show', id !== 'start');
  if (id === 'start') renderStart();
  if (id === 'map') renderMap();
  if (id === 'dex') renderDex();
  if (id === 'play') requestAnimationFrame(resizeBoard);
}
let cur = 'start';

function openModal(html) { $('#modalCard').innerHTML = html; $('#modal').classList.add('show'); }
function closeModal() { $('#modal').classList.remove('show'); }

// 배경 반짝이
(function bg() {
  const em = ['✨', '💖', '⭐', '💎', '🎀', '🌸', '🦋', '💜'];
  const el = $('#bg');
  for (let i = 0; i < 18; i++) {
    const s = document.createElement('i');
    s.textContent = rnd(em);
    s.style.left = Math.random() * 100 + 'vw';
    s.style.fontSize = (16 + Math.random() * 26) + 'px';
    s.style.animationDuration = (14 + Math.random() * 18) + 's';
    s.style.animationDelay = (-Math.random() * 30) + 's';
    el.appendChild(s);
  }
})();

// ---------- 시작 ----------
// 대표 3인방: 가운데 다이아나핑, 양옆 하츄핑·오로라핑
function renderStart() {
  $('#startTrio').innerHTML = `<div class="side">${Art.html(HACHU, 0, 240)}</div><div class="mid">${Art.html(DIANA, Art.tierOf(doneCount()), 360)}</div><div class="side">${Art.html(AURORA, 0, 240)}</div>`;
}
renderStart();
// 오른쪽 아래 🔄 : 기록을 모두 지우고 처음(ㄱ)부터 — 실수 방지로 한 번 물어봐요
function resetAll() {
  save.done = {}; save.grad = save.bonusGrad = save.aurora = save.lev = false; persist(); // (자유 선택 설정은 그대로 둬요)
  P = null; $('#lev').classList.remove('show'); closeModal(); show('map');
}
$('#btnHome').onclick = () => {
  Sound.play('tap'); try { speechSynthesis.cancel(); } catch (e) { }
  openModal(`<h1>처음부터 다시 할까요?</h1>${Art.html(DIANA, Art.tierOf(doneCount()), 150)}
    <p>지금까지 모은 친구와 기록이<br>모두 사라져요.</p>
    <div class="row"><button class="bigbtn" id="bResetYes" style="background:linear-gradient(180deg,#ff9aa8,#ff5f7a);box-shadow:0 8px 0 #c93b55">네, 처음부터!</button>
    <button class="bigbtn" id="bResetNo" style="background:linear-gradient(180deg,#8fd8ff,#5a8dff);box-shadow:0 8px 0 #3d63c9">아니요</button></div>`);
  $('#bResetNo').onclick = () => { Sound.play('tap'); closeModal(); };
  $('#bResetYes').onclick = () => { Sound.play('pop'); resetAll(); Sound.speak('처음부터 다시 시작해요! 화이팅!', 1.3, .92); };
};
$('#btnStart').onclick = () => {
  Sound.unlock(); Sound.setSfx(save.sfx); Sound.st.music = save.music;
  Sound.loadVoices(VOICE_FILES); Sound.startMusic(); Sound.play('magic');
  if (!romiLine('hello', '안녕!', () => Sound.speak('나는 다이아나핑이야. 나랑 같이 한글을 써보자!', 1.3, 0.92))) Sound.speak('안녕! 나는 다이아나핑이야. 나랑 같이 한글을 써보자!', 1.3, 0.92);
  show('map');
};
Sound.st.sfx = save.sfx; Sound.st.music = save.music; Sound.probeFile();

// ---------- 지도 ----------
const REP_LINES = {
  diana: ['반짝반짝! 같이 써볼까요?', '내 왕관이 점점 빛나요 ✨', '천천히 쓱쓱~ 할 수 있어요!'],
  hachu: ['사랑의 힘으로 쓱쓱! 💖', '하츄핑이 응원해요!', '오늘도 한 글자 도전!'],
  aurora: ['오로라처럼 반짝! 🌈', '다음 친구가 기다려요!', '오로라핑도 함께 써요!'],
};
let mapRep = DIANA;
function renderMap() {
  const road = $('#road'); road.innerHTML = '';
  const next = LEVELS_RAW.findIndex((_, i) => !save.done[i] && isOpen(i));
  const sec = t => { const d = document.createElement('div'); d.className = 'sec'; d.textContent = t; road.appendChild(d); };
  LEVELS_RAW.forEach((L, i) => {
    if (i === 0) sec('🌸 자음 친구들');
    if (i === 14) sec('🌈 모음 친구들');
    if (i === BASE_COUNT) sec(baseDone() === BASE_COUNT ? '💎 보너스 글자' : '🔒 보너스 (24개 다 쓰면 열려요)');
    const b = document.createElement('button');
    const open = isOpen(i), d = save.done[i];
    b.className = 'node' + (d ? ' done' : '') + (!open ? ' lock' : '') + (i === next ? ' next' : '') + (d && d.perfect ? ' perfect' : '');
    b.innerHTML = `<span class="gl">${L[0]}</span>` + (d ? `<span class="stars">⭐⭐⭐</span><span class="thumb">${Art.html(charOf(i), 0, 44)}</span>` : '');
    b.onclick = () => { if (!open) { Sound.play('soft'); Sound.speak('앞에 있는 글자부터 해볼까요?', 1.3, .9); return; } Sound.play('tap'); startLevel(i); };
    road.appendChild(b);
  });
  // 길 위 안내자는 대표 3인방이 번갈아 나와요 (다이아나핑이 제일 자주)
  mapRep = rnd([DIANA, DIANA, HACHU, AURORA]);
  if (mapRep.id === 'aurora' && !save.aurora) mapRep = DIANA;
  $('#mapDiana').innerHTML = Art.html(mapRep, mapRep.id === 'diana' ? Art.tierOf(doneCount()) : 0, 68);
  $('#starCount').textContent = '⭐ ' + (doneCount() * 3);
  $('#mapBubble').textContent = rnd(REP_LINES[mapRep.id]);
  syncBtns();
  const n = road.querySelector('.next'); if (n) setTimeout(() => n.scrollIntoView({ block: 'center', behavior: 'smooth' }), 100);
}
function syncBtns() {
  $('#btnMusic').classList.toggle('off', !save.music);
  $('#btnSfx').classList.toggle('off', !save.sfx);
}
$('#btnMusic').onclick = () => { save.music = !save.music; persist(); Sound.setMusic(save.music); syncBtns(); };
$('#btnSfx').onclick = () => { save.sfx = !save.sfx; persist(); Sound.setSfx(save.sfx); if (save.sfx) Sound.play('tap'); syncBtns(); };
// ⚙️ 설정 (어른용): 길게 눌러야 열려요. 자유 선택 모드 = 모든 글자를 순서와 상관없이 고를 수 있어요
(function settings() {
  const b = $('#btnSet'); let t = null, opened = false;
  function openSettings() {
    opened = true; Sound.play('pop');
    const on = !!save.free;
    openModal(`<h1>⚙️ 설정 (어른용)</h1>
      <p><b>글자 고르는 방법</b></p>
      <div class="row" style="margin-bottom:10px">
        <button class="bigbtn" id="setOrder" style="${on ? 'opacity:.45;animation:none' : ''}">${on ? '' : '✔ '}순서대로</button>
        <button class="bigbtn" id="setFree" style="background:linear-gradient(180deg,#8fd8ff,#5a8dff);box-shadow:0 8px 0 #3d63c9;${on ? '' : 'opacity:.45;animation:none'}">${on ? '✔ ' : ''}내가 고를래요</button>
      </div>
      <p class="mini">${on ? '지금은 모든 글자가 열려 있어서, 어느 글자부터든 시작할 수 있어요.' : '지금은 ㄱ부터 차례로 열려요. (기본)'}<br>모은 친구와 기록은 그대로 유지돼요.</p>
      <div class="row"><button class="bigbtn" id="setClose" style="background:linear-gradient(180deg,#c9a7ff,#9b6bff);box-shadow:0 8px 0 #6f45c9">닫기</button></div>
      <p class="mini" style="margin-top:8px">${APP_VER}</p>`);
    $('#setOrder').onclick = () => { save.free = false; persist(); Sound.play('tap'); closeModal(); renderMap(); };
    $('#setFree').onclick = () => { save.free = true; persist(); Sound.play('magic'); closeModal(); renderMap(); };
    $('#setClose').onclick = () => { Sound.play('tap'); closeModal(); };
  }
  const start = () => { opened = false; t = setTimeout(openSettings, 1000); };
  const stop = () => clearTimeout(t);
  b.addEventListener('pointerdown', start);
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(e => b.addEventListener(e, stop));
  b.addEventListener('click', () => { if (!opened) { $('#mapBubble').textContent = '⚙️ 어른은 길게 눌러 주세요'; Sound.play('soft'); } });
})();
$('#btnDex').onclick = () => { Sound.play('tap'); show('dex'); };
$('#dexBack').onclick = () => { Sound.play('tap'); show('map'); };
(function longPressReset() {
  let t; const b = $('#btnReset');
  const start = () => { t = setTimeout(() => { if (confirm('처음부터 다시 시작할까요? (모은 친구가 모두 사라져요)')) { save.done = {}; save.grad = save.bonusGrad = save.aurora = save.lev = false; persist(); renderMap(); } }, 1500); };
  b.addEventListener('pointerdown', start); ['pointerup', 'pointerleave', 'pointercancel'].forEach(e => b.addEventListener(e, () => clearTimeout(t)));
})();

// ---------- 도감 ----------
function charUnlocked(id) {
  if (id === 'diana') return true;
  if (id === 'aurora' && save.aurora) return true;
  return LEVEL_CHARS.some((c, i) => c === id && save.done[i]);
}
function renderDex() {
  const g = $('#dexGrid'); g.innerHTML = '';
  let have = 0, total = 0;
  const sec = t => { const d = document.createElement('div'); d.className = 'sec2'; d.textContent = t; g.appendChild(d); };
  const card = (o, unlocked, label, sp, pitch, photo) => {
    total++; if (unlocked) have++;
    const d = document.createElement('div');
    d.className = 'dcard' + (unlocked ? '' : ' lock') + (sp ? ' sp' : '');
    const pic = photo ? Art.photo(o, 96) : Art.html(o, o.id === 'diana' ? Art.tierOf(doneCount()) : 0, 96);
    d.innerHTML = (label ? `<span class="lt">${label}</span>` : '') + pic + `<div class="nm">${unlocked ? o.name : '???'}</div>`;
    d.onclick = () => {
      if (!unlocked) { Sound.play('soft'); Sound.speak('아직 만나지 못한 친구예요. 글자를 써서 만나요!', 1.3, .9); return; }
      Sound.play('pop'); d.classList.remove('bump'); void d.offsetWidth; d.classList.add('bump');
      if (o.id === 'romi' && Sound.playVoice('romi_' + rnd([...Object.keys(ROMI), 'hello', 'thanks']))) return; // 로미 카드는 로미 목소리로
      if (o.id === 'hachu' && Sound.playVoice('romi_hachu')) return; // 하츄핑 카드는 로미가 "하츄!"
      Sound.speak(o.say, pitch, .9);
    };
    g.appendChild(d);
  };
  const firstLetter = id => { const i = LEVEL_CHARS.indexOf(id); return i >= 0 ? LEVELS_RAW[i][0] : ''; };
  sec('💖 대표 친구들');
  REPS.forEach((o, k) => card(o, charUnlocked(o.id), '', true, [1.35, 1.2, 1.5][k]));
  sec('🌸 티니핑 친구들');
  CHAR_LIST.filter(o => !o.rep).forEach((o, k) => card(o, charUnlocked(o.id), firstLetter(o.id), false, 0.95 + (k % 7) * 0.1));
  sec(save.grad ? '🎬 영화 친구들 (고래보석의 전설)' : '🔒 영화 친구들 (24글자를 다 쓰면 열려요)');
  MOVIE.forEach((o, k) => card(o, !!save.grad, '', false, 0.9 + (k % 4) * 0.2, true));
  card(LEVIERS, !!save.lev, '', false, 1.1, true);
  $('#dexCount').textContent = `${have} / ${total}`;
}

// ---------- 쓰기 엔진 ----------
const cv = $('#board'), cx = cv.getContext('2d');
let P = null, K = 4, dpr = 1;

function dist(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }
function plen(p) { let l = 0; for (let i = 1; i < p.length; i++) l += dist(p[i - 1], p[i]); return l; }
function resample(p, n) {
  const L = plen(p); if (L === 0) return Array(n).fill(p[0]);
  const out = [p[0]], step = L / (n - 1); let acc = 0, i = 1, prev = p[0];
  while (out.length < n - 1 && i < p.length) {
    const d = dist(prev, p[i]);
    if (acc + d >= step) { const t = (step - acc) / d; const q = [prev[0] + (p[i][0] - prev[0]) * t, prev[1] + (p[i][1] - prev[1]) * t]; out.push(q); prev = q; acc = 0; }
    else { acc += d; prev = p[i]; i++; }
  }
  out.push(p[p.length - 1]); return out;
}
function minD(pt, arr) { let m = 1e9; for (const q of arr) { const d = dist(pt, q); if (d < m) m = d; } return m; }

function evaluate(Eraw, Uraw) {
  const E = resample(Eraw, 50), lenE = plen(E), lenU = plen(Uraw);
  if (Uraw.length < 3 || lenU < lenE * 0.5) return 'short';
  const U = resample(Uraw, 50);
  const sc = Math.max(0.65, Math.min(1, lenE / 70));
  const closed = dist(E[0], E[E.length - 1]) < 8;
  if (!closed) {
    if (dist(U[0], E[0]) > 26 * sc) return 'start';
    if (dist(U[49], E[49]) > 30 * sc) return 'end';
  }
  let cov = 0; for (const p of E) if (minD(p, U) <= 22 * sc) cov++;
  if (cov / E.length < 0.75) return 'cover';
  let pre = 0; for (const q of U) if (minD(q, E) <= 25 * sc) pre++;
  if (pre / U.length < 0.8) return 'shape';
  return 'ok';
}

function resizeBoard() {
  const st = $('.stage'); if (!st) return;
  const s = Math.max(200, Math.min(st.clientWidth - 8, st.clientHeight - 14, 640));
  dpr = window.devicePixelRatio || 1;
  cv.style.width = cv.style.height = s + 'px';
  cv.width = cv.height = Math.round(s * dpr); K = s / 100;
}
window.addEventListener('resize', () => { if (cur === 'play') resizeBoard(); fxResize(); });

function say(t, speak, pitch) { $('#say').textContent = t; if (speak) Sound.speak(typeof speak === 'string' ? speak : t, pitch || (P ? pitchOf(P.idx) : 1.3), .9); }

function startLevel(i) {
  const L = LEVELS_RAW[i], ch = charOf(i);
  const intro = `
    <h1>${ch.name} 등장!</h1>
    ${Art.html(ch, 0, 200)}
    <p style="font-size:clamp(40px,9vw,72px);margin:4px 0;color:#e0489e">${L[0]} <span style="font-size:.5em;color:var(--ink)">${L[1]}</span></p>
    <p>${L[3]} ${L[2]} 할 때 <b>${L[1]}</b>!</p>
    <div class="row"><button class="bigbtn" id="goWrite">써볼래요! ✏️</button></div>`;
  openModal(intro); Sound.play('pop'); Sound.play('sparkle');
  const introSay = () => Sound.speak(`${ch.name}이야! ${L[1]}! ${L[2]} 할 때 ${L[1]}. 같이 써볼까?`, pitchOf(i), .88);
  if (ch.id === 'hachu') { if (!romiLine('hachu', '하츄!', introSay)) introSay(); } else introSay(); // 하츄핑이 나올 땐 로미가 먼저 "하츄!"
  $('#goWrite').onclick = () => { Sound.play('tap'); closeModal(); beginWriting(i); };
}

function beginWriting(i) {
  const L = LEVELS_RAW[i];
  P = { idx: i, strokes: S[L[0]], round: 0, si: 0, fails: 0, hints: 0, completed: [], cur: null, pid: null, parts: [], demo: null, hint: false, lock: false, t: 0, flash: 0 };
  $('#lgl').textContent = L[0]; $('#lnm').textContent = L[1]; $('#lex').textContent = L[3];
  $('#playPing').innerHTML = Art.html(charOf(i), 0, 68);
  show('play'); drawRounds();
  setTimeout(() => say('화살표를 따라 써요!', '화살표를 따라서 써볼까요? 반짝이는 점에서 시작!'), 300);
}
function drawRounds() {
  const r = $('#rounds'); r.innerHTML = '';
  ['💗', '💗', '👑'].forEach((e, i) => { const s = document.createElement('span'); s.textContent = e; if (i <= P.round) s.className = 'on'; r.appendChild(s); });
}
$('#btnBack').onclick = () => { Sound.play('tap'); P = null; $('#lev').classList.remove('show'); speechSynthesis && speechSynthesis.cancel(); show('map'); };

// --- 입력 ---
function ptr(e) { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100]; }
cv.addEventListener('pointerdown', e => {
  if (!P || P.lock || P.demo || P.pid !== null) return;
  e.preventDefault(); P.pid = e.pointerId; try { cv.setPointerCapture(e.pointerId); } catch (_) { }
  P.cur = [ptr(e)];
});
cv.addEventListener('pointermove', e => {
  if (!P || e.pointerId !== P.pid) return; e.preventDefault();
  const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
  for (const ev of (evs.length ? evs : [e])) { const p = ptr(ev); const l = P.cur[P.cur.length - 1]; if (dist(p, l) > 0.8) P.cur.push(p); }
});
function endStroke(e) {
  if (!P || e.pointerId !== P.pid) return;
  const U = P.cur; P.cur = null; P.pid = null;
  if (!U || U.length < 3 || plen(U) < 6) { say(rnd(HINT)); P.flash = 1; return; }
  const E = P.strokes[P.si];
  const res = evaluate(E, U);
  if (res === 'ok') strokeOk(U); else strokeFail(res);
}
cv.addEventListener('pointerup', endStroke); cv.addEventListener('pointercancel', endStroke);
document.addEventListener('touchmove', e => { if (e.target === cv) e.preventDefault(); }, { passive: false });

function sparkBurst(x, y, n = 14, cols = ['#ff7ac8', '#ffd54f', '#7de3ff', '#fff', '#b388ff']) {
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, s = 20 + Math.random() * 40; P.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 10, l: 1, c: rnd(cols), r: 1 + Math.random() * 2 }); }
}
function strokeOk(U, auto) {
  const E = P.strokes[P.si];
  P.completed[P.si] = auto ? E : U; P.f = 0; P.hint = false;
  const end = E[E.length - 1]; sparkBurst(end[0], end[1], 12);
  Sound.play('ting', P.si);
  P.si++;
  if (P.si >= P.strokes.length) { roundDone(); }
  else say(rnd(['좋아요!', '잘했어요!', '다음 획!', '쓱쓱~ 멋져요!']));
}
// 로미 목소리 (녹음 파일). 파일이 없거나 소리를 끈 경우엔 기계음 칭찬으로 대신해요.
const ROMI = { good: '잘했어!', wow: '우와!', best: '최고야!', clap: '짝짝짝!' };           // 칭찬
const ROMI_CHEER = { cheer: '힘내!', ok: '괜찮아!', can: '할 수 있어!' };                   // 틀렸을 때 응원
const VOICE_FILES = {};
['good', 'wow', 'best', 'clap', 'cheer', 'ok', 'can', 'hello', 'thanks', 'hachu'].forEach(k => VOICE_FILES['romi_' + k] = `assets/audio/voice/romi_${k}.wav`);
Sound.loadVoices(VOICE_FILES); // 미리 읽어 두기
// 로미 목소리 + 얼굴 말풍선. 재생되면 true, 안 되면 false(호출한 쪽에서 기계음으로 대신)
function romiLine(key, text, onend) {
  if (!Sound.playVoice('romi_' + key, onend)) return false;
  showRomi(text); return true;
}
let romiT = null;
function showRomi(text) {
  $('#romiSay').textContent = text; const el = $('#romiTalk'); el.classList.add('show');
  clearTimeout(romiT); romiT = setTimeout(() => el.classList.remove('show'), 1800);
}
function praise(onend, key) {
  const k = key || rnd(Object.keys(ROMI));
  if (Sound.playVoice('romi_' + k, onend)) { showRomi(ROMI[k]); return ROMI[k]; }
  const t = rnd(PRAISE); Sound.speak(t, 1.3, .9, onend); return t;
}

// 틀렸을 때 레비어스가 응원하러 나와요 (너무 자주 나오지 않게 8초에 한 번)
let levAt = 0;
// 레비어스 사진이 나오고, 응원 목소리는 로미가 해줘요. 목소리가 나갔으면 true
function showLeviers() {
  const now = performance.now(); if (now - levAt < 8000) return false; levAt = now;
  if (!save.lev) { save.lev = true; persist(); }
  const k = rnd(Object.keys(ROMI_CHEER));
  let voiced = Sound.playVoice('romi_' + k);
  const t = voiced ? ROMI_CHEER[k] : rnd(LEV_SAY); $('#levSay').textContent = t;
  const el = $('#lev'); el.classList.add('show'); if (!voiced) { Sound.play('pop'); Sound.speak(t, 1.1, 0.95); }
  setTimeout(() => el.classList.remove('show'), 3200);
  return voiced;
}
function strokeFail(res) {
  P.f = (P.f || 0) + 1; P.fails++; Sound.play('soft'); const voiced = showLeviers();
  if (P.f >= 5) { say('다이아나핑이 도와줬어요!', voiced ? false : '괜찮아요! 다이아나핑이 도와줄게요!'); strokeOk(null, true); return; }
  if (P.f === 3) { P.hints++; say('이렇게 쓱~ 해봐요!', voiced ? false : '이렇게 쓰는 거예요. 잘 보세요!'); startDemo(); return; }
  if (P.f === 2) { P.hint = true; }
  const msg = res === 'start' ? '반짝이는 점에서 시작해요!' : res === 'end' ? '끝까지 쭉~ 써요!' : rnd(CHEER);
  say(msg, (P.f === 2 && !voiced) ? msg : false);
}
function startDemo() {
  P.demo = { t: 0, pts: resample(P.strokes[P.si], 40) }; P.hint = true;
}

function roundDone() {
  P.lock = true; Sound.play('round'); sparkBurst(50, 50, 40);
  const last = P.round >= 2;
  if (last) { finishLevel(); return; }
  say(praise());
  setTimeout(() => {
    P.round++; P.si = 0; P.completed = []; P.f = 0; P.hint = false; P.lock = false; drawRounds();
    if (P.round === 1) say('한 번 더! 잘하고 있어요!', '한 번 더 써볼까요? 잘하고 있어요!');
    else {
      say('이번엔 혼자서! 점선이 없어요!', false);
      if (!romiLine('can', '할 수 있어!', () => Sound.speak('이번엔 점선이 없어요. 혼자서 써볼까요?', 1.3, .9))) Sound.speak('이번엔 점선이 없어요. 혼자서 써볼까요? 할 수 있어요!', 1.3, .9);
    }
  }, 1400);
}

// --- 그리기 루프 ---
const INK = ['#ff5fb4', '#a45cff', '#35a8ff', '#ff8f3c', '#2fcf8a'];
function pathOf(c, pts) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i++) { const m = [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2]; c.quadraticCurveTo(pts[i][0], pts[i][1], m[0], m[1]); } c.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]); }
function dotted(pts, col, w, a) { cx.save(); cx.globalAlpha = a; cx.strokeStyle = col; cx.lineWidth = w; cx.lineCap = 'round'; cx.lineJoin = 'round'; cx.setLineDash([0.1, 11]); pathOf(cx, pts); cx.stroke(); cx.restore(); }
function ink(pts, i, w = 8.5) {
  if (pts.length < 2) { cx.fillStyle = INK[i % 5]; cx.beginPath(); cx.arc(pts[0][0], pts[0][1], w / 2, 0, 7); cx.fill(); return; }
  cx.save(); cx.lineCap = 'round'; cx.lineJoin = 'round';
  cx.strokeStyle = INK[i % 5]; cx.lineWidth = w; pathOf(cx, pts); cx.stroke();
  cx.strokeStyle = 'rgba(255,255,255,.55)'; cx.lineWidth = w * .28; cx.translate(-1, -1); pathOf(cx, pts); cx.stroke(); cx.restore();
}
function arrow(p, q, col) {
  const a = Math.atan2(q[1] - p[1], q[0] - p[0]);
  cx.save(); cx.translate(p[0] + Math.cos(a) * 13, p[1] + Math.sin(a) * 13); cx.rotate(a);
  cx.fillStyle = col; cx.beginPath(); cx.moveTo(6, 0); cx.lineTo(-3, -5); cx.lineTo(-3, 5); cx.closePath(); cx.fill(); cx.restore();
}

let last = 0;
function frame(ts) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (ts - last) / 1000 || 0.016); last = ts;
  fxStep(dt);
  if (cur !== 'play' || !P) return;
  P.t += dt;
  cx.setTransform(dpr * K, 0, 0, dpr * K, 0, 0);
  cx.clearRect(0, 0, 100, 100);
  // 바탕 격자(십자 점선)
  cx.save(); cx.strokeStyle = '#e8d8fa'; cx.lineWidth = .8; cx.setLineDash([2, 3]);
  cx.beginPath(); cx.moveTo(50, 4); cx.lineTo(50, 96); cx.moveTo(4, 50); cx.lineTo(96, 50); cx.stroke(); cx.restore();
  const guide = P.round < 2, S_ = P.strokes;
  // 가이드
  S_.forEach((s, i) => { if (P.completed[i]) return; if (guide) dotted(s, '#c9a7ff', 5.5, i === P.si ? 0 : .8); });
  // 완료 획
  P.completed.forEach((s, i) => { if (s) ink(s, i); });
  // 현재 획 힌트
  const E = S_[P.si];
  if (E && !P.lock && (guide || P.hint)) {
    dotted(E, '#ff5fb4', 6.5, .95);
    const pulse = 1 + .25 * Math.sin(P.t * 7);
    cx.fillStyle = '#ff5fb4'; cx.beginPath(); cx.arc(E[0][0], E[0][1], 6.2 * pulse, 0, 7); cx.fill();
    cx.fillStyle = '#fff'; cx.font = 'bold 7px sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(P.si + 1, E[0][0], E[0][1] + .5);
    const e2 = E[Math.min(E.length - 1, 1)]; if (E.length > 1) arrow(E[0], e2, '#ff5fb4');
  }
  // 데모
  if (P.demo) {
    P.demo.t += dt / 1.6; const t = Math.min(1, P.demo.t), n = Math.max(2, Math.floor(t * P.demo.pts.length));
    const part = P.demo.pts.slice(0, n); ink(part, P.si, 8.5);
    const h = part[part.length - 1]; cx.font = '14px sans-serif'; cx.textAlign = 'left'; cx.textBaseline = 'top'; cx.fillText('👆', h[0] - 3, h[1] - 2);
    if (P.demo.t > 1.3) P.demo = null;
  }
  // 지금 쓰는 중
  if (P.cur && P.cur.length) ink(P.cur, P.si);
  // 반짝이
  for (let i = P.parts.length - 1; i >= 0; i--) {
    const p = P.parts[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 40 * dt; p.l -= dt * 1.4;
    if (p.l <= 0) { P.parts.splice(i, 1); continue; }
    cx.globalAlpha = p.l; cx.fillStyle = p.c; cx.beginPath(); cx.arc(p.x, p.y, p.r * p.l + .4, 0, 7); cx.fill(); cx.globalAlpha = 1;
  }
}
requestAnimationFrame(frame);

// ---------- 폭죽 ----------
const fxc = $('#fx'), fxx = fxc.getContext('2d'); let fparts = [];
function fxResize() { const d = window.devicePixelRatio || 1; fxc.width = innerWidth * d; fxc.height = innerHeight * d; fxx.setTransform(d, 0, 0, d, 0, 0); }
fxResize();
function confetti(n = 70, burst = true) {
  const em = ['💖', '⭐', '✨', '🎀', '💎', '🌸', '💜', '🎉'];
  for (let i = 0; i < n; i++) {
    const fromTop = !burst;
    fparts.push({ x: fromTop ? Math.random() * innerWidth : innerWidth / 2 + (Math.random() - .5) * 200, y: fromTop ? -30 : innerHeight * .55,
      vx: (Math.random() - .5) * (burst ? 900 : 120), vy: burst ? -300 - Math.random() * 700 : 80 + Math.random() * 120, e: rnd(em), s: 20 + Math.random() * 26, r: Math.random() * 6, vr: (Math.random() - .5) * 8, l: 1 });
  }
}
function fxStep(dt) {
  if (!fparts.length) return;
  fxx.clearRect(0, 0, innerWidth, innerHeight);
  for (let i = fparts.length - 1; i >= 0; i--) {
    const p = fparts[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 900 * dt; p.vx *= .99; p.r += p.vr * dt; p.l -= dt * .28;
    if (p.y > innerHeight + 40 || p.l <= 0) { fparts.splice(i, 1); continue; }
    fxx.save(); fxx.translate(p.x, p.y); fxx.rotate(p.r); fxx.globalAlpha = Math.min(1, p.l * 2); fxx.font = p.s + 'px serif'; fxx.textAlign = 'center'; fxx.textBaseline = 'middle'; fxx.fillText(p.e, 0, 0); fxx.restore();
  }
  if (!fparts.length) fxx.clearRect(0, 0, innerWidth, innerHeight);
}

// ---------- 레벨 완료 ----------
function finishLevel() {
  const i = P.idx, L = LEVELS_RAW[i], ch = charOf(i);
  const perfect = P.fails === 0 && P.hints === 0;
  const before = Art.tierOf(doneCount());
  const first = !save.done[i];
  save.done[i] = { perfect: perfect || (save.done[i] && save.done[i].perfect) || false };
  persist();
  const after = Art.tierOf(doneCount());
  const nextI = (() => { for (let k = i + 1; k < LEVELS_RAW.length; k++) if (isOpen(k)) return k; return -1; })();

  Sound.play('fanfare'); setTimeout(() => Sound.play('clap'), 500); confetti(perfect ? 120 : 70); if (perfect) setTimeout(() => confetti(70), 600);
  const rk = rnd(Object.keys(ROMI));
  const praiseTxt = Sound.voiceDur('romi_' + rk) ? ROMI[rk] : rnd(PRAISE);
  setTimeout(() => praise(() => Sound.speak(`${L[1]}을 다 썼어요! ${ch.name}이 도감에 들어왔어요!`, 1.3, .9), rk), 700);
  const dress = after > before ? `<p style="color:#e0489e">✨ 다이아나핑이 새 옷으로 갈아입었어요! ✨</p><div style="width:130px;margin:0 auto">${Art.html(DIANA, after, 130)}</div>` : '';
  setTimeout(() => {
    openModal(`
      <h1>${praiseTxt}</h1>
      <div class="starrow"><span style="animation-delay:.1s">⭐</span><span style="animation-delay:.35s">⭐</span><span style="animation-delay:.6s">⭐</span>${perfect ? '<span style="animation-delay:.85s">💎</span>' : ''}</div>
      ${Art.html(ch, 0, 170)}
      <p><b>${ch.name}</b>이(가) 도감에 들어왔어요! 📖</p>
      ${dress}
      <div class="row">${nextI >= 0 ? '<button class="bigbtn" id="bNext">다음 글자 ▶</button>' : ''}<button class="bigbtn" id="bMap" style="background:linear-gradient(180deg,#8fd8ff,#5a8dff);box-shadow:0 8px 0 #3d63c9">지도 🗺️</button></div>`);
    const cont = (fn) => { Sound.play('tap'); closeModal(); chain(i, fn); };
    const bn = $('#bNext'); if (bn) bn.onclick = () => cont(() => startLevel(nextI));
    $('#bMap').onclick = () => cont(() => show('map'));
  }, 900);
  P.lock = true;
}
// 특별 이벤트(오로라핑 / 졸업) 이어서 보여주기
function chain(i, then) {
  const n = baseDone();
  if (!save.aurora && n >= AURORA_AT) {
    save.aurora = true; persist(); Sound.play('magic'); confetti(60);
    Sound.speak('와! 특별 손님이야! 오로라핑이 놀러왔어요!', 1.5, .9);
    openModal(`<h1>🌈 특별 손님 등장! 🌈</h1>${Art.html(AURORA, 0, 210)}<p><b>오로라핑</b>이 놀러왔어요!<br>도감에서 만나요 📖</p><div class="row"><button class="bigbtn" id="bOk">와아! 💜</button></div>`);
    $('#bOk').onclick = () => { Sound.play('tap'); closeModal(); chain(i, then); }; return;
  }
  if (!save.grad && n >= BASE_COUNT) {
    save.grad = true; persist(); Sound.play('fanfare'); setTimeout(() => { Sound.play('clap', 2.5); confetti(150); }, 400); setTimeout(() => confetti(120), 1500);
    Sound.speak('축하해요! 자음과 모음을 모두 썼어요! 다이아나핑이 졸업장을 줄게요!', 1.3, .9, () => romiLine('thanks', '고마워!'));
    openModal(`<div class="cert"><h1>🎓 졸업장 🎓</h1><div style="width:190px;margin:0 auto">${Art.html(DIANA, 4, 190)}</div>
      <p>ㄱ부터 ㅣ까지<br><b>24글자를 모두 썼어요!</b><br>정말 정말 대단해요! 💖</p>
      <div class="party">${CHAR_LIST.map(o => Art.html(o, 0, 54)).join('')}</div>
      <p class="mini">다이아나핑 · 오로라핑 · 티니핑 친구들이 박수 짝짝짝!</p></div>
      <div class="row" style="margin-top:12px"><button class="bigbtn" id="bOk">보너스 글자 도전! 💎</button></div>`);
    $('#bOk').onclick = () => { Sound.play('tap'); closeModal(); then(); }; return;
  }
  if (!save.bonusGrad && n >= BASE_COUNT && LEVELS_RAW.slice(BASE_COUNT).every((_, k) => save.done[BASE_COUNT + k])) {
    save.bonusGrad = true; persist(); Sound.play('fanfare'); confetti(160);
    Sound.speak('우와! 보너스 글자까지 전부 마스터! 한글 박사님이에요!', 1.3, .9, () => romiLine('thanks', '고마워!'));
    openModal(`<h1>👑 한글 박사 👑</h1><div style="width:200px;margin:0 auto">${Art.html(DIANA, 4, 200)}</div><p>보너스 글자까지 모두 썼어요!<br>이제 진짜 한글 박사님!</p><div class="row"><button class="bigbtn" id="bOk">야호! 🎉</button></div>`);
    $('#bOk').onclick = () => { Sound.play('tap'); closeModal(); then(); }; return;
  }
  then();
}

// ---------- 기타 ----------
document.addEventListener('visibilitychange', () => { if (document.hidden) Sound.stopMusic(); else if (save.music && cur !== 'start') Sound.startMusic(); });
const APP_VER = 'v11 · 설정(자유 선택 모드)';
$('#ver').textContent = APP_VER;
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js').then(r => r.update && r.update()).catch(() => { });
  // 새 버전이 받아지면 저절로 다시 불러와요 (처음 설치할 때는 제외)
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadController && !reloaded && !P) { reloaded = true; location.reload(); } });
}
