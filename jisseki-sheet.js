/* 活動実績の棚卸しシート（/jisseki-sheet）。書いたことは端末の localStorage（nz_tana）にだけ置き、どこにも送らない */
(function () {
  var $ = function (s) { return document.querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var root = $('#ts'); if (!root) return;
  var KEY = 'nz_tana', EXP = $('#ts-list').innerHTML, H2 = $('#ts-h').textContent, D0 = $('#ts-d').textContent;
  // 種類：分け方（ken 課題研究 / in 学内 / out 学外 / shi 資格）、「何をしたか」の例、「自分は何をしたか」の例
  var K = {
    tankyu: ['ken', '商店街のお客さんが減った理由を調べた', '店の人8人に聞く質問を考えて、2人で回った'],
    happyo: ['ken', '現代文の授業で、広告の言葉についてレポートを書いた', '同じ商品の昔と今の広告を集めて比べた'],
    bukatsu: ['in', '吹奏楽部でトランペット', '1年生の練習メニューを作り直した'],
    seito: ['in', '生徒会の会計', '各部の予算の希望を表にまとめた'],
    gyoji: ['in', '文化祭でクラスの劇をやった', '台本を短くする係をした'],
    kakari: ['in', '図書委員', '借りる人が少ない棚の並べ方を変えた'],
    vol: ['out', '子ども食堂の手伝い', '小学生に宿題を教える係をした'],
    taikai: ['out', '英語スピーチコンテストに出た', '原稿を書いて、先生に3回聞いてもらった'],
    ryugaku: ['out', 'オーストラリアに2週間の短期留学', '毎日1つ、家の人に質問すると決めた'],
    mogi: ['out', '心理学の模擬講義を受けた', '終わったあとに先生へ1つ質問した'],
    chiiki: ['out', '地元の祭りの運営を手伝った', '外国の人向けの案内を英語で書いた'],
    baito: ['out', 'スーパーのレジ', '迷っているお年寄りに声をかけるようにした'],
    narai: ['out', '書道を10年続けている', '苦手なかな文字を毎日30分書いた'],
    dokugaku: ['out', '宇宙の本を続けて読んだ', '読んだことを1冊1ページでノートにまとめた'],
    mono: ['out', '時間割を表示するアプリを作った', '友だちに使ってもらい、直す所を聞いた'],
    sosaku: ['out', '短編小説を書いて投稿した', '感想をもらって書き直した'],
    ie: ['out', '弟の世話と夕食づくり', '栄養を考えて1週間の献立を決めた'],
    shikaku: ['shi', '英検2級', '']
  };
  var NAME = {}; $$('.ts-k button').forEach(function (b) { NAME[b.dataset.k] = b.textContent; });
  var GRP = [['ken', '課題研究など'], ['in', '学校の中の活動'], ['out', '学校の外の活動'], ['shi', '資格・検定']];
  var PROOF = ['写真', '賞状・合格証', '原稿・レポート', 'データ・記録', '作品', 'まだない'];
  // 問い。中身は「活動実績がない人の総合型選抜」の「記録しておくこと」と同じ
  var Q = [
    ['n', '何をしましたか？', '名前と、したことを一言で。'],
    ['t', 'いつから、いつまで？', '覚えている範囲で大丈夫です。'],
    ['q', 'はじめる前、何が気になっていましたか？', '疑問や、「こうなるはず」という予想。小さなことで十分です。'],
    ['w', 'その中で、あなたがしたことは？', 'チームの成果と、自分がやったことを分けて書きます。'],
    ['r', 'わかったこと、うまくいかなかったことは？', 'うまくいかなかったなら、どう直したかも。'],
    ['x', 'そのあと、もっと知りたくなったことは？', '大学で学びたいことの入口になります。'],
    ['p', '見せられるものは、残っていますか？', 'いくつでも押せます。']
  ], QS = [['n', '何の、何級・何点ですか？', '級やスコアまで書きます。'], ['t', 'いつ取りましたか？', '何年前まで使えるかは大学で違うので、時期が大事です。'], Q[6]];
  var EX = { q: '例：平日の昼、店の前を通る人はいるのに、なぜ入らないのか', r: '例：入らないのではなく、開いているのが見えていなかった', x: '例：人は店の前で、何を見て入るか決めるのか' };
  var qs = function (a) { return a.k === 'shikaku' ? QS : Q; };
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };

  var L = [], canSave = true;
  try {
    var d = JSON.parse(localStorage.getItem(KEY) || '[]');
    if (Array.isArray(d)) L = d.filter(function (a) { return a && K[a.k]; }).map(function (a) {
      var o = { k: a.k, p: Array.isArray(a.p) ? a.p.filter(function (x) { return PROOF.indexOf(x) >= 0; }) : [] };
      'n f t q w r x'.split(' ').forEach(function (f) { o[f] = typeof a[f] === 'string' ? a[f] : ''; }); return o;
    });
  } catch (e) {}
  var save = function () { try { if (L.length) localStorage.setItem(KEY, JSON.stringify(L)); else localStorage.removeItem(KEY); canSave = true; } catch (e) { canSave = false; } $('#ts-ng').hidden = canSave; };
  var has = function (a) { return !!(a.n + a.f + a.t + a.q + a.w + a.r + a.x).trim() || a.p.length > 0; };
  var ok = function (a) { return !!(a.q.trim() && a.w.trim() && a.r.trim()); };
  var title = function (a) { return a.n.trim() || NAME[a.k]; };
  var span = function (a) { return a.k === 'shikaku' ? a.f : a.f && a.t ? (a.f === a.t ? a.f : a.f + '〜' + a.t) : a.f ? a.f + '〜' : a.t ? '〜' + a.t : ''; };
  var len = function (a) { return (a.n + a.q + a.w + a.r + a.x).replace(/\s/g, '').length; };

  // 画面：pick 思い出す / ask 1問ずつ / done 1つ書き終えた
  var cur = null, qi = 0, still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var see = function (m) { ['pick', 'ask', 'done'].forEach(function (x) { $$('[data-m=' + x + ']', root).forEach(function (e) { e.hidden = x !== m; }); }); };
  var top = function () { var y = root.getBoundingClientRect().top; if (y < 0 || y > innerHeight * .5) root.scrollIntoView({ behavior: still ? 'auto' : 'smooth' }); };
  var next = function () { return L.filter(function (a) { return !has(a); })[0]; };

  var pick = function (pop) {
    see('pick'); cur = null;
    $('#ts-n').textContent = L.length;
    if (pop) { var o = $('.ts-n'); o.classList.remove('pop'); void o.offsetWidth; o.classList.add('pop'); }
    $('#ts-wb').textContent = !L.length ? 'まずは思い出す' : L.length < 4 ? '材料が出てきた' : '材料がそろってきた';
    $('#ts-ws').textContent = L.length ? '下のシートに並びました' : 'したことがあるものを押す';
    $$('.ts-k button').forEach(function (b) { b.setAttribute('aria-pressed', L.some(function (a) { return a.k === b.dataset.k; })); });
    var g = $('#ts-start'), nx = next(); g.disabled = !L.length;
    g.textContent = !L.length ? '1つ押すと、始められます' : nx ? '「' + NAME[nx.k] + '」から、くわしく書く' : 'シートを見る';
  };
  var ask = function (a, i) {
    var typing = document.activeElement && document.activeElement.tagName === 'TEXTAREA';
    cur = a; qi = i; see('ask');
    var q = qs(a)[i], f = q[0], box = $('#ts-in');
    $('#ts-g').textContent = title(a); $('#ts-c').textContent = (i + 1) + ' / ' + qs(a).length;
    $('#ts-o').textContent = q[1]; $('#ts-m').textContent = q[2];
    if (f === 't') {
      var sel = function (id, lab, v, more) {
        var o = '<option value="">選ぶ</option>' + more.concat(MON).map(function (x) { return '<option' + (x === v ? ' selected' : '') + '>' + x + '</option>'; }).join('');
        return '<label>' + lab + '<select data-f="' + id + '">' + o + '</select></label>';
      };
      box.innerHTML = '<div class="ts-t">' + (a.k === 'shikaku' ? sel('f', '取った時期', a.f, ['高校に入る前']) : sel('f', 'はじめ', a.f, ['高校に入る前']) + sel('t', 'おわり', a.t, ['いまも続けている'])) + '</div>';
    } else if (f === 'p') {
      box.innerHTML = '<div class="ts-c" role="group" aria-labelledby="ts-o">' + PROOF.map(function (x) { return '<button type="button" data-p="' + x + '" aria-pressed="' + (a.p.indexOf(x) >= 0) + '">' + x + '</button>'; }).join('') + '</div>';
    } else {
      var ex = f === 'n' ? '例：' + K[a.k][1] : f === 'w' ? '例：' + K[a.k][2] : EX[f];
      box.innerHTML = '<textarea data-f="' + f + '" maxlength="600" aria-labelledby="ts-o" aria-describedby="ts-m" placeholder="' + esc(ex) + '">' + esc(a[f]) + '</textarea>';
    }
    lab(); $('#ts-bk').textContent = i ? '前の問いへ' : '材料えらびへ戻る';
    top();
    var ta = box.querySelector('textarea');
    if (ta && typing) ta.focus({ preventScroll: true }); else $('#ts-o').focus({ preventScroll: true });
  };
  var filled = function () { var f = qs(cur)[qi][0]; return f === 'p' ? cur.p.length > 0 : f === 't' ? !!(cur.f || cur.t) : !!cur[f].trim(); };
  var lab = function () { $('#ts-nx').textContent = !filled() ? 'いまは、とばす' : qi === qs(cur).length - 1 ? 'シートに入れる' : 'つぎの問いへ'; };
  var done = function () {
    see('done'); var nx = next();
    $('#ts-dt').textContent = '「' + title(cur) + '」が、シートに入りました。';
    $('#ts-dm').textContent = cur.k === 'shikaku' ? '証明できる書類は、出願まで取っておきます。' : ok(cur) ? '疑問、したこと、わかったこと。3つそろっています。' : '書いていない所は、思い出したときに下のシートから足せます。';
    var g = $('#ts-dn'); g.hidden = !nx; if (nx) g.textContent = 'つぎは「' + NAME[nx.k] + '」';
    top(); $('#ts-dt').focus({ preventScroll: true });
  };

  // シート
  var ROW = [['q', '気になったこと', 2], ['w', '自分がしたこと', 3], ['r', 'わかったこと', 4], ['x', '次に知りたい', 5]];
  var draw = function () {
    var me = L.length > 0; $('#ts-tools').hidden = !me;
    if (!me) { $('#ts-h').textContent = H2; $('#ts-d').textContent = D0; $('#ts-list').innerHTML = EXP; return; }
    var act = L.filter(function (a) { return a.k !== 'shikaku'; }), good = act.filter(ok).length;
    $('#ts-h').textContent = 'あなたの棚卸しシート';
    $('#ts-d').textContent = good ? '黄色い線の' + good + 'つは、疑問・したこと・わかったことがそろっています。' : act.length ? '「気になったこと」「自分がしたこと」「わかったこと」の3つがそろうと、名前に黄色い線が引かれます。' : '資格・検定だけが入っています。活動も1つ足してみてください。';
    $('#ts-list').innerHTML = GRP.map(function (g) {
      var ls = L.filter(function (a) { return K[a.k][0] === g[0]; }); if (!ls.length) return '';
      return '<h3>' + g[1] + '</h3>' + ls.map(function (a) {
        var i = L.indexOf(a), s = a.k === 'shikaku';
        return '<article class="ts-r' + (ok(a) ? ' ok' : '') + '"><p class="u">' + esc([a.n.trim() ? NAME[a.k] : '', span(a)].filter(Boolean).join('　') || '時期はまだ') + '</p><h4><span>' + esc(title(a)) + '</span></h4>' +
          (s || !has(a) ? '' : '<dl>' + ROW.map(function (r) { return '<div><dt>' + r[1] + '</dt><dd>' + (a[r[0]].trim() ? esc(a[r[0]].trim()) : '<button type="button" data-e="' + i + '" data-q="' + r[2] + '">ここを書く</button>') + '</dd></div>'; }).join('') + '</dl>') +
          '<p class="m">' + [a.p.length ? '残っているもの：' + esc(a.p.join('、')) : '', s || !has(a) ? '' : 'いま' + len(a) + '字'].filter(Boolean).join('　') + '</p>' +
          '<p class="l"><button type="button" data-e="' + i + '" data-q="0" aria-label="' + esc(title(a)) + 'を直す">' + (has(a) ? '直す' : 'くわしく書く') + '</button><button type="button" data-x="' + i + '" aria-label="' + esc(title(a)) + 'を消す">消す</button></p></article>';
      }).join('');
    }).join('');
  };
  var text = function () {
    return '【活動実績の棚卸しシート】\n' + GRP.map(function (g) {
      var ls = L.filter(function (a) { return K[a.k][0] === g[0]; }); if (!ls.length) return '';
      return '\n■ ' + g[1] + '\n' + ls.map(function (a) {
        return '\n' + title(a) + (span(a) ? '（' + span(a) + '）' : '') + '\n' + ROW.map(function (r) { return a[r[0]].trim() ? r[1] + '：' + a[r[0]].trim() + '\n' : ''; }).join('') + (a.p.length ? '残っているもの：' + a.p.join('、') + '\n' : '');
      }).join('');
    }).join('') + '\nhttps://nennainyushi.com/jisseki-sheet';
  };

  var MON = []; [1, 2, 3].forEach(function (y) { [4, 5, 6, 7, 8, 9, 10, 11, 12, 1, 2, 3].forEach(function (m) { MON.push('高' + y + 'の' + m + '月'); }); });
  MON.push('高校を出たあと');
  var add = function (k) { var a = { k: k, n: '', f: '', t: '', q: '', w: '', r: '', x: '', p: [] }; L.push(a); save(); draw(); return a; };
  var goSheet = function () { $('#ts-s').scrollIntoView({ behavior: still ? 'auto' : 'smooth' }); };

  // 押した手ごたえ：指を離しても 0.12 秒は沈んだままにする
  root.addEventListener('pointerdown', function (e) {
    var b = e.target.closest('.ts-k button,.ts-c button,.ts-go'); if (!b || b.disabled) return;
    b.classList.add('dn'); var t = Date.now();
    var up = function () { setTimeout(function () { b.classList.remove('dn'); }, Math.max(0, 120 - (Date.now() - t))); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
    addEventListener('pointerup', up); addEventListener('pointercancel', up);
  });
  $$('.ts-k button').forEach(function (b) {
    b.addEventListener('click', function () {
      var ls = L.filter(function (a) { return a.k === b.dataset.k; });
      if (!ls.length) { add(b.dataset.k); pick(true); return; }
      var em = ls.filter(function (a) { return !has(a); })[0];
      if (em) { L.splice(L.indexOf(em), 1); save(); draw(); pick(true); } else ask(ls[0], 0); // 書いたものは、押しても消さずに開く
    });
  });
  $('#ts-start').addEventListener('click', function () { var a = next(); if (a) ask(a, 0); else goSheet(); });
  $('#ts-in').addEventListener('input', function (e) { var f = e.target.dataset.f; if (!f || !cur) return; cur[f] = e.target.value; save(); draw(); lab(); });
  $('#ts-in').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-p]'); if (!b) return; var x = b.dataset.p, i = cur.p.indexOf(x);
    if (i >= 0) cur.p.splice(i, 1); else cur.p = x === 'まだない' ? [x] : cur.p.filter(function (y) { return y !== 'まだない'; }).concat(x);
    $$('button', $('#ts-in')).forEach(function (c) { c.setAttribute('aria-pressed', cur.p.indexOf(c.dataset.p) >= 0); }); save(); draw(); lab();
  });
  $('#ts-nx').addEventListener('click', function () { if (qi < qs(cur).length - 1) ask(cur, qi + 1); else if (has(cur)) done(); else { pick(); top(); } });
  $('#ts-bk').addEventListener('click', function () { if (qi) ask(cur, qi - 1); else { pick(); top(); } });
  $('#ts-st').addEventListener('click', function () { pick(); goSheet(); });
  $('#ts-dn').addEventListener('click', function () { var a = next(); if (a) ask(a, 0); });
  $('#ts-ds').addEventListener('click', goSheet);
  $('#ts-da').addEventListener('click', function () { ask(add(cur.k), 0); });
  $('#ts-dp').addEventListener('click', function () { pick(); top(); });

  // 消すときは、同じボタンを2回押してもらう
  var arm = function (b, t) { if (b.dataset.arm) return true; var o = b.textContent; b.dataset.arm = 1; b.textContent = t; setTimeout(function () { delete b.dataset.arm; b.textContent = o; }, 4000); return false; };
  $('#ts-list').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.e) { ask(L[+b.dataset.e], +b.dataset.q); return; }
    if (b.dataset.x && arm(b, 'もう一度押すと消えます')) { L.splice(+b.dataset.x, 1); save(); draw(); pick(); }
  });
  var say = function (s) { $('#ts-i').textContent = s; };
  $('#ts-cp').addEventListener('click', function () {
    var ng = function () { say('コピーできませんでした。シートの文字を長押しして選んでください。'); };
    if (navigator.clipboard) navigator.clipboard.writeText(text()).then(function () { say('コピーしました。メモやLINEに貼れます。'); }, ng); else ng();
  });
  $('#ts-pr').addEventListener('click', function () { say('印刷の画面が開かないときは、「ぜんぶコピー」を使ってください。'); window.print(); });
  $('#ts-rm').addEventListener('click', function () { if (arm(this, 'もう一度押すと、ぜんぶ消えます')) { L = []; save(); draw(); pick(); top(); } });

  draw(); pick();
})();
