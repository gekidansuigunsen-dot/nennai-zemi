/* 記事・学部ページの下に、トップと同じタブバーを出す（押すとトップの各タブのURLへ） */
(function () {
  var ls = document.createElement('script'); ls.src = '/line.js'; document.head.appendChild(ls);
  var cq = document.createElement('script'); cq.src = '/bot/chat.js?v=1'; cq.defer = true; document.head.appendChild(cq); /* サイトに質問する */
  if (document.querySelector('.tabbar')) return;
  var p = location.pathname.replace(/\.html$/, '').replace(/\/index$/, '/');
  var cur = (p.indexOf('/gakubu/') === 0 || p.indexOf('/kw/') === 0) ? 'gakubu'
    : (p === '/shindan' || p.indexOf('/kekka/') === 0) ? 'shindan'
    : (p === '/tebiki' || p.indexOf('/hondana') === 0) ? 'tokuten'
    : (p === '/about' || p === '/privacy') ? '' : 'read';
  var PATH = { home: '/', read: '/kiji', gakubu: '/asobu', tokuten: '/tokuten', shindan: '/shindan-annai' };
  var T = [
    ['home', 'ホーム', '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>'],
    ['read', '記事', '<path d="M12 6.5C10 5 7 4.5 3 5v14c4-.5 7 0 9 1.5 2-1.5 5-2 9-1.5V5c-4-.5-7 0-9 1.5zM12 6.5V20"/>'],
    ['gakubu', '遊ぶ', '<path d="M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4z"/><path d="M8.5 8.5h.01M15.5 8.5h.01M12 12h.01M8.5 15.5h.01M15.5 15.5h.01" stroke-width="2.6"/>'],
    ['tokuten', '無料特典', '<path d="M20 12v9H4v-9M2 7h20v5H2zM12 21V7M12 7C10 3 6 3 7 6c.5 1 5 1 5 1zm0 0c2-4 6-4 5-1-.5 1-5 1-5 1z"/>'],
    ['shindan', '診断', '<path d="M9 11l2 2 4-4"/><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 17h8"/>']
  ];
  var css = '.nz-tabbar{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(10px + env(safe-area-inset-bottom,0px));z-index:50;width:min(calc(100% - 20px),460px);display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:2px;padding:6px;border-radius:999px;background:rgba(255,255,255,.78);-webkit-backdrop-filter:blur(20px) saturate(1.6);backdrop-filter:blur(20px) saturate(1.6);border:1px solid rgba(255,255,255,.9);box-shadow:0 10px 30px -8px rgba(20,40,80,.35),inset 0 1px 0 rgba(255,255,255,.9);font-family:"Zen Kaku Gothic New","Hiragino Sans","Noto Sans JP",sans-serif;transition:transform .3s ease,opacity .3s ease}'
    + '.nz-tabbar a{display:flex;flex-direction:column;align-items:center;gap:2px;padding:7px 0 6px;border-radius:999px;font-size:10px;font-weight:700;letter-spacing:0;white-space:nowrap;line-height:1.3;color:#2a2f3a;text-decoration:none;-webkit-tap-highlight-color:transparent}'
    + '.nz-tabbar svg{width:24px;height:24px;stroke:currentColor;fill:none;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}'
    + '.nz-tabbar a.on{background:rgba(20,23,31,.09)}.nz-tabbar a.on svg{fill:rgba(20,23,31,.9);stroke:rgba(20,23,31,.9)}'
        + 'body{padding-bottom:calc(84px + env(safe-area-inset-bottom,0px))}'
    // PC：下の浮きタブを、左下の縦の柱にする（記事の本文の左の余白に置く）
    + '@media (min-width:1280px){.nz-tabbar{left:20px;bottom:20px;transform:none;width:92px;grid-template-columns:minmax(0,1fr);gap:4px;padding:8px;border-radius:28px}.nz-tabbar a{padding:10px 2px 8px;border-radius:20px;font-size:10.5px}.nz-tabbar a:hover{background:rgba(20,23,31,.06)}body{padding-bottom:0}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var nav = document.createElement('nav');
  nav.className = 'nz-tabbar'; nav.setAttribute('aria-label', 'メインメニュー');
  nav.innerHTML = T.map(function (t) {
    return '<a href="' + PATH[t[0]] + '"' + (t[0] === cur ? ' class="on" aria-current="page"' : '') + '><svg viewBox="0 0 24 24" aria-hidden="true">' + t[2] + '</svg>' + t[1] + '</a>';
  }).join('');
  document.body.appendChild(nav);
})();

/* iPhoneで小さすぎる文字（12px未満）を12.5pxに引き上げる（図の中の文字は除く） */
(function () {
  function fix() {
    var els = document.querySelectorAll('body p, body li, body span, body small, body figcaption, body a, body i, body b, body em, body time, body dd, body dt, body div, body footer');
    for (var i = 0; i < els.length; i++) {
      var e = els[i];
      if (e.closest('svg') || e.closest('.nz-tabbar')) continue;
      var t = '';
      for (var n = e.firstChild; n; n = n.nextSibling) if (n.nodeType === 3) t += n.textContent.trim();
      if (t.length < 4) continue;
      if (parseFloat(getComputedStyle(e).fontSize) < 12) e.style.fontSize = '12.5px';
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fix); else fix();
})();

/* 2026-12-10 目次などのページ内リンク：同じ # をもう一度押すとブラウザは動かないので、自分でその見出しへ動かす */
(function () {
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented) return;
    var id = decodeURIComponent(a.getAttribute('href').slice(1)); if (!id) return;
    var t = document.getElementById(id); if (!t) return;
    e.preventDefault();
    t.scrollIntoView({ behavior: 'smooth', block: 'start' });
    try { history.replaceState(null, '', '#' + id); } catch (er) {}
  });
})();
