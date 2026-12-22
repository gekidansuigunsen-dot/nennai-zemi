// 一問一答 /q/ を作る・取り下げる。
//   node hub/build-q.js                    全ページ・入口・リンク・sitemap を作り直す（何度流しても同じ結果）
//   node hub/build-q.js --remove <slug>    1ページ取り下げる
//   node hub/build-q.js --remove all       入口ごと全部取り下げる
// 取り下げると、ページ・表紙・sitemap・ほかのページからのリンクが消え、functions/_middleware.js の GONE に転送が入る。
// 本番（WordPress）で消すときは「WordPressに公開」を手で allow_delete=true にして流し、router.php にも転送を足す。
// hub/build-hubs.js を流すと /bairitsu などのリンクが消えるので、その後にこれも流す。
const fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const R = path.join(__dirname, '..'), P = f => path.join(R, f);
const rd = f => fs.readFileSync(P(f), 'utf8'), wr = (f, s) => { if (!fs.existsSync(P(f)) || rd(f) !== s) fs.writeFileSync(P(f), s); };
const ORG = 'https://nennainyushi.com', SITE = '年内入試攻略まるごとゼミ', DATE = '2026-12-23', DJ = '2026年12月23日';
const REMOVED = P('hub/q-removed.json');
let removed = fs.existsSync(REMOVED) ? JSON.parse(fs.readFileSync(REMOVED, 'utf8')) : [];
const DATA = require('./q-data.js');
const i = process.argv.indexOf('--remove');
if (i > 0) {
  const t = process.argv[i + 1];
  if (t !== 'all' && !DATA.some(d => d.slug === t)) { console.error('そのページはありません: ' + t); process.exit(1); }
  removed = t === 'all' ? DATA.map(d => d.slug) : [...new Set([...removed, t])];
  fs.writeFileSync(REMOVED, JSON.stringify(removed) + '\n');
}
const LIVE = DATA.filter(d => !removed.includes(d.slug));
const gone = u => u.startsWith('/q/') && !LIVE.some(d => '/q/' + d.slug === u);

// 共通の部品（頭・LINE導線・特典・フッター・読み込み）は、公開中のページからそのまま借りる
const BASE = rd('joken/kisotsu.html');
const cut = (a, b) => { const x = BASE.indexOf(a), y = BASE.indexOf(b, x); if (x < 0 || y < 0) throw Error('部品が見つからない: ' + a); return BASE.slice(x, y + b.length); };
const ICON = cut('<meta name="theme-color"', '/a2hs.js?v=3" defer></script>'), CSS = cut('<link rel="preconnect" href="https://fonts.googleapis.com">', '/nzh.css?v=6">');
const HEADER = cut('<header class="nzh">', '</header>'), LC = cut('<link rel="stylesheet" href="/lc.css', '</aside>');
const GIFT = cut('<link rel="stylesheet" href="/gift7.css', '</section>');
const AUTHOR = cut('<aside class="nza"', '</aside>').replace(/<time datetime="[^"]*">[^<]*<\/time>/g, `<time datetime="${DATE}">${DJ}</time>`);
const TAIL = BASE.slice(BASE.indexOf('<nav class="sitelinks"'));
// 表紙絵。og/hero の webp は .github/scripts/nz_polish.py が作る
const hero = og => `<img class="st-cv" src="/og/hero/${og}.webp" width="760" height="399" alt="" fetchpriority="high" decoding="async">`;
const strip = h => h.replace(/<[^>]+>/g, '');
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

