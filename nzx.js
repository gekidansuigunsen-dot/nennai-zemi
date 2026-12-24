/* 読む人のための6つの動き（2026-12-16 RYO「全部、採用」。提案ページ「UI/UXを一段上げる6つの案」）
   1 章のしおり：章のある記事で、下のタブのすぐ上に「いまの章」と線が浮く。押すと目次が下からせり上がる
   2 読み終わったら：最後の章を読み終えた瞬間、「次に読むなら」の1本目が表紙つきで下からせり上がる（上へ払うと開く）
   3 要点5枚：記事の頭で「要点を5枚でめくる」。全画面でタップしてめくる（中身は「3分でわかる要点」か、各章の見出しと最初の一文）
   4 まとめてさがす：トップの≡メニューのいちばん上。記事・大学・キーワードマップを打った瞬間に出す（トップだけ）
   5 表紙が広がる：表紙の絵を押すと、その絵が次のページの表紙（nzh.css の view-transition-name: nzcover）へ広がる
   6 タブを指で払う：トップで左右に払うと、となりのタブへ（トップだけ）
   読み込み：記事などは tabbar.js から、トップは index.html から。固定の部品だけを足し、本文の並びは動かさない（CLSを出さない）。
   出だしの動きは opacity:.01 から（cwv.md の決まり）。localStorage は使わない。 */
