/* 大学をさがす（/daigaku/ の各ページの下）。データは /daigaku/list.js（window.NZ_DG）。nav.oth を置き換える。 */
(function () {
  // 出願資格のタイル：スマホでは補足を2行にたたむので、押すと全文（daigaku.css d8）
  document.addEventListener('click', function (e) { var li = e.target.closest('.el-t li'); if (li) li.classList.toggle('op'); });
  var D = window.NZ_DG, homes = [].slice.call(document.querySelectorAll('.dgf-mount')), oth = document.querySelector('nav.oth');
  if (!D || (!homes.length && !oth)) return;
  var here = (location.pathname.match(/daigaku\/([^/.?#]+)/) || [])[1] || '';
  var LINE = 'https://lin.ee/QtevyPN';
  var SOTOV = 's2'; // /daigaku/soto.js の番号。中身を変えたら上げる
  var PAGEV = 'b'; // 大学別ページ下の形：a=検索窓と大学群ボタンあり、b=タイルだけ
  var css = '' +
  '.dgf{margin-top:56px;padding:26px 18px 22px;border-radius:22px;background:var(--c1,#1d2440);color:#fff;position:relative;overflow:hidden}' +
  '.dgf:before{content:"";position:absolute;right:-60px;top:-70px;width:220px;height:220px;border-radius:50%;background:var(--c2,#ff8a5c);opacity:.55;filter:blur(36px)}' +
  '.dgf:after{content:"";position:absolute;left:-50px;bottom:-80px;width:200px;height:200px;border-radius:50%;background:var(--c3,#4fc4cf);opacity:.35;filter:blur(40px)}' +
  '.dgf>*{position:relative;z-index:1}.dgf [hidden]{display:none!important}' +
  '.dgf .kk{font-family:var(--lat,serif);font-size:.85rem;letter-spacing:.2em;opacity:.75}' +
  '.dgf h2{font-family:var(--min,serif);font-weight:800;font-size:1.45rem;line-height:1.4;margin:2px 0 14px}' +
  '.dgf-box{display:flex;align-items:center;gap:8px;background:#fff;border-radius:999px;padding:0 6px 0 16px;box-shadow:0 6px 24px rgba(0,0,0,.25)}' +
  '.dgf-box svg{flex:none;width:20px;height:20px;color:#666}' +
  '.dgf-box input{flex:1;min-width:0;border:0;outline:0;background:none;font-size:16px;padding:14px 0;color:#111;font-family:inherit}' +
  '.dgf-box input::-webkit-search-cancel-button{display:none}' +
  '.dgf-x{flex:none;border:0;background:#eee;color:#333;width:30px;height:30px;border-radius:50%;font-size:15px;cursor:pointer}' +
  '.dgf-ch{display:flex;gap:8px;overflow-x:auto;margin:14px -18px 0;padding:0 18px 4px;scrollbar-width:none}.dgf-ch::-webkit-scrollbar{display:none}' +
  '.dgf-ch button{flex:none;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.08);color:#fff;border-radius:999px;padding:7px 14px;font-size:.84rem;font-family:inherit;cursor:pointer;white-space:nowrap}' +
  '.dgf-ch button[aria-pressed=true]{background:#fff;color:#111;border-color:#fff;font-weight:700}' +
  '.dgf-ch b{font-weight:400;opacity:.6;margin-left:4px;font-size:.78rem}' +
  '.dgf-n{font-size:.8rem;opacity:.8;margin:12px 0 6px}' +
  '.dgf-l{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:minmax(0,1fr);gap:8px}.dgf-l li{min-width:0}' +
  '.dgf-l a,.dgf-l .dgf-me{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.1);color:#fff;text-decoration:none;line-height:1.45}' +
  '.dgf-l a:hover{background:rgba(255,255,255,.18)}' +
  '.dgf-l .dgf-me{opacity:.55}' +
  '.dgf-ic{flex:none;width:44px;height:44px;border-radius:12px;display:grid;place-items:center;font-family:var(--min,serif);font-weight:800;font-size:1.3rem;color:#111;background:var(--c2,#ffb04a)}' +
  '.dgf-ic.s{background:var(--c3,#4fc4cf)}' +
  '.dgf-tx{flex:1;min-width:0}' +
  '.dgf-u{display:block;font-weight:700;font-size:1rem}' +
  '.dgf-m{display:block;font-size:.78rem;opacity:.8;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
  '.dgf-p{display:flex;flex-wrap:wrap;gap:4px;margin-top:5px}' +
  '.dgf-p em{font-style:normal;font-size:.7rem;padding:2px 8px;border-radius:999px;background:rgba(255,255,255,.16)}' +
  '.dgf-p em.rq{background:var(--c4,#ffd166);color:#111}' +
  '.dgf-p em.no{background:rgba(255,255,255,.9);color:#111}' +
  '.dgf-l i{font-style:normal;flex:none;opacity:.7}' +
  '.dgf-more{display:block;width:100%;margin-top:10px;border:1px solid rgba(255,255,255,.4);background:none;color:#fff;border-radius:999px;padding:11px;font-size:.88rem;font-family:inherit;cursor:pointer}' +
  '.dgf-0{background:#fff;color:#111;border-radius:16px;padding:16px;margin-top:4px;font-size:.9rem;line-height:1.7}' +
  '.dgf-0 a{display:inline-block;margin-top:8px;background:#06c755;color:#fff;border-radius:999px;padding:9px 16px;text-decoration:none;font-weight:700}' +
  '.dgf-so{margin-top:18px}.dgf-so>p{margin:0 0 10px;font-size:.84rem;font-weight:700;line-height:1.6}.dgf-so .dgf-m{white-space:normal}' +
  '.dgf-bk{display:block;margin-top:14px;color:#fff;font-size:.85rem;opacity:.85}' +
  /* ホーム・遊ぶ：サイトの目玉タイル（.tile）と同じ面に載せる */
  '.c5{--b:#7d1d4c;--x1:#ff4f8b;--x2:#ffb14a;--x3:#ff8fc4;--x4:#7a5cff;--x5:#e0306a}' +
  '.t-dg .t-head{padding-bottom:0}.t-dg h2{font-size:clamp(1.6rem,8.2vw,2.7rem)}.t-dg .t-s{text-wrap:balance}' +
  '.dgf.home{margin:0;padding:0;background:none;color:#fff;border-radius:0;overflow:visible;text-align:left;max-width:560px;margin:0 auto}' +
  '.dgf.home:before,.dgf.home:after{display:none}' +
  '.dgf.home .dgf-box{background:#fff;border-radius:999px;box-shadow:0 10px 26px -8px rgba(40,0,30,.45);padding:0 8px 0 18px}' +
  '.dgf.home .dgf-box svg{color:var(--b)}' +
  '.dgf.home .dgf-box input{padding:15px 0}' +
  '.dgf-gr{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin:16px 0 0}' +
  '.dgf.home .dgf-gr button,.dgf.home .dgf-ch button{flex:none;padding:7px 13px;border-radius:999px;background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.42);font:inherit;font-size:.8rem;font-weight:600;color:#fff;letter-spacing:.04em;cursor:pointer}' +
  '.dgf.home .dgf-gr button[aria-pressed=true],.dgf.home .dgf-ch button[aria-pressed=true]{background:#fff;color:var(--b);border-color:#fff}' +
  '.dgf.home .dgf-ch{margin:10px 0 0;padding:0 0 2px;flex-wrap:wrap;justify-content:center;gap:8px}.dgf.home .dgf-ch b{opacity:.7}.dgf.home .dgf-ch button{border-style:dashed}.dgf.home .dgf-ch button[aria-pressed=true]{border-style:solid}' +
  '.dgf-ex>p,.dgf.home .dgf-n{margin:24px 0 10px;font-size:.74rem;font-weight:700;letter-spacing:.12em;color:rgba(255,255,255,.85);text-align:center;opacity:1}' +
  '.dgf-rw,.dgf.home .dgf-l a{display:block;margin:0 0 10px;padding:14px 16px;border-radius:14px;background:rgba(255,255,255,.18);border:1px solid rgba(255,255,255,.45);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);color:#fff;text-decoration:none;line-height:1.5}' +
  '.dgf-rw:hover,.dgf-rw:active,.dgf.home .dgf-l a:hover{background:rgba(255,255,255,.3)}' +
  '.dgf.home .dgf-l{gap:0}.dgf.home .dgf-l li{list-style:none}' +
  '.dgf.home .dgf-ic,.dgf.home .dgf-l a>i,.dgf.home .dgf-ch button[data-c=all],.dgf.home .dgf-ch button[data-c=関東],.dgf.home .dgf-ch button[data-c=中部],.dgf.home .dgf-ch button[data-c=関西],.dgf.home .dgf-ch button[data-c=そのほか],.t-dgp-b .dgf-ch{display:none!important}' +
  '.dgf-rw b,.dgf.home .dgf-u{display:block;font-family:var(--f-min,serif);font-size:1.08rem;font-weight:600;letter-spacing:.04em}' +
  '.dgf-rw small,.dgf.home .dgf-m{display:block;font-size:.74rem;color:rgba(255,255,255,.85);opacity:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
  '.dgf-tg{display:flex;flex-wrap:wrap;gap:6px;margin-top:9px}' +
  '.dgf-tg span{font-size:.74rem;line-height:1.3;padding:5px 10px;border-radius:999px;background:#fff;color:var(--b);font-weight:700}' +
  '.dgf-tg span i{font-style:normal;font-weight:500;opacity:.7;margin-right:5px}' +
  '.dgf-tg span.no{background:rgba(255,255,255,.16);color:#fff;border:1px solid rgba(255,255,255,.4)}' +
  '.dgf-tg span.ck{background:none;color:rgba(255,255,255,.85);border:1px dashed rgba(255,255,255,.6)}' +
  '.dgf.home .dgf-p{margin-top:8px}.dgf.home .dgf-p em{background:rgba(255,255,255,.16);color:#fff;border:1px solid rgba(255,255,255,.35)}.dgf.home .dgf-p em.rq,.dgf.home .dgf-p em.no{background:#fff;color:var(--b);border-color:#fff}' +
  '.dgf.home .dgf-more{border:1px solid rgba(255,255,255,.8);color:#fff;margin-top:4px;font-weight:700}' +
  '.dgf.home .dgf-0{background:rgba(255,255,255,.94);color:#222}' +
  '.dgf.home .dgf-bk{display:none}' +
  '.dgf-all{display:block;margin:18px auto 0;padding:12px 22px;border:0;border-radius:999px;background:#fff;color:#14171f;font:inherit;font-size:.86rem;font-weight:700;letter-spacing:.06em;cursor:pointer}' +
  '.dgf.home:not(.q) .dgf-n,.dgf.home:not(.q) .dgf-l,.dgf.home:not(.q) .dgf-more{display:none}.dgf.home.q .dgf-ex,.dgf.home.q .dgf-all{display:none}' +
  '.t-dg .pg-lens{animation:pgDg 5s ease-in-out infinite}@keyframes pgDg{0%,100%{transform:translate(0,0)}50%{transform:translate(-30px,-44px)}}' +
  '.pt-dg-w{grid-column:1/-1}.pt-dg-w .im{aspect-ratio:2/1}' +
  '.pt-sr{position:absolute;left:7%;right:7%;top:12%;bottom:12%;display:flex;flex-direction:column;gap:2.2cqw;padding:3.4cqw 3.6cqw;border-radius:3.4cqw;background:rgba(255,255,255,.94);color:#3a1028;box-shadow:0 3cqw 6cqw -2cqw rgba(60,0,30,.5);text-align:left}' +
  '.pt-sq{display:flex;align-items:center;gap:1.6cqw;padding:1.6cqw 2.6cqw;border-radius:99px;background:#f4eef1;font-size:3.2cqw;font-weight:700}.pt-sq svg{width:3.4cqw;height:3.4cqw;flex:none}.pt-sq em{font-style:normal;border-right:.4cqw solid #7d1d4c;padding-right:.4cqw;animation:ptCar 1s step-end infinite}' +
  '@keyframes ptCar{50%{border-color:transparent}}' +
  '.pt-sl{display:flex;align-items:center;gap:1.4cqw;flex-wrap:nowrap;overflow:hidden;padding:1.2cqw 0;border-top:1px solid #eee}' +
  '.pt-sl b{font-family:var(--f-min,serif);font-size:3.4cqw;font-weight:600;flex:none;margin-right:1cqw}' +
  '.pt-sl span{flex:none;font-size:2.5cqw;padding:.6cqw 1.8cqw;border-radius:99px;background:#7d1d4c;color:#fff;font-weight:700}.pt-sl span.no{background:#eee;color:#777}' +
  '.t-dgw[hidden]{display:none}.t-dgw{margin:40px 0 10px}' +
  '@media(min-width:1024px){.pt-dg-w{grid-column:1/-1}.pt-dg-w .im{aspect-ratio:3/1}}' +
  '.dgf.home{padding:0!important}.dgf.home .dgf-l{grid-template-columns:minmax(0,1fr)!important}' +
  /* 大学別ページの下：ページの明るい地に合わせる（出願資格と同じ線・明朝・淡い色。暗い箱と頭文字はやめた 2026-12-11） */
  '.dgf:not(.home){margin-top:44px;padding:22px 0 0;background:none;color:var(--ink,#14171d);border-radius:0;border-top:2px solid var(--ink,#14171d);overflow:visible}' +
  '.dgf:not(.home):before,.dgf:not(.home):after{display:none}' +
  '.dgf:not(.home) .kk{font-size:.95rem;color:var(--sub,#5b616b);opacity:1}' +
  '.dgf:not(.home) h2{font-weight:800;font-size:1.5rem;margin:2px 0 14px}' +
  '.dgf:not(.home) .dgf-box{background:#fff;border:1px solid var(--line,#dedad0);box-shadow:none}' +
  '.dgf:not(.home) .dgf-box:focus-within{border-color:var(--ink,#14171d)}' +
  '.dgf:not(.home) .dgf-ch{margin:12px 0 0;padding:0 0 4px}' +
  '.dgf:not(.home) .dgf-ch button{border:1px solid var(--line,#dedad0);background:#fff;color:var(--ink,#14171d);padding:6px 12px;font-size:.8rem}' +
  '.dgf:not(.home) .dgf-ch button[aria-pressed=true]{background:var(--ink,#14171d);color:#fff;border-color:var(--ink,#14171d)}' +
  '.dgf:not(.home) .dgf-n{color:var(--sub,#5b616b);opacity:1;margin:14px 0 0;font-size:.76rem}' +
  '.dgf:not(.home) .dgf-l{gap:0;border-top:1px solid var(--line,#dedad0);margin-top:8px}' +
  '.dgf:not(.home) .dgf-l a,.dgf:not(.home) .dgf-l .dgf-me{background:none;color:var(--ink,#14171d);border-radius:0;border-bottom:1px solid var(--line,#dedad0);padding:13px 2px}' +
  '.dgf:not(.home) .dgf-l a:hover{background:none}.dgf:not(.home) .dgf-l a:hover .dgf-u{text-decoration:underline;text-underline-offset:3px}' +
  '.dgf:not(.home) .dgf-l .dgf-me{opacity:.45}' +
  '.dgf:not(.home) .dgf-ic{display:none}' +
  '.dgf:not(.home) .dgf-u{font-family:var(--min,serif);font-weight:800;font-size:1.02rem}' +
  '.dgf:not(.home) .dgf-m{color:var(--sub,#5b616b);opacity:1;font-size:.76rem}' +
  '.dgf:not(.home) .dgf-p{gap:5px;margin-top:6px}' +
  '.dgf:not(.home) .dgf-p em{border-radius:6px;background:#f1f0eb;color:var(--sub,#5b616b);font-size:.68rem;padding:2px 8px}' +
  '.dgf:not(.home) .dgf-p em.rq{background:color-mix(in srgb,var(--c2,#ffb04a) 16%,#fff);box-shadow:inset 3px 0 0 var(--c1,#1d2440);color:var(--ink,#14171d);padding-left:10px}' +
  '.dgf:not(.home) .dgf-l i{color:var(--sub,#5b616b);opacity:1}' +
  '.dgf:not(.home) .dgf-more{border-color:var(--ink,#14171d);color:var(--ink,#14171d);background:#fff}' +
  '.dgf:not(.home) .dgf-0{background:#fff;border:1px solid var(--line,#dedad0)}' +
  '.dgf:not(.home) .dgf-bk{color:var(--ink,#14171d);opacity:1;text-underline-offset:3px}' +
  '@media(min-width:900px){.dgf:not(.home){padding:26px 0 0}.dgf:not(.home) .dgf-l{column-gap:28px}}' +
  '.t-dgp .dgf-ex,.t-dgp .dgf-all{display:none!important}.t-dgp .dgf-n{margin-top:18px}.t-dgp-b .dgf-box,.t-dgp-b .dgf-gr,.t-dgp-b .dgf-x{display:none!important}.t-dgp-b .dgf-n{margin-top:0}' +
  '@media(min-width:900px){.dgf{padding:34px 30px 28px}.dgf-ch{margin:14px 0 0;padding:0 0 4px;flex-wrap:wrap}.dgf-l{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}}';
  // 大学別ページは app.css を読まないので、ホームの目玉タイル（.tile）の型をそのまま写して使う
  if (!document.querySelector('link[href*="/app.css"]')) css += "@keyframes tkDrift{0%{transform:translate(0,0) rotate(0)}50%{transform:translate(4%,-3%) rotate(8deg)}100%{transform:translate(-3%,4%) rotate(-6deg)}}\n.tile{--gl:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .3 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\");--gd:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .1 0 0 0 0 .05 0 0 0 0 .2 0 0 0 .4 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\");position:relative;overflow:hidden;isolation:isolate;border-radius:26px;color:#fff;background:var(--b);text-align:center}\n.tile::before{content:\"\";position:absolute;inset:-40%;z-index:-2;background:radial-gradient(circle at 22% 24%,var(--x1) 0,transparent 30%),radial-gradient(circle at 80% 30%,var(--x2) 0,transparent 34%),radial-gradient(circle at 30% 80%,var(--x3) 0,transparent 30%),radial-gradient(circle at 78% 82%,var(--x4) 0,transparent 28%),radial-gradient(circle at 52% 52%,var(--x5) 0,transparent 46%);animation:tkDrift 18s ease-in-out infinite alternate}\n.tile::after{content:\"\";position:absolute;inset:0;z-index:-1;background:var(--gl),var(--gd);background-size:180px 180px;pointer-events:none}\n.t-head{padding:48px 24px 0}\n.t-k{display:flex;justify-content:center;align-items:baseline;gap:10px;margin:0;font-size:.8rem;font-weight:700;letter-spacing:.22em;color:rgba(255,255,255,.92)}\n.t-k i{font-family:var(--f-lat,var(--lat,serif));font-style:italic;font-weight:400;font-size:1.5rem;letter-spacing:0}\n.tile h2{margin:14px 0 0;font-family:var(--f-min,var(--min,serif));font-size:clamp(2rem,9.4vw,2.7rem);font-weight:600;line-height:1.4;letter-spacing:.06em;color:#fff;text-shadow:0 2px 18px rgba(20,10,60,.25)}\n.tile .t-s{margin:14px auto 0;max-width:21em;font-size:.84rem;line-height:1.9;color:rgba(255,255,255,.9)}\n.t-body{padding:26px 20px 30px}\n.pg{display:block;width:min(52vw,210px);height:auto;margin:0 auto 22px;filter:drop-shadow(0 10px 22px rgba(10,0,40,.22));overflow:visible}\n.pg{transition:transform .3s}\n.t-dg{margin:56px -8px 0;text-align:center;font-family:var(--f-go,var(--min,serif))}.t-dg .t-head{padding-top:44px}@media(min-width:760px){.t-dg{margin-left:-28px;margin-right:-28px}.t-dg .t-head{padding:64px 44px 0}.t-dg .t-body{padding:30px 40px 44px}}";
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function nz(s) {
    s = (s || '').normalize('NFKC').toLowerCase()
      .replace(/[ァ-ヶ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0x60); })
      .replace(/國/g, '国').replace(/學/g, '学').replace(/應/g, '応').replace(/[\s・、，,。（）()「」]/g, '');
    return s;
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  D.forEach(function (d) {
    d.h = nz([d.u, d.m, d.y, d.k, d.r, d.t === 'suisen' ? '学校推薦型選抜 推薦 公募 国公立' : '総合型選抜 ao 自己推薦', d.x,
      d.p.map(function (p) { return p[1]; }).join(' ')].join(' '));
  });
  var CH = [['all', 'すべて'], ['sougou', '総合型選抜'], ['suisen', '学校推薦型'], ['nohyo', '評定の条件なし'], ['heigan', '併願できる'],
    ['関東', '関東'], ['中部', '中部'], ['関西', '関西'], ['そのほか', 'そのほか']];
  var BY = {}; D.forEach(function (d) { BY[d.s] = d; });
  var TIER = { '早慶上智ICU': 1, '旧帝': 1, 'GMARCH': 2, '関関同立': 2, '成成明学獨國武': 3, '日東駒専': 4, '産近甲龍': 4, '大東亜帝国': 5 };
  function grp(d) { var m = d.k.match(/早慶上智ICU|旧帝|GMARCH|関関同立|成成明学獨國武|日東駒専|産近甲龍|大東亜帝国/); return m ? m[0] : ''; }
  function hyo(d) { // 出願資格の評定：数字（なし=0、読めない=null）
    var t = (d.e && d.e[1] || []).filter(function (x) { return x[0] === '評定'; })[0];
    if (!t) return null; if (/^なし/.test(t[1])) return 0;
    var m = t[1].match(/[1-5]\.\d/); return m ? +m[0] : null;
  }
  function tier(d) { var g = grp(d); if (g) return TIER[g]; var h = hyo(d); return h == null || h === 0 ? null : h >= 4 ? 2 : h >= 3.5 ? 3 : 4; }
  function canH(d) { return d.p.some(function (p) { return p[1].indexOf('併願できる') === 0; }); }
  function near(a, b) {
    var s = 0;
    if (a.u === b.u) s += 6;
    if (canH(b)) s += 4;
    var ga = grp(a), gb = grp(b), ta = tier(a), tb = tier(b);
    if (ga && ga === gb) s += 4; else if (ta && tb) s += ta === tb ? 2 : Math.abs(ta - tb) === 1 ? 1 : 0;
    if (a.r === b.r) s += 2;
    if (a.t === b.t) s += 1;
    var ha = hyo(a), hb = hyo(b);
    if (ha != null && hb != null) s += ha === 0 && hb === 0 ? 1 : Math.abs(ha - hb) <= .3 ? 1.5 : Math.abs(ha - hb) <= .6 ? .5 : 0;
    var hg = window.NZ_HG || {}, n = hg[a.s < b.s ? a.s + '|' + b.s : b.s + '|' + a.s] || 0;
    if (n >= 2) s += 2 * Math.log(1 + n) / Math.LN2; // 一緒に志望校に登録された数（2組以上から）
    return s;
  }
  function okC(d, c) {
    if (c === 'all') return true;
    if (c === 'sougou' || c === 'suisen') return d.t === c;
    if (c === 'nohyo') return d.p.some(function (p) { return p[1].indexOf('評定の条件なし') === 0; });
    if (c === 'heigan') return d.p.some(function (p) { return p[1].indexOf('併願できる') === 0; });
    return d.r === c;
  }
  var PAL = [['#ffd36b','#ff7a59','#e0644a'],['#5cf0ff','#a05cff','#2338b0'],['#7ad6a8','#3fc6d0','#1f7a6b'],['#ff9ab8','#ffd36b','#c2456e'],['#9fc5ff','#5c7aff','#24306b'],['#ffe28a','#7ad6a8','#3d7a3a']];
  function make(nav, home, page) {
  var chip = 'all', open = false;
  var sec = document.createElement('section');
  sec.className = 'dgf' + (home ? ' home' : ''); sec.setAttribute('aria-label', '大学をさがす');
  var GR = ['早慶上智ICU', 'GMARCH', '関関同立', '日東駒専', '産近甲龍', '大東亜帝国'];
  var U = [], UI = {};
  D.forEach(function (d) { if (!(d.u in UI)) { UI[d.u] = U.length; U.push(d); } });
  function pal(u) { return PAL[(UI[u] || 0) % PAL.length]; }
  var LB = { '評定': '評定平均', '英語': '英語資格', '併願': '併願・専願', '推薦': '校長の推薦', '卒業': '卒業年', '共テ': '共通テスト', '活動': '活動実績', 'その他': 'そのほか' };
  // 例カード：数字や英検が見える大学を手で選ぶ（ないときは自動）
  var EXS = ['keio-sougou', 'aiu-sougou', 'icu-sougou', 'waseda-sougou', 'tokai-suisen', 'konan-koubo', 'tsuru-suisen', 'aichi-shukutoku-sougou'];
  var EX = EXS.map(function (sl) { return D.filter(function (d) { return d.s === sl && d.e && d.e.length; })[0]; }).filter(Boolean);
  if (EX.length < 3) EX = U.filter(function (d) { return d.e && d.e.length && d.e[1].length >= 3; }).slice(0, 8);
  function tags(d) {
    if (!d.e || !d.e.length) return d.p.map(function (p) { return '<span class="' + (p[0] === 'rq' || p[0] === 'no' ? 'on' : 'no') + '">' + esc(p[1]) + '</span>'; }).join('');
    return d.e[1].map(function (t) { return '<span class="' + t[2] + '"><i>' + esc(LB[t[0]] || t[0]) + '</i>' + esc(t[1]) + '</span>'; }).join('');
  }
  EX = EX.slice(0, 3).map(function (d) {
    return '<a class="dgf-rw" href="/daigaku/' + d.s + '"><b>' + esc(d.u) + '</b><small>' + esc(d.e[0] || d.m) + '</small><span class="dgf-tg">' + tags(d) + '</span></a>';
  }).join('');
  var wrap = sec;
  if (home) {
    wrap = document.createElement('section');
    wrap.className = 'tile c5 t-big t-dg'; wrap.setAttribute('aria-label', '大学をさがす');
    wrap.innerHTML = '<div class="t-head"><svg class="pg" viewBox="0 0 200 160" aria-hidden="true">' +
      '<rect x="30" y="10" width="120" height="140" rx="10" fill="#fff" opacity=".92"/>' +
      '<rect x="46" y="28" width="56" height="9" rx="4.5" fill="var(--b)" opacity=".45"/>' +
      '<g fill="var(--b)"><rect x="46" y="54" width="88" height="18" rx="9" opacity=".22"/><rect x="46" y="82" width="88" height="18" rx="9" opacity=".22"/><rect x="46" y="110" width="88" height="18" rx="9" opacity=".22"/></g>' +
      '<g fill="#fff"><rect x="50" y="58" width="30" height="10" rx="5"/><rect x="50" y="86" width="30" height="10" rx="5"/><rect x="50" y="114" width="30" height="10" rx="5"/></g>' +
      '<g class="pg-lens"><circle cx="148" cy="104" r="28" fill="rgba(255,255,255,.25)" stroke="#fff" stroke-width="10"/><path d="M168 124l22 22" stroke="#fff" stroke-width="14" stroke-linecap="round"/><text x="148" y="116" text-anchor="middle" font-family="Shippori Mincho,serif" font-size="32" font-weight="600" fill="#fff">大</text></g></svg>' +
      '<p class="t-k">' + (nav.closest('.tl') ? '<i>01</i>' : '') + '大学別</p><h2>志望校の<br>出願資格を調べる</h2><p class="t-s">評定平均・英検・併願できるか。' + U.length + '大学・' + D.length + 'の入試を、大学の要項から。</p></div><div class="t-body"></div>';
    wrap.querySelector('.t-body').appendChild(sec);
    // 大学別ページの下：絵・見出し・説明は外し、大学名のタイルだけ（RYO 2026-12-11「大学名のタイルだけあれば」）
    if (page) {
      wrap.removeChild(wrap.querySelector('.t-head')); wrap.classList.add('t-dgp');
      if (/[?&]dgv=b/.test(location.search) || PAGEV === 'b') wrap.classList.add('t-dgp-b');
    }
  }
  sec.innerHTML = (home ? '' : '<p class="kk">FIND A UNIVERSITY</p><h2>大学をさがす</h2>') +
    '<div class="dgf-box"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>' +
    '<input type="search" enterkeyhint="search" autocomplete="off" placeholder="大学名・学部・入試でさがす" aria-label="大学名・学部・入試でさがす">' +
    '<button type="button" class="dgf-x" aria-label="入力を消す" hidden>×</button></div>' +
    (home ? '<div class="dgf-gr" role="group" aria-label="大学群でさがす">' + GR.map(function (g) { return '<button type="button" data-q="' + g + '">' + g + '</button>'; }).join('') + '</div>' : '') +
    '<div class="dgf-ch" role="group" aria-label="しぼりこみ">' + CH.map(function (c) {
      var n = D.filter(function (d) { return okC(d, c[0]); }).length;
      return '<button type="button" data-c="' + c[0] + '" aria-pressed="' + (c[0] === 'all') + '">' + c[1] + '<b>' + n + '</b></button>';
    }).join('') + '</div>' +
    (home ? '<div class="dgf-ex"><p>たとえば、こんなふうに</p>' + EX + '</div>' : '') +
    '<p class="dgf-n" aria-live="polite"></p><ul class="dgf-l"></ul><button type="button" class="dgf-more" hidden></button>' +
    (home ? '<button type="button" class="dgf-all">すべての大学・入試を見る（' + D.length + '件）</button>' : '') +
    '<div class="dgf-so" hidden></div><div class="dgf-0" hidden></div><a class="dgf-bk" href="/hondana/">攻略の手引き 本棚（大学・学部ごとの手引き）を見る →</a>';
  nav.replaceWith(wrap);
  var inp = sec.querySelector('input'), x = sec.querySelector('.dgf-x'), ul = sec.querySelector('.dgf-l'),
    n = sec.querySelector('.dgf-n'), more = sec.querySelector('.dgf-more'), zero = sec.querySelector('.dgf-0'), so = sec.querySelector('.dgf-so');
  // まだページのない大学（/daigaku/soto.js）：大学の公式の入試ページへつなぐ。打ち始めたときに読み込む
  function soto(toks) {
    if (page || !toks.length) { so.hidden = true; return 0; }
    if (!window.NZ_SOTO) {
      if (!window.NZ_SOTO_L) { window.NZ_SOTO_L = 1; var j = document.createElement('script'); j.src = '/daigaku/soto.js?v=' + SOTOV; j.onload = function () { document.dispatchEvent(new Event('nz-soto')); }; document.head.appendChild(j); }
      so.hidden = true; return 0;
    }
    var h = window.NZ_SOTO.filter(function (d) {
      var nm = nz(d[0]);
      return toks.every(function (t) { var u = t.replace(/(大学|だいがく|大|だい)$/, ''); return u && (nm.indexOf(t) >= 0 || nm.replace(/大学$/, '').indexOf(u) >= 0); });
    });
    var u0 = toks[0] ? toks[0].replace(/(大学|大)$/, '') : '';
    h.sort(function (a, b) { return (nz(b[0]).indexOf(u0) === 0) - (nz(a[0]).indexOf(u0) === 0) || a[0].length - b[0].length; });
    so.hidden = !h.length;
    so.innerHTML = h.length ? '<p>ページのない大学は、公式サイトへ</p><ul class="dgf-l">' + h.slice(0, 12).map(function (d) {
      return '<li><a href="' + esc(d[2]) + '" target="_blank" rel="noopener"><span class="dgf-u">' + esc(d[0]) + '</span><span class="dgf-m">' + { k: '国立', p: '公立', s: '私立' }[d[1]] + '・' + (d[3] ? '公式サイトを開く' : '公式の入試ページを開く') + ' ↗</span></a></li>';
    }).join('') + '</ul>' : '';
    return h.length;
  }
  document.addEventListener('nz-soto', function () { draw(); });
  function row(d) {
    if (home) return '<li><a href="/daigaku/' + d.s + '"><span class="dgf-u">' + esc(d.u) + '</span><span class="dgf-m">' + esc(d.m) + '</span><span class="dgf-tg">' + tags(d) + '</span></a></li>';
    var ic = '<span class="dgf-ic' + (d.t === 'suisen' ? ' s' : '') + '" aria-hidden="true"' + (home ? ' style="--ic:' + pal(d.u)[2] + '"' : '') + '>' + esc(d.u.charAt(0)) + '</span>';
    var pp = d.p.map(function (p) { return '<em class="' + p[0] + '">' + esc(p[1]) + '</em>'; }).join('') + '<em>' + esc(d.r) + '</em>';
    var tx = '<span class="dgf-tx"><span class="dgf-u">' + esc(d.u) + '</span><span class="dgf-m">' + esc(d.m) + '</span><span class="dgf-p">' + pp + '</span></span>';
    if (d.s === here) return '<li><span class="dgf-me">' + ic + tx + '<i>このページ</i></span></li>';
    return '<li><a href="/daigaku/' + d.s + '">' + ic + tx + '<i aria-hidden="true">→</i></a></li>';
  }
  // 併願しやすい順（RYO 2026-12-12「併用で」）：条件の近さ（併願できるか・大学群・地域・評定）＋志望校の登録で一緒に選ばれた数（/api/heigan）
  function base() {
    if (page) return here ? [here] : [];
    var f = []; try { f = JSON.parse(localStorage.getItem('nz_fav') || '[]'); } catch (e) {}
    return Array.isArray(f) ? f.filter(function (s) { return BY[s]; }) : [];
  }
  function order(list) {
    var bs = base(); if (!bs.length) return list;
    var sc = {}, idx = {};
    D.forEach(function (d, i) { idx[d.s] = i; });
    list.forEach(function (d) {
      if (bs.indexOf(d.s) >= 0) { sc[d.s] = page ? 1e9 : -1e9; return; }
      var t = 0; bs.forEach(function (b) { t += near(BY[b], d); }); sc[d.s] = t / bs.length;
    });
    return list.slice().sort(function (a, b) { return (sc[b.s] - sc[a.s]) || (idx[a.s] - idx[b.s]); });
  }
  function olabel() {
    var bs = base(); if (!bs.length) return '検索の多い順';
    if (page) return BY[here].u + 'と併願しやすい順';
    var us = []; bs.forEach(function (s) { if (us.indexOf(BY[s].u) < 0) us.push(BY[s].u); });
    return 'あなたの志望校（' + us[0] + (us.length > 1 ? 'ほか' : '') + '）と併願しやすい順';
  }
  if (!window.NZ_HG && !/^(localhost|127\.)/.test(location.hostname)) {
    window.NZ_HG = {}; fetch(location.hostname === 'nennainyushi.com' ? 'https://nennai-zemi.pages.dev/api/heigan' : '/api/heigan').then(function (r) { return r.ok ? r.json() : {}; }).then(function (j) {
      if (j && j.p) { window.NZ_HG = j.p; document.dispatchEvent(new Event('nz-hg')); }
    }).catch(function () {});
  }
  document.addEventListener('nz-hg', function () { draw(); });
  function draw() {
    var raw = inp.value.trim();
    var toks = inp.value.normalize('NFKC').split(/[\s　]+/).map(nz).filter(Boolean);
    var hit = D.filter(function (d) {
      return okC(d, chip) && toks.every(function (t) {
        var u = t.replace(/(大学|だいがく|大|だい)$/, '');
        if (u !== t) return !u || nz(d.u + d.y + d.k).indexOf(u) >= 0;
        return d.h.indexOf(t) >= 0;
      });
    });
    x.hidden = !raw;
    if (home) { sec.classList.toggle('q', !!page || !!toks.length || chip !== 'all' || open);
      sec.querySelectorAll('.dgf-gr button').forEach(function (z) { z.setAttribute('aria-pressed', z.getAttribute('data-q') === raw); }); }
    var lim = page ? (open ? 999 : 12) : (!toks.length && chip === 'all' && !open) ? 8 : (home && !open ? 6 : 999);
    hit = order(hit);
    ul.innerHTML = hit.slice(0, lim).map(row).join('');
    more.hidden = hit.length <= lim; more.textContent = 'あと' + (hit.length - lim) + '件を見る';
    n.textContent = toks.length || chip !== 'all' ? hit.length + '件' + (raw ? '（「' + raw + '」）' : '') : '大学・入試のページ ' + D.length + '件（' + olabel() + '）';
    var sn = soto(toks);
    zero.hidden = !!hit.length;
    if (!hit.length) zero.innerHTML = '<b>「' + esc(raw || '') + '」</b>のページは、まだありません。' + (sn ? '上の大学の公式サイトで、日程と出願の条件を確かめられます。' : '') + '<br>志望校・学部・入試に合わせた「攻略の手引き」なら、どの大学でも無料で作ってお渡しします。<br><a href="' + LINE + '" target="_blank" rel="noopener">LINEで手引きをもらう</a>';
  }
  inp.addEventListener('input', function () { open = false; draw(); });
  inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') inp.blur(); });
  x.addEventListener('click', function () { inp.value = ''; draw(); inp.focus(); });
  more.addEventListener('click', function () { open = true; draw(); });
  if (home) sec.querySelector('.dgf-all').addEventListener('click', function () { open = true; draw(); });
  if (home) sec.querySelector('.dgf-gr').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    inp.value = b.getAttribute('data-q'); open = false; draw();
  });
  sec.querySelector('.dgf-ch').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    chip = (home && chip === b.getAttribute('data-c')) ? 'all' : b.getAttribute('data-c');
    sec.querySelectorAll('.dgf-ch button').forEach(function (z) { z.setAttribute('aria-pressed', z.getAttribute('data-c') === chip); });
    draw();
  });
  draw();
  }
  var dgk = document.getElementById('dgk');
  if (dgk) { var uu = {}; D.forEach(function (d) { uu[d.u] = 1; }); dgk.textContent = Object.keys(uu).length + '大学・' + D.length + 'の入試'; }
  // 文章の中の大学の数（<span data-dgu>）は、いつも実際の数にそろえる
  [].forEach.call(document.querySelectorAll('[data-dgu]'), function (x) { var u = {}; D.forEach(function (d) { u[d.u] = 1; }); x.textContent = Object.keys(u).length; });
  homes.forEach(function (m) { make(m, true); });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-dgopen]'); if (!b) return;
    var w = document.getElementById(b.getAttribute('data-dgopen')); if (!w) return;
    w.hidden = false; w.scrollIntoView({ behavior: 'smooth', block: 'start' });
    var i = w.querySelector('input'); if (i) setTimeout(function () { i.focus({ preventScroll: true }); }, 400);
  });
  if (oth) make(oth, true, true);
})();
