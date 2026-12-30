// 慶應通信の子ページ /keio-tsushin/<slug> と、社会人入試の子ページ /shakaijin-* 、対象者別ページ（/tsushinsei・/kosotsu-nintei・/kikokusei・/hennyu）を作る（何度流しても同じ結果）。中身は hub/kt-data.js・hub/sj-data.js・hub/ts-data.js
//   node hub/build-kt.js
// 親は /daigaku/keio-tsushin。親と /shakaijin からのリンクは、それぞれのHTMLに手で入れてある（/shakaijin は build-hubs.js にも）。
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..'), P = f => path.join(R, f);
const rd = f => fs.readFileSync(P(f), 'utf8'), wr = (f, s) => { if (!fs.existsSync(P(f)) || rd(f) !== s) fs.writeFileSync(P(f), s); };
const ORG = 'https://nennainyushi.com', SITE = '年内入試攻略まるごとゼミ', DATE = '2026-12-24';
const jp = d => d.replace(/^(\d+)-0?(\d+)-0?(\d+)$/, '$1年$2月$3日'); // ページごとの日付は、データの date（はじめに出した日）と mod（検索向けに直した日）に書く

// 共通の部品（頭・LINE導線・特典・フッター・読み込み）は、公開中のページからそのまま借りる
const BASE = rd('joken/kisotsu.html');
const cut = (a, b) => { const x = BASE.indexOf(a), y = BASE.indexOf(b, x); if (x < 0 || y < 0) throw Error('部品が見つからない: ' + a); return BASE.slice(x, y + b.length); };
const ICON = cut('<meta name="theme-color"', '/a2hs.js?v=3" defer></script>'), CSS = cut('<link rel="preconnect" href="https://fonts.googleapis.com">', '/nzh.css?v=6">');
const HEADER = cut('<header class="nzh">', '</header>');
const AUTHOR = d => cut('<aside class="nza"', '</aside>').replace(/<time datetime="[^"]*">[^<]*<\/time>/g, `<time datetime="${d}">${jp(d)}</time>`);
const TAIL = BASE.slice(BASE.indexOf('<nav class="sitelinks"'));
const CN = (() => { const k = rd('daigaku/keio-tsushin.html'), x = k.indexOf('<!--cn-->'), y = k.indexOf('<!--/cn-->'); if (x < 0 || y < 0) throw Error('ココナラの案内が見つからない'); return k.slice(x, y + 10); })(); // 料金・評価は親ページを直して流し直せばそろう
const CNR = `<link rel="stylesheet" href="/cn.css?v=2"><a class="cnr" href="https://coconala.com/services/2199159" target="_blank" rel="noopener"><span class="kd"><span class="kd-t">慶應通信 2027年4月入学<br>出願の期間</span><span class="kd-n" hidden></span><span class="kd-s">受付は2027年1月13日（水）10時から<br>締切は2027年2月1日（月）17時</span></span><span class="go">駆け込みはこちら</span><span class="nt">慶應通信の志望理由書を、総合型選抜9年選手が<br>1対1で完成まで見ます（ココナラ・28,000円）</span></a>`;
// 表紙絵。og/hero の webp は .github/scripts/nz_polish.py が作る
const hero = og => `<img class="st-cv" src="/og/hero/${og}.webp" width="760" height="399" alt="" fetchpriority="high" decoding="async">`;
const strip = h => h.replace(/<[^>]+>/g, '');
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

function page({ url, og, title, desc, ld, crumb, main, foot, style = '', date = DATE }) {
  const T = `${title}｜${SITE}`, IMG = `${ORG}/og/share/${og}.jpg`;
  return `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(T)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${ORG}${url}">
${ICON}
<meta property="og:type" content="article">
<meta property="og:title" content="${esc(T)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:site_name" content="${SITE}">
<meta property="og:url" content="${ORG}${url}">
<meta property="og:image" content="${IMG}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="ja_JP">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${IMG}">
${CSS}${style && `\n<style>${style}</style>`}
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': [...ld, { '@type': 'BreadcrumbList', itemListElement: [['トップ', '/'], ...crumb].map(([n, u], k) => ({ '@type': 'ListItem', position: k + 1, name: n, ...(u ? { item: ORG + u } : {}) })) }] })}</script>
</head>
<body style="--c1:#4f6bff;--c2:#ffd36b;--c3:#ff7aa8;--c4:#8ff0d4">
${HEADER}
<main class="page">
<nav class="crumb" aria-label="パンくずリスト"><a href="/">トップ</a>${crumb.map(([n, u]) => `<span>/</span>${u ? `<a href="${u}">${n}</a>` : n}`).join('')}</nav>

${main}
${AUTHOR(date)}
</main>
<footer>${foot}<br>監修｜総合型選抜9年選手${TAIL}`;
}
const PERSON = { '@type': 'Person', '@id': ORG + '/about#person', name: '総合型選抜9年選手', url: ORG + '/about' };
const PUB = { '@type': 'Organization', '@id': ORG + '/#org', name: SITE, url: ORG + '/' };
const art = (url, og, headline, description, date) => ({ '@type': 'Article', '@id': `${ORG}${url}#article`, headline, description, url: ORG + url, mainEntityOfPage: ORG + url, inLanguage: 'ja', image: `${ORG}/og/share/${og}.jpg`, datePublished: date, dateModified: date, author: PERSON, publisher: PUB });


