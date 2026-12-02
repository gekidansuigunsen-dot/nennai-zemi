/* アクセス計測（Cookieなし・個人を特定する情報なし）
   記録するもの：見たページ（URLと見出し）、来た元のサイト名、スマホかPCか、画面に表示していた秒数、
   LINE・相談ボタンや「次に読むなら」などサイト内の案内リンクを押したこと。
   タブごとのランダムな番号はタブを閉じると消える。 */
(function () {
  try { if (localStorage.getItem('nz_notrack') === '1') return; } catch (e) {}
  var h = location.hostname;
  if (location.protocol === 'file:' || h === 'localhost' || h === '127.0.0.1' || /\.nennai-zemi\.pages\.dev$/.test(h)) return;
  if (/^\/stats(\/|$)/.test(location.pathname)) return;
  if (!window.crypto || !crypto.getRandomValues) return;

  function rid() {
    var a = new Uint8Array(16), s = '';
    crypto.getRandomValues(a);
    for (var i = 0; i < a.length; i++) s += (a[i] % 36).toString(36);
    return s;
  }
  var sid;
  try { sid = sessionStorage.getItem('nz_sid'); if (!sid) { sid = rid(); sessionStorage.setItem('nz_sid', sid); } } catch (e) { sid = rid(); }
  var id = rid(), ref = '';
  try { if (document.referrer) { var r = new URL(document.referrer); if (r.host !== location.host) ref = r.hostname; } } catch (e) {}
  var dev = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) ? 'm' : 'd';
  var URL_ = '/api/hit';

  function send(o, beacon) {
    var body = JSON.stringify(o);
    if (beacon && navigator.sendBeacon) { try { if (navigator.sendBeacon(URL_, body)) return; } catch (e) {} }
    try { fetch(URL_, { method: 'POST', body: body, keepalive: true }).catch(function () {}); } catch (e) {}
  }
  send({ t: 'v', id: id, sid: sid, p: location.pathname, r: ref, d: dev, ti: document.title });

  // LINE・Zoom相談ボタン、「次に読むなら」「よく読まれている記事」などの案内リンクのクリック
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '', kind = '', target = '';
    if (/(^|\/\/)(lin\.ee|line\.me)\//.test(href)) {
      kind = (a.closest('#soudan') || /申し込|相談/.test(a.textContent)) ? 'zoom' : 'line';
    } else if (a.closest('.nz-next')) { kind = 'next'; }
    else if (a.closest('.nz-mid')) { kind = 'mid'; }
    else if (a.closest('.hub .pop')) { kind = 'pop'; }
    else if (a.closest('.hub')) { kind = 'guide'; }
    if (!kind) return;
    if (kind !== 'line' && kind !== 'zoom') {
      try { var u = new URL(href, location.href); target = u.host === location.host ? (u.pathname + u.hash) : u.hostname; } catch (er) { target = href; }
    }
    send({ t: 'c', id: id, sid: sid, p: location.pathname, k: kind, g: target.slice(0, 200) }, true);
  }, true);

  // どこまで読んだか（ページの何%まで画面に入ったか）
  var depth = 0;
  function measure() {
    var H = document.documentElement.scrollHeight || 1;
    var d = Math.min(100, Math.round((scrollY + innerHeight) / H * 100));
    if (d > depth) depth = d;
  }
  addEventListener('scroll', measure, { passive: true });
  addEventListener('load', measure);

  var acc = 0, start = document.visibilityState === 'hidden' ? 0 : Date.now(), lastSent = -1;
  function stop() { if (start) { acc += Date.now() - start; start = 0; } }
  function flush(beacon) {
    var s = Math.round((acc + (start ? Date.now() - start : 0)) / 1000);
    var key = s + ':' + depth;
    if (key === lastSent) return;
    lastSent = key;
    send({ t: 's', id: id, s: s, dp: depth }, beacon);
  }
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') { stop(); flush(true); }
    else if (!start) { start = Date.now(); }
  });
  addEventListener('pagehide', function () { stop(); flush(true); });
  addEventListener('pageshow', function (e) { if (e.persisted && !start) start = Date.now(); });
  setInterval(function () { if (start) flush(false); }, 30000);
})();
