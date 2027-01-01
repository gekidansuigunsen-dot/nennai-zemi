/* 記事・学部ページの下に、トップと同じタブバーを出す（押すとトップの各タブのURLへ） */
(function () {
  var ls = document.createElement('script'); ls.src = '/line.js?v=pr1'; document.head.appendChild(ls);
  // 押した手ごたえ（ボタンの厚み・沈み・黄色）。トップは index.html から読む
  var pj = document.createElement('script'); pj.src = '/press.js?v=pr1'; document.head.appendChild(pj);
  // 期間限定（2027年3月1日まで）：今年度の受験生への授業の案内。外すときはこの1行を消す
  var kk = document.createElement('script'); kk.src = '/kk.js?v=3'; document.head.appendChild(kk);
  // 出願間近の追尾バナー（慶應通信・社会人入試・締切40日以内の大学別ページ）。外すときはこの1行を消す
  var hb = document.createElement('script'); hb.src = '/hot.js?v=21'; document.head.appendChild(hb);
  // 読む人のための6つの動き（章のしおり・読み終わりの次の記事・要点5枚・表紙が広がる）。トップは index.html から読む
  var nx = document.createElement('script'); nx.src = '/nzx.js?v=x3'; nx.async = true; document.head.appendChild(nx);
  if (document.querySelector('.tabbar')) return;
  var p = location.pathname.replace(/\.html$/, '').replace(/\/index$/, '/');
  // 受験生の5つの段階（知る・選ぶ・書く・話す・深める・もらう・相談する）。トップの下タブ・メニュー・フッターと同じ順・同じ名前
  var cur = (p.indexOf('/gakubu/') === 0 || p === '/shindan' || p.indexOf('/kekka/') === 0 || p.indexOf('/daigaku/') === 0 || p === '/sfc') ? 'gakubu'
    : (p.indexOf('/kw/') === 0 || p.indexOf('/column/') === 0 || p.indexOf('/radio') === 0) ? 'fukameru'
    : (p.indexOf('/gokui/') === 0 || p.indexOf('/giho/') === 0) ? 'kaku'
    : (p === '/tebiki' || p.indexOf('/hondana') === 0 || p === '/soudan') ? 'tokuten'
    : (p === '/about' || p === '/privacy') ? '' : 'shiru';
  var PATH = { shiru: '/shiru', gakubu: '/erabu', kaku: '/kaku', fukameru: '/fukameru', tokuten: '/tokuten' };
  var T = [
    ['shiru', 'はじめて', '<circle cx="12" cy="10" r="6"/><path d="M9.5 19h5M10 22h4M12 4V2"/>'],
    ['gakubu', '学部選び', '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>'],
    ['kaku', '攻略', '<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 7l3 3"/>'],
    ['fukameru', '教養の扉', '<path d="M12 6.5C10 5 7 4.5 3 5v14c4-.5 7 0 9 1.5 2-1.5 5-2 9-1.5V5c-4-.5-7 0-9 1.5zM12 6.5V20"/>'],
    ['tokuten', '無料特典・相談', '<path d="M20 12v9H4v-9M2 7h20v5H2zM12 21V7M12 7C10 3 6 3 7 6c.5 1 5 1 5 1zm0 0c2-4 6-4 5-1-.5 1-5 1-5 1z"/>']
  ];
  var css = '.nz-tabbar{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(10px + env(safe-area-inset-bottom,0px));z-index:50;width:min(calc(100% - 20px),460px);display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:2px;padding:6px;border-radius:999px;background:rgba(255,255,255,.78);-webkit-backdrop-filter:blur(20px) saturate(1.6);backdrop-filter:blur(20px) saturate(1.6);border:1px solid rgba(255,255,255,.9);box-shadow:0 10px 30px -8px rgba(20,40,80,.35),inset 0 1px 0 rgba(255,255,255,.9);font-family:"Zen Kaku Gothic New","Hiragino Sans","Noto Sans JP",sans-serif;transition:transform .3s ease,opacity .3s ease}'
    + '.nz-tabbar a{display:flex;flex-direction:column;align-items:center;gap:2px;padding:7px 0 6px;border-radius:999px;font-size:10px;font-weight:700;letter-spacing:0;white-space:nowrap;line-height:1.3;color:#2a2f3a;text-decoration:none;-webkit-tap-highlight-color:transparent}'
    + '.nz-tabbar svg{width:24px;height:24px;stroke:currentColor;fill:none;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}'
    + '.nz-tabbar a.on{background:rgba(20,23,31,.09)}.nz-tabbar a.on svg{fill:rgba(20,23,31,.9);stroke:rgba(20,23,31,.9)}'
        + 'body{padding-bottom:calc(84px + env(safe-area-inset-bottom,0px))}'
    // PC：下の浮きタブを、左下の縦の柱にする（記事の本文の左の余白に置く）
    + '@media (min-width:1280px){.nz-tabbar{left:20px;bottom:20px;transform:none;width:92px;grid-template-columns:minmax(0,1fr);gap:4px;padding:8px;border-radius:28px}.nz-tabbar a{padding:10px 2px 8px;border-radius:20px;font-size:10.5px}.nz-tabbar a:hover{background:rgba(20,23,31,.06)}body{padding-bottom:0}}';
  css += '@media (max-width:389px){.nz-tabbar a{letter-spacing:-.04em}}';
  // アイコンをやめて文字だけ。いま開いているタブに黄色マーカー（AIっぽさを減らす第1弾）
  css += '.nz-tabbar svg{display:none}.nz-tabbar a{justify-content:center;padding:15px 0;font-family:"Shippori Mincho",serif;font-size:10px;font-weight:600;letter-spacing:-.04em}.nz-tabbar a.on{background:none;text-decoration:underline;text-decoration-color:#ffe45c;text-decoration-thickness:.55em;text-underline-offset:-.3em;text-decoration-skip-ink:none}@media (max-width:389px){.nz-tabbar a{font-size:9px}}@media (min-width:1280px){.nz-tabbar a{padding:16px 2px;font-size:12px;white-space:normal}}';
  // PC（1280px以上）：左の柱を、トップと同じ白いすりガラスの縦長メニューに（上から5つの段階、下にLINE）。2026-12-17 UI合格の直し
  css += '.nz-tabbar .nz-tb-ln{display:none}@media (min-width:1280px){.nz-tabbar{bottom:20px;top:auto;width:190px;gap:2px;padding:14px 12px 14px;border-radius:22px;box-shadow:0 18px 40px -26px rgba(20,40,80,.45)}.nz-tabbar a{flex-direction:row;justify-content:flex-start;padding:11px 12px;border-radius:12px;font-size:14px;letter-spacing:.04em;white-space:nowrap}.nz-tabbar a.on{background:none}.nz-tabbar .nz-tb-ln{display:block;margin-top:10px;padding:12px 10px;border-radius:14px;background:#06c755;color:#fff;font-family:"Shippori Mincho",serif;font-size:12.5px;font-weight:700;line-height:1.5;text-align:center;white-space:normal;text-decoration:none}.nz-tabbar .nz-tb-ln:hover{background:#05b34c}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var nav = document.createElement('nav');
  nav.className = 'nz-tabbar'; nav.setAttribute('aria-label', 'メインメニュー');
  nav.innerHTML = T.map(function (t) {
    return '<a href="' + PATH[t[0]] + '"' + (t[0] === cur ? ' class="on" aria-current="page"' : '') + '><svg viewBox="0 0 24 24" aria-hidden="true">' + t[2] + '</svg>' + t[1] + '</a>';
  }).join('') + '<a class="nz-tb-ln" href="https://lin.ee/QtevyPN" data-line>LINEで7つの特典を<br>受け取る</a>';
  document.body.appendChild(nav);
  // フッターにも同じ5つを（.nzf のすぐ上）
  var f = document.querySelector('.nzf');
  if (f && !document.querySelector('.nzst')) {
    var r = document.createElement('nav'); r.className = 'nzst'; r.setAttribute('aria-label', '5つの段階');
    r.style.cssText = 'display:flex;flex-wrap:wrap;justify-content:center;gap:6px 0;margin:30px auto 0;padding:0 18px;font:600 13px/1.8 "Noto Sans JP","Hiragino Sans",sans-serif;letter-spacing:.04em';
    r.innerHTML = [['/shiru', 'はじめて'], ['/erabu', '学部選び'], ['/kaku', '攻略'], ['/fukameru', '教養の扉'], ['/tokuten', '無料特典・相談']].map(function (x, i) { return (i ? '<span style="margin:0 .5em;opacity:.45">／</span>' : '') + '<a href="' + x[0] + '" style="color:inherit">' + x[1] + '</a>'; }).join('');
    f.parentNode.insertBefore(r, f);
  }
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
