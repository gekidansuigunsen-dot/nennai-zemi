// 小論文の読みもの4ページ（/shoronbun・/shoronbun-genkou・/shoronbun-kango・/keio-shoronbun）を作る（何度流しても同じ結果）。中身は hub/sr-data.js
//   node hub/build-sr.js   そのあと node hub/link-clusters.js && node hub/link-ami.js && python3 .github/scripts/nz_polish.py
// /shoronbun-genkou の道具は genkou.js・genkou.css、4ページ共通の見た目は sr.css
const fs = require('fs'), path = require('path');
const DATA = require('./sr-data.js');
const R = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(R, f), 'utf8');
const ORG = 'https://nennainyushi.com', SITE = '年内入試攻略まるごとゼミ', DATE = '2026-12-28', DJ = '2026年12月28日', SV = 'sr1', GV = 'g1';
const BASE = rd('joken/kisotsu.html');
const cut = (a, b) => { const x = BASE.indexOf(a), y = BASE.indexOf(b, x); if (x < 0 || y < 0) throw Error('部品が見つからない: ' + a); return BASE.slice(x, y + b.length); };
const strip = h => h.replace(/<[^>]+>/g, ''), esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const PERSON = { '@type': 'Person', '@id': ORG + '/about#person', name: '総合型選抜9年選手', url: ORG + '/about' }, PUB = { '@type': 'Organization', '@id': ORG + '/#org', name: SITE, url: ORG + '/' };
const MORE = [['/shoronbun-kakomon', '小論文の過去問 貯蔵庫'], ['/shoronbun-odai', '小論文お題ルーレット'], ['/giho/logic', 'ロジカルシンキングの使い方'], ['/koubo', '公募推薦の対策']].filter(([u]) => fs.existsSync(path.join(R, u + '.html')));

// 原稿用紙の道具。はじめから、わざと間違いを入れた見本を出しておく（消して自分の文章を入れてもらう）
const SAMPLE = `　私は、図書館をもっと夜遅くまで開けるべきだと考える。なので、反対の意見も調べてみました。
市の図書館は、平日の18時に閉まる。部活動や仕事のあとに寄れる人は、とても少ない。
　でも、開ける時間を延ばすと、働く人の負担が増える。だから、週に2日だけ20時まで開け、その日は朝の開館を遅くするといった工夫をして、働く時間の合計を変えずに利用できる人を増やす方法を考えたほうがいいのではないだろうか？`;
const TOOL = `<section class="gk" id="gk" aria-labelledby="gk-h">
  <h2 id="gk-h">原稿用紙に並べて、確かめる</h2>
  <p class="gk-l">文章を入れると、マス目に並びます。いまは間違いの入った見本です。</p>
  <div class="gk-a"><output class="gk-n" aria-live="polite"><span id="gk-n">0</span><small>マス</small></output><p class="gk-w"><b id="gk-p">0割</b><span id="gk-c">空白を除いた文字は0字</span></p></div>
  <div class="gk-q">
    <div class="gk-b" role="group" aria-label="字数の上限">${[400, 600, 800, 1000, 1200].map(n => `<button type="button" data-m="${n}" aria-pressed="${n === 800}">${n}字</button>`).join('')}</div>
    <div class="gk-b t" role="group" aria-label="書く向き"><button type="button" data-v="0" aria-pressed="true">横書き</button><button type="button" data-v="1" aria-pressed="false">縦書き</button></div>
    <label class="gk-t"><span>文章</span><textarea id="gk-t" rows="7" spellcheck="false">${SAMPLE}</textarea></label>
    <div class="gk-o"><label><input type="checkbox" id="gk-2" checked><span>数字と小文字の英語は、1マスに2字</span></label><button type="button" id="gk-x">消して書く</button></div>
    <div class="gk-s" id="gk-s" aria-hidden="true"></div>
    <div id="gk-r" class="gk-r" aria-live="polite"></div>
    <p class="gk-m">文章はどこにも送りません。保存もしないので、ページを閉じると消えます。</p>
  </div>
</section>`;

