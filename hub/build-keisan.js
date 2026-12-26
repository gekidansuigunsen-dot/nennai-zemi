// 評定平均の計算機 /hyotei-keisan を作る。
//   node hub/build-keisan.js      何度流しても同じ結果。計算の中身は /keisan.js、見た目は /keisan.css
// 読み込み番号（KV）は、keisan.js か keisan.css を変えたら上げる。FV は daigaku/ckf.js（python3 -I hub/build-ckf.py で作る）、SV は share-card.js。check.js・ck.js の番号は index.html から借りる。
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(R, f), 'utf8');
const KV = 'k5', FV = 'f10', SV = 's1', ORG = 'https://nennainyushi.com', SITE = '年内入試攻略まるごとゼミ', URL_ = '/hyotei-keisan', DATE = '2026-12-23', DJ = '2026年12月23日';
const BASE = rd('joken/kisotsu.html'), IDX = rd('index.html');
const cut = (a, b) => { const x = BASE.indexOf(a), y = BASE.indexOf(b, x); if (x < 0 || y < 0) throw Error('部品が見つからない: ' + a); return BASE.slice(x, y + b.length); };
const ver = f => { const m = IDX.match(new RegExp(`${f.replace(/[/.]/g, '\\$&')}\\?v=[\\w-]+`)); if (!m) throw Error('番号が見つからない: ' + f); return m[0]; };
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const T = `評定平均の計算機｜成績を押すだけで計算、その評定で出せる大学までわかる｜${SITE}`;
const D = '高校の評定平均（全体の学習成績の状況）を計算する無料の道具です。成績表の5〜1を順に押すだけで、小数第2位を四捨五入した評定平均と、その評定で出願できる総合型選抜・学校推薦型選抜がすぐに出ます。計算のしかたと、いつまでの成績が入るかも解説。';
const FAQ = [
  ['評定平均は、どうやって計算しますか？', '高校で受けたすべての科目の評定（5〜1）を足して、評定の数で割り、小数第2位を四捨五入します。たとえば評定の合計が120、評定の数が31なら、120÷31＝3.87…で、評定平均は3.9です。'],
  ['評定平均には、いつまでの成績が入りますか？', '高1と高2は学年末の評定、高3は出願までに学校が出した評定が入ります。秋に出願する総合型選抜や学校推薦型選抜では、ふつう高3の1学期（前期）までです。'],
  ['音楽や体育、家庭科も入りますか？', '入ります。5〜1の評定がついた科目は、どれも同じ1科目として数えます。保健体育のように何年も続く科目は、学年ごとに1科目として数えます。'],
  ['評定平均3.45は、3.5になりますか？', 'なります。小数第2位を四捨五入するので、3.45は3.5、3.44は3.4です。出願資格が3.5以上なら、3.45から届きます。'],
  ['成績が10段階の学校は、どうしますか？', '調査書には5段階に直した評定が書かれます。直し方は学校ごとに違うので、担任か進路の先生に「5段階だといくつですか」と聞いてから入れてください。'],
];
const YR = [1, 2, 3].map(y => `<button type="button" data-y="${y}" aria-pressed="${y === 1}">高${y}<small></small></button>`).join('');
const SUB = ['国語', '地歴', '公民', '数学', '理科', '保健体育', '芸術', '外国語', '家庭', '情報', '専門など'].map((s, i) => `<button type="button" data-s="${i}"><span>${s}</span></button>`).join('');
const KEY = [5, 4, 3, 2, 1].map(v => `<button type="button" data-v="${v}" aria-label="評定${v}を入れる">${v}<small></small></button>`).join('');
const EL = ['なし', '3級', '準2級', '2級', '準1級', '1級'].map((l, i) => `<button type="button" data-e="${i}"><span>${l}</span></button>`).join('');
const ld = { '@context': 'https://schema.org', '@graph': [
  { '@type': 'WebApplication', '@id': `${ORG}${URL_}#app`, name: '評定平均の計算機', description: D, url: ORG + URL_, inLanguage: 'ja', applicationCategory: 'EducationalApplication', operatingSystem: 'All', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'JPY' }, image: `${ORG}/og/share/keisan.jpg`, datePublished: DATE, dateModified: DATE,
    author: { '@type': 'Person', '@id': ORG + '/about#person', name: '総合型選抜9年選手', url: ORG + '/about' }, publisher: { '@type': 'Organization', '@id': ORG + '/#org', name: SITE, url: ORG + '/' } },
  { '@type': 'FAQPage', '@id': `${ORG}${URL_}#faq`, mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  { '@type': 'BreadcrumbList', itemListElement: [['トップ', '/'], ['総合型選抜とは', '/sogo'], ['評定平均の計算機', URL_]].map(([n, u], k) => ({ '@type': 'ListItem', position: k + 1, name: n, item: ORG + u })) },
] };
const IMG = `${ORG}/og/share/keisan.jpg`;
const out = `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${T}</title>
<meta name="description" content="${esc(D)}">
<link rel="canonical" href="${ORG}${URL_}">
${cut('<meta name="theme-color"', '/a2hs.js?v=3" defer></script>')}
<meta property="og:type" content="article">
<meta property="og:title" content="${T}">
<meta property="og:description" content="${esc(D)}">
<meta property="og:site_name" content="${SITE}">
<meta property="og:url" content="${ORG}${URL_}">
<meta property="og:image" content="${IMG}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="ja_JP">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${IMG}">
${cut('<link rel="preconnect" href="https://fonts.googleapis.com">', '/nzh.css?v=6">')}
<link rel="stylesheet" href="/keisan.css?v=${KV}">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body style="--c1:#ff7a59;--c2:#ffd36b;--c3:#ff6fa3;--c4:#7a8bff">
${cut('<header class="nzh">', '</header>')}
<main class="page">
<nav class="crumb" aria-label="パンくずリスト"><a href="/">トップ</a><span>/</span><a href="/sogo">総合型選抜とは</a><span>/</span>評定平均の計算機</nav>

<section class="hk" id="hk" aria-labelledby="h" data-clarity-mask="true"><div class="hk-p">
  <h1 id="h">評定平均の計算機</h1>
  <p class="hk-l">成績表を見ながら、科目の数だけ押す。</p>
  <div class="hk-a"><output class="hk-n" id="hk-n" aria-live="polite" aria-label="評定平均">3.8</output><p class="hk-w" id="hk-w"></p></div>
  <div class="hk-q">
  <div class="hk-y" id="hk-y" role="group" aria-label="学年">${YR}</div>
  <p class="hk-h" id="hk-h">学年末の評定を。途中なら最新のものを。</p>
  <div class="hk-s" id="hk-s" role="group" aria-label="教科" hidden>${SUB}</div>
  <div class="hk-k" id="hk-k" role="group" aria-label="評定を入れる">${KEY}</div>
  <div class="hk-c" id="hk-c"></div>
  <div class="hk-b"><button type="button" class="d" id="hk-d" hidden>1つ消す</button><button type="button" id="hk-m">教科ごとの平均も出す</button><button type="button" id="hk-r" hidden>ぜんぶ消す</button></div>
  <div class="hk-t" id="hk-t"></div>
  </div>
</div></section>
<p class="small" style="margin-top:10px">入れた評定はこの端末に残るので、次に開いたときも続きから使えます。まちがえたら「1つ消す」か、入れた数字を押すと消えます。</p>

<section class="hr" aria-labelledby="hr-h" data-clarity-mask="true">
  <h2 id="hr-h"><mark id="hr-n">その評定</mark>で、<br>出願できる入試。</h2>
  <div class="hr-e" id="hr-e" role="group" aria-label="英検"><span>英検</span>${EL}</div>
  <div class="hr-f" id="hr-f">
    <label class="hr-g"><span>学部</span><select id="hr-ff" aria-label="学部で絞る"><option value="">すべての学部</option></select></label>
    <div class="hr-e" id="hr-fr" role="group" aria-label="地域で絞る"><span>地域</span>${[['', 'すべて'], ['関東', '関東'], ['関西', '関西'], ['中部', '中部'], ['そのほか', 'そのほか']].map(([v, l]) => `<button type="button" data-v="${v}" aria-pressed="${!v}"><span>${l}</span></button>`).join('')}</div>
    <div class="hr-e" id="hr-fk" role="group" aria-label="国公立・私立で絞る"><span>国公立・私立</span>${[['', 'すべて'], ['pub', '国公立'], ['pri', '私立']].map(([v, l]) => `<button type="button" data-v="${v}" aria-pressed="${!v}"><span>${l}</span></button>`).join('')}</div>
  </div>
  <div id="hr-l"></div>
  <button type="button" class="nzc-b" id="hr-c" hidden>この結果を画像にする</button>
  <p class="hr-x" id="hr-j">一覧の表で見くらべたい人は → <a href="/joken/hyotei-30#h35">評定3.5で出せる総合型選抜</a></p>
  <p class="small">大学別ページで要項を確かめた入試の「出願資格」と照らし合わせています。評定は全体の評定平均で見ています。学部は、ページに出てくる学部・学科の名前で分けた目安です。入試の回や方式によって募集しない学部もあります。教科ごとの評定・活動実績・卒業年などの条件と最新の要項は、各大学のページで確かめてください。→ <a href="/hyotei-nashi">評定がなくても受けられる総合型選抜</a></p>
</section>

${cut('<link rel="stylesheet" href="/lc.css', '</aside>')}

<section class="hr" aria-labelledby="hr-g" data-clarity-mask="true">
  <h2 id="hr-g">あと何を取れば、<br>目標に届く？</h2>
  <p class="hr-g"><label>目標 <select id="hr-t" aria-label="目標の評定平均">${[30, 33, 35, 37, 38, 40, 42, 43, 45, 48].map(t => `<option value="${t}"${t === 40 ? ' selected' : ''}>${(t / 10).toFixed(1)}</option>`).join('')}</select></label><label>これから評定がつく科目 <select id="hr-r" aria-label="これから評定がつく科目の数">${[...Array(40)].map((_, i) => `<option${i === 11 ? ' selected' : ''}>${i + 1}</option>`).join('')}</select></label></p>
  <p class="hr-o" id="hr-o" aria-live="polite"></p>
  <p class="small">上の計算機に入れた評定に、これからの評定を足して計算しています。評定そのものの上げ方は → <a href="/giho/hyotei">評定平均をザクザク稼ぐ方法</a></p>
</section>

<section class="ch" id="c1"><p class="no"><b>01</b></p><h2>評定平均の、<br>計算のしかた。</h2>
<p class="lead">すべての科目の評定を足して、評定の数で割る。<mark>小数第2位を四捨五入</mark>する。これだけです。</p>
<p class="hk-f">評定の合計 120 ÷ 評定の数 31<br>＝ 3.87… → <mark>3.9</mark></p>
<p>国が決めた調査書の書き方でも、この計算になっています。調査書では「全体の学習成績の状況」という名前で書かれます。募集要項の「評定平均値」も、ふつうは同じ数字のことです。</p>
<h3>音楽も体育も、同じ1科目</h3><p>単位の数や、受験で使うかどうかは関係ありません。数学Ⅰの4も、家庭基礎の4も、同じ重さで入ります。保健体育のように何年も続く科目は、学年ごとに1つずつ数えます。</p>
<h3>数字の評定がない科目は、入れない</h3><p>総合的な探究の時間など、成績表に5〜1の数字がつかないものは数えません。留学先で取った単位も、計算には入りません。</p>
</section>

<section class="ch" id="c2"><p class="no"><b>02</b></p><h2>いつまでの成績が、<br>入る？</h2>
<p class="lead">高1と高2は学年末の評定。高3は、<mark>出願までに学校が出した評定</mark>です。</p>
<p>秋に出願する総合型選抜や学校推薦型選抜なら、ふつうは高3の1学期（前期）まで。1学期や2学期の評定を全部足すのではなく、終わった学年は学年末の評定を1つだけ入れます。</p>
<p>高1の時点で、もう評定平均は始まっています。上の「目標に届く？」で科目の数を変えると、早いほど動かしやすいことが分かります。</p>
</section>

<section class="ch" id="c3"><p class="no"><b>03</b></p><h2>「概評A」「4.3以上」<br>って何？</h2>
<p>国公立大学の推薦では、評定平均のかわりに「学習成績概評A」と書かれることがあります。評定平均を5つに区切ったもので、Aは4.3以上です。</p>
<div class="tw"><table><thead><tr><th>学習成績概評</th><th>評定平均</th></tr></thead><tbody>
<tr><th>A</th><td>5.0〜4.3</td></tr><tr><th>B</th><td>4.2〜3.5</td></tr><tr><th>C</th><td>3.4〜2.7</td></tr><tr><th>D</th><td>2.6〜1.9</td></tr><tr><th>E</th><td>1.8以下</td></tr></tbody></table></div>
<h3>教科ごとの評定平均を見る大学もある</h3><p>「外国語の評定平均4.0以上」のように、教科を決めて条件にする入試もあります。計算機の「教科ごとの平均も出す」を押すと、教科を選びながら入れられます。計算は同じで、その教科の評定だけを足して割ります。</p>
<p class="small">調査書に書かれる正式な数字は、学校の先生に聞くのが確実です。出願する前に、必ず確かめてください。</p>
</section>

<section class="ch" id="faq"><p class="no"><b>Q</b></p><h2>よくある質問</h2><div class="faq">
${FAQ.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('\n')}
</div></section>

${cut('<link rel="stylesheet" href="/gift7.css', '</section>')}

<section class="srcs" aria-labelledby="src-h"><h2 id="src-h">出典</h2><ul>
<li><a href="https://www.mext.go.jp/content/20260529-mxt_daigakuc02--000010813_1.pdf" target="_blank" rel="noopener">令和９年度大学入学者選抜実施要項（文部科学省）「調査書記入上の注意事項等について」</a></li>
</ul>
<p>大学ごとの出願資格は、このサイトの大学別ページで公式の入学試験要項から確かめたものです。このページは受験指導のためにまとめたもので、大学の公式の資料ではありません。出願の前には、必ずその年度の募集要項を確認してください。</p></section>
${cut('<aside class="nza"', '</aside>').replace(/<time datetime="[^"]*">[^<]*<\/time>/g, `<time datetime="${DATE}">${DJ}</time>`)}
</main>
<footer>評定平均の計算機<br>監修｜総合型選抜9年選手${BASE.slice(BASE.indexOf('<nav class="sitelinks"')).replace('<script src="/t.js', `<script src="${ver('/daigaku/ck.js')}" defer></script>\n<script src="${ver('/daigaku/check.js')}" defer></script>\n<script src="/daigaku/ckf.js?v=${FV}" defer></script>\n<script src="/share-card.js?v=${SV}" defer></script>\n<script src="/keisan.js?v=${KV}" defer></script>\n<script src="/t.js`)}`;
fs.writeFileSync(path.join(R, 'hyotei-keisan.html'), out);
console.log('hyotei-keisan.html', out.length);
