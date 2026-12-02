// ===== 티니핑 마법 효과 모음 (티니핑 기본 테마에서만 켜져요) =====
// 1) 화면 어디를 눌러도 반짝반짝 하트·별  2) 가끔 티니핑 친구가 하늘을 날아가요  3) 레벨 완료 때 번쩍 마법 빛
const Magic = (function () {
  if (typeof FLASHY === 'undefined' || !FLASHY) return {};
  const TM = T.magic || {};
  const EM = TM.emoji || ['✨', '💖', '⭐', '🌸', '💜', '🦋', '🎀', '💎'];
  // 1) 터치 반짝이 (캔버스 위에서 쓰는 동안은 제외해서 글씨 쓰기를 방해하지 않아요)
  document.addEventListener('pointerdown', e => {
    if (e.target && e.target.id === 'board') return;
    for (let i = 0; i < 4; i++) fparts.push({ x: e.clientX, y: e.clientY, vx: (Math.random() - .5) * 420, vy: -120 - Math.random() * 320, e: rnd(EM), s: 14 + Math.random() * 14, r: Math.random() * 6, vr: (Math.random() - .5) * 8, l: .55 });
  }, { passive: true });

  // 2) 하늘을 나는 티니핑: 시작·지도 화면에서 20~35초마다 한 번
  let flying = false;
  function fly() {
    if (flying || (cur !== 'map' && cur !== 'start') || document.hidden || $('#modal').classList.contains('show')) return;
    const pool = (typeof CHAR_LIST !== 'undefined' ? CHAR_LIST : []).filter(o => o.id);
    if (!pool.length) return;
    const ch = TM.flyers ? CHAR_BY_ID[rnd(TM.flyers)] || DIANA : rnd(pool.filter(o => typeof charUnlocked !== 'function' || charUnlocked(o.id)).concat([DIANA, HACHU, AURORA]));
    flying = true;
    const d = document.createElement('div'); d.className = 'flyer';
    const fromLeft = Math.random() < .5;
    d.style.top = (14 + Math.random() * 50) + 'vh'; d.style.setProperty('--w', Math.min(110, innerWidth * .2) + 'px');
    d.classList.add(fromLeft ? 'ltr' : 'rtl');
    d.innerHTML = `<div class="flybody">${Art.html(ch, 0, 110)}</div><i class="tail"></i>`;
    let cnt = 0, iv = setInterval(() => { // 지나간 자리에 반짝이 떨어뜨리기
      const r = d.getBoundingClientRect(); if (!r.width) return;
      for (let k = 0; k < 1; k++) fparts.push({ x: r.left + r.width / 2, y: r.top + r.height / 2, vx: (Math.random() - .5) * 80, vy: -20 + Math.random() * 60, e: rnd(EM), s: 12 + Math.random() * 12, r: 0, vr: 2, l: .4 });
      if (++cnt > 34) clearInterval(iv);
    }, 260);
    d.onclick = () => { Sound.play('pop'); confetti(24); Sound.speak(TM.hello ? `${ch.name}, ${TM.hello}` : `${ch.name}${josa(ch.name, '이야', '야')}! 안녕!`, 1.4, .95); };
    d.addEventListener('animationend', () => { clearInterval(iv); d.remove(); flying = false; });
    document.body.appendChild(d);
  }
  setInterval(() => { if (Math.random() < .6) fly(); }, 20000);
  setTimeout(fly, 6000);

  // 3) 레벨 완료 때 번쩍! 분홍 마법 빛
  function flash() {
    const f = document.createElement('div'); f.className = 'magicflash';
    document.body.appendChild(f); setTimeout(() => f.remove(), 1400);
  }
  // 4) 글자를 다 쓰면 그 글자의 그림(🐱 등)이 팡! 하고 커졌다 날아가요
  function pop(em) {
    const d = document.createElement('div'); d.className = 'emopop'; d.textContent = em;
    document.body.appendChild(d); setTimeout(() => d.remove(), 1700);
  }
  return { flash, fly, pop };
})();
