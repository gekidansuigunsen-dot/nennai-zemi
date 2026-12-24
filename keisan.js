/* 評定平均の計算機（/hyotei-keisan）。
   計算は文部科学省の調査書の決まりどおり：評定の合計 ÷ 評定の数、小数第2位を四捨五入（端数の誤差が出ないよう整数で計算する）。
   入れた評定は localStorage の nz_keisan に [[学年,評定,教科],…] で残す。出た評定平均は、出願できる大学チェック（/erabu#ck）と同じ nz_ck にも渡す。
   出せる入試の判定は /daigaku/check.js の NZ_CKJ、データは /daigaku/ck.js の NZ_CK を使う。
   結果の絞り込み（学部・地域・国公立/私立）は /daigaku/ckf.js の NZ_CKF（hub/build-ckf.py で作る）、画像は /share-card.js。 */
(function () {
  var KEY = 'nz_keisan', SUB = ['国語', '地歴', '公民', '数学', '理科', '保健体育', '芸術', '外国語', '家庭', '情報', '専門など'];
  var EL = ['なし', '3級', '準2級', '2級', '準1級', '1級'];
  var EX = [[1, '443434544344'], [2, '434434544434'], [3, '4434']];
  var $ = function (id) { return document.getElementById(id); }, box = $('hk');
  if (!box) return;
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.__nzx = 1; // 記事用のしおりと要点カード（nzx.js）は、計算機に重なるので出さない
  function get(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var sv = get(KEY), G = (Array.isArray(sv) ? sv : []).filter(function (g) { return Array.isArray(g) && g[0] >= 1 && g[0] <= 3 && g[1] >= 1 && g[1] <= 5; });
  var ck = get('nz_ck'); ck = ck && typeof ck === 'object' && !Array.isArray(ck) ? ck : {};
  var eng = typeof ck.e === 'number' && EL[ck.e] ? ck.e : 0;
  var ex = !G.length, year = 1, sub = -1, subOn = G.some(function (g) { return g[2] >= 0; }), more = {}, timer = 0, FL = { f: '', r: '', k: '' }, CARD = null, tset = false;
  if (G.length) year = G[G.length - 1][0];
  function sum(a) { return a.reduce(function (s, g) { return s + g[1]; }, 0); }
  function avg10(s, n) { return Math.floor((20 * s + n) / (2 * n)); } // 平均の10倍（小数第2位を四捨五入）
  function f1(t) { return (t / 10).toFixed(1); }

  function save() { set(KEY, G); if (G.length) { ck = { h: f1(Math.max(25, avg10(sum(G), G.length))), e: eng }; set('nz_ck', ck); } }
  function start() { if (!ex) return; ex = false; clearInterval(timer); G = []; year = 1; }

  function draw(last, topOnly) { // topOnly：例の再生中。上の計算機だけ動かし、下の一覧はそのまま
    var n = G.length, s = sum(G), a = n ? avg10(s, n) : 0;
    box.classList.toggle('ex', ex); box.classList.toggle('mt', !n);
    $('hk-n').textContent = n ? f1(a) : '0.0';
    if (!n) $('hk-w').innerHTML = '<b>5〜1を押す</b><span>成績表の上から順に</span>';
    else {
      var raw = Math.floor(s * 1000 / n) / 1000, cut = s * 1000 % n === 0;
      $('hk-w').innerHTML = '<b>' + n + '科目' + (ex ? 'の例' : '') + '</b><span>' + s + ' ÷ ' + n + ' = ' + (cut ? String(raw) : raw.toFixed(3) + '…') + '</span><span>学習成績概評 ' + (a >= 43 ? 'A' : a >= 35 ? 'B' : a >= 27 ? 'C' : a >= 19 ? 'D' : 'E') + '</span>';
    }
    [].forEach.call($('hk-y').children, function (b) {
      var y = +b.getAttribute('data-y'), c = G.filter(function (g) { return g[0] === y; }).length;
      b.setAttribute('aria-pressed', y === year); b.lastChild.textContent = c ? c + '科目' : '';
    });
    $('hk-h').textContent = ex ? 'これは例です。押すと、自分の計算が始まります。' : year === 3 ? '1学期（前期）の評定を。まだなら空のままで。' : '学年末の評定を。途中なら最新のものを。';
    var h = '';
    G.forEach(function (g, i) { if (g[0] === year) h += '<button type="button" data-i="' + i + '"' + (!ex && i === n - 1 ? ' class="last' + (last ? ' pop' : '') + '"' : last && i === n - 1 ? ' class="pop"' : '') + ' aria-label="' + (g[2] >= 0 ? SUB[g[2]] + 'の' : '') + '評定' + g[1] + 'を消す">' + g[1] + (g[2] >= 0 ? '<small>' + SUB[g[2]].slice(0, 2) + '</small>' : '') + '</button>'; });
    $('hk-c').innerHTML = h + (ex ? '' : '<i aria-hidden="true"></i>');
    // 数字のボタン：この学年で押した数を下に出し、最後に押した数字は黄色のままにする
    var lv = !ex && n && G[n - 1][0] === year ? G[n - 1][1] : 0;
    [].forEach.call($('hk-k').children, function (b) {
      var v = +b.getAttribute('data-v'), c = ex ? 0 : G.filter(function (g) { return g[0] === year && g[1] === v; }).length;
      b.lastChild.textContent = c ? c + 'つ' : ''; b.classList.toggle('sel', v === lv);
    });
    $('hk-d').hidden = ex || !G.some(function (g) { return g[0] === year; });
    $('hk-s').hidden = !subOn; $('hk-m').textContent = subOn ? '教科を分けずに入れる' : '教科ごとの平均も出す';
    [].forEach.call($('hk-s').children, function (b) { b.setAttribute('aria-pressed', +b.getAttribute('data-s') === sub); });
    var t = '';
    if (!ex) SUB.forEach(function (l, k) { var p = G.filter(function (g) { return g[2] === k; }); if (p.length) t += '<div><dt>' + l + '</dt><dd>' + f1(avg10(sum(p), p.length)) + '</dd></div>'; });
    $('hk-t').innerHTML = t ? '<dl>' + t + '</dl>' : subOn ? '<p>教科を選んでから、その教科の評定を押します。</p>' : '';
    $('hk-r').hidden = ex || !n;
    if (!topOnly) { goal(); list(); }
  }

  // 目標まで：残りの科目で、合計いくつ取ればよいか
  function goal() {
    var n = G.length, o = $('hr-o'), T = $('hr-t'); if (!n) { o.textContent = '評定を入れると、ここに出ます。'; return; }
    if (!tset) { var now = avg10(sum(G), n), up = [].filter.call(T.options, function (x) { return +x.value > now; })[0]; if (up) T.value = up.value; } // 目標は、さわるまで「いまのすぐ上の基準」にする
    var s = sum(G), t = +T.value, r = +$('hr-r').value, N = n + r, x = Math.ceil(N * (2 * t - 1) / 20) - s;
    if (x > 5 * r) o.innerHTML = '残り' + r + '科目がぜんぶ5でも、' + f1(avg10(s + 5 * r, N)) + 'まで。' + f1(t) + 'には届きません。';
    else if (x <= r) o.innerHTML = '残り' + r + '科目がどんな評定でも、' + f1(t) + 'を下回りません。';
    else {
      var q = Math.floor(x / r), m = x - q * r;
      o.innerHTML = '残り' + r + '科目で、<mark>' + (m ? (q + 1) + 'が' + m + 'つ、' + q + 'が' + (r - m) + 'つ' : 'ぜんぶ' + q) + '</mark>なら、' + f1(t) + 'に届きます。';
    }
  }

  // why：学科や方式によるとき、何がどう分かれるか（「評定 学科ごと」「英語 要項で確認」）
  function row(d, note, why) {
    var w = why && why.match(/^(\S+) (.+)$/), v = note || (w ? esc(w[2]) : d.hv ? esc(d.hv[1]) : '要項で確認');
    return '<a class="hk-row" href="/daigaku/' + esc(d.s) + '"><span><b>' + esc(d.u) + '</b><small>' + esc(d.m) + '</small></span><em><small>' + (w && w[1] !== '評定' ? esc(w[1]) : '評定平均') + '</small>' + v + '</em></a>';
  }
  // 同じ大学が続かないよう、各大学の1件目を先に並べる
  function mix(a) { var c = {}; return a.map(function (z, i) { var k = c[z.d.u] = (c[z.d.u] || 0) + 1; return [k, i, z]; }).sort(function (p, q) { return p[0] - q[0] || p[1] - q[1]; }).map(function (p) { return p[2]; }); }
  // 絞り込み：学部・地域・国公立/私立。学部の分類が無い入試は、学部を選んだときだけ外れる
  var CF = window.NZ_CKF || { n: [], k: {}, f: {} };
  function pass(d) {
    return (!FL.r || d.r === FL.r) && (!FL.k || (FL.k === 'pub') === !!CF.k[d.s]) && (!FL.f || (CF.f[d.s + '#' + d.m] || '').split(' ').indexOf(FL.f) >= 0);
  }
  function fname() { var x = CF.n.filter(function (z) { return z[0] === FL.f; })[0]; return x ? x[1] : ''; }
  function list() {
    var D = window.NZ_CK, J = window.NZ_CKJ, n = G.length;
    $('hr-c').hidden = ex || !n; CARD = null;
    if (!D || !J || !n) { $('hr-l').innerHTML = '<p class="hr-x">評定を入れると、出願資格に届く入試がここに並びます。</p>'; $('hr-n').textContent = 'その評定'; return; }
    var t = avg10(sum(G), n), h = t / 10, ok = [], mb = [], ng = [], plus = 0;
    $('hr-n').textContent = (ex ? 'たとえば' : '') + '評定' + f1(t);
    [].forEach.call($('hr-e').querySelectorAll('button'), function (b) { b.setAttribute('aria-pressed', +b.getAttribute('data-e') === eng); });
    D.forEach(function (d) {
      if (!pass(d)) return;
      var j = J(d, h, eng), need = d.h[0] === 'm' ? (d.h.length > 2 ? d.h[2] : d.h[1]) : d.h[0] === 'r' ? d.h[1] : 0;
      if (j.v === 'ok') ok.push({ d: d, k: d.h[0] === 'n' ? 0 : need });
      else if (j.v === 'mb') mb.push({ d: d, k: d.h[0] === 'c' ? 1 : 0, y: j.why[0] && j.why[0][1] });
      else if (need > h && need - h < 0.35 && J(d, need, eng).v !== 'ng') ng.push({ d: d, k: Math.round((need - h) * 10) });
      if (eng < 3 && j.v !== 'ok' && J(d, h, 3).v === 'ok') plus++;
    });
    ok.sort(function (a, b) { return b.k - a.k; }); mb.sort(function (a, b) { return a.k - b.k; }); ng.sort(function (a, b) { return a.k - b.k; });
    function sec(id, title, a, lim, note) {
      if (!a.length) return '';
      a = mix(a); var m = more[id] ? a.length : Math.min(lim, a.length);
      return '<h3>' + title + '<b>' + a.length + '</b>件</h3>' + a.slice(0, m).map(function (z) { return row(z.d, note && note(z), z.y); }).join('') + (m < a.length ? '<button type="button" class="hr-m" data-m="' + id + '">あと' + (a.length - m) + '件を見る</button>' : '');
    }
    CARD = { t: f1(t), n: ok.length, e: eng };
    if (!ok.length && !mb.length && !ng.length) { $('hr-l').innerHTML = '<p class="hr-x">この条件に合う入試は、まだ見つかりませんでした。学部や地域を「すべて」に戻すと、ほかの入試が出ます。</p>'; return; }
    $('hr-l').innerHTML = (ok.length ? '' : '<h3>評定と英検の条件を満たす入試<b>0</b>件</h3>') + sec('ok', '評定と英検の条件を満たす入試', ok, 6) +
      (plus ? '<p class="hr-x">英検2級があると、条件を満たす入試が<b>あと' + plus + '件</b>ふえます。</p>' : '') +
      sec('mb', '学科や方式によっては出せる入試', mb, 3) +
      sec('ng', '評定があと少しで届く入試', ng, 3, function (z) { return 'あと' + f1(z.k); });
    var J2 = h >= 4 ? ['40', '4.0'] : h >= 3.5 ? ['35', '3.5'] : h >= 3 ? ['30', '3.0'] : null;
    $('hr-j').innerHTML = J2 ? '一覧の表で見くらべたい人は → <a href="/joken/hyotei-' + J2[0] + '">評定' + J2[1] + 'で出せる総合型選抜</a>' : '評定の条件がない入試をまとめて見る → <a href="/hyotei-nashi">評定がなくても受けられる総合型選抜</a>';
  }

  // 押した数字が、ボタンから下の列へ飛んでいく
  function fly(v, from) {
    var to = $('hk-c').querySelector('.last'); if (RM || !to || !to.animate) return;
    var a = from.getBoundingClientRect(), b = to.getBoundingClientRect(), e = document.createElement('span');
    e.className = 'hk-fly'; e.textContent = v; e.setAttribute('aria-hidden', 'true');
    e.style.left = a.left + a.width / 2 - 10 + 'px'; e.style.top = a.top + 14 + 'px'; box.appendChild(e);
    e.animate([{ transform: 'none' }, { transform: 'translate(' + (b.left + b.width / 2 - a.left - a.width / 2) + 'px,' + (b.top - a.top) + 'px) scale(.7)', opacity: .5 }], { duration: 240, easing: 'cubic-bezier(.3,.7,.3,1)' }).onfinish = function () { e.remove(); };
  }
  $('hk-k').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var v = +b.getAttribute('data-v');
    start(); G.push([year, v, subOn ? sub : -1]); save(); draw(true); fly(v, b);
    try { if (navigator.vibrate) navigator.vibrate(12); } catch (er) {}
  });
  $('hk-d').addEventListener('click', function () {
    for (var i = G.length - 1; i >= 0; i--) if (G[i][0] === year) { G.splice(i, 1); break; }
    save(); draw();
  });
  // 押した手ごたえ：iPhoneの Safari は :active がほとんど見えないので、触れた瞬間に沈め、短く触れても0.13秒は沈んだままにする
  ['hk', 'hr-e', 'hr-f'].forEach(function (id) {
    var on = null, t0 = 0;
    function up() { var b = on; on = null; if (b) setTimeout(function () { b.classList.remove('dn'); }, Math.max(0, 130 - (Date.now() - t0))); }
    $(id).addEventListener('pointerdown', function (e) { var b = e.target.closest('button'); if (!b) return; up(); on = b; t0 = Date.now(); b.classList.add('dn'); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (k) { $(id).addEventListener(k, up); });
  });
  $('hk-c').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (ex) start(); else { G.splice(+b.getAttribute('data-i'), 1); save(); } draw(); });
  $('hk-y').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; start(); year = +b.getAttribute('data-y'); draw(); });
  $('hk-s').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; sub = +b.getAttribute('data-s'); draw(); });
  $('hk-m').addEventListener('click', function () { start(); subOn = !subOn; sub = subOn ? 0 : -1; draw(); });
  $('hk-r').addEventListener('click', function () { G = []; year = 1; more = {}; save(); draw(); });
  $('hr-e').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; eng = +b.getAttribute('data-e'); if (!ex) save(); draw(); });
  $('hr-ff').insertAdjacentHTML('beforeend', CF.n.map(function (z) { return '<option value="' + z[0] + '">' + esc(z[1]) + '</option>'; }).join(''));
  function refilter(k, v) {
    FL[k] = v; more = {};
    [['hr-fr', 'r'], ['hr-fk', 'k']].forEach(function (g) { [].forEach.call($(g[0]).querySelectorAll('button'), function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-v') === FL[g[1]]); }); });
    list();
  }
  $('hr-ff').value = ''; $('hr-ff').addEventListener('change', function () { refilter('f', this.value); });
  [['hr-fr', 'r'], ['hr-fk', 'k']].forEach(function (g) { $(g[0]).addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) refilter(g[1], b.getAttribute('data-v')); }); });
  $('hr-c').addEventListener('click', function () {
    if (!CARD || !window.NZ_CARD) return;
    var w = [FL.k ? (FL.k === 'pub' ? '国公立' : '私立') : '', FL.r === 'そのほか' ? '関東・関西・中部のほか' : FL.r, FL.f ? fname() : ''].filter(Boolean).join('・');
    window.NZ_CARD({ c: ['#d4482f', '#e5762a', '#c22f6d', '#6a45c0'], k: '私の評定平均', big: CARD.t, t: ['評定と英検で', '出願できる入試は', CARD.n + '件'],
      s: ['英検' + EL[CARD.e] + (w ? '／' + w + 'でさがした結果' : '') + ''], note: '総合型選抜・学校推薦型選抜の' + window.NZ_CK.length + '入試から。ほかの条件は要項で確認。', url: 'nennainyushi.com/hyotei-keisan', name: 'hyotei-' + CARD.t.replace('.', '-'),
      text: '評定' + CARD.t + 'で出願できる総合型選抜・推薦は' + CARD.n + '件。 https://nennainyushi.com/hyotei-keisan' }, this);
  });
  $('hr-l').addEventListener('click', function (e) { var b = e.target.closest('.hr-m'); if (b) { more[b.getAttribute('data-m')] = true; list(); } });
  $('hr-t').addEventListener('change', function () { tset = true; goal(); }); $('hr-r').addEventListener('change', goal);

  if (subOn) sub = 0;
  if (!ex) return draw();
  // はじめての人には、入れ方の例を見せる（1つでも押したら消えて、自分の計算になる）
  EX.forEach(function (y) { y[1].split('').forEach(function (v) { G.push([y[0], +v, -1]); }); });
  draw();
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var ALL = G, first = ALL.filter(function (g) { return g[0] === 1; }).length, i = 1;
  $('hk-c').style.minHeight = $('hk-c').offsetHeight + 'px';
  function step() {
    if (i > first) { clearInterval(timer); G = ALL; $('hk-c').style.minHeight = ''; draw(false, true); } else { G = ALL.slice(0, i++); draw(true, true); }
  }
  G = ALL.slice(0, i++); draw(true, true); timer = setInterval(step, 170);
})();
