// ===== 🏠 티니핑 친구가 자주 놀러 와요 (티니핑 앱 전용) =====
// A) 지도 화면에서 친구가 가장자리에서 빼꼼  B) 쓰는 중 작은 친구가 반응  C) 하루 3명 숨은 친구 찾기
(function () {
  if (typeof T === 'undefined' || typeof CHAR_LIST === 'undefined') return;
  const HERO = !!T.hud, HELLO = (T.magic && T.magic.hello) || '';
  const pool = CHAR_LIST.filter(o => o.id);
  if (!pool.length) return;
  const onMap = () => cur === 'map' && !document.hidden && !$('#modal').classList.contains('show');
  const FREQ = { many: [5000, 9000], mid: [8000, 14000], few: [18000, 30000] };
  const freq = () => save.visit || 'mid';

  // ---- A) 놀러 온 친구 ----
  let busy = false;
  function visit() {
    if (busy || !onMap() || document.querySelector('.flyer')) return;
    const ch = rnd(pool), left = Math.random() < .5;
    busy = true;
    const d = document.createElement('div');
    d.className = 'visitor ' + (left ? 'vl' : 'vr');
    d.style.top = (24 + Math.random() * 46) + 'vh';
    d.innerHTML = `<div class="vbody">${Art.html(ch, 0, 80)}</div>`;
    d.onclick = () => {
      if (d.classList.contains('hit')) return; d.classList.add('hit');
      Sound.play('pop'); confetti(16, false);
      save.love = save.love || {}; save.love[ch.id] = (save.love[ch.id] || 0) + 1; persist();
      Sound.speak(HERO ? `${ch.name}, ${HELLO || '출동!'}` : `${ch.name}${josa(ch.name, '이야', '야')}! 안녕!`, 1.4, .95);
    };
    d.addEventListener('animationend', e => { if (e.animationName === 'vpeekL' || e.animationName === 'vpeekR') { d.remove(); busy = false; } });
    document.body.appendChild(d);
    setTimeout(() => { if (d.isConnected) { d.remove(); busy = false; } }, 6000); // 안전장치
  }
  function loop() {
    const f = FREQ[freq()];
    if (f) { try { visit(); } catch (e) { busy = false; } }
    const r = FREQ[freq()] || FREQ.mid;
    setTimeout(loop, r[0] + Math.random() * (r[1] - r[0]));
  }
  setTimeout(loop, 4000);

  // ---- B) 쓰는 중 작은 친구 반응 (쓰는 칸 위에는 아무것도 올리지 않아요) ----
  function pose(c) {
    const el = $('#playPing'); if (!el) return;
    el.classList.remove('pose-hop', 'pose-tilt', 'pose-dance'); void el.offsetWidth; el.classList.add(c);
  }
  const wrap = (name, fn) => { const o = window[name]; if (typeof o === 'function') window[name] = function () { try { fn(); } catch (e) { } return o.apply(this, arguments); }; };
  wrap('strokeOk', () => pose('pose-hop'));
  wrap('strokeFail', () => pose('pose-tilt'));
  wrap('roundDone', () => pose('pose-dance'));

  // ---- C) 숨은 친구 찾기 ----
  const seedOf = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const prng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  function today() {
    const d = dayKey(), R = prng(seedOf('hide' + d)), ids = [];
    while (ids.length < 3) { const c = pool[Math.floor(R() * pool.length)]; if (!ids.includes(c)) ids.push(c); }
    const side0 = R() < .5;
    const spots = ids.map((c, i) => ({ ch: c, top: 20 + i * 24 + R() * 10, left: (i % 2 === 0) === side0 }));
    if (!save.hide || save.hide.d !== d) { save.hide = { d, f: [], won: false }; persist(); }
    return spots;
  }
  let els = [];
  function build() {
    els.forEach(e => e.remove()); els = [];
    const spots = today();
    spots.forEach((s, i) => {
      if (save.hide.f.includes(i)) return;
      const d = document.createElement('div');
      d.className = 'hider ' + (s.left ? 'hl' : 'hr'); d.style.top = s.top + 'vh'; d.style.display = 'none';
      d.innerHTML = `<div class="hbody">${Art.html(s.ch, 0, 72)}</div>`;
      d.onclick = () => found(i, s, d);
      document.body.appendChild(d); els.push(d);
    });
  }
  function found(i, s, d) {
    if (d.classList.contains('got')) return; d.classList.add('got');
    save.hide.f.push(i); persist();
    Sound.play('magic'); confetti(24, false);
    const n = save.hide.f.length;
    Sound.speak(n >= 3 ? (HERO ? '와! 숨은 영웅을 모두 찾았어요!' : '와! 숨은 친구를 모두 찾았어요!') : `${s.ch.name}${josa(s.ch.name, '을', '를')} 찾았다!`, 1.35, .95);
    setTimeout(() => d.remove(), 700);
    renderChip();
    if (n >= 3 && !save.hide.won) {
      save.hide.won = true; save.hideWin = (save.hideWin || 0) + 1; persist();
      setTimeout(() => {
        const o = typeof awardFriend === 'function' ? awardFriend() : null;
        Sound.play('fanfare'); confetti(70);
        openModal(`<h1>🔍 숨바꼭질 왕!</h1><div style="display:flex;justify-content:center;margin:6px 0">${o ? Art.html(o, 0, 120) : '<span style="font-size:70px">👑</span>'}</div>
          <p>${o ? `숨은 친구를 모두 찾아서 새 친구 <b>${o.name}</b>${josa(o.name, '이', '가')} 놀러 왔어요! 🎁` : (HERO ? '숨은 영웅을 모두 찾았어요! 대단해요! 👑' : '숨은 친구를 모두 찾았어요! 대단해요! 👑')}</p>
          <div class="row"><button class="bigbtn" id="hideOk">와아!</button></div>`);
        $('#hideOk').onclick = () => { Sound.play('tap'); closeModal(); if (typeof renderMap === 'function') renderMap(); };
        if (typeof window.stickerCheck === 'function') window.stickerCheck();
      }, 900);
    }
  }
  function renderChip() {
    const bar = $('#dailybar') || document.querySelector('#map .stats'); if (!bar) return;
    let c = bar.querySelector('.dhide');
    if (!c) { c = document.createElement('span'); c.className = 'dhide' + (HERO ? ' streakchip' : ''); bar.appendChild(c); }
    const n = (save.hide && save.hide.d === dayKey()) ? save.hide.f.length : 0;
    const w = HERO ? '영웅' : '친구';
    c.textContent = n >= 3 ? (HERO ? '🔍 다 찾음! 👑' : '🔍 숨은 친구 다 찾음! 👑') : (HERO ? `🔍${n}/3` : `🔍 숨은 ${w} ${n}/3`);
    c.title = '화면 가장자리에 숨어 있어요';
  }
  const _rd = window.renderDaily;
  if (typeof _rd === 'function') window.renderDaily = function () { const r = _rd.apply(this, arguments); try { renderChip(); } catch (e) { } return r; };
  let lastDay = '';
  setInterval(() => { // 지도 화면에서만 보이고, 날짜가 바뀌면 새로 숨어요
    if (lastDay !== dayKey()) { lastDay = dayKey(); build(); }
    const show = onMap();
    els.forEach(e => e.style.display = show ? '' : 'none');
  }, 700);
})();

