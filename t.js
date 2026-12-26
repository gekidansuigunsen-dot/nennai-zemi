/* アクセス計測（Cookieなし・個人を特定する情報なし）
   記録するもの：見たページ（URLと見出し）、来た元のサイト名、スマホかPCか、画面に表示していた秒数、
   ホーム画面のアプリから開いたか、この端末で前にも来たことがあるか（端末に残すのは番号ではなく「来た」印だけ）、
   LINE・相談ボタンや「次に読むなら」などサイト内の案内リンクを押したこと、トップで開いたタブ、
   無料相談の予約が終わったこと（入力した名前やメールアドレスは記録しない）。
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
  var sid, entry = 0;
  try { sid = sessionStorage.getItem('nz_sid'); if (!sid) { sid = rid(); entry = 1; sessionStorage.setItem('nz_sid', sid); } } catch (e) { sid = rid(); entry = 1; }
  // ホーム画面のアプリ（PWA）から開いたか。アプリで初めて開いたときは 'A'（端末に「開いたことがある」印だけ残す）
  var mode = '';
  try {
    if ((window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true) {
      mode = 'a';
      if (localStorage.getItem('nz_app') !== '1') { mode = 'A'; localStorage.setItem('nz_app', '1'); }
    }
  } catch (e) {}
  // この端末（このブラウザ）で前にも来たことがあるか。番号ではなく「来たことがある」印だけ
  var back = 0;
  // 印は nz_back に置く（nz_seen は「読んだ記事の一覧」で、ここで '1' を書くとホームが空になる事故になった：2026-12-12）
  try {
    var LSs = localStorage.getItem('nz_seen');
    back = (localStorage.getItem('nz_back') === '1' || LSs !== null) ? 1 : 0;
    if (LSs === '1') localStorage.removeItem('nz_seen');
    localStorage.setItem('nz_back', '1');
  } catch (e) {}
  var id = rid(), ref = '';
  try { if (document.referrer) { var r = new URL(document.referrer); if (r.host !== location.host) ref = r.hostname; } } catch (e) {}
  var dev = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) ? 'm' : 'd';
  var URL_ = '/api/hit';

  function send(o, beacon) {
    var body = JSON.stringify(o);
    if (beacon && navigator.sendBeacon) { try { if (navigator.sendBeacon(URL_, body)) return; } catch (e) {} }
    try { fetch(URL_, { method: 'POST', body: body, keepalive: true }).catch(function () {}); } catch (e) {}
  }
  send({ t: 'v', id: id, sid: sid, p: location.pathname, r: ref, d: dev, ti: document.title, m: mode, e: entry, b: back });

  // Android などで「アプリをインストール」が済んだとき
  addEventListener('appinstalled', function () { send({ t: 'c', id: id, sid: sid, p: location.pathname, k: 'inst', g: '' }, true); });

  // LINE・Zoom相談ボタンと、サイト内の案内リンクのクリック
  var TOPTAB = function (el) { var pn = el.closest('.pane'); return pn ? pn.getAttribute('data-tab') : ''; };
  // トップ（アプリ型）はタブごとにURLが変わる（/kiji など）が、押した記録はトップ「/」としてまとめる
  var APP = !!document.querySelector('.pane[data-tab]');
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '', kind = '', target = '';
    var sd = /^(https:\/\/nennainyushi\.com)?\/soudan([?#]|$)/.test(href);
    if (sd || /(^|\/\/)(lin\.ee|line\.me)\//.test(href)) {
      // 相談ページ（/soudan）へのボタンも「相談」に数える
      kind = (sd || a.closest('#soudan,#tk3') || /申し込|相談/.test(a.textContent)) ? 'zoom' : 'line';
      // トップはどこも「/」なので、押した場所（タブ・プロフィール）を残す
      target = a.closest('#profile') ? 'profile' : a.closest('.nz-hb') ? 'hot' : a.closest('.nz-lc') ? 'lead' : a.closest('.pcs') ? 'side' : TOPTAB(a);
    } else {
      if (a.closest('.nz-next')) kind = 'next';
      else if (a.closest('.nz-mid,.nz-hb')) kind = 'mid';
      else if (a.closest('#rank')) kind = 'rank';
      else if (a.closest('.qk2')) kind = 'guide';
      else if (a.closest('#feed')) kind = 'feed';
      else if (a.closest('#fac,#fac2')) kind = 'fac';
      else if (a.closest('.nz-tabbar')) kind = 'tabbar';
      else if (a.closest('.hub .pop')) kind = 'pop';
      else if (a.closest('.hub,.flow')) kind = 'guide';
      else if (a.closest('.pane[data-tab="home"]')) kind = 'guide';
      if (!kind) return;
      var tl = a.getAttribute('data-tab-link');
      if (tl) target = '/#' + tl;
      else { try { var u = new URL(href, location.href); target = u.host === location.host ? (u.pathname + u.hash) : u.hostname; } catch (er) { target = href; } }
    }
    send({ t: 'c', id: id, sid: sid, p: APP ? '/' : location.pathname, k: kind, g: target.slice(0, 200) }, true);
  }, true);

  // 無料相談の予約が終わったとき（soudan.html から呼ばれる）。サーバーが受け取れる種類のうち「tab」を借りて、行き先 soudan-booked で残す
  window.nzTrack = function (name) {
    if (name === 'soudan_booked') send({ t: 'c', id: id, sid: sid, p: location.pathname, k: 'tab', g: 'soudan-booked' }, true);
  };

  // トップ（アプリ型）で開かれたタブ。タブを替えてもページは読み込み直さないので、ここで数える
  var panes = document.querySelectorAll('.pane[data-tab]');
  if (panes.length) {
    var lastTab = '';
    var seeTab = function () {
      var on = document.querySelector('.pane.on[data-tab]');
      var t = on ? on.getAttribute('data-tab') : '';
      if (!t || t === lastTab) return;
      lastTab = t;
      send({ t: 'c', id: id, sid: sid, p: '/', k: 'tab', g: t }, false);
    };
    var mo = new MutationObserver(seeTab);
    for (var i = 0; i < panes.length; i++) mo.observe(panes[i], { attributes: true, attributeFilter: ['class'] });
    seeTab();
  }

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

/* Google アナリティクス 4（測定ID G-DNP8R0SG1R、プロパティ「年内入試攻略まるごとゼミ」）
   表示速度を落とさないよう、ページを読み終えて少したってから読む。
   本番の nennainyushi.com だけで動かし、プレビュー・/stats・計測オフ（/stats/me/ で設定）の端末では読まない。
   トップのタブ切り替え（URLが /kiji などに変わる）は、GA4の拡張計測機能がページビューとして数える。 */
