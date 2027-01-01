/* 「この表を引用する」（2026-12-24）。表を、出典つきの画像・文・ブログ用のHTMLにして渡す。
   使いかた：表を包む <div class="tw"> に data-iq="表の題名"（要るなら data-iqn="下に添える注意"）を書き、この js を読みこむ。ボタンは js が表の下に入れる。
   ・行が16をこえる表は、大学を選んでもらう（全部は1枚に入らないため）
   ・data-iqj をつけた要素は表ではなく、そのページの大きい数字（.jt）を1つの表にまとめる（/jittai）
   ・難易度ランキングは daigaku/nanido.js が NZ_INYO を直接呼ぶ
   画像はこの端末の中で描く。どこにも送らない。 */
(function () {
  if (window.NZ_INYO) return;
  var MIN = '"Shippori Mincho","Hiragino Mincho ProN",serif', JP = '"Noto Sans JP","Hiragino Sans",sans-serif', SITE = '年内入試攻略まるごとゼミ', HOST = 'https://nennainyushi.com';
  var MAX = 16, PATH = location.pathname.replace(/\.html$/, '').replace(/\/$/, '') || '/';
  // 画像の頭の色（そのページの表紙絵に合わせる）
  var COLOR = { '/nanido': ['#d8345f', '#f08a2c', '#8a2fc4', '#c22f6d'], '/bairitsu': ['#157a86', '#3aa57f', '#2f4fc9', '#23906f'], '/jittai': ['#e0453f', '#e8982c', '#7a35c9', '#d8345f'], '/anaba': ['#14907d', '#4f6bff', '#2f7fd8', '#23906f'], '/bairitsu-ugoki': ['#3d2fd8', '#c4507a', '#2f8fd0', '#5138c4'] };
  var BLUE = ['#5138c4', '#c4507a', '#2f7fd8', '#8a4bd0'];
  // [ボタンの名前, 大学, そろっていない大学を知らせるか]
  var GROUPS = [
    ['早慶上智ICU', '早稲田大学 慶應義塾大学 上智大学 国際基督教大学', 1], ['MARCH', '明治大学 青山学院大学 立教大学 中央大学 法政大学', 1], ['関関同立', '関西大学 関西学院大学 同志社大学 立命館大学', 1],
    ['日東駒専', '日本大学 東洋大学 駒澤大学 専修大学', 1], ['産近甲龍', '京都産業大学 近畿大学 甲南大学 龍谷大学', 1], ['旧帝大', '北海道大学 東北大学 東京大学 名古屋大学 京都大学 大阪大学 九州大学', 1],
    ['関東の国公立', '筑波大学 茨城大学 群馬大学 埼玉大学 一橋大学 東京大学 東京科学大学 東京外国語大学 東京学芸大学 東京都立大学 電気通信大学 お茶の水女子大学 横浜国立大学 横浜市立大学'],
    ['関西の国公立', '京都大学 京都教育大学 京都工芸繊維大学 大阪大学 大阪公立大学 神戸大学 兵庫教育大学 奈良女子大学'], ['中国・四国の国公立', '岡山大学 広島大学 山口大学 香川大学 愛媛大学 叡啓大学']
  ];
  var st = document.createElement('style');
  st.textContent = '.iq-b{display:block;width:fit-content;margin:14px 0 0 auto;padding:11px 18px;border:0;border-radius:999px;background:rgba(255,255,255,.75);box-shadow:inset 0 0 0 1px var(--line,#dedad0);color:var(--ink,#14171d);font:inherit;font-size:.84rem;font-weight:700;line-height:1.5;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}.iq-b:hover{background:#ffe14d}' +
    '.iq{position:fixed;inset:0;z-index:2147483000;overflow:auto;overscroll-behavior:contain;background:rgba(246,244,239,.9);-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);color:#14171d;font-family:' + JP + '}' +
    '.iq *{box-sizing:border-box}.iq-in{width:min(100%,560px);margin:0 auto;padding:calc(22px + env(safe-area-inset-top)) 20px calc(34px + env(safe-area-inset-bottom))}' +
    '.iq-h{display:flex;align-items:center;justify-content:space-between;gap:12px}.iq-h b{font-family:' + MIN + ';font-weight:800;font-size:1.35rem;line-height:1.5}.iq-h button{flex:none;min-height:44px;padding:0 4px 0 16px;border:0;background:none;color:inherit;font:inherit;font-size:.9rem;font-weight:700;cursor:pointer}' +
    '.iq p{margin:8px 0 0;font-size:.86rem;line-height:1.8}' +
    '.iq-g{display:flex;flex-wrap:wrap;gap:6px;margin-top:16px}.iq-g button{padding:10px 13px;border:0;border-radius:999px;background:#fff;box-shadow:inset 0 0 0 1px #dedad0;color:inherit;font:inherit;font-size:.82rem;font-weight:700;line-height:1.4;cursor:pointer}.iq-g button[aria-pressed=true]{background:#ffe14d;box-shadow:none}' +
    '.iq details{margin-top:12px}.iq summary{padding:8px 0;font-size:.86rem;font-weight:700;cursor:pointer}.iq details .iq-g{margin-top:6px;max-height:232px;overflow:auto;overscroll-behavior:contain}' +
    '.iq-im{display:block;width:100%;height:auto;margin-top:18px;border-radius:14px;box-shadow:0 24px 50px -24px rgba(40,20,60,.55);-webkit-touch-callout:default}' +
    '.iq-a{display:grid;gap:15px;margin-top:22px}.iq-a button{width:100%;min-height:52px;padding:8px 18px;border:0;border-radius:999px;background:#fff;color:#14171d;font:inherit;font-weight:700;font-size:.96rem;line-height:1.5;cursor:pointer;box-shadow:0 0 0 1px #14171d,0 5px 0 #14171d;touch-action:manipulation;-webkit-tap-highlight-color:transparent}.iq-a button.k{background:#14171d;color:#fff;box-shadow:0 5px 0 #767b86}.iq-a button:active{translate:0 5px;box-shadow:0 0 0 1px #14171d}.iq-a button.ok{background:#ffe14d;color:#14171d}' +
    '.iq textarea{width:100%;height:130px;margin-top:14px;padding:12px;border:1px solid #14171d;border-radius:12px;background:#fff;color:#14171d;font:inherit;font-size:16px;line-height:1.6}' +
    '@media (min-width:640px){.iq-a{grid-template-columns:1fr 1fr}}';
  document.head.appendChild(st);

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function txt(el) { return el ? el.textContent.replace(/\s+/g, ' ').trim() : ''; }
  // 出典に書くページの題名（h1 から、上の小さい一文をのぞく）と、確かめた年月（ページの更新日）
  function pageName() { var h = document.querySelector('h1').cloneNode(true), u = h.querySelector('.u'); if (u) u.remove(); return txt(h); }
  function when() { var m = document.documentElement.innerHTML.match(/"dateModified":"(\d{4})-(\d{2})/); return m ? m[1] + '年' + (+m[2]) + '月' : ''; }
  function cite() { return '総合型選抜9年選手「' + pageName() + '」（' + SITE + (when() ? '、' + when() : '') + '）'; }
  function link(o) { return HOST + PATH + (o.hash ? '#' + o.hash : ''); }

  /* ---- 文とHTML ---- */
  function plain(o) {
    var L = [o.title].concat(o.rows.map(function (r) {
      return o.rank ? r[0] + '　' + r.slice(1).join('　') : '・' + r[0] + '：' + r.slice(1).map(function (v, i) { return v && o.cols[i + 1] ? o.cols[i + 1] + ' ' + v : v; }).filter(Boolean).join('、');
    }));
    if (o.note) L.push('※' + o.note);
    return L.concat('出典：' + cite() + link(o)).join('\n');
  }
  function source(o) { return '<p>出典：<a href="' + link(o) + '">' + esc(cite()) + '</a></p>'; }
  function rich(o) { return plain(o).split('\n').slice(0, -1).map(function (l) { return '<p>' + esc(l) + '</p>'; }).join('') + source(o); }
  function code(o) {
    return '<table>\n<caption>' + esc(o.title) + '</caption>\n' + (o.cols.some(Boolean) ? '<thead><tr>' + o.cols.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr></thead>\n' : '') +
      '<tbody>\n' + o.rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('\n') + '\n</tbody>\n</table>\n' + (o.note ? '<p>※' + esc(o.note) + '</p>\n' : '') + source(o);
  }

  /* ---- 画像 ---- */
  var ruler = document.createElement('canvas').getContext('2d'), seg = window.Intl && Intl.Segmenter ? new Intl.Segmenter('ja', { granularity: 'word' }) : null;
  // 折ってよい切れ目に分ける。数字と単位は離さず、句読点や閉じかっこは行の頭に来させない
  function parts(s) {
    var a = [];
    (s.match(/(?:上位)?[0-9A-Za-z.,]+(?:→[0-9A-Za-z.,]+)?[倍人点位%年度大学入試]*|(?:(?!上位[0-9])[^0-9A-Za-z.,])+/g) || []).forEach(function (t) {
      if (/[0-9A-Za-z]/.test(t)) a.push(t); else if (seg) Array.from(seg.segment(t), function (g) { a.push(g.segment); }); else a = a.concat(t.split(''));
    });
    return a.reduce(function (o, t) {
      var p = o[o.length - 1];
      if (p !== undefined && (/^[、。，．・：／）」』%％→ー]/.test(t) || /[（「『→]$/.test(p))) o[o.length - 1] = p + t; else o.push(t);
      return o;
    }, []);
  }
  function wrap(s, font, w) {
    ruler.font = font; var out = [], line = '';
    parts(s).forEach(function (t) {
      if (line && ruler.measureText(line + t).width > w) { out.push(line.trim()); line = ''; }
      while (ruler.measureText(t).width > w && t.length > 1) { var n = t.length; while (n > 1 && ruler.measureText(t.slice(0, n)).width > w) n--; out.push(t.slice(0, n)); t = t.slice(n); }
      line += t;
    });
    if (line.trim()) out.push(line.trim());
    return out.length ? out : [''];
  }
  function wide(s, font) { ruler.font = font; return ruler.measureText(s).width; }
  function draw(o) {
    var W = 1200, P = 64, GAP = 30, IN = W - P * 2, nc = o.cols.length;
    var F = { h: '700 25px ' + JP, td: '500 29px ' + JP, th: '700 30px ' + JP, key: '800 42px ' + MIN, rk: '800 46px ' + MIN, t: '800 62px ' + MIN, n: '500 24px ' + JP, s: '700 27px ' + JP, u: '500 27px ' + JP };
    var short = function (i) { return o.rows.every(function (r) { return wide(r[i], F.key) < 250; }); };
    var keyCol = o.lead ? 0 : nc > 1 && short(nc - 1) ? nc - 1 : -1, multi = !o.lead && !o.rank && nc === 3 && short(1) && keyCol === 2; // 2つの数字を比べる表は、どちらも大きく
    function font(i) { return o.rank && !i ? F.rk : i === keyCol || (multi && i === 1) ? F.key : i === (o.rank ? 1 : 0) ? F.th : F.td; }
    // 列の幅：いったん中身のとおりに取り、入りきらなければいちばん広い列から縮める
    var w = o.cols.map(function (c, i) { return Math.ceil(Math.max(Math.min(wide(c, F.h), 260), Math.max.apply(0, o.rows.map(function (r) { return wide(r[i], font(i)); })))) + 2; });
    var room = IN - GAP * (nc - 1), sum = function () { return w.reduce(function (a, b) { return a + b; }, 0); };
    while (sum() > room) { var k = w.indexOf(Math.max.apply(0, w)); w[k] -= Math.min(8, sum() - room); }
    var slack = room - sum(); if (slack > 0) w[o.rank ? 1 : o.lead ? nc - 1 : 0] += slack;
    var X = []; w.reduce(function (x, v) { X.push(x); return x + v + GAP; }, P);
    function lh(i) { return font(i) === F.key || font(i) === F.rk ? 54 : 43; }
    // 題名は、少し小さくすれば1行に入るなら1行にする
    var ts = 62; while (ts > 48 && wide(o.title, '800 ' + ts + 'px ' + MIN) > IN) ts -= 2;
    if (wide(o.title, '800 ' + ts + 'px ' + MIN) <= IN) F.t = '800 ' + ts + 'px ' + MIN;
    var title = wrap(o.title, F.t, IN), head = 118 + title.length * 82 + 40;
    var cols = o.cols.some(Boolean) ? o.cols.map(function (c, i) { return wrap(c, F.h, w[i]); }) : null, hh = cols ? Math.max.apply(0, cols.map(function (c) { return c.length; })) * 35 + 34 : 10;
    var cells = o.rows.map(function (r) { return r.map(function (c, i) { return wrap(c, font(i), w[i]); }); });
    var hs = cells.map(function (r) { return Math.max.apply(0, r.map(function (c, i) { return c.length * lh(i); })) + 34; });
    var note = o.note ? wrap('※' + o.note, F.n, IN) : [], foot = 34 + note.length * 38 + (note.length ? 20 : 0) + 42 + 42 + 40;
    var H = head + 18 + hh + hs.reduce(function (a, b) { return a + b; }, 0) + foot;
    var c = document.createElement('canvas'), x = c.getContext('2d'); c.width = W; c.height = H;
    x.fillStyle = '#fbfaf6'; x.fillRect(0, 0, W, H);
    // 頭：サイトの表紙と同じ、粒子のグラデーションに白い明朝
    var g = COLOR[PATH] || BLUE;
    x.save(); x.beginPath(); x.rect(0, 0, W, head); x.clip(); x.fillStyle = g[0]; x.fillRect(0, 0, W, head);
    [[60, 0, 620, g[1]], [W, head, 760, g[2]], [560, head, 420, g[3]]].forEach(function (b) { var r = x.createRadialGradient(b[0], b[1], 0, b[0], b[1], b[2]); r.addColorStop(0, b[3]); r.addColorStop(1, b[3] + '00'); x.fillStyle = r; x.fillRect(0, 0, W, head); });
    var n = 270, q = document.createElement('canvas'), y0 = q.getContext('2d'); q.width = q.height = n; var d = y0.createImageData(n, n);
    for (var i = 0; i < d.data.length; i += 4) { var v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 60; }
    y0.putImageData(d, 0, 0); x.globalCompositeOperation = 'soft-light'; x.fillStyle = x.createPattern(q, 'repeat'); x.fillRect(0, 0, W, head); x.restore();
    x.textBaseline = 'alphabetic'; x.fillStyle = '#fff'; x.shadowColor = 'rgba(20,10,50,.3)'; x.shadowBlur = 20;
    x.font = F.s; x.fillText(SITE, P, 78); x.font = F.t; title.forEach(function (t, i) { x.fillText(t, P, 164 + i * 82); }); x.shadowBlur = 0;
    // 表
    var y = head + 18;
    if (cols) { x.fillStyle = '#5b616b'; x.font = F.h; cols.forEach(function (c, i) { c.forEach(function (t, j) { x.fillText(t, X[i], y + 40 + j * 35); }); }); y += hh; }
    x.fillStyle = '#14171d'; if (cols) x.fillRect(P, y - 2, IN, 2);
    cells.forEach(function (r, ri) {
      r.forEach(function (c, i) {
        x.font = font(i); var L = lh(i), top = y + 17 + (hs[ri] - 34 - c.length * L) / 2;
        c.forEach(function (t, j) {
          var by = top + j * L + L * .74;
          if (i === keyCol && ri < (o.rank ? 3 : 0)) { x.fillStyle = '#ffe14d'; x.fillRect(X[i] - 3, by - 9, x.measureText(t).width + 6, 15); }
          x.fillStyle = '#14171d'; x.fillText(t, X[i], by);
        });
      });
      y += hs[ri]; x.fillStyle = '#dedad0'; if (ri < cells.length - 1) x.fillRect(P, y - 1, IN, 1);
    });
    x.fillStyle = '#14171d'; x.fillRect(P, y, IN, 2); y += 34;
    x.fillStyle = '#5b616b'; x.font = F.n; note.forEach(function (t) { y += 38; x.fillText(t, P, y - 10); }); if (note.length) y += 20;
    x.fillStyle = '#14171d'; x.font = F.s; x.fillText('出典：' + pageName() + (when() ? '（' + when() + '）' : ''), P, y + 26, IN); x.font = F.u; x.fillText((HOST + PATH).replace('https://', ''), P, y + 68);
    return c;
  }
  function fonts(o) {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    var a = o.title + o.cols.join('') + o.rows.join('') + (o.note || '') + SITE + pageName() + '出典：※（）0123456789年月abcdefghijklmnopqrstuvwxyz./-';
    return Promise.race([Promise.all([['800', MIN], ['700', JP], ['500', JP]].map(function (f) { return document.fonts.load(f[0] + ' 40px ' + f[1], a); })), new Promise(function (r) { setTimeout(r, 2500); })]).catch(function () {}); // 書体が来なくても止めない
  }

  /* ---- 画面 ---- */
  function log(how) { try { if (window.gtag) gtag('event', 'inyo', { how: how, page: PATH }); } catch (e) {} }
  window.NZ_INYO = function (spec, from) {
    if (document.querySelector('.iq')) return;
    var o = spec, big = spec.rows.length > MAX, box = document.createElement('div'), url = '', file = null, blob = null, turn = 0, touch = window.matchMedia('(pointer:coarse)').matches;
    box.className = 'iq'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'この表を引用する');
    box.innerHTML = '<div class="iq-in"><div class="iq-h"><b>この表を引用する</b><button type="button" class="iq-x">閉じる</button></div><p>記事、ブログ、授業の資料に、自由に使えます。連絡はいりません。出典は消さずに載せてください。</p>' +
      (big ? '<div class="iq-g iq-gr" role="group" aria-label="載せる大学"></div><details><summary>大学をひとつずつ選ぶ</summary><div class="iq-g iq-un"></div></details><p class="iq-s" aria-live="polite" hidden></p>' : '') +
      '<img class="iq-im" alt="" hidden><p class="iq-w">画像を作っています…</p><div class="iq-a"></div><p class="iq-t" hidden>画像の長押しでも保存できます。</p></div>';
    var $ = function (s) { return box.querySelector(s); }, act = $('.iq-a'), old = document.documentElement.style.overflow;
    document.body.appendChild(box); document.documentElement.style.overflow = 'hidden';
    function close() { box.remove(); document.documentElement.style.overflow = old; document.removeEventListener('keydown', key); if (url) URL.revokeObjectURL(url); if (from) from.focus({ preventScroll: true }); }
    function key(e) {
      if (e.key === 'Escape') return close();
      if (e.key !== 'Tab') return;
      var f = [].filter.call(box.querySelectorAll('button,summary,textarea'), function (b) { return b.offsetParent; }), a = document.activeElement;
      if (e.shiftKey && a === f[0]) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && a === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
    document.addEventListener('keydown', key); $('.iq-x').addEventListener('click', close); $('.iq-x').focus({ preventScroll: true });

    function add(label, cls, fn) { var b = document.createElement('button'); b.type = 'button'; b.textContent = label; if (cls) b.className = cls; b.addEventListener('click', function () { fn(b, label); }); act.appendChild(b); }
    function done(b, label) { b.textContent = 'コピーしました'; b.classList.add('ok'); setTimeout(function () { b.textContent = label; b.classList.remove('ok'); }, 2200); }
    // コピーできないブラウザ（アプリの中など）では、文を出して手でコピーしてもらう
    function byHand(s) {
      var t = $('textarea'); if (!t) { t = document.createElement('textarea'); t.readOnly = true; t.setAttribute('aria-label', 'コピーする文'); act.after(t); }
      t.value = s; t.focus(); t.select(); try { return document.execCommand('copy'); } catch (e) { return false; }
    }
    function copy(b, label, s, html) {
      var ok = function () { var t = $('textarea'); if (t) t.remove(); done(b, label); }, ng = function () { if (byHand(s)) ok(); };
      try {
        if (html && window.ClipboardItem && navigator.clipboard.write) navigator.clipboard.write([new ClipboardItem({ 'text/plain': new Blob([s], { type: 'text/plain' }), 'text/html': new Blob([html], { type: 'text/html' }) })]).then(ok, ng);
        else navigator.clipboard.writeText(s).then(ok, ng);
      } catch (e) { ng(); }
    }
    function buttons() {
      act.innerHTML = ''; var can = false;
      try { can = touch && !!(navigator.canShare && navigator.canShare({ files: [file] })); } catch (e) {}
      if (can) add('画像を保存・共有する', 'k', function () { log('image'); navigator.share({ files: [file] }).catch(function () {}); });
      else {
        if (!touch && window.ClipboardItem && navigator.clipboard && navigator.clipboard.write) add('画像をコピーする', 'k', function (b, l) { log('image'); navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]).then(function () { done(b, l); }, function () { b.textContent = 'コピーできませんでした'; }); });
        add('画像を保存する', touch ? 'k' : '', function () { log('image'); var a = document.createElement('a'); a.href = url; a.download = file.name; document.body.appendChild(a); a.click(); a.remove(); });
      }
      add('出典つきの文をコピーする', '', function (b, l) { log('text'); copy(b, l, plain(o), rich(o)); });
      add('ブログ用のHTMLをコピーする', '', function (b, l) { log('html'); copy(b, l, code(o)); });
      $('.iq-t').hidden = !touch;
    }
    function show() {
      var me = ++turn, im = $('.iq-im'), t = $('textarea'); if (t) t.remove();
      if (!o.rows.length) { im.hidden = true; act.innerHTML = ''; $('.iq-t').hidden = true; $('.iq-w').hidden = false; $('.iq-w').textContent = '大学を選ぶと、ここに画像が出ます。'; return; }
      fonts(o).then(function () {
        if (me !== turn || !box.isConnected) return;
        draw(o).toBlob(function (b) {
          if (me !== turn || !box.isConnected) return;
          if (!b) { $('.iq-w').textContent = '画像を作れませんでした。'; return; }
          if (url) URL.revokeObjectURL(url);
          blob = b; url = URL.createObjectURL(b); file = new File([b], 'nennainyushi' + PATH.replace(/\//g, '-') + '.png', { type: 'image/png' });
          im.src = url; im.alt = o.title + 'の表'; im.hidden = false; $('.iq-w').hidden = true; buttons();
        }, 'image/png');
      });
    }

    if (big) {
      var univ = function (r) { return r[0].replace(/（.*$/, '').split(' ')[0]; }, all = spec.rows.map(univ).filter(function (u, i, a) { return a.indexOf(u) === i; }), on = [];
      var gs = GROUPS.map(function (g) { var u = g[1].split(' '); return { n: g[0], on: u.filter(function (v) { return all.indexOf(v) >= 0; }), all: u.length, no: g[2] ? u.filter(function (v) { return all.indexOf(v) < 0; }) : [] }; }).filter(function (g) { return g.on.length > 1 && g.on.length * 2 > g.all; }); // 半分もそろわない組は出さない
      var rowsOf = function (a) { return spec.rows.filter(function (r) { return a.indexOf(univ(r)) >= 0; }); };
      var pick = function (list, g) {
        var rows = rowsOf(list), s = $('.iq-s');
        if (rows.length > MAX) { s.hidden = false; s.textContent = '1枚に載せられるのは' + MAX + '行までです。どれかを外してから選んでください。'; return; }
        on = list; s.hidden = !(g && g.no.length);
        var miss = g && g.no.length ? g.no.join('・') + 'は、この表に入っていません。' : ''; s.textContent = miss;
        o = { title: spec.title + (g ? '（' + g.n + '）' : ''), cols: spec.cols, rows: rows, note: miss + (spec.note || ''), hash: spec.hash };
        [].forEach.call(box.querySelectorAll('.iq-gr button'), function (b) { b.setAttribute('aria-pressed', !!g && b.textContent === g.n); });
        [].forEach.call(box.querySelectorAll('.iq-un button'), function (b) { b.setAttribute('aria-pressed', on.indexOf(b.textContent) >= 0); });
        show();
      };
      var chip = function (to, label, fn) { var b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.addEventListener('click', fn); $(to).appendChild(b); };
      gs.forEach(function (g) { chip('.iq-gr', g.n, function () { pick(g.on, g); }); });
      all.forEach(function (u) { chip('.iq-un', u, function () { pick(on.indexOf(u) >= 0 ? on.filter(function (v) { return v !== u; }) : on.concat(u)); }); });
      if (gs.length) pick(gs[0].on, gs[0]); else pick(all.slice(0, 10));
    } else show();
  };

  /* ---- 表の下にボタンを入れる ---- */
  [].forEach.call(document.querySelectorAll('[data-iq]'), function (el) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'iq-b'; b.textContent = el.hasAttribute('data-iqj') ? '調査のまとめを引用する' : 'この表を引用する';
    b.addEventListener('click', function () {
      var o = { title: el.getAttribute('data-iq'), note: el.getAttribute('data-iqn') || '' }, sec = el.closest('section[id]');
      if (el.hasAttribute('data-iqj')) { o.lead = 1; o.cols = ['', '']; o.rows = [].map.call(document.querySelectorAll('.jt'), function (p) { return [txt(p.querySelector('b')), txt(p.querySelector('span'))]; }); }
      else { o.hash = sec ? sec.id : ''; o.cols = [].map.call(el.querySelectorAll('thead th'), txt); o.rows = [].map.call(el.querySelectorAll('tbody tr'), function (r) { return [].map.call(r.children, txt); }); }
      window.NZ_INYO(o, b);
    });
    el.insertAdjacentElement('afterend', b);
  });
})();
