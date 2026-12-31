/* Echo Studio Service Worker · 离线缓存（仅在 https 环境注册） */
const CACHE = 'echo-studio-v1';
const CORE = [
  './',
  'index.html',
  'manifest.json',
  'css/style.css',
  'js/core.js',
  'js/data.js',
  'js/tips.js',
  'js/vocab.js',
  'js/cloud.js',
  'js/app.js',
  'icons/icon-192.png',
  'icons/icon-512.png',
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

/* 缓存优先，网络回填（词书数据 js/dicts/* 按需缓存，实现离线练词） */
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;          // 不缓存跨域请求（如云端同步）
  e.respondWith(
    caches.match(req).then(hit => {
      const fetchAndCache = fetch(req).then(r => {
        if (r.ok) {
          const copy = r.clone();
          caches.open(CACHE).then(c => c.put(req, copy));
        }
        return r;
      }).catch(() => hit);
      return hit || fetchAndCache;
    })
  );
});
