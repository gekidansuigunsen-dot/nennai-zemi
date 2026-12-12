/* 志望校の登録（RYO 2026-12-12「頼む」）。
   - 大学別ページ（/daigaku/<slug>）：出願資格の下に「志望校に登録」ボタン
   - ホーム（.fav-mount）：登録した大学のタイル。出願のはじまりまでの残り日数（2026年実施の日程から数えた目安）
   保存は localStorage の nz_fav（大学ページの slug の配列）。ほかのキー（nz_seen・nz_back・nz_ck など）とは別。 */
(function () {
  var KEY = 'nz_fav';
  function load() { try { var v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v.filter(function (x) { return typeof x === 'string'; }) : []; } catch (e) { return []; } }
  function save(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/></svg>';

  /* 1) 大学別ページのボタン */
  var here = (location.pathname.match(/\/daigaku\/([^/.?#]+)/) || [])[1];
  var el = document.getElementById('elig');
  if (here && el) {
    var st = document.createElement('style');
    st.textContent = '.fv-b{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin:18px 0 0;padding:13px 18px;border-radius:999px;border:1.5px solid var(--ink,#14171d);background:#fff;color:var(--ink,#14171d);font:inherit;font-size:.92rem;font-weight:700;letter-spacing:.06em;cursor:pointer}' +
      '.fv-b svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linejoin:round}' +
      '.fv-b[aria-pressed=true]{background:var(--ink,#14171d);color:#fff}.fv-b[aria-pressed=true] svg{fill:#ffd23f;stroke:#ffd23f}' +
      '.fv-n{margin:8px 0 0;font-size:.76rem;line-height:1.7;color:var(--sub,#5b616b);text-align:center}.fv-n a{color:inherit}';
    document.head.appendChild(st);
    var b = document.createElement('button'); b.type = 'button'; b.className = 'fv-b';
    var n = document.createElement('p'); n.className = 'fv-n';
    var draw = function () {
      var on = load().indexOf(here) >= 0;
      b.setAttribute('aria-pressed', on);
      b.innerHTML = STAR + (on ? '志望校に登録しました' : '志望校に登録する');
      n.innerHTML = on ? '<a href="/#fav">ホーム</a>のいちばん上に、出願までの残り日数と一緒に出ます。' : '登録すると、ホームに出願までの残り日数が出ます（この端末だけに保存）。';
    };
    b.addEventListener('click', function () {
      var v = load(), i = v.indexOf(here);
      if (i >= 0) v.splice(i, 1); else v.unshift(here);
      save(v.slice(0, 12)); draw();
    });
    draw(); el.appendChild(b); el.appendChild(n);
  }

  /* 2) ホームのタイル */
  var mount = document.querySelector('.fav-mount'), D = window.NZ_DG, T = window.NZ_CKD || {};
  if (!mount || !D) return;
  var css = '.t-fav .t-head{padding-bottom:0}.t-fav .t-body{padding-top:20px}' +
    '.fv{max-width:560px;margin:0 auto;text-align:left}' +
    '.fv-rw{position:relative;display:block;margin:0 0 10px;padding:14px 48px 14px 16px;border-radius:14px;background:rgba(255,255,255,.18);border:1px solid rgba(255,255,255,.45);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);color:#fff;text-decoration:none;line-height:1.5}' +
    '.fv-rw:hover,.fv-rw:active{background:rgba(255,255,255,.3)}' +
    '.fv-rw b{display:block;font-family:var(--f-min,serif);font-size:1.08rem;font-weight:600;letter-spacing:.04em}' +
    '.fv-rw small{display:block;font-size:.74rem;color:rgba(255,255,255,.85);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.fv-d{display:flex;align-items:baseline;gap:6px;margin-top:8px;font-size:.78rem;font-weight:700}' +
    '.fv-d em{font-style:normal;font-family:var(--f-min,serif);font-size:1.6rem;font-weight:600;line-height:1}' +
    '.fv-d span{font-weight:500;opacity:.85}.fv-w{display:block;margin-top:4px;font-size:.72rem;color:rgba(255,255,255,.85)}' +
    '.fv-tg{display:flex;flex-wrap:wrap;gap:6px;margin-top:9px}' +
    '.fv-tg span{font-size:.74rem;line-height:1.3;padding:5px 10px;border-radius:999px;background:#fff;color:var(--b);font-weight:700}' +
    '.fv-tg span i{font-style:normal;font-weight:500;opacity:.7;margin-right:5px}' +
    '.fv-tg span.no{background:rgba(255,255,255,.16);color:#fff;border:1px solid rgba(255,255,255,.4)}' +
    '.fv-tg span.ck{background:none;color:rgba(255,255,255,.9);border:1px dashed rgba(255,255,255,.7)}' +
    '.fv-x{position:absolute;right:10px;top:10px;width:30px;height:30px;border-radius:50%;border:0;background:rgba(255,255,255,.2);color:#fff;font-size:15px;line-height:30px;cursor:pointer}' +
    '.fv-ft{margin:16px 0 0;font-size:.72rem;line-height:1.8;color:rgba(255,255,255,.8)}' +
    '.fv-add{display:block;width:max-content;margin:16px auto 0;padding:11px 22px;border-radius:999px;background:#fff;color:#14171f;font-size:.86rem;font-weight:700;letter-spacing:.06em;text-decoration:none}';
  var s2 = document.createElement('style'); s2.textContent = css; document.head.appendChild(s2);
  var LB = { '評定': '評定平均', '英語': '英語資格', '併願': '併願・専願', '推薦': '校長の推薦', '卒業': '卒業年' };
  var BY = {}; D.forEach(function (d) { if (!BY[d.s]) BY[d.s] = d; });
  function days(t) {
    var now = new Date(); now.setHours(0, 0, 0, 0);
    var y = now.getFullYear(), d = new Date(y, t[0] - 1, t[1]);
    if (d < now) d = new Date(y + 1, t[0] - 1, t[1]);
    return [Math.round((d - now) / 864e5), d.getFullYear()];
  }
  var tile = document.createElement('section');
  tile.className = 'tile c5 t-big t-fav'; tile.id = 'fav'; tile.setAttribute('aria-label', 'あなたの志望校');
  mount.replaceWith(tile);
  function draw() {
    var L = load().map(function (s) { return BY[s]; }).filter(Boolean);
    tile.hidden = !L.length; if (!L.length) { tile.innerHTML = ''; return; }
    var R = L.map(function (d) { var t = T[d.s]; return { d: d, t: t, k: t ? days(t) : null }; });
    R.sort(function (a, b) { return (a.k ? a.k[0] : 1e4) - (b.k ? b.k[0] : 1e4); });
    var soon = R.filter(function (r) { return r.k; }).sort(function (a, b) { return a.k[0] - b.k[0]; })[0];
    var h = soon ? '出願まで、<br>あと' + soon.k[0] + '日。' : 'あなたの<br>志望校。';
    var sub = soon ? esc(soon.d.u) + 'の' + esc(soon.t[2]) + 'は、今年は' + soon.t[0] + '月' + soon.t[1] + '日に始まりました。同じ日程なら、あと' + soon.k[0] + '日です。' : '登録した大学の出願資格を、ここにまとめています。';
    tile.innerHTML = '<div class="t-head"><p class="t-k">あなたの志望校</p><h2>' + h + '</h2><p class="t-s">' + sub + '</p></div><div class="t-body"><div class="fv">' +
      R.map(function (r) {
        var d = r.d, tg = '';
        if (d.e && d.e[1]) tg = d.e[1].slice(0, 2).map(function (t) { return '<span class="' + (t[2] === 'on' ? '' : t[2]) + '"><i>' + esc(LB[t[0]] || t[0]) + '</i>' + esc(t[1]) + '</span>'; }).join('');
        var dd = r.k ? '<span class="fv-d">出願まで<em>' + r.k[0] + '</em>日</span><span class="fv-w">' + esc(r.t[2]) + '：今年は' + r.t[0] + '月' + r.t[1] + '日</span>' : '<span class="fv-d"><span>日程は大学のページで</span></span>';
        return '<div style="position:relative"><a class="fv-rw" href="/daigaku/' + d.s + '"><b>' + esc(d.u) + '</b><small>' + esc(d.m) + '</small>' + dd + '<span class="fv-tg">' + tg + '</span></a>' +
          '<button type="button" class="fv-x" data-s="' + d.s + '" aria-label="' + esc(d.u) + 'を志望校から外す">×</button></div>';
      }).join('') +
      '<a class="fv-add" href="/erabu#dgw">ほかの大学をさがす</a>' +
      '<p class="fv-ft">残り日数は、2026年に行われた入試（2027年度入試）の日程を、来年も同じ月日として数えた目安です。来年の日程は、大学の新しい要項で必ず確かめてください。</p></div></div>';
  }
  tile.addEventListener('click', function (e) {
    var x = e.target.closest('.fv-x'); if (!x) return;
    var v = load(), i = v.indexOf(x.getAttribute('data-s')); if (i >= 0) { v.splice(i, 1); save(v); draw(); }
  });
  addEventListener('pageshow', draw);
  draw();
  if (location.hash === '#fav' && !tile.hidden) setTimeout(function () { tile.scrollIntoView(); }, 300);
})();
