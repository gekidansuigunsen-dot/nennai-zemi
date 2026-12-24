/* 大学別ページの出願資格の下に出す「あなたの評定で、出せる？」と難易度ランキングの順位（2026-12-24）。
   評定平均と英検は localStorage の nz_ck（{h:"3.8",e:3}）。評定平均の計算機・出願できる大学チェックと同じもので、どこで選んでもほかに引き継ぐ。
   判定は check.js の NZ_CKJ、条件は ck.js の NZ_CK、順位は nd.js の NZ_ND。重いので、出願資格が近づいてから読み込む。
   読み込む番号は、このタグの data-ck・data-cj・data-nd（.github/scripts/nz_polish.py が入れる）。 */
(function () {
  var me = document.currentScript, el = document.getElementById('elig'), slug = (location.pathname.match(/\/daigaku\/([^/.?#]+)/) || [])[1];
  if (!me || !el || !slug) return;
  var EL = ['なし', '3級', '準2級', '2級', '準1級', '1級'], KEY = 'nz_ck';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function load() { try { var v = JSON.parse(localStorage.getItem(KEY) || 'null'); if (v && typeof v === 'object' && !Array.isArray(v)) return v; } catch (e) {} return {}; }
  function save(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} }
  function get(u) { return new Promise(function (ok, ng) { var s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = ng; document.head.appendChild(s); }); }

  function build() {
    var R = (window.NZ_CK || []).filter(function (d) { return d.s === slug; }), J = window.NZ_CKJ, N = window.NZ_ND, rk = N && N.s[slug];
    if ((!R.length || !J) && !rk) return;
    var h1 = document.querySelector('h1 .u'), un = h1 ? (h1.firstChild.textContent || h1.textContent).trim() : '';
    var css = '.my{margin-top:30px;padding-top:22px;border-top:1px solid var(--ink)}.my h3{font-family:var(--min);font-weight:800;font-size:1.32rem;line-height:1.5}' +
      '.my-q{display:flex;flex-wrap:wrap;gap:12px 18px;margin-top:14px}.my-q label{display:flex;align-items:center;gap:8px;font-size:.86rem;color:var(--sub)}' +
      '.my-q select{-webkit-appearance:none;appearance:none;min-width:6.2em;font:inherit;font-size:16px;font-weight:800;color:var(--ink);padding:9px 32px 9px 16px;border:1.5px solid var(--ink);border-radius:12px;box-shadow:0 3px 0 var(--ink);background:#fff url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'10\' height=\'7\'%3E%3Cpath d=\'M1 1l4 4 4-4\' fill=\'none\' stroke=\'%2314171d\' stroke-width=\'1.6\'/%3E%3C/svg%3E") no-repeat right 12px center}' +
      '.my-l{list-style:none;margin:18px 0 0;padding:0}.my-l li{padding:12px 0;border-bottom:1px solid var(--line)}.my-l small{display:block;font-size:.8rem;line-height:1.6;color:var(--sub)}.my-l b{font-family:var(--min);font-weight:800;font-size:1.12rem;line-height:1.6}.my-l .ok b{background:linear-gradient(var(--mk,#ffe14d),var(--mk,#ffe14d)) 0 92%/100% 38% no-repeat}.my-l .mb b,.my-l .ng b{font-size:1rem}' +
      '.my-g{display:block;margin:20px 0 5px;padding:14px 18px;border-radius:999px;background:var(--ink);color:#fff!important;font-weight:700;font-size:.96rem;line-height:1.5;text-align:center;text-decoration:none!important;box-shadow:0 5px 0 #767b86}.my-g:active{translate:0 5px;box-shadow:none}' +
      '.my-c{margin-top:14px;font-size:.86rem;line-height:1.8}.my-r{margin-top:22px;font-size:.92rem;line-height:1.9}.my-r b{font-family:var(--min);font-weight:800;font-size:1.7rem;margin:0 .1em}.my-f{margin-top:10px;font-size:.76rem;line-height:1.8;color:var(--sub)}';
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var box = document.createElement('div'); box.className = 'my'; box.setAttribute('data-clarity-mask', 'true');
    var o = '<option value="">選ぶ</option>'; for (var t = 50; t >= 25; t--) o += '<option>' + (t / 10).toFixed(1) + '</option>';
    var rank = '';
    if (rk) {
      var a = rk.slice().sort(function (x, y) { return x[1] - y[1]; });
      rank = '<p class="my-r"><a href="/nanido?q=' + encodeURIComponent(un) + '">総合型・推薦の難易度ランキング</a>では、' + esc(a[0][0]) + 'が' + N.n + '入試中<b>' + a[0][1] + '</b>位' + (a.length > 1 ? '。ほかの' + (a.length - 1) + '入試の順位も見られます' : '') + '。</p>';
    }
    box.innerHTML = (R.length && J ? '<h3>あなたの評定で、出せる？</h3><div class="my-q"><label>評定平均<select aria-label="あなたの評定平均">' + o + '</select></label><label>英検<select aria-label="あなたの英検">' + EL.map(function (l, i) { return '<option value="' + i + '">' + l + '</option>'; }).join('') + '</select></label></div><div class="my-o" aria-live="polite"></div>' : '') + rank;
    var ft = el.querySelector('.el-f'); if (ft) el.insertBefore(box, ft.nextSibling); else el.appendChild(box);
    if (!R.length || !J) return;
    var s = box.querySelectorAll('select'), out = box.querySelector('.my-o');
    function draw() {
      var v = load(), h = parseFloat(v.h), e = +v.e || 0;
      if (h) h = Math.max(2.5, Math.min(5, h));
      s[0].value = h ? h.toFixed(1) : ''; s[1].value = EL[e] ? e : 0;
      if (!h) { out.innerHTML = '<p class="my-c">評定平均がまだわからない人は → <a href="/hyotei-keisan">成績を押すだけの計算機</a></p>'; return; }
      out.innerHTML = '<ul class="my-l">' + R.map(function (d) {
        var j = J(d, h, e), w = j.why.map(function (x) { return x[1]; }), free = d.h[0] === 'n' && d.e[0] === 'n';
        var m = j.v === 'ok' ? (free ? '評定と英検の条件はありません' : '評定と英検の条件を満たしています') : j.v === 'mb' ? '学科や方式による（' + w.join('、') + '）' : 'まだ届きません（' + j.why.filter(function (x) { return x[0] === 'ng'; }).map(function (x) { return x[1]; }).join('、') + '）';
        return '<li class="' + j.v + '"><small>' + esc(d.m) + '</small><b>' + esc(m) + '</b></li>';
      }).join('') + '</ul><a class="my-g" href="/erabu#ck">評定' + h.toFixed(1) + 'で出せる大学をぜんぶ見る</a><p class="my-c">計算しなおす → <a href="/hyotei-keisan">評定平均の計算機</a></p>' +
        '<p class="my-f">評定平均と英検だけで見ています。教科ごとの評定・活動実績・卒業年などの条件は、上の出願資格と要項で確かめてください。選んだ成績は、この端末にだけ残ります。</p>';
    }
    function pick() { if (!s[0].value) return; save({ h: s[0].value, e: +s[1].value }); draw(); }
    s[0].addEventListener('change', pick); s[1].addEventListener('change', pick);
    addEventListener('pageshow', function (e) { if (e.persisted) draw(); });
    draw();
  }
  function go() {
    var a = [me.getAttribute('data-ck'), me.getAttribute('data-nd')].filter(Boolean).map(get);
    Promise.all(a).then(function () { return get(me.getAttribute('data-cj')); }).then(build).catch(function () {}); // 読めなければ何も出さない
  }
  if (!window.IntersectionObserver) return go();
  var io = new IntersectionObserver(function (es) { if (es.some(function (x) { return x.isIntersecting; })) { io.disconnect(); go(); } }, { rootMargin: '900px 0px' });
  io.observe(el);
})();
