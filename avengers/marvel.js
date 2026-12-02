// ===== 어벤져스 테마: 영웅 캐릭터(직접 그린 그림) + 코스 구성 + 문구 =====
// 이 파일은 data.js / data2.js / audio.js / art.js 다음, app.js 앞에서 실행돼요.
// 그림은 아래 heroSvg()가 그려요. 공식 이미지를 쓰고 싶으면 영웅 객체에 img:'파일경로' 를 넣으면 돼요.

let HU = 0;
function heroSvg(o, tier = 0) {
  const d = o.d || {}, id = 'h' + (++HU);
  const suit = d.suit || '#b71c1c', suit2 = d.suit2 || suit, trim = d.trim || '#ffd54f', skin = d.skin || '#f2c9a0', hair = d.hair || '#3a2a20';
  const mc = d.mask || suit, plate = d.plate || suit2, eye = d.eye || '#e8fbff', dark = '#2a2230';
  let s = '';
  const gem = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x - r * .3}" cy="${y - r * .3}" r="${r * .35}" fill="#fff" opacity=".8"/>`;
  // 빛(아이언맨 마지막 단계)
  if (o.id === 'diana' && tier >= 4) s += `<circle cx="100" cy="115" r="98" fill="url(#${id}g)" opacity=".75"/>`;
  // 뒤쪽: 날개 / 망토
  if (d.acc === 'wings') s += `<path d="M58,128 C10,90 6,150 40,176Z" fill="${d.wing || '#c62828'}"/><path d="M142,128 C190,90 194,150 160,176Z" fill="${d.wing || '#c62828'}"/><path d="M50,136 C26,118 22,150 42,166Z" fill="#fff" opacity=".35"/><path d="M150,136 C174,118 178,150 158,166Z" fill="#fff" opacity=".35"/>`;
  if (d.cape) s += `<path d="M62,126 L36,208 Q100,222 164,208 L138,126Z" fill="${d.cape}"/><path d="M62,126 L50,170 Q100,184 150,170 L138,126Z" fill="#000" opacity=".12"/>`;
  if (d.minwings) s += `<ellipse cx="54" cy="118" rx="12" ry="26" transform="rotate(-25 54 118)" fill="#cfefff" opacity=".7"/><ellipse cx="146" cy="118" rx="12" ry="26" transform="rotate(25 146 118)" fill="#cfefff" opacity=".7"/>`;
  // 다리·신발
  const lower = d.bare ? suit2 : suit2;
  s += `<rect x="70" y="176" width="26" height="30" rx="10" fill="${lower}"/><rect x="104" y="176" width="26" height="30" rx="10" fill="${lower}"/><ellipse cx="83" cy="208" rx="17" ry="8" fill="${d.boot || dark}"/><ellipse cx="117" cy="208" rx="17" ry="8" fill="${d.boot || dark}"/>`;
  // 몸
  s += `<rect x="60" y="124" width="80" height="66" rx="24" fill="${d.bare ? skin : suit}"/>`;
  if (d.bare) s += `<path d="M60,176 Q100,160 140,176 L140,190 Q100,198 60,190Z" fill="${suit2}"/>`;
  else s += `<path d="M62,170 Q100,184 138,170 L138,182 Q100,196 62,182Z" fill="${trim}" opacity=".9"/>`;
  if (d.stripes) s += `<path d="M64,140 Q100,150 136,140 M64,150 Q100,160 136,150 M64,160 Q100,170 136,160" stroke="${d.stripes}" stroke-width="5" fill="none"/>`;
  // 가슴 문양
  const cx = 100, cy = 150;
  if (d.emblem === 'arc') s += `<circle cx="${cx}" cy="${cy}" r="14" fill="#bff3ff"/><circle cx="${cx}" cy="${cy}" r="8" fill="#fff"/><circle cx="${cx}" cy="${cy}" r="18" fill="none" stroke="${trim}" stroke-width="3"/>`;
  else if (d.emblem === 'star') s += `<circle cx="${cx}" cy="${cy}" r="15" fill="${d.emblemBg || '#fff'}"/>` + (window.Art ? Art.star(cx, cy, 12, d.emblemFg || '#1e4fa3') : '');
  else if (d.emblem === 'bolt') s += `<path d="M104,132 L90,154 H100 L96,172 L112,148 H102Z" fill="${trim}"/>`;
  else if (d.emblem === 'spider') s += `<ellipse cx="${cx}" cy="${cy}" rx="5" ry="9" fill="#111"/><path d="M${cx - 18},${cy - 10} L${cx},${cy} L${cx - 16},${cy + 12} M${cx + 18},${cy - 10} L${cx},${cy} L${cx + 16},${cy + 12} M${cx - 20},${cy} H${cx + 20}" stroke="#111" stroke-width="3" fill="none"/>`;
  else if (d.emblem === 'eye') s += `<circle cx="${cx}" cy="${cy}" r="14" fill="${trim}"/><circle cx="${cx}" cy="${cy}" r="7" fill="#fff"/><circle cx="${cx}" cy="${cy}" r="3.5" fill="${dark}"/>`;
  else if (d.emblem === 'panther') s += `<path d="M${cx - 14},${cy - 8} L${cx},${cy + 12} L${cx + 14},${cy - 8}" stroke="${d.trim || '#cfd3d8'}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  else if (d.emblem === 'gem') s += gem(cx, cy, 10, '#ffd54f');
  // 팔
  const arm = d.bare ? skin : suit;
  s += `<ellipse cx="50" cy="152" rx="13" ry="26" transform="rotate(14 50 152)" fill="${arm}"/><ellipse cx="150" cy="152" rx="13" ry="26" transform="rotate(-14 150 152)" fill="${arm}"/>`;
  s += `<circle cx="44" cy="178" r="11" fill="${d.glove || skin}"/><circle cx="156" cy="178" r="11" fill="${d.glove || skin}"/>`;
  if (d.metalArm) s += `<ellipse cx="150" cy="152" rx="13" ry="26" transform="rotate(-14 150 152)" fill="#b8bec7"/><circle cx="156" cy="178" r="11" fill="#98a0aa"/><path d="M142,130 L152,134 L144,142Z" fill="#c62828"/>`;
  // 손에 든 물건
  if (d.acc === 'shield') s += `<g transform="translate(34 176)"><circle r="30" fill="#c62828"/><circle r="22" fill="#f5f5f5"/><circle r="14" fill="#1e4fa3"/>${window.Art ? Art.star(0, 0, 11, '#f5f5f5') : ''}</g>`;
  if (d.acc === 'hammer') s += `<g transform="rotate(-22 160 160)"><rect x="156" y="132" width="8" height="52" rx="3" fill="#8b5a2b"/><rect x="138" y="118" width="44" height="24" rx="6" fill="#aab2bd"/><rect x="138" y="118" width="44" height="7" rx="3" fill="#d9dee5"/></g>`;
  if (d.acc === 'bow') s += `<path d="M168,120 Q192,176 168,230" stroke="#4b2d83" stroke-width="5" fill="none"/><path d="M168,120 L168,230" stroke="#eee" stroke-width="1.6"/><path d="M168,176 L136,176" stroke="#c62828" stroke-width="3"/>`;
  if (d.acc === 'repulsor') s += `<circle cx="156" cy="178" r="8" fill="#bff3ff"/><circle cx="156" cy="178" r="14" fill="#bff3ff" opacity=".4"/>`;
  // ===== 머리 =====
  const kind = d.kind || 'helmet';
  if (kind === 'helmet') {
    s += `<circle cx="100" cy="82" r="58" fill="${mc}"/>`;
    s += `<path d="M58,66 C58,40 142,40 142,66 L138,106 C136,126 64,126 62,106Z" fill="${plate}"/>`;
    s += `<path d="M100,30 V58" stroke="${trim}" stroke-width="5" stroke-linecap="round"/>`;
    s += `<path d="M68,80 L96,86 L94,96 L70,92Z" fill="${eye}"/><path d="M132,80 L104,86 L106,96 L130,92Z" fill="${eye}"/>`;
    s += `<path d="M80,112 H120 M84,118 H116" stroke="${dark}" stroke-width="3" opacity=".5" stroke-linecap="round"/>`;
    s += `<path d="M64,66 Q100,52 136,66" stroke="#fff" stroke-width="3" fill="none" opacity=".35"/>`;
    if (d.antenna) s += `<path d="M70,32 Q60,10 48,8 M130,32 Q140,10 152,8" stroke="${trim}" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="48" cy="8" r="4" fill="${trim}"/><circle cx="152" cy="8" r="4" fill="${trim}"/>`;
  } else if (kind === 'cowl') {
    s += `<circle cx="100" cy="82" r="58" fill="${mc}"/>`;
    if (d.ears) s += `<path d="M50,50 L58,18 L82,36Z M150,50 L142,18 L118,36Z" fill="${mc}"/>`;
    if (d.mouth) s += `<path d="M62,96 C70,132 130,132 138,96 C120,106 80,106 62,96Z" fill="${skin}"/><path d="M88,116 Q100,124 112,116" stroke="${dark}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    if (d.web) s += `<path d="M100,24 V140 M60,40 L100,82 L140,40 M44,82 H156 M52,112 L100,82 L148,112" stroke="#111" stroke-width="2" fill="none" opacity=".55"/><path d="M62,60 Q100,70 138,60 M54,98 Q100,110 146,98" stroke="#111" stroke-width="2" fill="none" opacity=".45"/>`;
    const ec = d.eyeW || '#fff';
    s += `<path d="M66,74 Q80,66 94,80 Q80,94 66,86Z" fill="${ec}" stroke="${dark}" stroke-width="3"/><path d="M134,74 Q120,66 106,80 Q120,94 134,86Z" fill="${ec}" stroke="${dark}" stroke-width="3"/>`;
    if (d.star) s += `<circle cx="100" cy="46" r="13" fill="#f5f5f5"/><text x="100" y="52" font-size="17" font-weight="bold" fill="${mc}" text-anchor="middle" font-family="sans-serif">A</text>` + `<path d="M50,70 L38,60 L44,76Z M150,70 L162,60 L156,76Z" fill="#f5f5f5"/>`;
    if (d.necklace) s += `<path d="M66,132 Q100,150 134,132" stroke="${d.necklace}" stroke-width="5" fill="none" stroke-dasharray="3 5" stroke-linecap="round"/>`;
    s += `<path d="M64,62 Q100,48 136,62" stroke="#fff" stroke-width="3" fill="none" opacity=".25"/>`;
  } else { // face
    if (d.hairStyle === 'long') s += `<path d="M44,90 C34,20 166,20 156,90 L166,150 Q150,128 140,118 L60,118 Q50,128 34,150Z" fill="${hair}"/>`;
    if (d.hairStyle === 'curls') s += `<g fill="${hair}"><circle cx="50" cy="70" r="24"/><circle cx="150" cy="70" r="24"/><circle cx="42" cy="104" r="20"/><circle cx="158" cy="104" r="20"/><circle cx="64" cy="40" r="22"/><circle cx="136" cy="40" r="22"/><circle cx="100" cy="32" r="24"/></g>`;
    if (d.hairStyle === 'bob') s += `<path d="M44,92 C36,20 164,20 156,92 L154,124 H46Z" fill="${hair}"/>`;
    if (d.ears2) s += `<path d="M44,56 L54,14 L84,40Z M156,56 L146,14 L116,40Z" fill="${d.fur}"/><path d="M52,50 L58,26 L74,42Z M148,50 L142,26 L126,42Z" fill="#f4b6c2"/>`;
    if (d.leaves) s += `<path d="M100,40 C70,20 60,40 78,46 M100,40 C130,20 140,40 122,46 M100,40 C100,14 114,6 108,30" stroke="#4caf50" stroke-width="7" fill="none" stroke-linecap="round"/>`;
    s += `<circle cx="100" cy="84" r="52" fill="${skin}"/>`;
    if (d.eyemask) s += `<path d="M52,76 Q76,62 98,82 Q76,100 54,92Z M148,76 Q124,62 102,82 Q124,100 146,92Z" fill="#3a2f2a"/><ellipse cx="100" cy="106" rx="22" ry="18" fill="#f3ebe2"/><ellipse cx="100" cy="98" rx="7" ry="5" fill="#222"/>`;
    // 앞머리
    if (d.hairStyle === 'long') s += `<path d="M48,82 C52,32 148,32 152,82 C130,60 100,56 70,64 C60,68 52,76 48,82Z" fill="${hair}"/>`;
    if (d.hairStyle === 'curls') s += `<path d="M50,78 C54,40 146,40 150,78 C130,62 74,62 50,78Z" fill="${hair}"/>`;
    if (d.hairStyle === 'bob') s += `<path d="M48,84 C50,34 150,34 152,84 C136,64 66,64 48,84Z" fill="${hair}"/>`;
    if (d.hairStyle === 'short') s += `<path d="M50,80 C52,34 148,34 150,80 C132,58 68,58 50,80Z" fill="${hair}"/>`;
    if (d.hairStyle === 'swoop') s += `<path d="M48,84 C46,30 150,26 152,84 C140,58 98,50 72,60 C60,66 52,76 48,84Z" fill="${hair}"/>`;
    if (d.greyStreak) s += `<path d="M52,70 C56,50 80,46 90,50 C74,54 62,62 56,78Z" fill="#cfd3d8"/><path d="M148,70 C144,50 120,46 110,50 C126,54 138,62 144,78Z" fill="#cfd3d8"/>`;
    if (d.wingHelm) s += `<path d="M46,64 C46,30 154,30 154,64 C130,52 70,52 46,64Z" fill="#cfd5dd"/><path d="M48,58 C20,34 14,64 38,64Z M152,58 C180,34 186,64 162,64Z" fill="#eef1f5"/>`;
    if (d.crown) s += `<path d="M58,50 L66,22 L84,42 L100,16 L116,42 L134,22 L142,50Z" fill="${d.crown}" stroke="#ffd54f" stroke-width="2.5" stroke-linejoin="round"/>`;
    if (d.gem) s += gem(100, 50, 7, d.gem);
    if (d.antennaF) s += `<path d="M76,36 Q70,14 60,10 M124,36 Q130,14 140,10" stroke="#222" stroke-width="3" fill="none"/><circle cx="60" cy="10" r="4" fill="#f6c343"/><circle cx="140" cy="10" r="4" fill="#f6c343"/>`;
    // 눈·입
    const eyeC = d.eyeC || dark;
    s += `<ellipse cx="80" cy="88" rx="8" ry="10" fill="${eyeC}"/><ellipse cx="120" cy="88" rx="8" ry="10" fill="${eyeC}"/><circle cx="77" cy="84" r="3.2" fill="#fff"/><circle cx="117" cy="84" r="3.2" fill="#fff"/>`;
    if (d.goggles) s += `<rect x="62" y="74" width="34" height="26" rx="12" fill="#c62828" opacity=".85" stroke="#333" stroke-width="3"/><rect x="104" y="74" width="34" height="26" rx="12" fill="#c62828" opacity=".85" stroke="#333" stroke-width="3"/><path d="M96,86 H104" stroke="#333" stroke-width="4"/><circle cx="73" cy="82" r="3" fill="#fff" opacity=".7"/><circle cx="115" cy="82" r="3" fill="#fff" opacity=".7"/>`;
    if (d.patch) s += `<path d="M64,70 L136,98" stroke="#222" stroke-width="3"/><ellipse cx="120" cy="88" rx="14" ry="13" fill="#15151a"/>`;
    if (d.marks) s += `<path d="M62,104 L74,98 M64,112 L78,106 M138,104 L126,98 M136,112 L122,106 M80,60 H120 M84,66 H116" stroke="${d.marks}" stroke-width="3" stroke-linecap="round"/>`;
    s += `<ellipse cx="62" cy="104" rx="9" ry="6" fill="#ff8a80" opacity=".4"/><ellipse cx="138" cy="104" rx="9" ry="6" fill="#ff8a80" opacity=".4"/>`;
    s += d.grumpy ? `<path d="M88,116 H112" stroke="${dark}" stroke-width="3.5" stroke-linecap="round"/>` : `<path d="M86,112 Q100,126 114,112 Q100,118 86,112Z" fill="#b5463f" stroke="#b5463f" stroke-width="2" stroke-linejoin="round"/>`;
    if (d.beard) s += `<path d="M78,112 Q100,142 122,112 Q112,128 100,130 Q88,128 78,112Z" fill="${d.beard}" opacity=".95"/>`;
    if (d.goatee) s += `<path d="M90,118 Q100,138 110,118 Q100,124 90,118Z" fill="${d.goatee}"/>`;
    if (d.bark) s += `<path d="M56,74 L70,70 M130,70 L144,74 M62,100 L72,96 M128,96 L138,100" stroke="#5b3a1e" stroke-width="3"/>`;
    if (d.brow) s += `<path d="M64,74 L92,82 M136,74 L108,82" stroke="${dark}" stroke-width="5" stroke-linecap="round"/>`;
  }
  const defs = `<defs><radialGradient id="${id}g"><stop offset="0" stop-color="#fff7c0" stop-opacity=".95"/><stop offset="1" stop-color="#ffd54f" stop-opacity="0"/></radialGradient></defs>`;
  return `<svg viewBox="0 0 200 222" xmlns="http://www.w3.org/2000/svg" class="ping" role="img" aria-label="${o.name}">${defs}${s}</svg>`;
}
window.heroSvg = heroSvg;

