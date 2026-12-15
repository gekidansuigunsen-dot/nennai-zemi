/* 「ホーム画面に追加」の案内（スマホだけ）
   - すでにホーム画面のアプリとして開いている人には出さない
   - 2ページ目を見たあと（1ページ目でも20秒読んだら）、下に小さく出す。1回の訪問で1度だけ。閉じたら14日出さない
   - iPhoneのSafari：共有→「ホーム画面に追加」の手順を出す
   - Android（Chromeなど）：「追加する」ボタンで、ブラウザの追加画面を開く
   - LINE・Instagram・Threadsなどアプリの中のブラウザ：追加できないので「Safari（ブラウザ）で開く」案内
   - URLに ?a2hs=1 をつけると、確認用にすぐ出す
   - 新着記事の通知：ホーム画面のアプリとして開いている人（iPhoneはここだけ届く）と、Android・PCのブラウザの人に
     「通知を受け取る」を出す。押して許可したときだけ、通知の宛先（ブラウザが作るもの）を登録する
   ?a2hs=push で通知の案内を確認用にすぐ出す
   案内そのものは何も記録・送信しない（ブラウザ内に回数と閉じた日だけ残す） */
(function () {
  if (window.__nzA2hs) return; window.__nzA2hs = 1;
  var ua = navigator.userAgent || '';
  var fq = (location.search.match(/[?&]a2hs=(1|push)/) || [])[1];
  var force = !!fq;
  var standalone = navigator.standalone === true || (window.matchMedia && matchMedia('(display-mode: standalone)').matches);
  if (/^\/(stats|offline)/.test(location.pathname)) return;
  var ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var android = /Android/.test(ua);

  var LS = window.localStorage, SS = window.sessionStorage;
  function get(s, k) { try { return s.getItem(k); } catch (e) { return null; } }
  function set(s, k, v) { try { s.setItem(k, v); } catch (e) {} }

  var line = /\bLine\//i.test(ua);
  var inapp = line || /Instagram|FBAN|FBAV|FB_IAB|Barcelona|Twitter|TikTok|musical_ly|Bytedance|MicroMessenger|KAKAOTALK|YJApp/i.test(ua)
    || (ios && !/Safari\//.test(ua)) /* iPhoneのアプリ内ブラウザは Safari の印がない */
    || (android && /; wv\)/.test(ua));
  var LS0 = window.localStorage;
  function until(k) { try { return +(LS0.getItem(k) || 0); } catch (e) { return 0; } }
  var canPush = !inapp && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window
    && Notification.permission === 'default' && (standalone || !ios);
  var mode;
  if (fq === 'push') mode = 'push';
  else if (fq === '1') mode = inapp ? 'inapp' : ios ? 'ios' : 'android';
  else if (standalone) mode = canPush && until('nz_push_until') < Date.now() ? 'push' : null;
  else if (inapp) mode = (ios || android) && until('nz_a2hs_until') < Date.now() ? 'inapp' : null;
  else if ((ios || android) && until('nz_a2hs_until') < Date.now()) mode = ios ? 'ios' : 'android';
  else mode = canPush && until('nz_push_until') < Date.now() ? 'push' : null; /* PC、または追加の案内を閉じたAndroid */
  if (!mode) return;
  var API = location.hostname === 'nennainyushi.com' ? 'https://nennai-zemi.pages.dev/api/push/' : '/api/push/';

  /* Android：ブラウザが「追加できます」と知らせてきたときだけボタンを出す */
  var deferred = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; });
  window.addEventListener('appinstalled', function () { set(LS, 'nz_a2hs_until', '9999999999999'); hide(); });

  if (!force) {
    if (get(SS, 'nz_a2hs_shown')) return;
    var n = +(get(SS, 'nz_a2hs_pv') || 0) + 1; set(SS, 'nz_a2hs_pv', String(n));
  }
  /* いつ出すか：ホーム画面のアプリで開いた人には、最初のページで4秒後（自分で追加した人なので早めに）。
     ほかは2ページ目なら6秒後、1ページ目でも20秒読んでいたら（トップはタブを切りかえてもページが変わらないため） */
  var wait = force ? 300 : standalone ? 4000 : n >= 2 ? 6000 : 20000;

  var MIN = '"Shippori Mincho","Hiragino Mincho ProN","Yu Mincho",serif';
  var css = '.nz-a2{position:fixed;left:50%;bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:60;width:min(calc(100% - 20px),460px);box-sizing:border-box;'
    + 'transform:translate(-50%,16px);opacity:0;transition:transform .45s cubic-bezier(.2,.8,.2,1),opacity .45s ease;'
    + 'display:grid;grid-template-columns:48px 1fr;gap:4px 12px;align-items:start;padding:14px 40px 14px 14px;border-radius:20px;'
    + 'background:rgba(255,255,255,.82);-webkit-backdrop-filter:blur(20px) saturate(1.6);backdrop-filter:blur(20px) saturate(1.6);'
    + 'border:1px solid rgba(255,255,255,.95);box-shadow:0 14px 34px -10px rgba(20,40,80,.38),inset 0 1px 0 rgba(255,255,255,.9);color:#111;'
    + 'font-family:"Zen Kaku Gothic New","Hiragino Sans","Noto Sans JP",sans-serif}'
    + '.nz-a2.on{transform:translate(-50%,0);opacity:1}'
    + '.nz-a2 img{grid-row:span 2;width:48px;height:48px;border-radius:12px;box-shadow:0 4px 10px -4px rgba(20,40,80,.4)}'
    + '.nz-a2 b{display:block;font-family:' + MIN + ';font-weight:600;font-size:15px;line-height:1.5;letter-spacing:.02em}'
    + '.nz-a2 b mark{background:linear-gradient(transparent 60%,#ffe14a 60%,#ffe14a 92%,transparent 92%);color:inherit}'
    + '.nz-a2 p{margin:0;font-size:12px;line-height:1.7;color:#333}'
    + '.nz-a2 p i{font-style:normal;display:inline-flex;vertical-align:-3px;margin:0 1px}'
    + '.nz-a2 p i svg{width:16px;height:16px;stroke:#111;fill:none;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}'
    + '.nz-a2 .go{grid-column:2;justify-self:start;margin-top:6px;font:inherit;font-size:13px;font-weight:700;padding:8px 18px;border-radius:999px;border:1.5px solid #111;background:#fff;color:#111;text-decoration:none}'
    + '.nz-a2 .x{position:absolute;top:6px;right:6px;width:32px;height:32px;border:0;border-radius:50%;background:transparent;color:#555;font-size:20px;line-height:32px;padding:0;cursor:pointer}'
    + '@media (min-width:1024px){.nz-a2{bottom:24px}}'
    + '@media (prefers-reduced-motion:reduce){.nz-a2{transition:none}}';

  var SHARE = '<i aria-label="共有"><svg viewBox="0 0 24 24"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11H5v10h14V11h-1"/></svg></i>';
  var body;
  if (mode === 'push') {
    body = '<b>新しい記事が出たら、<mark>通知</mark>でお知らせします</b>'
      + '<p>総合型選抜9年選手が選んだ記事だけ、ときどき届きます。設定からいつでも止められます。</p>'
      + '<button type="button" class="go">通知を受け取る</button>';
  } else if (mode === 'ios') {
    body = '<b>ホーム画面に追加すると、<mark>アプリ</mark>のように開けます</b>'
      + '<p>共有ボタン' + SHARE + '→「ホーム画面に追加」で完了。共有ボタンは「…」の中にあることも。</p>';
  } else if (mode === 'android') {
    body = '<b>ホーム画面に追加すると、<mark>アプリ</mark>のように開けます</b>'
      + '<p>右上の「︙」→「ホーム画面に追加」でも追加できます。</p>'
      + '<button type="button" class="go" hidden>追加する</button>';
  } else {
    var ext = line ? location.href.replace(/#.*$/, '') + (location.search ? '&' : '?') + 'openExternalBrowser=1' : '';
    body = '<b>このサイトは、ホーム画面に<mark>アプリ</mark>として置けます</b>'
      + (line
        ? '<p>LINEの中では追加できないので、' + (ios ? 'Safari' : 'ブラウザ') + 'で開いてから追加してください。</p><a class="go" href="' + ext.replace(/"/g, '&quot;') + '">' + (ios ? 'Safari' : 'ブラウザ') + 'で開く</a>'
        : '<p>アプリの中では追加できません。右上か右下の「…」から「' + (ios ? 'Safari' : 'ブラウザ') + 'で開く」を選び、そこで追加してください。</p>');
  }

  function key(s) { var p = '='.repeat((4 - s.length % 4) % 4), b = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; }
  function subscribe() {
    return Notification.requestPermission().then(function (perm) {
      if (perm !== 'granted') return 'denied';
      return Promise.all([navigator.serviceWorker.register('/sw.js').then(function () { return navigator.serviceWorker.ready; }),
        fetch(API + 'key').then(function (r) { return r.json(); })])
        .then(function (a) {
          var reg = a[0];
          return reg.pushManager.getSubscription().then(function (old) {
            return old || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key(a[1].key) });
          });
        })
        .then(function (sub) {
          return fetch(API + 'sub', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(sub.toJSON()) });
        })
        .then(function (r) { return r.ok ? 'ok' : 'error'; });
    }).catch(function () { return 'error'; });
  }

  var el;
  function hide() { if (el) { el.classList.remove('on'); setTimeout(function () { if (el && el.parentNode) el.parentNode.removeChild(el); }, 500); } }
  function show() {
    if (el) return;
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    el = document.createElement('aside');
    el.className = 'nz-a2'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'ホーム画面に追加');
    el.innerHTML = '<img src="/img/pwa/apple-touch-icon.png" alt="" width="48" height="48">' + body
      + '<button type="button" class="x" aria-label="閉じる">×</button>';
    document.body.appendChild(el);
    el.querySelector('.x').addEventListener('click', function () {
      set(LS, mode === 'push' ? 'nz_push_until' : 'nz_a2hs_until', String(Date.now() + (mode === 'push' ? 30 : 14) * 864e5)); hide();
    });
    var go = el.querySelector('button.go');
    if (go && mode === 'push') {
      go.addEventListener('click', function () {
        go.disabled = true; go.textContent = 'お待ちください…';
        subscribe().then(function (st) {
          var p = el.querySelector('p');
          if (st === 'ok') { p.textContent = '通知をオンにしました。新しい記事が出たらお知らせします。'; set(LS, 'nz_push_until', '9999999999999'); }
          else if (st === 'denied') { p.textContent = '通知はオフのままです。あとで変えるときは、設定アプリの「通知」から。'; set(LS, 'nz_push_until', '9999999999999'); }
          else { p.textContent = 'うまくいきませんでした。時間をおいて、もう一度ためしてください。'; }
          go.hidden = true; setTimeout(hide, 4000);
        });
      });
    } else if (go) {
      var arm = function () { if (deferred) go.hidden = false; };
      arm(); window.addEventListener('beforeinstallprompt', function () { setTimeout(arm, 0); });
      go.addEventListener('click', function () {
        if (!deferred) return;
        deferred.prompt();
        deferred.userChoice.then(function (r) { if (r && r.outcome === 'accepted') set(LS, 'nz_a2hs_until', '9999999999999'); hide(); });
        deferred = null;
      });
    }
    set(SS, 'nz_a2hs_shown', '1');
    requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('on'); }); });
    /* 2分たったら自動でしまう（次の訪問でまた出る） */
    setTimeout(hide, 120000);
  }

  var start = function () { setTimeout(show, wait); };
  if (document.readyState === 'complete') start(); else window.addEventListener('load', start);
})();
