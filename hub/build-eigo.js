// 英語資格の道具 /eigo-shikaku を作る。
//   node hub/build-eigo.js      何度流しても同じ結果。データは hub/eigo-data.js、動きは /eigo.js、見た目は /eigo.css
// 読み込み番号（EV）は、eigo.js・eigo.css・eigo-data.js のどれかを変えたら上げる。
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(R, f), 'utf8');
const EV = 'e1', ORG = 'https://nennainyushi.com', SITE = '年内入試攻略まるごとゼミ', URL_ = '/eigo-shikaku', DATE = '2026-12-24', DJ = '2026年12月24日';
const BASE = rd('joken/hyotei-35.html'), D = require('./eigo-data.js');
global.window = {}; require('../daigaku/list.js'); const UNI = {}; window.NZ_DG.forEach(d => { UNI[d.s] = d; });
const cut = (a, b) => { const x = BASE.indexOf(a), y = BASE.indexOf(b, x); if (x < 0 || y < 0) throw Error('部品が見つからない: ' + a); return BASE.slice(x, y + b.length); };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

const rows = D.map(d => { const u = UNI[d.s]; if (!u) throw Error('大学別ページがない: ' + d.s); return { ...d, u: u.u, r: u.r, y: u.y }; });
const KOKU = new Set('hokudai-frontier aomori-pu-suisen iwate-sougou fukushima-sougou ibaraki-suisen tmu-suisen tufs-suisen ycu-sougou aichi-pu-suisen shizuoka-suisen osaka-sougou kobe-suisen hyogo-suisen hiroshima-sougou eikei-sougou kitakyu-suisen tsuru-suisen aiu-sougou ochanomizu-sougou kanazawa-suisen'.split(' '));
const nUni = new Set(rows.map(r => r.u)).size, nEx = rows.length;
fs.writeFileSync(path.join(R, 'eigo.data.js'), '// 英語資格の道具のデータ（hub/build-eigo.js が hub/eigo-data.js から作る。手で直さない）\nwindow.NZ_EIGO=' + JSON.stringify(rows.map(({ r, y, ...d }) => d)) + ';\n');

// 一覧の表に出す言葉
const n1 = v => Number.isInteger(v) ? v + '.0' : String(v);
const eText = e => e.split('|').map(a => a.split('&').map(t => {
  let m = t.match(/^合格(.+)$/); if (m) return m[1] + (m[1] === '1級' ? '' : '以上') + 'に合格';
  m = t.match(/^CSE(\d+)(?:@(.+))?$/); if (m) return 'CSE ' + m[1] + (m[2] ? `（${m[2]}以上を受験）` : '');
  return 'CEFR ' + t;
}).join('＋')).join(' か ');
const cText = c => [
  c.e && '英検 ' + eText(c.e), c.g && 'GTEC ' + c.g, c.i && 'IELTS ' + n1(c.i), c.t && 'TEAP ' + c.t,
  c.f && 'TOEFL iBT ' + (c.f[0] ? n1(c.f[0]) + (c.f[1] ? `（前の点数 ${c.f[1]}）` : '') : `前の点数 ${c.f[1]}`),
  c.r && 'TOEIC L&R ' + c.r, c.y && `TOEIC L&R ${c.y[0]}とS&W ${c.y[1]}`, c.x && `TOEIC L&R＋S&W ${c.x}`, c.w && `TOEIC L&R＋S&W×2.5 ${c.w}`, c.k && 'ケンブリッジ ' + c.k,
].filter(Boolean).join('、');
const li = d => `<li><a href="/daigaku/${d.s}"><b>${esc(d.u)}</b> ${esc(d.m)}</a><p>${esc(d.c ? cText(d.c) : 'スコアを提出（点数の基準なし）。' + d.q)}</p>${[d.h && 'ほかに ' + d.h, d.o && '英語の代わりに ' + d.o, d.d && d.d + 'の試験', d.n, d.v === 0 && '要項で確認'].filter(Boolean).length ? `<small>${esc([d.h && 'ほかに ' + d.h, d.o && '英語の代わりに ' + d.o, d.d && d.d + 'の試験', d.n, d.v === 0 && '要項で確認'].filter(Boolean).join('／'))}</small>` : ''}</li>`;
const G = [['国公立大学', r => KOKU.has(r.s)], ['関東の私立大学', r => !KOKU.has(r.s) && r.r === '関東'], ['中部・関西の私立大学', r => !KOKU.has(r.s) && r.r !== '関東']];
const LIST = G.map(([t, f]) => { const a = rows.filter(f); return `<details class="el-g"><summary>${t}<small>${a.length}件</small></summary><ul>${a.map(li).join('')}</ul></details>`; }).join('\n');

