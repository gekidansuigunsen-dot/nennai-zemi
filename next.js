/* 記事の途中に「あわせて読む」を置く。
   中身は記事の最後の「次に読むなら」（.nz-next）の3本を使い、
   ページの上のほう（約12%）、まんなか（約40%）、後半（約70%）の章の区切りに1本ずつ差し込む。 */
(function () {
  function run() {
    var end = document.querySelector('.nz-next');
    if (!end) return;
    var items = [].slice.call(end.querySelectorAll('a.nz-c'));
    if (!items.length) return;
    // サムネイル（各ページのOGP画像を小さくしたもの）
    var TH = { '/eigo-shikaku': 'eigo-shikaku', '/jisseki-sheet': 'jisseki-sheet', '/shoronbun': 'shoronbun', '/shoronbun-genkou': 'shoronbun-genkou', '/shoronbun-kango': 'shoronbun-kango', '/keio-shoronbun': 'keio-shoronbun', '/shoronbun-kakomon': 'shoronbun-kakomon-2', '/shoronbun-odai': 'shoronbun-odai', '/gokui/shibou': 'gokui-shibou', '/gokui/presentation': 'gokui-presentation', '/giho/kincho': 'giho-kincho', '/giho/dokusho': 'giho-dokusho',
      '/giho/interview': 'giho-interview', '/giho/presentation': 'giho-presentation', '/hondana/': 'hondana',
      '/shindan': 'shindan', '/gakubu/hou': 'hou', '/gakubu/hayari': 'hayari', '/jiji/ai': 'jiji-ai', '/jiji/': 'jiji-hub', '/gakubu/kokusai': 'kokusai', '/asobu': 'gakubu',
      '/calendar': 'calendar4', '/giho/fukugan': 'giho-fukugan', '/giho/hyotei': 'giho-hyotei', '/giho/logic': 'giho-logic', '/jiji/sensou': 'jiji-sensou', '/jiji/kiko': 'jiji-kiko', '/jiji/gender': 'jiji-gender', '/jiji/jinko': 'jiji-jinko2', '/jiji/kodomo': 'jiji-kodomo3', '/column/handotai': 'column-handotai', '/column/singularity': 'column-singularity2', '/jiji/senkyo': 'column-senkyo', '/column/doubutsu': 'column-doubutsu', '/column/kpop': 'column-kpop', '/column/kenchikuka': 'column-kenchikuka2', '/column/hiphop': 'column-hiphop', '/column/miwake': 'column-miwake', '/column/shisei': 'column-shisei', '/column/toi': 'column-toi', '/column/sabetsu': 'column-sabetsu', '/column/fashion': 'column-fashion', '/column/kodo': 'column-kodo3', '/column/atarashii': 'column-atarashii', '/gakubu/kenchiku': 'kenchiku', '/gakubu/kango': 'kango', '/gakubu/yakugaku': 'yakugaku', '/gakubu/hoiku': 'hoiku', '/gakubu/design': 'design', '/gakubu/shingaku': 'shingaku', '/gakubu/bun': 'bun', '/gakubu/kanko': 'kanko', '/gakubu/gaikokugo': 'gaikokugo', '/gakubu/seiji': 'seiji', '/gakubu/seisaku': 'seisaku', '/gakubu/media': 'media', '/gakubu/kankyo': 'kankyo', '/gakubu/eiyo': 'eiyo', '/gakubu/sports': 'sports', '/gakubu/riko': 'riko', '/gakubu/nogaku': 'nogaku', '/gakubu/keizai': 'keizai', '/column/beikoku-ao': 'column-beikoku-ao', '/column/gutai-chusho': 'column-gutai-chusho', '/column/oya': 'column-oya', '/column/juku': 'column-juku', '/column/kaibou': 'column-kaibou', '/column/ai': 'column-ai', '/column/hattatsu': 'column-hattatsu2', '/column/art': 'column-art', '/column/shigoto': 'column-shigoto', '/column/sf': 'column-sf', '/column/sumaho': 'column-sumaho3', '/column/libertarian': 'column-libertarian3', '/gakubu/shakai': 'shakai', '/gakubu/kyoiku': 'kyoiku', '/gakubu/fukushi': 'fukushi', '/gakubu/shinri': 'shinri', '/gakubu/keiei': 'keiei', '/gakubu/shingaku': 'shingaku', '/suisen': 'suisen', '/sogo': 'sogo', '/sfc': 'sfc', '/shiteiko': 'shiteiko', '/about': 'about' };
    // 表にないページは URL から名前を決める（/column/x → column-x、/gakubu/x → x など）。新しい記事のサムネ抜けを防ぐ
    function thumb(href) {
      href = (href || '').split(/[?#]/)[0].replace(/\.html$/, '');
      var k = TH[href], m;
      if (!k && (m = href.match(/^\/(column|daigaku|jiji|giho|joken)\/([a-z0-9-]+)$/))) k = m[1] + '-' + m[2];
      else if (!k && (m = href.match(/^\/gakubu\/([a-z0-9-]+)$/))) k = m[1];
      return k ? '/og/thumb/' + k + '.jpg' : '';
    }
    // 画像が見つからないときは、空の枠を残さず文字だけのカードに戻す
    function drop(im) { im.addEventListener('error', function () { var a = im.closest('a'); im.remove(); if (a) a.classList.remove('has-th'); }); }
    items.forEach(function (a) {
      var src = thumb(a.getAttribute('href'));
      if (!src || a.querySelector('img')) return;
      var im = document.createElement('img');
      drop(im); im.src = src; im.alt = ''; im.loading = 'lazy'; im.width = 480; im.height = 252;
      a.insertBefore(im, a.firstChild);
      a.classList.add('has-th');
    });

    // 章の終わりのカード（.nzw）でもう出ている記事は、途中の「あわせて読む」に重ねない（2026-12-24）
    items = items.filter(function (a) { return !document.querySelector('.nzw a[href="' + a.getAttribute('href') + '"]'); });
    if (!items.length) return;

    var H = document.documentElement.scrollHeight;
    if (H < innerHeight * 6) return; // 短いページには入れない

    // 章の区切り＝見出し(h2)を含む「段落のかたまり」の手前
    var seen = [], cands = [];
    // 本文（最初の章）より前には入れない：大学別などで本文が遠くなるため（2026-12-17 UI合格の直し）
    var ch1 = document.querySelector('.page > .ch'), minY = ch1 ? ch1.getBoundingClientRect().top + scrollY - 1 : 0;
    [].slice.call(document.querySelectorAll('h2')).forEach(function (h) {
      if (h.closest('.nz-next,nav,footer,header,.index,.hub')) return;
      var b = h.closest('section');
      if (!b || b.getBoundingClientRect().height > H * 0.5) {
        b = h;
        while (b.parentElement && b.parentElement !== document.body && b.parentElement.children.length < 5) b = b.parentElement;
      }
      if (!b.parentElement || seen.indexOf(b) >= 0) return;
      seen.push(b);
      var pv = b.previousElementSibling, w = pv && [].slice.call(pv.querySelectorAll('.nzw')).pop();
      if (pv && (pv.classList.contains('nzw') || (w && pv.getBoundingClientRect().bottom - w.getBoundingClientRect().bottom < 160))) return; // すぐ上にカードがある
      var y = b.getBoundingClientRect().top + scrollY;
      if (y > H * 0.05 && y > minY + 10 && y < end.getBoundingClientRect().top + scrollY - innerHeight) cands.push({ el: b, f: y / H });
    });
    if (!cands.length) return;

    var targets = [0.12, 0.4, 0.7], used = [], k = 0;
    // Threadsから直接来る記事は、1枚目を目次のすぐ上（2〜3画面目）へ。多くの人が4画面目より前で帰るため（2026-12-11 RYO「全部やって」）
    var EARLY = ['/column/hattatsu', '/column/kaibou', '/column/oya', '/gokui/shibou'];
    var idx = document.querySelector('.page .index');
    if (EARLY.indexOf(location.pathname.replace(/\.html$/, '')) >= 0 && idx && items.length) {
      var iy = (idx.getBoundingClientRect().top + scrollY) / H;
      var ib = { el: idx, f: iy };
      cands.forEach(function (c) { if (Math.abs(c.f - iy) < 0.08) used.push(c); });
      used.push(ib); targets = [0.4, 0.7]; idx.parentElement.insertBefore(midBox(items[k++], 0.1), idx);
    }
    targets.forEach(function (t) {
      if (k >= items.length) return;
      var best = null;
      cands.forEach(function (c) {
        if (used.indexOf(c) >= 0) return;
        if (used.some(function (u) { return Math.abs(u.f - c.f) < 0.12; })) return;
        if (Math.abs(c.f - t) > 0.15) return;
        if (!best || Math.abs(c.f - t) < Math.abs(best.f - t)) best = c;
      });
      if (!best) return;
      used.push(best);
      best.el.parentElement.insertBefore(midBox(items[k++], t), best.el);
    });
    function midBox(a, t) {
        var box = document.createElement('aside');
        box.className = 'nz-mid';
        box.setAttribute('aria-label', 'あわせて読む');
        var src = thumb(a.getAttribute('href'));
        box.innerHTML = '<a href="' + a.getAttribute('href') + '">' + (src ? '<img src="' + src + '" alt="" loading="lazy" width="480" height="252">' : '') + '<small>' + (t < 0.2 ? 'この記事とセットで読む' : 'あわせて読む') + '</small><b></b><span></span><i aria-hidden="true">→</i></a>';
        var mi = box.querySelector('img'); if (mi) drop(mi);
        box.querySelector('b').textContent = (a.querySelector('b') || a).textContent;
        var s = a.querySelector('span');
        if (s) box.querySelector('span').textContent = s.textContent;
        return box;
      }
  }
  // 記事の終わりの「テーマでつながる」。catalog.js の tg（テーマ）で、棚をまたいで同じテーマの記事をすすめる
  function themes(cur) {
    var end = document.querySelector('.nz-next');
    if (!end || !window.NZ || !window.NZ_TG || document.querySelector('.nz-theme')) return;
    var me = null;
    NZ.forEach(function (x) { if (x.p.replace(/\/$/, '') === cur.replace(/\/$/, '')) me = x; });
    if (!me || !me.tg) return;
    var tg = function (x) { return (x.tg || '').split(',').filter(Boolean); };
    var mine = tg(me);
    // 「次に読むなら」にもう出ている記事は、なるべく重ねない
    var shown = [].slice.call(end.querySelectorAll('a.nz-c')).map(function (a) { return a.getAttribute('href'); });
    var used = [me.p];
    function pick(key, n) {
      var c = NZ.filter(function (x) { return used.indexOf(x.p) < 0 && tg(x).indexOf(key) >= 0; });
      c.sort(function (a, b) {
        function sc(x) { return (shown.indexOf(x.p) >= 0 ? 4 : 0) + (x.c === me.c ? 2 : 0) + (tg(x).indexOf(key) > 0 ? 1 : 0); }
        return sc(a) - sc(b);
      });
      var out = [], cats = [];
      c.forEach(function (x) { if (out.length < n && cats.indexOf(x.c) < 0) { out.push(x); cats.push(x.c); } });
      c.forEach(function (x) { if (out.length < n && out.indexOf(x) < 0) out.push(x); });
      out.forEach(function (x) { used.push(x.p); });
      return out;
    }
    var CAT = window.NZ_CAT || {};
    function item(x) {
      var a = document.createElement('a');
      a.className = 'nz-t-a'; a.href = x.p;
      a.innerHTML = (x.th ? '<img src="/og/thumb/' + x.th + '.jpg" alt="" loading="lazy" width="480" height="252">' : '') + '<small></small><b></b><span></span>';
      a.querySelector('small').textContent = (CAT[x.c] || '') + (x.m ? '・' + x.m : '');
      a.querySelector('b').textContent = x.t;
      a.querySelector('span').textContent = x.h;
      return a;
    }
    function group(key, n) {
      var list = pick(key, n);
      if (!list.length) return null;
      var g = document.createElement('div');
      g.className = 'nz-t-g';
      var h = document.createElement('p');
      h.className = 'nz-t-h';
      h.innerHTML = '<b></b>に関心がある人へ';
      h.querySelector('b').textContent = '「' + NZ_TG[key] + '」';
      g.appendChild(h);
      list.forEach(function (x) { g.appendChild(item(x)); });
      return g;
    }
    var box = document.createElement('section');
    box.className = 'nz-theme';
    box.setAttribute('aria-label', 'テーマでつながる記事');
    box.innerHTML = '<p class="nz-t-k"></p><p class="nz-t-hh">気になったテーマで、もう1本。</p>';
    mine.slice(0, 2).forEach(function (k, i) { var g = group(k, i ? 2 : 3); if (g) box.appendChild(g); });
    if (box.children.length < 3) return;
    // ほかのテーマ：押すと、そのテーマの記事に入れ替わる
    var others = Object.keys(NZ_TG).filter(function (k) { return mine.slice(0, 2).indexOf(k) < 0; });
    var more = document.createElement('p');
    more.className = 'nz-t-more';
    more.innerHTML = '<small>ほかのテーマから探す</small>';
    var slot = document.createElement('div');
    others.forEach(function (k) {
      var b = document.createElement('button');
      b.type = 'button'; b.textContent = NZ_TG[k];
      b.addEventListener('click', function () {
        [].forEach.call(more.querySelectorAll('button'), function (o) { o.removeAttribute('aria-pressed'); });
        b.setAttribute('aria-pressed', 'true');
        used = [me.p];
        var g = group(k, 3);
        slot.innerHTML = '';
        if (g) slot.appendChild(g);
      });
      more.appendChild(b);
    });
    box.appendChild(more);
    box.appendChild(slot);
    end.parentElement.insertBefore(box, end);
  }
  function start() {
    var cur = location.pathname.replace(/\/index(\.html)?$/, '/').replace(/\.html$/, '');
    if (window.NZ) themes(cur);
    else {
      var sc = document.createElement('script');
      sc.src = '/catalog.js?v=c107mw';
      sc.onload = function () { themes(cur); };
      document.head.appendChild(sc);
    }
    run();
  }
  if (document.readyState === 'complete') start(); else addEventListener('load', start);

  // トップの「前回の続きから読む」用に、最後に読んでいた記事とどこまで読んだかをこの端末だけに覚える
  var path = location.pathname.replace(/\/index(\.html)?$/, '/').replace(/\.html$/, '');
  var depth = 0;
  function save() {
    try {
      localStorage.setItem('nz_last', JSON.stringify({ p: path, d: depth, ts: Date.now() }));
      var seen = JSON.parse(localStorage.getItem('nz_seen') || '[]');
      if (!Array.isArray(seen)) seen = [];
      if (seen.indexOf(path) < 0) { seen.push(path); localStorage.setItem('nz_seen', JSON.stringify(seen.slice(-60))); }
    } catch (e) {}
  }
  addEventListener('scroll', function () {
    var H = document.documentElement.scrollHeight || 1;
    var d = Math.min(100, Math.round((scrollY + innerHeight) / H * 100));
    if (d > depth + 4) { depth = d; save(); }
  }, { passive: true });
  addEventListener('pagehide', save);
})();
