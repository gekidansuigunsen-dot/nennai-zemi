/* 高2からの実績づくり（/kou2-jisseki）の「実績の種」診断。
   Q1 好きなこと（A：好きなことから始める種）× Q2 学部の方向（B：学部の方向から始める種）→ C：2つをつなぐ問い。 */
(function () {
  var A = [
    { k: 'game', l: 'ゲーム', x: 'ゲーム', a: '好きなゲームを3本えらび、「なぜやめられないのか」を比べて文章にまとめ、ブログやnoteで公開する。' },
    { k: 'anime', l: 'アニメ・マンガ・ドラマ', x: '好きな作品', a: '好きな作品を1本えらび、舞台になった時代や土地、作り手のインタビューを調べて「作品ノート」にまとめる。' },
    { k: 'sns', l: 'SNS・動画', x: 'SNSや動画', a: '2週間、自分が見た投稿を記録し、「なぜ見てしまったか」で分類して、短い報告にまとめる。' },
    { k: 'bukatsu', l: '部活・スポーツ', x: '部活やスポーツ', a: '練習の記録をつけ、けが・練習量・声かけなど課題を1つ決めて数字で追い、チームに改善案を出す。' },
    { k: 'tsukuru', l: '音楽・絵・ものづくり', x: 'ものづくり', a: '作ったものを1つ、外に出す（展示・投稿・コンテストへの応募）。作る前に考えたことと、出したあとの反応を記録する。' },
    { k: 'shoku', l: '料理・食べること', x: '食べもの', a: '地元の店1軒か、家の1週間の食事を調べ、写真と記録で「工夫」と「困りごと」をまとめる。' },
    { k: 'hito', l: '人と話す・相談にのる', x: '人の悩み', a: '身近な大人3人に、仕事や暮らしの困りごとを聞き取り、共通点を1枚にまとめる。' },
    { k: 'yomu', l: '調べもの・読書', x: '気になったテーマ', a: '同じテーマの本を3冊読み比べ、意見が分かれるところを1枚にまとめる。' },
    { k: 'nashi', l: '特に思いつかない', x: '毎日の「なんで？」', a: '2週間、日常で「なんで？」と思ったことを1日1つメモする。たまったメモから1つえらんで、図書館やネットで調べる。' }
  ];
  var F = [
    { k: 'keizai', l: '経済・経営・商', b: '地元の店か会社1つに、「値段の決め方」と「お客さんの集め方」を取材する。', q: '{x}に、人はなぜお金や時間を払うのか？', g: [['/gakubu/keizai', '経済学部'], ['/gakubu/keiei', '経営学部']] },
    { k: 'hou', l: '法・政治', b: '市議会を1回傍聴するか、自治体のパブリックコメント（意見募集）を1つ読み、自分の意見を書いてみる。', q: '{x}をめぐって、どんなルールが必要か？', g: [['/gakubu/hou', '法学部'], ['/gakubu/seiji', '政治学']] },
    { k: 'kokusai', l: '国際・外国語', b: '地域の外国人住民向けの案内（ごみ出し・防災など）を集め、わかりにくいところを探す。', q: '{x}は、国や言葉がちがうと、受け取られ方がどう変わるか？', g: [['/gakubu/kokusai', '国際系'], ['/gakubu/gaikokugo', '外国語学部']] },
    { k: 'kyoiku', l: '教育・心理・福祉', b: '学童・子ども食堂・図書館などのボランティアに月2回入り、気づいたことを記録する。', q: '{x}は、子どもや人の心にどう影響するか？', g: [['/gakubu/kyoiku', '教育学部'], ['/gakubu/shinri', '心理学部'], ['/gakubu/fukushi', '福祉学部']] },
    { k: 'bun', l: '文学・歴史・社会・メディア', b: '地元の資料館か、図書館の郷土資料で、テーマを1つ決めて調べる。', q: '{x}は、時代や社会をどう映しているか？', g: [['/gakubu/bun', '文学部'], ['/gakubu/shakai', '社会学部'], ['/gakubu/media', 'メディア系']] },
    { k: 'rikei', l: '理系・情報・環境', b: '身近な現象を1つえらび、自分で測る・数える実験をして、記録をとる。', q: '{x}を、データで見ると何がわかるか？', g: [['/gakubu/riko', '理工学部'], ['/gakubu/ds', 'データサイエンス'], ['/gakubu/kankyo', '環境系']] },
    { k: 'mada', l: 'まだ決まっていない', b: 'ちがう分野の大学の模擬講義やオープンキャンパスを2つ受け、それぞれ質問を1つしてくる。', q: '{x}を、学問として研究している人はいるか？', g: [['/shindan', 'あなたにぴったり学部診断']] }
  ];
  var root = document.getElementById('ss'), out = document.getElementById('ss-out');
  if (!root) return;
  var sel = { a: null, f: null };
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function chips(q, list) {
    var box = root.querySelector('[data-q="' + q + '"]');
    list.forEach(function (o) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = o.l; b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', function () {
        sel[q] = o;
        [].forEach.call(box.children, function (c) { c.setAttribute('aria-pressed', c === b ? 'true' : 'false'); });
        show(q);
      });
      box.appendChild(b);
    });
  }
  function show(from) {
    if (!sel.a || !sel.f) return;
    var a = sel.a, f = sel.f, q = f.q.replace('{x}', a.x);
    out.innerHTML =
      '<p class="ss-k">実績の種・3か月プラン</p>' +
      '<h3>' + esc(a.l) + ' × ' + esc(f.l) + '<br>の種は、この3つ。</h3>' +
      '<ol class="ss-paper">' +
      '<li><span>1か月目</span><div><b>好きなことから</b>' + esc(a.a) + '</div></li>' +
      '<li><span>2か月目</span><div><b>学部の方向から</b>' + esc(f.b) + '</div></li>' +
      '<li><span>3か月目</span><div><b>2つをつなぐ問い</b><mark>「' + esc(q) + '」</mark>を自分の問いにして、学校の探究の時間や、大学が主催するコンテストで発表する。</div></li>' +
      '</ol>' +
      '<p class="ss-oya"><b>親の役割</b>：どれをやるかは本人にえらばせる。終わるたびに「何がわかった？」とだけ聞き、答えをメモに残してもらう。</p>' +
      '<p class="ss-go">この方向の学部を読む：' + f.g.map(function (g) { return '<a href="' + g[0] + '">' + esc(g[1]) + '</a>'; }).join('　') + '</p>';
    out.hidden = false;
    if (from === 'f' || from === 'a') {
      var r = out.getBoundingClientRect();
      if (r.top > innerHeight * .75) out.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    try { if (window.gtag) gtag('event', 'tane_result', { a: a.k, f: f.k }); } catch (e) {}
  }
  chips('a', A); chips('f', F);
})();
