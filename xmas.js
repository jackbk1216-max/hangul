// ===== 🎄 크리스마스 버전 (두 앱 공용) =====
// 12월 1일 ~ 1월 1일에만 저절로 켜지고, 그 뒤에는 원래 모습으로 돌아가요.
// 시험해 보기: 주소 뒤에 ?xmas=1 (켜기) / ?xmas=0 (끄기)
// 아이의 글자 기록(tp_hangul_...)은 건드리지 않고, 트리는 따로 저장해요 (KEY + '_xmas').
(function () {
  const now = new Date(), q = new URLSearchParams(location.search).get('xmas');
  const on = q === '1' || (q !== '0' && (now.getMonth() === 11 || (now.getMonth() === 0 && now.getDate() === 1)));
  if (!on || typeof show !== 'function') return;
  const HERO = !!T.hud, XKEY = KEY + '_xmas', MAX = 30;
  const body = document.body; body.classList.add('xmas'); body.dataset.scr = 'start';
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; };

  // ---------- 트리 저장 ----------
  let X = { have: 5, items: [], trees: 0, day: '', seen: 0 }; // have: 아직 안 단 장식 수 (처음 선물 5개)
  try { Object.assign(X, JSON.parse(localStorage.getItem(XKEY) || '{}')); } catch (e) { }
  if (!Array.isArray(X.items)) X.items = [];
  const keep = () => { try { localStorage.setItem(XKEY, JSON.stringify(X)); } catch (e) { } };
  function earn() { // 오늘 쓴 글자 수가 늘어난 만큼 장식을 줘요
    if (X.day !== dayKey()) { X.day = dayKey(); X.seen = 0; }
    const n = Math.max(0, todayCount() - X.seen);
    if (n) { X.seen += n; X.have += n; }
    keep(); badge(); return n;
  }

  // ---------- 눈 · 전구 · 눈밭 ----------
  const snow = el('div', 'xsnow');
  for (let i = 0; i < 26; i++) {
    const s = el('i'), z = 6 + Math.random() * 12;
    if (i % 5 === 0) { s.textContent = '❄'; s.className = 'fl'; s.style.fontSize = z * 1.6 + 'px'; } else s.style.width = s.style.height = z + 'px';
    s.style.left = Math.random() * 100 + 'vw';
    s.style.setProperty('--dx', (Math.random() - .5) * 16 + 'vw');
    s.style.animationDuration = 9 + Math.random() * 12 + 's'; s.style.animationDelay = -Math.random() * 20 + 's';
    snow.appendChild(s);
  }
  $('#bg').after(snow);
  const cols = ['#ff5252', '#ffd54f', '#4cd07d', '#4fc3f7', '#ff8ad8'];
  const lights = el('div', 'xlights');
  for (let i = 0; i < 16; i++) lights.appendChild(el('span', '', `<svg viewBox="0 0 100 40" preserveAspectRatio="none"><path d="M0 4Q50 26 100 4" fill="none" stroke="#2e6b46" stroke-width="3" vector-effect="non-scaling-stroke"/></svg><b style="--c:${cols[i % 5]};animation-delay:${i % 3 * .5}s"></b>`));
  body.appendChild(lights);
  $('#start').appendChild(el('div', 'xground', '<svg viewBox="0 0 1000 120" preserveAspectRatio="none"><path d="M0 70Q180 10 420 55T1000 35V120H0Z" fill="#fff" opacity=".7"/><path d="M0 95Q260 45 560 85T1000 70V120H0Z" fill="#fff"/></svg><span class="a">🎄</span><span class="b">⛄</span><span class="c">🎁</span><span class="d">🎄</span>'));

  // ---------- 문구 · 폭죽 ----------
  const dday = now.getMonth() === 11 ? 25 - now.getDate() : -1;
  $('#start .title').prepend(el('div', 'xmerry', dday > 0 ? `🎄 크리스마스까지 ${dday}밤! 🎄` : '🎄 메리 크리스마스! 🎄'));
  FX.confetti = ['❄️', '⭐', '🎁', '🔔', '🎄', '✨', '🎀', '🍭'];
  const hi0 = T.hi; T.hi = () => (dday > 0 ? '' : '메리 크리스마스! ') + (hi0 ? hi0() : `나는 ${DIANA.name}${josa(DIANA.name, '이야', '야')}. 나랑 같이 글자를 써보자!`);
  Object.values(REP_LINES).forEach(a => a.push(HERO ? '눈 오는 날도 출동! ❄️' : '눈이 와요! 같이 써볼까요? ❄️', '글자를 쓰면 트리 장식을 받아요 🎄'));
  if (Sound.setCarols) Sound.setCarols(true);

  // ---------- 🎤 노래방에 캐럴 넣기 ----------
  const CAR = [['jingle', '🔔', '징글벨'], ['wish', '🎅', '위 위시 유 어 메리 크리스마스'], ['deck', '🌿', '덱 더 홀'], ['silent', '🌙', '고요한 밤']];
  document.addEventListener('click', ev => {
    if (!ev.target.closest || !ev.target.closest('#btnSongs')) return;
    setTimeout(() => {
      const list = $('#modalCard .songlist'); if (!list || list.querySelector('.xcar')) return;
      CAR.slice().reverse().forEach(([id, ic, nm]) => {
        const b = el('button', 'songbtn xcar', `<span class="si">${ic}</span><span class="st"><b>${nm}</b><small>🎄 크리스마스 캐럴 듣기</small></span>`);
        b.onclick = () => { save.music = true; persist(); syncBtns(); Sound.playCarol(id); closeModal(); $('#mapBubble').textContent = `🎵 ${nm}`; };
        list.prepend(b);
      });
    }, 0);
  });

  // ---------- 화면 바뀔 때 ----------
  const tb = el('button', 'xtreebtn', '🎄<span>트리</span><em></em>'); tb.setAttribute('aria-label', '트리 꾸미기');
  body.appendChild(tb); tb.onclick = () => { Sound.play('magic'); openTree(); };
  function badge() { const e = tb.querySelector('em'); e.textContent = X.have || ''; e.style.display = X.have ? '' : 'none'; }
  const show0 = window.show;
  window.show = function (id) { const r = show0.apply(this, arguments); body.dataset.scr = id; earn(); return r; };
  const fin0 = window.finishLevel;
  window.finishLevel = function () {
    const r = fin0.apply(this, arguments), n = earn();
    if (n) setTimeout(() => { const row = $('#modalCard .row'); if (row && $('#modal').classList.contains('show')) row.before(el('p', 'xgot', `🎄 트리 장식 <b>${n}개</b>를 받았어요!`)); }, 1100);
    return r;
  };

  // ---------- 트리 꾸미기 ----------
  const ORN = HERO ? ['⭐', '🔔', '⚡', '🔴', '🔵', '🍭', '🎁', '❄️', '🧦', '🚀'] : ['⭐', '🔔', '💖', '🎀', '🔴', '🍭', '🎁', '❄️', '🧦', '🍪'];
  const GOAL = [[5, '전구가 켜졌어요! 💡'], [10, '눈사람이 놀러 왔어요! ⛄'], [15, '선물이 도착했어요! 🎁'], [20, '큰 별이 떴어요! 🌟'], [MAX, '트리 완성! 정말 멋져요! 🎉']];
  let pick = ORN[0];
  function treeSvg() {
    const n = X.items.length, bulbs = [[118, 118], [150, 126], [180, 116], [96, 188], [130, 200], [168, 200], [204, 188], [72, 262], [112, 276], [150, 280], [190, 276], [228, 262]];
    const t = (x, y, s, e) => `<text x="${x}" y="${y}" font-size="${s}" text-anchor="middle" dominant-baseline="central">${e}</text>`;
    return `<svg id="xtree" viewBox="0 0 300 350"><defs><linearGradient id="xg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3fbf75"/><stop offset="1" stop-color="#17804a"/></linearGradient></defs>
      <ellipse cx="150" cy="332" rx="142" ry="16" fill="#fff"/><rect x="134" y="284" width="32" height="46" rx="6" fill="#8d5a34"/>
      ${[[290, 118, 180], [212, 92, 110], [138, 64, 40]].map(([b, w, a]) => `<path d="M150 ${a}Q${150 + w * .45} ${b - 26} ${150 + w} ${b}Q150 ${b + 24} ${150 - w} ${b}Q${150 - w * .45} ${b - 26} 150 ${a}Z" fill="url(#xg)" stroke="#0f6338" stroke-width="2"/>`).join('')}
      ${n >= 5 ? bulbs.map(([x, y], i) => `<circle class="xb" cx="${x}" cy="${y}" r="5" fill="${cols[i % 5]}" style="animation-delay:${i % 3 * .4}s"/>`).join('') : ''}
      ${n >= 10 ? t(38, 304, 48, '⛄') : ''}${n >= 15 ? t(246, 312, 36, '🎁') + t(278, 318, 26, '🎁') : ''}${n >= 20 ? `<g class="xstar">${t(150, 34, 46, '🌟')}</g>` : ''}
      ${X.items.map(o => t(o.x, o.y, 26, o.e)).join('')}</svg>`;
  }
  function openTree(msg) {
    const n = X.items.length, next = GOAL.find(g => g[0] > n), full = n >= MAX;
    openModal(`<h1>🎄 트리 꾸미기</h1><p class="xmsg">${msg || (full ? '트리 완성! 정말 멋져요! 🎉' : X.have ? '장식을 고르고 나무를 눌러요!' : '글자를 쓰면 장식을 받아요!')}</p>
      <div class="xtreebox">${treeSvg()}</div>
      <div class="xtray">${ORN.map(e => `<button data-e="${e}" class="${e === pick ? 'on' : ''}">${e}</button>`).join('')}</div>
      <p class="mini">남은 장식 <b>${X.have}</b>개${next ? ` · <b>${next[0] - n}</b>개 더 달면 깜짝 선물!` : ''}${X.trees ? ` · 완성한 트리 ${X.trees}그루` : ''}</p>
      <div class="row">${full ? '<button class="bigbtn" id="xNew">새 트리 🌱</button>' : ''}<button class="bigbtn" id="xClose">닫기</button></div>`);
    $('#modalCard').querySelectorAll('.xtray button').forEach(b => b.onclick = () => { pick = b.dataset.e; Sound.play('tap'); $('#modalCard').querySelectorAll('.xtray button').forEach(c => c.classList.toggle('on', c === b)); });
    $('#xClose').onclick = () => { Sound.play('tap'); closeModal(); };
    if (full) $('#xNew').onclick = () => { X.trees++; X.items = []; keep(); Sound.play('magic'); openTree(); };
    $('#xtree').onclick = ev => {
      const r = $('#xtree').getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * 300, y = (ev.clientY - r.top) / r.height * 350;
      const say = m => { $('.xmsg').textContent = m; Sound.play('soft'); };
      if (X.items.length >= MAX) return say('트리 완성! 새 트리도 만들어 볼까요?');
      if (!X.have) return say('장식을 다 썼어요. 글자를 쓰면 또 받아요!');
      if (y < 50 || y > 298 || Math.abs(x - 150) > 16 + (y - 50) * .4) return say('초록 나무 위를 눌러 보세요!');
      X.items.push({ e: pick, x: Math.round(x), y: Math.round(y) }); X.have--; keep(); badge();
      const g = GOAL.find(v => v[0] === X.items.length);
      if (g) { Sound.play('fanfare'); confetti(60); Sound.speak(g[1].replace(/[^가-힣!\s]/g, ''), 1.3, .9); } else Sound.play('ting', 2);
      openTree(g && g[1]);
    };
  }
  badge();
})();
