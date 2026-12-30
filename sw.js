const CACHE_NAME = 'ny-scanner-v2';
const PAGE = '/coin-scanner/coin-scanner.html';
const LIBS = [
  'https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.js',
  'https://cdnjs.cloudflare.com/ajax/libs/hammer.js/2.0.8/hammer.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/chartjs-plugin-zoom/2.0.1/chartjs-plugin-zoom.min.js',
];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll([PAGE, ...LIBS])));
});

// 이전 버전 저장본 정리
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('ny-scanner-') && k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const url = e.request.url;
  if (LIBS.includes(url)) {
    // 라이브러리는 저장본 우선
    e.respondWith(caches.match(url).then(c => c || fetch(e.request)));
  } else if (e.request.mode === 'navigate') {
    // 화면은 항상 최신 우선, 인터넷이 없을 때만 저장본
    e.respondWith(
      fetch(e.request, { cache: 'no-cache' }).catch(() => caches.match(PAGE))
    );
  }
  // 시세 데이터는 건드리지 않음
});
