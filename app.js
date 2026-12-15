// ===== 티니핑 한글 쓰기 — 메인 로직 =====
const $ = s => document.querySelector(s);
const rnd = a => a[Math.floor(Math.random() * a.length)];
// 테마 설정 T: 티니핑(기본) / 어벤져스 등. 다른 테마는 페이지에서 window.TT 로 덮어써요.
const T = Object.assign({
  key: 'tp_hangul_v1', noVoice: false, movie: true,
  repsTitle: '💖 대표 친구들', friendsTitle: '🌸 티니핑 친구들', freshTitle: '✨ 새 티니핑 친구들 (ABC·123에서 만나요)',
  crowd: '티니핑 친구들', dressWhat: '새 옷으로 갈아입었어요!', numSec: '🔢 숫자 친구들 (1~9, 0)',
  numGrad: '1부터 9, 그리고 0까지<br><b>숫자 10개를 모두 썼어요!</b>', ver: 'v34 · 숫자 500 · 숫자 정확하게',
  repLines: {
    diana: ['반짝반짝! 같이 써볼까요?', '내 왕관이 점점 빛나요 ✨', '천천히 쓱쓱~ 할 수 있어요!'],
    hachu: ['사랑의 힘으로 쓱쓱! 💖', '하츄핑이 응원해요!', '오늘도 한 글자 도전!'],
    aurora: ['오로라처럼 반짝! 🌈', '다음 친구가 기다려요!', '오로라핑도 함께 써요!'],
  },
}, window.TT || {});
const KEY = T.key;
// 화면 효과 설정 (테마가 덮어써요): 글자 색·빛, 힌트 색, 리펄서 링, 스캔 선, 콤보, 소리 이름 등
const FLASHY = !T.fx || !!T.magic;
const MAGIC = !T.fx;   // 티니핑 기본 테마만 반짝 마법 효과 (어벤져스는 자기 HUD 효과를 써요)
const FX = Object.assign({ hint: '#ff5fb4', guide: '#c9a7ff', cross: '#e8d8fa' },
  MAGIC ? { glow: true, trail: true, rings: true, petal: ['✨', '💖', '⭐', '🌸', '💜', '🦋'], ring: '#ff9ad8', spark: ['#ff7ac8', '#ffd54f', '#7de3ff', '#ffffff', '#b388ff'] } : {}, T.fx || {});

// ---------- 저장 ----------
let save = { done: {}, doneEn: {}, doneNum: {}, doneN100: {}, doneGugu: {}, doneCalc: {}, doneWord: {}, gradCalc: false, gradWord: false, calc: { best: {}, wrong: {} }, word: { best: {}, wrong: {} }, grad: false, gradEn: false, gradNum: false, gradN100: false, gradGugu: false, gugu: { best: {}, wrong: {} }, bonusGrad: false, aurora: false, music: true, sfx: true, track: 'ko', vol: { m: 1, s: 1 }, log: {}, friends: [] };
try { Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { }
// 예전 '숫자 1~9/1~20' 코스 기록을 합쳐진 숫자 코스로 옮겨요
try {
  if (save.doneNum && Object.keys(save.doneNum).length) {
    const lim = /20/.test((T && T.numSec) || '') ? 20 : 9;
    Object.keys(save.doneNum).forEach(k => { if (+k < lim && !save.doneN100[k]) save.doneN100[k] = save.doneNum[k]; });
    save.doneNum = {};
  }
  if (save.track === 'num') save.track = 'n100';
} catch (e) { }
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { } };

// 코스(트랙): 한글 / ABC / 123 — 기록은 코스마다 따로 저장해요
let TR = TRACKS.ko;
function setTrack(id) {
  TR = TRACKS[id] || TRACKS.ko; LEVELS_RAW = TR.levels; LEVEL_CHARS = TR.chars; BASE_COUNT = TR.base;
  save.track = TR.id; persist();
}
const DN = () => save[TR.doneKey];                                   // 지금 코스에서 끝낸 글자들
const doneCount = () => Object.values(TRACKS).reduce((s, t) => s + Object.keys(save[t.doneKey] || {}).length, 0);
const baseDone = () => { let n = 0; for (let i = 0; i < BASE_COUNT; i++) if (DN()[i]) n++; return n; };
const isOpen = i => save.free || i === 0 || (TR.boss && i === BASE_COUNT - 1 ? LEVELS_RAW.slice(0, -1).every((_, k) => DN()[k]) : (i < BASE_COUNT ? !!DN()[i - 1] : (baseDone() === BASE_COUNT && (i === BASE_COUNT || !!DN()[i - 1]))));
const charOf = i => CHAR_BY_ID[LEVEL_CHARS[i]];
const anyGrad = () => save.grad || save.gradEn || save.gradN100;
// 받침 있으면 을/은, 없으면 를/는
const josa = (w, a, b) => { const c = (w || '').trim().slice(-1).charCodeAt(0); return (c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 !== 0) ? a : b; };
const dayKey = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
const todayCount = () => (save.log && save.log[dayKey()]) || 0;
// 출석 도장: 오늘 앱을 열었다고 기록하고, 연속으로 며칠 왔는지 세요
const dkOf = d => d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
function markToday() { save.days = save.days || {}; if (!save.days[dayKey()]) { save.days[dayKey()] = 1; persist(); } }
function streakDays() { const dd = save.days || {}; let n = 0; const d = new Date(); if (!dd[dkOf(d)]) d.setDate(d.getDate() - 1); while (dd[dkOf(d)]) { n++; d.setDate(d.getDate() - 1); } return n; }
function weekBars() { // 최근 7일 쓴 글자 수 (부모용 기록)
  const out = []; for (let k = 6; k >= 0; k--) { const d = new Date(); d.setDate(d.getDate() - k); out.push({ w: '일월화수목금토'[d.getDay()], n: (save.log && save.log[dkOf(d)]) || 0, came: !!(save.days && save.days[dkOf(d)]) }); } return out;
}
function renderDaily() { // 지도 위쪽의 연속 출석·오늘의 하트
  const st = document.querySelector('#map .stats'); if (!st) return;
  let chip = $('#streakChip'); if (!chip) { chip = document.createElement('span'); chip.id = 'streakChip'; chip.className = 'streakchip'; st.appendChild(chip); }
  const s = streakDays(); chip.textContent = s >= 1 ? `🔥${s}일` : ''; chip.title = '연속으로 온 날';
  if (!T.hud) { // 티니핑: 오늘의 하트 (하루 3글자)
    let bar = $('#dailybar'); if (!bar) { bar = document.createElement('div'); bar.id = 'dailybar'; bar.className = 'dailybar'; const tabs = $('#tabs'); tabs.parentNode.insertBefore(bar, tabs); }
    const goal = T.goal || 3, tc = todayCount();
    bar.innerHTML = `<span class="dh">${Array.from({ length: goal }, (_, j) => `<i class="${j < tc ? 'on' : ''}">💖</i>`).join('')}</span><span class="dt">${tc >= goal ? '오늘의 하트 모으기 성공! 🎉' : `오늘의 하트 ${Math.min(tc, goal)}/${goal} · 글자를 쓰면 하트가 차요`}</span>`;
  }
}
// 보너스 친구: 레벨을 끝낼 때마다(반복해도) 아직 못 만난 시즌 친구가 한 명씩 도감에 와요
function awardFriend() {
  if (!Array.isArray(save.friends)) save.friends = [];
  const pool = EXTRA.filter(o => !save.friends.includes(o.id));
  if (!pool.length) return null;
  const o = rnd(pool); save.friends.push(o.id); persist(); return o;
}
setTrack(save.track);
Sound.setVol((save.vol && save.vol.m) ?? 1, (save.vol && save.vol.s) ?? 1);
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
  const em = T.bgEmoji || ['✨', '💖', '⭐', '💎', '🎀', '🌸', '🦋', '💜', '🌈', '👑', '🪄', '🫧'];
  const el = $('#bg');
  for (let i = 0; i < (MAGIC ? 14 : 12); i++) {
    const s = document.createElement('i');
    s.style.setProperty('--dx', ((Math.random() - .5) * 18) + 'vw');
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
  if (T.startRow) { // 5명 이상 줄 세우기 (가운데가 크게)
    const mid = Math.floor(T.startRow.length / 2);
    $('#startTrio').className = 'trio five';
    $('#startTrio').innerHTML = T.startRow.map((id, k) => `<div class="${k === mid ? 'mid' : 'side'}">${Art.html(CHAR_BY_ID[id], k === mid ? Art.tierOf(doneCount()) : 0, k === mid ? 360 : 240)}</div>`).join('');
    return;
  }
  $('#startTrio').innerHTML =`<div class="side">${Art.html(HACHU, 0, 240)}</div><div class="mid">${Art.html(DIANA, Art.tierOf(doneCount()), 360)}</div><div class="side">${Art.html(AURORA, 0, 240)}</div>`;
}
renderStart();
// 오른쪽 아래 🔄 : 기록을 모두 지우고 처음(ㄱ)부터 — 실수 방지로 한 번 물어봐요
function resetAll() {
  // 지금 보고 있는 코스(한글/ABC/123)만 지워요. 다른 코스와 설정은 그대로예요.
  save[TR.doneKey] = {}; save[TR.gradKey] = false; if (TR.id === 'ko') save.bonusGrad = false;
  if (doneCount() < AURORA_AT) save.aurora = false;
  if (doneCount() === 0) { save.lev = false; save.friends = []; }
  persist();
  P = null; $('#lev').classList.remove('show'); closeModal(); show('map');
}
$('#btnHome').onclick = () => {
  Sound.play('tap'); try { speechSynthesis.cancel(); } catch (e) { }
  openModal(`<h1>처음부터 다시 할까요?</h1>${Art.html(DIANA, Art.tierOf(doneCount()), 150)}
    <p>지금 하는 <b>${TR.label}</b> 기록이<br>모두 사라져요.<br><span class="mini">(다른 코스 기록은 그대로예요)</span></p>
    <div class="row"><button class="bigbtn" id="bResetYes" style="background:linear-gradient(180deg,#ff9aa8,#ff5f7a);box-shadow:0 8px 0 #c93b55">네, 처음부터!</button>
    <button class="bigbtn" id="bResetNo" style="background:linear-gradient(180deg,#8fd8ff,#5a8dff);box-shadow:0 8px 0 #3d63c9">아니요</button></div>`);
  $('#bResetNo').onclick = () => { Sound.play('tap'); closeModal(); };
  $('#bResetYes').onclick = () => { Sound.play('pop'); resetAll(); Sound.speak('처음부터 다시 시작해요! 화이팅!', 1.3, .92); };
};
$('#btnStart').onclick = () => {
  Sound.unlock(); Sound.setSfx(save.sfx); Sound.st.music = save.music;
  if (!T.noVoice) Sound.loadVoices(VOICE_FILES); Sound.startMusic(); Sound.play('magic');
  const hi = T.hi ? T.hi() : `나는 ${DIANA.name}${josa(DIANA.name, '이야', '야')}. 나랑 같이 글자를 써보자!`;
  if (!romiLine('hello', '안녕!', () => Sound.speak(hi, 1.3, 0.92))) Sound.speak('안녕! ' + hi, 1.3, 0.92);
  show('map');
};
Sound.st.sfx = save.sfx; Sound.st.music = save.music; Sound.probeFile();

