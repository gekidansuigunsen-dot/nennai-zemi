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
    + '.nz-kk .kk-in{display:block;padding:30px 22px 28px}'
    + '.nz-kk .kk-k{display:inline-block;margin:0;padding:4px 14px;border-radius:999px;background:rgba(255,255,255,.95);color:#7a2f2a;font-size:13px;font-weight:700;letter-spacing:.08em;line-height:1.6}'
    + '.nz-kk .kk-me{display:flex;align-items:center;justify-content:center;gap:12px;margin:22px 0 0}'
    + '.nz-kk .kk-me img{display:block;width:64px!important;height:64px!important;max-width:none!important;margin:0!important;border-radius:50%;object-fit:cover;border:3px solid #fff;box-shadow:0 10px 20px -10px rgba(0,0,0,.6)}'
    + '.nz-kk .kk-me b{display:block;text-align:left;font-family:' + MIN + ';font-size:17px;font-weight:700;line-height:1.4;letter-spacing:.04em;color:#fff;text-shadow:0 1px 10px rgba(60,10,20,.45)}'
    + '.nz-kk .kk-me small{display:block;font-family:' + GO + ';font-size:12.5px;font-weight:500;letter-spacing:.02em;color:#fff;opacity:.95}'
    + '.nz-kk .kk-h{display:block;margin:20px 0 0;font-family:' + MIN + ';font-size:clamp(24px,9.4cqi,38px);font-weight:800;line-height:1.5;letter-spacing:.05em;color:#fff;text-shadow:0 2px 16px rgba(60,10,20,.5)}'
    + '.nz-kk .kk-h mark{background:linear-gradient(transparent 62%,#ffe14d 62%);color:inherit;padding:0 2px}'
    + '.nz-kk .kk-pn{display:block;margin:0 12px 12px;padding:22px 18px 20px;border-radius:20px;background:rgba(255,255,255,.96);color:#14171f}'
    + '.nz-kk .kk-sj{display:flex;justify-content:center;flex-wrap:wrap;gap:8px;margin:0;padding:0;list-style:none}'
    + '.nz-kk .kk-sj li{display:block;margin:0;padding:7px 14px;border-radius:999px;border:1.5px solid #14171f;font-family:' + MIN + ';font-size:16px;font-weight:700;letter-spacing:.06em;line-height:1.3;color:#14171f}'
    + '.nz-kk .kk-s{display:block;margin:14px 0 0;font-size:14.5px;font-weight:500;line-height:1.75;color:#2a2f3a}'
    + '.nz-kk .kk-btn{display:block;margin:16px 0 0;padding:16px 12px;border-radius:14px;background-color:#06c755;color:#fff!important;text-decoration:none!important;font-size:17px;font-weight:800;letter-spacing:.06em;line-height:1.3;text-align:center;-webkit-tap-highlight-color:transparent}'
    + '.nz-kk .kk-n{display:block;margin:8px 0 0;font-size:12.5px;line-height:1.6;color:#5a606c}'
    + '.nz-kk .kk-z{display:inline-block;margin:12px 0 0;font-size:14px;font-weight:700;color:#14171f!important;text-decoration:underline!important;text-underline-offset:4px;text-decoration-thickness:1px!important}'
    + '.nz-kk .kk-btn:active,.nz-kk .kk-z:active{transform:scale(.985)}'
    + '.nz-kk{container-type:inline-size}@container (max-width:360px){.nz-kk .kk-sj{gap:6px}.nz-kk .kk-sj li{padding:6px 10px;font-size:14.5px;letter-spacing:.03em}.nz-kk .kk-pn{padding:20px 14px 18px}.nz-kk .kk-s{font-size:14px}}'
    + '@media (min-width:700px){.nz-kk .kk-in{padding:36px 36px 30px}.nz-kk .kk-pn{margin:0 16px 16px;padding:26px 30px 24px}}'
    // ホームでは、ほかの段階カードと同じ幅で並べる
    + '.pane[data-tab="home"] .nz-kk{width:auto;margin:40px 12px 0}'
    // PCのホーム（幅の広いカード）は、左に見出し、右に白い紙（科目と申込み）
    + '@media (min-width:1024px){.pane[data-tab="home"] .nz-kk{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);align-items:center;margin:40px 0 0}.pane[data-tab="home"] .nz-kk .kk-in{padding:40px 24px 40px 40px}.pane[data-tab="home"] .nz-kk .kk-pn{margin:20px 20px 20px 0}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function card() {
    var el = document.createElement('aside');
    el.className = 'nz-kk';
    el.setAttribute('aria-label', '今年度の受験生へ：授業のご案内');
    el.innerHTML = '<div class="kk-in">'
      + '<p class="kk-k">今年度の受験生へ・駆け込み指導</p>'
      + '<p class="kk-me"><img src="/favicon.png" alt="" width="64" height="64" loading="lazy"><b>総合型選抜9年選手<small style="white-space:nowrap">1,000人以上を授業した講師</small></b></p>'
      + '<p class="kk-h">駆け込みの君を、<br><mark>直接</mark>指導します。</p>'
      + '</div><div class="kk-pn">'
      + '<ul class="kk-sj"><li>小論文</li><li>面接</li><li>志望理由書</li></ul>'
      + '<p class="kk-s">出願や面接が迫っている人へ。<br>1対1で、直接見ます。</p>'
      + '<a class="kk-btn" href="' + LINE + '" data-line>LINEで指導を申し込む</a>'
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
