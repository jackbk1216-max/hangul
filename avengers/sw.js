// 어벤져스 버전 오프라인 저장 (공통 파일은 한 단계 위 폴더에 있어요)
const V = 'tp-avengers-v26';
const CORE = ['./', 'index.html', 'theme.css', 'marvel.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png',
  '../style.css', '../data.js', '../data2.js', '../audio.js', '../art.js', '../app.js', '../kit.js', '../gugu.js', '../song.js', '../sticker.js', '../visit.js', '../reward.js', '../wordgame.js', '../balloon.js','../word.js', '../magic.js', '../friend.js', '../xmas.js', '../xmas.css']
  .concat(['ant', 'aurora', 'diana', 'drax', 'falcon', 'groot', 'hachu', 'hawk', 'helmet', 'hulk', 'hulk_art', 'im_1', 'im_2', 'im_3', 'im_mk3', 'im_mk43', 'im_mk6', 'marvel', 'okoye', 'panther', 'rhodey', 'rocket', 'shuri', 'sp_4', 'sp_asm2', 'sp_bnd', 'sp_fig', 'sp_jump', 'sp_wall', 'spidey', 'starlord', 'strange', 'strange_art', 'th_dw', 'th_eg', 'th_iw', 'th_jp', 'th_lt', 'th_rag', 'tony', 'wasp', 'widow'].map(i => 'assets/hero/' + i + '.jpg'));
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => Promise.allSettled(CORE.map(u => c.add(u)))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// 네트워크 우선(캐시 10분 건너뜀) → 실패하면 저장본
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  e.respondWith(fetch(r, { cache: 'no-cache' }).then(res => { if (res.ok && new URL(r.url).origin === location.origin) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); } return res; }).catch(() => caches.match(r)));
});