// ---------- 알림·HUD·미션·배지 (테마에서 켜면 보여요) ----------
function toast(msg) {
  let el = $('#toast'); if (!el) { el = document.createElement('div'); el.id = 'toast'; el.className = 'toast'; document.body.appendChild(el); }
  el.textContent = msg; el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
  clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('show'), 3200);
}
function renderHud() {
  const el = $('#hudbar'); if (!el || !T.hud) return;
  const total = Object.values(TRACKS).reduce((s, t) => s + t.levels.length, 0), n = doneCount(), pct = Math.round(n / total * 100);
  const mark = (T.hud.marks || [])[Art.tierOf(n)] || '', goal = T.hud.goal || 3, tc = todayCount();
  el.innerHTML = `<div class="hmark">${mark}</div><div class="hpow"><div class="hlabel">⚡ ${T.hud.power || '아크 리액터'} ${pct}%</div><div class="hbar"><i style="width:${pct}%"></i></div></div><div class="hmis ${tc >= goal ? 'ok' : ''}">🎯 오늘의 미션 ${Math.min(tc, goal)}/${goal}</div>`;
}
function checkProgress() {
  if (T.hud) { // 오늘의 미션: 하루에 정해진 글자 수를 쓰면 완료
    const goal = T.hud.goal || 3, d = dayKey();
    if (todayCount() >= goal && save.missionDay !== d) { save.missionDay = d; save.missions = (save.missions || 0) + 1; persist(); setTimeout(() => { toast(`🎯 오늘의 미션 완료! (${goal}글자)`); Sound.play('powerup'); confetti(50); }, 600); }
  }
  else { // 티니핑: 오늘의 하트를 다 모으면 축하해요
    const goal = T.goal || 3, d = dayKey();
    if (todayCount() >= goal && save.heartDay !== d) { save.heartDay = d; save.hearts = (save.hearts || 0) + 1; persist(); setTimeout(() => { toast(`💖 오늘의 하트 모으기 성공! (${goal}글자)`); Sound.play('fanfare'); confetti(50); }, 600); }
  }
  if (T.badges) { // 배지
    save.badges = save.badges || {}; let k = 0;
    T.badges.forEach(b => { if (!save.badges[b.id] && b.test()) { save.badges[b.id] = true; persist(); setTimeout(() => toast(`🏅 새 배지! ${b.icon} ${b.name}`), 1500 + 3300 * k++); } });
  }
  renderHud(); renderDaily();
}
function badgesHtml() {
  if (!T.badges) return '';
  const got = save.badges || {}, n = T.badges.filter(b => got[b.id]).length;
  return `<p style="margin:10px 0 2px"><b>🏅 배지 ${n}/${T.badges.length}</b></p><div class="badges">${T.badges.map(b => `<span class="bd ${got[b.id] ? 'on' : ''}"><i>${got[b.id] ? b.icon : '🔒'}</i><small>${b.name}</small></span>`).join('')}</div>`;
}

