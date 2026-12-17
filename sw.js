const CACHE_NAME = 'brickifm-v28';
const ASSETS = [
  './',
  './index.html',
  './install.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

// 설치: 핵심 파일 캐시
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

// 활성화: 이전 캐시 정리
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// fetch 핸들러 (Chrome PWA 설치 필수 조건)
self.addEventListener('fetch', (e) => {
  // http/https만 처리 (chrome-extension 등 제외)
  if (!e.request.url.startsWith('http')) return;
  // Firebase 등 API 요청은 캐시하지 않고 네트워크로
  if (e.request.url.includes('firestore') ||
      e.request.url.includes('googleapis') ||
      e.request.url.includes('firebasestorage') ||
      e.request.url.includes('gstatic') ||
      e.request.url.includes('cloudfunctions')) {
    return;
  }

  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res.ok && e.request.method === 'GET') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(e.request, clone));
        }
        return res;
      })
      .catch(() => {
        return caches.match(e.request);
      })
  );
});