const KT = require('./kt-data.js'), SJ = require('./sj-data.js'), TS = require('./ts-data.js');
const LC = cut('<link rel="stylesheet" href="/lc.css', '</aside>'); // 記事と同じ無料特典の案内
const LINE = `<a class="ln" href="https://lin.ee/QtevyPN" target="_blank" rel="noopener">LINEで社会人入試の対策を申し込む<small>友だち追加のあと「社会人入試」と送ってください</small></a>`;
// 組ごとに違うところ（親ページ・答えの下に置く案内・まとめて読む）
const SETS = [
  { data: KT.map(d => ({ url: '/keio-tsushin/' + d.slug, og: 'kt-' + d.slug, ...d })), kick: '慶應通信', yr: '2027年度の公式の要項で確認（2026年12月）', cta: CNR,
    crumb: [['大学別', '/kiji?c=daigaku'], ['慶應通信', '/daigaku/keio-tsushin']], parent: ['/daigaku/keio-tsushin', '慶應通信の入試', '出願資格・日程・学費と、書類選考のしくみ'], more: [['/shakaijin', '社会人入試の対策']] },
  { data: SJ, kick: '社会人入試', yr: '2027年度の各大学の要項で確認（2026年12月）', cta: LINE,
    crumb: [['社会人入試の対策', '/shakaijin']], parent: ['/shakaijin', '社会人入試の対策', '何歳から出せるか。21大学の出願資格と日程'], more: [['/daigaku/keio-tsushin', '慶應通信の入試'], ['/keio-tsushin/shibou', '慶應通信の志望理由書の書き方']] },
  { data: TS, yr: '2027年度の国と大学の要項で確認（2026年12月）', cta: LC, matome: '出願資格をまとめて読む', style: '@media(max-width:640px){table.stk tbody th{max-width:none}}',
    crumb: [['総合型選抜とは', '/sogo']], parent: ['/sogo', '総合型選抜とは', '仕組み・日程・学校推薦型との違い'], more: [['/joken/kisotsu', '既卒生も出せる総合型選抜'], ['/shakaijin', '社会人入試の対策'], ['/hyotei-nashi', '評定がなくても受けられる総合型選抜']] },
];
// まとめて読むの欄は先頭の6本だけ見える（hub.css）。本数の多い組は、自分の次のページから順に並べて、どのページにもリンクが回るようにする
const others = (a, d) => { const i = a.indexOf(d); return a.length > 7 ? [...a.slice(i + 1), ...a.slice(0, i)] : a.filter(x => x !== d); };
for (const G of SETS) for (const d of G.data) {
  const { url, og, date = DATE } = d, file = url.slice(1) + '.html';
  const faq = d.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: strip(a) } }));
  fs.mkdirSync(path.dirname(P(file)), { recursive: true });
  wr(file, page({
    url, og, title: d.title, desc: d.desc, foot: d.name, style: G.style, date, crumb: [...G.crumb, [d.name]],
    ld: [art(url, og, d.title, d.desc, date), { '@type': 'FAQPage', '@id': `${ORG}${url}#faq`, mainEntity: faq }],
    main: `<section class="st" aria-labelledby="h">
  ${hero(og)}
  <p class="k">${d.kick || G.kick}</p>
  <h1 id="h">${d.h1}</h1>
  <span class="yr">${G.yr}</span>
  <p class="ld">${d.ld}</p>
</section>

<section class="ans" aria-labelledby="ans-h"><h2 id="ans-h">${d.q}</h2><p class="a">${d.a}</p><p class="m"><a href="#src-h">出典</a>｜更新 <time datetime="${date}">${jp(date)}</time></p></section>

${G.cta}

<nav class="toc" aria-label="目次"><p class="kk">目次</p><ol>
${d.ch.map(([t], k) => `<li><a href="#c${k + 1}"><i>0${k + 1}</i><span>${t}</span></a></li>`).join('\n')}
<li><a href="#faq"><i>Q</i><span>よくある質問</span></a></li>
</ol></nav>

${d.ch.map(([, h, b], k) => `<section class="ch" id="c${k + 1}"><p class="no"><b>0${k + 1}</b></p><h2>${h}</h2>\n${b}\n</section>${k + 1 === d.cn ? '\n\n' + CN : ''}`).join('\n\n')}

<section class="ch" id="faq"><p class="no"><b>Q</b></p><h2>よくある質問</h2><div class="faq">${d.faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>

<section class="srcs" aria-labelledby="src-h"><h2 id="src-h">出典</h2><ul>
${d.src.map(([u, t]) => `<li><a href="${u}" target="_blank" rel="noopener">${t}</a></li>`).join('\n')}
</ul>
<p>${d.note}このページは受験指導のためにまとめたもので、大学の公式の資料ではありません。出願の前には、必ずその年度の募集要項を確認してください。</p></section>
<aside class="nzp" aria-label="このテーマをまとめて読む"><p class="nzp-k">${G.matome || G.kick + 'の対策をまとめて読む'}</p><a class="nzp-p" href="${G.parent[0]}"><b>${G.parent[1]}</b><small>${G.parent[2]}</small></a><ul>${[...others(G.data, d).map(x => [x.url, x.name]), ...G.more].map(([u, n]) => `<li><a href="${u}">${n}</a></li>`).join('')}</ul></aside>`,
  }));
}
const URLS = SETS.flatMap(G => G.data.map(d => [d.url, d.mod || d.date || DATE]));
let sm = rd('sitemap.xml').replace(/  <url><loc>[^<]*\/(?:keio-tsushin\/[^<]*|shakaijin-[^<]*|tsushinsei|kosotsu-nintei|kikokusei|hennyu)<\/loc>.*?<\/url>\n/g, '');
sm = sm.replace('</urlset>', URLS.map(([u, date]) => `  <url><loc>${ORG}${u}</loc><lastmod>${date}</lastmod></url>\n`).join('') + '</urlset>');
wr('sitemap.xml', sm);
console.log(`慶應通信・社会人入試・対象者別のページ ${URLS.length}`);
