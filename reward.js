// ===== 🎉 글자 끝낼 때 보상: 그림이 춤추고, 틀리지 않고 이어 쓰면 콤보 효과 (두 앱 공용) =====
(function () {
  if (typeof finishLevel !== 'function') return;
  let streak = 0; // 틀리지 않고 연속으로 끝낸 글자 수 (앱을 닫으면 처음부터)
  const HERO = !!(typeof T !== 'undefined' && T.hud);
  const TIERS = [
    [10, HERO ? '🛡️ 10연속! 어벤져스 출동!' : '👑 10연속! 대단해요!', 'big'],
    [5, HERO ? '💥 5연속! 파워 업!' : '🎆 5연속! 폭죽 펑펑!', 'mid'],
    [3, HERO ? '⚡ 3연속! 에너지 충전!' : '⭐ 3연속! 별이 반짝!', 'low'],
  ];
  function banner(txt, lv) {
    const b = document.createElement('div'); b.className = 'combobanner ' + lv; b.textContent = txt;
    document.body.appendChild(b); setTimeout(() => b.remove(), 2200);
  }
  const _fl = window.finishLevel;
  window.finishLevel = function () {
    try {
      const perfect = P && P.fails === 0 && P.hints === 0;
      streak = perfect ? streak + 1 : 0;
      const tier = TIERS.find(t => streak >= t[0] && (streak === t[0] || (t[0] === 10 && streak % 10 === 0)));
      // 글자 그림이 춤춰요 (완료 창이 열린 뒤)
      setTimeout(() => {
        const h = document.querySelector('#modalCard .halo'); if (h) h.classList.add('hdance');
        // 틀리지 않고 끝내면 🎈 풍선 보너스 버튼
        const row = document.querySelector('#modalCard .row');
        if (perfect && row && !document.getElementById('balBonus') && typeof Balloon !== 'undefined' && Balloon.bonusItems) {
          const items = Balloon.bonusItems(typeof TR !== 'undefined' ? TR.id : '', 5);
          if (items && items.length) { const b = document.createElement('button'); b.className = 'bigbtn'; b.id = 'balBonus'; b.style.fontSize = '.8em'; b.style.minWidth = '9em'; b.textContent = '🎈 풍선 보너스'; b.onclick = () => { Sound.play('tap'); closeModal(); Balloon.bonus(items, () => { if (typeof show === 'function') show('map'); }); }; row.insertBefore(b, row.firstChild); }
        }
      }, 1000);
      if (tier) setTimeout(() => {
        banner(tier[1], tier[2]);
        try { Sound.play(tier[2] === 'big' ? 'fanfare' : 'ting', 3); } catch (e) { }
        if (tier[2] !== 'low') confetti(tier[2] === 'big' ? 90 : 45);
      }, 1100);
    } catch (e) { }
    return _fl.apply(this, arguments);
  };
})();