const T = `英語資格の換算と出願チェック｜英検・TOEFL・IELTS・TEAPのスコアで出せる大学がわかる｜${SITE}`;
const DS = `英検・GTEC・TEAP・IELTS・TOEFL iBT・TOEIC・ケンブリッジの級やスコアを入れると、ほかの試験での目安と、出願の基準に届く総合型選抜・学校推薦型選抜がわかる無料の道具です。${nUni}大学・${nEx}の入試の基準を、2027年度の要項から入れています。`;
const FAQ = [
  ['英検2級は、TOEFLやIELTSだと何点くらいですか？', '文部科学省の対照表では、英検2級はCEFRのB1に入ります。同じB1は、IELTSなら4.0〜5.0、TOEFL iBTなら42〜71（2026年1月21日からの新しい点数では3.0〜3.5）、TEAPなら225〜308、GTECなら930〜1179です。点数がぴったり同じという意味ではなく、同じ幅に入るという目安です。'],
  ['英検は、合格していなくてもCSEスコアで出願できますか？', '大学によります。「CSE 1950以上（合否は問わない）」のように点数だけで見る大学と、「2級以上に合格」と書いて合格を求める大学があります。学習院大学のように、合格とCSEスコアの両方が要る入試もあります。'],
  ['TOEFL iBTの点数が2つあるのは、なぜですか？', '2026年1月21日の試験から、点数のつけ方が0〜120から1〜6に変わりました。要項には、受けた日に合わせて2つの基準が書かれています。この道具でも、受けた日で切り替えられます。'],
  ['英語のスコアは、いつ受けたものまで使えますか？', '出願の2年前くらいまでを区切りにする大学が多くあります。たとえば東洋大学のAO型推薦は、2024年10月以降に受けたものが対象でした（2027年度）。大学ごとに違うので、要項の日付を確かめてください。'],
  ['TOEICのL&Rだけでも、出願できますか？', 'L&Rだけの基準がある入試もあれば、S&Wも受けた4技能のスコアが必要な入試もあります。道具でS&Wを「なし」にすると、L&Rだけで届く入試が出ます。'],
];
const ld = { '@context': 'https://schema.org', '@graph': [
  { '@type': 'WebApplication', '@id': `${ORG}${URL_}#app`, name: '英語資格の換算と出願チェック', description: DS, url: ORG + URL_, inLanguage: 'ja', applicationCategory: 'EducationalApplication', operatingSystem: 'All', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'JPY' }, image: `${ORG}/og/share/eigo-shikaku.jpg`, datePublished: DATE, dateModified: DATE,
    author: { '@type': 'Person', '@id': ORG + '/about#person', name: '総合型選抜9年選手', url: ORG + '/about' }, publisher: { '@type': 'Organization', '@id': ORG + '/#org', name: SITE, url: ORG + '/' } },
  { '@type': 'FAQPage', '@id': `${ORG}${URL_}#faq`, mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  { '@type': 'BreadcrumbList', itemListElement: [['トップ', '/'], ['総合型選抜とは', '/sogo'], ['英語資格の換算と出願チェック', URL_]].map(([n, u], k) => ({ '@type': 'ListItem', position: k + 1, name: n, item: ORG + u })) },
] };
const IMG = `${ORG}/og/share/eigo-shikaku.jpg`;
const btn = (a, n) => a.map(([k, l]) => `<button type="button" data-${n}="${k}" aria-pressed="false">${l}</button>`).join('');
const rng = (id, l) => `<div class="ek-v" id="${id}"><p>${l}</p><div class="ek-r"><button type="button" data-d="-1" aria-label="${l}を下げる">−</button><input type="range" aria-label="${l}"><button type="button" data-d="1" aria-label="${l}を上げる">＋</button></div></div>`;
const out = `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${T}</title>
<meta name="description" content="${esc(DS)}">
<link rel="canonical" href="${ORG}${URL_}">
${cut('<meta name="theme-color"', '/a2hs.js?v=3" defer></script>')}
<meta property="og:type" content="article">
<meta property="og:title" content="${T}">
<meta property="og:description" content="${esc(DS)}">
<meta property="og:site_name" content="${SITE}">
<meta property="og:url" content="${ORG}${URL_}">
<meta property="og:image" content="${IMG}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="ja_JP">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${IMG}">
${cut('<link rel="preconnect" href="https://fonts.googleapis.com">', '/nzh.css?v=6">')}
<link rel="stylesheet" href="/eigo.css?v=${EV}">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body style="--c1:#1f8f8a;--c2:#8fd8b4;--c3:#5a6fe0;--c4:#b05fc9">
${cut('<header class="nzh">', '</header>')}
<main class="page">
<nav class="crumb" aria-label="パンくずリスト"><a href="/">トップ</a><span>/</span><a href="/sogo">総合型選抜とは</a><span>/</span>英語資格の換算と出願チェック</nav>

<section class="ek" id="ek" aria-labelledby="h" data-clarity-mask="true">
  <h1 id="h">英語資格の換算と、出願チェック</h1>
  <p class="ek-l">持っている級やスコアで、出せる入試がわかる。</p>
  <div class="ek-a"><output class="ek-n" id="ek-n" aria-live="polite">2級</output><p class="ek-w" id="ek-w"></p></div>
  <div class="ek-q">
    <div class="ek-t" id="ek-t" role="group" aria-label="試験">${btn([['e', '英検'], ['g', 'GTEC'], ['t', 'TEAP'], ['i', 'IELTS'], ['f', 'TOEFL'], ['r', 'TOEIC'], ['k', 'ケンブリッジ']], 't')}</div>
    <div id="ek-e">
      <div class="ek-k" id="ek-k" role="group" aria-label="受けた級">${btn([[1, '3級'], [2, '準2級'], [3, '準2級<small>プラス</small>'], [4, '2級'], [5, '準1級'], [6, '1級']], 'k')}</div>
      <div class="ek-s" id="ek-p" role="group" aria-label="合格したか">${btn([[1, '合格した'], [0, '合格していない']], 'p')}</div>
      <label class="ek-c"><span>CSEスコア<small>わかる人だけ</small></span><input id="ek-c" type="text" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="1980"></label>
    </div>
    <div id="ek-o" hidden>
      <div class="ek-s" id="ek-f" role="group" aria-label="受けた日">${btn([[0, '2026年1月21日から'], [1, 'それより前']], 'f')}</div>
      ${rng('ek-1', 'スコア')}
      ${rng('ek-2', 'S&amp;W')}
    </div>
  </div>
</section>

<section class="er" aria-labelledby="er-h" data-clarity-mask="true">
  <h2 id="er-h"><mark id="er-n">英検2級</mark>で、<br>出願できる入試。</h2>
  <div class="er-f"><button type="button" id="er-f" aria-pressed="false"><span>評定などの条件がない入試だけ</span></button></div>
  <div id="er-l"><p class="small">下の「入試ごとの英語の基準」に、すべての入試の数字があります。</p></div>
  <p class="small">各大学の2027年度の要項で確かめた出願の基準と照らし合わせています。「要項で確認」と書いた入試は、公式の本文をこちらで読めていないものです。数字は年度で変わるので、出す前に必ず最新の要項を見てください。</p>
  <p class="er-x">評定平均と英検の級から、大学を広く探すなら → <a href="/erabu#ck">出願できる大学チェック</a></p>
</section>

<section class="er" aria-labelledby="er-g" data-clarity-mask="true">
  <h2 id="er-g">ほかの試験なら、<br>だいたいこのくらい。</h2>
  <div id="er-c"></div>
  <p class="small">CEFR（英語の力を6段階で表す国際的なものさし）で同じ段階に入る点数の幅です。</p>
</section>

${cut('<link rel="stylesheet" href="/lc.css', '</aside>')}

<section class="ch" id="c1"><p class="no"><b>01</b></p><h2>7つの試験の、<br>対照表。</h2>
<p class="lead">大学が「英検2級相当」と書くときのもとになっているのが、文部科学省の対照表です。</p>
<div class="tw ek-tb"><table><thead><tr><th></th><th>A2</th><th>B1</th><th>B2</th><th>C1</th></tr></thead><tbody>
<tr><th>英検</th><td>準2級<br>準2級プラス</td><td>2級</td><td>準1級</td><td>1級</td></tr>
<tr><th>CSE</th><td>1700〜</td><td>1950〜</td><td>2300〜</td><td>2600〜</td></tr>
<tr><th>GTEC</th><td>680〜</td><td>930〜</td><td>1180〜</td><td>1350〜</td></tr>
<tr><th>TEAP</th><td>135〜</td><td>225〜</td><td>309〜</td><td>375〜</td></tr>
<tr><th>IELTS</th><td>―</td><td>4.0〜</td><td>5.5〜</td><td>7.0〜</td></tr>
<tr><th>TOEFL iBT<small>1〜6</small></th><td>2.0〜</td><td>3.0〜</td><td>4.0〜</td><td>5.0〜</td></tr>
<tr><th>TOEFL iBT<small>0〜120</small></th><td>―</td><td>42〜</td><td>72〜</td><td>95〜</td></tr>
<tr><th>TOEIC<small>L&amp;R＋S&amp;W×2.5</small></th><td>625〜</td><td>1150〜</td><td>1560〜</td><td>1845〜</td></tr>
<tr><th>ケンブリッジ</th><td>120〜</td><td>140〜</td><td>160〜</td><td>180〜</td></tr></tbody></table></div>
<p class="small">GTECと新しいTOEFL iBTの点数は、各大学の2027年度の要項に載っている新しい対照表の数字です。前の対照表では、GTECのB1は960からでした。</p>
<h3>英検は、受けた級で上限がある</h3><p>2級を受けてCSEが2300を超えても、B2にはなりません。B2になるのは、準1級か1級を受けた人だけです。準1級に落ちた人は、CSEが1980以上ならB1に入ります。</p>
</section>

<section class="ch" id="c2"><p class="no"><b>02</b></p><h2>同じB1でも、<br>大学の基準は<wbr>ずれている。</h2>
<p class="lead">対照表は目安です。<mark>出せるかどうかを決めるのは、大学ごとの数字</mark>です。</p>
<h3>愛知大学 国際コミュニケーション学部</h3><p>IELTSは4.0でよいのに、TEAPは250、TOEFL iBTは48が必要です。対照表のB1の下限（225と42）では届きません。</p>
<h3>同志社大学 商学部のAO</h3><p>TEAP・TOEFL・IELTS・TOEICで出せますが、英検は使えません。1級を持っていても、別の試験が要ります。</p>
<h3>学習院大学 経済学部の推薦</h3><p>英検は、2級の合格とCSE 1980以上の両方が必要です。点数だけ、合格だけでは出せません。</p>
<p>持っている試験で届かなくても、別の試験なら届くことがあります。志望校の基準を試験ごとに見くらべてから、次に受ける試験を決めてください。</p>
</section>

<section class="ch" id="c3"><p class="no"><b>03</b></p><h2>出す前に、<br>ここを確かめる。</h2>
<h3>受けた時期</h3><p>出願から2年以内としている大学が多く、英検だけは時期を問わない大学もあります。高1で取ったスコアは、日付を見てください。</p>
<h3>使えない受け方</h3><p>自宅で受けるTOEFL iBT Home EditionやIELTS Online、学校で受けるTOEIC IPは、使えない大学が多くあります。TOEFLのMyBestスコアや、IELTSの1技能だけの受け直しも、認めない大学が目立ちます。</p>
<h3>証明書の種類</h3><p>GTECは「オフィシャルスコア」の証明書を求められます。学校で配られる成績表では出せない大学があるので、早めに申し込んでください。</p>
<h3>TOEICの足し方</h3><p>L&amp;RとS&amp;Wをそのまま足す大学と、S&amp;Wを2.5倍して足す大学があります。この道具は、大学ごとの足し方で計算しています。</p>
</section>

<section class="ch" id="c4"><p class="no"><b>04</b></p><h2>入試ごとの、<br>英語の基準。</h2>
<p class="lead">${nUni}大学・${nEx}の入試の数字です。どれか1つの試験で届けば、英語の条件を満たします。</p>
${LIST}
<p class="small">TOEFL iBTは、2026年1月21日からの新しい点数を先に書いています。「前の点数」は0〜120の点数です。独検・仏検などほかの言語の検定や、国連英検・Duolingoが使える入試もあります。英検の級だけで見くらべるなら → <a href="/eiken">総合型選抜の英検の基準一覧</a></p>
</section>

<section class="ch" id="faq"><p class="no"><b>Q</b></p><h2>よくある質問</h2><div class="faq">
${FAQ.map(([q, a]) => `<details><summary>${q}</summary><p>${esc(a)}</p></details>`).join('\n')}
</div></section>

${cut('<link rel="stylesheet" href="/gift7.css', '</section>')}

<section class="srcs" aria-labelledby="src-h"><h2 id="src-h">出典</h2><ul>
<li><a href="https://www.mext.go.jp/content/000024909.pdf" target="_blank" rel="noopener">各資格・検定試験とCEFRとの対照表（文部科学省、平成30年3月。平成30年8月28日の資料より）</a></li>
<li><a href="https://www.kwansei.ac.jp/admissions/assets/english_scores_20260410.pdf" target="_blank" rel="noopener">2027年度入試 本学が指定する英語資格・検定試験のスコアについて（関西学院大学、2026年4月）</a></li>
<li>広島大学 令和9年度 入学者選抜の要項、順天堂大学 国際教養学部 2027年度 学生募集要項、東京外国語大学 2027年度 学校推薦型選抜の要項に載っている対照表</li>
<li><a href="https://www.mext.go.jp/content/20191224-mxt_daigakuc02-000003538_2.pdf" target="_blank" rel="noopener">資格・検定試験を活用した英語4技能評価について（中央教育審議会の答申の別添資料）</a>（TOEIC L&amp;Rだけの目安）</li>
</ul>
<p>入試ごとの基準は、各大学の2027年度の要項から書いています。要項へのリンクは、それぞれの大学別ページの出典にあります。このページは受験指導のためにまとめたもので、大学や試験団体の公式の資料ではありません。</p></section>
${cut('<aside class="nza"', '</aside>').replace(/<time datetime="[^"]*">[^<]*<\/time>/g, `<time datetime="${DATE}">${DJ}</time>`)}
</main>
<footer>英語資格の換算と出願チェック<br>監修｜総合型選抜9年選手${BASE.slice(BASE.indexOf('<nav class="sitelinks"')).replace('<script src="/t.js', `<script src="/eigo.data.js?v=${EV}" defer></script>\n<script src="/eigo.js?v=${EV}" defer></script>\n<script src="/t.js`)}`;
fs.writeFileSync(path.join(R, 'eigo-shikaku.html'), out);
console.log('eigo-shikaku.html', out.length, nUni + '大学', nEx + '件');
