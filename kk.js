/* 2026-12-13 期間限定：今年度（2027年度入試）を受けている「駆け込み」の受験生へ、授業の案内カード。
   ホームの「いま、どの段階？」の上と、対策系の記事・大学別ページの途中（最初の「あわせて読む」の位置）に1枚だけ出す。
   END の日を過ぎると自動で出なくなる。外すときは tabbar.js の kk.js 読み込み1行と index.html の <script src="/kk.js"> を消すだけ。 */
(function () {
  if (window.__nzKK) return; window.__nzKK = 1;
  var END = new Date('2027-03-01T00:00:00+09:00');
  if (Date.now() >= END.getTime()) return;
  var LINE = 'https://lin.ee/QtevyPN';
  var p = location.pathname.replace(/\.html$/, '').replace(/\/index$/, '/');
  var HOME = !!document.querySelector('.pane[data-tab="home"]');
  // 出すページ：ホーム、極意・考具、大学別、出願・日程まわりの対策ページ
  var ROOT = ['/sogo', '/suisen', '/shiteiko', '/calendar', '/bairitsu', '/ochitara', '/hyotei-nashi', '/heigan', '/eiken', '/ryoho', '/jisseki-nashi', '/sfc', '/tebiki'];
  var ART = /^\/(gokui|giho)\/[a-z0-9-]+$/.test(p) || /^\/daigaku\/[a-z0-9-]+$/.test(p) || ROOT.indexOf(p) >= 0;
  if (!HOME && !ART) return;

  var G = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .3 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";
  var D = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .1 0 0 0 0 .05 0 0 0 0 .2 0 0 0 .4 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";
  var MIN = '"Shippori Mincho B1","Shippori Mincho","Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif';
  var GO = '"Zen Kaku Gothic New","Hiragino Sans","Hiragino Kaku Gothic ProN","Noto Sans JP",sans-serif';
  var css = ''
    + '.nz-kk{all:initial;display:block;box-sizing:border-box;position:relative;overflow:hidden;isolation:isolate;width:min(calc(100% - 32px),560px);margin:30px auto;border-radius:26px;background:#7a2f2a;color:#fff;text-align:center;font-family:' + GO + ';line-height:1.6;letter-spacing:0;-webkit-text-size-adjust:100%;grid-column:1/-1;float:none;clear:both;z-index:3}'
    + '.nz-kk *{box-sizing:border-box}'
    + '.nz-kk::before{content:"";position:absolute;inset:-40%;z-index:-2;background:radial-gradient(circle at 22% 24%,#f2a541 0,transparent 30%),radial-gradient(circle at 80% 30%,#d9484d 0,transparent 34%),radial-gradient(circle at 30% 80%,#f5c27a 0,transparent 30%),radial-gradient(circle at 78% 82%,#a8326e 0,transparent 28%),radial-gradient(circle at 52% 52%,#c4562c 0,transparent 46%)}'
    + '.nz-kk::after{content:"";position:absolute;inset:0;z-index:-1;background:' + G + ',' + D + ';background-size:180px 180px;pointer-events:none}'
    + '.nz-kk .kk-in{display:block;padding:34px 22px 0}'
    + '.nz-kk .kk-k{display:block;margin:0;font-family:' + MIN + ';font-size:13px;font-weight:600;letter-spacing:.16em;color:rgba(255,255,255,.92)}'
    + '.nz-kk .kk-k i{font-family:"Cormorant Garamond",' + MIN + ';font-style:italic;font-weight:400;font-size:15px;letter-spacing:.06em;margin-right:.7em}'
    + '.nz-kk .kk-h{display:block;margin:14px 0 0;font-family:' + MIN + ';font-size:clamp(27px,7.4vw,36px);font-weight:600;line-height:1.45;letter-spacing:.06em;color:#fff;text-shadow:0 2px 18px rgba(60,10,20,.25)}'
    + '.nz-kk .kk-h mark{background:linear-gradient(transparent 60%,#ffe14d 60%);color:inherit;padding:0 2px}'
    + '.nz-kk .kk-s{display:block;margin:14px auto 0;max-width:21em;font-family:' + MIN + ';font-size:13.5px;line-height:1.9;letter-spacing:.04em;color:rgba(255,255,255,.93)}'
    + '.nz-kk ul{display:block;list-style:none;margin:20px 0 0;padding:0 14px;text-align:left}'
    + '.nz-kk li{display:grid;grid-template-columns:88px minmax(0,1fr);align-items:center;gap:14px;margin:0;padding:12px 6px}'
    + '.nz-kk li+li{border-top:1px solid rgba(255,255,255,.28)}'
    + '.nz-kk li img{display:block;width:88px!important;height:auto!important;max-width:none!important;aspect-ratio:640/336;margin:0!important;object-fit:cover;border-radius:6px;box-shadow:0 6px 14px -8px rgba(0,0,0,.5)}'
    + '.nz-kk li b{display:block;font-family:' + MIN + ';font-size:16.5px;font-weight:600;line-height:1.45;letter-spacing:.04em;color:#fff}'
    + '.nz-kk li small{display:block;margin-top:2px;font-family:' + MIN + ';font-size:12.5px;line-height:1.6;color:rgba(255,255,255,.85)}'
    + '.nz-kk .kk-ft{display:block;padding:8px 20px 24px}'
    + '.nz-kk .kk-btn{display:block;margin:6px 0 0;padding:15px 12px;border-radius:14px;background-color:#06c755;color:#fff!important;text-decoration:none!important;font-family:' + MIN + ';font-weight:700;font-size:16px;letter-spacing:.08em;line-height:1.3;text-align:center;-webkit-tap-highlight-color:transparent}'
    + '.nz-kk .kk-n{display:block;margin:8px 0 0;font-size:12px;line-height:1.6;color:rgba(255,255,255,.85)}'
    + '.nz-kk .kk-z{display:inline-block;margin:14px 0 0;font-family:' + MIN + ';font-size:14px;font-weight:600;letter-spacing:.06em;color:#fff!important;text-decoration:underline!important;text-underline-offset:4px;text-decoration-thickness:1px!important}'
    + '.nz-kk .kk-btn:active,.nz-kk .kk-z:active{transform:scale(.985)}'
    + '@media (min-width:700px){.nz-kk .kk-in{padding:40px 36px 0}.nz-kk ul{padding:0 30px}.nz-kk .kk-ft{padding:8px 36px 30px}}'
    // ホームでは、ほかの段階カードと同じ幅で並べる
    + '.pane[data-tab="home"] .nz-kk{width:auto;margin:40px 12px 0}'
    // PCのホーム（幅の広いカード）は、左に見出し、右に3つと申込み
    + '@media (min-width:1024px){.pane[data-tab="home"] .nz-kk{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:center;margin:40px 0 0}.pane[data-tab="home"] .nz-kk .kk-in{grid-row:1/3;padding:44px 30px 44px 44px}.pane[data-tab="home"] .nz-kk ul{margin:36px 0 0;padding:0 40px 0 10px}.pane[data-tab="home"] .nz-kk .kk-ft{padding:8px 46px 36px 16px}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function card() {
    var el = document.createElement('aside');
    el.className = 'nz-kk';
    el.setAttribute('aria-label', '今年度の受験生へ：授業のご案内');
    el.innerHTML = '<div class="kk-in">'
      + '<p class="kk-k"><i>2027</i>年度入試を、いま受けている人へ</p>'
      + '<p class="kk-h">本番まで、<br>あと少し。<br><mark>授業します。</mark></p>'
      + '<p class="kk-s">小論文・面接・志望理由書を、<span style="white-space:nowrap">総合型選抜9年選手</span>が1対1で。出願や面接が迫っていても、いまからできることはあります。</p>'
      + '</div><ul>'
      + '<li><img src="/og/thumb/giho-logic.jpg" alt="" width="640" height="336" loading="lazy"><span><b>小論文</b><small>書いて、直して、もう一度書く</small></span></li>'
      + '<li><img src="/og/thumb/giho-interview.jpg" alt="" width="640" height="336" loading="lazy"><span><b>面接</b><small>本番と同じ形で練習する</small></span></li>'
      + '<li><img src="/og/thumb/gokui-shibou.jpg" alt="" width="640" height="336" loading="lazy"><span><b>志望理由書</b><small>出す前に、もう一段深くする</small></span></li>'
      + '</ul><div class="kk-ft">'
      + '<a class="kk-btn" href="' + LINE + '" data-line>LINEで授業を申し込む</a>'
      + '<span class="kk-n">日程や料金は、LINEでお答えします。</span>'
      + '<a class="kk-z" href="/soudan">まずは40分の無料Zoom相談から</a>'
      + '</div>';
    return el;
  }

  function placeHome() {
    var q = document.querySelector('.pane[data-tab="home"] .hm-stq');
    if (q && !document.querySelector('.nz-kk')) q.parentNode.insertBefore(card(), q);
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
  function run() { if (HOME) placeHome(); else placeArticle(); }
  // next.js（あわせて読む）が load で動くので、記事はそのあとに置く
  if (HOME) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run(); }
  else if (document.readyState === 'complete') setTimeout(run, 0);
  else window.addEventListener('load', function () { setTimeout(run, 0); });
})();