(function () {
  if (window.__nzx) return; window.__nzx = 1;
  var D = document, W = window;
  var RM = W.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TOP = !!D.querySelector('.pane[data-tab]');
  var MIN = '"Shippori Mincho","Noto Serif JP","Hiragino Mincho ProN",serif';
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function mk(t, c, h) { var e = D.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
  function txt(e) { return (e.textContent || '').replace(/\s+/g, ' ').trim(); }
  function absTop(e) { return e.getBoundingClientRect().top + W.pageYOffset; }

  var st = mk('style');
  st.textContent =
    '.nzx-pill{position:fixed;left:50%;bottom:var(--nzxb,92px);z-index:9990;width:calc(100% - 32px);max-width:420px;box-sizing:border-box;display:flex;align-items:center;gap:12px;padding:11px 16px 14px;border:0;border-radius:18px;background:rgba(255,255,255,.84);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);box-shadow:0 8px 28px rgba(20,23,31,.13);font:inherit;font-family:' + MIN + ';color:#14171f;text-align:left;cursor:pointer;opacity:.01;transform:translate(-50%,14px);pointer-events:none;transition:opacity .25s,transform .3s cubic-bezier(.2,.8,.2,1)}' +
    '.nzx-pill.on{opacity:1;transform:translate(-50%,0);pointer-events:auto}' +
    '.nzx-pill.jn{width:var(--nzxw);max-width:none;padding:9px 18px 11px;border-radius:20px 20px 0 0;background:rgba(255,255,255,.86);border:1px solid rgba(255,255,255,.9);border-bottom:1px solid rgba(20,23,31,.07);box-shadow:0 -8px 22px -14px rgba(20,40,80,.35);transform:translate(-50%,8px)}' +
    '.nzx-pill.jn.on{transform:translate(-50%,0)}.nzx-pill.jn .t{font-size:.86rem}.nzx-pill.jn .bar{bottom:3px}' +
    'body:has(.nzx-pill.jn.on) .nz-tabbar{border-radius:0 0 26px 26px;border-top-color:transparent}' +
    '.nzx-pill .c{flex:none;font-size:.74rem;color:#6b7280;letter-spacing:.04em}' +
    '.nzx-pill .t{flex:1;min-width:0;font-size:.93rem;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.nzx-pill .a{flex:none;font-size:.78rem;color:#4b5160}' +
    '.nzx-pill .bar{position:absolute;left:16px;right:16px;bottom:6px;height:2px;border-radius:2px;background:rgba(20,23,31,.1);overflow:hidden}' +
    '.nzx-pill .bar b{display:block;height:100%;width:0;background:#14171f;transition:width .2s}' +
    '.nzx-pill.sty .t{font-weight:500}.nzx-pill.sty .t em{font-style:normal;background:linear-gradient(transparent 62%,#ffe45c 62%)}' +
    '.nzx-dim{position:fixed;inset:0;z-index:9995;background:rgba(20,23,31,.3);opacity:.01;transition:opacity .25s}' +
    '.nzx-sh{position:fixed;left:0;right:0;bottom:0;z-index:9996;max-height:86vh;overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;box-sizing:border-box;padding:12px 24px calc(28px + env(safe-area-inset-bottom));border-radius:24px 24px 0 0;background:rgba(255,255,255,.95);-webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px);box-shadow:0 -10px 40px rgba(20,23,31,.18);font-family:' + MIN + ';color:#14171f;transform:translateY(100%);transition:transform .36s cubic-bezier(.2,.8,.2,1)}' +
    '.nzx-on .nzx-dim{opacity:1}.nzx-on .nzx-sh{transform:translateY(0)}' +
    '@media(min-width:760px){.nzx-sh{left:50%;right:auto;width:560px;margin-left:-280px}}' +
    '.nzx-sh .gr{width:40px;height:5px;border-radius:3px;background:#d1d5db;margin:0 auto 16px}' +
    '.nzx-sh .sm{font-size:.76rem;color:#6b7280;letter-spacing:.06em}' +
    '.nzx-sh h3{font-size:1.45rem;font-weight:600;line-height:1.5;margin:6px 0 10px;letter-spacing:.03em}' +
    '.nzx-mk{background:linear-gradient(transparent 62%,#ffe45c 62%)}' +
    '.nzx-sh ol{list-style:none;margin:0;padding:0}' +
    '.nzx-sh ol button{display:flex;gap:14px;width:100%;padding:13px 0;border:0;border-bottom:1px solid #ebebef;background:none;font:inherit;font-family:' + MIN + ';font-size:1rem;line-height:1.6;color:#14171f;text-align:left;cursor:pointer}' +
    '.nzx-sh ol button span{flex:none;width:2.4em;padding-top:2px;font-size:.78rem;color:#9ca3af}' +
    '.nzx-sh ol .dn{color:#9ca3af}.nzx-sh ol .now b{font-weight:600;background:linear-gradient(transparent 62%,#ffe45c 62%)}' +
    '.nzx-nx{display:block;color:inherit;text-decoration:none}' +
    '.nzx-nx img{display:block;width:100%;height:auto;aspect-ratio:960/504;object-fit:cover;border-radius:14px;margin:12px 0 14px;background:#eee}' +
    '.nzx-nx p{margin:0 0 12px;font-family:"Noto Sans JP",sans-serif;font-size:.86rem;line-height:1.8;color:#3b3f4a}' +
    '.nzx-pull{display:block;text-align:center;font-size:.9rem;letter-spacing:.06em;margin:6px 0 10px}' +
    '.nzx-row{display:flex;justify-content:space-between;gap:12px;margin-top:6px}' +
    '.nzx-row button{flex:1;padding:12px;border-radius:999px;border:1px solid #d6d6dc;background:#fff;font:inherit;font-family:' + MIN + ';font-size:.88rem;color:#14171f;cursor:pointer}' +
    '.nzx-st{position:fixed;inset:0;z-index:9999;background:#14171f;color:#fff;font-family:' + MIN + ';overflow:hidden;opacity:.01;transition:opacity .25s;touch-action:manipulation;-webkit-user-select:none;user-select:none}' +
    '.nzx-st.on{opacity:1}' +
    '.nzx-st .bg{position:absolute;inset:-20px;background-size:cover;background-position:60% 50%;filter:blur(3px) brightness(.55) saturate(1.15)}' +
    '.nzx-st .bars{position:absolute;top:calc(14px + env(safe-area-inset-top));left:16px;right:16px;display:flex;gap:5px}' +
    '.nzx-st .bars i{flex:1;height:3px;border-radius:2px;background:rgba(255,255,255,.35)}.nzx-st .bars i.f{background:#fff}' +
    '.nzx-st .hd{position:absolute;top:calc(28px + env(safe-area-inset-top));left:16px;right:8px;display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:.82rem}' +
    '.nzx-st .hd span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.nzx-st .x{flex:none;width:44px;height:44px;border:0;background:none;color:#fff;font-size:1.3rem;cursor:pointer}' +
    '.nzx-st .bd{position:absolute;left:28px;right:28px;top:50%;transform:translateY(-55%);max-width:560px}' +
    '@media(min-width:760px){.nzx-st .bd{left:50%;margin-left:-280px}}' +
    '.nzx-st .bd small{font-size:.8rem;letter-spacing:.14em;opacity:.9}' +
    '.nzx-st .bd h4{font-size:1.85rem;line-height:1.5;font-weight:600;margin:14px 0 16px;letter-spacing:.02em}' +
    '.nzx-st .bd h4.lg{font-size:1.35rem;line-height:1.75}' +
    '.nzx-st .bd h4 b,.nzx-st .bd h4 strong{font-weight:600;background:linear-gradient(transparent 70%,rgba(255,228,92,.55) 70%)}' +
    '.nzx-st .bd p{font-family:"Noto Sans JP",sans-serif;font-size:.92rem;line-height:1.95;margin:0;opacity:.95}' +
    '.nzx-st .ft{position:absolute;left:0;right:0;bottom:calc(36px + env(safe-area-inset-bottom));display:flex;flex-direction:column;align-items:center;gap:10px}' +
    '.nzx-st .ft small{font-family:"Noto Sans JP",sans-serif;font-size:.72rem;opacity:.75}' +
    '.nzx-st .ft button{padding:13px 28px;border:0;border-radius:999px;background:rgba(255,255,255,.92);color:#14171f;font:inherit;font-family:' + MIN + ';font-size:.92rem;cursor:pointer}' +
    '.nzx-sr{position:fixed;inset:0;z-index:9999;overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;box-sizing:border-box;padding:calc(16px + env(safe-area-inset-top)) 20px 40px;background:rgba(250,250,252,.9);-webkit-backdrop-filter:blur(22px);backdrop-filter:blur(22px);font-family:' + MIN + ';color:#14171f;opacity:.01;transition:opacity .2s}' +
    '.nzx-sr.on{opacity:1}.nzx-sr .in2{max-width:640px;margin:0 auto}' +
    '.nzx-sr form{display:flex;align-items:center;gap:8px;background:#fff;border-radius:16px;padding:6px 6px 6px 16px;box-shadow:0 4px 18px rgba(20,23,31,.08)}' +
    '.nzx-sr input{flex:1;min-width:0;border:0;outline:0;background:none;padding:10px 0;font:inherit;font-family:' + MIN + ';font-size:16px;color:#14171f;-webkit-appearance:none;appearance:none}' +
    '.nzx-sr form button{flex:none;min-width:44px;height:40px;border:0;background:none;font:inherit;font-family:' + MIN + ';font-size:.82rem;color:#6b7280;cursor:pointer}' +
    '.nzx-sr h5{font-size:.84rem;font-weight:600;margin:24px 0 2px}.nzx-sr h5 small{font-weight:400;color:#9ca3af;margin-left:8px;font-size:.72rem}' +
    '.nzx-sr a.r{display:flex;gap:12px;align-items:center;padding:10px 0;border-top:1px solid #e9e9ee;color:inherit;text-decoration:none}' +
    '.nzx-sr a.r img{flex:none;width:96px;height:50px;object-fit:cover;border-radius:8px;background:#eee}' +
    '.nzx-sr a.r b{display:block;font-size:.95rem;font-weight:600;line-height:1.5}' +
    '.nzx-sr a.r small{display:block;font-family:"Noto Sans JP",sans-serif;font-size:.72rem;color:#6b7280;line-height:1.5;margin-top:2px}' +
    '.nzx-sr .ch{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}' +
    '.nzx-sr .ch a,.nzx-sr .ch button{padding:8px 14px;border-radius:999px;border:1px solid #e3e3e8;background:#fff;font:inherit;font-family:' + MIN + ';font-size:.86rem;color:#14171f;text-decoration:none;cursor:pointer}' +
    '.nzx-sr .ch a small{color:#6b7280;font-size:.72rem;margin-left:6px}' +
    '.nzx-sr .no{font-family:"Noto Sans JP",sans-serif;font-size:.84rem;line-height:1.9;color:#4b5160;margin:22px 0 0}' +
    '.nzx-sr .no a{color:inherit}' +
    '.mnu-sr{display:flex;align-items:center;gap:10px;width:100%;box-sizing:border-box;margin:4px 0 14px;padding:13px 16px;border:1px solid rgba(20,23,31,.12);border-radius:14px;background:rgba(255,255,255,.7);font:inherit;font-family:' + MIN + ';font-size:1rem;color:#14171f;text-align:left;cursor:pointer}' +
    '.mnu-sr svg{flex:none;width:18px;height:18px;fill:none;stroke:#14171f;stroke-width:1.6}' +
    '.mnu-sr small{margin-left:auto;font-size:.72rem;color:#6b7280}' +
    '.nzx-lock{overflow:hidden}' +
    '@media(prefers-reduced-motion:reduce){.nzx-pill,.nzx-dim,.nzx-sh,.nzx-st,.nzx-sr{transition:none}}';
  D.head.appendChild(st);

  // ---------- 共通：下からせり上がる紙 ----------
  var curSheet = null;
  function sheet(html, onOpen) {
    closeSheet(true);
    var w = mk('div', 'nzx-w'), dim = mk('div', 'nzx-dim'), sh = mk('div', 'nzx-sh', '<div class="gr" aria-hidden="true"></div>' + html);
    sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-modal', 'true');
    w.appendChild(dim); w.appendChild(sh); D.body.appendChild(w); curSheet = w;
    dim.addEventListener('click', function () { closeSheet(); });
    // 下へ払うと閉じる
    var y0 = null;
    sh.addEventListener('touchstart', function (e) { y0 = sh.scrollTop <= 0 ? e.touches[0].clientY : null; }, { passive: true });
    sh.addEventListener('touchmove', function (e) { if (y0 == null) return; var dy = e.touches[0].clientY - y0; if (dy > 0) sh.style.transform = 'translateY(' + dy + 'px)'; }, { passive: true });
    sh.addEventListener('touchend', function (e) { if (y0 == null) return; var dy = e.changedTouches[0].clientY - y0; y0 = null; sh.style.transform = ''; if (dy > 70) closeSheet(); });
    W.requestAnimationFrame(function () { W.requestAnimationFrame(function () { w.classList.add('nzx-on'); }); });
    if (onOpen) onOpen(sh);
    pill.classList.remove('on');
    return sh;
  }
  function closeSheet(now) {
    var w = curSheet; if (!w) return; curSheet = null; w.classList.remove('nzx-on');
    if (now || RM) w.remove(); else setTimeout(function () { w.remove(); }, 360);
    setTimeout(onScroll, 380);
  }
  D.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeSheet(); closeStory(); closeSearch(); } });

  // ---------- 章をさがす ----------
  function chapters() {
    var out = [];
    [].forEach.call(D.querySelectorAll('section[id],div[id],article[id],header[id]'), function (s) {
      if (!/^(c|k|ch|s|l|news)\d+$|^(faq|exam)$/.test(s.id)) return;
      if (s.closest('nav,.index,.toc,.lst,.nz-next,.kwc,footer')) return;
      var t = '', mark = false;
      [].some.call(s.querySelectorAll('h2,h3'), function (h) { var x = txt(h); if (x && !/^(目次|もくじ|contents)$/i.test(x)) { t = x; return true; } return false; });
      // 章の扉だけの区切り（考具の一部：目次の今の章に li.on）。中身は次の扉まで続く
      if (!t && s.querySelector('li.on')) { t = txt(s.querySelector('li.on')); mark = true; }
      if (!t || (!mark && s.offsetHeight < 80)) return;
      t = t.replace(/^(第\s*\d+\s*章|chapter\s*\d+|\d{1,2}[\s.、:：])\s*/i, '');
      out.push({ e: s, t: t, m: mark });
    });
    out = out.filter(function (c) { return !out.some(function (o) { return o !== c && o.e.contains(c.e); }); });
    out.sort(function (a, b) { return a.e.compareDocumentPosition(b.e) & 4 ? -1 : 1; });
    return out.length >= 3 ? out : [];
  }

  // ---------- 5 表紙が広がる：遷移元で、押した絵に名前をつける ----------
  var HSEL = '.cover,main.page>section.st,.orb.hero,section.p.hero';
  function hero() {
    var L = D.querySelectorAll(HSEL);
    for (var i = 0; i < L.length; i++) { var e = L[i]; if (e.closest('.nz-next,.nz-mid,.nzp,.kwc,.nzx-sh,.pane')) continue; if (getComputedStyle(e).viewTransitionName === 'nzcover') return e; }
    return null;
  }
  var picked = null;
  D.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]'); if (!a || e.defaultPrevented) return;
    if (a.target === '_blank' || a.hasAttribute('data-tab-link') || a.hasAttribute('data-line')) return;
    var u; try { u = new URL(a.href, location.href); } catch (er) { return; }
    if (u.origin !== location.origin || (u.pathname === location.pathname)) return;
    var img = a.querySelector('img'); if (!img || img.offsetWidth < 60) return;
    if (picked) picked.style.viewTransitionName = '';
    picked = img; img.style.viewTransitionName = 'nzcover';
  }, false);
  W.addEventListener('pageswap', function () {
    var h = hero(); if (!h) return;
    var r = h.getBoundingClientRect();
    if (picked || r.bottom < 0 || r.top > innerHeight) h.style.viewTransitionName = 'none';
  });
  W.addEventListener('pageshow', function (e) {
    if (!e.persisted) return;
    if (picked) { picked.style.viewTransitionName = ''; picked = null; }
    var h = D.querySelector('[style*="view-transition-name"]'); if (h) h.style.viewTransitionName = '';
    closeSheet(true); closeStory(); closeSearch();
  });

  // ---------- 1 章のしおり と 3 要点5枚の入口（同じ場所に浮く） ----------
  var pill = mk('button', 'nzx-pill', '<span class="c"></span><span class="t"></span><span class="a"></span><i class="bar" aria-hidden="true"><b></b></i>');
  pill.type = 'button';
  var CH = TOP ? [] : chapters();
  var STORY = TOP ? null : storyCards();
  var mode = '', curI = -1, seenCh = false, nxDone = false;
  if (CH.length || STORY) {
    D.body.appendChild(pill);
    pill.addEventListener('click', function () { if (mode === 'sty') openStory(0); else if (mode === 'ch') openToc(); });
  }
  // 下タブがあるときは、しおりを下タブの上にくっつけて1枚の板にする（浮く帯を2段にしない。2026-12-17 UI合格の直し）
  function bottomGap() {
    var tb = D.querySelector('.nz-tabbar,.tabbar'), b = 20, j = false;
    if (tb && tb.offsetHeight) {
      var r = tb.getBoundingClientRect();
      // PC幅では下タブが左端の縦メニューになる。画面の中央の下にかぶるときだけ、その上に置く
      if (r.top > innerHeight * 0.5 && r.left < innerWidth / 2 && r.right > innerWidth / 2) {
        b = Math.max(20, innerHeight - r.top + 10);
        if (r.width < innerWidth - 8) { b = innerHeight - r.top - 1; j = true; pill.style.setProperty('--nzxw', r.width + 'px'); }
      }
    }
    pill.classList.toggle('jn', j);
    pill.style.setProperty('--nzxb', b + 'px');
  }
  function chEnd() {
    var last = CH[CH.length - 1], e = absTop(last.e) + last.e.offsetHeight;
    if (last.m) {
      var B = D.querySelectorAll('.nz-next,.sources,.srcs,.kwc,section.cta,footer'), lt = absTop(last.e);
      e = D.documentElement.scrollHeight * 0.9;
      for (var k = 0; k < B.length; k++) { var y = absTop(B[k]); if (y > lt && y < e) e = y; }
    }
    return e;
  }
  function remainMin(i) {
    var s0 = absTop(CH[0].e), end = chEnd(), all = 0;
    if (CH.some(function (c) { return c.m; })) { var r = D.querySelector('main,.page') || D.body; all = (r.textContent || '').length; }
    else CH.forEach(function (c) { all += (c.e.textContent || '').length; });
    var left = (end - absTop(CH[i].e)) / Math.max(1, end - s0);
    return Math.max(1, Math.round(all / 550 * left));
  }
  var raf = 0;
  function onScroll() { if (raf) return; raf = W.requestAnimationFrame(function () { raf = 0; update(); }); }
  function update() {
    if (!pill.parentNode || curSheet || storyOpen) return;
    var y = W.pageYOffset, vh = innerHeight, m = '', i = -1;
    if (CH.length) {
      var s0 = absTop(CH[0].e), end = chEnd();
      var probe = y + vh * 0.35;
      for (var k = 0; k < CH.length; k++) if (absTop(CH[k].e) <= probe) i = k;
      if (i >= 0 && probe < end) { m = 'ch'; seenCh = true; }
      // 2 読み終わったら：最後の章の終わりが画面の下から上へ抜けた瞬間
      if (seenCh && !nxDone && y + vh * 0.92 > end && i === CH.length - 1) { nxDone = true; setTimeout(openNext, 250); }
      if (!m && STORY && y + vh * 0.35 < s0 && y < vh * 2.5) m = 'sty';
      var p = Math.min(1, Math.max(0, (probe - s0) / Math.max(1, end - s0)));
      pill.querySelector('.bar b').style.width = (p * 100).toFixed(1) + '%';
    } else if (STORY && y < vh * 2) m = 'sty';
    if (!W.__nzxReady) m = '';
    if (m !== mode || (m === 'ch' && i !== curI)) {
      mode = m; curI = i;
      pill.classList.toggle('sty', m === 'sty');
      if (m === 'ch') {
        pill.querySelector('.c').textContent = (i + 1) + ' / ' + CH.length;
        pill.querySelector('.t').textContent = CH[i].t;
        pill.querySelector('.a').textContent = '目次 ︿';
        pill.setAttribute('aria-label', '目次をひらく（いまは' + (i + 1) + '章目：' + CH[i].t + '）');
      } else if (m === 'sty') {
        pill.querySelector('.c').textContent = '要点';
        pill.querySelector('.t').innerHTML = '<em>' + STORY.cards.length + '枚でめくる</em>　この記事のポイント';
        pill.querySelector('.a').textContent = '約1分';
        pill.setAttribute('aria-label', 'この記事の要点を' + STORY.cards.length + '枚でめくる');
        pill.querySelector('.bar b').style.width = '0';
      }
    }
    pill.classList.toggle('on', !!m);
  }
  if (pill.parentNode) {
    bottomGap();
    W.addEventListener('scroll', onScroll, { passive: true });
    W.addEventListener('resize', function () { bottomGap(); onScroll(); });
    // ページが落ち着いてから出す（最初の表示の邪魔をしない）
    setTimeout(function () { W.__nzxReady = 1; bottomGap(); update(); }, 1200);
  }

  function openToc() {
    if (!CH.length) return;
    var i = Math.max(0, curI), title = pageTitle();
    var h = '<div class="sm">' + esc(title) + '　・　あと約' + remainMin(i) + '分</div><h3>目次</h3><ol>' +
      CH.map(function (c, k) { return '<li><button type="button" data-k="' + k + '" class="' + (k < i ? 'dn' : k === i ? 'now' : '') + '"><span>' + (k + 1) + '</span><b>' + esc(c.t) + '</b></button></li>'; }).join('') + '</ol>';
    sheet(h, function (sh) {
      sh.addEventListener('click', function (e) {
        var b = e.target.closest('button[data-k]'); if (!b) return;
        var c = CH[+b.getAttribute('data-k')].e; closeSheet(true);
        W.scrollTo({ top: absTop(c) - 16, behavior: RM ? 'auto' : 'smooth' });
      });
      var now = sh.querySelector('.now'); if (now && now.scrollIntoView) setTimeout(function () { now.scrollIntoView({ block: 'center' }); }, 50);
    });
  }

  // ---------- 2 読み終わったら、次の記事がせり上がる ----------
  function openNext() {
    if (curSheet || storyOpen) return;
    var a = D.querySelector('.nz-next a.nz-c[href]'); if (!a) return;
    var href = a.getAttribute('href'), im = a.querySelector('img'), th = im ? im.getAttribute('src') : '';
    var cov = th && th.indexOf('/og/thumb/') === 0 ? th.replace('/og/thumb/', '/og/cover/') : th;
    var t = a.querySelector('b') ? txt(a.querySelector('b')) : txt(a), d = a.querySelector('span') ? txt(a.querySelector('span')) : '', m = a.querySelector('small') ? txt(a.querySelector('small')) : '';
    var h = '<div class="sm">読み終わりました　・　つぎに読むなら</div>' +
      '<a class="nzx-nx" href="' + esc(href) + '">' + (cov ? '<img src="' + esc(cov) + '" alt="" data-th="' + esc(th) + '">' : '') +
      '<h3>' + esc(t) + '</h3>' + (d || m ? '<p>' + esc(d) + (m ? '　' + esc(m) : '') + '</p>' : '') +
      '<span class="nzx-pull">︿　<span class="nzx-mk">指で上へ引くと、そのまま読めます</span></span></a>' +
      '<div class="nzx-row"><button type="button" data-o>ほかの記事も見る</button><button type="button" data-c>閉じる</button></div>';
    sheet(h, function (sh) {
      var img = sh.querySelector('img');
      if (img) img.addEventListener('error', function () { var t2 = img.getAttribute('data-th'); if (t2 && img.getAttribute('src') !== t2) img.src = t2; });
      var go = sh.querySelector('.nzx-nx');
      sh.querySelector('[data-c]').addEventListener('click', function () { closeSheet(); });
      sh.querySelector('[data-o]').addEventListener('click', function () { closeSheet(true); var n = D.querySelector('.nz-next'); if (n) W.scrollTo({ top: absTop(n) - 20, behavior: RM ? 'auto' : 'smooth' }); });
      // 上へ払うと開く（押しても開く）
      var y0 = null;
      sh.addEventListener('touchstart', function (e) { y0 = e.touches[0].clientY; }, { passive: true });
      sh.addEventListener('touchend', function (e) { if (y0 == null) return; var dy = e.changedTouches[0].clientY - y0; y0 = null; if (dy < -50) go.click(); });
    });
  }

  // ---------- 3 要点5枚 ----------
  function pageTitle() {
    var m = D.querySelector('meta[property="og:title"]'), t = m ? m.content.split('｜')[0].trim() : '';
    if (!t) { var h = D.querySelector('h1'); if (h) { h = h.cloneNode(true); [].forEach.call(h.querySelectorAll('small,.t'), function (x) { x.remove(); }); t = txt(h); } }
    return (t || D.title.split('｜')[0]).slice(0, 40);
  }
  function ogImg() {
    var m = D.querySelector('meta[property="og:image"]'); if (!m) return '';
    try { var u = new URL(m.content, location.href); return u.pathname; } catch (e) { return ''; }
  }
  function firstSentence(e) {
    var ps = e.querySelectorAll('p');
    for (var i = 0; i < ps.length; i++) {
      if (ps[i].closest('figure,figcaption,.note,.src,.srcs,.pcap,.photo,.cap,.credit,aside,nav')) continue;
      var t = txt(ps[i]); if (t.length < 20 || /^[（(]|写真|Unsplash|出典/.test(t)) continue;
      var k = t.indexOf('。'); t = k > 0 ? t.slice(0, k + 1) : t;
      return t.length > 90 ? t.slice(0, 88) + '…' : t;
    }
    return '';
  }
  function storyCards() {
    var cards = [], L = D.querySelectorAll('.sum ol>li,.sum ul>li,.nzsum ol>li,.nzsum ul>li');
    if (L.length >= 3) {
      [].slice.call(L, 0, 5).forEach(function (li) {
        var c = li.cloneNode(true); [].forEach.call(c.querySelectorAll('.n,.no,.num,i,svg,img,a'), function (x) { if (!/^(A|B|STRONG)$/.test(x.tagName)) x.remove(); });
        var h = c.innerHTML.replace(/<(?!\/?(b|strong)\b)[^>]+>/gi, '').replace(/^\s*\d{1,2}(?:[.、．]\s*|\s+)/, '').trim();
        if (h) cards.push({ h: h, lg: txt(c).length > 44 });
      });
    } else {
      var ch = chapters(); if (ch.length < 3) return null;
      var pick = ch.length <= 5 ? ch : [0, 1, 2, 3, 4].map(function (k) { return ch[Math.round(k * (ch.length - 1) / 4)]; });
      pick.forEach(function (c) { cards.push({ h: esc(c.t), p: firstSentence(c.e), lg: c.t.length > 22 }); });
    }
    if (cards.length < 3) return null;
    return { cards: cards, title: pageTitle(), bg: ogImg() };
  }
  var storyOpen = null, sIdx = 0;
  function openStory(i) {
    if (!STORY) return;
    var o = mk('div', 'nzx-st'); storyOpen = o; sIdx = i || 0;
    o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'この記事の要点');
    o.innerHTML = '<div class="bg"' + (STORY.bg ? ' style="background-image:url(\'' + esc(STORY.bg) + '\')"' : '') + '></div><div class="bars">' + STORY.cards.map(function () { return '<i></i>'; }).join('') + '</div>' +
      '<div class="hd"><span>' + esc(STORY.title) + '</span><button class="x" type="button" aria-label="閉じる">✕</button></div><div class="bd" aria-live="polite"></div><div class="ft"></div>';
    D.body.appendChild(o); D.documentElement.classList.add('nzx-lock'); pill.classList.remove('on');
    W.requestAnimationFrame(function () { W.requestAnimationFrame(function () { o.classList.add('on'); }); });
    o.querySelector('.x').addEventListener('click', function (e) { e.stopPropagation(); closeStory(); });
    o.addEventListener('click', function (e) {
      if (e.target.closest('.ft button,.x')) return;
      if (e.clientX < innerWidth * 0.32) showCard(sIdx - 1); else showCard(sIdx + 1);
    });
    var x0 = null, y0 = 0;
    o.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    o.addEventListener('touchend', function (e) { if (x0 == null) return; var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null; if (dy > 90 && Math.abs(dx) < 60) closeStory(); });
    showCard(sIdx);
  }
  function showCard(i) {
    var o = storyOpen; if (!o) return; var N = STORY.cards.length;
    if (i < 0) i = 0; if (i >= N) { closeStory(); goBody(); return; }
    sIdx = i; var c = STORY.cards[i];
    [].forEach.call(o.querySelectorAll('.bars i'), function (b, k) { b.classList.toggle('f', k <= i); });
    o.querySelector('.bd').innerHTML = '<small>要点　' + (i + 1) + ' / ' + N + '</small><h4' + (c.lg ? ' class="lg"' : '') + '>' + c.h + '</h4>' + (c.p ? '<p>' + esc(c.p) + '</p>' : '');
    var ft = o.querySelector('.ft');
    ft.innerHTML = i === N - 1 ? '<button type="button" data-b>本文を全部読む</button>' : '<small>右をタップで次へ　・　左で前へ</small>';
    var b = ft.querySelector('[data-b]'); if (b) b.addEventListener('click', function (e) { e.stopPropagation(); closeStory(); goBody(); });
  }
  function goBody() { var c = CH[0] ? CH[0].e : null; if (c) W.scrollTo({ top: absTop(c) - 16, behavior: RM ? 'auto' : 'smooth' }); }
  function closeStory() {
    var o = storyOpen; if (!o) return; storyOpen = null; o.classList.remove('on'); D.documentElement.classList.remove('nzx-lock');
    setTimeout(function () { o.remove(); onScroll(); }, RM ? 0 : 260);
  }

  // ---------- 4 まとめてさがす（トップの≡メニュー） ----------
  var srO = null;
  function norm(s) {
    s = String(s || ''); try { s = s.normalize('NFKC'); } catch (e) { }
    return s.toLowerCase().replace(/[ァ-ヶ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0x60); }).replace(/[\s・･,、。「」『』（）()]/g, '').replace(/[應]/g, '応').replace(/[塾]/g, '塾');
  }
  var IX = null;
  function buildIndex() {
    if (IX) return IX;
    var A = (W.NZ || []).map(function (x) { return { n: norm(x.t), h: norm([x.h, x.q, x.tg].join(' ')), x: x }; });
    var G = (W.NZ_DG || []).map(function (x) { return { n: norm(x.u + x.m), y: norm(x.y), h: norm([x.k, x.s].join(' ')), x: x }; });
    IX = { A: A, G: G };
    return IX;
  }
  function kwIndex() {
    if (IX && IX.K) return IX.K;
    if (!W.KW) return null;
    IX.K = W.KW.map(function (w, i) { return { n: norm(w[0]), h: norm(w[5] || ''), i: i }; });
    return IX.K;
  }
  function loadKw(cb) {
    if (W.KW) return cb();
    var s = D.querySelector('script[src^="/kw/data.js"]');
    if (!s) { s = mk('script'); s.src = '/kw/data.js?v=4'; D.body.appendChild(s); }
    s.addEventListener('load', cb);
    var n = 0; (function f() { if (W.KW) return cb(); if (++n < 50) setTimeout(f, 200); })();
  }
  function score(e, q) {
    if (e.n.indexOf(q) === 0) return 3;
    if (e.n.indexOf(q) >= 0) return 2.5;
    if (e.y && e.y.indexOf(q) >= 0) return 2.2;
    if (e.h && e.h.indexOf(q) >= 0) return 1;
    return 0;
  }
  function find(list, q, max) {
    var r = [];
    list.forEach(function (e) { var s = score(e, q); if (s) r.push([s, e]); });
    r.sort(function (a, b) { return b[0] - a[0]; });
    return { n: r.length, L: r.slice(0, max).map(function (z) { return z[1]; }) };
  }
  var logged = {}, lt = 0;
  function logQ(q, n) {
    clearTimeout(lt); lt = setTimeout(function () {
      if (logged[q] || q.length < 1 || location.hostname.indexOf('.pages.dev') > 0) return; logged[q] = 1;
      try { fetch('/api/hit', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ t: 'q', id: Math.random().toString(36).slice(2, 12) + Date.now().toString(36), q: ('[さがす] ' + q).slice(0, 40), n: n }) }).catch(function () { }); } catch (e) { }
    }, 1500);
  }
  function row(href, img, t, sm, fb) {
    return '<a class="r" href="' + esc(href) + '">' + (img ? '<img src="' + esc(img) + '" alt="" loading="lazy" width="96" height="50"' + (fb ? ' onerror="this.onerror=null;this.src=\'' + esc(fb) + '\'"' : '') + '>' : '') + '<div><b>' + esc(t) + '</b>' + (sm ? '<small>' + esc(sm) + '</small>' : '') + '</div></a>';
  }
  var CAT = { column: '教養の扉', gakubu: '学部選び', jiji: '時事', gokui: '極意', giho: '考具', daigaku: '大学別' };
  function artRow(x) { return row(x.p, x.th ? '/og/thumb/' + x.th + '.jpg' : '', x.t, (CAT[x.c] ? CAT[x.c] + '・' : '') + (x.m || '')); }
  function dgRow(x) { return row('/daigaku/' + x.s, '/og/thumb/daigaku-' + x.s + '.jpg', x.u, x.m, '/og/thumb/daigaku.jpg'); }
  var SUG = ['慶應', '早稲田', '評定', '英検', '志望理由書', '面接', '心理学部', '小論文'];
  function render(qRaw) {
    var box = srO.querySelector('.rs'), q = norm(qRaw);
    if (!q) {
      var A = (W.NZ || []).slice(0, 4);
      box.innerHTML = '<h5>よく探されている言葉</h5><div class="ch">' + SUG.map(function (s) { return '<button type="button" data-q="' + esc(s) + '">' + esc(s) + '</button>'; }).join('') + '</div>' +
        (A.length ? '<h5>まず読まれている記事</h5>' + A.map(artRow).join('') : '');
      return;
    }
    var I = buildIndex(), g = find(I.G, q, 6), a = find(I.A, q, 6), K = kwIndex(), k = K ? find(K, q, 10) : { n: 0, L: [] };
    var h = '';
    if (g.n) h += '<h5>大学<small>' + g.n + '件</small></h5>' + g.L.map(function (e) { return dgRow(e.x); }).join('');
    if (a.n) h += '<h5>記事<small>' + a.n + '件</small></h5>' + a.L.map(function (e) { return artRow(e.x); }).join('');
    if (k.n) h += '<h5>キーワードマップ<small>' + k.n + '語</small></h5><div class="ch">' + k.L.map(function (e) { var w = W.KW[e.i]; return '<a href="/fukameru?kw=' + encodeURIComponent(w[0]) + '">' + esc(w[0]) + '</a>'; }).join('') + '</div>';
    if (!K) h += '<p class="no">キーワードマップの言葉を読み込んでいます…</p>';
    if (!g.n && !a.n && !k.n && K) h = '<p class="no">「' + esc(qRaw) + '」に合うものは、まだありません。ひらがなや別の言い方でも試してみてください。ここで見つからなかった言葉は、次の記事づくりの参考にします。<br><br>志望校が決まっているなら、<a href="https://lin.ee/QtevyPN" target="_blank" rel="noopener">LINEで「攻略の手引き」</a>を受け取れます。</p>';
    box.innerHTML = h;
    if (K) logQ(String(qRaw).trim(), g.n + a.n + k.n);
  }
  function openSearch() {
    if (srO) return;
    srO = mk('div', 'nzx-sr', '<div class="in2"><form role="search"><input type="search" enterkeyhint="search" autocomplete="off" placeholder="大学名・学部・言葉でさがす" aria-label="記事・大学・キーワードをさがす"><button type="button" data-x>とじる</button></form><div class="rs"></div></div>');
    srO.setAttribute('role', 'dialog'); srO.setAttribute('aria-modal', 'true');
    D.body.appendChild(srO); D.documentElement.classList.add('nzx-lock');
    var inp = srO.querySelector('input'); inp.focus();
    W.requestAnimationFrame(function () { W.requestAnimationFrame(function () { if (srO) srO.classList.add('on'); }); });
    render('');
    inp.addEventListener('input', function () { render(inp.value); });
    srO.querySelector('form').addEventListener('submit', function (e) { e.preventDefault(); inp.blur(); });
    srO.querySelector('[data-x]').addEventListener('click', closeSearch);
    srO.addEventListener('click', function (e) {
      var b = e.target.closest('[data-q]'); if (b) { inp.value = b.getAttribute('data-q'); render(inp.value); return; }
      var a = e.target.closest('a[href]'); if (a && a.getAttribute('href').charAt(0) === '/' && a.getAttribute('target') !== '_blank') setTimeout(closeSearch, 400);
    });
    loadKw(function () { if (srO) render(inp.value); });
  }
  function closeSearch() {
    var o = srO; if (!o) return; srO = null; o.classList.remove('on'); D.documentElement.classList.remove('nzx-lock');
    setTimeout(function () { o.remove(); }, RM ? 0 : 200);
  }
  if (TOP) {
    var mp = D.querySelector('#mnu .mnu-p'), mh = mp && mp.querySelector('.mnu-h');
    if (mh) {
      var sb = mk('button', 'mnu-sr', '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg>さがす<small>記事・大学・キーワード</small>');
      sb.type = 'button';
      mh.parentNode.insertBefore(sb, mh.nextSibling);
      sb.addEventListener('click', function (e) {
        e.stopPropagation(); openSearch();
        var bg = D.querySelector('#mnu .mnu-bg'); if (bg) bg.click();
      });
    }
  }

  // ---------- 6 トップで左右に払って、となりのタブへ ----------
  if (TOP) {
    var ORD = ['home', 'shiru', 'gakubu', 'kaku', 'fukameru', 'tokuten'];
    var sx = null, sy = 0, st0 = 0, lockX = false, pane = null;
    function scrollerX(el) {
      for (var e = el; e && e !== D.body; e = e.parentElement) {
        if (e.scrollWidth > e.clientWidth + 4) { var ox = getComputedStyle(e).overflowX; if (ox === 'auto' || ox === 'scroll') return true; }
        if (e.matches && e.matches('input,textarea,select,canvas,.nzx-sr,.nzx-st,.nzx-sh,#mnu,.tabbar,[data-noswipe]')) return true;
      }
      return false;
    }
    D.addEventListener('touchstart', function (e) {
      sx = null; if (e.touches.length !== 1 || curSheet || storyOpen || srO || innerWidth >= 1024) return;
      var t = e.touches[0]; if (t.clientX < 24 || t.clientX > innerWidth - 24) return;
      if (scrollerX(e.target)) return;
      pane = D.querySelector('.pane.on[data-tab]'); if (!pane || ORD.indexOf(pane.getAttribute('data-tab')) < 0) return;
      sx = t.clientX; sy = t.clientY; st0 = Date.now(); lockX = false;
    }, { passive: true });
    D.addEventListener('touchmove', function (e) {
      if (sx == null) return; var t = e.touches[0], dx = t.clientX - sx, dy = t.clientY - sy;
      if (!lockX) { if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { sx = null; return; } if (Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(dy) * 1.4) lockX = true; }
      if (lockX && !RM) { pane.style.transition = 'none'; pane.style.transform = 'translateX(' + (dx * 0.35) + 'px)'; pane.style.opacity = String(1 - Math.min(0.4, Math.abs(dx) / 900)); }
    }, { passive: true });
    D.addEventListener('touchend', function (e) {
      if (sx == null) return; var dx = e.changedTouches[0].clientX - sx, fast = Date.now() - st0 < 450, p = pane; sx = null;
      var cur = p.getAttribute('data-tab'), k = ORD.indexOf(cur), go = lockX && (Math.abs(dx) > innerWidth * 0.28 || (fast && Math.abs(dx) > 60));
      var nk = go ? k + (dx < 0 ? 1 : -1) : -1;
      p.style.transition = 'transform .2s,opacity .2s'; p.style.transform = ''; p.style.opacity = '';
      setTimeout(function () { p.style.transition = ''; }, 220);
      if (!go || nk < 0 || nk >= ORD.length) return;
      var to = ORD[nk], btn = to === 'home' ? D.querySelector('[data-tab-link="home"]') : D.querySelector('.tabbar button[data-tab="' + to + '"]');
      if (!btn) return;
      p.style.transition = ''; p.style.transform = ''; p.style.opacity = '';
      btn.click();
      var np = D.querySelector('.pane.on[data-tab]');
      if (np && !RM && np.animate) np.animate([{ transform: 'translateX(' + (dx < 0 ? 36 : -36) + 'px)', opacity: .01 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' });
    }, { passive: true });
  }
})();
