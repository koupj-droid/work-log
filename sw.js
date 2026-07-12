// Café Timesheet Service Worker
// インストール可能化＋簡易オフライン対応（GAS送信=POSTには一切干渉しない）
const CACHE = 'cafe-timesheet-v1';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  // POST（日報送信など）はそのまま通す
  if (req.method !== 'GET') return;
  // ページ遷移: ネット優先、オフライン時はキャッシュしたindexを表示
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).catch(() => caches.match('./index.html')));
    return;
  }
  // その他の同一オリジン静的ファイル: キャッシュ優先
  e.respondWith(caches.match(req).then((cached) => cached || fetch(req)));
});
