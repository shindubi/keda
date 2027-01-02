/* KEDA 서비스 워커 — 네트워크 우선, 오프라인이면 캐시로 응답
   GitHub Pages 서브패스(/keda/)에서도 동작하도록 모든 경로는 상대 경로다. */
var CACHE = 'keda-pwa-v10';
var SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];
var MAX_ENTRIES = 120;
var MAX_BYTES = 2 * 1024 * 1024;

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return c.addAll(SHELL);
    }).catch(function () { /* 일부 파일이 없어도 설치는 계속 */ })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        return (k !== CACHE && k.indexOf('keda-pwa-') === 0) ? caches.delete(k) : null;
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

function cacheable(url) {
  /* 동영상·음성 같은 큰 미디어는 캐시하지 않는다 */
  return !/\.(mp4|webm|mov|m4v|mp3|m4a|wav|ogg|flac)$/i.test(url.pathname);
}

function save(cache, key, res) {
  var len = parseInt(res.headers.get('content-length') || '0', 10);
  if (len > MAX_BYTES) return;
  cache.put(key, res).then(function () {
    return cache.keys();
  }).then(function (keys) {
    if (keys.length > MAX_ENTRIES) {
      return Promise.all(keys.slice(0, keys.length - MAX_ENTRIES).map(function (k) {
        return cache.delete(k);
      }));
    }
  }).catch(function () {});
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return;      /* 구글 폰트 등 외부 요청은 그대로 */
  if (req.headers.has('range')) return;                 /* 미디어 구간 요청은 그대로 */

  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { save(c, 'index.html', copy); });
        }
        return res;
      }).catch(function () {
        return caches.match(req, { ignoreSearch: true }).then(function (m) {
          return m || caches.match('index.html') || caches.match('./index.html');
        });
      })
    );
    return;
  }

  e.respondWith(
    fetch(req).then(function (res) {
      if (res && res.ok && res.status === 200 && cacheable(url)) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { save(c, req, copy); });
      }
      return res;
    }).catch(function () {
      return caches.match(req, { ignoreSearch: true }).then(function (m) {
        return m || new Response('', { status: 504, statusText: 'Offline' });
      });
    })
  );
});
