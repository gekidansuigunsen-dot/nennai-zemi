/* 志望校の登録（RYO 2026-12-12「頼む」）。
   - 大学別ページ（/daigaku/<slug>）：出願資格の下に「志望校に登録」ボタン
   - ホーム（.fav-mount）：登録した大学のタイル。出願のはじまりまでの残り日数（2026年実施の日程から数えた目安）
   保存は localStorage の nz_fav（大学ページの slug の配列）。ほかのキー（nz_seen・nz_back・nz_ck など）とは別。 */
(function () {
  var KEY = 'nz_fav';
  function load() { try { var v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v.filter(function (x) { return typeof x === 'string'; }) : []; } catch (e) { return []; } }
  function save(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} }
  // 一緒に登録された大学の組み合わせを匿名で数える（「大学をさがす」の併願しやすい順に混ぜる）。
  // 大学を足したときに、新しくできた組み合わせ（大学ページの名前の2つ組）だけを送る。端末を見分ける番号は送らない。
  // 同じ組み合わせを二度送らないよう、送った組み合わせはこの端末（nz_fpr）にだけ残す。
  // 「自分の端末を数えない」(nz_notrack) の端末・手元・プレビューでは送らない。
  function share(v, add) {
    try {
      if (!add || localStorage.getItem('nz_notrack') === '1' || /^(localhost|127\.)|\.pages\.dev$/.test(location.hostname)) return;
      var sent = []; try { sent = JSON.parse(localStorage.getItem('nz_fpr') || '[]'); } catch (e) {}
      if (!Array.isArray(sent)) sent = [];
      var pr = v.filter(function (x) { return x !== add; }).map(function (x) { return x < add ? x + '|' + add : add + '|' + x; })
        .filter(function (k) { return sent.indexOf(k) < 0; });
      if (!pr.length) return;
      localStorage.setItem('nz_fpr', JSON.stringify(sent.concat(pr).slice(-200)));
      var body = JSON.stringify({ s: pr.slice(0, 11) }), url = 'https://nennai-zemi.pages.dev/api/heigan';
      if (navigator.sendBeacon) navigator.sendBeacon(url, new Blob([body], { type: 'text/plain' }));
      else fetch(url, { method: 'POST', body: body, keepalive: true, mode: 'cors' });
    } catch (e) {}
  }
  window.NZ_FAV = { load: load, save: save, share: share }; // 出願カレンダー（/nittei）でも同じ登録を使う
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/></svg>';

  /* 1) 大学別ページのボタン */
  var here = (location.pathname.match(/\/daigaku\/([^/.?#]+)/) || [])[1];
  var el = document.getElementById('elig');
  if (here && el) {
    var st = document.createElement('style');
    st.textContent = '.fv-box{margin:16px 0 6px}.fv-b{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin:0;padding:13px 18px;border-radius:999px;border:1.5px solid var(--ink,#14171d);background:#fff;color:var(--ink,#14171d);font:inherit;font-size:.92rem;font-weight:700;letter-spacing:.06em;cursor:pointer}' +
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
      n.innerHTML = on ? '<a href="/#fav">ホーム</a>のいちばん上に、出願までの残り日数と一緒に出ます。2校以上で、出願資格を横に並べて見くらべられます。出願・試験・発表の日は、<a href="/nittei">出願カレンダー</a>に1枚で並びます。' : '登録すると、ホームに出願までの残り日数が出ます（この端末だけに保存）。';
    };
    b.addEventListener('click', function () {
      var v = load(), i = v.indexOf(here);
      if (i >= 0) v.splice(i, 1); else v.unshift(here);
      save(v.slice(0, 12)); if (i < 0) share(v.slice(0, 12), here); draw();
    });
    // 目に入る場所：ページの最初の大きな表紙（section.st）のすぐ下。ない時は出願資格の下
    var hero = document.querySelector('main section.st, body section.st'), box = document.createElement('div');
    box.className = 'fv-box'; box.appendChild(b); box.appendChild(n);
    draw();
    if (hero && hero.parentNode) hero.parentNode.insertBefore(box, hero.nextSibling); else el.appendChild(box);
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
    '.fv-sw{display:flex;justify-content:center;gap:8px;margin:0 0 16px}' +
    '.fv-sw button,.fv-pk button{padding:8px 16px;border-radius:999px;background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.42);font:inherit;font-size:.82rem;font-weight:700;color:#fff;cursor:pointer}' +
    '.fv-sw button[aria-pressed=true],.fv-pk button[aria-pressed=true]{background:#fff;color:var(--b);border-color:#fff}' +
    '.fv-pk{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin:0 0 14px}.fv-pk button{padding:6px 12px;font-size:.76rem;border-style:dashed}.fv-pk button[aria-pressed=true]{border-style:solid}' +
    '.fv-c{display:grid;gap:6px;grid-template-columns:repeat(var(--n),minmax(0,1fr))}' +
    '.fv-ch{padding:10px 8px;border-radius:12px;background:rgba(255,255,255,.18);border:1px solid rgba(255,255,255,.45);text-align:center;min-width:0}' +
    '.fv-ch a{display:block;color:#fff;text-decoration:none;font-family:var(--f-min,serif);font-size:.92rem;font-weight:600;line-height:1.35}' +
    '.fv-ms{position:relative;display:block;margin-top:6px;padding:5px 18px 5px 8px;border-radius:8px;background:rgba(255,255,255,.92);color:var(--b);font-size:.66rem;font-weight:700;line-height:1.4;text-align:left}' +
    '.fv-ms:after{content:"";position:absolute;right:7px;top:50%;width:5px;height:5px;border-right:1.5px solid currentColor;border-bottom:1.5px solid currentColor;transform:translateY(-70%) rotate(45deg)}' +
    '.fv-ms select{position:absolute;inset:0;width:100%;height:100%;opacity:0;font-size:16px;cursor:pointer}' +
    '.fv-ch small{display:block;margin-top:4px;font-size:.66rem;line-height:1.4;color:rgba(255,255,255,.85)}' +
    '.fv-rl{grid-column:1/-1;margin:12px 0 0;font-size:.7rem;font-weight:700;letter-spacing:.14em;text-align:center;color:rgba(255,255,255,.9)}' +
    '.fv-v{padding:9px 6px;border-radius:10px;background:#fff;color:var(--b);font-size:.78rem;font-weight:700;line-height:1.45;text-align:center;min-width:0;overflow-wrap:anywhere}' +
    '.fv-v.no{background:rgba(255,255,255,.14);color:#fff;border:1px solid rgba(255,255,255,.35);font-weight:600}' +
    '.fv-v.ck,.fv-v.mb{background:none;color:#fff;border:1px dashed rgba(255,255,255,.7);font-weight:600}' +
    '.fv-v.ng{background:#14171f;color:#fff}.fv-v.nil{background:none;color:rgba(255,255,255,.55);font-weight:500}' +
    '.fv-add{display:block;width:max-content;margin:16px auto 0;padding:11px 22px;border-radius:999px;background:#fff;color:#14171f;font-size:.86rem;font-weight:700;letter-spacing:.06em;text-decoration:none}' +
    '.fv-add.fv-2{margin-top:10px;background:none;color:#fff;border:1px solid rgba(255,255,255,.7)}';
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
  var mode = 'list', pick = null, meth = {};
  var CK = window.NZ_CK || [], J = window.NZ_CKJ;
  var RL = [['評定', '評定平均'], ['英語', '英語資格'], ['併願', '併願・専願'], ['卒業', '卒業年'], ['推薦', '校長の推薦'], ['共テ', '共通テスト'], ['活動', '活動実績'], ['その他', 'そのほか']];
  function cls(v) { return /^(なし|不要|問わない|制限なし)/.test(v) && !/除く/.test(v) ? 'no' : /^(要項で確認|記載なし)/.test(v) ? 'ck' : ''; }
  function myck() { try { var v = JSON.parse(localStorage.getItem('nz_ck') || 'null'); return v && typeof v === 'object' && !Array.isArray(v) && v.h ? v : null; } catch (e) { return null; } }
  function compare(L) {
    if (!pick) pick = L.slice(0, 3).map(function (d) { return d.s; });
    pick = pick.filter(function (s) { return L.some(function (d) { return d.s === s; }); });
    if (pick.length < 2) pick = L.slice(0, 3).map(function (d) { return d.s; });
    var C = pick.map(function (s) {
      var ms = CK.filter(function (r) { return r.s === s; }), i = Math.min(meth[s] || 0, Math.max(ms.length - 1, 0));
      return { d: BY[s], ms: ms, m: ms[i], i: i };
    });
    var me = myck(), out = '';
    if (L.length > 3) out += '<div class="fv-pk" role="group" aria-label="見くらべる大学（3校まで）">' + L.map(function (d) { return '<button type="button" data-p="' + d.s + '" aria-pressed="' + (pick.indexOf(d.s) >= 0) + '">' + esc(d.u.replace(/（.*?）/, '')) + '</button>'; }).join('') + '</div>';
    out += '<div class="fv-c" style="--n:' + C.length + '">' + C.map(function (c) {
      var sel = c.ms.length > 1 ? '<label class="fv-ms">' + esc(c.m.m) + '<select data-s="' + c.d.s + '" aria-label="' + esc(c.d.u) + 'の入試を選ぶ">' + c.ms.map(function (m, k) { return '<option value="' + k + '"' + (k === c.i ? ' selected' : '') + '>' + esc(m.m) + '</option>'; }).join('') + '</select></label>' : '<small>' + esc(c.m ? c.m.m : c.d.m) + '</small>';
      return '<div class="fv-ch"><a href="/daigaku/' + c.d.s + '">' + esc(c.d.u.replace(/（.*?）/, '')) + '</a>' + sel + '</div>';
    }).join('');
    function row(label, cells) { out += '<p class="fv-rl">' + label + '</p>' + cells.join(''); }
    if (me && J) row('あなたの成績で（評定' + esc(me.h) + '・英検' + (['なし', '3級', '準2級', '2級', '準1級', '1級'][+me.e] || 'なし') + '）', C.map(function (c) {
      if (!c.m) return '<div class="fv-v nil">—</div>';
      var j = J(c.m, parseFloat(me.h), +me.e || 0);
      return j.v === 'ok' ? '<div class="fv-v">満たす</div>' : j.v === 'mb' ? '<div class="fv-v mb">学科・方式による</div>' : '<div class="fv-v ng">' + esc(j.why.filter(function (w) { return w[0] === 'ng'; }).map(function (w) { return w[1]; })[0] || 'あと一歩') + '</div>';
    }));
    RL.forEach(function (r) {
      var vs = C.map(function (c) { var z = c.m && (c.m.z || []).filter(function (x) { return x[0] === r[0]; })[0]; return z ? z[1] : null; });
      if (!vs.some(function (v) { return v; })) return;
      row(r[1], vs.map(function (v) { return v ? '<div class="fv-v ' + cls(v) + '">' + esc(v) + '</div>' : '<div class="fv-v nil">—</div>'; }));
    });
    row('出願のはじまり（今年）', C.map(function (c) { var t = T[c.d.s]; return t ? '<div class="fv-v no">' + t[0] + '月' + t[1] + '日</div>' : '<div class="fv-v nil">大学のページで</div>'; }));
    return out + '</div><p class="fv-ft">「—」は、その入試の出願資格に書かれていない項目です。点線は要項で確かめたいもの。成績の判定は、出願できる大学チェックで選んだ評定と英検で見ています。</p>';
  }
  function draw() {
    var L = load().map(function (s) { return BY[s]; }).filter(Boolean);
    tile.hidden = !L.length; if (!L.length) { tile.innerHTML = ''; return; }
    var R = L.map(function (d) { var t = T[d.s]; return { d: d, t: t, k: t ? days(t) : null }; });
    R.sort(function (a, b) { return (a.k ? a.k[0] : 1e4) - (b.k ? b.k[0] : 1e4); });
    var soon = R.filter(function (r) { return r.k; }).sort(function (a, b) { return a.k[0] - b.k[0]; })[0];
    var h = soon ? '出願まで、<br>あと' + soon.k[0] + '日。' : 'あなたの<br>志望校。';
    var sub = soon ? esc(soon.d.u) + 'の' + esc(soon.t[2]) + 'は、今年は' + soon.t[0] + '月' + soon.t[1] + '日に始まりました。同じ日程なら、あと' + soon.k[0] + '日です。' : '登録した大学の出願資格を、ここにまとめています。';
    var cmp = mode === 'cmp' && L.length > 1;
    tile.innerHTML = '<div class="t-head"><p class="t-k">あなたの志望校</p><h2>' + h + '</h2><p class="t-s">' + sub + '</p></div><div class="t-body"><div class="fv">' +
      (L.length > 1 ? '<div class="fv-sw" role="group" aria-label="表示"><button type="button" data-m="list" aria-pressed="' + !cmp + '">一覧</button><button type="button" data-m="cmp" aria-pressed="' + cmp + '">出願資格を見くらべる</button></div>' : '') +
      (cmp ? compare(L) : R.map(function (r) {
        var d = r.d, tg = '';
        if (d.e && d.e[1]) tg = d.e[1].slice(0, 2).map(function (t) { return '<span class="' + (t[2] === 'on' ? '' : t[2]) + '"><i>' + esc(LB[t[0]] || t[0]) + '</i>' + esc(t[1]) + '</span>'; }).join('');
        var dd = r.k ? '<span class="fv-d">出願まで<em>' + r.k[0] + '</em>日</span><span class="fv-w">' + esc(r.t[2]) + '：今年は' + r.t[0] + '月' + r.t[1] + '日</span>' : '<span class="fv-d"><span>日程は大学のページで</span></span>';
        return '<div style="position:relative"><a class="fv-rw" href="/daigaku/' + d.s + '"><b>' + esc(d.u) + '</b><small>' + esc(d.m) + '</small>' + dd + '<span class="fv-tg">' + tg + '</span></a>' +
          '<button type="button" class="fv-x" data-s="' + d.s + '" aria-label="' + esc(d.u) + 'を志望校から外す">×</button></div>';
      }).join('')) +
      '<a class="fv-add" href="/nittei">出願・試験・発表の日を並べる</a>' +
      '<a class="fv-add fv-2" href="/erabu#dgw">ほかの大学をさがす</a>' +
      '<p class="fv-ft">残り日数は、2026年に行われた入試（2027年度入試）の日程を、来年も同じ月日として数えた目安です。来年の日程は、大学の新しい要項で必ず確かめてください。</p></div></div>';
  }
  tile.addEventListener('change', function (e) { var t = e.target.closest('select[data-s]'); if (t) { meth[t.getAttribute('data-s')] = +t.value; draw(); } });
  tile.addEventListener('click', function (e) {
    var m = e.target.closest('.fv-sw button'); if (m) { mode = m.getAttribute('data-m'); draw(); return; }
    var p = e.target.closest('.fv-pk button');
    if (p) { var s = p.getAttribute('data-p'), i = pick.indexOf(s); if (i >= 0) { if (pick.length > 2) pick.splice(i, 1); } else { pick.push(s); if (pick.length > 3) pick.shift(); } draw(); return; }
    var x = e.target.closest('.fv-x'); if (!x) return;
    var v = load(), i = v.indexOf(x.getAttribute('data-s')); if (i >= 0) { v.splice(i, 1); save(v); draw(); }
  });
  addEventListener('pageshow', draw);
  draw();
  if (location.hash === '#fav' && !tile.hidden) setTimeout(function () { tile.scrollIntoView(); }, 300);
})();
