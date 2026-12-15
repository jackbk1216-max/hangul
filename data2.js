// ===== 영어(A~Z)·숫자(0~9) 획순 + 새 티니핑 친구들 + 코스(트랙) 정의 =====
// 호(곡선) 만들기: 중심(cx,cy), 가로·세로 반지름, 시작각~끝각(도). 0=오른쪽, 90=아래, -90=위 (y가 아래로 커져요)
function arc(cx, cy, rx, ry, a0, a1) {
  const n = Math.max(8, Math.ceil(Math.abs(a1 - a0) / 12)), p = [];
  for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; p.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); }
  return p;
}
const oval = (cx, cy, rx, ry) => arc(cx, cy, rx, ry, -90, -450); // 위에서 시작, 반시계 한 바퀴

Object.assign(S, {
  // ---- 알파벳 대문자 ----
  'A': [[[50, 14], [16, 88]], [[50, 14], [84, 88]], [[29, 60], [71, 60]]],
  'B': [[[28, 12], [28, 88]], [[28, 12], [52, 12], ...arc(52, 30, 22, 18, -90, 90), [28, 48]], [[28, 48], [54, 48], ...arc(54, 68, 24, 20, -90, 90), [28, 88]]],
  'C': [arc(52, 50, 36, 38, -40, -320)],
  'D': [[[26, 12], [26, 88]], [[26, 12], [46, 12], ...arc(46, 50, 36, 38, -90, 90), [26, 88]]],
  'E': [[[30, 12], [30, 88]], [[30, 12], [78, 12]], [[30, 50], [70, 50]], [[30, 88], [78, 88]]],
  'F': [[[30, 12], [30, 88]], [[30, 12], [78, 12]], [[30, 50], [70, 50]]],
  'G': [[...arc(52, 50, 36, 38, -40, -360), [56, 50]]],
  'H': [[[24, 12], [24, 88]], [[76, 12], [76, 88]], [[24, 50], [76, 50]]],
  'I': [[[34, 12], [66, 12]], [[50, 12], [50, 88]], [[34, 88], [66, 88]]],
  'J': [[[66, 12], [66, 62], ...arc(46, 62, 20, 26, 0, 180)]],
  'K': [[[28, 12], [28, 88]], [[74, 12], [28, 54]], [[44, 40], [78, 88]]],
  'L': [[[30, 12], [30, 88], [76, 88]]],
  'M': [[[20, 88], [20, 12]], [[20, 12], [50, 60]], [[50, 60], [80, 12]], [[80, 12], [80, 88]]],
  'N': [[[26, 88], [26, 12]], [[26, 12], [74, 88]], [[74, 88], [74, 12]]],
  'O': [oval(50, 50, 34, 38)],
  'P': [[[28, 12], [28, 88]], [[28, 12], [52, 12], ...arc(52, 32, 24, 20, -90, 90), [28, 52]]],
  'Q': [oval(48, 48, 34, 36), [[56, 62], [82, 90]]],
  'R': [[[28, 12], [28, 88]], [[28, 12], [52, 12], ...arc(52, 32, 24, 20, -90, 90), [28, 52]], [[48, 52], [78, 88]]],
  'S': [[...arc(50, 31, 24, 19, -20, -270), ...arc(50, 69, 26, 19, -90, 150)]],
  'T': [[[20, 12], [80, 12]], [[50, 12], [50, 88]]],
  'U': [[[24, 12], [24, 60], ...arc(50, 60, 26, 28, 180, 0), [76, 12]]],
  'V': [[[20, 12], [50, 88], [80, 12]]],
  'W': [[[10, 12], [30, 88], [50, 30], [70, 88], [90, 12]]],
  'X': [[[22, 12], [78, 88]], [[78, 12], [22, 88]]],
  'Y': [[[22, 12], [50, 52]], [[78, 12], [50, 52]], [[50, 52], [50, 88]]],
  'Z': [[[22, 12], [78, 12], [22, 88], [78, 88]]],
  // ---- 숫자 ----
  '1': [[[34, 28], [54, 12], [54, 88]]],
  '2': [[...arc(50, 34, 28, 22, -170, 20), [56, 60], [22, 88], [80, 88]]],
  '3': [[...arc(48, 32, 24, 20, -150, 90), ...arc(48, 68, 28, 20, -90, 150)]],
  '4': [[[62, 12], [18, 64], [82, 64]], [[62, 12], [62, 88]]],
  '5': [[[72, 12], [32, 12], [28, 46], ...arc(48, 66, 28, 22, -125, 135)]],
  '6': [[[68, 14], [44, 26], [28, 50], ...arc(50, 66, 26, 22, 180, -180)]],
  '7': [[[24, 12], [76, 12], [40, 88]]],
  '8': [oval(50, 31, 22, 19), arc(50, 69, 26, 20, -90, -450)],
  '9': [oval(50, 34, 24, 21), [[73, 36], [70, 70], [52, 88], [36, 84]]],
  '0': [oval(50, 50, 28, 38)],
});

