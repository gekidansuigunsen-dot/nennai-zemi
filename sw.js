/* 年内入試攻略まるごとゼミ：ホーム画面アプリ（PWA）用の service worker
   ページ・CSS・JS・画像は一切ためない（いつもサーバーから最新を取る）。
   電波がなくてページが開けないときだけ、/offline の案内ページを出す。
   このファイルを変えたら、Cloudflare のキャッシュを消す（Purge）こと。 */
var OFF = '/offline', C = 'nz-offline-1';

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(C).then(function (c) {
    return fetch(OFF, { cache: 'reload' }).then(function (r) {
      if (!r.ok) return;
      return r.text().then(function (t) {
        return c.put(OFF, new Response(t, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }));
      });
    });
  }).catch(function () {}));
  self.skipWaiting();
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== C; }).map(function (k) { return caches.delete(k); }));
  }).then(function () {
    return self.registration.navigationPreload ? self.registration.navigationPreload.enable() : null;
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  if (e.request.mode !== 'navigate') return; /* 画像やCSSなどには手を出さない */
  e.respondWith(Promise.resolve(e.preloadResponse).then(function (p) {
    return p || fetch(e.request);
  }).catch(function () {
    return caches.match(OFF).then(function (r) {
      return r || new Response('オフラインです', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    });
  }));
});