function page({ url, og, title, desc, ld, crumb, main, foot }) {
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
${CSS}
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': [...ld, { '@type': 'BreadcrumbList', itemListElement: [['トップ', '/'], ...crumb].map(([n, u], k) => ({ '@type': 'ListItem', position: k + 1, name: n, ...(u ? { item: ORG + u } : {}) })) }] })}</script>
</head>
<body style="--c1:#4f6bff;--c2:#ffd36b;--c3:#ff7aa8;--c4:#8ff0d4">
${HEADER}
<main class="page">
<nav class="crumb" aria-label="パンくずリスト"><a href="/">トップ</a>${crumb.map(([n, u]) => `<span>/</span>${u ? `<a href="${u}">${n}</a>` : n}`).join('')}</nav>

${main}
${AUTHOR}
</main>
<footer>${foot}<br>監修｜総合型選抜9年選手${TAIL}`;
}
const PERSON = { '@type': 'Person', '@id': ORG + '/about#person', name: '総合型選抜9年選手', url: ORG + '/about' };
const PUB = { '@type': 'Organization', '@id': ORG + '/#org', name: SITE, url: ORG + '/' };
const art = (url, og, headline, description) => ({ '@type': 'Article', '@id': `${ORG}${url}#article`, headline, description, url: ORG + url, mainEntityOfPage: ORG + url, inLanguage: 'ja', image: `${ORG}/og/share/${og}.jpg`, datePublished: DATE, dateModified: DATE, author: PERSON, publisher: PUB });
const qa = d => ({ '@type': 'Question', name: d.q, acceptedAnswer: { '@type': 'Answer', text: strip(d.a) } });

for (const d of DATA) {
  const f = `q/${d.slug}.html`, og = 'q-' + d.slug;
  if (!LIVE.includes(d)) { for (const x of [f, `og/share/${og}.jpg`, `og/hero/${og}.webp`]) fs.rmSync(P(x), { force: true }); continue; }
  fs.mkdirSync(P('q'), { recursive: true });
  const url = '/q/' + d.slug, src = d.src.map(([u, t]) => `<li><a href="${u}" target="_blank" rel="noopener">${t}</a></li>`).join('\n');
  wr(f, page({
    url, og, title: d.title, desc: d.desc, foot: d.q, crumb: [['一問一答', '/q/'], [d.q]],
    ld: [art(url, og, d.title, d.desc), { '@type': 'FAQPage', '@id': `${ORG}${url}#faq`, mainEntity: [qa(d)] }],
    main: `<section class="st" aria-labelledby="h">
  ${hero(og)}
  <p class="k">一問一答｜${d.theme}</p>
  <h1 id="h">${d.q}</h1>
</section>

<section class="ans" aria-labelledby="ans-h"><h2 id="ans-h">${d.one}</h2><p class="a">${d.a}</p><p class="m"><a href="#src-h">出典</a>｜更新 <time datetime="${DATE}">${DJ}</time></p></section>

${d.more.map(([h, b], k) => `<section class="ch" id="c${k + 1}"><p class="no"><b>0${k + 1}</b></p><h2>${h}</h2>\n${b}\n</section>`).join('\n').replace(/<a href="(\/q\/[^"]+)">(.*?)<\/a>/g, (m, u, t) => gone(u) ? t : m)}

${LC}

${GIFT}

<section class="srcs" aria-labelledby="src-h"><h2 id="src-h">出典</h2>${src ? `<ul>\n${src}\n</ul>` : ''}
<p>${d.note}このページは受験指導のためにまとめたもので、大学の公式の資料ではありません。出願の前には、必ずその年度の募集要項を確認してください。</p></section>
<aside class="nzp" aria-label="このテーマをまとめて読む"><p class="nzp-k">この問いの続きを読む</p><a class="nzp-p" href="/q/"><b>総合型選抜の一問一答</b><small>検索でよく打たれる問いに、数行で答えるページの一覧</small></a><ul>${d.rel.filter(([u]) => !gone(u)).map(([u, t]) => `<li><a href="${u}">${t}</a></li>`).join('')}</ul></aside>`,
  }));
}
if (LIVE.length) {
  const title = '総合型選抜・推薦の一問一答｜評定・倍率・英検・指定校推薦の疑問に数行で答える', desc = `総合型選抜と学校推薦型選抜の、よく検索される疑問に数行で答えます。${LIVE.map(d => d.theme).filter((x, k, a) => a.indexOf(x) === k).join('・')}など${LIVE.length}問。根拠の数字と出典つき。`;
  wr('q/index.html', page({
    url: '/q/', og: 'q-index', title, desc, foot: '総合型選抜の一問一答', crumb: [['総合型選抜とは', '/sogo'], ['一問一答']],
    ld: [art('/q/', 'q-index', title, desc), { '@type': 'ItemList', itemListElement: LIVE.map((d, k) => ({ '@type': 'ListItem', position: k + 1, name: d.q, url: `${ORG}/q/${d.slug}` })) }],
    main: `<section class="st" aria-labelledby="h">
  ${hero('q-index')}
  <p class="k">一問一答</p>
  <h1 id="h">総合型選抜の一問一答</h1>
  <p class="ld">検索でよく打たれている疑問に、<mark>数行で答えます</mark>。根拠の数字と出典は、それぞれのページにあります。</p>
</section>

<section class="ch" id="c1"><p class="no"><b>Q</b></p><h2>問いと、答え。</h2>
${LIVE.map(d => `<h3><a href="/q/${d.slug}">${d.q}</a></h3><p>${d.one.replace('<br>', '')}</p>`).join('\n')}
</section>

${LC}

${GIFT}
<aside class="nzp" aria-label="このテーマをまとめて読む"><p class="nzp-k">はじめから読む</p><a class="nzp-p" href="/sogo"><b>総合型選抜とは</b><small>仕組み・日程・学校推薦型との違いと、テーマ別の記事</small></a><ul><li><a href="/suisen">学校推薦型選抜とは</a></li><li><a href="/joken/">条件でさがす総合型選抜</a></li><li><a href="/calendar">年内入試カレンダー</a></li></ul></aside>`,
  }));
} else { fs.rmSync(P('q'), { recursive: true, force: true }); for (const x of ['og/share/q-index.jpg', 'og/hero/q-index.webp']) fs.rmSync(P(x), { force: true }); }

// ほかのページからのリンク。「まとめて読む」の一覧に data-q つきで入れるので、機械で消せる
const files = execSync('git ls-files "*.html"', { cwd: R, encoding: 'utf8' }).split('\n').filter(f => f && fs.existsSync(P(f)) && !f.startsWith('q/'));
for (const f of files) {
  const s0 = rd(f), key = f.replace(/\.html$/, '');
  let s = s0.replace(/<div class="th" data-q>.*?<\/div>\n/g, '').replace(/<li data-q="[^"]*">.*?<\/li>/g, '');
  let li = LIVE.filter(d => d.from.includes(key)).map(d => `<li data-q="${d.slug}"><a href="/q/${d.slug}">${d.q}</a></li>`).join('');
  if (key === 'sogo' && LIVE.length) li += '<li data-q="index"><a href="/q/">総合型選抜の一問一答</a></li>';
  if (li) {
    const n = s.includes('<aside class="nzp"')
      ? s.replace(/(<aside class="nzp"[\s\S]*?<ul>[\s\S]*?)(<\/ul>)/, (m, a, b) => a + li + b)
      : s.replace('<section class="srcs"', `<div class="th" data-q><h3>一問一答</h3><ul class="pts">${li}</ul></div>\n<section class="srcs"`);
    if (n === s) throw Error('リンクを入れる場所がない: ' + f);
    s = n;
  }
  if (s !== s0) wr(f, s);
}
// sitemap
let sm = rd('sitemap.xml').replace(/  <url><loc>[^<]*\/q\/[^<]*<\/loc>.*?<\/url>\n/g, '');
if (LIVE.length) sm = sm.replace('</urlset>', ['', ...LIVE.map(d => d.slug)].map(x => `  <url><loc>${ORG}/q/${x}</loc><lastmod>${DATE}</lastmod></url>\n`).join('') + '</urlset>');
wr('sitemap.xml', sm);
// 取り下げたページの転送
let mw = rd('functions/_middleware.js').replace(/  '\/q(?:\/[^']*)?': '[^']*',\n/g, '');
const g = DATA.filter(d => !LIVE.includes(d)).map(d => ['/q/' + d.slug, d.back]); if (!LIVE.length) g.push(['/q', '/sogo']);
mw = mw.replace('const GONE = {\n', 'const GONE = {\n' + g.map(([a, b]) => `  '${a}': '${b}',\n`).join(''));
wr('functions/_middleware.js', mw);
console.log(`公開 ${LIVE.length}ページ＋入口 / 取り下げ ${g.length}`); g.forEach(x => console.log('  転送', x.join(' → ')));