(function () {
  try { if (localStorage.getItem('nz_notrack') === '1') return; } catch (e) {}
  if (location.hostname !== 'nennainyushi.com') return;
  if (/^\/stats(\/|$)/.test(location.pathname)) return;
  var ID = 'G-DNP8R0SG1R';
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };
  gtag('js', new Date());
  gtag('config', ID);
  function load() {
    var s = document.createElement('script');
    s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.appendChild(s);
  }
  function later() { (window.requestIdleCallback || function (f) { setTimeout(f, 1) })(load, { timeout: 3000 }); }
  if (document.readyState === 'complete') setTimeout(later, 1500);
  else addEventListener('load', function () { setTimeout(later, 1500); });
})();

/* Microsoft Clarity（プロジェクト「年内入試攻略まるごとゼミ」、ID zt1djil24a）
   ヒートマップと画面の動きの記録。GA4と同じく、ページを読み終えて少したってから読む。
   本番の nennainyushi.com だけで動かし、プレビュー・/stats・計測オフ（/stats/me/ で設定）の端末では読まない。 */
(function () {
  try { if (localStorage.getItem('nz_notrack') === '1') return; } catch (e) {}
  if (location.hostname !== 'nennainyushi.com') return;
  if (/^\/stats(\/|$)/.test(location.pathname)) return;
  var ID = 'zt1djil24a';
  window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
  function load() {
    var s = document.createElement('script');
    s.async = true; s.src = 'https://www.clarity.ms/tag/' + ID;
    document.head.appendChild(s);
  }
  function later() { (window.requestIdleCallback || function (f) { setTimeout(f, 1) })(load, { timeout: 3000 }); }
  if (document.readyState === 'complete') setTimeout(later, 2000);
  else addEventListener('load', function () { setTimeout(later, 2000); });
})();
