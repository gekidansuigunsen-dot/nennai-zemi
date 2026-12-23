/* 併願プランメーカー（/heigan-plan、RYO 2026-12-24「1つくれ」）。
   日程は /daigaku/nt.js（hub/nittei.txt）、専願・併願は /daigaku/hp.js（hub/heigan.txt）。
   えらんだ大学の順番と入試は nz_hplan に [[slug,[番号]]]。足した大学は「志望校の登録」（fav.js の NZ_FAV）にも入る（外しても登録は消さない）。
   ?k=sophia-koubo.0~seijo-sougou.0.1 で開くと、送られてきた並びを見せる（端末の保存は変えない）。?p= は WordPress が記事の番号と読んで消すので使わない。 */
(function () {
  var U = window.NZ_NT.u, HP = window.NZ_HP, BY = {};
  U = U.filter(function (u) { return HP[u.s]; });
  U.forEach(function (u) { BY[u.s] = u; });
  var DAY = 864e5, BASE = new Date(2026, 7, 1), WD = '日月火水木金土';
  function dt(n) { return new Date(2026, 7, 1 + n); }
  function md(n) { var d = dt(n); return (d.getMonth() + 1) + '月' + d.getDate() + '日'; }
  function sl(n) { var d = dt(n); return (d.getMonth() + 1) + '/' + d.getDate(); }
  function lst(a) { return a[a.length - 1]; }
  var PROMISE = { '専': 1, '一': 1, '約': 1, '二': 1, '禁': 1 }, UNSURE = { '違': 1, '？': 1 };

  /* ---- 1つの入試 ---- */
  var memo = {};
  function exam(s, i) {
    var key = s + '.' + i; if (memo[key]) return memo[key];
    var u = BY[s], r = u.r[i], h = HP[s], c = h.r[i];
    var x = { id: key, u: u, i: i, n: r[0], c: c[0], t: c[1] || '', ex: [], from: null, dl: null, re: null, res: null, pay: null, end: /この年度で終了/.test(r[0]) };
    r[1].forEach(function (e) {
      var d = e[2], nt = e[3] || '';
      if (e[0] === '出') { if (e[1] !== 'e' && x.from === null) x.from = d[0]; x.dl = lst(d); }
      else if (e[0] === '再') x.re = lst(d);
      else if (e[0] === '発') { x.res = lst(d); x.rn = nt; }
      else if (e[0] === '手') x.pay = d[0];
      else if (e[0] === '試') x.ex.push({ d: d, nt: nt, t: e[1] === 'r' || /違|ごと/.test(nt) ? 'r' : e[1] === 'o' || /どれか|どちらか|選/.test(nt) ? 'o' : 'd' });
    });
    x.first = x.ex.length ? x.ex[0].d[0] : null; x.last = x.ex.length ? lst(lst(x.ex).d) : null;
    // 国公立の学校推薦型は、1つの大学・学部にしか出せない
    x.ks = !!h.k && (/推薦/.test(r[0]) || (/-suisen$/.test(s) && !/総合型|AO|ゼミ|探検|志」/.test(r[0])));
    x.p = !!PROMISE[c[0]]; x.q = !!UNSURE[c[0]];
    return memo[key] = x;
  }
  function un(x) { return x.u.u.replace(/^(.{3,})大学$/, '$1大'); }

  /* ---- 2つの入試を並べられるか。v: 2=並べられる 1=要項で確認 0=ぶつかる ---- */
  // a の発表を見てから b に出せるか（日数。出せなければ負）。b が「2次の出願から専願」なら、2次の出願で数える
  function gap(a, b, promise) {
    var d = promise && b.c === '二' && b.re !== null ? b.re : b.dl;
    return a.res === null || d === null ? null : d - a.res;
  }
  function clash(a, b) {
    var out = null;
    a.ex.forEach(function (p) { b.ex.forEach(function (q) {
      if (p.t === 'r' || q.t === 'r') {
        var lo = Math.max(p.d[0], q.d[0]), hi = Math.min(lst(p.d), lst(q.d));
        if (lo <= hi && !(out && out.v === 0)) out = { v: 1, w: '試験の日が' + md(lo) + '前後で重なるかもしれません。学部の日を要項で確認' };
        return;
      }
      var same = p.d.filter(function (n) { return q.d.indexOf(n) >= 0; }); if (!same.length) return;
      var okp = p.t === 'o' && p.d.some(function (n) { return q.t === 'o' || q.d.indexOf(n) < 0; }), okq = q.t === 'o' && q.d.some(function (n) { return p.t === 'o' || p.d.indexOf(n) < 0; });
      if (p.t === 'o' && q.t === 'o' && p.d.concat(q.d).every(function (n) { return n === p.d[0]; })) okp = okq = false;
      if (okp || okq) { if (!(out && out.v === 0)) out = { v: 1, w: '試験の日がどちらも' + md(same[0]) + 'になると受けられません。別の日にできるか要項で確認' }; }
      else out = { v: 0, w: '試験の日が' + md(same[0]) + 'で同じ', k: 'day' };
    }); });
    return out;
  }
  var pm = {};
  function pair(a, b) {
    var k = a.id < b.id ? a.id + '|' + b.id : b.id + '|' + a.id;
    return pm[k] || (pm[k] = pair0(a, b));
  }
  function pair0(a, b) {
    var ga = gap(a, b), gb = gap(b, a), sa = gap(a, b, 1), sb = gap(b, a, 1);
    var before = ga !== null && ga > 0 ? a : gb !== null && gb > 0 ? b : null;       // 片方の発表のあとに、もう片方へ出願
    if (a.ks && b.ks) return { v: 0, w: '国公立の学校推薦型に出せるのは、1つの大学・学部だけ', k: 'kk' };
    if (before) return { v: 2, seq: before.id };
    if (a.u.u === b.u.u) return { v: 0, w: '同じ大学で、時期が重なる', k: 'same' };
    var c = clash(a, b); if (c && c.v === 0) return c;
    if (a.c === '禁' || b.c === '禁') return { v: 0, w: (a.c === '禁' ? un(a) : un(b)) + 'は、ほかの大学の総合型・推薦と同時に出せない', k: 'pro' };
    var w = c ? [c.w] : [];
    if ((a.p || a.q) && (b.p || b.q)) {
      if (!((sa !== null && sa > 0) || (sb !== null && sb > 0))) {
        if (sa === 0 || sb === 0) w.push('先の発表の日が、次の出願のしめきりと同じ日。間に合うか要項で確認');
        else if (a.p && b.p) {
          if (a.res === null || b.res === null) w.push('どちらも、合格したら入学する条件つき。発表の日を要項で確認してから出願');
          else return { v: 0, w: 'どちらも「合格したら入学」などの条件つきで、時期が重なる', k: 'pro' };
        } else w.push((a.q ? un(a) : '') + (a.q && b.q ? 'と' : '') + (b.q ? un(b) : '') + 'が専願かどうかを要項で確認。専願なら、同時には出せません');
      }
    }
    if (!a.ex.length || !b.ex.length) w.push((!a.ex.length ? un(a) : un(b)) + 'の試験の日を要項で確認');
    return w.length ? { v: 1, w: w[0], ws: w } : { v: 2 };
  }

  /* ---- 組み合わせをさがす。L=[{s,m:[番号]}]（志望順） ---- */
  var W = [60, 26, 14, 8, 4, 0];
  // 下の志望の「合格したら入学」が、上の志望の結果より先に決まってしまう
  function early(lo, hi) { return lo.p && lo.res !== null && (hi.res !== null ? lo.res < hi.res : hi.last !== null && lo.res <= hi.last); }
  function when(x) { return x.first !== null ? x.first : x.res !== null ? x.res - 7 : x.dl !== null ? x.dl + 20 : 999; }
  function order(a, b) { return when(a) - when(b); }
  function search(L) {
    var C = L.map(function (l) { return l.m.map(function (i) { return exam(l.s, i); }); }), P = [], n = 0;
    function rec(k, S, sc) {
      if (n > 250000) return;
      if (k === C.length) { n++; if (S.length) P.push({ S: S, sc: sc, un: S.length }); return; }
      C[k].forEach(function (x) {
        var d = 100 + (W[k] || 0) - (x.end ? 30 : 0), ok = S.every(function (y) {
          var r = pair(x, y); if (!r.v) return false;
          if (r.v === 1) d -= 32;
          if (early(x, y)) d -= 48;
          return true;
        });
        if (ok) rec(k + 1, S.concat([x]), sc + d);
      });
      rec(k + 1, S, sc);
    }
    rec(0, [], 0);
    P.sort(function (a, b) { return b.sc - a.sc; });
    var out = [], top = L.length ? L[0].s : '';
    function head(p) { return p.S.filter(function (x) { return x.u.s === top; }).map(function (x) { return x.id; })[0]; }
    // 1つめは点の高い順。2つめは、第一志望の入試がちがうものを先に。3つめはその次
    [0, 1, 0, 0].forEach(function (dif) {
      if (out.length >= 3) return;
      for (var i = 0; i < P.length; i++) {
        var p = P[i]; if (out.length && p.un < out[0].un - 1) continue;
        p.key = p.key || p.S.map(function (x) { return x.id; });
        if (dif && (!head(p) || head(p) === head(out[0] || p))) continue;
        if (out.some(function (o) { return p.key.every(function (x) { return o.key.indexOf(x) >= 0; }); })) continue;
        out.push(p); return;
      }
    });
    // 落ちたら、同じ大学にもう一度出せる入試（発表を見てから出願でき、ほかの大学ともぶつからないもの）
    out.forEach(function (p) {
      p.again = {};
      p.S.forEach(function (x) {
        var k = L.map(function (l) { return l.s; }).indexOf(x.u.s);
        var a = C[k].filter(function (y) { return y !== x && !y.end && pair(x, y).seq === x.id && p.S.every(function (z) { return z === x || (pair(y, z).v === 2 && !(L.map(function (l) { return l.s; }).indexOf(z.u.s) < k && early(y, z))); }); }).sort(order)[0];
        if (a) p.again[x.id] = a;
      });
      p.S.sort(order);
    });
    return out;
  }
  window.NZ_HPE = { U: U, BY: BY, HP: HP, exam: exam, pair: pair, search: search, early: early, md: md, sl: sl };
  if (typeof document === 'undefined') return;

  /* ================= 画面 ================= */
  var root = document.getElementById('hp-app'), F = window.NZ_FAV; if (!root) return;
  var CO = ['#e2492f', '#5b4fe0', '#0f8a78', '#d13c86', '#1f6fcb', '#a86f00'], MAX = 6, KEY = 'nz_hplan';
  var SAMPLE = [['sophia-koubo', [0]], ['meiji-riko', [0]], ['seijo-sougou', [0]], ['musashino-sougou', [0]]];
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var L = [], mode = 'my', open = {}, cur = 0, PL = [], addAll = 0;
  function defM(u) {
    var a = u.r.map(function (_, i) { return i; }).filter(function (i) { return !/この年度で終了/.test(u.r[i][0]); });
    if (!a.length) a = u.r.map(function (_, i) { return i; });
    return a.length > 6 ? a.slice(0, 2) : a;
  }
  function parse(a) {
    var out = [];
    (Array.isArray(a) ? a : []).forEach(function (x) {
      var u = Array.isArray(x) && BY[x[0]]; if (!u || out.length >= MAX || out.some(function (o) { return o.s === u.s; })) return;
      var m = (Array.isArray(x[1]) ? x[1] : []).filter(function (i, k, z) { return u.r[i] && z.indexOf(i) === k; });
      out.push({ s: u.s, m: m.length ? m : defM(u) });
    });
    return out;
  }
  function init() {
    var q = (location.search.match(/[?&]k=([^&#]+)/) || [])[1];
    if (q) { try { L = parse(decodeURIComponent(q).split('~').map(function (x) { var a = x.split('.'); return [a[0], a.slice(1).map(Number)]; })); } catch (e) { L = []; } if (L.length) { mode = 'sh'; return; } }
    mode = 'my';
    try { L = parse(JSON.parse(localStorage.getItem(KEY) || 'null')); } catch (e) { L = []; }
    if (!L.length && F) L = parse(F.load().map(function (s) { return [s, []]; }));
    if (!L.length) { mode = 'ex'; L = parse(SAMPLE); }
  }
  function keep() { if (mode === 'my') try { L.length ? localStorage.setItem(KEY, JSON.stringify(L.map(function (l) { return [l.s, l.m]; }))) : localStorage.removeItem(KEY); } catch (e) {} }
  function add(s, m) {
    var u = BY[s]; if (!u) return;
    if (mode === 'ex' && m === undefined) L = [];
    if (mode === 'ex') mode = 'my';
    if (L.some(function (l) { return l.s === s; })) return;
    if (L.length >= MAX) { say('えらべるのは' + MAX + '校までです。どれかを外してから足してください。'); return; }
    L.push({ s: s, m: m === undefined ? defM(u) : [m] });
    if (m === undefined && u.r.length > 2) { open = {}; open[s] = 1; }
    if (F && mode === 'my') { var v = F.load(); if (v.indexOf(s) < 0) { v = [s].concat(v).slice(0, 12); F.save(v); F.share(v, s); } }
    keep(); cur = 0; draw();
  }
  function say(t) { var m = $('hp-say'); m.textContent = t; m.hidden = !t; }
  function nm(u) { return esc(u.u) + (u.p ? '<small>' + esc(u.p) + '</small>' : ''); }
  function col(x) { for (var i = 0; i < L.length; i++) if (L[i].s === x.u.s) return CO[i]; return CO[5]; }

  function picks() {
    return L.map(function (l, k) {
      var u = BY[l.s], n = u.r.length;
      return '<li style="--c:' + CO[k] + '"><div class="hp-pr"><i>' + (k + 1) + '</i><b>' + nm(u) + '</b>' +
        (k ? '<button type="button" class="up" data-up="' + k + '" aria-label="' + esc(u.u) + 'の志望順を1つ上げる">↑</button>' : '<em>第一志望</em>') +
        '<button type="button" class="x" data-x="' + l.s + '" aria-label="' + esc(u.u) + 'を外す">×</button></div>' +
        (n > 1 ? '<button type="button" class="hp-mb" data-o="' + l.s + '" aria-expanded="' + !!open[l.s] + '">受ける学部・入試をえらぶ（' + n + 'のうち' + l.m.length + '）</button>' : '') +
        (n > 1 && open[l.s] ? '<div class="hp-ms">' + u.r.map(function (r, i) { return '<button type="button" data-m="' + l.s + '" data-i="' + i + '" aria-pressed="' + (l.m.indexOf(i) >= 0) + '">' + esc(r[0]) + '</button>'; }).join('') + '</div>' : '') +
        (!n ? '<p class="hp-no">日程が確かめられていないので、組み合わせには入りません。<a href="/daigaku/' + l.s + '">大学のページ</a>から要項を見てください。</p>' : '') + '</li>';
    }).join('');
  }

  /* 1校ぶんの道 */
  var LAB = { '専': '合格したら入学', '一': '第一志望が条件', '約': '合格したら入学', '二': '2次から専願', '禁': '合格したら入学', '併': '併願できる', '違': '学科で違う', '？': '要項で確認' };
  function stop(x, S, ag) {
    var ap = (x.from !== null ? sl(x.from) + '〜' : '') + (x.dl !== null ? sl(x.dl) + (x.from === null ? 'まで' : '') : '要項で確認');
    var after = S.filter(function (y) { return y !== x && pair(x, y).seq === x.id; }), h, e = x.ex[0], d = x.first === null ? null : dt(x.first);
    var days = x.ex.map(function (q) { return q.d.map(sl).join(q.t === 'd' ? '・' : q.t === 'r' ? '〜' : 'か') + (q.nt ? '（' + q.nt + '）' : ''); }).join('、');
    h = '<li style="--c:' + col(x) + '"><span class="d">' + (d ? '<small>' + (d.getMonth() + 1) + '月</small><b>' + d.getDate() + '</b><small>' + WD[d.getDay()] + '</small>' : '<small>日は<br>要項で</small>') + '</span><div class="t">' +
      '<p class="u"><a href="/daigaku/' + x.u.s + '">' + nm(x.u) + '</a></p><p class="n">' + esc(x.n) + '&ensp;<span class="' + (x.p ? 'p' : x.q ? 'q' : 'h') + '">' + LAB[x.c] + '</span></p>' +
      '<dl><div><dt>出願</dt><dd>' + ap + '</dd></div>' + (x.ex.length > 1 || (e && e.d.length > 1) || (e && e.nt) ? '<div><dt>試験</dt><dd>' + esc(days) + '</dd></div>' : '') +
      '<div><dt>発表</dt><dd>' + (x.res !== null ? sl(x.res) + (x.rn ? '（' + esc(x.rn) + '）' : '') : '要項で確認') + '</dd></div></dl>';
    var f = [];
    if (x.p) f.push('<b>受かったら</b>' + (x.c === '一' ? 'ここに進む前提の入試です。' : 'ここに入学が決まります。'));
    if (after.length) f.push('<b>' + (x.p ? '落ちたら' : '結果を見て') + '</b>' + after.map(function (y) { return '<i>' + esc(un(y)) + '</i>'; }).join('、') + 'に出願できます（しめきり' + after.map(function (y) { return sl(y.dl); }).filter(function (v, i, a) { return a.indexOf(v) === i; }).join('、') + '）。');
    if (ag) f.push('<b>もう一度</b>落ちたら、同じ大学の「' + esc(ag.n) + '」にも出せます（しめきり' + sl(ag.dl) + '）。');
    if (x.t) f.push(esc(x.t) + '。');
    return h + (f.length ? '<ul class="f"><li>' + f.join('</li><li>') + '</li></ul>' : '') + '</div></li>';
  }
  function rank(x) { for (var i = 0; i < L.length; i++) if (L[i].s === x.u.s) return i; return 9; }
  function cares(S) {
    var o = [];
    S.forEach(function (a, i) {
      S.forEach(function (b, j) {
        if (j > i) { var r = pair(a, b); if (r.v === 1) (r.ws || [r.w]).forEach(function (w) { o.push('<b>' + esc(un(a)) + 'と' + esc(un(b)) + '</b>' + esc(w) + '。'); }); }
        if (rank(a) > rank(b) && a.u.u !== b.u.u && early(a, b)) o.push('<b>' + esc(un(a)) + 'が先に決まる</b>' + esc(un(a)) + 'の発表は' + md(a.res) + '。受かると入学が決まるので、志望順が上の' + esc(un(b)) + 'は' + (b.first !== null && b.first > a.res ? '受けられなく' : '受かっても選べなく') + 'なります。');
        if (!a.p && a.pay !== null && b !== a && b.res !== null && b.res > a.pay && rank(b) < rank(a) && a.u.u !== b.u.u) o.push('<b>' + esc(un(a)) + 'の入学手続き</b>しめきりは' + md(a.pay) + 'で、' + esc(un(b)) + 'の発表（' + md(b.res) + '）より先。入学金を払って待つかを、家で決めておきます。');
      });
    });
    return o.filter(function (v, i) { return o.indexOf(v) === i; });
  }
  function result() {
    PL = search(L.filter(function (l) { return BY[l.s].r.length; }));
    if (cur >= PL.length) cur = 0;
    var p = PL[cur];
    if (!p) { $('hp-plan').innerHTML = '<p class="hp-none">えらんだ大学の日程が、まだ確かめられていません。ほかの大学も足してみてください。</p>'; $('hp-out').innerHTML = ''; return; }
    var names = p.S.map(function (x) { return x.u.u; }).filter(function (v, i, a) { return a.indexOf(v) === i; }), all = L.map(function (l) { return BY[l.s].u; }).filter(function (v, i, a) { return a.indexOf(v) === i; });
    var h = '<h2>' + (all.length === 1 ? 'まず1校。<br>もう1校足すと、組み合わせが出ます' : names.length === all.length ? '<mark>' + names.length + '校すべて</mark>に出せます' : all.length + '校のうち、<mark>' + names.length + '校</mark>まで出せます') + '</h2>';
    if (PL.length > 1) h += '<div class="hp-tab" role="group" aria-label="組み合わせ">' + PL.map(function (q, i) { return '<button type="button" data-p="' + i + '" aria-pressed="' + (i === cur) + '">プラン' + (i + 1) + '<small>' + q.S.length + '校</small></button>'; }).join('') + '</div>';
    h += '<ol class="hp-way">' + p.S.map(function (x) { return stop(x, p.S, p.again[x.id]); }).join('') + '</ol>';
    var c = cares(p.S);
    if (c.length) h += '<div class="hp-care"><h3>このプランで気をつけること</h3><ul><li>' + c.join('</li><li>') + '</li></ul></div>';
    $('hp-plan').innerHTML = h;
    // 入らなかった大学と、その理由
    var o = L.filter(function (l) { return names.indexOf(BY[l.s].u) < 0 && BY[l.s].r.length; }).map(function (l, k) {
      return '<li><b>' + esc(BY[l.s].u + (BY[l.s].p ? ' ' + BY[l.s].p : '')) + '</b>' + l.m.map(function (i) {
        var x = exam(l.s, i), hit = p.S.map(function (y) { return [y, pair(x, y)]; }).filter(function (z) { return !z[1].v; })[0];
        return '<span>' + esc(x.n) + '：' + (hit ? esc(un(hit[0])) + 'と、' + esc(hit[1].w) + '。' : '入れると、志望順が上の大学をあきらめることになりやすい入試です。') + '</span>';
      }).join('') + '</li>';
    });
    $('hp-out').innerHTML = o.length ? '<h3>このプランに入らなかった大学</h3><ul>' + o.join('') + '</ul>' : '';
  }
  /* この組み合わせに、あと1校足すなら */
  function more() {
    var p = PL[cur], el = $('hp-more'); if (!p) { el.innerHTML = ''; return; }
    var have = L.map(function (l) { return BY[l.s].u; }), ar = {}, ks = 0, seen = {}, R = [];
    L.forEach(function (l) { var h = HP[l.s]; ar[h.a] = (ar[h.a] || 0) + 1; if (h.k) ks++; });
    U.forEach(function (u) {
      if (have.indexOf(u.u) >= 0 || seen[u.u]) return;
      for (var i = 0; i < u.r.length; i++) {
        var x = exam(u.s, i); if (x.c !== '併' || x.end || x.dl === null || !x.ex.length) continue;
        if (p.S.every(function (y) { return pair(x, y).v === 2; })) { seen[u.u] = 1; R.push([ar[HP[u.s].a] || 0, R.length, x]); break; }
      }
    });
    R.sort(function (a, b) { return b[0] - a[0] || a[1] - b[1]; });
    var n = addAll ? 24 : 6, full = L.length >= MAX;
    el.innerHTML = R.length ? '<h2>あと1校、足すなら</h2><p>このプランと日がぶつからず、<mark>併願できる</mark>入試がある大学です。' + (full ? '（6校えらんでいるので、足すときはどれかを外してください）' : '押すとプランに入ります。') + '</p><ul>' + R.slice(0, n).map(function (r) {
      var x = r[2]; return '<li><button type="button" data-ad="' + x.u.s + '" data-i="' + x.i + '"' + (full ? ' disabled' : '') + '><b>' + nm(x.u) + '</b><small>' + esc(x.n) + '</small><span>試験 ' + sl(x.first) + (x.res !== null ? '　発表 ' + sl(x.res) : '') + '</span><i aria-hidden="true">＋</i></button></li>';
    }).join('') + '</ul>' + (R.length > n && !addAll ? '<button type="button" class="hp-all" id="hp-all">もっと見る（あと' + (Math.min(R.length, 24) - n) + '校）</button>' : '') : '';
  }
  function draw() {
    $('hp-st').innerHTML = mode === 'ex' ? '<b>見本を表示中。</b>大学をえらぶと、あなたのプランに変わります。' : mode === 'sh' ? '<b>送られてきたプランです。</b><button type="button" id="hp-back">自分のプランを作る</button>' : '';
    $('hp-st').hidden = mode === 'my';
    $('hp-pick').innerHTML = picks();
    result(); more(); say(''); quick();
    var c = $('hp-cal'), p = PL[cur];
    c.hidden = !p;
    if (p) { var g = {}; p.S.forEach(function (x) { (g[x.u.s] = g[x.u.s] || []).push(x.i); }); c.href = '/nittei?s=' + Object.keys(g).map(function (s) { return [s].concat(g[s]).join('.'); }).join('~'); }
  }

  /* ---- 大学をえらぶ ---- */
  function norm(s) { return s.toLowerCase().replace(/[\u30a1-\u30f6]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 96); }).replace(/[\s　・（）()「」]/g, '').replace(/大学$/, ''); }
  U.forEach(function (u) { u.q = norm(u.u + ' ' + (u.p || '')) + '|' + norm(u.y) + '|' + u.k.split(' ').map(norm).join('|') + '|' + norm(u.m); });
  var QK = ['meiji-sougou', 'aoyama-jiko', 'rikkyo-sougou', 'chuo-sougou', 'hosei-sougou', 'toyo-sougou', 'nihon-sougou', 'komazawa-jiko', 'senshu-sougou', 'kwansei-tankyu', 'kansai-ao', 'ritsumei-ao', 'kindai-suisen', 'waseda-sougou', 'keio-sfc'].filter(function (s) { return BY[s] && BY[s].r.length; });
  function has(s) { return mode !== 'ex' && L.some(function (l) { return l.s === s; }); }
  function quick() { $('hp-qk').innerHTML = QK.filter(function (s) { return !has(s); }).map(function (s) { return '<button type="button" data-a="' + s + '">' + esc(BY[s].u.replace(/大学$/, '')) + (BY[s].p ? ' ' + esc(BY[s].p) : '') + '</button>'; }).join(''); }
  function find() {
    var q = norm($('hp-q').value), el = $('hp-hit');
    if (!q) { el.hidden = true; el.innerHTML = ''; return; }
    var H = U.map(function (u, i) { var z = u.q.split('|'), k = norm(u.u) === q || z.indexOf(q) >= 0 ? 0 : z.some(function (x) { return x && x.indexOf(q) === 0; }) ? 1 : u.q.indexOf(q) >= 0 ? 2 : 9; return [k, i, u]; }).filter(function (x) { return x[0] < 9; }).sort(function (a, b) { return a[0] - b[0] || (a[2].p ? 1 : 0) - (b[2].p ? 1 : 0) || a[1] - b[1]; });
    el.hidden = false;
    el.innerHTML = H.length ? H.slice(0, 30).map(function (x) { var u = x[2]; return '<button type="button" data-a="' + u.s + '"' + (has(u.s) ? ' disabled' : '') + '><b>' + esc(u.u) + (u.p ? '　' + esc(u.p) : '') + '</b><small>' + (has(u.s) ? 'えらんでいます' : esc(u.m)) + '</small></button>'; }).join('') : '<p>見つかりませんでした。大学の名前を短くして、もう一度さがしてみてください。</p>';
  }
  function own() { if (mode === 'ex') mode = 'my'; }
  $('hp-q').addEventListener('input', find);
  root.addEventListener('click', function (e) {
    var t = e.target.closest('button'); if (!t) return; var d = t.dataset;
    if (d.a) { $('hp-q').value = ''; find(); add(d.a); }
    else if (d.ad) { add(d.ad, +d.i); $('hp-plan').scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    else if (d.x) { own(); L = L.filter(function (l) { return l.s !== d.x; }); delete open[d.x]; keep(); cur = 0; if (!L.length) { mode = 'ex'; L = parse(SAMPLE); } draw(); }
    else if (d.up) { own(); var k = +d.up, a = L[k]; L[k] = L[k - 1]; L[k - 1] = a; keep(); cur = 0; draw(); }
    else if (d.o) { open[d.o] = !open[d.o]; draw(); }
    else if (d.m) {
      var l = L.filter(function (o) { return o.s === d.m; })[0], i = +d.i, j = l.m.indexOf(i);
      if (j >= 0 && l.m.length === 1) { say('1つは残してください。大学ごと外すときは、名前の横の×を押します。'); return; }
      own(); if (j >= 0) l.m.splice(j, 1); else l.m.push(i);
      l.m.sort(function (a, b) { return a - b; }); keep(); cur = 0; draw();
    }
    else if (d.p) { cur = +d.p; draw(); }
    else if (t.id === 'hp-all') { addAll = 1; more(); }
    else if (t.id === 'hp-back') { history.replaceState(null, '', location.pathname); init(); draw(); }
    else if (t.id === 'hp-send') {
      var url = location.origin + '/heigan-plan?k=' + L.map(function (l) { return [l.s].concat(l.m).join('.'); }).join('~');
      if (navigator.share) navigator.share({ title: '併願プラン', text: L.map(function (l) { return BY[l.s].u; }).join('・') + 'の併願プラン', url: url }).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { say('リンクをコピーしました。'); }, function () { say(url); });
      else say(url);
    }
  });
  init(); draw();
})();
