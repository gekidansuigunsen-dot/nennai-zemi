/* 年内入試攻略まるごとゼミ：ホーム画面アプリ（PWA）用の service worker
   ページ・CSS・JS・画像は一切ためない（いつもサーバーから最新を取る）。
   電波がなくてページが開けないときだけ、/offline の案内ページを出す。
   新着記事の通知（push）を受けて表示し、押されたらその記事を開く。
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

/* 新着記事の通知 */
self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data ? e.data.text() : '' }; }
  var url = typeof d.url === 'string' && d.url.indexOf(self.location.origin + '/') === 0 ? d.url
    : (typeof d.url === 'string' && /^https:\/\/nennainyushi\.com\//.test(d.url) ? d.url : '/');
  e.waitUntil(self.registration.showNotification(d.title || '年内入試攻略まるごとゼミ', {
    body: d.body || '', icon: '/img/pwa/icon-192.png', badge: '/img/pwa/icon-192.png',
    tag: d.tag || 'nz-new', data: { url: url }
  }));
});

self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || '/';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) {
    for (var i = 0; i < cs.length; i++) {
      var c = cs[i];
      if ('focus' in c) { return (c.navigate ? c.navigate(url).catch(function () {}) : Promise.resolve()).then(function () { return c.focus(); }); }
    }
    return self.clients.openWindow(url);
  }));
});