// ===== 새 티니핑 친구들 (신규 이미지 20명) =====
const FRESH = [
  ['hachu2', '하츄핑(새 모습)', '#ffb3d1', '#ff5fa2'], ['lemon', '레몬핑', '#fff0a0', '#ffd400'], ['cherry', '체리핑', '#d8b8ff', '#9b6bff'],
  ['lime', '라임핑', '#a8e8f8', '#38b8e0'], ['muse', '뮤즈핑', '#ffc8e8', '#ff7ac0'], ['diva', '디바핑', '#c89ac8', '#8a3a8a'],
  ['ssong', '쏭쏭핑', '#ffb8d8', '#ff6ab0'], ['aria', '아리아핑', '#b8e8ff', '#5ab8ff'], ['arthur', '아서핑', '#f4f4ff', '#ff5a5a'],
  ['nangnang', '낭낭핑', '#ffd8a0', '#ff9a3c'], ['nyang', '냐냥핑', '#d8d0f0', '#9a8ad0'], ['polzzak', '폴짝핑', '#f8d8e0', '#ff7a9a'],
  ['sigoreu', '시고르핑', '#fff0b8', '#ffc83c'], ['cody', '코디핑', '#ffb8d0', '#ff6a9a'], ['ingging', '잉잉핑', '#ffc0e0', '#ff7ac0'],
  ['angang', '앙앙핑', '#a8e8c0', '#3cc88a'], ['bbabam', '빠밤핑', '#a8d0ff', '#4a90e8'], ['pangpang', '팡팡핑', '#f0d8f8', '#c878d8'],
  ['tiki', '티키핑', '#fff0a0', '#ffd400'], ['takka', '타카핑', '#a8d8ff', '#3c90e8'],
];
FRESH.forEach(([id, name, c1, c2], k) => {
  const o = { id, name, c1, c2, mark: ['heart', 'star', 'flower', 'diamond', 'moon'][k % 5], acc: ['ribbon', 'sparkle', 'crown', 'star', 'hat'][k % 5], fresh: true, say: `나는 ${name}이야! 반가워!` };
  CHAR_LIST.push(o); CHAR_BY_ID[id] = o;
});

