/* 小論文の過去問 貯蔵庫と、お題ルーレット。中身は hub/shoronbun-data.js → hub/build-shoronbun.js で HTML に書き出したものを読む */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var root = $('#sb'); if (!root) return;
  var keys = $$('.sb-k button', root), ids = keys.map(function (b) { return b.dataset.s; });
  // 押した手ごたえ：指を離しても 0.12 秒は沈んだままにする
  document.addEventListener('pointerdown', function (e) {
    var b = e.target.closest && e.target.closest('.sb button,.sb-kt button'); if (!b || b.disabled) return;
    b.classList.add('dn'); var t = Date.now();
    var up = function () { setTimeout(function () { b.classList.remove('dn'); }, Math.max(0, 120 - (Date.now() - t))); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
    addEventListener('pointerup', up); addEventListener('pointercancel', up);
  });
  var from = function () { var h = location.hash.slice(1); return ids.indexOf(h) >= 0 ? h : null; };
  var setKey = function (s) { keys.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.s === s); }); };
  var setHash = function (s) { try { history.replaceState(null, '', '#' + s); } catch (e) {} };

  var still = matchMedia('(prefers-reduced-motion:reduce)').matches;

  if (root.dataset.p === 'kakomon') { // ---- 貯蔵庫
    var secs = $$('.sb-s'), kt = $$('.sb-kt button'), gb = $$('.sb-b button', root), cur = from() || ids[0], kat = '', gen = '';
    var draw = function () {
      var n = 0, has = {}; setKey(cur);
      $$('#s-' + cur + ' .sb-r').forEach(function (r) { if (!gen || r.dataset.g === gen) has[r.dataset.k] = 1; });
      gb.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.g === gen); });
      if (!has[kat]) kat = ''; kt.forEach(function (b) { b.hidden = !has[b.dataset.k]; });
      kt.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.k === kat); });
      secs.forEach(function (s) {
        var on = s.dataset.s === cur; s.hidden = !on; if (!on) return;
        $$('.sb-r', s).forEach(function (r) { r.hidden = (!!kat && r.dataset.k !== kat) || (!!gen && r.dataset.g !== gen); if (!r.hidden) n++; });
        $('#sb-g').textContent = s.dataset.n;
      });
      $('#sb-n').textContent = n;
      $('#sb-y').textContent = kat ? '「' + kt.filter(function (b) { return b.dataset.k === kat; })[0].textContent + '」の型だけ' : n ? '下に出しています' : 'この学部の一般選抜は、まだありません';
    };
    keys.forEach(function (b) { b.addEventListener('click', function () { cur = b.dataset.s; setHash(cur); draw(); setTimeout(function () { $('#s-' + cur).scrollIntoView({ behavior: still ? 'auto' : 'smooth' }); }, 260); }); });
    gb.forEach(function (b) { b.addEventListener('click', function () { gen = b.dataset.g; draw(); }); });
    kt.forEach(function (b) { b.addEventListener('click', function () { kat = kat === b.dataset.k ? '' : b.dataset.k; draw(); }); });
    addEventListener('hashchange', function () { if (from()) { cur = from(); draw(); } });
    draw(); return;
  }

  // ---- ルーレット
  var ODAI = {}, all = [];
  $$('.sb-d').forEach(function (d) {
    ODAI[d.dataset.s] = $$('ol>li', d).map(function (li) {
      var p = $('q', li), o = { s: d.dataset.s, n: d.dataset.n, k: li.dataset.k, kn: li.dataset.kn, t: $('b', li).textContent, m: +li.dataset.m, z: li.dataset.z, p: p ? p.textContent : '', h: $$('ul li', li).map(function (x) { return x.textContent; }) };
      all.push(o); return o;
    });
  });
  var PAST = JSON.parse($('#sb-past').textContent);
  var v = $('.sb-v', root), go = $('#sb-go'), th = $('#sb-th'), tt = $('#sb-tt'), tc = $('#sb-tc'), cur = from() || ids[0], now, seen = {}, tm = 0, end = 0;
  var esc = function (s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
  var stop = function () { clearInterval(tm); tm = 0; tt.textContent = '時間をはかる'; tt.setAttribute('aria-pressed', false); };
  var hint = function (on) { th.setAttribute('aria-pressed', on); $('#sb-h').hidden = !on; };
  var show = function (o) {
    now = o; stop(); hint(false); $('#sb-c').textContent = '';
    $('.g', v).textContent = o.n + '　' + o.kn; $('.sb-o', v).textContent = o.t; $('.sb-m', v).textContent = o.m + '分 ／ ' + o.z + '字以内がめやす';
    $('#sb-t').hidden = !o.p; $('#sb-t div').textContent = o.p;
    $('#sb-h').innerHTML = o.h.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');
    var ps = PAST[o.s], same = ps.filter(function (p) { return p[0] === o.kn; });
    var ls = same.concat(ps.filter(function (p) { return p[0] !== o.kn; })).slice(0, 3);
    $('#sb-pn').textContent = o.n;
    $('#sb-pl').innerHTML = ls.map(function (p) { return '<div class="sb-r"><p class="u"><b>' + esc(p[1]) + '</b>' + esc(p[2]) + '</p><h3>' + esc(p[3]) + '</h3><p class="m"><b>' + p[0] + '</b>　' + esc(p[4]) + '</p></div>'; }).join('');
    $('#sb-pa').href = '/shoronbun-kakomon#' + o.s;
  };
  var pick = function (s) { // 一巡するまで同じお題を出さない
    var ls = ODAI[s], left = ls.filter(function (o) { return !(seen[s] || {})[o.t]; });
    if (!left.length) { seen[s] = {}; left = ls.filter(function (o) { return o !== now; }); }
    var o = left[Math.floor(Math.random() * left.length)]; (seen[s] = seen[s] || {})[o.t] = 1; return o;
  };
  var spin = function () {
    if (go.disabled) return; var o = pick(cur);
    if (still || !v.animate) { show(o); return; }
    go.disabled = true;
    var ls = ODAI[cur], h = v.offsetHeight, seq = [now]; for (var i = 0; i < 9; i++) seq.push(ls[(i * 5 + 1 + Math.floor(Math.random() * 2)) % ls.length]); seq.push(o);
    var r = document.createElement('div'), s = document.createElement('div'); r.className = 'rl'; r.setAttribute('aria-hidden', 'true');
    s.innerHTML = seq.map(function (x) { return '<p style="height:' + h + 'px">' + esc(x.t) + '</p>'; }).join(''); r.appendChild(s); v.appendChild(r); v.style.height = h + 'px'; v.classList.add('sb-sp');
    var a = s.animate([{ transform: 'none' }, { transform: 'translateY(' + (-h * (seq.length - 1)) + 'px)' }], { duration: 1500, easing: 'cubic-bezier(.12,.72,.14,1)', fill: 'forwards' });
    var done = function () { if (!r.parentNode) return; r.remove(); v.classList.remove('sb-sp'); v.style.height = ''; go.disabled = false; show(o); };
    a.onfinish = done; setTimeout(done, 1900);
  };
  keys.forEach(function (b) { b.addEventListener('click', function () { if (go.disabled) return; cur = b.dataset.s; setKey(cur); setHash(cur); spin(); }); });
  go.addEventListener('click', spin);
  th.addEventListener('click', function () { hint(th.getAttribute('aria-pressed') !== 'true'); });
  tt.addEventListener('click', function () {
    if (tm) { stop(); $('#sb-c').textContent = '時計を止めました。'; return; }
    end = Date.now() + now.m * 6e4; tt.setAttribute('aria-pressed', true); $('#sb-c').textContent = 'はかっています。もう一度押すと止まります。';
    var f = function () { var x = Math.max(0, Math.round((end - Date.now()) / 1000)); tt.textContent = 'のこり ' + Math.floor(x / 60) + ':' + ('0' + x % 60).slice(-2); if (!x) { stop(); $('#sb-c').textContent = '時間です。書けたところまでで一度読み返してみてください。'; } };
    tm = setInterval(f, 500); f();
  });
  tc.addEventListener('click', function () {
    var s = '【小論文の練習お題】' + now.t + (now.p ? '\n\n' + now.p : '') + '\n（' + now.m + '分・' + now.z + '字以内）\nhttps://nennainyushi.com/shoronbun-odai', c = $('#sb-c');
    var ok = function () { c.textContent = 'お題をコピーしました。メモやLINEに貼れます。'; }, ng = function () { c.textContent = 'コピーできませんでした。お題を長押しして選んでください。'; };
    if (navigator.clipboard) navigator.clipboard.writeText(s).then(ok, ng); else ng();
  });
  addEventListener('hashchange', function () { if (from() && from() !== cur) { cur = from(); setKey(cur); show(ODAI[cur][0]); } });
  setKey(cur); (seen[cur] = {})[ODAI[cur][0].t] = 1; show(ODAI[cur][0]);
})();