for (const d of DATA) {
  const { url } = d, T = `${d.title}｜${SITE}`, IMG = `${ORG}/og/share/${d.og}.jpg`;
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Article', '@id': `${ORG}${url}#article`, headline: d.title, description: d.desc, url: ORG + url, mainEntityOfPage: ORG + url, inLanguage: 'ja', image: IMG, datePublished: DATE, dateModified: DATE, author: PERSON, publisher: PUB },
    ...(d.tool ? [{ '@type': 'WebApplication', '@id': `${ORG}${url}#tool`, name: '原稿用紙チェック', url: `${ORG}${url}#gk`, applicationCategory: 'EducationalApplication', operatingSystem: 'All', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'JPY' }, publisher: PUB }] : []),
    { '@type': 'FAQPage', '@id': `${ORG}${url}#faq`, mainEntity: d.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: strip(a) } })) },
    { '@type': 'BreadcrumbList', itemListElement: [['トップ', '/'], ...(url === '/shoronbun' ? [['総合型選抜とは', '/sogo']] : [['小論文の書き方', '/shoronbun']]), [d.name, url]].map(([n, u], k) => ({ '@type': 'ListItem', position: k + 1, name: n, item: ORG + u })) },
  ] };
  const up = url === '/shoronbun' ? '<a href="/sogo">総合型選抜とは</a>' : '<a href="/shoronbun">小論文の書き方</a>';
  const main = `<section class="st" aria-labelledby="h">
  <img class="st-cv" src="/og/hero/${d.og}.webp" width="760" height="399" alt="" fetchpriority="high" decoding="async">
  <p class="k">${d.kick}</p>
  <h1 id="h">${d.h1}</h1>
  <span class="yr">${d.yr}</span>
  <p class="ld">${d.ld}</p>
</section>

<section class="ans" aria-labelledby="ans-h"><h2 id="ans-h">${d.q}</h2><p class="a">${d.a}</p><p class="m"><a href="#src-h">出典</a>｜更新 <time datetime="${DATE}">${DJ}</time></p></section>
${d.tool ? '\n' + TOOL + '\n' : ''}
${cut('<link rel="stylesheet" href="/lc.css', '</aside>')}

<nav class="toc" aria-label="目次"><p class="kk">目次</p><ol>
${d.ch.map(([t], k) => `<li><a href="#c${k + 1}"><i>${String(k + 1).padStart(2, '0')}</i><span>${t}</span></a></li>`).join('\n')}
<li><a href="#faq"><i>Q</i><span>よくある質問</span></a></li>
</ol></nav>

${d.ch.map(([, h, b], k) => `<section class="ch" id="c${k + 1}"><p class="no"><b>${String(k + 1).padStart(2, '0')}</b></p><h2>${h}</h2>\n${b}\n</section>`).join('\n\n')}

<section class="ch" id="faq"><p class="no"><b>Q</b></p><h2>よくある質問</h2><div class="faq">${d.faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>

${cut('<link rel="stylesheet" href="/gift7.css', '</section>')}

<section class="srcs" aria-labelledby="src-h"><h2 id="src-h">出典</h2><ul>
${d.src.map(([u, t]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${t}</a></li>`).join('\n')}
</ul>
<p>${d.note}このページは受験指導のためにまとめたもので、大学の公式の資料ではありません。試験の形式は年度で変わるので、出願の前には必ずその年度の募集要項を確認してください。</p></section>
<aside class="nzp" aria-label="このテーマをまとめて読む"><p class="nzp-k">小論文をまとめて読む</p>${url === '/shoronbun' ? '<a class="nzp-p" href="/shoronbun-kakomon"><b>小論文の過去問 貯蔵庫</b><small>学部系統別に、何が出たか</small></a>' : '<a class="nzp-p" href="/shoronbun"><b>小論文の書き方</b><small>構成・書き出し・結論と、800字の例文</small></a>'}<ul>${[...DATA.filter(x => x !== d && x.url !== '/shoronbun').map(x => [x.url, x.name]), ...MORE.slice(url === '/shoronbun' ? 1 : 0)].map(([u, n]) => `<li><a href="${u}">${n}</a></li>`).join('')}</ul></aside>`;
  let foot = BASE.slice(BASE.indexOf('<nav class="sitelinks"'));
  if (d.tool) foot = foot.replace('<script src="/t.js', `<script src="/genkou.js?v=${GV}" defer></script>\n<script src="/t.js`);
  fs.writeFileSync(path.join(R, url.slice(1) + '.html'), `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(T)}</title>
<meta name="description" content="${esc(d.desc)}">
<link rel="canonical" href="${ORG}${url}">
${cut('<meta name="theme-color"', '/a2hs.js?v=3" defer></script>')}
<meta property="og:type" content="article">
<meta property="og:title" content="${esc(T)}">
<meta property="og:description" content="${esc(d.desc)}">
<meta property="og:site_name" content="${SITE}">
<meta property="og:url" content="${ORG}${url}">
<meta property="og:image" content="${IMG}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="ja_JP">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${IMG}">
${cut('<link rel="preconnect" href="https://fonts.googleapis.com">', '/nzh.css?v=6">')}
<link rel="stylesheet" href="/sr.css?v=${SV}">${d.tool ? `\n<link rel="stylesheet" href="/genkou.css?v=${GV}">` : ''}
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body style="--c1:#4f6bff;--c2:#ffd36b;--c3:#ff7aa8;--c4:#8ff0d4">
${cut('<header class="nzh">', '</header>')}
<main class="page">
<nav class="crumb" aria-label="パンくずリスト"><a href="/">トップ</a><span>/</span>${up}<span>/</span>${d.name}</nav>

${main}
${cut('<aside class="nza"', '</aside>').replace(/<time datetime="[^"]*">[^<]*<\/time>/g, `<time datetime="${DATE}">${DJ}</time>`)}
</main>
<footer>${d.name}<br>監修｜総合型選抜9年選手${foot}`);
}
let sm = rd('sitemap.xml');
for (const d of DATA) if (!sm.includes(`<loc>${ORG}${d.url}</loc>`)) sm = sm.replace('</urlset>', `  <url><loc>${ORG}${d.url}</loc><lastmod>${DATE}</lastmod></url>\n</urlset>`);
fs.writeFileSync(path.join(R, 'sitemap.xml'), sm);
console.log('小論文の読みもの', DATA.map(d => d.url).join(' '));