// ===== 영어·숫자 레벨: [글자, 우리말 읽기, 단어/설명, 이모지, 영어 단어] =====
const EN_LEVELS = [
  ['A', '에이', 'Apple', '🍎', 'Apple'], ['B', '비', 'Banana', '🍌', 'Banana'], ['C', '씨', 'Cat', '🐱', 'Cat'], ['D', '디', 'Dog', '🐶', 'Dog'],
  ['E', '이', 'Elephant', '🐘', 'Elephant'], ['F', '에프', 'Fish', '🐟', 'Fish'], ['G', '지', 'Grape', '🍇', 'Grape'], ['H', '에이치', 'Hat', '🎩', 'Hat'],
  ['I', '아이', 'Ice cream', '🍦', 'Ice cream'], ['J', '제이', 'Juice', '🧃', 'Juice'], ['K', '케이', 'Kite', '🪁', 'Kite'], ['L', '엘', 'Lion', '🦁', 'Lion'],
  ['M', '엠', 'Moon', '🌙', 'Moon'], ['N', '엔', 'Nose', '👃', 'Nose'], ['O', '오', 'Orange', '🍊', 'Orange'], ['P', '피', 'Pizza', '🍕', 'Pizza'],
  ['Q', '큐', 'Queen', '👸', 'Queen'], ['R', '알', 'Rabbit', '🐰', 'Rabbit'], ['S', '에스', 'Star', '⭐', 'Star'], ['T', '티', 'Tiger', '🐯', 'Tiger'],
  ['U', '유', 'Umbrella', '☂️', 'Umbrella'], ['V', '브이', 'Violin', '🎻', 'Violin'], ['W', '더블유', 'Whale', '🐳', 'Whale'], ['X', '엑스', 'Xylophone', '🎹', 'Xylophone'],
  ['Y', '와이', 'Yo-yo', '🪀', 'Yo-yo'], ['Z', '지', 'Zebra', '🦓', 'Zebra'],
];
const NUM_LEVELS = [
  ['1', '일', '사과가 한 개', '🍎', 'One'], ['2', '이', '딸기가 두 개', '🍓', 'Two'], ['3', '삼', '쿠키가 세 개', '🍪', 'Three'], ['4', '사', '별이 네 개', '⭐', 'Four'],
  ['5', '오', '풍선이 다섯 개', '🎈', 'Five'], ['6', '육', '물고기가 여섯 마리', '🐟', 'Six'], ['7', '칠', '무지개는 일곱 색깔', '🌈', 'Seven'], ['8', '팔', '문어 다리는 여덟 개', '🐙', 'Eight'],
  ['9', '구', '사탕이 아홉 개', '🍬', 'Nine'], ['0', '영', '아무것도 없어요', '🕳️', 'Zero'],
];
const NUM_KO = { '1': '하나', '2': '둘', '3': '셋', '4': '넷', '5': '다섯', '6': '여섯', '7': '일곱', '8': '여덟', '9': '아홉', '0': '영' };
// 영어 발음(영어 음성으로 읽을 글자 이름) — 'A'를 그냥 읽으면 "어"로 읽는 경우가 있어서 풀어서 써요
const EN_SAY = { A: 'ay', B: 'bee', C: 'see', D: 'dee', E: 'ee', F: 'eff', G: 'jee', H: 'aitch', I: 'eye', J: 'jay', K: 'kay', L: 'el', M: 'em', N: 'en', O: 'oh', P: 'pee', Q: 'cue', R: 'are', S: 'ess', T: 'tee', U: 'you', V: 'vee', W: 'double you', X: 'ex', Y: 'why', Z: 'zee' };

const EN_CHARS = ['diana', 'lemon', 'cherry', 'hachu', 'lime', 'muse', 'diva', 'aurora', 'ssong', 'aria', 'arthur', 'hachu', 'nangnang', 'nyang', 'diana',
  'polzzak', 'sigoreu', 'cody', 'hachu', 'ingging', 'angang', 'aurora', 'bbabam', 'pangpang', 'tiki', 'takka'];
const NUM_CHARS = ['hachu2', 'diana', 'cherry', 'hachu', 'lime', 'aurora', 'muse', 'diana', 'hachu2', 'aurora'];

// ===== 코스(트랙) =====
const TRACKS = {
  ko: { id: 'ko', label: '한글', levels: LEVELS_RAW, chars: LEVEL_CHARS, base: BASE_COUNT, lang: 'ko-KR', doneKey: 'done', gradKey: 'grad' },
  en: { id: 'en', label: 'ABC', levels: EN_LEVELS, chars: EN_CHARS, base: EN_LEVELS.length, lang: 'en-US', doneKey: 'doneEn', gradKey: 'gradEn' },
  num: { id: 'num', label: '123', levels: NUM_LEVELS, chars: NUM_CHARS, base: NUM_LEVELS.length, lang: 'en-US', doneKey: 'doneNum', gradKey: 'gradNum' },
};