// ---------- 지도 ----------
const REP_LINES = T.repLines;
let mapRep = DIANA;
// 코스 탭 (한글 / ABC / 123)
function renderTabs() {
  const t = $('#tabs'); t.innerHTML = '';
  Object.values(TRACKS).forEach(k => {
    const n = Object.keys(save[k.doneKey]).length;
    const b = document.createElement('button');
    b.className = 'tab' + (k.id === TR.id ? ' on' : '');
    b.innerHTML = `${k.label}<small>${n}/${k.levels.length}</small>`;
    b.onclick = () => { if (k.id === TR.id) return; Sound.play('tap'); setTrack(k.id); renderMap(); };
    t.appendChild(b);
  });
}
function renderMap() {
  const road = $('#road'); road.innerHTML = '';
  markToday(); renderTabs(); renderHud(); renderDaily();
  const next = LEVELS_RAW.findIndex((_, i) => !DN()[i] && isOpen(i));
  const sec = t => { const d = document.createElement('div'); d.className = 'sec'; d.textContent = t; road.appendChild(d); };
  LEVELS_RAW.forEach((L, i) => {
    if (TR.id === 'ko') {
      if (i === 0) sec((T.secKo || ['🌸 자음 친구들', '🌈 모음 친구들'])[0]);
      if (i === 14) sec((T.secKo || ['🌸 자음 친구들', '🌈 모음 친구들'])[1]);
      if (i === BASE_COUNT) sec(baseDone() === BASE_COUNT ? '💎 보너스 글자' : '🔒 보너스 (24개 다 쓰면 열려요)');
    } else if (TR.id === 'en') {
      if (i === 0) sec('🔤 A ~ M'); if (i === 13) sec('🔤 N ~ Z');
    } else if (TR.id === 'n100') {
      if (i % 10 === 0) sec(`🔢 ${i + 1} ~ ${i + 10}`);
    } else if (TR.id === 'gugu') {
      if (i === 0) sec('✖️ 구구단 (2단 ~ 9단)');
      if (i === 8) sec([0, 1, 2, 3, 4, 5, 6, 7].every(k => DN()[k]) ? '🏆 섞어서 도전!' : '🔒 2단~9단을 모두 마치면 열려요');
    } else if (TR.id === 'calc') {
      if (i === 0) sec('➕ 더하기 (+1 ~ +5)'); if (i === 5) sec('➖ 빼기 (−1 ~ −5)');
      if (i === 10) sec(LEVELS_RAW.slice(0, -1).every((_, k) => DN()[k]) ? '🏆 섞어서 도전!' : '🔒 더하기·빼기를 모두 마치면 열려요');
    } else if (TR.id === 'word') {
      if (i === 0) sec('🔍 자음 단어 스캔'); if (i === 14) sec(LEVELS_RAW.slice(0, -1).every((_, k) => DN()[k]) ? '🏆 섞어서 도전!' : '🔒 자음 단어를 모두 마치면 열려요');
    } else if (i === 0) sec(T.numSec);
    const b = document.createElement('button');
    const open = isOpen(i), d = DN()[i];
    b.className = 'node' + (d ? ' done' : '') + (!open ? ' lock' : '') + (i === next ? ' next' : '') + (d && d.perfect ? ' perfect' : '') + (String(L[0]).length > 1 ? ' wide' : '');
    b.innerHTML = `<span class="gl">${TR.id === 'gugu' ? L[1] : L[0]}</span>` + (d ? `<span class="stars">⭐⭐⭐</span><span class="thumb">${Art.html(charOf(i), 0, 44)}</span>` : '');
    b.onclick = () => { if (!open) { Sound.play('soft'); Sound.speak('앞에 있는 글자부터 해볼까요?', 1.3, .9); return; } Sound.play('tap'); startLevel(i); };
    road.appendChild(b);
  });
  // 길 위 안내자는 대표 3인방이 번갈아 나와요 (다이아나핑이 제일 자주)
  mapRep = rnd(T.mapReps ? T.mapReps.map(id => CHAR_BY_ID[id]) : [DIANA, DIANA, HACHU, AURORA]);
  if (mapRep.id === 'aurora' && !save.aurora) mapRep = DIANA;
  $('#mapDiana').innerHTML = Art.html(mapRep, mapRep.id === 'diana' ? Art.tierOf(doneCount()) : 0, 68);
  $('#starCount').textContent = '⭐ ' + (doneCount() * 3);
  const tc = todayCount();
  $('#mapBubble').textContent = tc > 0 && Math.random() < .4 ? `오늘 ${tc}글자 썼어요! 대단해요 💖` : rnd(REP_LINES[mapRep.id]);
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
      <p class="mini">${on ? '지금은 모든 글자가 열려 있어서, 어느 글자부터든 시작할 수 있어요.' : '지금은 처음 글자부터 차례로 열려요. (기본)'}<br>모은 친구와 기록은 그대로 유지돼요.</p>
      <p style="margin:10px 0 2px"><b>✏️ 글자 쓰기 난이도</b></p>
      <div class="row" style="margin-bottom:6px">${[['easy', '🐣 쉬워요'], ['normal', '🙂 보통'], ['hard', '🦁 어려워요']].map(([k, t]) => `<button class="bigbtn diffbtn" data-d="${k}" style="font-size:.75em;${(save.diff || 'normal') === k ? '' : 'opacity:.45;animation:none'}">${(save.diff || 'normal') === k ? '✔ ' : ''}${t}</button>`).join('')}</div>
      <p class="mini">쉬움: 선을 조금 벗어나도 통과 · 어려움: 선을 꼼꼼하게 따라 써야 통과</p>
      ${`<p style="margin:10px 0 2px"><b>${T.hud ? '🦸 영웅이' : '🧚 친구가'} 놀러 오는 횟수</b></p>
      <div class="row" style="margin-bottom:6px">${[['many', '많이'], ['mid', '보통'], ['few', '적게'], ['off', '끄기']].map(([k, t]) => `<button class="bigbtn visbtn" data-v="${k}" style="font-size:.7em;${(save.visit || 'mid') === k ? '' : 'opacity:.45;animation:none'}">${(save.visit || 'mid') === k ? '✔ ' : ''}${t}</button>`).join('')}</div>`}
      <p style="margin:10px 0 2px"><b>🎈 풍선이 올라가는 속도</b></p>
      <div class="row" style="margin-bottom:6px">${[['slow', '🐢 천천히'], ['normal', '🐇 보통']].map(([k, t]) => `<button class="bigbtn balbtn" data-v="${k}" style="font-size:.7em;${(save.balSpeed || 'slow') === k ? '' : 'opacity:.45;animation:none'}">${(save.balSpeed || 'slow') === k ? '✔ ' : ''}${t}</button>`).join('')}</div>
      <p class="mini">🎈 터뜨린 풍선 ${(save.bal && save.bal.popped) || 0}개 · 풍선 게임 ${(save.bal && save.bal.games) || 0}판</p>
      <p style="margin:10px 0 2px"><b>🎮 단어 모험: 따라 말하기</b></p>
      <div class="row" style="margin-bottom:6px">${[[true, '🎤 켜기'], [false, '끄기 (듣기만)']].map(([k, t]) => `<button class="bigbtn wgbtn" data-v="${k}" style="font-size:.7em;${(save.wgSpeak !== false) === k ? '' : 'opacity:.45;animation:none'}">${(save.wgSpeak !== false) === k ? '✔ ' : ''}${t}</button>`).join('')}</div>
      ${(() => { const g = save.wg || {}, n = l => Object.keys((g[l] || {}).best || {}).length, wr = Object.entries(g.wrong || {}).filter(e => e[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, c]) => `${k.split(':')[1]}(${c}번)`); return `<p class="mini">영어 ${n('en')}/26칸${T.hud ? ` · 한글 ${n('ko')}/10칸` : ''} · 오늘의 단어 ${g.dayN || 0}번${wr.length ? `<br>🔁 자주 틀린 단어: <b>${wr.join(' · ')}</b>` : ''}</p>`; })()}
      <p style="margin:10px 0 2px"><b>🔊 소리 크기</b></p>
      <div class="vols"><label>🎵 음악<input type="range" id="volM" min="0" max="100" value="${Math.round(((save.vol && save.vol.m) ?? 1) * 100)}"></label>
      <label>🔔 효과음·목소리<input type="range" id="volS" min="0" max="100" value="${Math.round(((save.vol && save.vol.s) ?? 1) * 100)}"></label></div>
      <p style="margin:10px 0 2px"><b>📊 기록</b></p>
      <p class="mini" style="font-size:1.15em;opacity:1">오늘 <b>${todayCount()}</b>글자 · 전체 <b>${doneCount()}</b>글자 · 별 <b>${doneCount() * 3}</b>개<br>${Object.values(TRACKS).map(t => `${t.label} ${Object.keys(save[t.doneKey] || {}).length}/${t.levels.length}`).join(' · ')}${EXTRA.length ? `<br>🎁 보너스 친구 ${(save.friends || []).length}/${EXTRA.length}명` : ''}</p>${badgesHtml()}
      <p style="margin:10px 0 2px"><b>📅 최근 7일</b> <span class="mini">(🔥 연속 ${streakDays()}일 · 전체 ${Object.keys(save.days || {}).length}일 방문)</span></p>
      <div class="wkbars">${(() => { const w = weekBars(), mx = Math.max(3, ...w.map(x => x.n)); return w.map(x => `<span class="${x.came ? 'came' : ''}"><i style="height:${Math.round(x.n / mx * 46) + (x.came ? 6 : 0)}px"></i><b>${x.n || (x.came ? '·' : '')}</b><small>${x.w}</small></span>`).join(''); })()}</div>
      ${(() => { const wr = Object.entries((save.gugu && save.gugu.wrong) || {}).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, c]) => `${k.replace('x', '×')}(${c}번)`); return wr.length ? `<p class="mini">🔁 구구단에서 자주 틀린 문제: <b>${wr.join(' · ')}</b></p>` : ''; })()}
      <div class="row"><button class="bigbtn" id="setClose" style="background:linear-gradient(180deg,#c9a7ff,#9b6bff);box-shadow:0 8px 0 #6f45c9">닫기</button></div>
      <p class="mini" style="margin-top:8px">${APP_VER}</p>`);
    $('#setOrder').onclick = () => { save.free = false; persist(); Sound.play('tap'); closeModal(); renderMap(); };
    $('#setFree').onclick = () => { save.free = true; persist(); Sound.play('magic'); closeModal(); renderMap(); };
    document.querySelectorAll('.diffbtn').forEach(b => b.onclick = () => { save.diff = b.dataset.d; persist(); Sound.play('ting', 2); openSettings(); });
    document.querySelectorAll('.balbtn').forEach(b => b.onclick = () => { save.balSpeed = b.dataset.v; persist(); Sound.play('ting', 2); openSettings(); });
    document.querySelectorAll('.wgbtn').forEach(b => b.onclick = () => { save.wgSpeak = b.dataset.v === 'true'; persist(); Sound.play('ting', 2); openSettings(); });
    document.querySelectorAll('.visbtn').forEach(b => b.onclick = () => { save.visit = b.dataset.v; persist(); Sound.play('ting', 2); openSettings(); });
    $('#setClose').onclick = () => { Sound.play('tap'); closeModal(); };
    const applyVol = () => { save.vol = { m: $('#volM').value / 100, s: $('#volS').value / 100 }; Sound.setVol(save.vol.m, save.vol.s); persist(); };
    $('#volM').oninput = applyVol;
    $('#volS').oninput = applyVol; $('#volS').onchange = () => Sound.play('ting', 2);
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
  const start = () => { t = setTimeout(() => { if (confirm('처음부터 다시 시작할까요? (지금 코스 기록이 사라져요)')) { resetAll(); } }, 1500); };
  b.addEventListener('pointerdown', start); ['pointerup', 'pointerleave', 'pointercancel'].forEach(e => b.addEventListener(e, () => clearTimeout(t)));
})();

// ---------- 도감 ----------
function charUnlocked(id) {
  if (id === 'diana') return true;
  if (id === 'aurora' && save.aurora) return true;
  return Object.values(TRACKS).some(t => t.chars.some((c, i) => c === id && save[t.doneKey][i]));
}
function renderDex() {
  const g = $('#dexGrid'); g.innerHTML = '';
  let have = 0, total = 0;
  const sec = t => { const d = document.createElement('div'); d.className = 'sec2'; d.textContent = t; g.appendChild(d); };
  const card = (o, unlocked, label, sp, pitch, photo) => {
    total++; if (unlocked) have++;
    const d = document.createElement('div');
    d.className = 'dcard' + (unlocked ? '' : ' lock') + (sp ? ' sp' : '');
    // 못 만난 시즌 친구는 ❓ 카드로 (그림을 미리 받지 않아 가벼워요)
    const pic = photo ? Art.photo(o, 96) : (!unlocked && o.img) ? '<div class="qmark">❓</div>' : Art.html(o, o.id === 'diana' ? Art.tierOf(doneCount()) : 0, 96);
    d.innerHTML = (label ? `<span class="lt">${label}</span>` : '') + pic + `<div class="nm">${unlocked ? o.name : '???'}</div>`;
    d.onclick = () => {
      if (!unlocked) { Sound.play('soft'); Sound.speak('아직 만나지 못한 친구예요. 글자를 써서 만나요!', 1.3, .9); return; }
      Sound.play('pop'); d.classList.remove('bump'); void d.offsetWidth; d.classList.add('bump');
      if (window.openFriend) { openFriend(o, pitch, photo); return; }
      if (o.id === 'romi' && Sound.playVoice('romi_' + rnd([...Object.keys(ROMI), 'hello', 'thanks']))) return; // 로미 카드는 로미 목소리로
      if (o.id === 'hachu' && Sound.playVoice('romi_hachu')) return; // 하츄핑 카드는 로미가 "하츄!"
      Sound.speak(o.say, pitch, .9);
    };
    g.appendChild(d);
  };
  const firstLetter = id => { for (const t of Object.values(TRACKS)) { const i = t.chars.indexOf(id); if (i >= 0) return t.levels[i][0]; } return ''; };
  sec(T.repsTitle);
  REPS.forEach((o, k) => card(o, charUnlocked(o.id), '', true, [1.35, 1.2, 1.5][k]));
  sec(T.friendsTitle);
  CHAR_LIST.filter(o => !o.rep && !o.fresh).forEach((o, k) => card(o, charUnlocked(o.id), firstLetter(o.id), false, 0.95 + (k % 7) * 0.1));
  if (CHAR_LIST.some(o => o.fresh)) {
    sec(T.freshTitle);
    CHAR_LIST.filter(o => o.fresh).forEach((o, k) => card(o, charUnlocked(o.id), firstLetter(o.id), false, 0.95 + (k % 7) * 0.1));
  }
  // 시즌별 친구들: 레벨을 끝낼 때마다 한 명씩 보너스로 찾아와요
  EXTRA_SEASONS.forEach(se => {
    const list = EXTRA.filter(o => o.season === se), hv = list.filter(o => save.friends.includes(o.id)).length;
    sec(`🌟 ${se} (${hv}/${list.length})`);
    list.forEach((o, k) => card(o, save.friends.includes(o.id), '', false, 0.95 + (k % 7) * 0.1));
  });
  if (T.movie) {
    sec(anyGrad() ? '🎬 영화 친구들 (고래보석의 전설)' : '🔒 영화 친구들 (한 코스를 다 끝내면 열려요)');
    MOVIE.forEach((o, k) => card(o, anyGrad(), '', false, 0.9 + (k % 4) * 0.2, true));
    card(LEVIERS, !!save.lev, '', false, 1.1, true);
  }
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
  const D = ({ easy: [1.4, .65, .7], normal: [1, .75, .8], hard: [.78, .85, .88] })[save.diff] || [1, .75, .8]; // 쓰기 난이도: [허용 거리 배수, 덮기 비율, 모양 비율]
  const sc = Math.max(0.65, Math.min(1, lenE / 70)) * D[0];
  const closed = dist(E[0], E[E.length - 1]) < 8;
  if (!closed) {
    if (dist(U[0], E[0]) > 26 * sc) return 'start';
    if (dist(U[49], E[49]) > 30 * sc) return 'end';
  }
  let cov = 0; for (const p of E) if (minD(p, U) <= 22 * sc) cov++;
  if (cov / E.length < D[1]) return 'cover';
  let pre = 0; for (const q of U) if (minD(q, E) <= 25 * sc) pre++;
  if (pre / U.length < D[2]) return 'shape';
  if (P && P.digit) { // 숫자는 더 꼼꼼하게: 7을 1처럼 쓰는 것을 막아요 (너무 좁게 썼거나, 꺾이는 곳을 지나지 않으면 다시)
    const span = (a, k) => Math.max(...a.map(p => p[k])) - Math.min(...a.map(p => p[k]));
    for (const k of [0, 1]) { const se = span(Eraw, k); if (se >= 14 && span(Uraw, k) < se * 0.55) return 'span'; }
    for (let i = 1; i < Eraw.length - 1; i++) {
      const a = [Eraw[i][0] - Eraw[i - 1][0], Eraw[i][1] - Eraw[i - 1][1]], b = [Eraw[i + 1][0] - Eraw[i][0], Eraw[i + 1][1] - Eraw[i][1]];
      const la = Math.hypot(a[0], a[1]), lb = Math.hypot(b[0], b[1]); if (la < 4 || lb < 4) continue;
      const turn = Math.acos(Math.max(-1, Math.min(1, (a[0] * b[0] + a[1] * b[1]) / (la * lb)))) * 180 / Math.PI;
      if (turn > 50 && minD(Eraw[i], Uraw) > Math.max(9, 17 * sc)) return 'corner';
    }
  }
  return 'ok';
}
// 숫자 쓰는 방법 안내 (한 자리)
const DIGIT_TIP = {
  '0': '0은 위에서 시작해서 왼쪽으로 동그랗게 한 바퀴!',
  '1': '1은 위에서 시작해서 아래로 쭉! 위에 작은 꼬리가 있어요.',
  '2': '2는 위에서 동그랗게 돌고, 왼쪽 아래로 내려와서 오른쪽으로 쭉!',
  '3': '3은 위쪽 동그라미, 아래쪽 동그라미, 두 번 둥글게!',
  '4': '4는 비스듬히 내려와서 오른쪽으로 쭉, 그다음 위에서 아래로 쭉!',
  '5': '5는 가로로 쭉, 아래로 내려와서 동그랗게!',
  '6': '6은 비스듬히 내려와서 아래에서 동그랗게 말아요!',
  '7': '7은 위에서 가로로 쭉! 그다음 왼쪽 아래로 비스듬히 내려와요!',
  '8': '8은 위에서 시작해서 동그라미를 두 개 겹쳐 그려요!',
  '9': '9는 위에서 동그라미를 그리고 아래로 쭉 내려와요!',
};

function resizeBoard() {
  const st = $('.stage'); if (!st) return;
  const s = Math.max(200, Math.min(st.clientWidth - 8, st.clientHeight - 14, 640));
  dpr = window.devicePixelRatio || 1;
  cv.style.width = cv.style.height = s + 'px';
  cv.width = cv.height = Math.round(s * dpr); K = s / 100;
}
window.addEventListener('resize', () => { if (cur === 'play') resizeBoard(); fxResize(); });

function say(t, speak, pitch) { $('#say').textContent = t; if (speak) Sound.speak(typeof speak === 'string' ? speak : t, pitch || (P ? pitchOf(P.idx) : 1.3), .9); }

// 글자 소리: 코스에 맞게 우리말 / 영어로 읽어줘요 (영어 단어는 영어 음성)
function sayLetter(i, onend) {
  const L = LEVELS_RAW[i], p = pitchOf(i);
  if (TR.id === 'ko') return Sound.speak(`${L[1]}! ${L[2]} 할 때 ${L[1]}.`, p, .88, onend);
  if (TR.id === 'en') return Sound.speak(`${L[1]}!`, p, .88, () => Sound.speak(`${EN_SAY[L[0]]}. ${L[0]} for ${L[4]}.`, 1.1, .8, onend, 'en-US'));
  if (TR.id === 'n100') return Sound.speak(L[1] === L[2] ? `${L[1]}!` : `${L[1]}! ${L[2]}!`, p, .88, () => Sound.speak(`${L[4]}.`, 1.1, .8, onend, 'en-US'));
  return Sound.speak(`${L[0]}${josa(L[1], '은', '는')} ${L[1]}, ${numKo(L[0])}! ${L[2]}!`, p, .88, () => Sound.speak(`${L[4]}.`, 1.1, .8, onend, 'en-US'));
}
// 숫자 판: 10칸씩 한 줄, 숫자만큼 불이 켜져요 (10개씩 묶음 + 낱개를 눈으로 보기)
function numViz(n) {
  let h = '<div class="dots">';
  for (let r = 0; r < Math.ceil(n / 10); r++) { h += '<div class="dr">'; for (let c = 0; c < 10; c++) h += `<i class="${r * 10 + c < n ? 'on' : ''}"></i>`; h += '</div>'; }
  return h + '</div>';
}
function introHtml(L) {
  if (TR.id === 'ko') return `<p>${L[3]} ${L[2]} 할 때 <b>${L[1]}</b>!</p>`;
  if (TR.id === 'en') return `<p>${L[3]} <b>${L[4]}</b> 의 <b>${L[0]}</b>!</p>`;
  if (TR.id === 'n100' && +L[0] > 100) { const n = +L[0], h = Math.floor(n / 100), r = n % 100; return (r ? numViz(r) : '') + `<p class="mini" style="font-size:1.1em;opacity:.85">${L[0]} = ${L[1]} · ${L[4]}<br>${h}백${r ? ' + ' + r : ' (백이 ' + h + '개!)'}</p>`; }
  if (TR.id === 'n100') { const n = +L[0], t = Math.floor(n / 10), o = n % 10; return numViz(n) + `<p class="mini" style="font-size:1.1em;opacity:.85">${L[0]} = ${L[1]} · ${L[2]} · ${L[4]}<br>${n === 100 ? '10개씩 10줄!' : (t ? `10개씩 ${t}줄 + ${o ? o + '개' : '딱 맞아요'}` : `${o}개`)}</p>`; }
  return `<p>${L[3]} ${L[2]}!</p><p class="mini" style="font-size:1.1em;opacity:.8">${L[0]} = ${L[1]} · ${numKo(L[0])} · ${L[4]}</p>`;
}
function startLevel(i) {
  if (TR.special) { const fn = (window.SPECIAL || {})[TR.special]; if (fn) fn(i); return; }
  const L = LEVELS_RAW[i], ch = charOf(i);
  const intro = `
    <h1>${ch.name} 등장!</h1>
    ${Art.html(ch, 0, 200)}
    <p style="font-size:clamp(40px,9vw,72px);margin:4px 0;color:#e0489e">${L[0]} <span style="font-size:.5em;color:var(--ink)">${L[1]}</span></p>
    ${introHtml(L)}
    ${T.introExtra ? T.introExtra() : ''}
    <div class="row"><button class="bigbtn" id="goWrite">써볼래요! ✏️</button></div>`;
  openModal(intro); Sound.play('pop'); Sound.play(FX.sfxIntro || 'sparkle');
  const introSay = () => Sound.speak(`${ch.name}${josa(ch.name, '이야', '야')}!`, pitchOf(i), .9, () => sayLetter(i, () => Sound.speak('같이 써볼까?', pitchOf(i), .9)));
  if (ch.id === 'hachu') { if (!romiLine('hachu', '하츄!', introSay)) introSay(); } else introSay(); // 하츄핑이 나올 땐 로미가 먼저 "하츄!"
  $('#goWrite').onclick = () => { Sound.play('tap'); closeModal(); beginWriting(i); };
}
$('#btnHear').onclick = () => { if (P) { Sound.play('tap'); sayLetter(P.idx); } };

// opts(선택): 구구단처럼 "정해진 글자 하나만 한 번" 따라 쓸 때 — {glyph, eq, rounds, say, onDone, onBack}
function beginWriting(i, opts) {
  const L = LEVELS_RAW[i] || ['', '', '', ''], glyph = opts && opts.glyph ? opts.glyph : L[0];
  P = { idx: i || 0, strokes: S[glyph], digit: /^[0-9]+$/.test(glyph), glyph, rounds: (opts && opts.rounds) || 3, custom: opts || null, round: 0, si: 0, fails: 0, hints: 0, completed: [], cur: null, pid: null, parts: [], demo: null, hint: false, lock: false, t: 0, flash: 0 };
  $('#lgl').textContent = opts && opts.eq ? opts.eq : L[0]; $('#lnm').textContent = opts && opts.eq ? '' : L[1]; $('#lex').textContent = opts && opts.emoji ? opts.emoji : L[3];
  $('#playPing').innerHTML = Art.html(opts ? DIANA : charOf(i), 0, 68);
  show('play'); drawRounds();
  const tip = P.digit && !opts ? (glyph.length === 1 ? DIGIT_TIP[glyph] : '숫자를 앞에서부터 하나씩 차례로 써요!') : '';
  setTimeout(() => say((opts && opts.say) || tip || '화살표를 따라 써요!', (opts && opts.say) || (tip ? tip + ' 반짝이는 점에서 시작!' : '화살표를 따라서 써볼까요? 반짝이는 점에서 시작!')), 300);
}
function drawRounds() {
  const r = $('#rounds'); r.innerHTML = '';
  const ic = T.roundIcons || ['💗', '💗', '👑'], icons = (P.rounds || 3) === 1 ? [ic[2]] : ic;
  icons.forEach((e, i) => { const s = document.createElement('span'); s.textContent = e; if (i <= P.round) s.className = 'on'; r.appendChild(s); });
}
$('#btnBack').onclick = () => { Sound.play('tap'); const cb = P && P.custom && P.custom.onBack; P = null; $('#lev').classList.remove('show'); speechSynthesis && speechSynthesis.cancel(); if (cb) cb(); else show('map'); };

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
  for (const ev of (evs.length ? evs : [e])) { const p = ptr(ev); const l = P.cur[P.cur.length - 1]; if (dist(p, l) > 0.8) { P.cur.push(p); if (FX.trail && Math.random() < .55) P.parts.push({ x: p[0], y: p[1], vx: (Math.random() - .5) * 24, vy: (Math.random() - .5) * 24 - 6, l: .8, c: rnd(FX.spark || ['#fff']), r: .8 + Math.random() * 1.4 }); if (FX.petal && Math.random() < .12) P.parts.push({ x: p[0], y: p[1], vx: (Math.random() - .5) * 18, vy: -8 - Math.random() * 10, l: 1.1, e: rnd(FX.petal), r: 4 + Math.random() * 3 }); } }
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

function sparkBurst(x, y, n = 14, cols = FX.spark || ['#ff7ac8', '#ffd54f', '#7de3ff', '#fff', '#b388ff']) {
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, s = 20 + Math.random() * 40; P.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 10, l: 1, c: rnd(cols), r: 1 + Math.random() * 2 }); }
}
function strokeOk(U, auto) {
  const E = P.strokes[P.si];
  P.completed[P.si] = auto ? E : U; P.f = 0; P.hint = false;
  const end = E[E.length - 1]; sparkBurst(end[0], end[1], 12);
  if (FX.rings) { (P.rings = P.rings || []).push({ x: end[0], y: end[1], r: 3, a: 1 }); P.rings.push({ x: end[0], y: end[1], r: 0, a: .7 }); }
  if (FX.combo) { P.combo = (P.combo || 0) + 1; P.comboT = 1.6; }
  Sound.play(FX.sfxOk || 'ting', P.si);
  P.si++;
  if (P.si >= P.strokes.length) { roundDone(); }
  else say(rnd(['좋아요!', '잘했어요!', '다음 획!', '쓱쓱~ 멋져요!']));
}
// 로미 목소리 (녹음 파일). 파일이 없거나 소리를 끈 경우엔 기계음 칭찬으로 대신해요.
const ROMI = { good: '잘했어!', wow: '우와!', best: '최고야!', clap: '짝짝짝!' };           // 칭찬
const ROMI_CHEER = { cheer: '힘내!', ok: '괜찮아!', can: '할 수 있어!' };                   // 틀렸을 때 응원
const VOICE_FILES = {};
['good', 'wow', 'best', 'clap', 'cheer', 'ok', 'can', 'hello', 'thanks', 'hachu'].forEach(k => VOICE_FILES['romi_' + k] = `assets/audio/voice/romi_${k}.wav`);
if (!T.noVoice) Sound.loadVoices(VOICE_FILES); // 미리 읽어 두기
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
  P.f = (P.f || 0) + 1; P.fails++; P.combo = 0; Sound.play('soft'); const voiced = showLeviers();
  if (P.f >= 5) { say(`${DIANA.name}${josa(DIANA.name, '이', '가')} 도와줬어요!`, voiced ? false : `괜찮아요! ${DIANA.name}${josa(DIANA.name, '이', '가')} 도와줄게요!`); strokeOk(null, true); return; }
  if (P.f === 3) { P.hints++; say('이렇게 쓱~ 해봐요!', voiced ? false : '이렇게 쓰는 거예요. 잘 보세요!'); startDemo(); return; }
  if (P.f === 2) { P.hint = true; }
  const dg = (res === 'span' || res === 'corner' || res === 'shape') && P.digit && P.glyph.length === 1;
  const msg = dg ? DIGIT_TIP[P.glyph] : res === 'span' || res === 'corner' ? '모양을 잘 보고 화살표를 따라가요!' : res === 'start' ? '반짝이는 점에서 시작해요!' : res === 'end' ? '끝까지 쭉~ 써요!' : rnd(CHEER);
  say(msg, ((P.f === 2 || (dg && P.f === 1)) && !voiced) ? msg : false);
}
function startDemo() {
  P.demo = { t: 0, pts: resample(P.strokes[P.si], 40) }; P.hint = true;
}

function roundDone() {
  P.lock = true; Sound.play(FX.sfxRound || 'round'); sparkBurst(50, 50, 40);
  const last = P.round >= (P.rounds || 3) - 1;
  if (last) {
    if (P.custom && P.custom.onDone) { say(praise()); const cb = P.custom.onDone, mp = P; setTimeout(() => { if (P === mp) cb(); }, 1100); return; } // 구구단 등: 정해진 글자 하나 쓰고 끝
    finishLevel(); return;
  }
  say(praise());
  const myP = P;
  setTimeout(() => {
    if (!P || P !== myP) return; // 그 사이에 뒤로 가거나 다른 글자로 바뀌었으면 하지 않아요
    P.round++; P.si = 0; P.completed = []; P.f = 0; P.hint = false; P.lock = false; drawRounds();
    if (P.round === 1) say('한 번 더! 잘하고 있어요!', '한 번 더 써볼까요? 잘하고 있어요!');
    else {
      say('이번엔 혼자서! 점선이 없어요!', false);
      if (!romiLine('can', '할 수 있어!', () => Sound.speak('이번엔 점선이 없어요. 혼자서 써볼까요?', 1.3, .9))) Sound.speak('이번엔 점선이 없어요. 혼자서 써볼까요? 할 수 있어요!', 1.3, .9);
    }
  }, 1400);
}

// --- 그리기 루프 ---
const INK = FX.ink || ['#ff5fb4', '#a45cff', '#35a8ff', '#ff8f3c', '#2fcf8a'];
function pathOf(c, pts) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i++) { const m = [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2]; c.quadraticCurveTo(pts[i][0], pts[i][1], m[0], m[1]); } c.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]); }
function dotted(pts, col, w, a) { cx.save(); cx.globalAlpha = a; cx.strokeStyle = col; cx.lineWidth = w; cx.lineCap = 'round'; cx.lineJoin = 'round'; cx.setLineDash([0.1, 11]); pathOf(cx, pts); cx.stroke(); cx.restore(); }
function ink(pts, i, w = 8.5) {
  const col = INK[i % INK.length];
  if (pts.length < 2) { cx.fillStyle = col; cx.beginPath(); cx.arc(pts[0][0], pts[0][1], w / 2, 0, 7); cx.fill(); return; }
  cx.save(); cx.lineCap = 'round'; cx.lineJoin = 'round';
  if (FX.glow) { cx.shadowColor = col; cx.shadowBlur = 16 * dpr; } // 리펄서 빛 번짐
  cx.strokeStyle = col; cx.lineWidth = w; pathOf(cx, pts); cx.stroke();
  cx.shadowBlur = 0;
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
  cx.save(); cx.strokeStyle = FX.cross; cx.lineWidth = .8; cx.setLineDash([2, 3]);
  cx.beginPath(); cx.moveTo(50, 4); cx.lineTo(50, 96); cx.moveTo(4, 50); cx.lineTo(96, 50); cx.stroke(); cx.restore();
  if (FX.scan) { // HUD 스캔 선: 위에서 아래로 천천히 훑어요
    const y = (P.t * 22) % 120 - 10; const g = cx.createLinearGradient(0, y - 8, 0, y + 2);
    g.addColorStop(0, 'rgba(79,216,255,0)'); g.addColorStop(1, 'rgba(79,216,255,.28)'); cx.fillStyle = g; cx.fillRect(0, y - 8, 100, 10);
    cx.fillStyle = 'rgba(160,240,255,.5)'; cx.fillRect(0, y + 1.6, 100, .5);
  }
  const guide = P.round < 2, S_ = P.strokes;
  // 가이드
  S_.forEach((s, i) => { if (P.completed[i]) return; if (guide) dotted(s, FX.guide, 5.5, i === P.si ? 0 : .8); });
  // 완료 획
  P.completed.forEach((s, i) => { if (s) ink(s, i); });
  // 현재 획 힌트
  const E = S_[P.si];
  if (E && !P.lock && (guide || P.hint)) {
    dotted(E, FX.hint, 6.5, .95);
    const pulse = 1 + .25 * Math.sin(P.t * 7);
    if (FX.glow) { cx.save(); cx.shadowColor = FX.hint; cx.shadowBlur = 18 * dpr; }
    cx.fillStyle = FX.hint; cx.beginPath(); cx.arc(E[0][0], E[0][1], 6.2 * pulse, 0, 7); cx.fill();
    if (FX.glow) cx.restore();
    cx.fillStyle = FX.hintText || '#fff'; cx.font = 'bold 7px sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(P.si + 1, E[0][0], E[0][1] + .5);
    const e2 = E[Math.min(E.length - 1, 1)]; if (E.length > 1) arrow(E[0], e2, FX.hint);
  }
  // 리펄서 링 (획을 맞게 썼을 때 퍼져 나가는 빛의 고리)
  if (P.rings) for (let i = P.rings.length - 1; i >= 0; i--) {
    const r = P.rings[i]; r.r += dt * 60; r.a -= dt * 1.5; if (r.a <= 0) { P.rings.splice(i, 1); continue; }
    cx.save(); cx.globalAlpha = r.a; cx.strokeStyle = FX.ring || '#7de3ff'; cx.lineWidth = 2.2; cx.beginPath(); cx.arc(r.x, r.y, r.r, 0, 7); cx.stroke(); cx.restore();
  }
  // 콤보 표시
  if (FX.combo && P.combo >= 2 && P.comboT > 0) {
    P.comboT -= dt; cx.save(); cx.globalAlpha = Math.min(1, P.comboT * 2); cx.fillStyle = FX.comboColor || '#ffd54f'; cx.font = 'bold 9px sans-serif'; cx.textAlign = 'right'; cx.textBaseline = 'top';
    cx.shadowColor = '#ff8a00'; cx.shadowBlur = 10 * dpr; cx.fillText('COMBO ×' + P.combo, 96, 5); cx.restore();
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
    cx.globalAlpha = Math.min(1, p.l);
    if (p.e) { cx.font = (p.r * 1.6) + 'px serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(p.e, p.x, p.y); }
    else { cx.fillStyle = p.c; cx.beginPath(); cx.arc(p.x, p.y, p.r * p.l + .4, 0, 7); cx.fill(); }
    cx.globalAlpha = 1;
  }
}
requestAnimationFrame(frame);

// ---------- 폭죽 ----------
const fxc = $('#fx'), fxx = fxc.getContext('2d'); let fparts = [];
function fxResize() { const d = window.devicePixelRatio || 1; fxc.width = innerWidth * d; fxc.height = innerHeight * d; fxx.setTransform(d, 0, 0, d, 0, 0); }
fxResize();
function confetti(n = 70, burst = true) {
  const em = FX.confetti || ['💖', '⭐', '✨', '🎀', '💎', '🌸', '💜', '🎉'];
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
  const first = !DN()[i];
  DN()[i] = { perfect: perfect || (DN()[i] && DN()[i].perfect) || false };
  if (!save.log) save.log = {}; save.log[dayKey()] = (save.log[dayKey()] || 0) + 1; // 오늘 쓴 글자 수
  persist(); checkProgress();
  if (TR.id === 'n100' && (i + 1) % 10 === 0) { // 10개 묶음 완성 보너스
    const wf = awardFriend(); setTimeout(() => { toast(`🎉 ${i + 1}까지 왔어요! 10개 묶음 완성${wf ? ' · 보너스 친구 ' + wf.name : ''}`); confetti(80); }, 1800);
  }
  const after = Art.tierOf(doneCount());
  const nextI = (() => { for (let k = i + 1; k < LEVELS_RAW.length; k++) if (isOpen(k)) return k; return -1; })();
  const bonus = awardFriend(); // 아직 못 만난 시즌 친구 한 명
  const bonusHtml = bonus ? `<div class="bonus"><div class="bt">🎁 보너스 친구!</div>${Art.html(bonus, 0, 96)}<b>${bonus.name}</b></div>` : '';

  Sound.play('fanfare'); setTimeout(() => Sound.play('clap'), 500); confetti(perfect ? 120 : 70); if (perfect) setTimeout(() => confetti(70), 600);
  if (FLASHY) { setTimeout(() => confetti(18, false), 900); if (typeof Magic !== 'undefined' && Magic.flash) Magic.flash(); }
  const rk = rnd(Object.keys(ROMI));
  const praiseTxt = Sound.voiceDur('romi_' + rk) ? ROMI[rk] : rnd(PRAISE);
  setTimeout(() => praise(() => Sound.speak(`${L[1]}${josa(L[1], '을', '를')} 다 썼어요! ${ch.name}${josa(ch.name, '이', '가')} 도감에 들어왔어요!${bonus ? ` 그리고 보너스 친구 ${bonus.name}도 왔어요!` : ''}`, 1.3, .9), rk), 700);
  const dress = after > before ? `<p style="color:#e0489e">✨ ${DIANA.name}${josa(DIANA.name, '이', '가')} ${T.dressWhat} ✨</p><div style="width:130px;margin:0 auto">${Art.html(DIANA, after, 130)}</div>` : '';
  setTimeout(() => {
    openModal(`
      <h1>${praiseTxt}</h1>
      <div class="starrow"><span style="animation-delay:.1s">⭐</span><span style="animation-delay:.35s">⭐</span><span style="animation-delay:.6s">⭐</span>${perfect ? '<span style="animation-delay:.85s">💎</span>' : ''}</div>
      <div class="halo">${Art.html(ch, 0, 170)}</div>
      <p><b>${ch.name}</b>${josa(ch.name, '이', '가')} 도감에 들어왔어요! 📖</p>
      ${bonusHtml}
      ${dress}
      <div class="row">${nextI >= 0 ? '<button class="bigbtn" id="bNext">다음 글자 ▶</button>' : ''}<button class="bigbtn" id="bMap" style="background:linear-gradient(180deg,#8fd8ff,#5a8dff);box-shadow:0 8px 0 #3d63c9">지도 🗺️</button></div>`);
    const cont = (fn) => { Sound.play('tap'); closeModal(); chain(i, fn); };
    if (typeof Magic !== 'undefined' && Magic.pop && L[3]) Magic.pop(L[3]);
    const bn = $('#bNext'); if (bn) bn.onclick = () => cont(() => startLevel(nextI));
    $('#bMap').onclick = () => cont(() => show('map'));
  }, 900);
  P.lock = true;
}
// 특별 이벤트(오로라핑 / 졸업) 이어서 보여주기
function chain(i, then) {
  const n = baseDone();
  if (!save.aurora && doneCount() >= AURORA_AT) {
    save.aurora = true; persist(); Sound.play('magic'); confetti(60);
    Sound.speak(`와! 특별 손님이야! ${AURORA.name}${josa(AURORA.name, '이', '가')} 놀러왔어요!`, 1.5, .9);
    openModal(`<h1>🌈 특별 손님 등장! 🌈</h1>${Art.html(AURORA, 0, 210)}<p><b>${AURORA.name}</b>${josa(AURORA.name, '이', '가')} 놀러왔어요!<br>도감에서 만나요 📖</p><div class="row"><button class="bigbtn" id="bOk">와아! 💜</button></div>`);
    $('#bOk').onclick = () => { Sound.play('tap'); closeModal(); chain(i, then); }; return;
  }
  if (!save[TR.gradKey] && n >= BASE_COUNT) {
    save[TR.gradKey] = true; persist(); Sound.play('fanfare'); setTimeout(() => { Sound.play('clap', 2.5); confetti(150); }, 400); setTimeout(() => confetti(120), 1500);
    const GR = {
      ko: { say: `축하해요! 자음과 모음을 모두 썼어요! ${DIANA.name}${josa(DIANA.name, '이', '가')} 졸업장을 줄게요!`, title: '🎓 졸업장 🎓', body: 'ㄱ부터 ㅣ까지<br><b>24글자를 모두 썼어요!</b>', btn: '보너스 글자 도전! 💎' },
      en: { say: `축하해요! 에이부터 지까지 알파벳을 모두 썼어요! ${DIANA.name}${josa(DIANA.name, '이', '가')} 졸업장을 줄게요!`, title: '🎓 ABC 졸업장 🎓', body: 'A부터 Z까지<br><b>알파벳 26글자를 모두 썼어요!</b>', btn: '야호! 🎉' },
      num: { say: `축하해요! 숫자를 모두 썼어요! ${DIANA.name}${josa(DIANA.name, '이', '가')} 졸업장을 줄게요!`, title: '🎓 123 졸업장 🎓', body: T.numGrad, btn: '야호! 🎉' },
      n100: { say: `대단해요! 숫자 백까지 모두 썼어요! ${DIANA.name}${josa(DIANA.name, '이', '가')} 졸업장을 줄게요!`, title: '🎓 숫자 100 졸업장 🎓', body: '1부터 100까지<br><b>숫자 100개를 모두 썼어요!</b>', btn: '야호! 🎉' },
      gugu: { say: `축하해요! 구구단을 모두 마쳤어요! ${DIANA.name}${josa(DIANA.name, '이', '가')} 졸업장을 줄게요!`, title: '🎓 구구단 졸업장 🎓', body: '2단부터 9단까지, 그리고 도전까지!<br><b>구구단 박사가 됐어요!</b>', btn: '야호! 🎉' },
      calc: { say: `축하해요! 더하기와 빼기를 모두 마쳤어요! ${DIANA.name}${josa(DIANA.name, '이', '가')} 졸업장을 줄게요!`, title: '🎓 더하기·빼기 졸업장 🎓', body: '+1부터 −5까지, 그리고 도전까지!<br><b>계산 박사가 됐어요!</b>', btn: '야호! 🎉' },
      word: { say: '축하해요! 자음 단어를 모두 마쳤어요! 단어 박사님이에요!', title: '🎓 단어 박사 졸업장 🎓', body: 'ㄱ부터 ㅎ까지 단어를 모두 익혔어요!<br><b>단어 박사가 됐어요!</b>', btn: '야호! 🎉' },
    }[TR.id];
    Sound.speak(GR.say, 1.3, .9, () => romiLine('thanks', '고마워!'));
    openModal(`<div class="cert"><h1>${GR.title}</h1><div style="width:190px;margin:0 auto">${Art.html(DIANA, 4, 190)}</div>
      <p>${GR.body}<br>정말 정말 대단해요! 💖</p>
      <div class="party">${CHAR_LIST.map(o => Art.html(o, 0, 54)).join('')}</div>
      <p class="mini">${DIANA.name} · ${AURORA.name} · ${T.crowd}${josa(T.crowd, '이', '가')} 박수 짝짝짝!</p></div>
      <div class="row" style="margin-top:12px"><button class="bigbtn" id="bOk">${GR.btn}</button></div>`);
    $('#bOk').onclick = () => { Sound.play('tap'); closeModal(); then(); }; return;
  }
  if (TR.id === 'ko' && !save.bonusGrad && n >= BASE_COUNT && LEVELS_RAW.slice(BASE_COUNT).every((_, k) => DN()[BASE_COUNT + k])) {
    save.bonusGrad = true; persist(); Sound.play('fanfare'); confetti(160);
    Sound.speak('우와! 보너스 글자까지 전부 마스터! 한글 박사님이에요!', 1.3, .9, () => romiLine('thanks', '고마워!'));
    openModal(`<h1>👑 한글 박사 👑</h1><div style="width:200px;margin:0 auto">${Art.html(DIANA, 4, 200)}</div><p>보너스 글자까지 모두 썼어요!<br>이제 진짜 한글 박사님!</p><div class="row"><button class="bigbtn" id="bOk">야호! 🎉</button></div>`);
    $('#bOk').onclick = () => { Sound.play('tap'); closeModal(); then(); }; return;
  }
  then();
}

// ---------- 🎯 퀴즈: 소리를 듣고 맞는 글자 고르기 (5문제) ----------
const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
function quizSay(i) {
  const L = LEVELS_RAW[i], p = pitchOf(i);
  if (TR.id === 'ko') Sound.speak(`${L[1]}!`, p, .85);
  else if (TR.id === 'en') Sound.speak(EN_SAY[L[0]] + '.', 1.1, .75, null, 'en-US');
  else if (TR.id === 'n100') Sound.speak(`${L[1]}! ${L[2]}!`, p, .85);
  else Sound.speak(`${L[1]}! ${numKo(L[0])}!`, p, .85);
}
function startQuiz() {
  if (TR.special) { const fn = (window.SPECIAL_FREE || {})[TR.special]; if (fn) fn(); return; } // 특별 코스(구구단·더하기빼기·단어)는 자기 퀴즈
  const pool = LEVELS_RAW.map((_, i) => i).filter(i => DN()[i] || save.free);
  if (pool.length < 3) {
    Sound.play('soft');
    openModal(`<h1>🎯 퀴즈</h1>${Art.html(DIANA, Art.tierOf(doneCount()), 140)}<p>${TR.label} 글자를 <b>3개 이상</b> 쓰면<br>퀴즈를 할 수 있어요!</p><div class="row"><button class="bigbtn" id="qOk">알겠어요</button></div>`);
    $('#qOk').onclick = () => { Sound.play('tap'); closeModal(); }; return;
  }
  nextQ({ n: 0, ok: 0, pool });
}
function nextQ(Q) {
  if (Q.n >= 5) return endQuiz(Q);
  const ans = rnd(Q.pool);
  const wrong = shuffle(LEVELS_RAW.map((_, i) => i).filter(i => i !== ans)).sort((a, b) => (Q.pool.includes(b) ? 1 : 0) - (Q.pool.includes(a) ? 1 : 0)).slice(0, 3);
  const opts = shuffle([ans, ...wrong]); let missed = false;
  openModal(`<h1>🎯 퀴즈 ${Q.n + 1} / 5</h1><p>소리를 듣고 맞는 글자를 찾아요!</p>
    <div class="row" style="margin-bottom:10px"><button class="bigbtn" id="qHear" style="background:linear-gradient(180deg,#8fd8ff,#5a8dff);box-shadow:0 8px 0 #3d63c9">🔊 다시 듣기</button></div>
    <div class="qopts">${opts.map(i => `<button class="qopt" data-i="${i}">${LEVELS_RAW[i][0]}</button>`).join('')}</div>
    <p class="mini"><button id="qStop" style="border:0;background:none;font:inherit;color:inherit;opacity:.6;text-decoration:underline">그만하기</button></p>`);
  setTimeout(() => quizSay(ans), 350);
  $('#qHear').onclick = () => { Sound.play('tap'); quizSay(ans); };
  $('#qStop').onclick = () => { Sound.play('tap'); closeModal(); };
  document.querySelectorAll('.qopt').forEach(b => b.onclick = () => {
    const i = +b.dataset.i;
    if (i === ans) {
      if (!missed) Q.ok++;
      b.classList.add('right'); document.querySelectorAll('.qopt').forEach(x => x.disabled = true);
      Sound.play('ting', 3); confetti(25); sparkleNow(); praise(); setTimeout(() => { Q.n++; nextQ(Q); }, 1500);
    } else { missed = true; b.classList.add('wrong'); b.disabled = true; Sound.play('soft'); romiLine('ok', '괜찮아!'); }
  });
}
function sparkleNow() { /* 퀴즈 정답 연출은 폭죽(confetti)으로 충분해요 */ }
function endQuiz(Q) {
  const stars = Q.ok >= 5 ? 3 : Q.ok >= 3 ? 2 : 1;
  const qb = stars === 3 ? awardFriend() : null; // 만점이면 보너스 친구!
  if (stars === 3) { save.quizPerfect = (save.quizPerfect || 0) + 1; persist(); }
  checkProgress();
  Sound.play('fanfare'); confetti(80);
  openModal(`<h1>퀴즈 끝!</h1><div class="starrow">${'⭐'.repeat(stars).split('').map((s, k) => `<span style="animation-delay:${.1 + k * .25}s">${s}</span>`).join('')}</div>
    ${Art.html(rnd(REPS), 0, 150)}<p>${Q.ok} / 5 맞혔어요!<br>${stars === 3 ? '와, 하나도 안 틀렸어요! 🎉' : stars === 2 ? '잘했어요! 조금만 더! 💪' : '괜찮아요, 또 해봐요! 💖'}</p>
    ${qb ? `<div class="bonus"><div class="bt">🎁 만점 선물! 보너스 친구</div>${Art.html(qb, 0, 96)}<b>${qb.name}</b></div>` : ''}
    <div class="row"><button class="bigbtn" id="qAgain">한 번 더 🎯</button><button class="bigbtn" id="qEnd" style="background:linear-gradient(180deg,#8fd8ff,#5a8dff);box-shadow:0 8px 0 #3d63c9">지도 🗺️</button></div>`);
  setTimeout(() => praise(null, stars === 3 ? 'best' : stars === 2 ? 'good' : 'wow'), 500);
  $('#qAgain').onclick = () => { Sound.play('tap'); startQuiz(); };
  $('#qEnd').onclick = () => { Sound.play('tap'); closeModal(); };
}
$('#btnQuiz').onclick = () => { Sound.play('tap'); startQuiz(); };

// ---------- 기타 ----------
document.addEventListener('visibilitychange', () => { if (document.hidden) Sound.stopMusic(); else if (save.music && cur !== 'start') Sound.startMusic(); });
const APP_VER = T.ver;
$('#ver').textContent = APP_VER;
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js').then(r => r.update && r.update()).catch(() => { });
  // 새 버전이 받아지면 저절로 다시 불러와요 (처음 설치할 때는 제외)
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadController && !reloaded && !P) { reloaded = true; location.reload(); } });
}

// ===== 화면 고정: 손가락 두 개로 벌리거나 오므려도, 두 번 연속 눌러도 화면이 커지거나 작아지지 않게 해요 =====
(function () {
  const stop = e => e.preventDefault();
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(n => document.addEventListener(n, stop, { passive: false }));
  document.addEventListener('touchmove', e => { if (e.touches && e.touches.length > 1) e.preventDefault(); }, { passive: false });
  document.addEventListener('touchstart', e => { if (e.touches && e.touches.length > 1) e.preventDefault(); }, { passive: false });
  document.addEventListener('wheel', e => { if (e.ctrlKey) e.preventDefault(); }, { passive: false });
  document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && ['+', '-', '=', '0'].includes(e.key)) e.preventDefault(); });
  // 혹시 확대가 되어 버렸다면 바로 원래 크기로 되돌려요
  const vv = window.visualViewport;
  if (vv) vv.addEventListener('resize', () => {
    if (vv.scale > 1.01) {
      const m = document.querySelector('meta[name=viewport]'), c = m.content;
      m.content = c.replace(/initial-scale=[^,]+/, 'initial-scale=1') + ',minimum-scale=1';
      setTimeout(() => { m.content = c; window.scrollTo(0, 0); }, 120);
    }
  });
})();




