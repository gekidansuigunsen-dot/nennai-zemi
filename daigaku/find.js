/* 大学をさがす（/daigaku/ の各ページの下）。データは /daigaku/list.js（window.NZ_DG）。nav.oth を置き換える。 */
(function () {
  var D = window.NZ_DG, home = document.getElementById('dgf-home'), nav = home || document.querySelector('nav.oth');
  if (!D || !nav) return;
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
  '.dgf.home{margin:0 0 22px;padding:24px 18px 20px;border-radius:24px;--c1:#14193a;--c2:#ff7a59;--c3:#3fc6d0;--c4:#ffd166;box-shadow:0 18px 40px -18px rgba(20,25,58,.55)}' +
  '.dgf.home:before{width:260px;height:260px;right:-70px;top:-90px;opacity:.7}' +
  '.dgf.home .dgf-g{position:absolute;inset:0;z-index:0;opacity:.18;mix-blend-mode:overlay;background-image:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%27160%27 height=%27160%27%3E%3Cfilter id=%27n%27%3E%3CfeTurbulence type=%27fractalNoise%27 baseFrequency=%27.9%27/%3E%3C/filter%3E%3Crect width=%27100%25%27 height=%27100%25%27 filter=%27url(%23n)%27/%3E%3C/svg%3E")}' +
  '.dgf.home .kk{display:flex;align-items:center;gap:8px}.dgf.home .kk em{font-style:normal;letter-spacing:.06em;font-family:inherit;font-size:.7rem;font-weight:700;background:var(--c4);color:#111;border-radius:999px;padding:2px 9px}' +
  '.dgf.home h2{font-size:1.9rem;line-height:1.3;margin:6px 0 6px;letter-spacing:.02em}' +
  '.dgf.home h2 span{background:linear-gradient(transparent 62%,rgba(255,209,102,.85) 62%);padding:0 2px}' +
  '.dgf.home .dgf-ld{font-size:.88rem;line-height:1.7;opacity:.85;margin:0 0 16px}' +
  '.dgf-gr{display:flex;gap:8px;overflow-x:auto;margin:12px -18px 0;padding:0 18px 2px;scrollbar-width:none}.dgf-gr::-webkit-scrollbar{display:none}' +
  '.dgf-gr span{flex:none;font-size:.74rem;opacity:.7;align-self:center}' +
  '.dgf-gr button{flex:none;border:0;background:var(--c4);color:#111;border-radius:10px;padding:7px 12px;font-size:.84rem;font-weight:700;font-family:inherit;cursor:pointer;white-space:nowrap}' +
  '.dgf.home .dgf-bk{display:none}' +
  '@media(min-width:900px){.dgf.home h2{font-size:2.3rem}.dgf-gr{margin:12px 0 0;padding:0;flex-wrap:wrap}}' +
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
  var chip = 'all', open = false;
  var sec = document.createElement('section');
  sec.className = 'dgf' + (home ? ' home' : ''); sec.setAttribute('aria-label', '大学をさがす');
  if (home) sec.id = 'dgf-home';
  var GR = ['早慶', 'GMARCH', '関関同立', '日東駒専', '産近甲龍', '大東亜帝国'];
  sec.innerHTML = (home ? '<i class="dgf-g" aria-hidden="true"></i><p class="kk">FIND A UNIVERSITY<em>NEW</em></p><h2>志望校の入試を、<br><span>' + D.map(function (d) { return d.u; }).filter(function (u, i, a) { return a.indexOf(u) === i; }).length + '大学</span>から。</h2>' +
      '<p class="dgf-ld">評定・英検・併願できるか。大学の要項で確かめた出願資格を、大学名ひとつで。</p>'
    : '<p class="kk">FIND A UNIVERSITY</p><h2>大学をさがす</h2>') +
    '<div class="dgf-box"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>' +
    '<input type="search" enterkeyhint="search" autocomplete="off" placeholder="大学名・学部・入試でさがす" aria-label="大学名・学部・入試でさがす">' +
    '<button type="button" class="dgf-x" aria-label="入力を消す" hidden>×</button></div>' +
    (home ? '<div class="dgf-gr" role="group" aria-label="大学群でさがす"><span>大学群で</span>' + GR.map(function (g) { return '<button type="button" data-q="' + g + '">' + g + '</button>'; }).join('') + '</div>' : '') +
    '<div class="dgf-ch" role="group" aria-label="しぼりこみ">' + CH.map(function (c) {
      var n = D.filter(function (d) { return okC(d, c[0]); }).length;
      return '<button type="button" data-c="' + c[0] + '" aria-pressed="' + (c[0] === 'all') + '">' + c[1] + '<b>' + n + '</b></button>';
    }).join('') + '</div>' +
    '<p class="dgf-n" aria-live="polite"></p><ul class="dgf-l"></ul><button type="button" class="dgf-more" hidden></button>' +
    '<div class="dgf-0" hidden></div><a class="dgf-bk" href="/hondana/">攻略の手引き 本棚（大学・学部ごとの手引き）を見る →</a>';
  nav.replaceWith(sec);
  var inp = sec.querySelector('input'), x = sec.querySelector('.dgf-x'), ul = sec.querySelector('.dgf-l'),
    n = sec.querySelector('.dgf-n'), more = sec.querySelector('.dgf-more'), zero = sec.querySelector('.dgf-0');
  function row(d) {
    var ic = '<span class="dgf-ic' + (d.t === 'suisen' ? ' s' : '') + '" aria-hidden="true">' + esc(d.u.charAt(0)) + '</span>';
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
    var lim = (!toks.length && chip === 'all' && !open) ? (home ? 3 : 8) : (home && !open ? 6 : 999);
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
})();
