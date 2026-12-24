// 오프라인에서도 열리도록 파일을 저장해 두는 서비스워커
const V = 'tp-hangul-v32';
const IDS = ['diana', 'hachu', 'aurora', 'baro', 'aza', 'chacha', 'lala', 'joa', 'bangeul', 'mideo', 'kkurae', 'nana', 'soljji', 'sasha', 'posil', 'malang', 'bitna', 'chorong', 'ppanjjak', 'sapun', 'areum', 'pponi', 'hachu2', 'lemon', 'cherry', 'lime', 'muse', 'diva', 'ssong', 'aria', 'arthur', 'nangnang', 'nyang', 'polzzak', 'sigoreu', 'cody', 'ingging', 'angang', 'bbabam', 'pangpang', 'tiki', 'takka'];
const EX = ["ca01", "ca06", "ca07", "ca08", "ca09", "ca10", "ca11", "ca12", "ca13", "ca14", "ca15", "ca16", "ca17", "ca18", "ca19", "ca20", "ca21", "ca22", "ca23", "ca24", "ca25", "ca26", "ca27", "ca28", "ca29", "ca30", "ca31", "ca32", "ca33", "ca34", "ca35", "ca36", "ca37", "ca38", "ca39", "ca40", "ca41", "ca42", "ca43", "ca44", "ca45", "ba01", "ba05", "ba06", "ba07", "ba08", "ba09", "ba10", "ba11", "ba12", "ba13", "ba14", "ba15", "ba16", "ba17", "ba18", "ba19", "ba20", "al01", "al05", "al06", "al07", "al08", "al09", "al10", "al11", "al12", "al13", "al14", "al15", "al16", "al17", "al18", "al19", "al20", "sa01", "sa05", "sa06", "sa07", "sa08", "sa09", "sa10", "sa11", "sa12", "sa13", "sa14", "sa15", "sa16", "sa17", "sa18", "sa19", "sa20", "sa21", "sa22", "sh01", "sh05", "sh07", "sh08", "sh09", "sh10", "sh11", "sh12", "sh13", "sh14", "sh15", "sh16", "sh17", "sh18", "sh19", "sh20", "sh21", "sh22", "sh23", "sh24", "pr01", "pr06", "pr07", "pr08", "pr09", "pr10", "pr11", "pr12", "pr13", "pr14", "pr15", "pr16", "pr17", "pr18", "pr19", "pr20", "pr21"];
const MOVIE = ['romi', 'kite', 'belita', 'ahijo', 'sora', 'bangul', 'challang', 'leviers'];
const CORE = ['./', 'index.html', 'style.css', 'data.js', 'data2.js', 'data3.js', 'audio.js', 'art.js', 'app.js', 'kit.js', 'gugu.js', 'song.js', 'sticker.js', 'visit.js', 'reward.js', 'wordgame.js', 'balloon.js', 'calc.js', 'magic.js', 'friend.js', 'xmas.js', 'xmas.css', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-180.png']
  .concat(['good', 'wow', 'best', 'clap', 'cheer', 'ok', 'can', 'hello', 'thanks', 'hachu'].map(k => 'romi_' + k).map(i => 'assets/audio/voice/' + i + '.wav'), IDS.map(i => 'assets/img/' + i + '.png'), MOVIE.map(i => 'assets/img/movie/' + i + '.jpg'), EX.map(i => 'assets/img/ex/' + i + '.webp'));
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => Promise.allSettled(CORE.map(u => c.add(u)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// 네트워크 우선 → 실패하면 저장본 (파일을 업데이트하면 바로 반영돼요)
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  // cache:'no-cache' → 브라우저 캐시(최대 10분)를 건너뛰고 항상 새 파일 확인
  e.respondWith(fetch(r, { cache: 'no-cache' }).then(res => { if (res.ok && new URL(r.url).origin === location.origin) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); } return res; }).catch(() => caches.match(r)));
});

// v31 풍선




