// 오프라인에서도 열리도록 파일을 저장해 두는 서비스워커
const V = 'tp-hangul-v2';
const IDS = ['diana', 'hachu', 'aurora', 'baro', 'aza', 'chacha', 'lala', 'joa', 'bangeul', 'mideo', 'kkurae', 'nana', 'soljji', 'sasha', 'posil', 'malang', 'bitna', 'chorong', 'ppanjjak', 'sapun', 'areum', 'pponi'];
const MOVIE = ['romi', 'kite', 'belita', 'ahijo', 'sora', 'bangul', 'challang', 'leviers'];
const CORE = ['./', 'index.html', 'style.css', 'data.js', 'audio.js', 'art.js', 'app.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-180.png']
  .concat(IDS.map(i => 'assets/img/' + i + '.png'), MOVIE.map(i => 'assets/img/movie/' + i + '.jpg'));
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => Promise.allSettled(CORE.map(u => c.add(u)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// 네트워크 우선 → 실패하면 저장본 (파일을 업데이트하면 바로 반영돼요)
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  e.respondWith(fetch(r).then(res => { if (res.ok && new URL(r.url).origin === location.origin) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); } return res; }).catch(() => caches.match(r)));
});
