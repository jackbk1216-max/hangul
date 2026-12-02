// ===== 도감 친구 카드: 눌러 보면 설명이 나오고, 쓰다듬으면 친해져요 =====
(function () {
  const MARK = { diamond: '💎 다이아몬드', heart: '💖 하트', star: '⭐ 별', clover: '🍀 네잎클로버', moon: '🌙 달', flower: '🌸 꽃' };
  const ACC = { crown: '👑 왕관', ribbon: '🎀 리본', hat: '🎩 모자', flower: '🌼 꽃 장식', halo: '😇 빛나는 고리', star: '⭐ 별 장식', sparkle: '✨ 반짝이', wings: '🪽 날개' };
  const LEVELS = [[0, '처음 만났어요 👋'], [5, '친구가 됐어요 😊'], [15, '단짝 친구! 💕'], [30, '영원한 친구 💖']];
  const loveOf = id => (save.love && save.love[id]) || 0;
  const levelOf = n => { let k = 0; LEVELS.forEach((l, i) => { if (n >= l[0]) k = i; }); return k; };
  const trackName = t => t.id === 'ko' ? '한글' : t.id === 'en' ? 'ABC' : t.id === 'num' ? '숫자' : t.id === 'n100' ? '숫자 100' : '구구단';
  function met(id) { // 어느 코스의 어떤 글자에서 만났는지
    for (const t of Object.values(TRACKS)) { const i = t.chars.indexOf(id); if (i >= 0 && save[t.doneKey] && save[t.doneKey][i]) return `${trackName(t)} “${t.levels[i][0]}”`; }
    return '';
  }
  function bar(n) {
    const k = levelOf(n), next = LEVELS[k + 1];
    const pct = next ? Math.round((n - LEVELS[k][0]) / (next[0] - LEVELS[k][0]) * 100) : 100;
    return `<div class="lovebar"><i style="width:${pct}%"></i></div><div class="mini" style="opacity:1">${LEVELS[k][1]}${next ? ` · ${next[0] - n}번 더 쓰다듬으면 다음 단계!` : ''}</div>`;
  }
  function rows(o) {
    const d = (T.descOf && T.descOf(o)) || null, r = [];
    if (d && d.intro) r.push(['📖', '소개', d.intro]);
    if (d && d.skill) r.push(['💪', '특기', d.skill]);
    if (d && d.fun) r.push(['🎈', '재미있는 점', d.fun]);
    if (!T.desc && o.mark && MARK[o.mark]) r.push(['🔖', '마크', MARK[o.mark]]);
    if (!T.desc && o.acc && ACC[o.acc]) r.push(['🎁', '꾸밈', ACC[o.acc]]);
    const m = met(o.id); if (m) r.push(['🔤', '만난 글자', m]);
    const idx = CHAR_LIST.findIndex(c => c.id === o.id); if (idx >= 0) r.push(['🏷️', '친구 번호', `No.${idx + 1}`]);
    if (!T.desc && o.c1 && o.c2) r.push(['🎨', '색깔', `<span class="chip" style="background:${o.c1}"></span><span class="chip" style="background:${o.c2}"></span>`]);
    return r.map(([e, k, v]) => `<div class="finfo"><span>${e} ${k}</span><b>${v}</b></div>`).join('');
  }
  function speakFor(o, pitch) {
    if (o.id === 'romi' && Sound.playVoice('romi_' + rnd([...Object.keys(ROMI), 'hello', 'thanks']))) return;
    if (o.id === 'hachu' && !T.noVoice && Sound.playVoice('romi_hachu')) return;
    Sound.speak(o.say, pitch, .9);
  }
  function open(o, pitch, photo) {
    const n = loveOf(o.id);
    openModal(`<h1>${o.name}</h1>
      <div class="fpic" id="fPic">${photo ? Art.photo(o, 150) : Art.html(o, o.id === 'diana' ? Art.tierOf(doneCount()) : 0, 150)}</div>
      <div class="fsay">“${o.say}”</div>
      <div class="finfos">${rows(o)}</div>
      <div class="lovewrap"><div class="lovenum">❤️ <b id="loveN">${n}</b></div><div id="loveBox">${bar(n)}</div></div>
      <div class="row"><button class="bigbtn" id="fPet">쓰다듬기 ❤️</button><button class="bigbtn" id="fHear" style="background:linear-gradient(180deg,#8fd8ff,#5a8dff);box-shadow:0 8px 0 #3d63c9">🔊 듣기</button></div>
      <div class="row" style="margin-top:8px"><button class="bigbtn" id="fClose" style="background:linear-gradient(180deg,#c9a7ff,#9b6bff);box-shadow:0 8px 0 #6f45c9;font-size:.7em">닫기</button></div>`);
    speakFor(o, pitch);
    const pic = $('#fPic');
    function pet() {
      save.love = save.love || {}; const before = levelOf(loveOf(o.id)); save.love[o.id] = loveOf(o.id) + 1; persist();
      const n2 = loveOf(o.id), after = levelOf(n2);
      $('#loveN').textContent = n2; $('#loveBox').innerHTML = bar(n2);
      pic.classList.remove('jump'); void pic.offsetWidth; pic.classList.add('jump');
      Sound.play('ting', n2);
      const r = pic.getBoundingClientRect();
      for (let i = 0; i < 6; i++) fparts.push({ x: r.left + r.width / 2 + (Math.random() - .5) * r.width * .6, y: r.top + r.height * .4, vx: (Math.random() - .5) * 300, vy: -200 - Math.random() * 300, e: rnd(['❤️', '💖', '💕', '✨']), s: 18 + Math.random() * 14, r: 0, vr: (Math.random() - .5) * 6, l: .6 });
      if (after > before) { // 친밀도 단계가 올랐어요!
        Sound.play('fanfare'); confetti(50);
        Sound.speak(`${LEVELS[after][1].replace(/[^가-힣! ]/g, '')} ${o.name}${josa(o.name, '과', '와')} 더 친해졌어요!`, 1.3, .92);
      }
    }
    $('#fPet').onclick = pet; pic.onclick = pet;
    $('#fHear').onclick = () => { Sound.play('tap'); speakFor(o, pitch); };
    $('#fClose').onclick = () => { Sound.play('tap'); closeModal(); };
  }
  // 지도 위 안내 친구를 누르면 폴짝! 하고 말을 걸어요
  const mp = document.querySelector('#mapDiana');
  if (mp) mp.addEventListener('click', () => {
    mp.classList.remove('jump'); void mp.offsetWidth; mp.classList.add('jump');
    const line = rnd(REP_LINES[mapRep.id] || ['안녕!']); $('#mapBubble').textContent = line;
    Sound.play('pop'); Sound.speak(line.replace(/[^가-힣a-zA-Z0-9!?,. ]/g, ''), pitchOf(3), .92);
    const r = mp.getBoundingClientRect();
    for (let i = 0; i < 5; i++) fparts.push({ x: r.left + r.width / 2, y: r.top + r.height / 2, vx: (Math.random() - .5) * 300, vy: -150 - Math.random() * 250, e: rnd(['❤️', '💖', '✨', '⭐']), s: 16 + Math.random() * 12, r: 0, vr: 3, l: .55 });
  });
  window.openFriend = open;
})();
