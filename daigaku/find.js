/* 大学をさがす（/daigaku/ の各ページの下）。データは /daigaku/list.js（window.NZ_DG）。nav.oth を置き換える。 */
(function () {
  var D = window.NZ_DG, homes = [].slice.call(document.querySelectorAll('.dgf-mount')), oth = document.querySelector('nav.oth');
  if (!D || (!homes.length && !oth)) return;
  var here = (location.pathname.match(/daigaku\/([^/.?#]+)/) || [])[1] || '';
  var LINE = 'https://lin.ee/QtevyPN';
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
  '.dgf-bk{display:block;margin-top:14px;color:#fff;font-size:.85rem;opacity:.85}' +
  '.dgf.home{margin:6px 0 30px;padding:0;background:none;color:#111;border-radius:0;overflow:visible}' +
  '.dgf.home:before,.dgf.home:after{display:none}' +
  '.dgf.home h2{font-family:"Shippori Mincho",var(--min,serif);font-weight:700;font-size:1.75rem!important;line-height:1.3!important;margin:0 0 4px!important;color:#111;letter-spacing:.02em}' +
  '.dgf.home .dgf-sub{font-size:.8rem;color:#777;margin:0 0 14px;line-height:1.6}.dgf.home .dgf-sub b{color:#111;background:linear-gradient(transparent 60%,#ffe066 60%);padding:0 2px}' +
  '.dgf.home .dgf-box{background:#f2f1ed;border:0;border-radius:16px;box-shadow:none;padding:0 8px 0 16px;transition:background .2s,box-shadow .2s}' +
  '.dgf.home .dgf-box:focus-within{background:#fff;box-shadow:0 0 0 2px #111}' +
  '.dgf.home .dgf-box input{padding:16px 0;font-size:16px}' +
  '.dgf-gr{display:flex;gap:6px;overflow-x:auto;margin:10px 0 0;padding:0 0 2px;scrollbar-width:none;align-items:center}.dgf-gr::-webkit-scrollbar{display:none}' +
  '.dgf-gr span{flex:none;font-size:.72rem;color:#999;margin-right:2px}' +
  '.dgf-gr button{flex:none;border:0;background:none;color:#333;padding:6px 8px;font-size:.84rem;font-family:inherit;cursor:pointer;white-space:nowrap;border-bottom:1.5px solid transparent;border-radius:0}' +
  '.dgf-gr button[aria-pressed=true]{border-bottom-color:#111;color:#111;font-weight:700}' +
  '.dgf-ex{margin:22px 0 0}.dgf-ex>p{font-size:.74rem;color:#999;margin:0 0 8px;letter-spacing:.08em}' +
  '.dgf-sw{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;padding:0 0 8px;scrollbar-width:none}.dgf-sw::-webkit-scrollbar{display:none}' +
  '.dgf-cd{flex:none;width:min(70vw,264px);scroll-snap-align:start;background:#fff;border:1px solid #ebe9e3;border-radius:18px;padding:16px 14px 14px;color:#111;text-decoration:none;display:block}' +
  '.dgf-cd h3{font-family:"Shippori Mincho",var(--min,serif);font-size:1.12rem;font-weight:700;margin:0;line-height:1.4}' +
  '.dgf-cd>small{display:block;font-size:.72rem;color:#888;margin:2px 0 10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
  '.dgf-t{display:grid;gap:6px}' +
  '.dgf-t div{border-radius:10px;padding:6px 11px 7px;background:#fff4cf;border-left:4px solid #e3a600}' +
  '.dgf-t div.no{background:#f1f1ef;border-left-color:#c9c9c4}.dgf-t div.no b{color:#777}' +
  '.dgf-t div.ck{background:none;border:1.5px dashed #d3d1ca}.dgf-t div.ck b{color:#999;font-weight:500}' +
  '.dgf-t span{display:block;font-size:.68rem;color:#8a7a4a;letter-spacing:.04em}.dgf-t div.no span,.dgf-t div.ck span{color:#999}' +
  '.dgf-t b{display:block;font-family:"Shippori Mincho",var(--min,serif);font-size:.98rem;line-height:1.35;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
  '.dgf-cd em{display:block;font-style:normal;font-size:.76rem;color:#111;margin-top:10px;text-align:right}' +
  '.dgf.home .dgf-ch{margin:10px 0 0;padding:0 0 2px}' +
  '.dgf.home .dgf-ch button{border:0;background:#f2f1ed;color:#333;font-size:.78rem;padding:6px 12px}' +
  '.dgf.home .dgf-ch button[aria-pressed=true]{background:#111;color:#fff}' +
  '.dgf.home .dgf-n{color:#888;opacity:1;margin:16px 0 0}' +
  '.dgf.home .dgf-l{gap:0}' +
  '.dgf.home .dgf-l a{background:none;color:#111;border-radius:0;border-bottom:1px solid #ececec;padding:14px 0}' +
  '.dgf.home .dgf-l a:hover{background:none}.dgf.home .dgf-l a:hover .dgf-u{text-decoration:underline}' +
  '.dgf.home .dgf-ic{display:none}' +
  '.dgf.home .dgf-u{font-family:"Shippori Mincho",var(--min,serif);font-size:1.05rem}' +
  '.dgf.home .dgf-m{color:#666;opacity:1}' +
  '.dgf.home .dgf-p em{background:#f1f1ef;color:#444}.dgf.home .dgf-p em.rq{background:#fff1b8;color:#111}.dgf.home .dgf-p em.no{background:#e3f4ea;color:#14603a}' +
  '.dgf.home .dgf-l i{color:#bbb;opacity:1}' +
  '.dgf.home .dgf-more{border-color:#111;color:#111;margin-top:14px}' +
  '.dgf.home .dgf-0{background:#f7f7f5}' +
  '.dgf.home .dgf-bk{display:none}' +
  '.dgf-all{display:block;margin:14px 0 0;padding:0;border:0;background:none;color:#111;font-family:inherit;font-size:.85rem;text-decoration:underline;text-underline-offset:4px;cursor:pointer}' +
  '.dgf.home:not(.q) .dgf-ch,.dgf.home:not(.q) .dgf-n,.dgf.home:not(.q) .dgf-l,.dgf.home:not(.q) .dgf-more{display:none}.dgf.home.q .dgf-ex,.dgf.home.q .dgf-all{display:none}' +
  '@media(min-width:900px){.dgf.home h2{font-size:2.2rem!important}.dgf-gr,.dgf.home .dgf-ch{flex-wrap:wrap}.dgf-cd{width:280px}}' +
  '@media(min-width:900px){.dgf{padding:34px 30px 28px}.dgf-ch{margin:14px 0 0;padding:0 0 4px;flex-wrap:wrap}.dgf-l{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}}';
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
  function okC(d, c) {
    if (c === 'all') return true;
    if (c === 'sougou' || c === 'suisen') return d.t === c;
    if (c === 'nohyo') return d.p.some(function (p) { return p[1].indexOf('評定の条件なし') === 0; });
    if (c === 'heigan') return d.p.some(function (p) { return p[1].indexOf('併願できる') === 0; });
    return d.r === c;
  }
  var PAL = [['#ffd36b','#ff7a59','#e0644a'],['#5cf0ff','#a05cff','#2338b0'],['#7ad6a8','#3fc6d0','#1f7a6b'],['#ff9ab8','#ffd36b','#c2456e'],['#9fc5ff','#5c7aff','#24306b'],['#ffe28a','#7ad6a8','#3d7a3a']];
  function make(nav, home) {
  var chip = 'all', open = false;
  var sec = document.createElement('section');
  sec.className = 'dgf' + (home ? ' home' : ''); sec.setAttribute('aria-label', '大学をさがす');
  var GR = ['早慶', 'GMARCH', '関関同立', '日東駒専', '産近甲龍', '大東亜帝国'];
  var U = [], UI = {};
  D.forEach(function (d) { if (!(d.u in UI)) { UI[d.u] = U.length; U.push(d); } });
  function pal(u) { return PAL[(UI[u] || 0) % PAL.length]; }
  var LB = { '評定': '評定平均', '英語': '英語資格', '併願': '併願・専願', '推薦': '校長の推薦', '卒業': '卒業年', '共テ': '共通テスト', '活動': '活動実績', 'その他': 'そのほか' };
  // 例カード：数字や英検が見える大学を手で選ぶ（ないときは自動）
  var EXS = ['keio-sougou', 'aiu-sougou', 'icu-sougou', 'waseda-sougou', 'tokai-suisen', 'konan-koubo', 'tsuru-suisen', 'aichi-shukutoku-sougou'];
  var EX = EXS.map(function (sl) { return D.filter(function (d) { return d.s === sl && d.e && d.e.length; })[0]; }).filter(Boolean);
  if (EX.length < 3) EX = U.filter(function (d) { return d.e && d.e.length && d.e[1].length >= 3; }).slice(0, 8);
  EX = EX.map(function (d) {
    return '<a class="dgf-cd" href="/daigaku/' + d.s + '"><h3>' + esc(d.u) + '</h3><small>' + esc(d.e[0] || d.m) + '</small><div class="dgf-t">' +
      d.e[1].map(function (t) { return '<div class="' + t[2] + '"><span>' + esc(LB[t[0]] || t[0]) + '</span><b>' + esc(t[1]) + '</b></div>'; }).join('') +
      '</div><em>出願資格をくわしく →</em></a>';
  }).join('');
  sec.innerHTML = (home ? '<h2>大学をさがす</h2><p class="dgf-sub"><b>' + U.length + '大学</b>・' + D.length + 'の入試の出願資格を、要項から。</p>'
    : '<p class="kk">FIND A UNIVERSITY</p><h2>大学をさがす</h2>') +
    '<div class="dgf-box"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>' +
    '<input type="search" enterkeyhint="search" autocomplete="off" placeholder="大学名・学部・入試でさがす" aria-label="大学名・学部・入試でさがす">' +
    '<button type="button" class="dgf-x" aria-label="入力を消す" hidden>×</button></div>' +
    (home ? '<div class="dgf-gr" role="group" aria-label="大学群でさがす"><span>大学群で</span>' + GR.map(function (g) { return '<button type="button" data-q="' + g + '">' + g + '</button>'; }).join('') + '</div>' : '') +
    (home ? '<div class="dgf-ex"><p>たとえば</p><div class="dgf-sw">' + EX + '</div></div>' : '') +
    '<div class="dgf-ch" role="group" aria-label="しぼりこみ">' + CH.map(function (c) {
      var n = D.filter(function (d) { return okC(d, c[0]); }).length;
      return '<button type="button" data-c="' + c[0] + '" aria-pressed="' + (c[0] === 'all') + '">' + c[1] + '<b>' + n + '</b></button>';
    }).join('') + '</div>' +
    '<p class="dgf-n" aria-live="polite"></p><ul class="dgf-l"></ul><button type="button" class="dgf-more" hidden></button>' +
    (home ? '<button type="button" class="dgf-all">すべての大学・入試を見る（' + D.length + '件）</button>' : '') +
    '<div class="dgf-0" hidden></div><a class="dgf-bk" href="/hondana/">攻略の手引き 本棚（大学・学部ごとの手引き）を見る →</a>';
  nav.replaceWith(sec);
  var inp = sec.querySelector('input'), x = sec.querySelector('.dgf-x'), ul = sec.querySelector('.dgf-l'),
    n = sec.querySelector('.dgf-n'), more = sec.querySelector('.dgf-more'), zero = sec.querySelector('.dgf-0');
  function row(d) {
    var ic = '<span class="dgf-ic' + (d.t === 'suisen' ? ' s' : '') + '" aria-hidden="true"' + (home ? ' style="--ic:' + pal(d.u)[2] + '"' : '') + '>' + esc(d.u.charAt(0)) + '</span>';
    var pp = d.p.map(function (p) { return '<em class="' + p[0] + '">' + esc(p[1]) + '</em>'; }).join('') + '<em>' + esc(d.r) + '</em>';
    var tx = '<span class="dgf-tx"><span class="dgf-u">' + esc(d.u) + '</span><span class="dgf-m">' + esc(d.m) + '</span><span class="dgf-p">' + pp + '</span></span>';
    if (d.s === here) return '<li><span class="dgf-me">' + ic + tx + '<i>このページ</i></span></li>';
    return '<li><a href="/daigaku/' + d.s + '">' + ic + tx + '<i aria-hidden="true">→</i></a></li>';
  }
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
    if (home) { sec.classList.toggle('q', !!toks.length || chip !== 'all' || open);
      sec.querySelectorAll('.dgf-gr button').forEach(function (z) { z.setAttribute('aria-pressed', z.getAttribute('data-q') === raw); }); }
    var lim = (!toks.length && chip === 'all' && !open) ? 8 : (home && !open ? 6 : 999);
    ul.innerHTML = hit.slice(0, lim).map(row).join('');
    more.hidden = hit.length <= lim; more.textContent = 'あと' + (hit.length - lim) + '件を見る';
    n.textContent = toks.length || chip !== 'all' ? hit.length + '件' + (raw ? '（「' + raw + '」）' : '') : '大学・入試のページ ' + D.length + '件（検索の多い順）';
    zero.hidden = !!hit.length;
    if (!hit.length) zero.innerHTML = '<b>「' + esc(raw || '') + '」</b>のページは、まだありません。<br>志望校・学部・入試に合わせた「攻略の手引き」なら、どの大学でも無料で作ってお渡しします。<br><a href="' + LINE + '" target="_blank" rel="noopener">LINEで手引きをもらう</a>';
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
    chip = b.getAttribute('data-c');
    sec.querySelectorAll('.dgf-ch button').forEach(function (z) { z.setAttribute('aria-pressed', z === b); });
    draw();
  });
  draw();
  }
  homes.forEach(function (m) { make(m, true); });
  if (oth) make(oth, false);
})();
