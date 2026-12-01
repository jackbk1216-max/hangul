// 오프라인에서도 열리도록 파일을 저장해 두는 서비스워커
const V = 'tp-hangul-v7';
const IDS = ['diana', 'hachu', 'aurora', 'baro', 'aza', 'chacha', 'lala', 'joa', 'bangeul', 'mideo', 'kkurae', 'nana', 'soljji', 'sasha', 'posil', 'malang', 'bitna', 'chorong', 'ppanjjak', 'sapun', 'areum', 'pponi', 'hachu2', 'lemon', 'cherry', 'lime', 'muse', 'diva', 'ssong', 'aria', 'arthur', 'nangnang', 'nyang', 'polzzak', 'sigoreu', 'cody', 'ingging', 'angang', 'bbabam', 'pangpang', 'tiki', 'takka'];
const MOVIE = ['romi', 'kite', 'belita', 'ahijo', 'sora', 'bangul', 'challang', 'leviers'];
const CORE = ['./', 'index.html', 'style.css', 'data.js', 'data2.js', 'audio.js', 'art.js', 'app.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-180.png']
  .concat(['good', 'wow', 'best', 'clap', 'cheer', 'ok', 'can', 'hello', 'thanks', 'hachu'].map(k => 'romi_' + k).map(i => 'assets/audio/voice/' + i + '.wav'), IDS.map(i => 'assets/img/' + i + '.png'), MOVIE.map(i => 'assets/img/movie/' + i + '.jpg'));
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
