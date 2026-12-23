/* 英語資格の換算と出願チェック（/eigo-shikaku）。
   データは /eigo.data.js（window.NZ_EIGO、hub/eigo-data.js から作る）。記号の意味は hub/eigo-data.js の先頭に書いてある。
   入れたものは localStorage の nz_eigo に残す。はじめての人は、出願できる大学チェック（nz_ck）の英検の級があればそれを使う。 */
(function () {
  var $ = function (id) { return document.getElementById(id); }, D = window.NZ_EIGO;
  if (!$('ek') || !D) return;
  window.__nzx = 1; // 記事用のしおりと要点カード（nzx.js）は、道具に重なるので出さない
  var KEY = 'nz_eigo', GR = ['', '3級', '準2級', '準2級プラス', '2級', '準1級', '1級'], PASS = [0, 1456, 1728, 1829, 1980, 2304, 2630];
  var NM = { e: '英検', g: 'GTEC', t: 'TEAP', i: 'IELTS', f: 'TOEFL iBT', r: 'TOEIC', k: 'ケンブリッジ' };
  var LV = ['段階なし', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  // CEFR の段階の下限（A1, A2, B1, B2, C1, C2）。0 はその試験では測れない段階
  var CF = { g: [260, 680, 930, 1180, 1350, 0], t: [0, 135, 225, 309, 375, 0], i: [0, 0, 4, 5.5, 7, 8.5], fn: [0, 2, 3, 4, 5, 6], fo: [0, 0, 42, 72, 95, 114], w: [320, 625, 1150, 1560, 1845, 0], k: [100, 120, 140, 160, 180, 200], r: [120, 225, 550, 785, 945, 0] };
  var MAX = { g: 1400, t: 400, i: 9, fn: 6, fo: 120, w: 1990, k: 230 }, STEP = { g: 1, t: 1, i: .5, fn: .5, fo: 1, w: 5, k: 1 };
  var RG = { g: [260, 1400, 10], t: [80, 400, 5], i: [2, 9, .5], fn: [1, 6, .5], fo: [0, 120, 1], r: [10, 990, 5], s: [0, 400, 10], k: [100, 230, 1] };
  var NEAR = { g: 130, t: 60, i: 1, fn: 1, fo: 20, r: 120, k: 15, cse: 300 };
  function get(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var S = { t: 'e', k: 4, p: 1, c: 0, old: 0, g: 930, tt: 225, i: 4, fn: 3, fo: 42, r: 550, s: 0, kk: 140 }, more = {}, only = false;
  (function () {
    var v = get(KEY), c = get('nz_ck');
    if (v && typeof v === 'object' && !Array.isArray(v)) { for (var q in S) if (typeof v[q] === typeof S[q]) S[q] = v[q]; if (!NM[S.t]) S.t = 'e'; if (!GR[S.k]) S.k = 4; }
    else if (c && typeof c.e === 'number' && c.e >= 1 && c.e <= 5) S.k = [0, 1, 2, 4, 5, 6][c.e];
  })();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function f1(v) { return v.toFixed(1); }
  function key() { return { g: 'g', t: 'tt', i: 'i', f: S.old ? 'fo' : 'fn', r: 'r', k: 'kk' }[S.t]; } // S の中の名前
  function tab() { return S.t === 'f' ? (S.old ? 'fo' : 'fn') : S.t; } // 表の中の名前
  function show(t, v) { return t === 'i' || t === 'fn' ? f1(v) : String(v); }
  function band(a, v) { var l = 0; a.forEach(function (x, i) { if (x && v >= x) l = i + 1; }); return l; }

  // 英検のCEFR。受けた級ごとに下限と上限がある（準1級を受けた人のB1は1980から、など）
  function cse() { return S.p ? Math.max(S.c, PASS[S.k]) : S.c; }
  function eLv() {
    var k = S.k, c = cse(); if (S.p) return [0, 1, 2, 2, 3, 4, 5][k];
    if (!c) return -1;
    if (k === 6) return c >= 2600 ? 5 : c >= 2304 ? 4 : 0;
    if (k === 5) return c >= 2300 ? 4 : c >= 1980 ? 3 : 0;
    if (k === 4) return c >= 1950 ? 3 : c >= 1728 ? 2 : 0;
    if (k === 1) return c >= 1400 ? 1 : 0;
    return c >= 1700 ? 2 : c >= 1400 ? 1 : 0;
  }
  function level() {
    if (S.t === 'e') return eLv();
    if (S.t === 'r') return S.s ? band(CF.w, S.r + 2.5 * S.s) : band(CF.r, S.r);
    return band(CF[tab()], S[key()]);
  }

  // 判定：v=2 届く、1 スコアしだい・要項で確認、0 届かない（gap あとどれだけ）、-1 この試験の基準がない。x は比べる基準の言葉、z は並べる順（高いほど上）
  function eiken(c) {
    var best = null;
    c.split('|').forEach(function (alt) {
      var r = { v: 2, x: '', z: 0, gap: 0, w: '' }, tx = [];
      alt.split('&').forEach(function (t) {
        var m = t.match(/^合格(.+)$/), n, g, z;
        if (m) {
          g = GR.indexOf(m[1]); z = PASS[g]; tx.push(m[1] + (g === 6 ? '' : '以上'));
          if (!(S.p && S.k >= g)) { r.v = 0; r.gap = (g === S.k || g === S.k + 1 || g === 4 && S.k === 2) ? 1 : 9; r.w = m[1] + 'の合格で'; }
        } else if ((m = t.match(/^CSE(\d+)(?:@(.+))?$/))) {
          n = +m[1]; g = m[2] ? GR.indexOf(m[2]) : 0; z = n; tx.push('CSE ' + n);
          if (g && S.k < g) { if (r.v) { r.v = 0; r.gap = g - S.k === 1 || g === 4 && S.k === 2 ? 2 : 9; r.w = m[2] + 'を受けて'; } }
          else if (cse() < n && r.v) { if (!S.c) { r.v = 1; r.w = 'CSE ' + n + '以上なら'; } else { r.v = 0; r.gap = n - S.c <= NEAR.cse ? 1 : 9; r.w = 'あと' + (n - S.c); } }
        } else {
          g = LV.indexOf(t); z = [0, 1400, 1700, 1950, 2300][g]; tx.push(['', '3級', '準2級', '2級', '準1級'][g] + '以上');
          if (eLv() < 0) { if (r.v) { r.v = 1; r.w = 'CSEしだい'; } } else if (eLv() < g) { r.v = 0; r.gap = g - eLv() === 1 ? 2 : 9; r.w = tx[tx.length - 1]; }
        }
        r.z = Math.max(r.z, z);
      });
      r.x = tx.join('＋');
      if (!best || r.v > best.v || (r.v === best.v && r.v === 0 && r.gap < best.gap)) best = r;
    });
    return best;
  }
  function num(need, have, t, tail) { var ok = have >= need, d = Math.round((need - have) * 10) / 10; return { v: ok ? 2 : 0, x: show(t, need) + (tail || ''), z: need, gap: ok ? 0 : d <= NEAR[t] ? 1 : 9, w: 'あと' + show(t, d) }; }
  function judge(d) {
    if (!d.c) return !d.qk || d.qk.indexOf(S.t) >= 0 ? { v: 3 } : { v: -1 };
    var c = d.c, a = [], T = tab(), R = S.r, W = S.s;
    if (d.qk && d.qk.indexOf(S.t) >= 0) return { v: 3 };
    if (S.t === 'e') return c.e ? eiken(c.e) : { v: -1 };
    if (S.t === 'r') {
      if (c.r) a.push(num(c.r, R, 'r'));
      if (c.y) a.push(!W ? { v: R >= c.y[0] ? 1 : 0, x: c.y[0] + '／S&W ' + c.y[1], z: c.y[0], gap: c.y[0] - R <= NEAR.r ? 1 : 9, w: R >= c.y[0] ? 'S&Wが' + c.y[1] + '以上なら' : 'あと' + (c.y[0] - R) } : R >= c.y[0] && W >= c.y[1] ? { v: 2, x: c.y[0] + '／S&W ' + c.y[1], z: c.y[0] } : { v: 0, x: c.y[0] + '／S&W ' + c.y[1], z: c.y[0], gap: c.y[0] - R <= NEAR.r && c.y[1] - W <= 60 ? 1 : 9, w: R < c.y[0] ? 'L&Rがあと' + (c.y[0] - R) : 'S&Wがあと' + (c.y[1] - W) });
      [[c.x, 1, '合計'], [c.w, 2.5, '合計（S&W×2.5）']].forEach(function (q) {
        if (!q[0]) return; var need = Math.max(0, Math.ceil((q[0] - R) / q[1] / 10) * 10), sum = R + W * q[1];
        if (sum >= q[0] && W) a.push({ v: 2, x: q[2] + q[0], z: q[0] / q[1] / 1.4 });
        else if (!W) a.push({ v: need <= 400 ? 1 : 0, x: q[2] + q[0], z: q[0] / q[1] / 1.4, gap: 9, w: 'S&Wが' + Math.max(10, need) + '以上なら' });
        else a.push({ v: 0, x: q[2] + q[0], z: q[0] / q[1] / 1.4, gap: q[0] - sum <= NEAR.r * q[1] ? 1 : 9, w: 'あと' + (q[0] - sum) });
      });
      if (!a.length) return { v: -1 };
      a.sort(function (p, q) { return q.v - p.v || (p.gap || 0) - (q.gap || 0); }); return a[0];
    }
    if (S.t === 'f') {
      if (!c.f) return { v: -1 };
      var n = c.f[S.old ? 1 : 0]; if (n) return num(n, S[key()], T);
      return { v: 1, x: S.old ? f1(c.f[0]) + '（新しい点数）' : '前の点数で' + c.f[1], z: S.old ? 60 : 3, w: '要項で確認' };
    }
    var nd = c[S.t]; return nd ? num(nd, S[key()], T) : { v: -1 };
  }

  function row(z) {
    var d = z.d, j = z.j, s = [];
    if (d.h) s.push('ほかに ' + d.h); if (d.o) s.push('または ' + d.o); if (d.v === 0) s.push('要項で確認');
    var r = j.v === 3 ? '<small>点数の基準</small>なし' : j.v === 2 ? '<small>' + NM[S.t] + '</small>' + esc(j.x) : '<small>' + NM[S.t] + (/あと|要項/.test(j.w) ? ' ' + esc(j.x) : '') + '</small>' + esc(j.w);
    return '<a class="er-r" href="/daigaku/' + esc(d.s) + '"><span><b>' + esc(d.u) + '</b><small>' + esc(d.m) + '</small>' + (s.length ? '<i>' + esc(s.join('／')) + '</i>' : '') + '</span><em>' + r + '</em></a>';
  }
  // 同じ大学が続かないよう、各大学の1件目を先に並べる
  function mix(a) { var c = {}; return a.map(function (z, i) { var k = c[z.d.u] = (c[z.d.u] || 0) + 1; return [k, i, z]; }).sort(function (p, q) { return p[0] - q[0] || p[1] - q[1]; }).map(function (p) { return p[2]; }); }

  function name() { return S.t === 'e' ? '英検' + GR[S.k] + (S.p ? '' : S.c ? '・CSE ' + S.c : 'の受験') : S.t === 'r' ? 'TOEIC ' + S.r + (S.s ? '＋S&W ' + S.s : '') : NM[S.t] + ' ' + show(tab(), S[key()]); }
  function list() {
    var ok = [], mb = [], ng = [], no = [], sk = 0;
    D.forEach(function (d) {
      if (only && d.h) return;
      var j = judge(d), z = { d: d, j: j };
      if (j.v === 2) ok.push(z); else if (j.v === 1) mb.push(z); else if (j.v === 3) no.push(z); else if (j.v < 0) sk++; else if (j.gap < 9) ng.push(z);
    });
    ok.sort(function (a, b) { return b.j.z - a.j.z; }); mb.sort(function (a, b) { return a.j.z - b.j.z; }); ng.sort(function (a, b) { return a.j.gap - b.j.gap || a.j.z - b.j.z; });
    function sec(id, title, a, lim) {
      if (!a.length) return ''; a = mix(a); var m = more[id] ? a.length : Math.min(lim, a.length);
      return '<h3>' + title + '<b>' + a.length + '</b>件</h3>' + a.slice(0, m).map(row).join('') + (m < a.length ? '<button type="button" class="hr-m er-m" data-m="' + id + '">あと' + (a.length - m) + '件を見る</button>' : '');
    }
    $('er-n').textContent = name();
    $('er-l').innerHTML = (ok.length ? '' : '<p class="er-x">いまの' + (S.t === 'e' ? '級' : 'スコア') + 'で基準に届く入試は、見つかりませんでした。' + (ng.length ? 'あと少しで届く入試を、下に並べています。' : '点数の基準がない入試と、<a href="/eiken">英検なしで出せる入試</a>を見てください。') + '</p>') +
      sec('ok', '英語の基準に届く入試', ok, 8) + sec('mb', 'もう1つ確かめれば出せる入試', mb, 4) + sec('ng', 'あと少しで届く入試', ng, 4) + sec('no', 'スコアを出せばよい入試', no, 3) +
      (sk ? '<p class="er-x">' + NM[S.t] + 'の基準が書かれていない入試が、ほかに' + sk + '件あります。別の試験に切り替えると出てきます。</p>' : '');
    return ok.length;
  }
  function conv(l) {
    var o = $('er-c'); if (l < 1) { o.innerHTML = '<p class="er-x">' + (l < 0 ? 'CSEスコアを入れると、目安が出ます。' : 'この点数は、対照表の範囲より下です。') + '</p>'; return; }
    var h = '<p class="er-b">CEFR <b>' + LV[l] + '</b></p>', E = ['', '3級', '準2級・準2級プラス', '2級', '準1級', '1級', ''][l];
    function li(t, n, v, sub) { h += '<li' + (t === S.t ? ' class="me"' : '') + '><span>' + n + (sub ? '<small>' + sub + '</small>' : '') + '</span><b>' + (v || '―') + '</b></li>'; }
    function rg(a) { var c = CF[a], x = c[l - 1]; if (!x) return ''; var nx = 0; for (var i = l; i < 6 && !nx; i++) nx = c[i]; return show(a, x) + '〜' + show(a, nx ? Math.round((nx - STEP[a]) * 10) / 10 : MAX[a]); }
    h += '<ul class="er-t">';
    li('e', '英検', E); li('g', 'GTEC', rg('g')); li('t', 'TEAP', rg('t')); li('i', 'IELTS', rg('i'));
    li('f', 'TOEFL iBT', rg('fn'), '2026年1月21日から'); li('f', 'TOEFL iBT', rg('fo'), 'それより前'); li('r', 'TOEIC', rg('w'), 'L&amp;R＋S&amp;W×2.5'); li('k', 'ケンブリッジ', rg('k'));
    o.innerHTML = h + '</ul>' + (S.t === 'r' && !S.s ? '<p class="er-x">S&amp;Wがないので、L&amp;Rだけの古い目安で段階を出しています。</p>' : '');
  }

  function range(el, r, v, l) {
    var i = el.querySelector('input'); i.min = r[0]; i.max = r[1]; i.step = r[2] < 1 ? r[2] : 1; i.value = v; i.setAttribute('aria-valuetext', l);
    i.style.setProperty('--p', (v - r[0]) / (r[1] - r[0]) * 100 + '%');
  }
  function draw() {
    var e = S.t === 'e', l = level(), n = list(); conv(l);
    [['ek-t', 't', S.t], ['ek-k', 'k', S.k], ['ek-p', 'p', S.p], ['ek-f', 'f', S.old]].forEach(function (q) { [].forEach.call($(q[0]).children, function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-' + q[1]) === String(q[2])); }); });
    $('ek-e').hidden = !e; $('ek-o').hidden = e; $('ek-f').hidden = S.t !== 'f'; $('ek-2').hidden = S.t !== 'r';
    var v = e ? (S.k === 3 ? '準2級<small>プラス</small>' : GR[S.k]) : show(tab(), S[key()]);
    $('ek-n').innerHTML = v; $('ek-n').className = 'ek-n' + (e ? (S.k === 3 ? ' ll' : GR[S.k].length > 2 ? ' l' : '') : '');
    $('ek-w').innerHTML = '<b>' + n + 'の入試に届く</b><span>' + (l < 0 ? 'CSEスコアを入れると段階が出ます' : l < 1 ? '対照表では段階がつかない点数' : 'CEFR ' + LV[l] + 'の目安') + '</span>' + (S.t === 'r' ? '<span>S&amp;W ' + (S.s || 'なし') + '</span>' : '');
    if (!e) {
      var k = key(), r = RG[tab()]; range($('ek-1'), r, S[k], name());
      $('ek-1').querySelector('p').innerHTML = S.t === 'r' ? 'L&amp;R <b>' + S.r + '</b>' : NM[S.t] + 'の合計 <b>' + show(tab(), S[k]) + '</b>';
      if (S.t === 'r') { range($('ek-2'), RG.s, S.s, 'S&W ' + (S.s || 'なし')); $('ek-2').querySelector('p').innerHTML = 'S&amp;W（受けた人だけ） <b>' + (S.s || 'なし') + '</b>'; }
    }
    $('ek-c').placeholder = S.p ? PASS[S.k] + '以上' : '例 ' + (PASS[S.k] - 30);
  }
  function go() { save(); draw(); }

  $('ek-t').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; S.t = b.getAttribute('data-t'); more = {}; go(); });
  $('ek-k').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; S.k = +b.getAttribute('data-k'); S.c = 0; $('ek-c').value = ''; more = {}; go(); });
  $('ek-p').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; S.p = +b.getAttribute('data-p'); go(); });
  $('ek-f').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; S.old = +b.getAttribute('data-f'); go(); });
  $('ek-c').addEventListener('input', function () {
    var t = this.value.replace(/[０-９]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 65248); }).replace(/\D/g, ''); if (t !== this.value) this.value = t;
    var v = +t; S.c = t.length === 4 && v >= 1000 && v <= 3400 ? v : 0; go();
  });
  [['ek-1', function () { return key(); }, function () { return RG[tab()]; }], ['ek-2', function () { return 's'; }, function () { return RG.s; }]].forEach(function (q) {
    var el = $(q[0]); function put(v) { var r = q[2](); v = Math.round(v * 10) / 10; S[q[1]()] = Math.min(r[1], Math.max(r[0], v)); go(); }
    el.querySelector('input').addEventListener('input', function () { var r = q[2](), v = +this.value; put(r[2] >= 1 && v < r[1] ? Math.round(v / r[2]) * r[2] : v); });
    el.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; var r = q[2](), g = q[1]() === 'g' || q[1]() === 'tt' ? 1 : r[2]; put(S[q[1]()] + g * b.getAttribute('data-d')); });
    // 押し続けると、続けて動く
    var tm = 0; el.addEventListener('pointerdown', function (e) { var b = e.target.closest('button'); if (!b) return; clearInterval(tm); var c = 0; tm = setInterval(function () { if (++c > 4) b.click(); }, 90); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (k) { el.addEventListener(k, function () { clearInterval(tm); }); });
  });
  $('er-f').addEventListener('click', function () { only = !only; this.setAttribute('aria-pressed', only); more = {}; draw(); });
  $('er-l').addEventListener('click', function (e) { var b = e.target.closest('.er-m'); if (b) { more[b.getAttribute('data-m')] = true; list(); } });
  // 押した手ごたえ：触れた瞬間にくぼませ、短く触れても0.13秒は残す
  ['ek', 'er-f'].forEach(function (id) {
    var on = null, t0 = 0;
    function up() { var b = on; on = null; if (b) setTimeout(function () { b.classList.remove('dn'); }, Math.max(0, 130 - (Date.now() - t0))); }
    $(id).addEventListener('pointerdown', function (e) { var b = e.target.closest('button'); if (!b) return; up(); on = b; t0 = Date.now(); b.classList.add('dn'); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (k) { $(id).addEventListener(k, up); });
  });
  if (S.c) $('ek-c').value = S.c;
  draw();
})();
