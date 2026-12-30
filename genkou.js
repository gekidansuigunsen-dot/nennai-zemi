// 原稿用紙チェック（/shoronbun-genkou）。文章をマス目に並べ、字数とよくある間違いを出す。通信も保存もしない
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var NOHEAD = '。、，．）」』】〕”’％', PU = '。、，．', NOTAIL = '（「『【〔“‘';
  var half = function (s) { return s.replace(/[０-９Ａ-Ｚａ-ｚ．％]/g, function (c) { return c === '．' || c === '％' ? c : String.fromCharCode(c.charCodeAt(0) - 65248); }); };

  // 1段落を、マスに入れる単位に分ける。返すのは [{t:文字, d:2字いれた数字や英語か, p:元の文章の位置}]
  function cells(line, off, two) {
    var a = [], s = half(line), i = 0;
    while (i < s.length) {
      var c = s[i], n = s[i + 1] || '';
      if (two && /[0-9a-z]/.test(c) && /[0-9]/.test(c) === /[0-9.,]/.test(n) && /[0-9a-z.,]/.test(n) && (/[a-z]/.test(c) ? /[a-z]/.test(n) : true)) { a.push({ t: c + n, d: 1, p: off + i, n: 2 }); i += 2; continue; }
      if (c === '。' && (n === '」' || n === '』')) { a.push({ t: c + n, h: 1, p: off + i, n: 2 }); i += 2; continue; }
      a.push({ t: c === ' ' ? '　' : c, d: /[0-9A-Za-z.]/.test(c) ? 1 : 0, p: off + i, n: 1 }); i++;
    }
    return a;
  }
  // 1行 W マスに並べる。行の最初に来た句読点と閉じかっこは、前の行の最後のマスへ入れる
  function lay(text, W, two) {
    var rows = [], off = 0;
    text.split('\n').forEach(function (line) {
      var row = [];
      cells(line, off, two).forEach(function (c) {
        if (row.length === W) {
          if (NOHEAD.indexOf(c.t[0]) >= 0 && !row[W - 1].x) { row[W - 1] = { t: row[W - 1].t + c.t, h: 1, x: 1, p: row[W - 1].p, n: row[W - 1].n + c.n }; return; }
          rows.push(row); row = [];
        }
        if (row.length === W - 1 && NOTAIL.indexOf(c.t) >= 0) { row.push(null); rows.push(row); row = []; }
        row.push(c);
      });
      rows.push(row); off += line.length + 1;
    });
    while (rows.length && !rows[rows.length - 1].length) rows.pop();
    return rows;
  }

  var WORDS = [
    [/(^|[。\n　])(なので|だから|ですから)/g, '文の最初の「$」は話し言葉です', '「したがって」「そのため」に直します'],
    [/(^|[。\n　])(でも|だけど|けど|けれど)/g, '文の最初の「$」は話し言葉です', '「しかし」「だが」に直します'],
    [/(^|[。\n　])(あと|それと|それに)(?=[、，])/g, '文の最初の「$」は話し言葉です', '「また」「さらに」に直します'],
    [/()(ちゃんと|きちんと|しっかり(?!し))/g, '「$」は、何をするのかが伝わりにくい言葉です', '「十分に」「毎週」など、程度や回数で書きます'],
    [/()(すごく|とても|めっちゃ|めちゃくちゃ|すっごく)/g, '「$」は話し言葉に近い言葉です', '「非常に」に直すか、数字や例で示します'],
    [/()(いろんな|いろいろな?|色々な?)/g, '「$」は話し言葉に近い言葉です', '「さまざまな」に直します'],
    [/()(やっぱり|やっぱ)/g, '「$」は話し言葉です', '「やはり」に直します'],
    [/()(みたいな|みたいに)/g, '「$」は話し言葉です', '「〜のような」「〜のように」に直します'],
    [/()((?:ん|の)じゃない(?!か)|じゃない|してる|してた|ってる|じゃなく)/g, '「$」は縮めた言い方です', '「ではない」「している」のように書きます'],
    [/()(食べれ|見れ(?!ば)|来れ|出れ|着れ|寝れ|起きれ|決めれ|考えれ(?!ば))(?=る|な|た|ま)/g, '「$」は「ら」が抜けています', '「食べられる」「見られる」のように書きます'],
    [/()(僕|ぼく|俺|おれ|わたし)(?=[はがのもを、])/g, '「$」は「私」にそろえます', '自分のことは「私」と書きます'],
    [/()(お父さん|お母さん|おじいちゃん|おばあちゃん)/g, '「$」は、自分の家族なら言いかえます', '「父」「母」「祖父」「祖母」と書きます'],
    [/()(スマホ|バイト|部活(?!動)|コンビニ|パソコン(?!教室))/g, '「$」は略した言葉です', '初めて出るときは「スマートフォン」「アルバイト」「部活動」のように書きます'],
    [/()([！？!?])/g, '「$」は使いません', '「〜だろうか。」のように「。」で終えます'],
    [/()(とか)(?!く|ら)/g, '「$」は話し言葉です', '「〜や」「〜など」に直します'],
  ];
  // 会話や引用の中は見ない（同じ長さの空きに置きかえて、位置をずらさない）
  var mask = function (t) { return t.replace(/「[^「」\n]*」|『[^『』\n]*』/g, function (m) { return m[0] + new Array(m.length - 1).join('＿') + m[m.length - 1]; }); };

  function check(text) {
    var out = [], hit = {}, m = mask(text), mark = function (p, n, k) { for (var i = 0; i < n; i++) hit[p + i] = k; };
    WORDS.forEach(function (w) {
      var seen = {}, r;
      w[0].lastIndex = 0;
      while ((r = w[0].exec(m))) { var p = r.index + r[1].length; mark(p, r[2].length, 'w'); seen[r[2]] = 1; if (r.index === w[0].lastIndex) w[0].lastIndex++; }
      Object.keys(seen).forEach(function (k) { out.push(['w', w[1].replace('$', k), w[2]]); });
    });
    // 文に分ける
    var S = [], re = /[^。！？!?\n]+[。！？!?]?/g, r;
    while ((r = re.exec(m))) { var body = r[0].replace(/^[　\s]+/, ''); if (body.length > 1) S.push({ p: r.index + r[0].length - body.length, t: body }); }
    var kei = [], joe = [];
    S.forEach(function (s) {
      var e = s.t.replace(/[。！？!?]+$/, '');
      if (e === s.t) return;
      if (/(です|ます|でした|ました|ません|でしょう|ましょう|ください|ますか|ですか|でしょうか|ませんか|ませんでした)$/.test(e)) kei.push(s); else joe.push(s);
    });
    if (kei.length && joe.length) {
      var few = kei.length <= joe.length ? kei : joe, w = few === kei ? 'です・ます' : 'だ・である';
      few.forEach(function (s) { var n = Math.min(4, s.t.length); mark(s.p + s.t.length - n, n, 'w'); });
      out.unshift(['w', '「です・ます」と「だ・である」が混ざっています', '「' + w + '」の文が' + few.length + 'つあります。小論文では「だ・である」にそろえます']);
    } else if (kei.length) out.push(['w', '全部「です・ます」で書かれています', '間違いではありませんが、小論文は「だ・である」が基本です']);
    var L = S.filter(function (s) { return s.t.length > 60; });
    L.forEach(function (s) { for (var i = 0; i < s.t.length; i++) if (!hit[s.p + i]) hit[s.p + i] = 'l'; });
    if (L.length) out.push(['l', '60字をこえる文が' + L.length + 'つあります', 'いちばん長い文は' + Math.max.apply(0, L.map(function (s) { return s.t.length; })) + '字。2つに分けられないか見てください']);
    var o = (m.match(/と思う|と思います|と感じる|と感じた|と感じます/g) || []).length;
    if (o > 2) out.push(['', '「思う」「感じる」が' + o + '回あります', '理由を書く文では「〜である」と言い切ります']);
    var off = 0, noInd = [];
    text.split('\n').forEach(function (l) { if (l && !/^[　 ]/.test(l) && !/^[「『（]/.test(l)) noInd.push(off); off += l.length + 1; });
    if (noInd.length && text.length > 200) out.push(['w', '最初の1マスがあいていない段落が' + noInd.length + 'つあります', '段落の最初は1マスあけます（要約や、あけないよう指示された問いは別です）']);
    return { out: out, hit: hit, noInd: noInd };
  }

  var el = function (t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  var cellEl = function (c) {
    if (!c) return el('i');
    var pu = c.t.length === 1 && PU.indexOf(c.t) >= 0, e = el('i', (c.h ? 'hg' : pu ? 'pu' : c.d ? c.n === 2 ? 'd' : 'd1' : ''), pu ? null : c.t);
    if (pu) e.appendChild(el('b', '', c.t));
    return e;
  };

  // 本文の中の見本（「2027年」など）をマス目にする
  [].forEach.call(document.querySelectorAll('.gk-s [data-t]'), function (p) {
    var g = el('span', 'gk-g'); g.setAttribute('role', 'img'); g.setAttribute('aria-label', p.dataset.t);
    cells(p.dataset.t, 0, 1).forEach(function (c) { g.appendChild(cellEl(c)); });
    p.textContent = ''; p.appendChild(g);
  });

  var ta = $('gk-t'); if (!ta) return;
  var W = 20, max = 800, ver = 0, box = $('gk-s');
  function draw() {
    var text = ta.value.replace(/\r/g, ''), two = $('gk-2').checked, rows = lay(text, W, two), ck = check(text);
    var used = rows.length ? (rows.length - 1) * W + rows[rows.length - 1].length : 0, plain = text.replace(/[\s　]/g, '').length;
    $('gk-n').textContent = used;
    var over = used - max, wari = Math.floor(used / max * 100);
    $('gk-p').textContent = !used ? max + '字までに書く' : over > 0 ? over + 'マスこえています' : used < max * .8 ? '8割まで、あと' + (Math.ceil(max * .8) - used) + 'マス' : used < max * .9 ? '8割をこえました' : '9割をこえました';
    $('gk-c').textContent = (used ? max + '字の' + wari + '％。' : '') + '空白を除いた文字は' + plain + '字';
    // 紙
    var N = Math.max(rows.length + (rows.length * W < max ? 1 : 0), 8), g = el('div', 'gk-g'), lim = max / W;
    for (var y = 0; y < N; y++) {
      var row = rows[y] || [];
      if (ver) g.appendChild(el('u', '', (y + 1) % 5 ? '' : (y + 1) * W));
      if (y === lim && !ver) g.appendChild(el('span', 'lim'));
      for (var x = 0; x < W; x++) {
        var c = row[x], e = cellEl(c), k = '';
        if (c) for (var q = 0; q < c.n && k !== 'w'; q++) k = ck.hit[c.p + q] || k;
        if (c && !x && ck.noInd.indexOf(c.p) >= 0 && text.length > 200) k = 'bl';
        if (y >= lim) k = 'ov';
        if (k && c) e.classList.add(k);
        if (x === W - 1) e.classList.add('e');
        if (!x) e.classList.add('s');
        g.appendChild(e);
      }
      if (!ver) g.appendChild(el('u', '', (y + 1) % 5 ? '' : (y + 1) * W));
    }
    box.classList.toggle('gk-v', !!ver);
    var keep = box.scrollLeft; box.textContent = ''; box.appendChild(g); if (ver) box.scrollLeft = keep;
    // 見つけたこと
    var R = $('gk-r'); R.textContent = '';
    if (!used) return;
    if (over > 0) ck.out.unshift(['ov', max + '字を' + over + 'マスこえています', '上限は1字でもこえないようにします']);
    R.appendChild(el('h3', '', ck.out.length ? '見直したいところが' + ck.out.length + 'つ' : 'よくある間違いは、見つかりませんでした'));
    var ul = el('ul');
    ck.out.forEach(function (o) { var li = el('li'); if (o[0]) li.appendChild(el('span', 'k ' + (o[0] === 'w' ? '' : o[0]), '　')); li.appendChild(el('b', '', o[1])); li.appendChild(el('small', '', o[2])); ul.appendChild(li); });
    if (ck.out.length) R.appendChild(ul);
  }
  var press = function (b) { [].forEach.call(b.parentNode.children, function (x) { x.setAttribute('aria-pressed', x === b); }); };
  $('gk').addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return;
    if (b.dataset.m) { max = +b.dataset.m; press(b); }
    if (b.dataset.v) { ver = +b.dataset.v; press(b); }
    if (b.id === 'gk-x') { ta.value = ''; ta.focus(); }
    draw();
    if (b.dataset.v === '1') box.scrollLeft = box.scrollWidth; // 縦書きは右の端から読む
  });
  var t; ta.addEventListener('input', function () { clearTimeout(t); t = setTimeout(draw, 120); });
  $('gk-2').addEventListener('change', draw);
  draw();
})();
