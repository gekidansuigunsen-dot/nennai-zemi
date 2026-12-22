/* 志望校の出願カレンダー（/nittei、RYO 2026-12-22「3まで全部つくるか」の2）。
   データは /daigaku/nt.js（window.NZ_NT、hub/build-nittei.py が hub/nittei.txt から生成）。
   えらんだ大学は「志望校の登録」と同じ nz_fav（fav.js の window.NZ_FAV）に入る。どの入試を並べるかは nz_nt に {slug:[番号]}。
   ?s=toyo-sougou.0.1~nihon-sougou.0 で開くと、送られてきた並びを見せる（端末の登録は変えない）。 */
(function () {
  var D = window.NZ_NT, F = window.NZ_FAV, root = document.getElementById('nt-app');
  if (!D || !F || !root) return;
  var U = D.u, BY = {}; U.forEach(function (u) { BY[u.s] = u; });
  var CO = ['#f0593e', '#5b4fe0', '#0f9a86', '#d9408a', '#2478d8', '#c98a00', '#7a4a2a', '#3f8f2f', '#9a3fc4', '#0f7f9f', '#b0304a', '#50607a'];
  var WD = '日月火水木金土', MAX = 12;
  var SAMPLE = [['toyo-sougou', [1, 0]], ['musashino-sougou', [0]], ['nihon-sougou', [0]]];
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function loadM() { try { var v = JSON.parse(localStorage.getItem('nz_nt') || '{}'); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch (e) { return {}; } }
  function saveM(v) { try { localStorage.setItem('nz_nt', JSON.stringify(v)); } catch (e) {} }
  // 日付は 2026-08-01 からの日数で持つ
  var BASE = new Date(2026, 7, 1), DAY = 864e5;
  function dt(n) { return new Date(2026, 7, 1 + n); }
  function md(n) { var d = dt(n); return (d.getMonth() + 1) + '月' + d.getDate() + '日'; }
  function sl(n) { var d = dt(n); return (d.getMonth() + 1) + '/' + d.getDate(); }
  var now = new Date(); var TODAY = Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - BASE) / DAY);
  function nextYear(n) { var d = dt(n); return Math.round((new Date(d.getFullYear() + 1, d.getMonth(), d.getDate()) - BASE) / DAY); }

  function defM(u) { var n = u.r.length; return n <= 3 ? u.r.map(function (_, i) { return i; }) : [0, 1]; }
  function clean(u, a) { return Array.isArray(a) ? a.filter(function (i, k) { return u.r[i] && a.indexOf(i) === k; }) : null; }
  // いま並べているもの：L=[{u,m:[番号]}]、mode= my（自分の登録）・ex（見本）・sh（送られてきた並び）
  var L = [], mode = 'my', open = {};
  function fromUrl() {
    var q = (location.search.match(/[?&]s=([^&#]+)/) || [])[1]; if (!q) return null;
    var out = [];
    decodeURIComponent(q).split('~').forEach(function (x) {
      var a = x.split('.'), u = BY[a[0]]; if (!u || out.some(function (o) { return o.u === u; })) return;
      out.push({ u: u, m: clean(u, a.slice(1).map(Number)) || [] });
    });
    return out.length ? out.slice(0, MAX) : null;
  }
  function init() {
    var s = fromUrl();
    if (s) { mode = 'sh'; L = s; return; }
    var M = loadM();
    L = F.load().map(function (k) { return BY[k]; }).filter(Boolean).map(function (u) { return { u: u, m: clean(u, M[u.s]) || defM(u) }; });
    mode = 'my';
    if (!L.length) { mode = 'ex'; L = SAMPLE.map(function (x) { return { u: BY[x[0]], m: x[1] }; }).filter(function (x) { return x.u; }); }
  }
  function keep() { if (mode !== 'my') return; var M = loadM(); L.forEach(function (x) { M[x.u.s] = x.m; }); saveM(M); }
  function add(s) {
    var u = BY[s]; if (!u) return;
    if (mode === 'ex') { L = []; mode = 'my'; }
    if (L.some(function (x) { return x.u === u; })) return;
    if (L.length >= MAX) { say('並べられるのは' + MAX + '校までです。どれかを外してから足してください。'); return; }
    L.push({ u: u, m: defM(u) });
    if (u.r.length > 3) open[s] = 1;
    if (mode === 'my') { var v = F.load(); if (v.indexOf(s) < 0) { v.unshift(s); v = v.slice(0, MAX); F.save(v); F.share(v, s); } keep(); }
    draw();
  }
  function drop(s) {
    if (mode === 'ex') return;
    L = L.filter(function (x) { return x.u.s !== s; }); delete open[s];
    if (mode === 'my') { F.save(F.load().filter(function (x) { return x !== s; })); var M = loadM(); delete M[s]; saveM(M); if (!L.length) init(); }
    draw();
  }

  /* ---- 1枚のカレンダー（帯） ---- */
  function rows() {
    var R = [];
    L.forEach(function (x, i) { x.c = CO[i % CO.length]; x.m.slice().sort(function (a, b) { return a - b; }).forEach(function (k) { R.push({ x: x, k: k, n: x.u.r[k][0], e: x.u.r[k][1], c: x.c }); }); });
    return R;
  }
  function last(e) { return e[2][e[2].length - 1]; }
  function sheet(R) {
    var lo = 1e4, hi = 0;
    R.forEach(function (r) { r.e.forEach(function (e) { if (e[0] === '手') return; lo = Math.min(lo, e[2][0]); hi = Math.max(hi, last(e)); }); });
    if (lo > hi) { lo = 31; hi = 121; }
    var a = dt(lo), b = dt(hi), ms = [], y = a.getFullYear(), m = a.getMonth();
    while (new Date(y, m, 1) <= b || ms.length < 3) { ms.push([y, m]); m++; if (m > 11) { m = 0; y++; } }
    var S = Math.round((new Date(ms[0][0], ms[0][1], 1) - BASE) / DAY), E = Math.round((new Date(y, m, 1) - BASE) / DAY);
    function px(n) { return ((n - S) / (E - S) * 100).toFixed(2) + '%'; }
    var grid = ms.map(function (q) { return '<i style="left:' + px(Math.round((new Date(q[0], q[1], 1) - BASE) / DAY)) + '"></i>'; }).join('');
    var h = '<div class="nt-mo" aria-hidden="true">' + ms.map(function (q) { return '<span>' + (q[1] + 1) + '<small>月</small></span>'; }).join('') + '</div>';
    L.forEach(function (x) {
      var s = x.u.s, rs = R.filter(function (r) { return r.x === x; });
      h += '<div class="nt-u" style="--c:' + x.c + '"><div class="nt-un"><a href="/daigaku/' + s + '">' + esc(x.u.u) + (x.u.p ? '<small>' + esc(x.u.p) + '</small>' : '') + '</a>' +
        (mode === 'ex' ? '' : '<button type="button" class="nt-x" data-x="' + s + '" aria-label="' + esc(x.u.u) + 'を外す">×</button>') + '</div>';
      if (!x.u.r.length) h += '<p class="nt-no">日程は、確かめられた日付がまだありません。<a href="/daigaku/' + s + '">大学のページ</a>の出典から、大学の要項を見てください。</p>';
      rs.forEach(function (r) {
        h += '<div class="nt-r"><p>' + esc(r.n) + '</p><div class="nt-tr">' + grid;
        var bars = '', dots = '', pv = -99;
        r.e.forEach(function (e) {
          var t = e[1], p = e[2], w;
          if (e[0] === '出' || e[0] === '再') {
            var st = t === 'e' ? p[0] - 6 : p[0];
            w = ((last(e) - st + 1) / (E - S) * 100).toFixed(2);
            bars += '<b class="' + (e[0] === '再' ? 're' : '') + (t === 'e' ? ' op' : '') + '" style="left:' + px(st) + ';width:' + w + '%"></b>';
          } else if (e[0] === '試') dots += '<em class="s" style="left:' + px((p[0] + last(e)) / 2 + .5) + '">試</em>';
          else if (e[0] === '発') dots += '<em class="h" style="left:' + px((p[0] + last(e)) / 2 + .5) + '">発</em>';
        });
        h += bars + dots + '</div><span class="nt-sr">' + esc(line(r.e)) + '</span></div>';
      });
      if (x.u.r.length > 1 && mode !== 'ex') h += '<button type="button" class="nt-mb" data-o="' + s + '" aria-expanded="' + !!open[s] + '">入試をえらぶ（' + x.u.r.length + 'つのうち' + x.m.length + 'つを表示中）</button>' +
        (open[s] ? '<div class="nt-ms">' + x.u.r.map(function (q, i) { return '<button type="button" data-m="' + s + '" data-i="' + i + '" aria-pressed="' + (x.m.indexOf(i) >= 0) + '">' + esc(q[0]) + '</button>'; }).join('') + '</div>' : '');
      h += '</div>';
    });
    return h + '<p class="nt-lg"><span><b></b>出願</span><span><em class="s">試</em>試験</span><span><em class="h">発</em>合格発表</span></p>';
  }
  function span(e) {
    var p = e[2], t = e[1];
    if (t === 'e') return sl(p[0]) + 'まで';
    if (t === 'r') return sl(p[0]) + '〜' + sl(p[1]);
    if (t === 'o') return p.map(sl).join('か');
    return p.map(sl).join('・');
  }
  var NM = { '出': '出願', '一': '1次発表', '再': '2次出願', '試': '試験', '発': '合格発表', '手': '手続き締切' };
  function line(ev) { return ev.map(function (e) { return NM[e[0]] + ' ' + span(e); }).join('、'); }

  /* ---- 日付の順 ---- */
  function list(R) {
    var A = {};
    function put(n, o, k, txt, r) {
      var key = n + '|' + o + '|' + k + '|' + txt + '|' + r.x.u.s, a = A[key] = A[key] || { n: n, o: o, k: k, t: txt, r: r, ms: [] };
      a.ms.push(r.n);
    }
    R.forEach(function (r) {
      r.e.forEach(function (e) {
        var p = e[2], nt = e[3] ? '（' + e[3] + '）' : '';
        if (e[0] === '出' || e[0] === '再') {
          var nm = e[0] === '再' ? '2次の出願' : '出願';
          if (e[1] !== 'e') put(p[0], 1, 'bg', nm + 'のはじまり', r);
          put(last(e), 2, 'en', nm + 'のしめきり', r);
        } else if (e[0] === '試') {
          if (e[1] === 'r') put(p[0], 3, 'ex', '試験' + nt + '　' + sl(p[1]) + 'まで', r);
          else if (e[1] === 'o') put(p[0], 3, 'ex', '試験' + (nt || '（どちらか1日）') + '　' + p.map(sl).join('か'), r);
          else p.forEach(function (q) { put(q, 3, 'ex', '試験' + nt, r); });
        } else if (e[0] === '一') put(p[0], 0, 'fi', '1次の発表' + nt, r);
        else if (e[0] === '発') put(p[0], 0, 'pa', '合格発表' + nt + (e[1] === 'r' ? '　' + sl(p[1]) + 'まで' : ''), r);
        else put(p[0], 4, 'pr', '入学手続きのしめきり' + nt, r);
      });
    });
    var V = Object.keys(A).map(function (k) { return A[k]; }).sort(function (a, b) { return a.n - b.n || a.o - b.o; });
    if (!V.length) return '';
    var h = '', mo = -1, dy = -1;
    V.forEach(function (v) {
      var d = dt(v.n), all = v.r.x.m.length, many = v.ms.length > 1 && v.ms.length === all;
      if (d.getMonth() !== mo) { if (mo >= 0) h += '</ul>'; mo = d.getMonth(); dy = -1; h += '<h3>' + (mo + 1) + '月<small>' + d.getFullYear() + '年</small></h3><ul>'; }
      var left = v.n - TODAY;
      h += '<li class="' + v.k + (v.n === dy ? ' sm' : '') + '" style="--c:' + v.r.c + '"><span class="d"><b>' + d.getDate() + '</b><small>' + WD[d.getDay()] + '</small></span><span class="t"><b><i>' + esc(v.t) + '</i>' +
        (left >= 0 ? '<u>' + (left ? 'あと' + left + '日' : 'きょう') + '</u>' : '') + '</b><small>' + esc(v.r.x.u.u + (v.r.x.u.p ? ' ' + v.r.x.u.p : '')) + (many ? '' : '　' + esc(v.ms.join('、'))) + '</small></span></li>';
      dy = v.n;
    });
    return h + '</ul>';
  }

  /* ---- ひとことの知らせ：いちばん早い締切・試験日の重なり ---- */
  function notes(R) {
    var out = [], first = null, fut = null;
    R.forEach(function (r) { r.e.forEach(function (e) {
      if (e[0] !== '出') return; var n = last(e);
      if (r.n.indexOf('この年度で終了') < 0) if (!first || n < first.n) first = { n: n, r: r };
      if (n >= TODAY && (!fut || n < fut.n)) fut = { n: n, r: r, s: e[1] === 'e' ? n : e[2][0] };
    }); });
    if (fut) out.push('<b>これから出せる入試</b><span>' + esc(fut.r.x.u.u) + '「' + esc(fut.r.n) + '」の出願は' + (fut.s > TODAY ? md(fut.s) + 'から' : '') + md(fut.n) + 'まで。しめきりまで、あと<mark>' + (fut.n - TODAY) + '日</mark>です。</span>');
    if (first) { var l = nextYear(first.n) - TODAY; if (l > 0 && first.n < TODAY) out.push('<b>並べた中で、いちばん早い出願のしめきり</b><span>' + esc(first.r.x.u.u) + '「' + esc(first.r.n) + '」の' + md(first.n) + '。来年も同じ日なら、あと<mark>' + l + '日</mark>です。</span>'); }
    var X = {};
    R.forEach(function (r) { r.e.forEach(function (e) { if (e[0] !== '試' || e[1] !== 'd') return; e[2].forEach(function (n) { (X[n] = X[n] || {})[r.x.u.u] = r.n; }); }); });
    Object.keys(X).map(Number).sort(function (a, b) { return a - b; }).forEach(function (n) {
      var us = Object.keys(X[n]); if (us.length < 2) return;
      out.push('<b>試験の日が重なっています</b><span><mark>' + md(n) + '</mark>に、' + us.map(function (u) { return esc(u) + '（' + esc(X[n][u]) + '）'; }).join('と') + '。受けられるのは、' + (us.length > 2 ? 'どれか' : 'どちらか') + '1つです。</span>');
    });
    return out.map(function (x) { return '<li>' + x + '</li>'; }).join('');
  }

  function link() { return location.origin + '/nittei?s=' + L.map(function (x) { return [x.u.s].concat(x.m).join('.'); }).join('~'); }
  function say(t) { var m = $('nt-say'); m.textContent = t; m.hidden = !t; }
  function draw() {
    var R = rows();
    $('nt-st').innerHTML = mode === 'ex' ? '<b>見本を表示中。</b>上で大学をえらぶと、あなたの志望校の日程に変わります。' :
      mode === 'sh' ? '<b>送られてきた並びです。</b>あなたの登録は変わりません。<button type="button" id="nt-back">自分のカレンダーを開く</button>' :
      'えらんだ大学は、この端末に「志望校」として残ります。';
    $('nt-sheet').innerHTML = sheet(R);
    var n = notes(R); $('nt-note').innerHTML = n; $('nt-note').hidden = !n;
    $('nt-list').innerHTML = list(R);
    $('nt-send').hidden = mode === 'ex';
    say(''); quick();
  }

  /* ---- 大学をえらぶ ---- */
  function norm(s) { return s.toLowerCase().replace(/[\u30a1-\u30f6]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 96); }).replace(/[\s　・（）()「」]/g, '').replace(/大学$/, ''); }
  U.forEach(function (u) { u.q = norm(u.u + ' ' + (u.p || '')) + '|' + norm(u.y) + '|' + u.k.split(' ').map(norm).join('|') + '|' + norm(u.m); });
  var QK = ['toyo-sougou', 'nihon-sougou', 'meiji-sougou', 'hosei-sougou', 'musashino-sougou', 'chuo-sougou', 'rissho-sougou', 'teikyo-sougou', 'kindai-suisen', 'ritsumei-ao', 'kansai-ao', 'waseda-sougou'];
  function has(s) { return mode !== 'ex' && L.some(function (x) { return x.u.s === s; }); }
  function quick() { $('nt-qk').innerHTML = QK.filter(function (s) { return BY[s] && !has(s); }).map(function (s) { return '<button type="button" data-a="' + s + '">' + esc(BY[s].u.replace(/大学$/, '')) + '</button>'; }).join(''); }
  function find() {
    var q = norm($('nt-q').value), el = $('nt-hit');
    if (!q) { el.hidden = true; el.innerHTML = ''; return; }
    var H = U.map(function (u, i) { var k = u.q.split('|').some(function (x) { return x && x.indexOf(q) === 0; }) ? 0 : u.q.indexOf(q) >= 0 ? 1 : 9; return [k, i, u]; }).filter(function (x) { return x[0] < 9; }).sort(function (a, b) { return a[0] - b[0] || (a[2].p ? 1 : 0) - (b[2].p ? 1 : 0) || a[1] - b[1]; });
    el.hidden = false;
    el.innerHTML = H.length ? H.slice(0, 30).map(function (x) { var u = x[2]; return '<button type="button" data-a="' + u.s + '"' + (has(u.s) ? ' disabled' : '') + '><b>' + esc(u.u) + (u.p ? '　' + esc(u.p) : '') + '</b><small>' + (has(u.s) ? '並べています' : esc(u.m)) + '</small></button>'; }).join('') : '<p>見つかりませんでした。大学の名前を短くして、もう一度さがしてみてください。</p>';
  }
  $('nt-q').addEventListener('input', find);
  root.addEventListener('click', function (e) {
    var t = e.target.closest('button'); if (!t) return;
    if (t.dataset.a) { $('nt-q').value = ''; find(); add(t.dataset.a); }
    else if (t.dataset.x) drop(t.dataset.x);
    else if (t.dataset.o) { open[t.dataset.o] = !open[t.dataset.o]; draw(); }
    else if (t.dataset.m) {
      var x = L.filter(function (o) { return o.u.s === t.dataset.m; })[0], i = +t.dataset.i, k = x.m.indexOf(i);
      if (k >= 0) { if (x.m.length === 1) { say('1つは残してください。大学ごと外すときは、名前の横の×を押します。'); return; } x.m.splice(k, 1); } else x.m.push(i);
      keep(); draw();
    }
    else if (t.id === 'nt-back') { history.replaceState(null, '', location.pathname); init(); draw(); }
    else if (t.id === 'nt-send') {
      var url = link();
      if (navigator.share) navigator.share({ title: '志望校の出願カレンダー', text: L.map(function (x) { return x.u.u; }).join('・') + 'の出願・試験・合格発表の日程', url: url }).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { say('リンクをコピーしました。'); }, function () { say(url); });
      else say(url);
    }
  });
  addEventListener('pageshow', function (e) { if (e.persisted) { init(); draw(); } });
  init(); draw();
})();