// ===== 숫자 읽기 도우미 (1~100) : 한자어(일이삼) · 순우리말(하나둘셋) · 영어 =====
const SINO = ['영', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
const NAT_ONES = ['', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉'];
const NAT_TENS = ['', '열', '스물', '서른', '마흔', '쉰', '예순', '일흔', '여든', '아흔'];
function sinoNum(n) { if (n >= 100) { const h = Math.floor(n / 100), r = n % 100; return (h === 1 ? '백' : SINO[h] + '백') + (r ? sinoNum(r) : ''); } if (n < 10) return SINO[n]; const t = Math.floor(n / 10), o = n % 10; return (t === 1 ? '십' : SINO[t] + '십') + (o ? SINO[o] : ''); }
function nativeNum(n) { if (n >= 100) return sinoNum(n); if (n === 0) return '영'; return NAT_TENS[Math.floor(n / 10)] + NAT_ONES[n % 10]; }
const ENG_O = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const ENG_T = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
function engNum(n) { if (n >= 100) { const r = n % 100; return ENG_O[Math.floor(n / 100)] + ' hundred' + (r ? ' ' + engNum(r) : ''); } if (n < 20) return ENG_O[n]; return ENG_T[Math.floor(n / 10)] + (n % 10 ? '-' + ENG_O[n % 10] : ''); }
const capFirst = s => s.charAt(0).toUpperCase() + s.slice(1);
const numKo = k => (NUM_KO[k] !== undefined ? NUM_KO[k] : nativeNum(+k));   // 글자 → 순우리말 이름

// 두 자리·세 자리 숫자 획순 = 한 자리 숫자를 줄여서 나란히
for (let n = 10; n <= 99; n++) { const a = String(n)[0], b = String(n)[1]; S[String(n)] = [...tf(S[a], .46, .86, 2, 7), ...tf(S[b], .46, .86, 52, 7)]; }
// 세 자리(100~500): 한 자리 숫자를 줄여서 나란히
for (let n = 100; n <= 500; n++) S[String(n)] = String(n).split('').flatMap((d, k) => tf(S[d], .3, .84, k * 34, 8));

// ===== 새 코스 1: 숫자 1~100 =====
const EMO100 = ['🍎', '🍓', '🍪', '⭐', '🎈', '🐟', '🌈', '🐙', '🍬', '🎀'];
const N100_LEVELS = Array.from({ length: 500 }, (_, i) => { const n = i + 1; return [String(n), sinoNum(n), nativeNum(n), EMO100[i % 10], capFirst(engNum(n))]; });
const N100_POOL = ['hachu', 'diana', 'aurora'];
const N100_OTHERS = CHAR_LIST.filter(o => !o.rep).map(o => o.id);
const N100_CHARS = Array.from({ length: 500 }, (_, i) => i % 3 === 0 ? N100_POOL[(i / 3 | 0) % 3] : N100_OTHERS[(i - Math.ceil(i / 3)) % N100_OTHERS.length]);
// ===== 새 코스 2: 구구단 (2단~9단 + 섞어서 도전) =====
const GUGU_LEVELS = [2, 3, 4, 5, 6, 7, 8, 9].map(n => [String(n), n + '단', sinoNum(n) + '단', '✖️', n + ' times table']).concat([['★', '섞어서', '도전!', '🏆', 'Challenge']]);
const GUGU_CHARS = ['diana', 'hachu', 'aurora', 'baro', 'aza', 'chacha', 'lala', 'sasha', 'joa'];
delete TRACKS.num;
TRACKS.n100 = { id: 'n100', label: '123', levels: N100_LEVELS, chars: N100_CHARS, base: 100, lang: 'ko-KR', doneKey: 'doneN100', gradKey: 'gradN100' };
TRACKS.gugu = { id: 'gugu', label: '구구단', levels: GUGU_LEVELS, chars: GUGU_CHARS, base: GUGU_LEVELS.length, lang: 'ko-KR', doneKey: 'doneGugu', gradKey: 'gradGugu', special: 'gugu' };

// ===== 더하기 · 빼기 (30 이하, 1~5씩) =====
const CALC_LEVELS = [1, 2, 3, 4, 5].map(k => ['+' + k, '더하기 ' + k, sinoNum(k) + ' 더하기', '➕', 'Plus ' + k])
  .concat([1, 2, 3, 4, 5].map(k => ['−' + k, '빼기 ' + k, sinoNum(k) + ' 빼기', '➖', 'Minus ' + k]))
  .concat([['★', '섞어서', '도전!', '🏆', 'Challenge']]);
const CALC_CHARS = ['diana', 'hachu', 'aurora', 'baro', 'aza', 'chacha', 'lala', 'joa', 'bangeul', 'mideo', 'diana'];
TRACKS.calc = { id: 'calc', label: '＋−', levels: CALC_LEVELS, chars: CALC_CHARS, base: CALC_LEVELS.length, lang: 'ko-KR', doneKey: 'doneCalc', gradKey: 'gradCalc', special: 'calc', boss: true };
if (typeof TRACKS.gugu !== 'undefined') TRACKS.gugu.boss = true;

