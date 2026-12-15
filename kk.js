/* 2026-12-13 期間限定：今年度（2027年度入試）をいま受けている受験生へ、総合型選抜9年選手の「直前指導」の案内カード。
   対策系の記事・大学別ページの途中（最初の「あわせて読む」の位置）に1枚。ホームには出さない（RYO 2026-12-13「トップにはこれをやめて」）。
   END の日を過ぎると自動で出なくなる。外すときは tabbar.js の kk.js 読み込み1行を消すだけ。 */
(function () {
  if (window.__nzKK) return; window.__nzKK = 1;
  var END = new Date('2027-03-01T00:00:00+09:00');
  if (Date.now() >= END.getTime()) return;
  var LINE = 'https://lin.ee/QtevyPN';
  var p = location.pathname.replace(/\.html$/, '').replace(/\/index$/, '/');
  if (document.querySelector('.pane[data-tab="home"]')) return;
  // 出すページ：極意・考具、大学別、出願・日程まわりの対策ページ
  var ROOT = ['/sogo', '/suisen', '/shiteiko', '/calendar', '/bairitsu', '/ochitara', '/hyotei-nashi', '/heigan', '/eiken', '/ryoho', '/jisseki-nashi', '/sfc', '/tebiki'];
  var ART = /^\/(gokui|giho)\/[a-z0-9-]+$/.test(p) || /^\/daigaku\/[a-z0-9-]+$/.test(p) || ROOT.indexOf(p) >= 0;
  if (!ART) return;

  var G = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .3 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";
  var D = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .1 0 0 0 0 .05 0 0 0 0 .2 0 0 0 .4 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";
  var MIN = '"Shippori Mincho B1","Shippori Mincho","Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif';
  var GO = '"Zen Kaku Gothic New","Hiragino Sans","Hiragino Kaku Gothic ProN","Noto Sans JP",sans-serif';
  var css = ''
    + '.nz-kk{all:initial;display:block;box-sizing:border-box;position:relative;overflow:hidden;isolation:isolate;width:min(calc(100% - 32px),560px);margin:30px auto;border-radius:26px;background:#7a2f2a;color:#fff;text-align:center;font-family:' + GO + ';line-height:1.6;letter-spacing:0;-webkit-text-size-adjust:100%;grid-column:1/-1;float:none;clear:both;z-index:3}'
    + '.nz-kk *{box-sizing:border-box}'
    + '.nz-kk::before{content:"";position:absolute;inset:-40%;z-index:-2;background:radial-gradient(circle at 22% 24%,#f2a541 0,transparent 30%),radial-gradient(circle at 80% 30%,#d9484d 0,transparent 34%),radial-gradient(circle at 30% 80%,#f5c27a 0,transparent 30%),radial-gradient(circle at 78% 82%,#a8326e 0,transparent 28%),radial-gradient(circle at 52% 52%,#c4562c 0,transparent 46%)}'
    + '.nz-kk::after{content:"";position:absolute;inset:0;z-index:-1;background:' + G + ',' + D + ';background-size:180px 180px;pointer-events:none}'
    + '.nz-kk .kk-in{display:block;padding:28px 22px 26px}'
    + '.nz-kk .kk-k{display:inline-block;margin:0;padding:4px 14px;border-radius:999px;background:rgba(255,255,255,.95);color:#7a2f2a;font-size:13px;font-weight:700;letter-spacing:.06em;line-height:1.6}'
    + '.nz-kk .kk-h{display:block;margin:16px 0 0;font-family:' + MIN + ';font-size:clamp(26px,9cqi,38px);font-weight:800;line-height:1.45;letter-spacing:.05em;color:#fff;text-shadow:0 2px 16px rgba(60,10,20,.5)}'
    + '.nz-kk .kk-h mark{background:linear-gradient(transparent 62%,#ffe14d 62%);color:inherit;padding:0 2px}'
    + '.nz-kk .kk-me{display:flex;align-items:center;justify-content:center;gap:12px;margin:18px 0 0}'
    + '.nz-kk .kk-me img{display:block;width:56px!important;height:56px!important;max-width:none!important;margin:0!important;border-radius:50%;object-fit:cover;border:3px solid #fff;box-shadow:0 10px 20px -10px rgba(0,0,0,.6)}'
    + '.nz-kk .kk-me span{display:block;text-align:left;font-size:14.5px;font-weight:700;line-height:1.55;color:#fff;text-shadow:0 1px 10px rgba(60,10,20,.5)}'
    + '.nz-kk .kk-me b{font-family:' + MIN + ';font-size:16px;font-weight:800;white-space:nowrap}'
    + '.nz-kk .kk-pn{display:block;margin:0 12px 12px;padding:20px 18px 20px;border-radius:20px;background:rgba(255,255,255,.97);color:#14171f;text-align:left}'
    + '.nz-kk .kk-t{display:block;margin:0 0 8px;font-family:' + MIN + ';font-size:15px;font-weight:800;letter-spacing:.06em;color:#14171f}'
    + '.nz-kk .kk-t+.kk-t,.nz-kk ol+.kk-t{margin-top:18px}'
    + '.nz-kk dl{display:block;margin:0;padding:0}'
    + '.nz-kk dl div{display:grid;grid-template-columns:5.6em minmax(0,1fr);gap:8px;align-items:baseline;padding:9px 0;border-top:1px solid rgba(20,23,31,.12)}'
    + '.nz-kk dl div:last-child{border-bottom:1px solid rgba(20,23,31,.12)}'
    + '.nz-kk dt{display:block;margin:0;font-family:' + MIN + ';font-size:16px;font-weight:800;color:#14171f;white-space:nowrap}'
    + '.nz-kk dd{display:block;margin:0;font-size:14px;line-height:1.6;color:#2a2f3a}'
    + '.nz-kk ol{display:block;list-style:none;margin:0;padding:0;counter-reset:kk}'
    + '.nz-kk ol li{display:flex;align-items:center;gap:10px;margin:0;padding:5px 0;font-size:14.5px;font-weight:600;line-height:1.5;color:#14171f;counter-increment:kk}'
    + '.nz-kk ol li::before{content:counter(kk);flex:none;display:flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:50%;background:#14171f;color:#fff;font-size:12.5px;font-weight:800}'
    + '.nz-kk .kk-btn{display:block;margin:16px 0 0;padding:16px 12px;border-radius:14px;background-color:#06c755;color:#fff!important;text-decoration:none!important;font-size:17px;font-weight:800;letter-spacing:.05em;line-height:1.3;text-align:center;-webkit-tap-highlight-color:transparent}'
    + '.nz-kk .kk-z{display:block;margin:14px 0 0;font-size:13.5px;font-weight:700;text-align:center;color:#14171f!important;text-decoration:underline!important;text-underline-offset:4px;text-decoration-thickness:1px!important}'
    + '.nz-kk .kk-btn:active,.nz-kk .kk-z:active{transform:scale(.985)}'
    + '.nz-kk{container-type:inline-size}@container (max-width:330px){.nz-kk .kk-pn{padding:18px 14px}.nz-kk dl div{grid-template-columns:5.4em minmax(0,1fr);gap:6px}.nz-kk dt{font-size:15px}.nz-kk dd{font-size:13.5px}.nz-kk .kk-btn{font-size:16px}}'
    + '@media (min-width:700px){.nz-kk .kk-in{padding:34px 36px 28px}.nz-kk .kk-pn{margin:0 16px 16px;padding:24px 28px}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function card() {
    var el = document.createElement('aside');
    el.className = 'nz-kk';
    el.setAttribute('aria-label', '今年度の受験生へ：授業のご案内');
    el.innerHTML = '<div class="kk-in">'
      + '<p class="kk-k">いま年内入試を受けている人へ</p>'
      + '<p class="kk-h">入試直前の、<br><mark>1対1指導</mark>。</p>'
      + '<p class="kk-me"><img src="/favicon.png" alt="" width="56" height="56" loading="lazy"><span><b>総合型選抜9年選手</b>が、<br>あなたを直接指導します。</span></p>'
      + '</div><div class="kk-pn">'
      + '<p class="kk-t">指導できること</p>'
      + '<dl><div><dt>小論文</dt><dd>答案を見て、直して、書き直す</dd></div>'
      + '<div><dt>面接</dt><dd>本番と同じ形で、受け答えを練習</dd></div>'
      + '<div><dt>志望理由書</dt><dd>出す前に、伝わる形へ仕上げる</dd></div></dl>'
      + '<p class="kk-t">申し込みかた</p>'
      + '<ol><li>LINEで友だち追加</li><li>「直前指導」と送る</li><li>日程と料金をご案内</li></ol>'
      + '<a class="kk-btn" href="' + LINE + '" data-line>LINEで直前指導を申し込む</a>'
      + '<a class="kk-z" href="/soudan">迷ったら、40分の無料Zoom相談へ</a>'
      + '</div>';
    return el;
  }

  // 記事：最初の「あわせて読む」（next.js が入れる .nz-mid）の直前。なければ、本文の章見出しの3割あたりの直前
  function placeArticle() {
    if (document.querySelector('.nz-kk')) return;
    var at = document.querySelector('.nz-mid');
    if (!at) {
      var hs = [].filter.call(document.querySelectorAll('main h2, article h2, h2'), function (h) {
        return !h.closest('nav,aside,header,footer,.nz-next,.nzp,.nza,.nzf,.nz-lc') && h.offsetParent;
      });
      if (hs.length < 2) return;
      at = hs[Math.max(1, Math.round(hs.length * 0.3))] || hs[1];
      // 見出しが小さな箱の中にあるときは、その章のまとまりの前に置く
      var par = at.parentElement;
      if (par && [].indexOf.call(par.children, at) <= 1 && !/^(MAIN|ARTICLE|BODY)$/.test(par.tagName) && !par.querySelector('.nz-lc')) at = par;
    }
    at.parentNode.insertBefore(card(), at);
  }
  function run() { placeArticle(); }
  // next.js（あわせて読む）が load で動くので、記事はそのあとに置く
  if (document.readyState === 'complete') setTimeout(run, 0);
  else window.addEventListener('load', function () { setTimeout(run, 0); });
})();
