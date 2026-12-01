// ===== 캐릭터 그림 (SVG 직접 그리기) =====
// assets/img/<id>.png 가 있으면 그 이미지를 대신 사용해요.
const Art = (() => {
  let uid = 0;
  const heart = (x, y, s, f) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0,6 C-10,-4 -14,-12 -6,-14 C-2,-15 0,-11 0,-9 C0,-11 2,-15 6,-14 C14,-12 10,-4 0,6Z" fill="${f}"/>`;
  const star = (x, y, r, f) => {
    let p = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; p += (i ? 'L' : 'M') + (x + rr * Math.cos(a)).toFixed(1) + ',' + (y + rr * Math.sin(a)).toFixed(1); }
    return `<path d="${p}Z" fill="${f}"/>`;
  };
  const diamond = (x, y, s, f) => `<path d="M${x},${y - s} L${x + s * .8},${y} L${x},${y + s * 1.1} L${x - s * .8},${y}Z" fill="${f}"/><path d="M${x},${y - s} L${x + s * .25},${y} L${x},${y + s * 1.1} L${x - s * .25},${y}Z" fill="#fff" opacity=".45"/>`;

  function mark(m, x, y, c) {
    switch (m) {
      case 'heart': return heart(x, y, .8, c);
      case 'star': return star(x, y, 11, c);
      case 'diamond': return diamond(x, y, 10, c);
      case 'moon': return `<path d="M${x + 5},${y - 10} A11,11 0 1 0 ${x + 5},${y + 10} A8,8 0 1 1 ${x + 5},${y - 10}Z" fill="${c}"/>`;
      case 'sun': return `<circle cx="${x}" cy="${y}" r="7" fill="${c}"/>` + [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * Math.PI / 4; return `<line x1="${x + 10 * Math.cos(a)}" y1="${y + 10 * Math.sin(a)}" x2="${x + 14 * Math.cos(a)}" y2="${y + 14 * Math.sin(a)}" stroke="${c}" stroke-width="2.5" stroke-linecap="round"/>`; }).join('');
      case 'flower': return [0, 1, 2, 3, 4].map(i => { const a = i * Math.PI * 2 / 5; return `<circle cx="${x + 7 * Math.cos(a)}" cy="${y + 7 * Math.sin(a)}" r="5" fill="${c}"/>`; }).join('') + `<circle cx="${x}" cy="${y}" r="4" fill="#fff6"/>`;
      case 'clover': return [[-6, 0], [6, 0], [0, -6], [0, 6]].map(p => `<circle cx="${x + p[0]}" cy="${y + p[1]}" r="6" fill="${c}"/>`).join('');
    }
    return '';
  }

  function accessory(a, c1, c2) {
    switch (a) {
      case 'crown': return `<path d="M62,42 L70,18 L85,34 L100,10 L115,34 L130,18 L138,42Z" fill="#ffd54f" stroke="#ffb300" stroke-width="2.5" stroke-linejoin="round"/>` + diamond(100, 30, 6, '#7de3ff') + `<circle cx="72" cy="30" r="3.5" fill="#ff7ac0"/><circle cx="128" cy="30" r="3.5" fill="#ff7ac0"/>`;
      case 'ribbon': return `<path d="M100,40 C80,18 62,26 68,44 C76,50 92,46 100,40 C108,46 124,50 132,44 C138,26 120,18 100,40Z" fill="${c2}" stroke="#fff" stroke-width="2"/><circle cx="100" cy="40" r="6" fill="#fff"/>`;
      case 'flower': return [0, 1, 2, 3, 4].map(i => { const a = i * Math.PI * 2 / 5 - 1; return `<circle cx="${140 + 9 * Math.cos(a)}" cy="${44 + 9 * Math.sin(a)}" r="7" fill="#fff"/>`; }).join('') + `<circle cx="140" cy="44" r="5.5" fill="#ffcf40"/>`;
      case 'hat': return `<ellipse cx="100" cy="42" rx="40" ry="7" fill="${c2}"/><path d="M72,42 C74,12 126,12 128,42Z" fill="${c2}"/><rect x="73" y="32" width="54" height="7" fill="#fff" opacity=".7"/>`;
      case 'star': return star(138, 38, 14, '#fff7a0') + star(138, 38, 8, '#ffd400');
      case 'sparkle': return star(52, 34, 9, '#fff') + star(150, 28, 7, '#fff') + star(160, 66, 5, '#fff');
      case 'wings': return `<path d="M30,120 C0,90 4,150 40,160Z" fill="#fff" opacity=".85"/><path d="M170,120 C200,90 196,150 160,160Z" fill="#fff" opacity=".85"/>`;
      case 'halo': return `<ellipse cx="100" cy="22" rx="34" ry="9" fill="none" stroke="#fff3a0" stroke-width="6"/><ellipse cx="100" cy="22" rx="34" ry="9" fill="none" stroke="#fff" stroke-width="2" opacity=".8"/>`;
    }
    return '';
  }

  // opts: {c1,c2,c3,mark,acc,aurora}, tier: 다이아나핑 레벨(0~4)
  function ping(o, tier = 0, extra = '') {
    const id = 'g' + (++uid);
    const c3 = o.c3 || '#ffffff';
    const aur = o.aurora ? `<g opacity=".55"><path d="M10,170 C40,60 80,200 100,90 C120,200 160,60 190,170" fill="none" stroke="#7ff0ff" stroke-width="14" stroke-linecap="round"/><path d="M20,185 C50,90 90,210 110,110 C130,210 170,90 195,185" fill="none" stroke="#ff9ae8" stroke-width="10" stroke-linecap="round"/></g>` : '';
    let dress = '', dTop = '', dFront = '';
    if (o.id === 'diana') {
      if (tier >= 4) dress = `<path d="M55,168 C40,205 160,205 145,168 C130,150 70,150 55,168Z" fill="url(#${id}d)" stroke="#fff" stroke-width="2"/>` + [70, 90, 110, 130].map((x, i) => diamond(x, 188 + (i % 2) * 6, 5, '#fff')).join('');
      if (tier >= 1) dTop += `<path d="M78,150 Q100,166 122,150 Q100,176 78,150Z" fill="#ff7ac0" stroke="#fff" stroke-width="2"/>`;
      if (tier >= 3) dTop += diamond(54, 108, 6, '#7de3ff') + diamond(146, 108, 6, '#7de3ff');
    }
    let acc = accessory(o.acc, o.c1, o.c2);
    if (o.id === 'diana') acc = tier >= 3 ? accessory('crown') : tier >= 2 ? `<path d="M76,40 L84,22 L100,34 L116,22 L124,40Z" fill="#ffd54f" stroke="#ffb300" stroke-width="2.5" stroke-linejoin="round"/>` + diamond(100, 31, 5, '#7de3ff') : accessory('sparkle');
    const glow = (o.id === 'diana' && tier >= 4) || o.aurora ? `<circle cx="100" cy="110" r="96" fill="url(#${id}h)" opacity=".7"/>` : '';
    return `<svg viewBox="0 0 200 215" xmlns="http://www.w3.org/2000/svg" class="ping" role="img" aria-label="${o.name}">
<defs>
<radialGradient id="${id}b" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="${c3}"/><stop offset=".35" stop-color="${o.c1}"/><stop offset="1" stop-color="${o.c2}" stop-opacity=".85"/></radialGradient>
<radialGradient id="${id}h"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<linearGradient id="${id}d" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd1f0"/><stop offset="1" stop-color="#b9a0ff"/></linearGradient>
</defs>
${glow}${aur}${o.acc === 'wings' ? accessory('wings') : ''}
${dress}
<ellipse cx="100" cy="162" rx="40" ry="38" fill="url(#${id}b)"/>
<ellipse cx="100" cy="170" rx="22" ry="22" fill="${c3}" opacity=".75"/>
<circle cx="64" cy="168" r="11" fill="${o.c1}"/><circle cx="136" cy="168" r="11" fill="${o.c1}"/>
<ellipse cx="78" cy="198" rx="14" ry="8" fill="${o.c2}"/><ellipse cx="122" cy="198" rx="14" ry="8" fill="${o.c2}"/>
<path d="M40,80 C20,40 34,18 58,44Z" fill="${o.c1}"/><path d="M160,80 C180,40 166,18 142,44Z" fill="${o.c1}"/>
<path d="M44,70 C34,48 42,36 54,50Z" fill="${o.c2}" opacity=".6"/><path d="M156,70 C166,48 158,36 146,50Z" fill="${o.c2}" opacity=".6"/>
<ellipse cx="100" cy="100" rx="68" ry="60" fill="url(#${id}b)"/>
${dTop}
${mark(o.mark, 100, 58, o.c2)}
<ellipse cx="72" cy="104" rx="14" ry="18" fill="#3a2750"/><ellipse cx="128" cy="104" rx="14" ry="18" fill="#3a2750"/>
<ellipse cx="72" cy="110" rx="9" ry="10" fill="${o.c2}" opacity=".8"/><ellipse cx="128" cy="110" rx="9" ry="10" fill="${o.c2}" opacity=".8"/>
<circle cx="66" cy="96" r="6" fill="#fff"/><circle cx="122" cy="96" r="6" fill="#fff"/><circle cx="77" cy="114" r="3" fill="#fff"/><circle cx="133" cy="114" r="3" fill="#fff"/>
<ellipse cx="48" cy="124" rx="11" ry="7" fill="#ff7aa8" opacity=".5"/><ellipse cx="152" cy="124" rx="11" ry="7" fill="#ff7aa8" opacity=".5"/>
<path d="M88,126 Q100,142 112,126 Q100,130 88,126Z" fill="#c2406f" stroke="#c2406f" stroke-width="2" stroke-linejoin="round"/><path d="M93,132 Q100,138 107,132 Q100,135 93,132Z" fill="#ff8fb3"/>
${acc}${extra}
</svg>`;
  }

  // 이미지 파일이 있으면 사용, 없으면 SVG
  function html(o, tier = 0, size = 120) {
    // 시즌 친구들(이미지 전용)은 그림 파일만, 영웅 테마(o.hero)는 heroSvg 로 그려요
    const svg = o.img ? '' : (o.maskArt && window.ironMask ? window.ironMask(tier) : (o.hero && window.heroSvg ? window.heroSvg(o, tier) : ping(o, tier)));
    const DEC = window.TT_DECOS || ['✨', '🎀', '👑', '💎', '💖'];
    // 다이아나핑: 모은 글자 수(tier)에 따라 장식이 늘어나요 (공식 그림 위에 겹쳐 그림)
    let deco = '';
    if (o.id === 'diana' && tier > 0) {
      deco = `<span class="deco d1">${DEC[0]}</span>` + (tier >= 2 ? `<span class="deco d2">${DEC[1]}</span>` : '') + (tier >= 3 ? `<span class="deco d3">${DEC[2]}</span>` : '') + (tier >= 4 ? `<span class="deco d4">${DEC[3]}</span><span class="deco d5">${DEC[4]}</span>` : '');
    }
    const aura = (o.id === 'diana' && tier >= 4) ? ' aura' : '';
    return `<div class="pingbox${aura}" style="width:${size}px;height:${size}px" data-pid="${o.id}">${svg}${(o.hero && !o.img) ? '' : `<img class="pingimg" alt="${o.name}" loading="lazy" decoding="async" src="${o.img || 'assets/img/' + o.id + '.png'}" onload="this.parentNode.classList.add('hasimg')" onerror="this.remove()">`}${deco}</div>`;
  }
  // 사진(영화 장면 등) 카드
  function photo(o, size = 96) {
    return `<div class="pingbox photo${o.id === 'leviers' ? ' soft' : ''}" style="width:${size}px;height:${size}px"><img class="pingimg" alt="${o.name}" src="assets/img/movie/${o.id}.jpg"></div>`;
  }
  const tierOf = n => n >= 24 ? 4 : n >= 14 ? 3 : n >= 6 ? 2 : n >= 2 ? 1 : 0;
  return { ping, html, photo, tierOf, star, heart, diamond };
})();
