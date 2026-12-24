/* 出願できる大学チェック（学部選びタブ・.dgc-mount）。データは /daigaku/ck.js（window.NZ_CK、dg_check.py が elig.py から生成）。
   評定平均と英検を選ぶと、各入試の出願資格と照らし合わせて「満たす／学科・方式による／届かない」に分ける。
   学部・地域・併願のしぼり込みは /daigaku/ckf.js（window.NZ_CKF、hub/build-ckf.py が生成）を使う。無ければ、しぼり込みは出ない。
   選んだ値は localStorage の nz_ck に {h:"3.8",e:3,f:"keizai",r:"関東",g:1} で残す（f・r・g はしぼり込み。ほかのキー nz_seen・nz_back などとは別）。 */
(function () {
  var D = window.NZ_CK, mounts = [].slice.call(document.querySelectorAll('.dgc-mount'));
  var EL = ['なし', '3級', '準2級', '2級', '準1級', '1級'];
  window.NZ_CKJ = judge; // 志望校の見くらべ（fav.js）と、評定平均の計算機（keisan.js）でも使う
  if (!D || !mounts.length) return;
  var KEY = 'nz_ck';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function load() { try { var v = JSON.parse(localStorage.getItem(KEY) || 'null'); if (v && typeof v === 'object' && !Array.isArray(v)) return v; } catch (e) {} return null; }
  function save(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} }

  var css = '' +
  '.t-ck::before{inset:-40% -110%}.t-ck .t-body{padding-top:22px}.t-ck h2{font-size:clamp(1.6rem,8.2vw,2.7rem)}.t-ck .t-s{text-wrap:balance}' +
  '.ck-w{max-width:560px;margin:0 auto;text-align:left}' +
  '.ck-q{display:flex;align-items:center;gap:12px;margin:0 0 12px}' +
  '.ck-q>span:first-child{flex:none;width:4.6em;font-size:.74rem;font-weight:700;letter-spacing:.12em;color:rgba(255,255,255,.9)}' +
  '.ck-sel{position:relative;flex:1;min-width:0}' +
  '.ck-sel select{-webkit-appearance:none;appearance:none;width:100%;border:0;border-radius:999px;background:#fff;color:var(--b);font:inherit;font-size:16px;font-weight:700;padding:12px 40px 12px 18px;box-shadow:0 10px 26px -8px rgba(60,10,0,.45)}' +
  '.ck-sel:after{content:"";position:absolute;right:18px;top:50%;width:8px;height:8px;border-right:2px solid var(--b);border-bottom:2px solid var(--b);transform:translateY(-70%) rotate(45deg);pointer-events:none}' +
  '.ck-ev{flex:1;min-width:0;display:flex;flex-wrap:wrap;gap:6px}' +
  '.ck-ev button{flex:none;padding:7px 12px;border-radius:999px;background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.42);font:inherit;font-size:.8rem;font-weight:600;color:#fff;cursor:pointer}' +
  '.ck-ev button[aria-pressed=true]{background:#fff;color:var(--b);border-color:#fff}' +
  '.ck-nt{margin:2px 0 0 calc(4.6em + 12px);font-size:.7rem;line-height:1.6;color:rgba(255,255,255,.75)}' +
  '.ck-ks{margin:-4px 0 12px calc(4.6em + 12px)}.ck-ks a{display:inline-block;color:#fff;font-weight:700;text-underline-offset:3px}' +
  '.ck-fl{margin:22px 0 0;padding:20px 0 0;border-top:1px solid rgba(255,255,255,.35)}' +
  '.ck-now{margin:20px 0 -14px;font-size:.8rem;line-height:1.7;text-align:center;color:#fff}.ck-now button{margin-left:.8em;padding:4px 0;border:0;background:none;font:inherit;font-weight:700;color:#fff;text-decoration:underline;text-underline-offset:3px;cursor:pointer}' +
  '.ck-h{margin:28px 0 10px;font-size:.74rem;font-weight:700;letter-spacing:.12em;color:rgba(255,255,255,.9);text-align:center}' +
  '.ck-h b{font-family:var(--f-min,serif);font-size:1.5rem;font-weight:600;letter-spacing:.02em;margin:0 3px;color:#fff}' +
  '.ck-rw{display:block;margin:0 0 10px;padding:14px 16px;border-radius:14px;background:rgba(255,255,255,.18);border:1px solid rgba(255,255,255,.45);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);color:#fff;text-decoration:none;line-height:1.5}' +
  '.ck-rw:hover,.ck-rw:active{background:rgba(255,255,255,.3)}' +
  '.ck-rw b{display:block;font-family:var(--f-min,serif);font-size:1.08rem;font-weight:600;letter-spacing:.04em}' +
  '.ck-rw small{display:block;font-size:.74rem;color:rgba(255,255,255,.85);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
  '.ck-tg{display:flex;flex-wrap:wrap;justify-content:flex-start;gap:6px;margin-top:9px;text-align:left}' +
  '.ck-tg span{font-size:.74rem;line-height:1.3;padding:5px 10px;border-radius:999px;background:#fff;color:var(--b);font-weight:700}' +
  '.ck-tg span i{font-style:normal;font-weight:500;opacity:.7;margin-right:5px}' +
  '.ck-tg span.no{background:rgba(255,255,255,.16);color:#fff;border:1px solid rgba(255,255,255,.4)}' +
  '.ck-tg span.q{background:none;color:rgba(255,255,255,.9);border:1px dashed rgba(255,255,255,.7)}' +
  '.ck-tg span.ng{background:#14171f;color:#fff}' +
  '.ck-more{display:block;width:100%;margin:4px 0 0;padding:11px;border-radius:999px;border:1px solid rgba(255,255,255,.8);background:none;color:#fff;font:inherit;font-size:.86rem;font-weight:700;cursor:pointer}' +
  '.ck-0{margin:0;padding:16px;border-radius:14px;background:rgba(255,255,255,.94);color:#222;font-size:.88rem;line-height:1.8}' +
  '.ck-ft{margin:22px 0 0;font-size:.72rem;line-height:1.8;color:rgba(255,255,255,.8)}' +
  '.t-ck .pg-ok{animation:ckOk 3.2s ease-in-out infinite;transform-origin:center;transform-box:fill-box}' +
  '.t-ck .pg-ok:nth-of-type(2){animation-delay:.4s}.t-ck .pg-ok:nth-of-type(3){animation-delay:.8s}' +
  '@keyframes ckOk{0%,20%{opacity:0;transform:scale(.4)}35%,85%{opacity:1;transform:scale(1)}100%{opacity:0}}' +
  '@media(prefers-reduced-motion:reduce){.t-ck .pg-ok{animation:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  // 判定：ok=満たす、mb=学科・方式による／要項で確認、ng=届かない（理由つき）
  function judge(d, h, e) {
    var r = { v: 'ok', why: [] };
    function mb(t) { if (r.v === 'ok') r.v = 'mb'; r.why.push(['q', t]); }
    function ng(t) { r.v = 'ng'; r.why.push(['ng', t]); }
    var H = d.h, hv = d.hv ? d.hv[1] : '要項で確認';
    if (H[0] === 'c') mb('評定 ' + hv);
    else if (H[0] === 'm') { if (h < H[1] - 1e-9) { if (H.length > 2 && h >= H[2] - 1e-9) mb('評定 ' + hv); else ng('評定 あと' + (H[1] - h).toFixed(1)); } }
    else if (H[0] === 'r') { if (h < H[1] - 1e-9) ng('評定 あと' + (H[1] - h).toFixed(1) + '〜'); else if (h < H[2] - 1e-9) mb('評定 ' + hv); }
    var E = d.e, ev = d.ev ? d.ev[1] : '';
    if (E[0] === 'c') mb('英語 ' + (ev || '要項で確認'));
    else if (E[0] === 's') { if (e < 1) ng('英語の検定スコアが必要'); }
    else if (E[0] === 'm') { if (e < E[1]) { if (E.length > 2 && e >= E[2]) mb('英語 ' + ev); else ng('英検' + EL[E[1]] + '以上が必要'); } }
    else if (E[0] === 'r') { if (e < E[1]) ng('英検' + EL[E[1]] + '以上が必要'); else if (e < E[2]) mb('英語 ' + ev); }
    // 「または」の条件（例：評定4.3以上なら英検2級、そうでなければ準1級）
    if (r.v !== 'ok' && d.a && h >= d.a[0] - 1e-9 && e >= d.a[1]) r = { v: 'ok', why: [] };
    return r;
  }
  function req(d) { var H = d.h, E = d.e; return (H[0] === 'm' ? H[1] : H[0] === 'r' ? H[2] : 0) * 10 + (E[0] === 'm' ? E[1] : E[0] === 'r' ? E[2] : E[0] === 's' ? 1 : 0); }
  function tag(t, c) { return t ? '<span class="' + c + '"><i>' + esc(t[0] === '評定' ? '評定平均' : t[0] === '英語' ? '英語資格' : t[0]) + '</i>' + esc(t[1]) + '</span>' : ''; }
  function card(d, j) {
    var tg = j.why.map(function (w) { return '<span class="' + w[0] + '">' + esc(w[1]) + '</span>'; }).join('');
    if (j.v === 'ok') tg = tag(d.hv, d.h[0] === 'n' ? 'no' : '') + tag(d.ev, d.e[0] === 'n' ? 'no' : '');
    tg += (d.x || []).slice(0, j.v === 'ok' ? 2 : 1).map(function (t) { return tag(t, 'no'); }).join('');
    return '<a class="ck-rw" href="/daigaku/' + d.s + '"><b>' + esc(d.u) + '</b><small>' + esc(d.m) + '</small><span class="ck-tg">' + tg + '</span></a>';
  }

  var CF = window.NZ_CKF, RG = ['関東', '関西', '中部', 'そのほか'];
  // しぼり込み：選んだ学部・地域でなければ外す。併願は、専願を外し、学科・方式で違うものは「学科・方式による」に回す
  function pick(d, F) {
    var k = d.s + '#' + d.m;
    return (!F.r || d.r === F.r) && (!F.f || (CF.f[k] || '').split(' ').indexOf(F.f) >= 0) && (!F.g || !!CF.h[k]);
  }
  function hei(d, j) {
    if (CF.h[d.s + '#' + d.m] === 'o') return j;
    var t = (d.z || []).filter(function (z) { return z && z[0] === '併願'; })[0];
    return { v: j.v === 'ok' ? 'mb' : j.v, why: j.why.concat([['q', '併願 ' + (t ? t[1] : '要項で確認')]]) };
  }

  mounts.forEach(function (m) {
    var saved = load() || {}, h = parseFloat(saved.h) || 3.5, e = typeof saved.e === 'number' ? saved.e : 0, first = !load();
    var F = { f: CF && CF.n.some(function (z) { return z[0] === saved.f; }) ? saved.f : '', r: CF && RG.indexOf(saved.r) >= 0 ? saved.r : '', g: CF && saved.g ? 1 : 0 };
    var U = {}; D.forEach(function (d) { U[d.u] = 1; });
    var opts = ''; for (var x = 50; x >= 25; x--) opts += '<option value="' + (x / 10).toFixed(1) + '">' + (x === 25 ? '2.5以下' : (x / 10).toFixed(1)) + '</option>';
    var t = document.createElement('section');
    t.className = 'tile c3 t-big t-ck'; t.id = 'ck'; t.setAttribute('aria-label', '出願できる大学チェック');
    t.innerHTML = '<div class="t-head"><svg class="pg" viewBox="0 0 200 160" aria-hidden="true">' +
      '<rect x="40" y="8" width="120" height="146" rx="10" fill="#fff" opacity=".92"/>' +
      '<rect x="56" y="24" width="60" height="9" rx="4.5" fill="var(--b)" opacity=".45"/>' +
      '<g fill="var(--b)" opacity=".2"><rect x="84" y="52" width="60" height="12" rx="6"/><rect x="84" y="88" width="60" height="12" rx="6"/><rect x="84" y="124" width="44" height="12" rx="6"/></g>' +
      '<g fill="none" stroke="var(--b)" stroke-width="3" opacity=".35"><rect x="56" y="46" width="22" height="22" rx="6"/><rect x="56" y="82" width="22" height="22" rx="6"/><rect x="56" y="118" width="22" height="22" rx="6"/></g>' +
      '<g stroke="#fff" stroke-width="0"><g class="pg-ok"><circle cx="67" cy="57" r="13" fill="var(--b)"/><path d="M60 57l5 5 9-10" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></g>' +
      '<g class="pg-ok"><circle cx="67" cy="93" r="13" fill="var(--b)"/><path d="M60 93l5 5 9-10" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></g>' +
      '<g class="pg-ok"><circle cx="67" cy="129" r="13" fill="var(--b)"/><path d="M60 129l5 5 9-10" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></g></g></svg>' +
      '<p class="t-k">出願チェック</p><h2>評定と英検から、<br>出せる大学を探す</h2><p class="t-s">評定平均と英検を選ぶだけ。' + Object.keys(U).length + '大学・' + D.length + 'の入試の出願資格と、照らし合わせます。</p></div>' +
      '<div class="t-body"><div class="ck-w">' +
      '<label class="ck-q"><span>評定平均</span><span class="ck-sel"><select aria-label="評定平均">' + opts + '</select></span></label>' +
      '<p class="ck-nt ck-ks">評定平均がわからない人は → <a href="/hyotei-keisan">評定平均の計算機</a></p>' +
      '<div class="ck-q"><span>英検</span><div class="ck-ev" role="group" aria-label="英検">' + EL.map(function (l, i) { return '<button type="button" data-e="' + i + '">' + l + '</button>'; }).join('') + '</div></div>' +
      '<p class="ck-nt">GTEC・TEAP・IELTS・TOEFLなどのスコアがある人は → <a href="/eigo-shikaku">英語資格の換算と出願チェック</a></p>' +
      (CF ? '<div class="ck-fl"><label class="ck-q"><span>学部</span><span class="ck-sel"><select data-f aria-label="学部でしぼる"><option value="">すべての学部</option>' +
        CF.n.map(function (z) { return '<option value="' + z[0] + '">' + esc(z[1]) + '</option>'; }).join('') + '</select></span></label>' +
        '<div class="ck-q"><span>地域</span><div class="ck-ev ck-rg" role="group" aria-label="地域でしぼる">' + [''].concat(RG).map(function (r) { return '<button type="button" data-r="' + r + '">' + (r || 'すべて') + '</button>'; }).join('') + '</div></div>' +
        '<div class="ck-q"><span>併願</span><div class="ck-ev ck-hg" role="group" aria-label="併願でしぼる"><button type="button" data-g="0">すべて</button><button type="button" data-g="1">併願できる入試だけ</button></div></div></div>' : '') +
      '<div class="ck-r" aria-live="polite"></div>' +
      '<p class="ck-ft">大学の募集要項にある「出願資格」だけを照らし合わせています。評定は全体の評定平均で見ています。科目ごとの評定・活動実績・卒業年などの条件と最新の要項は、各大学のページで確かめてください。</p>' +
      '</div></div>';
    m.replaceWith(t);
    var sel = t.querySelector('select'), evb = [].slice.call(t.querySelectorAll('.ck-ev button[data-e]')), fs = t.querySelector('select[data-f]'), rgb = [].slice.call(t.querySelectorAll('[data-r]')), hgb = [].slice.call(t.querySelectorAll('[data-g]')), out = t.querySelector('.ck-r');
    sel.value = (Math.max(2.5, Math.min(5, h))).toFixed(1);
    if (fs) fs.value = F.f;
    var open = { ok: false, mb: false, ng: false };
    function keep() { first = false; open = { ok: false, mb: false, ng: false }; var v = { h: sel.value, e: e }; ['f', 'r', 'g'].forEach(function (k) { if (F[k]) v[k] = F[k]; }); save(v); draw(); }
    function now() { // いま効いているしぼり込み
      var w = [F.f ? fs.options[fs.selectedIndex].text : '', F.r === 'そのほか' ? '関東・関西・中部のほか' : F.r, F.g ? '併願できる' : ''].filter(Boolean);
      return w.length ? '<p class="ck-now">' + esc(w.join('・')) + ' でしぼり込み中<button type="button" data-clr>すべてに戻す</button></p>' : '';
    }
    function draw() {
      h = parseFloat(sel.value); evb.forEach(function (b) { b.setAttribute('aria-pressed', +b.getAttribute('data-e') === e); });
      rgb.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-r') === F.r); });
      hgb.forEach(function (b) { b.setAttribute('aria-pressed', +b.getAttribute('data-g') === F.g); });
      var G = { ok: [], mb: [], ng: [] };
      D.forEach(function (d) { if (CF && !pick(d, F)) return; var j = judge(d, h, e); if (F.g) j = hei(d, j); G[j.v].push([d, j]); });
      G.ok.sort(function (a, b) { return req(b[0]) - req(a[0]); });
      function nc(d) { return (d.h[0] === 'c') + (d.e[0] === 'c'); }
      G.mb.sort(function (a, b) { return nc(a[0]) - nc(b[0]); });
      function sec(k, title, lim) {
        var L = G[k]; if (!L.length) return '';
        var n = open[k] ? L.length : Math.min(lim, L.length);
        return '<p class="ck-h">' + title + '<b>' + L.length + '</b>件</p>' + L.slice(0, n).map(function (z) { return card(z[0], z[1]); }).join('') +
          (L.length > n ? '<button type="button" class="ck-more" data-k="' + k + '">あと' + (L.length - n) + '件を見る</button>' : '');
      }
      out.innerHTML = now() + (first ? '<p class="ck-h" style="margin-top:22px">たとえば 評定' + sel.value + '・英検' + EL[e] + 'なら</p>' : '') +
        (G.ok.length ? '' : '<p class="ck-h">出願資格を満たす<b>0</b>件</p><p class="ck-0">評定や英検の条件がそろう入試は、まだ見つかりませんでした。' + (G.mb.length ? '「学科・方式によっては出せる」の中にもあります。' : now() ? 'しぼり込みを1つゆるめてみてください。' : '') + '</p>') +
        sec('ok', '出願資格を満たす', 6) + sec('mb', '学科・方式によっては出せる', 3) + sec('ng', 'あと一歩', 3);
    }
    sel.addEventListener('change', function () { keep(); });
    evb.forEach(function (b) { b.addEventListener('click', function () { e = +b.getAttribute('data-e'); keep(); }); });
    if (fs) fs.addEventListener('change', function () { F.f = fs.value; keep(); });
    rgb.forEach(function (b) { b.addEventListener('click', function () { F.r = b.getAttribute('data-r'); keep(); }); });
    hgb.forEach(function (b) { b.addEventListener('click', function () { F.g = +b.getAttribute('data-g'); keep(); }); });
    out.addEventListener('click', function (ev) { if (ev.target.closest('[data-clr]')) { F = { f: '', r: '', g: 0 }; fs.value = ''; keep(); return; } var b = ev.target.closest('.ck-more'); if (b) { open[b.getAttribute('data-k')] = true; draw(); } });
    draw();
    if (location.hash === '#ck') setTimeout(function () { t.scrollIntoView(); }, 300);
  });
})();
