/* 出願間近の追尾バナー（2026-12-25）。画面の下（タブバーのすぐ上）についてくる。tabbar.js が読む。
   - 慶應通信・社会人入試のページ：締切までの残り日数＋「駆け込み添削指導」→ ココナラ。出願期間は cn.js の表（window.NZ_KT）
   - 締切まで40日以内の入試がある大学別ページ：残り日数＋「駆け込み添削指導」→ LINE。日程は下の表（hub/build-nittei.py が hub/nittei.txt から作る）
   締切を過ぎると自動で消える。×で閉じると、そのタブを閉じるまで出ない。ページの中の同じ案内（.cnr .cn .nz-kk）が見えている間は隠れる。
   ?hot=1 をつけると、確認用にすぐ出す（閉じた印を無視する） */
(function () {
  if (window.__nzHot) return; window.__nzHot = 1;
  var T = /*nt*/{"bunkyo-sougou":[["総合型 3期（データサイエンス・メディア表現）","2027-01-15"],["総合型 4期（データサイエンス・メディア表現）","2027-02-10"],["総合型 5期（データサイエンス・メディア表現・中文）","2027-02-24"]],"dhw-sougou":[["コア選考3期","2027-01-12"],["特待生選考2期","2027-02-24"],["コア選考4期","2027-03-02"]],"edogawa-sougou":[["総合型3期（マス・コミとこども）","2027-02-12"]],"gifu-iryo-sougou":[["総合型Ⅳ期（適性検査型）","2027-03-15"]],"gifu-suisen":[["推薦Ⅱ 医学科・工","2027-01-22"]],"gmu-sougou":[["総合型 Ⅲ期","2027-03-09"]],"hitotsubashi-suisen":[["学校推薦型選抜","2027-01-29"]],"hyogo-suisen":[["工学部 1月出願（共テあり）","2027-01-22"]],"japan-iu-sougou":[["面接タイプ 4期","2027-01-21"],["面接タイプ 5期","2027-02-18"]],"juntendo-sougou":[["スポ健 総合型Ⅲ","2027-02-25"]],"kagawa-sougou":[["推薦Ⅱ 法・経済・創造工・農（共テあり）","2027-01-22"]],"kagoshima-sougou":[["推薦Ⅱ 農（共テあり）","2027-01-26"]],"kaiyodai-sougou":[["推薦A 海洋政策文化（共テあり）","2027-02-03"]],"kankyo-u-sougou":[["推薦Ⅱ型（鳥取県内）","2027-01-26"]],"kanto-gakuen-sougou":[["総合型 5期","2027-02-12"],["総合型 6期","2027-03-03"]],"kbu-sougou":[["春期推薦 2月","2027-02-13"],["春期推薦 3月","2027-03-05"]],"kit-suisen":[["学校推薦型選抜（共テあり）","2027-01-27"]],"kochi-sougou":[["推薦Ⅱ 教育・数学物理・海洋（共テあり）","2027-01-22"]],"kokushikan-sougou":[["AO選抜Ⅲ期","2027-01-13"],["AO選抜Ⅳ期（政経・21世紀アジア）","2027-02-19"]],"kufs-sougou":[["英語論述B","2027-01-20"],["語学検定利用D","2027-01-20"],["語学検定利用E","2027-02-18"]],"kumamoto-sougou":[["推薦Ⅱ（共テあり）","2027-01-22"]],"mie-sougou":[["推薦Ⅱ 工 機械・情報（共テあり）","2027-01-25"]],"miyazaki-sougou":[["総合型Ⅱ 農（共テあり）","2027-01-26"]],"muroran-sougou":[["学校推薦型選抜（共テあり）","2027-02-02"]],"nagoya-suisen":[["推薦 文学部以外（共テあり）","2027-01-22"]],"nara-u-sougou":[["AO入試 第3回","2027-03-08"]],"ncu-suisen":[["推薦B そのほか（共テあり）","2027-01-22"],["推薦B 医学科・リハビリ・薬（共テあり）","2027-01-22"],["推薦B 理学部（共テあり）","2027-01-22"]],"nitech-sougou":[["推薦Ⅱ（共テあり）","2027-01-22"]],"obirin-sougou":[["総合型 第4回","2027-02-18"]],"okayama-suisen":[["推薦Ⅱ 経済","2027-01-22"]],"omu-suisen":[["推薦 商学部 商業科等対象","2027-01-14"],["総合型 医学部医学科","2027-01-21"]],"otaru-sougou":[["推薦 昼間（共テあり）","2027-01-21"]],"otsuma-sougou":[["自己推薦型Ⅲ期","2027-02-13"]],"rissho-bukkyo":[["探究実践型（後期）","2027-02-24"]],"rissho-chikyu":[["探究実践型（後期・環境システム）","2027-02-24"]],"rissho-ds":[["探究実践型（後期）","2027-02-24"]],"rissho-sougou":[["探究実践型 後期","2027-02-24"]],"saga-sougou":[["総合型Ⅱ（共テあり）","2027-01-28"]],"shimane-sougou":[["推薦Ⅱ 女子枠（共テあり）","2027-01-26"]],"shizuoka-suisen":[["推薦 教育・情報・理・工・農など（共テあり）","2027-01-29"]],"shukutoku-sougou":[["総合型 2月","2027-02-16"],["総合型 3月","2027-03-04"]],"ssu-sougou":[["総合型 2月期","2027-01-26"],["総合型 3月期","2027-03-04"]],"tcue-suisen":[["地域政策 推薦Ⅱ","2027-01-12"]],"tohoku-ao":[["AO入試Ⅲ期（共テあり）","2027-01-22"]],"tokushima-sougou":[["推薦Ⅱ（共テあり）","2027-01-22"]],"tottori-sougou":[["推薦Ⅱ 地域・工（共テあり）","2027-01-22"]],"tsukubatech-sougou":[["総合型 第2回（聴覚）","2027-01-08"]],"tsuru-suisen":[["共通テスト利用の推薦（学校教育・地域社会・比較文化）","2027-01-25"]],"tuat-sougou":[["学校推薦型（共テあり）","2027-01-20"]],"ushizuoka-suisen":[["推薦 薬・国際関係（共テあり）","2027-01-26"]],"yamagata-sougou":[["推薦Ⅱ 人文社会（共テあり）","2027-01-21"],["推薦Ⅱ 看護（共テあり）","2027-01-21"]],"ycu-sougou":[["公募制推薦（共テあり）","2027-01-22"]]}/*/nt*/;
  var DAYS = 40, KDAYS = 60;
  var p = location.pathname.replace(/\.html$/, ''), force = /[?&]hot=1/.test(location.search);
  var jday = function (t) { return Math.floor((t + 324e5) / 864e5); }, now = Date.now(), today = jday(now);
  var md = function (s) { var d = new Date(s + 'T00:00:00Z'); return (d.getUTCMonth() + 1) + '月' + d.getUTCDate() + '日（' + '日月火水木金土'.charAt(d.getUTCDay()) + '）'; };

  function pick() {
    if (p === '/daigaku/keio-tsushin' || /^\/keio-tsushin\//.test(p) || /^\/shakaijin(-|$)/.test(p)) {
      var K = window.NZ_KT || [];
      for (var i = 0; i < K.length; i++) if (now < Date.parse(K[i][2])) {
        var d = jday(Date.parse(K[i][2])) - today;
        return d > KDAYS ? null : { d: d, t: '慶應通信 締切', s: K[i][4].replace(/^\d+年/, ''), u: 'https://coconala.com/services/2199159', last: '17時' };
      }
      return null;
    }
    var m = p.match(/^\/daigaku\/([a-z0-9-]+)$/), R = m && T[m[1]];
    if (!R) return null;
    for (var j = 0; j < R.length; j++) { // 締切の早い順に並んでいる
      var e = jday(Date.parse(R[j][1] + 'T00:00:00+09:00')) - today;
      if (e < 0) continue;
      return e > DAYS ? null : { d: e, t: md(R[j][1]) + '締切', s: R[j][0], u: 'https://lin.ee/QtevyPN', last: '' };
    }
    return null;
  }

  function start() {
    var x = pick(); if (!x) return;
    try { if (!force && sessionStorage.getItem('nz_hot_x')) return; } catch (e) {}
    var MIN = '"Shippori Mincho","Hiragino Mincho ProN","Yu Mincho",serif';
    var css = '.nz-hb{position:fixed;left:50%;bottom:var(--hb,76px);z-index:49;width:min(calc(100% - 20px),460px);box-sizing:border-box;transform:translate(-50%,24px);opacity:0;visibility:hidden;transition:transform .35s cubic-bezier(.2,.8,.2,1),opacity .3s,visibility 0s .35s;font-family:"Zen Kaku Gothic New","Hiragino Sans","Noto Sans JP",sans-serif}'
      + '.nz-hb.on{transform:translate(-50%,0);opacity:1;visibility:visible;transition-delay:0s}'
      + 'body:has(.nz-a2.on) .nz-hb{opacity:0;visibility:hidden}'
      + '.nz-hb>a{position:relative;overflow:hidden;isolation:isolate;display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:5px 10px;padding:10px 10px 10px 14px;border-radius:20px;background:#a81c3f;color:#fff!important;text-decoration:none!important;box-shadow:0 12px 28px -10px rgba(90,10,40,.6)}'
      + '.nz-hb>a::before{content:"";position:absolute;inset:-40%;z-index:-1;background:radial-gradient(circle at 26% 34%,#e2412a 0,transparent 36%),radial-gradient(circle at 78% 30%,#7a1fa8 0,transparent 38%),radial-gradient(circle at 52% 60%,#c4215c 0,transparent 46%)}'
      + '.nz-hb .w{grid-column:1/-1;padding-right:18px;font-family:' + MIN + ';font-size:14px;font-weight:700;line-height:1.5;white-space:nowrap}.nz-hb .w b{font-size:15.5px;font-weight:800;background:linear-gradient(transparent 68%,rgba(255,228,92,.55) 68%)}'
      + '.nz-hb .n{display:flex;align-items:baseline;font-family:' + MIN + ';font-weight:800;line-height:1;white-space:nowrap}'
      + '.nz-hb .n i{font-style:normal;font-size:14px}.nz-hb .n b{margin:0 1px;font-size:42px;letter-spacing:-.03em;color:#ffe45c;font-variant-numeric:lining-nums}.nz-hb .n.z b{font-size:27px;letter-spacing:0}'
      + '.nz-hb .m{min-width:0;line-height:1.45}.nz-hb .m b{display:block;font-size:13px;font-weight:900}.nz-hb .m small{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:12px;font-weight:500}'
      + '.nz-hb .g{padding:9px 11px;border-radius:13px;background:#ffe45c;color:#14171d;font-size:13.5px;font-weight:900;line-height:1.35;text-align:center;white-space:nowrap}'
      + '.nz-hb>a:hover .g{background:#fff}'
      + '.nz-hb>button{position:absolute;right:-7px;top:-17px;z-index:1;width:40px;height:40px;padding:0;border:0;background:none;cursor:pointer}'
      + '.nz-hb>button::before{content:"×";display:block;width:24px;height:24px;margin:8px;border-radius:50%;background:#fff;color:#14171d;font:700 15px/24px sans-serif;text-align:center;box-shadow:0 2px 8px rgba(20,23,31,.35)}'
      // 出ている間は「章のしおり」を休ませて、下に積み重ならないようにする
      + 'html.nz-hot .nzx-pill{display:none!important}html.nz-hot body .nz-tabbar{border-radius:999px!important;border-top-color:rgba(255,255,255,.9)!important}'
      + '@media (min-width:1280px){.nz-hb{width:520px}html.nz-hot body .nz-tabbar{border-radius:22px!important}.nz-hb .m b{font-size:14.5px}}'
      + '@media (max-width:359px){.nz-hb .w{padding-right:0;font-size:12px}.nz-hb .w b{font-size:13px}.nz-hb>a{gap:7px;padding-left:11px}.nz-hb .n b{font-size:34px}.nz-hb .n i{font-size:12px}.nz-hb .m b{font-size:12px}.nz-hb .g{padding:9px 8px;font-size:12.5px}}'
      + '@media (prefers-reduced-motion:no-preference){.nz-hb.on .g{animation:nz-hb-go 2.4s ease-in-out infinite}}@keyframes nz-hb-go{0%,66%,100%{transform:none}76%{transform:scale(1.05)}86%{transform:scale(.99)}}'
      + '@media (prefers-reduced-motion:reduce){.nz-hb{transition:none}}';
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var el = document.createElement('aside'); el.className = 'nz-hb'; el.setAttribute('aria-label', '出願の締切が近い入試の案内');
    el.innerHTML = '<a href="' + x.u + '" target="_blank" rel="noopener"><span class="w"><b>総合型選抜9年目のプロ</b>が、1対1で添削指導</span><span class="n' + (x.d ? '' : ' z') + '">' + (x.d ? '<i>あと</i><b>' + x.d + '</b><i>日</i>' : '<b>今日' + x.last + '</b>') + '</span><span class="m"><b></b><small></small></span><span class="g">駆け込み<br>添削指導</span></a><button type="button" aria-label="この案内を閉じる"></button>';
    el.querySelector('.m b').textContent = x.t;
    el.querySelector('.m small').textContent = x.s;
    document.body.appendChild(el);

    var closed = false, seen = [], on = false, H = document.documentElement;
    function place() {
      var tb = document.querySelector('.nz-tabbar'), r = tb && tb.getBoundingClientRect();
      // タブバーが下にあるときはその上、PCで左の柱になっているときは画面の下
      el.style.setProperty('--hb', (r && r.width && r.left + r.width > innerWidth / 2 ? Math.round(innerHeight - r.top + 8) : 20) + 'px');
    }
    function upd() {
      var s = !closed && !seen.length && (force || scrollY > 320);
      if (s === on) return;
      on = s; if (s) place(); el.classList.toggle('on', s); H.classList.toggle('nz-hot', s);
    }
    el.querySelector('button').addEventListener('click', function () { closed = true; try { sessionStorage.setItem('nz_hot_x', '1'); } catch (e) {} upd(); });
    addEventListener('scroll', upd, { passive: true }); addEventListener('resize', function () { place(); upd(); });
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { var i = seen.indexOf(e.target); if (e.isIntersecting && i < 0) seen.push(e.target); if (!e.isIntersecting && i >= 0) seen.splice(i, 1); });
        upd();
      }, { rootMargin: '0px 0px -120px 0px' });
      var watch = function () { document.querySelectorAll('.cnr,.cn,.nz-kk').forEach(function (c) { if (!c.__hb) { c.__hb = 1; io.observe(c); } }); };
      watch(); setTimeout(watch, 1500); // .nz-kk はあとから入る
    }
    upd();
  }
  if (document.readyState === 'complete') start(); else addEventListener('load', start);
})();
