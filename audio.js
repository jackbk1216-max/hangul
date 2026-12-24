// ===== 소리: 효과음(합성) / 배경음악(합성 또는 파일) / 음성(TTS) =====
const Sound = (() => {
  let ctx = null, master, sfxG, bgmG, voiceG, noiseBuf;
  let musVol = 1, sfxVol = 1; // 어른용 설정의 음량 (0~1)
  const st = { music: true, sfx: true };
  let bgmTimer = null, step = 0, nextTime = 0, bgmPlaying = false;
  let fileAudio = null, fileOk = false;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
      sfxG = ctx.createGain(); sfxG.gain.value = 0.7 * sfxVol; sfxG.connect(master);
      voiceG = ctx.createGain(); voiceG.gain.value = sfxVol; voiceG.connect(master);
      bgmG = ctx.createGain(); bgmG.gain.value = 0.22 * musVol; bgmG.connect(master);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume();
    return true;
  }

  const NOTE = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 };
  function nf(n) { // "E5" -> Hz
    const m = n.match(/^([A-G])(#?)(\d)$/);
    const semi = NOTE[m[1]] + (m[2] ? 1 : 0) + (parseInt(m[3]) - 4) * 12;
    return 440 * Math.pow(2, semi / 12);
  }

  function tone(f, t, dur, type = 'sine', vol = 0.3, dest = sfxG, glideTo = null) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.05);
  }
  function noise(t, dur, freq, vol, dest = sfxG, q = 1) {
    const s = ctx.createBufferSource(); s.buffer = noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(dest); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
  }
  function bell(f, t, dur, vol, dest = sfxG) {
    tone(f, t, dur, 'sine', vol, dest);
    tone(f * 2, t, dur * 0.6, 'triangle', vol * 0.3, dest);
    tone(f * 3.01, t, dur * 0.3, 'sine', vol * 0.12, dest);
  }

  const PENTA = ['C6', 'D6', 'E6', 'G6', 'A6', 'C7', 'D7', 'E7'];
  const fx = {
    tap() { const t = ctx.currentTime; tone(880, t, 0.08, 'sine', 0.25); tone(1320, t + 0.04, 0.1, 'sine', 0.18); },
    ting(i = 0) { const t = ctx.currentTime; bell(nf(PENTA[i % PENTA.length]), t, 0.5, 0.35); bell(nf(PENTA[(i + 2) % PENTA.length]), t + 0.09, 0.45, 0.22); },
    soft() { const t = ctx.currentTime; tone(392, t, 0.25, 'triangle', 0.18, sfxG, 294); },
    sparkle() { const t = ctx.currentTime; for (let i = 0; i < 6; i++) bell(1500 + Math.random() * 2200, t + i * 0.06, 0.25, 0.09); },
    round() { const t = ctx.currentTime;['C6', 'E6', 'G6', 'C7'].forEach((n, i) => bell(nf(n), t + i * 0.09, 0.5, 0.3)); },
    clap(dur = 1.6) {
      const t = ctx.currentTime;
      for (let i = 0; i < 26; i++) {
        const tt = t + 0.05 + Math.random() * dur * (0.4 + 0.6 * (1 - i / 40));
        noise(tt, 0.07 + Math.random() * 0.05, 1200 + Math.random() * 1400, 0.45 - (i / 26) * 0.2, sfxG, 0.8);
      }
    },
    fanfare() {
      const t = ctx.currentTime;
      ['C5', 'E5', 'G5', 'C6', 'G5', 'C6', 'E6'].forEach((n, i) => { tone(nf(n), t + i * 0.12, 0.35, 'triangle', 0.22); bell(nf(n) * 2, t + i * 0.12, 0.5, 0.15); });
      const c = t + 0.9;['C5', 'E5', 'G5', 'C6', 'E6'].forEach(n => tone(nf(n), c, 1.1, 'triangle', 0.14));
      for (let i = 0; i < 10; i++) bell(1800 + Math.random() * 2400, c + i * 0.08, 0.3, 0.08);
    },
    pop() { const t = ctx.currentTime; tone(300, t, 0.12, 'sine', 0.3, sfxG, 900); },
    // ---- 영웅 테마 효과음 ----
    zap(i = 0) { // 리펄서 발사: 높은 톱니파가 빠르게 내려오고 치직! 하는 잡음
      const t = ctx.currentTime, base = 1500 + (i % 4) * 220;
      tone(base, t, 0.2, 'sawtooth', 0.16, sfxG, 260); tone(base * 1.5, t, 0.12, 'square', 0.06, sfxG, 500);
      noise(t, 0.1, 3200, 0.2, sfxG, 0.8); bell(nf('E6') * (1 + (i % 3) * 0.12), t + 0.07, 0.35, 0.16);
    },
    powerup() { // 아크 리액터 충전: 톱니파가 쭉 올라가며 반짝
      const t = ctx.currentTime;
      for (let i = 0; i < 9; i++) tone(220 * Math.pow(1.19, i), t + i * 0.055, 0.2, 'sawtooth', 0.1, sfxG);
      for (let i = 0; i < 6; i++) bell(1800 + Math.random() * 2200, t + 0.45 + i * 0.05, 0.3, 0.09);
      tone(80, t, 0.5, 'sine', 0.3, sfxG, 420);
    },
    scan() { const t = ctx.currentTime; tone(1300, t, 0.07, 'sine', 0.14); tone(1750, t + 0.09, 0.09, 'sine', 0.12); tone(2300, t + 0.19, 0.12, 'sine', 0.1); },
    magic() { const t = ctx.currentTime; for (let i = 0; i < 12; i++) bell(nf(PENTA[i % 8]) * (i > 7 ? 2 : 1), t + i * 0.07, 0.4, 0.18); },
  };

  // ---- 배경음악 (오르골풍 합성 루프) ----
  // 새로 작곡한 16마디 곡 (C장조, 통통 튀는 마법소녀 분위기)
  const TRI = { C: ['C3', 'E4', 'G4'], G: ['G2', 'B3', 'D4'], Am: ['A2', 'C4', 'E4'], F: ['F2', 'A3', 'C4'] };
  const PROG = ['C', 'G', 'Am', 'F', 'C', 'G', 'F', 'G', 'Am', 'F', 'C', 'G', 'Am', 'F', 'G', 'C'];
  const MEL = [
    'G5 . E5 G5 C6 . B5 G5', 'D6 . B5 . G5 . . .', 'C6 . E6 . A5 C6 B5 A5', 'A5 . C6 A5 F5 . . .',
    'E5 G5 C6 . E6 . D6 C6', 'B5 . D6 . G6 . F6 D6', 'C6 . A5 . F5 A5 C6 .', 'D6 B5 G5 B5 D6 . . .',
    'E6 . C6 E6 A6 . G6 E6', 'F6 . C6 . A5 . C6 .', 'E6 D6 C6 . G5 . E5 G5', 'B5 . D6 B5 G5 . . .',
    'A5 C6 E6 . A6 . E6 C6', 'F6 . E6 D6 C6 . A5 .', 'D6 . B5 D6 G6 . F6 D6', 'C6 . G5 . E6 . C6 .',
  ].map(l => l.split(' ').map(x => x === '-' || x === '.' ? null : x));
  const TINI = { tri: TRI, prog: PROG, mel: MEL, bpm: 124, bars: 16, lead: 'bell' };
  // 영웅 테마 곡 (새로 작곡: D단조, 씩씩한 행진곡 느낌)
  const HTRI = { Dm: ['D3', 'F4', 'A4'], Bb: ['A#2', 'D4', 'F4'], F: ['F2', 'A3', 'C4'], C: ['C3', 'E4', 'G4'], Gm: ['G2', 'A#3', 'D4'], A: ['A2', 'C#4', 'E4'] };
  const HERO = {
    tri: HTRI, bpm: 128, bars: 8, lead: 'brass',
    prog: ['Dm', 'Bb', 'F', 'C', 'Dm', 'Bb', 'Gm', 'A'],
    mel: [
      'D5 . F5 . A5 . F5 A5', 'A#5 . A5 . F5 . D5 .', 'C6 . A5 F5 A5 . C6 .', 'D6 . C6 . G5 . E5 .',
      'D5 F5 A5 D6 . A5 F5 .', 'A#5 . D6 . F6 . D6 .', 'G5 A#5 D6 . G6 . F6 D6', 'E6 . C#6 . A5 . . .',
    ].map(l => l.split(' ').map(x => x === '.' ? null : x)),
  };
  // ---- 잔잔한 곡들: 코드(화음) 진행은 정해져 있고, 멜로디는 매번 조금씩 달라져서 지루하지 않아요 ----
  // c: [낮은 음, 화음 3~4개], sc: 멜로디에 쓰는 음계, ar: 아르페지오가 울리는 칸(8분음표 8칸)
  const CALM_T = [
    { n: 'lullaby', bpm: 62, lead: 'bell', ar: [0, 3, 5], pad: 'sine', mp: .4,
      c: [['C3', 'E4', 'G4', 'C5'], ['A2', 'E4', 'A4', 'C5'], ['F2', 'C4', 'F4', 'A4'], ['G2', 'D4', 'G4', 'B4']], sc: ['C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6', 'E6'] },
    { n: 'dream', bpm: 54, lead: 'harp', ar: [0, 2, 4, 6], pad: 'triangle', mp: .32,
      c: [['G2', 'D4', 'G4', 'B4'], ['E2', 'B3', 'E4', 'G4'], ['C3', 'G3', 'C4', 'E4'], ['D3', 'A3', 'D4', 'F#4']].map(x => x.map(n => n.replace('F#4', 'F#4'))), sc: ['G4', 'A4', 'B4', 'D5', 'E5', 'G5', 'A5', 'B5'] },
    { n: 'garden', bpm: 70, lead: 'kalimba', ar: [0, 2, 3, 5, 6], pad: 'sine', mp: .45,
      c: [['F2', 'C4', 'F4', 'A4'], ['D3', 'A3', 'D4', 'F4'], ['A#2', 'F4', 'A#4', 'D5'], ['C3', 'G3', 'C4', 'E4']], sc: ['F4', 'G4', 'A4', 'C5', 'D5', 'F5', 'G5', 'A5'] },
    { n: 'moon', bpm: 58, lead: 'bell', ar: [0, 4], pad: 'triangle', mp: .3,
      c: [['A2', 'E4', 'A4', 'C5'], ['F2', 'C4', 'F4', 'A4'], ['C3', 'G4', 'C5', 'E5'], ['G2', 'D4', 'G4', 'B4']], sc: ['A4', 'C5', 'D5', 'E5', 'G5', 'A5', 'C6'] },
    { n: 'cloud', bpm: 66, lead: 'harp', ar: [0, 1, 3, 4, 6], pad: 'sine', mp: .4,
      c: [['D3', 'A3', 'D4', 'F#4'], ['B2', 'F#4', 'B4', 'D5'], ['G2', 'D4', 'G4', 'B4'], ['A2', 'E4', 'A4', 'C#5']], sc: ['D5', 'E5', 'F#5', 'A5', 'B5', 'D6', 'E6'] },
  ];
  const CALM_H = [ // 아이언맨 모드: 차분한 자비스 느낌 (낮은 화음 + 맑은 신호음)
    { n: 'jarvis', bpm: 60, lead: 'tech', ar: [0, 2, 4, 6], pad: 'triangle', mp: .3,
      c: [['D3', 'A3', 'D4', 'F4'], ['A#2', 'F3', 'A#3', 'D4'], ['F2', 'C4', 'F4', 'A4'], ['C3', 'G3', 'C4', 'E4']], sc: ['D5', 'F5', 'G5', 'A5', 'C6', 'D6'] },
    { n: 'arc', bpm: 68, lead: 'bell', ar: [0, 3, 6], pad: 'sine', mp: .35,
      c: [['A2', 'E4', 'A4', 'C5'], ['G2', 'D4', 'G4', 'A#4'], ['F2', 'C4', 'F4', 'A4'], ['E2', 'B3', 'E4', 'G#4']], sc: ['A4', 'C5', 'D5', 'E5', 'G5', 'A5'] },
    { n: 'stark', bpm: 56, lead: 'tech', ar: [0, 4], pad: 'triangle', mp: .28,
      c: [['G2', 'D4', 'G4', 'A#4'], ['D#3', 'A#3', 'D#4', 'G4'], ['A#2', 'F4', 'A#4', 'D5'], ['F2', 'C4', 'F4', 'G#4']], sc: ['G4', 'A#4', 'C5', 'D5', 'F5', 'G5'] },
    { n: 'tower', bpm: 64, lead: 'harp', ar: [0, 2, 3, 5], pad: 'sine', mp: .36,
      c: [['E3', 'B3', 'E4', 'G4'], ['C3', 'G3', 'C4', 'E4'], ['D3', 'A3', 'D4', 'F#4'], ['B2', 'F#4', 'B4', 'D5']], sc: ['E5', 'G5', 'A5', 'B5', 'D6', 'E6'] },
  ];
  CALM_T.concat(CALM_H).forEach(s => { s.calm = true; s.loopBars = 16; });
  TINI.loopBars = 16; HERO.loopBars = 16;
  let SONG = CALM_T[0], theme = 'tini', lastN = '', mi = 3;
  // ---- 🎄 캐럴 (오래된 전래 멜로디): 크리스마스 기간에 xmas.js 가 켜요 ----
  const J1 = ['E5 - E5 - E5 - - -', 'E5 - E5 - E5 - - -', 'E5 - G5 - C5 - - D5', 'E5 - - - - - - -', 'F5 - F5 - F5 - - F5', 'F5 - E5 - E5 - E5 E5'];
  const D1 = ['G5 - - F5 E5 - D5 -', 'C5 - D5 - E5 - C5 -'], D2 = ['D5 E5 F5 D5 E5 - - D5', 'C5 - B4 - C5 - - -'];
  // L: 한 마디의 8분음표 수 (4박자 8, 3박자 6) · o: 옥타브 올림
  const N1 = ['G4 - - A4 G4 -', 'E4 - - - - -'], N2 = ['A4 - - - A4 -', 'C5 - - B4 A4 -', ...N1];
  const CAROLS = [
    { n: 'jingle', bpm: 116, m: [...J1, 'E5 - D5 - D5 - E5 -', 'D5 - - - G5 - - -', ...J1, 'G5 - G5 - F5 - D5 -', 'C5 - - - - - - -'], c: 'CCCCFCGGCCCCFCGC' },
    { n: 'wish', bpm: 132, L: 6, m: ['C5 - C5 D5 C5 B4', 'A4 - A4 - A4 -', 'D5 - D5 E5 D5 C5', 'B4 - G4 - G4 -', 'E5 - E5 F5 E5 D5', 'C5 - A4 - G4 G4', 'A4 - D5 - B4 -', 'C5 - - - G4 -', 'C5 - C5 - C5 -', 'B4 - - - B4 -', 'C5 - B4 - A4 -', 'G4 - - - D5 -', 'E5 - D5 - C5 -', 'G5 - G4 - G4 G4', 'A4 - D5 - B4 -', 'C5 - - - G4 -'], c: 'CFDGEAGCCGDGCCGC' },
    { n: 'deck', bpm: 112, m: [...D1, ...D2, ...D1, ...D2, 'D5 - - E5 F5 - D5 -', 'E5 - - F5 G5 - D5 -', 'E5 F#5 G5 - A5 B5 C6 -', 'B5 - A5 - G5 - - -', ...D1, 'A5 A5 A5 A5 G5 - - F5', 'E5 - D5 - C5 - - -'], c: 'CCGCCCGCGCGGCCFC' },
    { n: 'silent', bpm: 92, L: 6, o: 2, soft: true, m: [...N1, ...N1, 'D5 - - - D5 -', 'B4 - - - - -', 'C5 - - - C5 -', 'G4 - - - - -', ...N2, ...N2, 'D5 - - - D5 -', 'F5 - - D5 B4 -', 'C5 - - - - -', 'E5 - - - - -', 'C5 - G4 - E4 -', 'G4 - - F4 D4 -', 'C4 - - - - -', '- - - - - -'], c: 'CCCCGGCCFFCCFFCCGGCCCGCC' },
  ].map(s => Object.assign({ L: 8, o: 1 }, s, { carol: true, loopBars: s.m.length, m: s.m.map(b => b.split(' ')) }));
  const CTRI = { C: ['C3', 'E4', 'G4'], F: ['F3', 'F4', 'A4'], G: ['G3', 'D4', 'G4'], D: ['D3', 'F#4', 'A4'], E: ['E3', 'G#4', 'B4'], A: ['A3', 'E4', 'C5'] };
  let carols = false, carolN = 0;
  function setCarols(on) { carols = !!on; carolN = 0; }
  function scheduleCarol(STEP) {
    const L = SONG.L, bar = Math.floor(step / L) % SONG.m.length, s = step % L, m = SONG.m[bar][s], ch = CTRI[SONG.c[bar]];
    if (m !== '-') { const f = nf(m) * SONG.o; bell(f, nextTime, SONG.soft ? 1.6 : 1, 0.6, bgmG); tone(f / 2, nextTime, 0.45, 'triangle', 0.2, bgmG); }
    if (s === 0 || (L === 8 && s === 4)) tone(nf(ch[0]), nextTime, 0.5, 'triangle', 0.3, bgmG);
    if (s % 2 === 0 && s && s !== L / 2) { tone(nf(ch[1]), nextTime, 0.3, 'sine', 0.13, bgmG); tone(nf(ch[2]), nextTime, 0.3, 'sine', 0.13, bgmG); }
    if (!SONG.soft && s % 2 === 0) { noise(nextTime, 0.07, 7500, 0.12, bgmG, 2); noise(nextTime + STEP / 2, 0.04, 8500, 0.05, bgmG, 2); } // 썰매 방울
    nextTime += STEP; step++;
  }
  function playCarol(n) { // 고른 캐럴을 처음부터 바로 틀어요 (끝나면 다음 캐럴로)
    const i = CAROLS.findIndex(c => c.n === n); if (i < 0 || !ensure()) return;
    stopMusic(); st.music = true; started = true; carols = true; carolN = i; startSynth();
  }
  function pickSong() {
    if (carols) { SONG = CAROLS[carolN++ % CAROLS.length]; step = 0; return; }
    const list = theme === 'hero' ? CALM_H : CALM_T;
    let s; // 가끔(8번에 1번)만 신나는 원래 곡이 나와요
    if (Math.random() < 0.12) s = theme === 'hero' ? HERO : TINI;
    else { do { s = list[Math.floor(Math.random() * list.length)]; } while ((s.n === lastN) && list.length > 1); }
    lastN = s.n || ''; SONG = s; step = 0; mi = 3;
  }
  function setSong(name) { theme = name === 'hero' ? 'hero' : 'tini'; pickSong(); }

  function pad(f, t, dur, vol, type) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + dur * 0.35); g.gain.linearRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(bgmG); o.start(t); o.stop(t + dur + 0.05);
  }
  function lead(kind, f, t, vol) {
    if (kind === 'bell') bell(f, t, 1.4, vol * 1.4, bgmG);
    else if (kind === 'harp') { tone(f, t, 1.2, 'triangle', vol * 0.9, bgmG); tone(f * 2, t, 0.5, 'sine', vol * 0.25, bgmG); }
    else if (kind === 'kalimba') { tone(f, t, 0.8, 'sine', vol * 1.1, bgmG); tone(f * 4.1, t, 0.1, 'sine', vol * 0.25, bgmG); }
    else { tone(f, t, 1.0, 'sine', vol * 0.8, bgmG); tone(f * 2, t + 0.02, 0.6, 'triangle', vol * 0.18, bgmG); } // tech
  }
  function scheduleCalm(STEP) {
    const bar = Math.floor(step / 8) % 4, s = step % 8, S2 = SONG, ch = S2.c[bar];
    if (s === 0) {
      const d = STEP * 8 * 1.05;
      pad(nf(ch[0]), nextTime, d, 0.2, 'sine');
      for (let k = 1; k < ch.length - 1; k++) pad(nf(ch[k]), nextTime, d, 0.045, S2.pad);
    }
    if (S2.ar.includes(s)) { const k = 1 + ((step >> 1) + s) % (ch.length - 1); lead(S2.lead, nf(ch[k]) * (k < 2 ? 2 : 1), nextTime, 0.1); }
    // 멜로디: 음계 위를 조금씩 오르내리며 가끔 쉬어가요
    const rest = (Math.floor(step / 8) % 8) >= 6 && Math.random() < 0.6;
    if (s % 2 === 0 && !rest && Math.random() < S2.mp) {
      mi = Math.max(0, Math.min(S2.sc.length - 1, mi + [-2, -1, -1, 0, 1, 1, 2][Math.floor(Math.random() * 7)]));
      lead(S2.lead === 'harp' ? 'bell' : S2.lead, nf(S2.sc[mi]), nextTime, 0.18);
    }
    if (s === 6 && bar === 3 && Math.random() < 0.4) bell(nf(S2.sc[S2.sc.length - 1]) * 2, nextTime, 1.2, 0.06, bgmG); // 반짝
    nextTime += STEP; step++;
  }

  function schedule() {
    while (nextTime < ctx.currentTime + 0.35) {
      const BL = SONG.L || 8; if (step % BL === 0 && step / BL >= SONG.loopBars) pickSong();
      const STEP = 60 / SONG.bpm / 2;
      if (SONG.carol) { scheduleCarol(STEP); continue; }
      if (SONG.calm) { scheduleCalm(STEP); continue; }
      if (SONG.lead === 'brass') { scheduleHero(STEP); continue; }
      const bar = Math.floor(step / 8) % 16, s = step % 8, chord = TRI[PROG[bar]];
      const m = MEL[bar][s];
      if (m) { bell(nf(m), nextTime, 0.6, 0.5, bgmG); if (bar >= 8) tone(nf(m) / 2, nextTime, 0.3, 'triangle', 0.08, bgmG); }
      if (s % 2 === 0) tone(nf(chord[1 + (s / 2) % 2]), nextTime, 0.3, 'sine', 0.14, bgmG); // 아르페지오
      if (s === 0 || s === 3 || s === 4 || s === 7) tone(nf(chord[0]) * (s === 3 || s === 7 ? 2 : 1), nextTime, 0.3, 'triangle', 0.26, bgmG); // 통통 베이스
      if (s === 0 || s === 4) tone(110, nextTime, 0.12, 'sine', 0.3, bgmG, 45); // 부드러운 킥
      if (s === 2 || s === 6) noise(nextTime, 0.08, 2200, 0.09, bgmG, 1.2); // 짝! 하는 작은 박수 소리
      if (s % 2 === 1) noise(nextTime, 0.04, 7000, 0.05, bgmG, 2); // 하이햇
      if (s === 0 && bar % 4 === 0) for (let k = 0; k < 4; k++) bell(nf(['C7', 'E7', 'G7', 'C7'][k]) * (k === 3 ? 2 : 1), nextTime + k * STEP * 0.5, 0.25, 0.08, bgmG); // 반짝이
      nextTime += STEP; step++;
    }
  }  // 영웅 곡 한 박자: 금관 느낌 멜로디 + 행진 베이스 + 큰북
  function scheduleHero(STEP) {
    const bar = Math.floor(step / 8) % SONG.bars, s = step % 8, chord = SONG.tri[SONG.prog[bar]], m = SONG.mel[bar][s];
    if (m) { const f = nf(m); tone(f, nextTime, 0.34, 'sawtooth', 0.15, bgmG); tone(f * 1.003, nextTime, 0.34, 'square', 0.05, bgmG); bell(f * 2, nextTime, 0.3, 0.06, bgmG); }
    tone(nf(chord[0]) * (s % 2 ? 2 : 1), nextTime, 0.2, 'triangle', 0.3, bgmG);               // 두근두근 베이스
    if (s % 2 === 0) tone(nf(chord[1 + (s / 2) % 2]), nextTime, 0.25, 'sawtooth', 0.05, bgmG);  // 받쳐주는 화음
    if (s === 0 || s === 3 || s === 4) tone(100, nextTime, 0.16, 'sine', 0.5, bgmG, 38);        // 쿵 쿵-쿵
    if (s === 2 || s === 6) noise(nextTime, 0.1, 1800, 0.14, bgmG, 0.9);                         // 짝(스네어)
    if (s % 2 === 1) noise(nextTime, 0.03, 8000, 0.04, bgmG, 2);                                 // 하이햇
    if (s === 0 && bar % 4 === 0) { bell(nf('D7'), nextTime, 0.3, 0.07, bgmG); bell(nf('A6'), nextTime + STEP * 0.5, 0.3, 0.06, bgmG); }
    nextTime += STEP; step++;
  }
  function startSynth() {
    if (bgmPlaying || !ensure()) return;
    bgmPlaying = true; pickSong(); nextTime = ctx.currentTime + 0.1;
    bgmTimer = setInterval(schedule, 120);
  }
  function stopSynth() { bgmPlaying = false; clearInterval(bgmTimer); }

  // 파일 BGM (assets/audio/bgm.mp3 가 있으면 우선 사용)
  function probeFile() {
    try {
      const a = new Audio('assets/audio/bgm.mp3'); a.loop = true; a.volume = 0.5; a.preload = 'auto';
      a.addEventListener('canplaythrough', () => { fileOk = true; fileAudio = a; if (st.music && started) { stopSynth(); a.play().catch(() => { }); } }, { once: true });
      a.addEventListener('error', () => { fileOk = false; }, { once: true });
    } catch (e) { }
  }

  let started = false;
  function startMusic() {
    started = true; if (!st.music) return; ensure();
    if (fileOk && fileAudio) fileAudio.play().catch(() => { }); else startSynth();
  }
  function stopMusic() { stopSynth(); if (fileAudio) fileAudio.pause(); }
  function setMusic(on) { st.music = on; if (on) startMusic(); else stopMusic(); }

  // ---- 음성 (TTS) ----
  let koVoice = null, enVoice = null;
  function pickVoice() {
    if (!('speechSynthesis' in window)) return;
    const vs = speechSynthesis.getVoices();
    koVoice = vs.find(v => /ko[-_]KR/i.test(v.lang) && /(yuna|sunhi|heami|seoyeon|google)/i.test(v.name)) || vs.find(v => /^ko/i.test(v.lang)) || null;
    enVoice = vs.find(v => /en[-_]US/i.test(v.lang) && /(samantha|ava|allison|zira|aria|jenny|google)/i.test(v.name)) || vs.find(v => /en[-_]US/i.test(v.lang)) || vs.find(v => /^en/i.test(v.lang)) || null;
  }
  if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
  let duckT = null;
  const duckTo = (hi, t = 0.1) => { if (bgmG) bgmG.gain.setTargetAtTime((hi ? 0.22 : 0.07) * musVol, ctx.currentTime, t); if (fileAudio) fileAudio.volume = (hi ? 0.5 : 0.15) * musVol; };
  // lang: 'ko-KR' | 'en-US'
  function speak(text, pitch = 1.25, rate = 0.9, onend, lang = 'ko-KR') {
    if (!st.sfx || !('speechSynthesis' in window)) { onend && setTimeout(onend, 800); return; }
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      const v = lang === 'en-US' ? enVoice : koVoice;
      u.lang = lang; if (v) u.voice = v; u.pitch = pitch; u.rate = rate; u.volume = sfxVol;
      u.onstart = () => { duckTo(false); clearTimeout(duckT); duckT = setTimeout(() => duckTo(true), 8000); };
      u.onend = u.onerror = () => { clearTimeout(duckT); duckTo(true); onend && onend(); };
      speechSynthesis.speak(u);
    } catch (e) { onend && setTimeout(onend, 500); }
  }
  // 어른용 설정: 음악 음량 m, 효과음·목소리 음량 s (0~1)
  function setVol(m, s) {
    musVol = Math.max(0, Math.min(1, m)); sfxVol = Math.max(0, Math.min(1, s));
    if (ctx) { bgmG.gain.setTargetAtTime(0.22 * musVol, ctx.currentTime, 0.05); sfxG.gain.setTargetAtTime(0.7 * sfxVol, ctx.currentTime, 0.05); voiceG.gain.setTargetAtTime(sfxVol, ctx.currentTime, 0.05); }
    if (fileAudio) fileAudio.volume = 0.5 * musVol;
  }

  // ---- 녹음된 목소리 (로미 대사 등): 미리 읽어 두었다가 바로 재생 ----
  const voiceBuf = {}; let voiceLoading = false;
  function loadVoices(list) { // list: {key: url}
    if (voiceLoading || !ensure()) return; voiceLoading = true;
    Object.entries(list).forEach(([k, url]) => {
      fetch(url).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => new Promise((ok, no) => ctx.decodeAudioData(b, ok, no)))
        .then(buf => { voiceBuf[k] = buf; }).catch(() => { });
    });
  }
  // 재생에 성공하면 true (파일이 없으면 false → 호출한 쪽에서 기계음으로 대신해요)
  function playVoice(key, onend) {
    if (!st.sfx || !voiceBuf[key] || !ensure()) return false;
    try {
      const s = ctx.createBufferSource(); s.buffer = voiceBuf[key]; s.connect(voiceG);
      duckTo(false, 0.05);
      s.onended = () => { duckTo(true, 0.15); onend && onend(); };
      try { speechSynthesis.cancel(); } catch (e) { }
      s.start(); return true;
    } catch (e) { return false; }
  }
  const voiceDur = k => voiceBuf[k] ? voiceBuf[k].duration : 0;

  function play(name, ...a) { if (!st.sfx) return; if (!ensure()) return; try { fx[name](...a); } catch (e) { } }
  function unlock() { ensure(); try { if ('speechSynthesis' in window) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } } catch (e) { } }

  // ---- 구구단 노래용: 단마다 다른 조·빠르기·화음의 반주 + 멜로디 음 + 말 한마디씩 ----
  // 코드(화음): 으뜸음(root)에서 몇 반음 떨어졌는지로 적어요 (장3화음)
  const CH = { I: [0, 4, 7], vi: [-3, 0, 4], IV: [-7, -3, 0], V: [-5, -1, 2], ii: [-10, -7, -3] };
  const SF = s => 440 * Math.pow(2, s / 12); // A4=0 반음
  let song = null, beatTimer = null, beatNext = 0, beatStep = 0, barT = 0, beatOn = false;
  function stopBeat() { beatOn = false; clearInterval(beatTimer); beatTimer = null; }
  // o: {bpm, root(A4 기준 반음), prog:['I','vi','IV','V'], kit:'pop'|'march'|'soft'}
  function startSong(o) {
    if (!st.sfx || !ensure()) return; stopBeat();
    song = Object.assign({ bpm: 100, root: -9, prog: ['I', 'vi', 'IV', 'V'], kit: 'pop' }, o);
    beatOn = true; beatStep = 0; beatNext = ctx.currentTime + 0.12; barT = beatNext;
    beatTimer = setInterval(() => {
      if (!beatOn) return; const stp = 60 / song.bpm / 2;
      while (beatNext < ctx.currentTime + 0.3) {
        const s = beatStep % 8, bar = Math.floor(beatStep / 8), t = beatNext, ch = CH[song.prog[bar % song.prog.length]], R = song.root;
        if (s === 0) barT = t;
        if (s === 0 || s === 4 || (song.kit === 'march' && (s === 2 || s === 6))) tone(100, t, 0.14, 'sine', 0.3, sfxG, 42);
        if (s === 2 || s === 6) noise(t, 0.07, 2200, song.kit === 'soft' ? 0.06 : 0.1, sfxG, 1.2);
        if (s % 2 === 1 && song.kit !== 'soft') noise(t, 0.03, 7500, 0.04, sfxG, 2);
        if (s === 0 || s === 4) tone(SF(R + ch[0] - 12 + (ch[0] > 3 ? -12 : 0)), t, 0.34, 'triangle', 0.2, sfxG);
        if (s === 3 || s === 7) tone(SF(R + ch[0]), t, 0.16, 'triangle', 0.09, sfxG);
        if (s % 2 === 0) tone(SF(R + ch[1 + (s / 2) % 2] + 12), t, 0.3, 'sine', 0.07, sfxG); // 화음을 쪼갠 반짝 소리
        beatNext += stp; beatStep++;
      }
    }, 80);
  }
  // 다음 마디(4박)가 시작할 때까지 남은 시간(ms) — 가사를 박자에 딱 맞춰 시작하려고 써요
  function nextBarMs() {
    if (!beatOn || !ctx) return 0; const L = 60 / song.bpm * 4; let t = barT; while (t < ctx.currentTime + 0.12) t += L; return Math.round((t - ctx.currentTime) * 1000);
  }
  const beatMs = () => song ? 60000 / song.bpm : 600;
  // 멜로디 음: 으뜸음 기준 반음 수, 높은 옥타브의 맑은 종소리 + 부드러운 받침
  function songNote(semi, dur = 0.5, vol = 0.34) {
    if (!st.sfx || !ensure() || !song) return; try { const t = ctx.currentTime, f = SF(song.root + semi + 12); bell(f, t, dur, vol); tone(f / 2, t, dur * 0.7, 'triangle', vol * 0.22, sfxG); } catch (e) { }
  }
  // 노래 중 말 한 마디: 목소리 높낮이로 멜로디 느낌을 내요 (음악 줄이기·끝 알림 없이 바로 재생)
  function word(text, pitch = 1.2, rate = 1, lang = 'ko-KR') {
    if (!st.sfx || !('speechSynthesis' in window)) return;
    try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text), v = koVoice; u.lang = lang; if (v) u.voice = v; u.pitch = Math.max(.1, Math.min(2, pitch)); u.rate = rate; u.volume = sfxVol; speechSynthesis.speak(u); } catch (e) { }
  }
  const hush = on => { try { duckTo(!on, 0.2); } catch (e) { } };  return { st, startSong, stopBeat, nextBarMs, beatMs, songNote, word, hush, play, speak, setVol, setSong, setCarols, playCarol, loadVoices, playVoice, voiceDur, startMusic, stopMusic, setMusic, unlock, probeFile, setSfx(v) { st.sfx = v; if (!v && 'speechSynthesis' in window) speechSynthesis.cancel(); } };
})();