// ===== 아이언맨 마스크 (단계 0~4: 시제품 → 은색 → 클래식 → 강화 → 황금 오라) =====
function ironMask(tier = 0) {
  // 처음부터 빨강·금색 클래식. 글자를 모을수록 불빛 강화 → 황금 오라로 올라가요 (회색 시제품은 쓰지 않아요)
  const id = 'im' + (++HU), t = [2, 2, 3, 3, 4][Math.min(4, tier)];
  const P = [
    { top: '#80848c', mid: '#989ea6', plate: '#b9bec6', trim: '#565a63', eye: '#bfe8ff' },
    { top: '#aeb4bd', mid: '#c62828', plate: '#d9dde2', trim: '#8c9097', eye: '#d8f6ff' },
    { top: '#c62828', mid: '#a31515', plate: '#f6c343', trim: '#7e1111', eye: '#e8fbff' },
    { top: '#d32f2f', mid: '#b71c1c', plate: '#ffd54f', trim: '#ff8a00', eye: '#ffffff' },
    { top: '#e53935', mid: '#c62828', plate: '#ffe082', trim: '#ffb300', eye: '#ffffff' },
  ][t];
  const outer = 'M100,16 C58,16 34,48 34,96 C34,128 48,156 64,176 L78,196 Q100,204 122,196 L136,176 C152,156 166,128 166,96 C166,48 142,16 100,16Z';
  const plate = 'M58,64 C60,44 140,44 142,64 L148,112 C148,146 128,180 112,192 Q100,196 88,192 C72,180 52,146 52,112Z';
  let s = `<defs>
    <linearGradient id="${id}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.top}"/><stop offset="1" stop-color="${P.mid}"/></linearGradient>
    <linearGradient id="${id}b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".45" stop-color="${P.plate}"/><stop offset="1" stop-color="${P.plate}" stop-opacity=".78"/></linearGradient>
    <radialGradient id="${id}g"><stop offset="0" stop-color="#fff7c0" stop-opacity=".95"/><stop offset="1" stop-color="#ffd54f" stop-opacity="0"/></radialGradient>
    <filter id="${id}f" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="3.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>`;
  if (t >= 3) s += `<circle cx="100" cy="112" r="${t >= 4 ? 104 : 94}" fill="url(#${id}g)" opacity="${t >= 4 ? .85 : .5}"/>`;
  // 목 / 어깨
  s += `<path d="M44,226 L64,190 H136 L156,226Z" fill="${P.trim}"/><path d="M64,190 H136" stroke="${P.plate}" stroke-width="3" opacity=".6"/>`;
  if (t >= 1) s += `<circle cx="100" cy="216" r="10" fill="#bff3ff" filter="url(#${id}f)"/><circle cx="100" cy="216" r="5" fill="#fff"/>`;
  // 헬멧 바깥
  s += `<path d="${outer}" fill="url(#${id}a)" stroke="${P.trim}" stroke-width="3"/>`;
  if (t >= 3) s += `<path d="${outer}" fill="none" stroke="${P.trim}" stroke-width="3" opacity=".9" filter="url(#${id}f)"/>`;
  s += `<circle cx="36" cy="112" r="9" fill="${P.trim}"/><circle cx="164" cy="112" r="9" fill="${P.trim}"/>`;
  // 열었을 때 보이는 안쪽 (토니 얼굴)
  s += `<g class="inner"><path d="${plate}" fill="#1a1020"/><ellipse cx="100" cy="124" rx="40" ry="54" fill="#f2c9a0"/><ellipse cx="82" cy="112" rx="5" ry="6.5" fill="#2a1a10"/><ellipse cx="118" cy="112" rx="5" ry="6.5" fill="#2a1a10"/><path d="M78,98 L92,102 M122,98 L108,102" stroke="#3a2418" stroke-width="3.5" stroke-linecap="round"/><path d="M82,146 Q100,158 118,146" stroke="#3a2418" stroke-width="3" fill="none"/><path d="M88,150 Q100,170 112,150 Q100,156 88,150Z" fill="#3a2418"/></g>`;
  // 페이스 플레이트
  s += `<g class="fp"><path d="${plate}" fill="url(#${id}b)" stroke="${P.trim}" stroke-width="3"/>`;
  s += `<path d="M100,22 V56" stroke="${P.trim}" stroke-width="4" stroke-linecap="round"/><path d="M64,68 Q100,50 136,68" stroke="#fff" stroke-width="3" fill="none" opacity=".4"/>`;
  s += `<path d="M64,92 L94,100 L92,113 L68,107Z" fill="${P.eye}" class="eye" filter="url(#${id}f)"/><path d="M136,92 L106,100 L108,113 L132,107Z" fill="${P.eye}" class="eye" filter="url(#${id}f)"/>`;
  s += `<path d="M72,128 L90,152 M128,128 L110,152" stroke="${P.trim}" stroke-width="2.6" opacity=".6" fill="none"/>`;
  s += `<path d="M86,160 H114 M90,168 H110 M82,184 H118" stroke="${P.trim}" stroke-width="3" stroke-linecap="round" opacity=".7"/>`;
  s += `<ellipse cx="78" cy="62" rx="22" ry="9" fill="#fff" opacity=".22" transform="rotate(-18 78 62)"/></g>`;
  if (t === 0) s += [[48, 70], [152, 70], [44, 150], [156, 150]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="3.2" fill="#d9dde2" stroke="#4a4e57"/>`).join('');
  return `<svg viewBox="0 0 200 230" xmlns="http://www.w3.org/2000/svg" class="ping ironmask" role="img" aria-label="아이언맨 마스크">${s}</svg>`;
}
window.ironMask = ironMask;

// ===== 영웅 목록 =====
const HERO_DEFS = (() => { const R = '#c62828', B = '#1e4fa3', G = '#f6c343'; return [
  // 대표 3명 (id 는 앱 안에서 쓰는 이름표라 diana / hachu / aurora 를 그대로 써요)
  { id: 'diana', name: '아이언맨', rep: true, say: '내가 바로 아이언맨! 같이 멋지게 써보자!', d: { kind: 'helmet', suit: R, suit2: G, trim: G, mask: R, plate: G, eye: '#e8fbff', emblem: 'arc', acc: 'repulsor', glove: G } },
  { id: 'hachu', name: '캡틴 아메리카', rep: true, say: '나는 캡틴 아메리카! 방패를 들고 응원할게!', d: { kind: 'cowl', suit: B, suit2: '#16397a', trim: R, mask: B, mouth: true, skin: '#f2c9a0', star: true, emblem: 'star', emblemBg: '#f5f5f5', emblemFg: B, stripes: '#f5f5f5', glove: R, acc: 'shield' } },
  { id: 'aurora', name: '토르', rep: true, say: '천둥의 신 토르다! 번쩍번쩍 힘내자!', d: { kind: 'face', suit: '#59687e', suit2: '#303a4a', trim: '#cfd5dd', cape: R, skin: '#f3cfa8', hair: '#f2c94c', hairStyle: 'long', beard: '#e0b83a', emblem: 'bolt', acc: 'hammer', glove: '#aab2bd' } },
  { id: 'hulk', name: '헐크', say: '헐크 힘이다! 하지만 글씨는 살살 쓸게!', d: { kind: 'face', suit: '#5fbf4a', suit2: '#7b4aa5', skin: '#5fbf4a', bare: true, hair: '#2d2a2a', hairStyle: 'short', brow: true, eyeC: '#2d2a2a', glove: '#5fbf4a', boot: '#5fbf4a' } },
  { id: 'widow', name: '블랙 위도우', say: '나는 블랙 위도우. 조용히, 정확하게!', d: { kind: 'face', suit: '#2b2b33', suit2: '#1c1c22', trim: '#e0b040', skin: '#f2c9a0', hair: '#c0392b', hairStyle: 'curls', emblem: 'gem', glove: '#2b2b33' } },
  { id: 'hawk', name: '호크아이', say: '호크아이야! 화살처럼 정확하게 쓰자!', d: { kind: 'cowl', suit: '#5b3a8c', suit2: '#2b2b33', trim: '#b79ae0', mask: '#5b3a8c', mouth: true, skin: '#f2c9a0', ears: true, acc: 'bow', glove: '#2b2b33' } },
  { id: 'spidey', name: '스파이더맨', say: '스파이더맨이야! 거미줄처럼 쭉쭉 써보자!', d: { kind: 'cowl', suit: R, suit2: B, trim: R, mask: R, web: true, emblem: 'spider', glove: R, boot: B } },
  { id: 'panther', name: '블랙 팬서', say: '와칸다 포에버! 나는 블랙 팬서야!', d: { kind: 'cowl', suit: '#26262b', suit2: '#17171b', trim: '#cfd3d8', mask: '#26262b', ears: true, necklace: '#cfd3d8', emblem: 'panther', glove: '#26262b', eyeW: '#f5f5f5' } },
  { id: 'strange', name: '닥터 스트레인지', say: '닥터 스트레인지야. 마법처럼 반짝 써보자!', d: { kind: 'face', suit: '#2f5fa8', suit2: '#1f3f78', trim: '#ffd54f', cape: R, skin: '#f2c9a0', hair: '#2b2118', hairStyle: 'swoop', greyStreak: true, goatee: '#2b2118', emblem: 'eye', glove: '#2f5fa8' } },
  { id: 'marvel', name: '캡틴 마블', say: '캡틴 마블이야! 별처럼 빛나게 써보자!', d: { kind: 'face', suit: B, suit2: R, trim: G, skin: '#f2c9a0', hair: '#e8c25a', hairStyle: 'short', emblem: 'star', emblemBg: G, emblemFg: R, glove: R, boot: R } },
  { id: 'ant', name: '앤트맨', say: '앤트맨이야! 작아져도 글씨는 크게!', d: { kind: 'helmet', suit: '#b71c1c', suit2: '#24242b', trim: '#cfd3d8', mask: '#b71c1c', plate: '#cfd3d8', eye: '#ffffff', antenna: true, glove: '#24242b' } },
  { id: 'wasp', name: '와스프', say: '와스프야! 윙윙 날아서 응원할게!', d: { kind: 'face', suit: G, suit2: '#22222a', trim: '#22222a', skin: '#f2c9a0', hair: '#22222a', hairStyle: 'bob', antennaF: true, minwings: true, glove: '#22222a', stripes: '#22222a' } },
  { id: 'vision', name: '비전', say: '나는 비전. 반짝이는 보석의 힘!', d: { kind: 'face', suit: '#3aa05b', suit2: '#2a7d44', trim: G, cape: '#3aa05b', skin: '#c0392b', hairStyle: 'none', gem: '#ffd54f', emblem: 'gem', glove: '#c0392b', eyeC: '#ffd54f' } },
  { id: 'wanda', name: '스칼렛 위치', say: '스칼렛 위치야! 빨간 마법을 보여줄게!', d: { kind: 'face', suit: '#a31515', suit2: '#6e0d0d', trim: '#ffd54f', skin: '#f2c9a0', hair: '#7a2a1a', hairStyle: 'long', crown: '#b71c1c', glove: '#a31515' } },
  { id: 'falcon', name: '팔콘', say: '팔콘이야! 하늘 높이 날아볼까!', d: { kind: 'face', suit: '#8b1a1a', suit2: '#555b66', trim: '#cfd3d8', skin: '#a9704a', hairStyle: 'none', goggles: true, acc: 'wings', glove: '#555b66' } },
  { id: 'rhodey', name: '워 머신', say: '워 머신이야! 든든하게 지켜줄게!', d: { kind: 'helmet', suit: '#6b7280', suit2: '#3f4552', trim: '#cfd3d8', mask: '#6b7280', plate: '#9aa0a6', eye: '#7fe7ff', emblem: 'arc', glove: '#3f4552' } },
  { id: 'bucky', name: '윈터 솔저', say: '윈터 솔저야. 은빛 팔로 힘차게!', d: { kind: 'face', suit: '#2b2b33', suit2: '#1d1d24', trim: '#c62828', skin: '#f2c9a0', hair: '#3a2a20', hairStyle: 'bob', metalArm: true, glove: '#2b2b33', grumpy: true } },
  { id: 'fury', name: '닉 퓨리', say: '닉 퓨리다. 어벤져스를 불러모았지!', d: { kind: 'face', suit: '#1f1f26', suit2: '#15151a', trim: '#555b66', skin: '#8a5a3c', hairStyle: 'none', patch: true, goatee: '#15151a', cape: '#1f1f26', glove: '#15151a', grumpy: true } },
  { id: 'starlord', name: '스타로드', say: '스타로드야! 음악이랑 같이 쓰자!', d: { kind: 'helmet', suit: '#6b3b2a', suit2: '#3a2118', trim: '#c62828', mask: '#c62828', plate: '#2b2b33', eye: '#fff7c0', glove: '#3a2118' } },
  { id: 'groot', name: '그루트', say: '나는 그루트!', d: { kind: 'face', suit: '#8b5e3c', suit2: '#6b4528', trim: '#4caf50', skin: '#a07040', hairStyle: 'none', leaves: true, bark: true, glove: '#a07040', eyeC: '#2a1a0a' } },
  { id: 'rocket', name: '로켓', say: '로켓이야! 폭탄 말고 연필로 쓸게!', d: { kind: 'face', suit: '#e0773a', suit2: '#7a4a2a', trim: '#cfd3d8', skin: '#8d6e63', hairStyle: 'none', ears2: true, fur: '#8d6e63', eyemask: true, glove: '#8d6e63', eyeC: '#2a1a0a' } },
  { id: 'gamora', name: '가모라', say: '가모라야! 칼처럼 날쌔게 써보자!', d: { kind: 'face', suit: '#2b2b33', suit2: '#7a1f2a', trim: '#c62828', skin: '#6dbf7a', hair: '#3a1f2e', hairStyle: 'long', glove: '#2b2b33' } },
  { id: 'drax', name: '드랙스', say: '드랙스다! 글씨도 힘으로 쓴다!', d: { kind: 'face', suit: '#8a9bb0', suit2: '#5b4a3a', trim: '#c62828', skin: '#8a9bb0', bare: true, hairStyle: 'none', marks: '#c62828', glove: '#8a9bb0', grumpy: true } },
  // 사진(화보집)에만 있는 친구들
  { id: 'tony', name: '토니 스타크', say: '나는 토니 스타크! 천재 발명가이자 아이언맨이야!', d: {} },
  { id: 'helmet', name: '아이언맨 헬멧', say: '아이언맨 헬멧이야! 쓰면 힘이 솟아!', d: {} },
  { id: 'shuri', name: '슈리', say: '슈리야! 멋진 기술을 만드는 과학자야!', d: {} },
  { id: 'okoye', name: '오코예', say: '오코예야! 와칸다를 지키는 용맹한 전사!', d: {} },
]; })();
CHAR_LIST.length = 0;
Object.keys(CHAR_BY_ID).forEach(k => delete CHAR_BY_ID[k]);
HERO_DEFS.forEach(h => {
  const base = h.id === 'diana' ? DIANA : h.id === 'hachu' ? HACHU : h.id === 'aurora' ? AURORA : {};
  const o = Object.assign(base, { c1: '#ffd1d1', c2: '#c62828', mark: 'star', acc: 'ribbon' }, h, { hero: true, fresh: false });
  delete o.aurora; if (h.id === 'aurora') o.aurora = true;
  CHAR_LIST.push(o); CHAR_BY_ID[o.id] = o;
});
// 화보집 사진이 있는 친구는 사진을 써요 (없는 친구는 직접 그린 그림)
['tony', 'helmet', 'hachu', 'aurora', 'hulk', 'widow', 'hawk', 'spidey', 'rhodey', 'falcon', 'ant', 'wasp', 'strange', 'marvel', 'panther', 'shuri', 'okoye', 'starlord', 'rocket', 'groot', 'drax']
  .forEach(id => { CHAR_BY_ID[id].img = 'assets/hero/' + id + '.jpg'; });
// ===== 사진 모음: 아이언맨 슈트 · 스파이더맨 · 토르 · 헐크 · 스트레인지 =====
// 대표 사진을 더 선명한 것으로 바꾸고, 예전 사진은 "모음" 카드로 남겨요
CHAR_BY_ID.spidey.img = 'assets/hero/sp_wall.jpg';
CHAR_BY_ID.aurora.img = 'assets/hero/th_dw.jpg';
CHAR_BY_ID.hulk.img = 'assets/hero/hulk_art.jpg';
const VARIANTS = [
  // [id, 이름, 사진 파일, 대사]
  ['ironmk3', '아이언맨 마크 3', 'im_mk3', '마크 3 슈트야! 반짝이는 빨강과 금색!'],
  ['ironmk6', '아이언맨 마크 6', 'im_mk6', '마크 6 슈트! 리펄서 발사!'],
  ['iron2', '아이언맨 2', 'im_2', '워 머신과 함께 출동!'],
  ['ironmk43', '아이언맨 마크 43', 'im_mk43', '마크 43! 날개처럼 펼쳐지는 슈트야!'],
  ['iron3', '아이언맨 3 (빛나는 손)', 'im_3', '손바닥에서 리펄서가 번쩍!'],
  ['iron1', '아이언맨 (풀 차지)', 'im_1', '아크 리액터 풀 차지! 출발!'],
  ['spbnd', '스파이더맨 (브랜드 뉴 데이)', 'sp_bnd', '도시를 가로질러 점프!'],
  ['spasm2', '스파이더맨 (어메이징)', 'sp_asm2', '거꾸로 매달려도 문제없어!'],
  ['sp4', '스파이더맨 (톰 홀랜드)', 'sp_4', '번개가 쳐도 두렵지 않아!'],
  ['spfig', '스파이더맨 피규어', 'sp_fig', '거미줄을 쭉쭉!'],
  ['spjump', '스파이더맨 점프', 'sp_jump', '폴짝! 높이 뛰어올라!'],
  ['spiron', '스파이더맨 (아이언 스파이더)', 'spidey', '아이언 스파이더 슈트야!'],
  ['thlt', '토르 (러브 앤 썬더)', 'th_lt', '러브 앤 썬더! 번개 같이 써보자!'],
  ['thiw', '토르 (스톰브레이커)', 'th_iw', '스톰브레이커 도끼를 높이!'],
  ['thrag', '토르 (라그나로크)', 'th_rag', '라그나로크의 용감한 토르!'],
  ['theg', '토르 (엔드게임)', 'th_eg', '엔드게임의 토르야!'],
  ['thjp', '토르 (번개 포스터)', 'th_jp', '번쩍번쩍 번개의 힘!'],
  ['thsword', '토르 (번개 검)', 'aurora', '번개 검을 휘두르자!'],
  ['hulkmv', '헐크 (영화 장면)', 'hulk', '헐크 힘이다!'],
  ['stgart', '닥터 스트레인지 (일러스트)', 'strange_art', '마법진을 펼쳐볼까?'],
];
VARIANTS.forEach(([id, name, file, say]) => {
  const o = { id, name, say, hero: true, fresh: true, d: {}, img: 'assets/hero/' + file + '.jpg', c1: '#ffd1d1', c2: '#c62828', mark: 'star', acc: 'ribbon' };
  CHAR_LIST.push(o); CHAR_BY_ID[id] = o;
});
// 아이언맨은 직접 그린 "마스크"(헬멧)로 보여줘요. 글자를 모을수록 슈트가 업그레이드돼요 (사진은 토니 스타크·헬멧 카드에 있어요)
CHAR_BY_ID.diana.maskArt = true; delete CHAR_BY_ID.diana.img;
// 주인공 5총사: 아이언맨(안내자) · 스파이더맨 · 토르 · 캡틴 아메리카 · 헐크
['spidey', 'hulk'].forEach(id => { CHAR_BY_ID[id].rep = true; REPS.push(CHAR_BY_ID[id]); });

// ===== 코스 구성 =====
// 한글(31) / 영어(26) / 숫자 1~20
TRACKS.ko.chars = ['diana', 'hachu', 'aurora', 'hulk', 'widow', 'diana', 'hawk', 'spidey', 'hachu', 'panther', 'strange', 'aurora', 'marvel', 'ant', 'diana', 'wasp', 'hachu', 'vision', 'wanda', 'falcon', 'aurora', 'rhodey', 'bucky', 'diana', 'hachu', 'fury', 'starlord', 'aurora', 'groot', 'rocket', 'diana'];
TRACKS.en.chars = ['diana', 'hulk', 'hachu', 'widow', 'aurora', 'hawk', 'spidey', 'diana', 'panther', 'strange', 'hachu', 'marvel', 'ant', 'aurora', 'wasp', 'vision', 'diana', 'wanda', 'falcon', 'hachu', 'rhodey', 'bucky', 'aurora', 'fury', 'gamora', 'drax'];
TRACKS.en.levels = [
  ['A', '에이', 'Avengers', '🦸', 'Avengers'], ['B', '비', 'Black Panther', '🐆', 'Black Panther'], ['C', '씨', 'Captain America', '🛡️', 'Captain America'], ['D', '디', 'Doctor Strange', '🔮', 'Doctor Strange'],
  ['E', '이', 'Energy', '⚡', 'Energy'], ['F', '에프', 'Falcon', '🦅', 'Falcon'], ['G', '지', 'Gauntlet', '🧤', 'Gauntlet'], ['H', '에이치', 'Hulk', '💚', 'Hulk'],
  ['I', '아이', 'Iron Man', '🤖', 'Iron Man'], ['J', '제이', 'Jet', '✈️', 'Jet'], ['K', '케이', 'King', '👑', 'King'], ['L', '엘', 'Lightning', '⚡', 'Lightning'],
  ['M', '엠', 'Mjolnir', '🔨', 'Mjolnir'], ['N', '엔', 'Nova', '🌟', 'Nova'], ['O', '오', 'Orbit', '🪐', 'Orbit'], ['P', '피', 'Power', '💪', 'Power'],
  ['Q', '큐', 'Quinjet', '🚀', 'Quinjet'], ['R', '알', 'Rocket', '🦝', 'Rocket'], ['S', '에스', 'Spider-Man', '🕷️', 'Spider-Man'], ['T', '티', 'Thor', '⚡', 'Thor'],
  ['U', '유', 'Universe', '🌌', 'Universe'], ['V', '브이', 'Vision', '💎', 'Vision'], ['W', '더블유', 'Wakanda', '🌍', 'Wakanda'], ['X', '엑스', 'X-ray', '🩻', 'X-ray'],
  ['Y', '와이', 'Yellow', '💛', 'Yellow'], ['Z', '지', 'Zoom', '💨', 'Zoom'],
];
// 숫자 1~20 (두 자리 숫자는 한 자리 숫자 두 개를 나란히)
const NUM20 = [
  ['1', '일', '슈트가 한 벌', '🤖', 'One'], ['2', '이', '방패가 두 개', '🛡️', 'Two'], ['3', '삼', '망치가 세 개', '🔨', 'Three'], ['4', '사', '별이 네 개', '⭐', 'Four'], ['5', '오', '거미줄이 다섯 가닥', '🕸️', 'Five'],
  ['6', '육', '화살이 여섯 개', '🏹', 'Six'], ['7', '칠', '보석이 일곱 개', '💎', 'Seven'], ['8', '팔', '로켓이 여덟 대', '🚀', 'Eight'], ['9', '구', '번개가 아홉 개', '⚡', 'Nine'], ['10', '십', '별이 열 개', '🌟', 'Ten'],
  ['11', '십일', '영웅이 열한 명', '🦸', 'Eleven'], ['12', '십이', '망치가 열두 개', '🔨', 'Twelve'], ['13', '십삼', '방패가 열세 개', '🛡️', 'Thirteen'], ['14', '십사', '로봇이 열네 대', '🤖', 'Fourteen'], ['15', '십오', '번개가 열다섯 개', '⚡', 'Fifteen'],
  ['16', '십육', '화살이 열여섯 개', '🏹', 'Sixteen'], ['17', '십칠', '왕관이 열일곱 개', '👑', 'Seventeen'], ['18', '십팔', '로켓이 열여덟 대', '🚀', 'Eighteen'], ['19', '십구', '보석이 열아홉 개', '💎', 'Nineteen'], ['20', '이십', '영웅이 스무 명', '🦸‍♀️', 'Twenty'],
];
Object.assign(NUM_KO, { '10': '열', '11': '열하나', '12': '열둘', '13': '열셋', '14': '열넷', '15': '열다섯', '16': '열여섯', '17': '열일곱', '18': '열여덟', '19': '열아홉', '20': '스물' });
for (let n = 10; n <= 20; n++) { const a = String(n)[0], b = String(n)[1]; S[String(n)] = [...tf(S[a], .46, .86, 2, 7), ...tf(S[b], .46, .86, 52, 7)]; }
TRACKS.num = Object.assign({}, TRACKS.num, { levels: NUM20, base: NUM20.length, chars: ['diana', 'hachu', 'aurora', 'hulk', 'starlord', 'diana', 'groot', 'rocket', 'hachu', 'aurora', 'widow', 'hawk', 'diana', 'spidey', 'panther', 'hachu', 'strange', 'aurora', 'marvel', 'diana'] });

// 레벨 친구 배치: 5총사(아이언맨이 제일 많이)가 2/3, 나머지 영웅은 세 코스에 걸쳐 빠짐없이 나와요
// 5총사 칸(I=아이언맨, S=스파이더맨, C=캡틴, T=토르, H=헐크)은 슈트·포스터 모음 카드를 돌아가며 보여줘요
const GROUPS = {
  I: ['diana', 'ironmk3', 'ironmk6', 'iron2', 'ironmk43', 'iron3', 'iron1'],
  S: ['spidey', 'spbnd', 'spasm2', 'sp4', 'spfig', 'spjump', 'spiron'],
  T: ['aurora', 'thlt', 'thiw', 'thrag', 'theg', 'thjp', 'thsword'],
  H: ['hulk', 'hulkmv'], C: ['hachu'],
};
const HEAVY = ['I', 'S', 'I', 'C', 'T', 'H', 'I'];
const OTHERS = ['tony', 'widow', 'hawk', 'helmet', 'strange', 'stgart', 'marvel', 'ant', 'rhodey', 'panther', 'wasp', 'falcon', 'shuri', 'okoye', 'starlord', 'groot', 'rocket', 'vision', 'wanda', 'bucky', 'fury', 'gamora', 'drax'];
const MC = { I: 0, S: 0, T: 0, H: 0, C: 0 };   // 코스가 바뀌어도 이어서 돌아가요
const mixChars = (n, off) => {
  const out = []; let h = 0, o = off;
  for (let i = 0; i < n; i++) {
    if (i % 3 === 2) out.push(OTHERS[o++ % OTHERS.length]);
    else { const k = HEAVY[h++ % HEAVY.length], g = GROUPS[k]; out.push(g[MC[k]++ % g.length]); }
  }
  return out;
};
TRACKS.ko.chars = mixChars(31, 0); TRACKS.en.chars = mixChars(26, 10); TRACKS.num.chars = mixChars(20, 18);
TRACKS.n100.chars = mixChars(100, 5); TRACKS.gugu.chars = mixChars(9, 7);
// ===== 단어 공부: 자음별 아주 쉬운 단어 (그림 이모지와 함께) =====
const WORDS = {
  'ㄱ': [['가방', '🎒'], ['고기', '🥩'], ['구름', '☁️'], ['고래', '🐳'], ['거미', '🕷️']],
  'ㄴ': [['나비', '🦋'], ['나무', '🌳'], ['노래', '🎵'], ['눈', '❄️'], ['낙타', '🐫']],
  'ㄷ': [['다리', '🌉'], ['달', '🌙'], ['닭', '🐔'], ['당근', '🥕'], ['도넛', '🍩']],
  'ㄹ': [['라면', '🍜'], ['로봇', '🤖'], ['라디오', '📻'], ['리본', '🎀'], ['레몬', '🍋']],
  'ㅁ': [['모자', '🎩'], ['물', '💧'], ['말', '🐴'], ['망치', '🔨'], ['무지개', '🌈']],
  'ㅂ': [['바나나', '🍌'], ['별', '⭐'], ['배', '🍐'], ['방패', '🛡️'], ['번개', '⚡']],
  'ㅅ': [['사과', '🍎'], ['소', '🐮'], ['수박', '🍉'], ['사자', '🦁'], ['새', '🐦']],
  'ㅇ': [['우유', '🥛'], ['오리', '🦆'], ['아기', '👶'], ['안경', '👓'], ['우주', '🌌']],
  'ㅈ': [['자동차', '🚗'], ['지구', '🌍'], ['주스', '🧃'], ['자전거', '🚲'], ['집', '🏠']],
  'ㅊ': [['치마', '👗'], ['책', '📖'], ['치즈', '🧀'], ['초', '🕯️'], ['치타', '🐆']],
  'ㅋ': [['코', '👃'], ['쿠키', '🍪'], ['키위', '🥝'], ['케이크', '🍰'], ['코끼리', '🐘']],
  'ㅌ': [['토끼', '🐰'], ['택시', '🚕'], ['토르', '🌩️'], ['토마토', '🍅'], ['트럭', '🚚']],
  'ㅍ': [['포도', '🍇'], ['피자', '🍕'], ['풍선', '🎈'], ['피아노', '🎹'], ['펭귄', '🐧']],
  'ㅎ': [['하늘', '🌤️'], ['호랑이', '🐯'], ['해', '☀️'], ['하마', '🦛'], ['헐크', '💚']],
};
// 코스 구성: 더하기·빼기는 티니핑 전용 → 빼고, 단어 공부를 넣어요
delete TRACKS.calc;
const WORD_LEVELS = Object.keys(WORDS).map(c => { const l = TRACKS.ko.levels.find(x => x[0] === c); return [c, l ? l[1] : c, WORDS[c].map(w => w[0]).join(' · '), WORDS[c][0][1], 'Words']; }).concat([['★', '섞어서', '도전!', '🏆', 'Challenge']]);
TRACKS.word = { id: 'word', label: '단어', levels: WORD_LEVELS, chars: mixChars(WORD_LEVELS.length, 3), base: WORD_LEVELS.length, lang: 'ko-KR', doneKey: 'doneWord', gradKey: 'gradWord', special: 'word', boss: true };

// 시즌 친구 / 영화 친구는 없어요
const EXTRA = [], EXTRA_SEASONS = [];

// ===== 문구·소리·화면 설정 =====
LEV_SAY.length = 0; LEV_SAY.push('헐크가 힘내래요! 💪', '헐크도 응원해요!', '다시 해보자! 우리 같이!');
window.TT_DECOS = ['⚡', '🔧', '✨', '💥', '⭐'];   // 아이언맨이 글자를 모을수록 슈트가 업그레이드돼요
// 칭찬·힌트·응원 문구도 자비스 / 슈트 느낌으로
PRAISE.length = 0; PRAISE.push('미션 완료!', '리펄서 명중!', '슈트 가동 성공!', '아크 리액터 충전 완료!', '최고예요, 영웅!', '시스템 정상! 대단해요!');
HINT.length = 0; HINT.push('반짝이는 점에서 출발!', '화살표 방향으로 발사!', '스캔 완료! 여기서 시작해요!', '천천히 쓱~');
CHEER.length = 0; CHEER.push('괜찮아요, 슈트 재가동!', '조금만 더! 할 수 있어요!', '자비스가 도와줄게요!');
// 영웅 설명 (도감 카드에 나와요)
const HERO_DESC = {
  diana: { intro: '천재 발명가 토니 스타크가 입는 빨강·금색 슈트 영웅이에요.', skill: '손바닥 리펄서 빔, 하늘 날기', fun: '가슴의 둥근 아크 리액터가 힘의 비밀이에요!' },
  hachu: { intro: '방패를 든 용감한 영웅, 스티브 로저스예요.', skill: '던지는 방패, 튼튼한 몸', fun: '별이 그려진 방패는 부메랑처럼 돌아와요!' },
  aurora: { intro: '천둥의 신, 아스가르드의 토르예요.', skill: '번개 만들기, 망치 묠니르', fun: '묠니르를 던지면 다시 손으로 날아와요!' },
  hulk: { intro: '화가 나면 초록 거인으로 변하는 브루스 배너 박사예요.', skill: '엄청난 힘, 높이 뛰기', fun: '사실은 마음이 따뜻한 과학자래요!' },
  widow: { intro: '조용하고 빠른 스파이 영웅, 나타샤예요.', skill: '격투 솜씨, 스파이 변장', fun: '팔목의 장치로 전기 충격을 쏴요!' },
  hawk: { intro: '활의 달인 클린트 바튼이에요.', skill: '백발백중 활쏘기', fun: '화살 끝에 여러 가지 장치가 달려 있어요!' },
  spidey: { intro: '이웃 마을을 지키는 친절한 영웅 피터 파커예요.', skill: '거미줄 발사, 벽 타기', fun: '위험을 미리 느끼는 “스파이더 센스”가 있어요!' },
  panther: { intro: '와칸다 왕국의 왕, 티찰라예요.', skill: '튼튼한 슈트, 날쌘 몸놀림', fun: '와칸다의 비밀 금속 비브라늄을 써요!' },
  strange: { intro: '마법사 닥터 스트레인지예요.', skill: '마법진, 시간 마법', fun: '망토가 스스로 움직여요!' },
  marvel: { intro: '우주에서 온 강한 영웅 캐럴 댄버스예요.', skill: '에너지 빔, 우주 날기', fun: '우주를 휙휙 날아다녀요!' },
  ant: { intro: '작아지고 커질 수 있는 스콧 랭이에요.', skill: '크기 바꾸기, 개미와 대화', fun: '개미들과 친구가 될 수 있어요!' },
  wasp: { intro: '작아져서 날아다니는 호프 반 다인이에요.', skill: '날개로 날기, 작은 침 발사', fun: '아주 작아져도 힘은 그대로예요!' },
  vision: { intro: '인공지능에서 태어난 영웅 비전이에요.', skill: '벽 통과하기, 이마의 빔', fun: '이마의 보석에서 빛이 나요!' },
  wanda: { intro: '붉은 마법을 쓰는 완다 막시모프예요.', skill: '염력, 붉은 마법', fun: '물건을 둥둥 띄울 수 있어요!' },
  falcon: { intro: '날개 슈트를 입고 나는 샘 윌슨이에요.', skill: '하늘 날기, 작은 드론 레드윙', fun: '새 모양 드론 친구와 함께 다녀요!' },
  rhodey: { intro: '든든한 철갑 슈트의 짐 로드예요.', skill: '튼튼한 갑옷, 대포', fun: '아이언맨의 가장 오래된 친구예요!' },
  bucky: { intro: '은빛 팔을 가진 버키 반즈예요.', skill: '튼튼한 금속 팔', fun: '캡틴 아메리카의 가장 오랜 친구예요!' },
  fury: { intro: '영웅들을 모으는 대장 닉 퓨리예요.', skill: '작전 세우기', fun: '한쪽 눈에 안대를 하고 있어요!' },
  starlord: { intro: '노래를 좋아하는 우주 모험가 피터 퀼이에요.', skill: '우주선 조종, 가슴 뛰는 음악', fun: '오래된 카세트 음악을 아주 아껴요!' },
  groot: { intro: '“나는 그루트”만 말하는 나무 친구예요.', skill: '몸을 길게 키우기, 가지 팔', fun: '말은 하나뿐인데 모두 알아들어요!' },
  rocket: { intro: '발명을 좋아하는 너구리 친구 로켓이에요.', skill: '무기 만들기, 기계 고치기', fun: '그루트와 단짝이에요!' },
  gamora: { intro: '칼솜씨가 뛰어난 우주 전사 가모라예요.', skill: '칼 쓰기', fun: '가디언즈 팀의 용감한 멤버예요!' },
  drax: { intro: '힘이 센 우주 전사 드랙스예요.', skill: '엄청난 힘, 두 개의 칼', fun: '농담을 진짜로 들어서 웃음이 터져요!' },
  tony: { intro: '아이언맨 슈트를 만든 천재 발명가예요.', skill: '발명, 슈트 설계', fun: '친구 AI 자비스와 대화해요!' },
  helmet: { intro: '아이언맨의 멋진 헬멧이에요.', skill: '눈에서 나오는 밝은 빛, 자비스 화면', fun: '헬멧 속 화면으로 모든 걸 볼 수 있어요!' },
  shuri: { intro: '와칸다의 똑똑한 발명가 공주예요.', skill: '신기한 기계 만들기', fun: '와칸다 최고의 천재예요!' },
  okoye: { intro: '와칸다 왕을 지키는 용감한 장군이에요.', skill: '창 쓰기', fun: '왕국을 지키는 최고의 전사예요!' },
};
const descBase = id => /^iron|^mk/.test(id) ? 'diana' : /^sp/.test(id) ? 'spidey' : /^th/.test(id) ? 'aurora' : /^hulk/.test(id) ? 'hulk' : /^st/.test(id) ? 'strange' : id;const countPerfect = () => Object.values(TRACKS).reduce((s, t) => s + Object.values(save[t.doneKey]).filter(d => d && d.perfect).length, 0);
window.TT = {
  key: 'tp_hangul_avengers_v1', noVoice: true, movie: false, ver: 'v9 · 단어 공부',
  bgEmoji: ['⚡', '✨', '💥', '🔹', '⭐', '🔸'],
  // 자비스 HUD 효과: 글로우 잉크, 리펄서 링, 스캔 선, 콤보, 불꽃 꼬리
  fx: {
    petal: ['⚡', '✨', '💥', '⭐', '🔹'], ink: ['#4fd8ff', '#ffd54f', '#ff6a5a', '#7bffb0', '#c9a7ff'], glow: true, hint: '#ffd54f', hintText: '#1b1b1b', guide: '#5d86be', cross: '#2d4c7c',
    ring: '#7de3ff', rings: true, trail: true, combo: true, scan: true, spark: ['#7de3ff', '#ffd54f', '#ff6a5a', '#ffffff'],
    sfxOk: 'zap', sfxRound: 'powerup', sfxIntro: 'scan', confetti: ['⚡', '⭐', '🛡️', '💥', '🔨', '🤖', '✨'],
  },
  desc: HERO_DESC, descOf: o => HERO_DESC[o.id] || HERO_DESC[descBase(o.id)] || null,
  magic: { emoji: ['⚡', '✨', '💥', '⭐', '🔹', '🛡️', '🔨'], flyers: ['diana', 'ironmk3', 'ironmk6', 'iron2', 'spidey', 'thlt', 'hulk', 'hachu'], hello: '출동!' },
  hud: { marks: ['MARK III', 'MARK V', 'MARK VII', 'MARK XLII', 'MARK LXXXV'], goal: 3, power: '아크 리액터' },
  roundIcons: ['⚡', '⚡', '🛡️'],
  hi: () => `자비스: 시스템 가동! 아이언맨 슈트와 함께 글자 훈련을 시작합니다!`,
  introExtra: () => `<div class="suitload"><span>SUIT LOADING…</span><div><i></i></div></div>`,
  badges: [
    { id: 'first', icon: '🚀', name: '첫 출동', test: () => doneCount() >= 1 },
    { id: 'five', icon: '⭐', name: '5글자', test: () => doneCount() >= 5 },
    { id: 'ten', icon: '🦸', name: '10글자', test: () => doneCount() >= 10 },
    { id: 'twenty', icon: '🏆', name: '20글자', test: () => doneCount() >= 20 },
    { id: 'perfect', icon: '💎', name: '완벽 5번', test: () => countPerfect() >= 5 },
    { id: 'quiz', icon: '🎯', name: '퀴즈 만점', test: () => (save.quizPerfect || 0) >= 1 },
    { id: 'all3', icon: '🌐', name: '3코스 도전', test: () => [save.done, save.doneEn, save.doneNum].every(o => Object.keys(o).length >= 1) },
    { id: 'mission', icon: '🛡️', name: '미션 완수', test: () => (save.missions || 0) >= 1 },
    { id: 'friends', icon: '🤝', name: '영웅 10명', test: () => CHAR_LIST.filter(o => charUnlocked(o.id)).length >= 10 },
  ],
  secKo: ['🛡️ 자음 영웅들', '⚡ 모음 영웅들'],
  repsTitle: '🦸 주인공 5총사', friendsTitle: '🌟 어벤져스 영웅들', freshTitle: '🎬 슈트 · 포스터 모음',
  startRow: ['spidey', 'hachu', 'diana', 'aurora', 'hulk'],                       // 시작 화면: 가운데가 아이언맨
  mapReps: ['diana', 'diana', 'diana', 'spidey', 'hachu', 'aurora', 'hulk'],      // 지도 위 안내자(아이언맨이 제일 자주)
  crowd: '어벤져스', dressWhat: '슈트를 업그레이드했어요!', numSec: '🔢 숫자 1 ~ 20',
  numGrad: '1부터 20까지<br><b>숫자 20개를 모두 썼어요!</b>',
  repLines: {
    diana: ['슈트 점검 완료! 같이 써볼까요?', '내 슈트가 점점 멋져져요 ⚡', '천천히 쓱쓱~ 할 수 있어요!'],
    hachu: ['방패를 들고 응원할게요! 🛡️', '캡틴 아메리카가 응원해요!', '오늘도 한 글자 도전!'],
    aurora: ['번개처럼 빠르게! ⚡', '다음 영웅이 기다려요!', '토르도 함께 써요!'],
    spidey: ['거미줄처럼 쭉쭉 써봐요! 🕸️', '스파이더맨이 응원해요!', '친절한 이웃 영웅과 함께!'],
    hulk: ['헐크 힘으로 도전! 💚', '헐크가 응원해요!', '살살 천천히, 힘내요!'],
  },
};
Sound.setSong('hero');
document.addEventListener('DOMContentLoaded', () => {
  // 틀렸을 때 응원하는 영웅은 헐크
  const lev = document.querySelector('#lev img'); if (lev) lev.src = 'assets/hero/hulk_art.jpg';
  // 헬멧을 누르면 페이스 플레이트가 열려요
  const trio = document.getElementById('startTrio');
  if (trio) trio.addEventListener('click', e => {
    const m = e.target.closest('.ironmask'); if (!m) return;
    const open = m.classList.toggle('open'); Sound.play(open ? 'powerup' : 'scan');
    if (open) Sound.speak('헬멧 오픈! 안녕하세요, 스타크 씨!', 0.8, 0.95);
  });
  // 자비스 부팅 화면 (처음 열 때 한 번, 누르면 건너뛰기)
  const b = document.createElement('div'); b.id = 'boot';
  b.innerHTML = `<div class="bootwrap"><div class="bootmask">${ironMask(2)}</div><div class="boottext">J.A.R.V.I.S.</div><div class="bootsub">시스템 부팅 중…</div><div class="bootbar"><i></i></div><small>화면을 누르면 건너뛰어요</small></div>`;
  document.body.appendChild(b);
  const end = () => { b.classList.add('off'); setTimeout(() => b.remove(), 600); };
  b.addEventListener('click', end); setTimeout(end, 2300);
});
