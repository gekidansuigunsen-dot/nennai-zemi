// 活動実績の棚卸しシート /jisseki-sheet を作る。  node hub/build-tana.js   何度流しても同じ結果
// 動きは /jisseki-sheet.js、見た目は /jisseki-sheet.css。どちらかを変えたら KV を上げる。
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(R, f), 'utf8');
const KV = 'ts2', ORG = 'https://nennainyushi.com', SITE = '年内入試攻略まるごとゼミ', DATE = '2026-12-24', DJ = '2026年12月24日';
const url = '/jisseki-sheet', name = '活動実績の棚卸しシート', IMG = `${ORG}/og/share/jisseki-sheet.jpg`;
const T = `活動実績の棚卸しシート｜活動報告書に書ける材料が一覧になる無料ツール｜${SITE}`;
const D = '高校でしてきたことを押して、質問に答えていくと、活動報告書に書ける材料が一覧になります。部活・探究・ボランティアから、読書や家のことまで18種類。書いた内容は自分の端末の中だけに残り、コピーや印刷もできます。無料・登録なし。';
const BASE = rd('joken/hyotei-35.html');
const cut = (a, b) => { const x = BASE.indexOf(a), y = BASE.indexOf(b, x); if (x < 0 || y < 0) throw Error('部品が見つからない: ' + a); return BASE.slice(x, y + b.length); };
const PICK = [
  ['学校で', [['tankyu', '探究の時間'], ['happyo', '授業の発表'], ['bukatsu', '部活動'], ['seito', '生徒会'], ['gyoji', '学校行事'], ['kakari', '係・委員']]],
  ['学校の外で', [['vol', 'ボランティア'], ['taikai', '大会・賞'], ['ryugaku', '留学・海外'], ['mogi', '模擬講義'], ['chiiki', '地域の活動'], ['baito', 'アルバイト']]],
  ['ひとりで、家で', [['dokugaku', '読書・独学'], ['narai', '習い事'], ['mono', 'ものづくり'], ['sosaku', '発信・創作'], ['ie', '家のこと'], ['shikaku', '資格・検定']]],
];
const FAQ = [
  ['書いた内容は、どこかに送られますか？', '送られません。書いた内容は、いま使っている端末のブラウザの中にだけ保存されます。別の端末では開けないので、残しておきたいときはコピーか印刷をしてください。学校や図書館など、ほかの人も使う端末では、最後に「ぜんぶ消す」を押してください。'],
  ['大会の入賞や表彰がなくても、書くことはありますか？', 'あります。国の活動報告書の参考様式には、総合的な探究の時間や部活動、生徒会活動で取り組んだ課題研究などを書く欄があります。大事なのは賞の有無より、何に疑問を持ち、どう動き、その結果どう考えたのかを話せることです。'],
  ['アルバイトや家のことも、活動報告書に書けますか？', '大学の様式によります。国の参考様式で学校の外の活動の例に挙がっているのは、ボランティア活動、大会・コンクール、留学・海外経験などです。書ける欄があるかを、志望校の様式と募集要項で確かめてください。欄がなくても、志望理由書や面接で話す材料になることがあります。'],
  ['シートの文章を、そのまま活動報告書に使えますか？', 'そのままではなく、材料として使ってください。活動報告書は、欄の分け方も字数も大学ごとに違います。志望校の様式に合わせて、選んで書き直します。'],
];
const ld = { '@context': 'https://schema.org', '@graph': [
  { '@type': 'WebApplication', '@id': `${ORG}${url}#main`, name, description: D, url: ORG + url, inLanguage: 'ja', isAccessibleForFree: true, image: IMG, applicationCategory: 'EducationalApplication', operatingSystem: 'All', offers: { '@type': 'Offer', price: '0', priceCurrency: 'JPY' }, datePublished: DATE, dateModified: DATE,
    author: { '@type': 'Person', '@id': ORG + '/about#person', name: '総合型選抜9年選手', url: ORG + '/about' }, publisher: { '@type': 'Organization', '@id': ORG + '/#org', name: SITE, url: ORG + '/' } },
  { '@type': 'FAQPage', '@id': `${ORG}${url}#faq`, mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  { '@type': 'BreadcrumbList', itemListElement: [['トップ', '/'], ['総合型選抜とは', '/sogo'], [name, url]].map(([n, u], k) => ({ '@type': 'ListItem', position: k + 1, name: n, item: ORG + u })) },
] };
const row = (t, d) => `<div><dt>${t}</dt><dd>${d}</dd></div>`;
fs.writeFileSync(path.join(R, 'jisseki-sheet.html'), `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${T}</title>
<meta name="description" content="${D}">
<link rel="canonical" href="${ORG}${url}">
${cut('<meta name="theme-color"', '/a2hs.js?v=3" defer></script>')}
<meta property="og:type" content="article">
<meta property="og:title" content="${T}">
<meta property="og:description" content="${D}">
<meta property="og:site_name" content="${SITE}">
<meta property="og:url" content="${ORG}${url}">
<meta property="og:image" content="${IMG}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="ja_JP">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${IMG}">
${cut('<link rel="preconnect" href="https://fonts.googleapis.com">', '/nzh.css?v=6">')}
<link rel="stylesheet" href="/jisseki-sheet.css?v=${KV}">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body style="--c1:#66752a;--c2:#a87a22;--c3:#b85c34;--c4:#2f7455">
${cut('<header class="nzh">', '</header>')}
<main class="page">
<nav class="crumb" aria-label="パンくずリスト"><a href="/">トップ</a><span>/</span><a href="/sogo">総合型選抜とは</a><span>/</span>${name}</nav>

<section class="ts note" id="ts" aria-labelledby="h" data-clarity-mask="true">
  <h1 id="h">${name}</h1>
  <div data-m="pick">
    <p class="ts-l">質問に答えると、活動報告書の材料が並びます。</p>
    <div class="ts-a"><output class="ts-n" aria-live="polite"><span id="ts-n">0</span><small>個</small></output><p class="ts-w"><b id="ts-wb">まずは思い出す</b><span id="ts-ws">したことがあるものを押す</span></p></div>
  </div>
  <div data-m="ask" class="ts-v" hidden><p class="g"><span id="ts-g"></span><span id="ts-c"></span></p><h2 class="ts-o" id="ts-o" tabindex="-1"></h2><p class="ts-m" id="ts-m"></p></div>
  <div data-m="done" class="ts-v" hidden><h2 class="ts-o" id="ts-dt" tabindex="-1"></h2><p class="ts-m" id="ts-dm"></p></div>
  <div class="ts-q">
    <div data-m="pick">
${PICK.map(([g, ks]) => `      <p class="ts-g">${g}</p><div class="ts-k" role="group" aria-label="${g}">${ks.map(([k, n]) => `<button type="button" data-k="${k}" aria-pressed="false">${n}</button>`).join('')}</div>`).join('\n')}
      <button type="button" class="ts-go" id="ts-start" disabled>1つ押すと、始められます</button>
    </div>
    <div data-m="ask" hidden>
      <div id="ts-in"></div>
      <button type="button" class="ts-go" id="ts-nx">つぎの問いへ</button>
      <div class="ts-b"><button type="button" id="ts-bk">前の問いへ</button><button type="button" id="ts-st">ここまででシートを見る</button></div>
    </div>
    <div data-m="done" hidden>
      <button type="button" class="ts-go" id="ts-dn" style="margin-top:0">つぎ</button>
      <button type="button" class="ts-go w" id="ts-ds">シートを見る</button>
      <div class="ts-b"><button type="button" id="ts-da">同じ種類をもう1つ</button><button type="button" id="ts-dp">材料えらびへ戻る</button></div>
    </div>
    <p class="ts-h">書いたことは、この端末の中にだけ残ります。サーバーには送りません。</p>
    <p class="ts-h" id="ts-ng" hidden>この端末では保存ができません。ページを閉じる前に、シートをコピーしてください。</p>
  </div>
</section>

<section class="ts-s note" id="ts-s" aria-labelledby="ts-h" data-clarity-mask="true">
  <h2 id="ts-h">できあがりの例</h2>
  <p class="d" id="ts-d">あなたが材料を押すと、ここがあなたのシートに変わります。下は、このサイトで作った記入例です。</p>
  <div id="ts-list"><h3>課題研究など</h3><article class="ts-r ok"><p class="u">探究の時間　高2の5月〜高2の11月</p><h4><span>地元の観光地に人が増えない理由を調べた</span></h4><dl>${row('気になったこと', '桜の時期だけ混んで、ほかの月は静かなのはなぜか')}${row('自分がしたこと', '市の観光客数を月ごとの表にして、商店街の人5人に話を聞いた')}${row('わかったこと', '駅からのバスが1時間に1本しかない。最初は「宣伝が足りない」と思っていたが、違った')}${row('次に知りたい', '交通が変わると、町を歩く人はどう変わるのか')}</dl><p class="m">残っているもの：原稿・レポート、データ・記録</p></article><h3>資格・検定</h3><article class="ts-r"><p class="u">資格・検定　高2の10月</p><h4><span>英検2級</span></h4><p class="m">残っているもの：賞状・合格証</p></article></div>
  <div id="ts-tools" hidden>
    <div class="ts-e"><button type="button" id="ts-cp">ぜんぶコピー</button><button type="button" id="ts-pr">印刷・PDF</button></div>
    <p class="ts-i" id="ts-i" role="status"></p>
    <button type="button" class="ts-f" id="ts-rm">この端末からぜんぶ消す</button>
  </div>
</section>

<a class="ts-x" href="https://lin.ee/QtevyPN" target="_blank" rel="noopener"><b>材料が並んだら、<br>次は志望理由書。</b><span>無料特典の「志望理由書ワークシート」は、LINEの友だち追加で受け取れます。</span><em>LINEで受け取る（無料）</em></a>

<section class="ch"><p class="no"><b>01</b></p><h2>並んだ材料は、<br>どこに書く？</h2>
<p class="lead">シートの見出しは、<mark>国の活動報告書の参考様式</mark>に合わせてあります。欄の分け方と字数は大学ごとに違うので、最後は志望校の様式に合わせます。</p>
<div class="tw"><table><thead><tr><th>シートの見出し</th><th>国の参考様式で書くこと</th></tr></thead><tbody>
<tr><th style="min-width:7.6em">課題研究など</th><td>テーマを選んだ理由と、研究の概要・成果</td></tr>
<tr><th>学校の中の<br>活動</th><td>総合的な探究の時間、部活動、生徒会活動などで取り組んだ課題研究など。活動期間も書く</td></tr>
<tr><th>学校の外の<br>活動</th><td>ボランティア活動、大会・コンクール、留学・海外経験など。活動期間も書く</td></tr>
<tr><th>資格・検定</th><td>名称、級やスコア、取得した年月</td></tr></tbody></table></div>
<p>大学ごとの様式の違いは → <a href="/katsudo-hokokusho">活動報告書とは？書き方と、志望理由書との違い</a></p>
</section>

<section class="ch"><p class="no"><b>02</b></p><h2>どの活動を<br>選べばいい？</h2>
<p class="lead">総合型選抜9年選手が生徒に聞くのは、いつも同じことです。<mark>何に疑問を持ち、どう動き、その結果どう考えたのか。</mark></p>
<p>シートで名前に黄色い線が引かれるのは、この3つが書けている活動です。活動の大きさは見ていません。志望理由書と面接では、「疑問 → 行動 → 考えたこと → 大学で学びたいこと」の順につなぎます。</p>
<p>押せるものが少なかった人は → <a href="/jisseki-nashi">活動実績がない人の総合型選抜</a></p>
<p>保護者の方と、これから作る実績を考えるなら → <a href="/kou2-jisseki">高2からの実績づくり</a></p>
<p>材料を志望理由書にするときは → <a href="/gokui/shibou">志望理由書の極意</a></p>
<p>手書きがいいときは、印刷して使うA4のシートもあります → <a href="/sensei">進路指導で配れるプリント</a></p>
</section>

<section class="ch" id="faq"><p class="no"><b>Q</b></p><h2>よくある質問</h2><div class="faq">
${FAQ.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('\n')}
</div></section>

${cut('<link rel="stylesheet" href="/gift7.css', '</section>')}
<section class="srcs" aria-labelledby="src-h"><h2 id="src-h">出典</h2><ul>
<li><a href="https://www.mext.go.jp/content/20260529-mxt_daigakuc02--000010813_1.pdf" target="_blank" rel="noopener">令和９年度大学入学者選抜実施要項（文部科学省、2026年5月27日）</a></li></ul>
<p>シートの見出しと上の表は、実施要項についている活動報告書の参考様式から書いています。質問の中身は、総合型選抜9年選手が生徒にすすめている記録のしかたをもとにしました。記入例と、入力欄の「例」は、このサイトで作ったものです。出願の前には、必ずその年度の募集要項と大学の様式を確認してください。</p></section>
${cut('<aside class="nza"', '</aside>').replace(/<time datetime="[^"]*">[^<]*<\/time>/g, `<time datetime="${DATE}">${DJ}</time>`)}
</main>
<footer>${name}<br>監修｜総合型選抜9年選手${BASE.slice(BASE.indexOf('<nav class="sitelinks"')).replace('<script src="/t.js', `<script src="/jisseki-sheet.js?v=${KV}" defer></script>\n<script src="/t.js`)}`);
console.log(url, 'OK');
