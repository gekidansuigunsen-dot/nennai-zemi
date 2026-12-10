/* 柱のページ（トピッククラスターの中心）を作る：/sogo（総合型選抜とは）と /gakubu/（学部別の対策）。
   記事の題名・表紙は catalog.js（NZ）から引く。記事や学部を足したら、リポジトリの一番上で
     node hub/build-hubs.js
   を実行し、できた sogo.html と gakubu/index.html も一緒にコミットする。
   本文の事実は文部科学省の資料（下の SRC）による。数字を更新したら日付も直す。 */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
global.window = {};
require('../catalog.js');
const NZ = window.NZ;
const by = {}; NZ.forEach(x => by[x.p] = x);

const B = 'https://nennainyushi.com';
const SITE = '年内入試攻略まるごとゼミ';
const PUBLISHED = '2026-12-09';
const MODIFIED = '2026-12-09';
const PUBLISHED_S = '2026-12-09';
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const jp = d => { const [y, m, dd] = d.split('-').map(Number); return `${y}年${m}月${dd}日`; };

// 記事ごとの表紙（トップと同じ決まり）
const cover = p => by[p] ? (by[p].c === 'gakubu' ? '/og/cover/' : '/og/thumb/') + by[p].th + '.jpg' : '';
// 柱の外にあるページ（catalog.js に載っていないもの）
const EXTRA = {
  '/jiji/': { t: '時事のまとめ', h: 'なんのための時事か。語り方の3つの作法と、テーマ別の解説。', img: '/og/cover/jiji-hub.jpg' },
  '/kw/': { t: '総合型選抜キーワード辞典', h: '小論文・面接・志望理由書で使える1007語を、25の分野に。', img: '/og/kw/index.jpg' },
  '/sogo': { t: '総合型選抜とは', h: '仕組み・日程・学校推薦型との違いと、テーマ別の記事。', img: '/og.jpg' },
  '/suisen': { t: '学校推薦型選抜とは', h: '公募制・指定校制の違い、総合型との違い、国公立の推薦。', img: '/og/cover/suisen.jpg' },
  '/shiteiko': { t: '指定校推薦と公募推薦の違い', h: '出願できる人、校内選考、面接、日程を公式資料で比べる。', img: '/og/cover/shiteiko.jpg' },
  '/gakubu/': { t: '学部別の総合型選抜対策', h: '学部ごとに、志望理由書と面接で何を語るか。', img: '/og/cover/hou.jpg' },
};
// 大学別のページ（daigaku/*.html）は自動で拾う：題名は h1、ひと言は .yr、表紙は手引きの表紙
const DAIGAKU_ALL = fs.readdirSync(path.join(ROOT, 'daigaku')).filter(f => f.endsWith('.html')).sort().map(f => {
  const s = fs.readFileSync(path.join(ROOT, 'daigaku', f), 'utf8');
  const strip = t => t.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  const h1 = (s.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || f;
  const t = strip(h1.replace(/<span class="t">[\s\S]*?<\/span>/, ''));
  const h = strip((s.match(/<span class="yr">([\s\S]*?)<\/span>/) || [])[1] || '');
  const img = (s.match(/class="cv"><img src="([^"]+)"/) || [])[1] || '/og/cover/hondana.jpg';
  const p = '/daigaku/' + f.replace(/\.html$/, '');
  EXTRA[p] = { t, h, img, fit: 'contain' };
  return p;
});
// 学校推薦型選抜のページ（*-suisen）は /suisen の棚へ、それ以外は /sogo の棚へ
const SUISEN_D = DAIGAKU_ALL.filter(p => p.endsWith('-suisen'));
const DAIGAKU = DAIGAKU_ALL.filter(p => !p.endsWith('-suisen'));
const card = (p, opt = {}) => {
  const x = EXTRA[p] || by[p];
  if (!x) return '';
  const img = (EXTRA[p] && EXTRA[p].img) || cover(p);
  const fit = EXTRA[p] && EXTRA[p].fit === 'contain' ? ' style="object-fit:contain;background:#efebe3"' : '';
  return `<li><a href="${p}"><img src="${img}" alt="" width="960" height="504" loading="lazy" decoding="async"${fit}><b>${esc(opt.t || x.t)}</b><small>${esc(opt.h || x.h || '')}</small></a></li>`;
};
const soon = (t, h) => `<li class="soon"><b>${esc(t)}<i>準備中</i></b><small>${esc(h)}</small></li>`;

const head = ({ url, title, desc, og, ld, theme }) => `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${B}${url}">
<meta name="theme-color" content="${theme}">
<link rel="icon" type="image/png" href="/favicon.png">
<link rel="manifest" href="/manifest.json"><link rel="apple-touch-icon" href="/img/pwa/apple-touch-icon.png"><meta name="apple-mobile-web-app-title" content="まるごとゼミ"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><script>if("serviceWorker"in navigator)addEventListener("load",function(){navigator.serviceWorker.register("/sw.js")})</script>
<meta property="og:type" content="article">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:site_name" content="${SITE}">
<meta property="og:url" content="${B}${url}">
<meta property="og:image" content="${B}${og}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="ja_JP">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${B}${og}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Shippori+Mincho:wght@600;700;800&family=Cormorant+Garamond:wght@400;500&family=Noto+Sans+JP:wght@400;500;700;900&display=swap" onload="this.onload=null;this.rel='stylesheet'"><noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Shippori+Mincho:wght@600;700;800&family=Cormorant+Garamond:wght@400;500&family=Noto+Sans+JP:wght@400;500;700;900&display=swap"></noscript>
<link rel="stylesheet" href="/daigaku/daigaku.css?v=d7">
<link rel="stylesheet" href="/hub/hub.css?v=1">
<link rel="stylesheet" href="/nzh.css?v=3">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
`;
const author = `<aside class="nza" aria-label="執筆者"><p class="nza-k">執筆者</p><div class="nza-in"><img src="/favicon.png" alt="" width="56" height="56" loading="lazy"><div><b>総合型選抜9年選手</b><small>年内入試攻略まるごとゼミ 運営</small><p class="nza-d">執筆日 <time datetime="${PUBLISHED}">${jp(PUBLISHED)}</time><span>更新日 <time datetime="${MODIFIED}">${jp(MODIFIED)}</time></span></p><p>総合型選抜専門塾のトップ講師として8年勤務。1,000人以上の授業を行い、合格をサポートしてきた。総合型選抜がAO入試と呼ばれていた時代からの老害。</p><a href="/about">プロフィールを見る →</a></div></div></aside>`;
const foot = name => `${author}
</main>
<footer>${esc(name)}<br>監修｜総合型選抜9年選手<nav class="sitelinks" aria-label="サイト内リンク"><a href="/">トップ</a><a href="/kiji">記事</a><a href="/asobu">遊ぶ</a><a href="/tokuten">無料特典</a></nav><div class="nzf"><small>© 2026 年内入試攻略まるごとゼミ</small><a href="/about">運営者情報</a><a href="/privacy">プライバシーポリシー</a><a href="https://lin.ee/QtevyPN" target="_blank" rel="noopener">お問い合わせ</a></div></footer>
<script src="/t.js?v=2" defer></script>
<script src="/tabbar.js?v=4" defer></script>
<script src="/kw/data.js?v=4" defer></script>
<script src="/kw/cols.js?v=14" defer></script>
<script src="/kw/colink.js?v=6" defer></script>
<script src="/kw/inline.js?v=3" defer></script>
</body>
</html>
`;
const PUB = { '@type': 'Organization', '@id': B + '/#org', name: SITE, url: B + '/' };
const AUTHOR = { '@type': 'Person', '@id': B + '/about#person', name: '総合型選抜9年選手', url: B + '/about' };
const crumbLd = list => ({ '@type': 'BreadcrumbList', itemListElement: list.map((x, i) => Object.assign({ '@type': 'ListItem', position: i + 1, name: x[0] }, x[1] ? { item: B + x[1] } : {})) });

const out = {};

/* ================= /sogo 総合型選抜とは ================= */
{
  const url = '/sogo';
  const title = '総合型選抜とは？仕組み・日程・学校推薦型との違いを公式資料で解説｜' + SITE;
  const desc = '総合型選抜（旧AO入試）とは何かを、文部科学省の実施要項と入学者選抜の統計から解説。評価されるもの、学校推薦型選抜との違い、2027年度入試の日程、入学者の割合、志望理由書・面接・小論文・学部選びの記事までまとめた総合型選抜の入口です。';
  const FAQ = [
    ['総合型選抜とAO入試は何が違いますか？', '総合型選抜は、AO入試が2021年度入試から名前を変えたものです。名前が変わるときに、学力の評価を必ず入れることが決まりました。いまは、志望理由書などの書類と面接に加えて、小論文や口頭試問、共通テストなどのうち少なくとも1つで学力を見ることになっています。'],
    ['総合型選抜に評定（内申点）は関係ありますか？', '大学によります。実施要項では、大学が「一定水準以上の具体的な評定の獲得」を出願の条件にできるとされています。評定の条件がない大学もあれば、全体の評定が3.5以上などの条件を付ける大学もあります。志望校の募集要項で確かめてください。'],
    ['総合型選抜と学校推薦型選抜は併願できますか？', '大学や方式によって決まりが違います。総合型選抜は自分の意志で出願でき、学校推薦型選抜は高校の校長の推薦が必要です。専願（合格したら入学する約束）の方式もあるので、出願前に募集要項の「併願」の項目を確かめてください。'],
    ['総合型選抜はいつから準備すればいいですか？', '出願は早い大学で高3の9月1日から始まります。志望理由書には、高2までの活動や、学びたいことを考えたきっかけを書くことが多いので、高2の冬には志望する分野を考え始めると間に合います。月ごとの動きは年内入試カレンダーにまとめています。'],
  ];
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Article', '@id': B + url + '#article', headline: '総合型選抜とは？仕組み・日程・学校推薦型との違いを公式資料で解説', description: desc, url: B + url, mainEntityOfPage: B + url, inLanguage: 'ja', image: B + '/og.jpg', datePublished: PUBLISHED, dateModified: MODIFIED, author: AUTHOR, publisher: PUB,
      about: { '@type': 'Thing', name: '総合型選抜' },
      hasPart: ['/suisen', '/gokui/shibou', '/gakubu/', '/jiji/', '/kw/', '/calendar', ...DAIGAKU].map(p => ({ '@type': 'WebPage', url: B + p })) },
    { '@type': 'FAQPage', '@id': B + url + '#faq', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    crumbLd([['トップ', '/'], ['総合型選抜とは']]) ] };
  let h = head({ url, title, desc, og: '/og.jpg', ld, theme: '#1d2f6b' });
  h += `<body style="--c1:#1d2f6b;--c2:#ff9a3c;--c3:#3cc8b4;--c4:#7c8cff">
<header class="nzh"><div class="nzh-in"><a class="nzh-b" href="/"><b>年内入試攻略<i>まるごとゼミ</i></b><small>総合型選抜9年選手運営</small></a></div></header>
<main class="page">
<nav class="crumb" aria-label="パンくずリスト"><a href="/">トップ</a><span>/</span>総合型選抜とは</nav>

<section class="st" aria-labelledby="h">
  <p class="k">はじめての総合型選抜</p>
  <h1 id="h"><span class="u">仕組み・日程・違いを、公式資料から</span>総合型選抜とは</h1>
  <span class="yr">2027年度入試（2026年実施）の実施要項にもとづく</span>
  <p class="ld">総合型選抜は、書類と面接に時間をかけて、受験生ひとりひとりを見る入試です。<b>昔のAO入試が名前を変えたもので、いまは入学者のおよそ5人に1人がこの入試で大学に入っています。</b>文部科学省の資料から、仕組み、日程、学校推薦型選抜との違いをまとめ、このサイトの記事をテーマごとに並べました。</p>
</section>

<section class="sum" aria-labelledby="sum-h"><p class="kk">SUMMARY</p><h2 id="sum-h">3分でわかる要点</h2><ol>
<li>総合型選抜は<b>「詳細な書類審査」と「時間をかけた丁寧な面接」</b>を組み合わせる入試です。</li>
<li>志望理由書などの<b>本人が書く書類と、面接は必ず</b>評価に使われます。さらに、小論文・口頭試問・共通テストなどのうち<b>少なくとも1つで学力</b>を見ます。</li>
<li>出願は<b>9月1日から</b>、合格発表は<b>11月1日から</b>。学校推薦型選抜より2か月早く始まります。</li>
<li>2026年度の大学入学者のうち<b>21.0%</b>が総合型選抜でした。3年前の16.1%から増えています。</li>
<li>学校推薦型選抜との大きな違いは、<b>高校の校長の推薦がいらず、自分の意志で出願できる</b>ことです。</li>
</ol></section>

<nav class="toc" aria-label="目次"><p class="kk">CONTENTS</p><ol>
<li><a href="#c1"><i>01</i><span>総合型選抜とは</span></a></li>
<li><a href="#c2"><i>02</i><span>学校推薦型選抜・一般選抜との違い</span></a></li>
<li><a href="#c3"><i>03</i><span>日程（2027年度入試）</span></a></li>
<li><a href="#c4"><i>04</i><span>数字で見る総合型選抜</span></a></li>
<li><a href="#c5"><i>05</i><span>何が評価されるのか</span></a></li>
<li><a href="#c6"><i>06</i><span>テーマ別に読む</span></a></li>
<li><a href="#faq"><i>Q</i><span>よくある質問</span></a></li>
</ol></nav>

<section class="ch" id="c1"><p class="no"><b>01</b>WHAT IT IS</p><h2>書類と面接に、<br>時間をかける入試。</h2>
<p class="lead">文部科学省の「大学入学者選抜実施要項」は、総合型選抜を、一般選抜とは<mark>異なる観点や方法で評価する入試</mark>と位置づけています。</p>
<p>具体的には、詳細な書類審査と、時間をかけた丁寧な面接などを組み合わせて、受験生の能力や適性、学ぶ意欲を見ます。実施要項が「必ず」と書いているのは次の3つです。</p>
<ul class="pts">
<li><b>本人が書く書類を評価に使う。</b>活動報告書、大学入学希望理由書（志望理由書）、学修計画書など。</li>
<li><b>面接をする。</b>ディベート、集団討論、プレゼンテーション、口頭試問なども面接に含まれ、オンラインでもかまいません。</li>
<li><b>学力を見る方法を1つ以上使う。</b>小論文、プレゼンテーション、口頭試問、実技、教科・科目のテスト、資格・検定試験の成績、大学入学共通テストのどれか。</li>
</ul>
<h3>AO入試から、名前が変わった</h3>
<p>総合型選抜は、もともと「AO入試」と呼ばれていました。2021年度入試から、高校と大学の教育をつなぐ改革の一つとして今の名前になり、そのときに<mark>学力の評価を必ず入れる</mark>決まりができました。「書類と面接だけで、勉強しなくても入れる入試」ではなくなっています。</p>
</section>

<section class="ch" id="c2"><p class="no"><b>02</b>DIFFERENCES</p><h2>推薦は、学校が送り出す。<br>総合型は、自分で出る。</h2>
<p class="lead">年内に結果が出る入試には、総合型選抜と学校推薦型選抜の2つがあります。実施要項にもとづいて、一般選抜と並べました。</p>
<div class="tw"><table class="vs"><thead><tr><th>項目</th><th>総合型選抜</th><th>学校推薦型選抜</th><th>一般選抜</th></tr></thead><tbody>
<tr><th>出願</th><td>自分の意志で出願できる</td><td>高校の校長の推薦が必要</td><td>自分で出願</td></tr>
<tr><th>主な資料</th><td>本人が書く書類と面接</td><td>調査書（高校の成績など）と推薦書</td><td>学力検査、小論文など</td></tr>
<tr><th>面接</th><td>必ず行う</td><td>必ず行う（一部の例外あり）</td><td>大学による</td></tr>
<tr><th>学力の評価</th><td>小論文・口頭試問・共通テストなどから1つ以上</td><td>同じく1つ以上</td><td>学力検査が中心</td></tr>
<tr><th>出願の受付</th><td><b>9月1日から</b></td><td>11月1日から</td><td>大学による（試験は2月1日から）</td></tr>
<tr><th>合格発表</th><td><b>11月1日から</b></td><td>12月1日から</td><td>3月31日まで</td></tr>
</tbody></table></div>
<p class="small">「公募推薦」「指定校推薦」は、学校推薦型選抜の中の種類です。年内入試は、この2つの入試をまとめた呼び方です。学校推薦型選抜のくわしい仕組みは<a href="/suisen">学校推薦型選抜とは</a>にまとめています。</p>
</section>

<section class="ch" id="c3"><p class="no"><b>03</b>SCHEDULE</p><h2>出願は9月1日から。<br>一般選抜より5か月早い。</h2>
<p class="lead">2027年度入試（2026年度に実施）の、実施要項で決まっている日付です。各大学の日程は、この範囲の中で決まります。</p>
<ul class="tl">
<li class="hot"><span class="d">2026年9月1日から</span><span>総合型選抜の出願受付</span></li>
<li><span class="d">2026年11月1日から</span><span>総合型選抜の合格発表／学校推薦型選抜の出願受付</span></li>
<li><span class="d">2026年12月1日から</span><span>学校推薦型選抜の合格発表</span></li>
<li><span class="d">2026年12月15日まで</span><span>各大学が一般選抜などの募集要項を発表</span></li>
<li><span class="d">2027年1月16日・17日</span><span>大学入学共通テスト（本試験）</span></li>
<li><span class="d">2027年2月1日〜3月25日</span><span>一般選抜の個別試験</span></li>
</ul>
<p>実際の出願は、大学のウェブ出願の登録が8月中に始まることも多く、<mark>志望理由書は夏休みのうちに仕上がっている</mark>のが目安になります。高2の冬から合格発表までの動きは、月ごとに<a href="/calendar">年内入試カレンダー</a>にまとめています。</p>
</section>

<section class="ch" id="c4"><p class="no"><b>04</b>NUMBERS</p><h2>入学者の、<br>5人に1人。</h2>
<p class="lead">文部科学省の「国公私立大学・短期大学入学者選抜実施状況の概要」から、大学の入学者に占める割合を並べました。</p>
<ul class="nums">
<li><span class="v">21.0<small>%</small></span><p><b>2026年度、総合型選抜で入学した人の割合</b>（大学全体、136,733人）。</p></li>
<li><span class="v">24.5<small>%</small></span><p><b>私立大学では、およそ4人に1人。</b>国立は8.1%、公立は6.5%です。</p></li>
<li><span class="v">33.4<small>%</small></span><p><b>学校推薦型選抜で入学した人の割合。</b>年内入試を合わせると、半分を超えます。</p></li>
</ul>
<div class="tw"><table class="num"><thead><tr><th>入学年度</th><th class=n>国立</th><th class=n>公立</th><th class=n>私立</th><th class=n>大学全体</th></tr></thead><tbody>
<tr><th>2024年度</th><td class=n>6.1%</td><td class=n>4.5%</td><td class=n>19.0%</td><td class=n><b>16.1%</b></td></tr>
<tr><th>2025年度</th><td class=n>7.7%</td><td class=n>6.0%</td><td class=n>22.8%</td><td class=n><b>19.5%</b></td></tr>
<tr><th>2026年度</th><td class=n>8.1%</td><td class=n>6.5%</td><td class=n>24.5%</td><td class=n><b>21.0%</b></td></tr>
</tbody></table></div>
<p class="small">総合型選抜で入学した人の割合。2025年度から集計の区分が整理されたため、2024年度以前とは単純に比べられないと注記されています。</p>
</section>

<section class="ch" id="c5"><p class="no"><b>05</b>WHAT COUNTS</p><h2>見られるのは、<br>書いたこと、話したこと。</h2>
<p class="lead">実施要項が必ず使うとしている書類と面接、そして学力の評価。それぞれについて、このサイトのくわしい記事があります。</p>
<h3>志望理由書・活動報告書</h3>
<p>本人が書く書類は、総合型選抜で必ず評価に使われます。実施要項は、書類をもとにしたプレゼンテーションなどで「積極的に活用」することも大学に求めています。書いたことは、面接で深く聞かれると考えておきます。→ <a href="/gokui/shibou">志望理由書の極意</a>、<a href="/column/kaibou">落ちた志望理由書を、解剖する。</a></p>
<h3>面接</h3>
<p>面接は総合型選抜で必ず行われ、集団討論やプレゼンテーション、口頭試問の形をとることもあります。→ <a href="/giho/kincho">面接前の緊張をほぐす、科学的な方法</a>、<a href="/giho/presentation">プレゼンの技法</a></p>
<h3>小論文・口頭試問など</h3>
<p>学力を見る方法として、小論文や口頭試問を使う大学が多くあります。読んで、考えて、筋道を立てて書く力が問われます。→ <a href="/giho/logic">ロジカルシンキング</a>、<a href="/giho/dokusho">科学的な読書の仕方</a>、<a href="/jiji/">時事のまとめ</a></p>
<h3>調査書と評定</h3>
<p>大学は調査書の成績の欄だけでなく、ほかの記載も活用するとされています。また、大学は具体的な評定を出願の条件にすることができます。→ <a href="/giho/hyotei">評定平均をザクザク稼ぐ方法</a></p>
</section>

<section class="ch" id="c6"><p class="no"><b>06</b>READ BY THEME</p><h2>テーマ別に読む</h2>
<p class="lead">このサイトの記事を、総合型選抜の準備で出てくるテーマごとに並べました。</p>

<div class="th"><h3>志望理由書<a href="/gokui/shibou">まとめを読む →</a></h3><ul class="shelf">
${card('/gokui/shibou')}${card('/column/kaibou')}${card('/column/gutai-chusho')}${card('/column/ai')}
</ul></div>

<div class="th"><h3>学部を選ぶ・学部別の対策<a href="/gakubu/">まとめを読む →</a></h3><ul class="shelf">
${card('/gakubu/')}${card('/shindan')}${card('/kw/')}
</ul></div>

<div class="th"><h3>大学別の対策</h3><ul class="shelf">
${DAIGAKU.map(p => card(p)).join('')}${card('/hondana/')}
</ul></div>

<div class="th"><h3>面接・話す力</h3><ul class="shelf">
${soon('面接の極意', '面接で何を聞かれ、どう答えるか。')}${card('/giho/kincho')}${card('/giho/presentation')}${card('/giho/interview')}
</ul></div>

<div class="th"><h3>小論文・考える力</h3><ul class="shelf">
${soon('小論文の極意', '課題文の読み方から、書き方まで。')}${card('/giho/logic')}${card('/giho/dokusho')}${card('/giho/fukugan')}
</ul></div>

<div class="th"><h3>時事・キーワード<a href="/jiji/">まとめを読む →</a></h3><ul class="shelf">
${card('/jiji/')}${card('/kw/')}${card('/jiji/ai')}${card('/jiji/kodomo')}${card('/jiji/jinko')}${card('/jiji/kiko')}
</ul></div>

<div class="th"><h3>準備とスケジュール</h3><ul class="shelf">
${card('/suisen')}${card('/calendar')}${card('/giho/hyotei')}${card('/column/oya')}${card('/column/juku')}${card('/column/beikoku-ao')}
</ul></div>
</section>

<section class="ch" id="faq"><p class="no"><b>Q</b>FAQ</p><h2>よくある質問</h2><div class="faq">
${FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n')}
</div></section>

<section class="srcs" aria-labelledby="src-h"><h2 id="src-h">出典</h2><ul>
<li><a href="https://www.mext.go.jp/content/20260529-mxt_daigakuc02--000010813_1.pdf" target="_blank" rel="noopener">令和９年度大学入学者選抜実施要項（文部科学省、2026年5月27日）</a></li>
<li><a href="https://www.mext.go.jp/b_menu/houdou/2020/1414952_00001.html" target="_blank" rel="noopener">令和８年度国公私立大学・短期大学入学者選抜実施状況の概要（文部科学省）</a></li>
</ul></section>
`;
  out['sogo.html'] = h + foot('総合型選抜とは');
}

/* ================= /gakubu/ 学部別の対策 ================= */
{
  const url = '/gakubu/';
  const FAC = NZ.filter(x => x.c === 'gakubu' && x.p.startsWith('/gakubu/'));
  // 系統でまとめる（学部名で振り分け。新しい学部はどこにも当たらなければ「そのほか」へ）
  const GROUPS = [
    ['法・政治・経済・経営', ['hou', 'keizai', 'keiei']],
    ['社会・国際・心理', ['shakai', 'kokusai', 'shinri']],
    ['教育・福祉・保育', ['kyoiku', 'fukushi', 'hoiku']],
    ['医療・薬', ['kango', 'yakugaku']],
    ['情報・建築・デザイン', ['ds', 'kenchiku', 'design']],
  ];
  const slug = p => p.replace('/gakubu/', '');
  const used = new Set();
  const groups = GROUPS.map(([name, s]) => { const list = FAC.filter(x => s.includes(slug(x.p))); list.forEach(x => used.add(x.p)); return [name, list]; });
  const rest = FAC.filter(x => !used.has(x.p));
  if (rest.length) groups.push(['そのほかの学部', rest]);
  // 辞典の分野ページ（学部とつながるもの）
  const KWF = [['/kw/seiji', '政治'], ['/kw/horitsu', '法律'], ['/kw/keizai', '経済学'], ['/kw/business', 'ビジネス・経営'], ['/kw/shakai', '社会学'], ['/kw/kokusai', '国際'], ['/kw/shinri', '心理学'], ['/kw/kyoiku', '教育'], ['/kw/fukushi', '福祉'], ['/kw/iryo', '医療・生命'], ['/kw/joho', '情報・AI'], ['/kw/geijutsu', '芸術']];
  const n = FAC.length;
  const title = `学部別の総合型選抜対策｜${n}学部の志望理由書と面接で何を語るか｜${SITE}`;
  const desc = `法学部、経済学部、社会学部、心理学部、教育学部、看護学部など${n}学部の総合型選抜対策をまとめました。学部ごとに、何を学ぶところか、志望理由書と面接で何を語るか、読んでおきたい本を解説。学部診断とキーワード辞典もあわせて使えます。`;
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'CollectionPage', '@id': B + url, name: '学部別の総合型選抜対策', url: B + url, inLanguage: 'ja', description: desc, author: AUTHOR, publisher: PUB, datePublished: PUBLISHED, dateModified: MODIFIED,
      mainEntity: { '@type': 'ItemList', itemListElement: FAC.map((x, i) => ({ '@type': 'ListItem', position: i + 1, url: B + x.p, name: x.t })) } },
    crumbLd([['トップ', '/'], ['総合型選抜とは', '/sogo'], ['学部別の対策']]) ] };
  let h = head({ url, title, desc, og: '/og/cover/hou.jpg', ld, theme: '#13563f' });
  h += `<body style="--c1:#13563f;--c2:#f2b33d;--c3:#5ad1a8;--c4:#6f9cf0">
<header class="nzh"><div class="nzh-in"><a class="nzh-b" href="/"><b>年内入試攻略<i>まるごとゼミ</i></b><small>総合型選抜9年選手運営</small></a></div></header>
<main class="page">
<nav class="crumb" aria-label="パンくずリスト"><a href="/">トップ</a><span>/</span><a href="/sogo">総合型選抜とは</a><span>/</span>学部別の対策</nav>

<section class="st" aria-labelledby="h">
  <p class="k">学部別の攻略法</p>
  <h1 id="h"><span class="u">${n}学部の、志望理由書と面接</span>学部別の総合型選抜対策</h1>
  <p class="ld">総合型選抜の志望理由書は、<b>「その学部で何を学びたいか」が書けているかどうか</b>で決まります。学部ごとに、何をするところか、志望理由書と面接で何を語るか、読んでおきたい本をまとめました。</p>
</section>

<section class="ch" id="c1"><p class="no"><b>01</b>BY FACULTY</p><h2>学部から選ぶ</h2>
${groups.map(([name, list]) => `<div class="th"><h3>${esc(name)}</h3><ul class="shelf">
${list.map(x => card(x.p, { t: x.t, h: x.h })).join('')}
</ul></div>`).join('\n')}
</section>

<section class="ch" id="c2"><p class="no"><b>02</b>NOT SURE YET</p><h2>まだ決まって<br>いないなら。</h2>
<p class="lead">学部が決まらないうちは、志望理由書は書けません。まずは自分に近い学部を知るところから。</p>
<ul class="shelf">${card('/shindan')}${card('/kw/')}</ul>
</section>

<section class="ch" id="c3"><p class="no"><b>03</b>KEYWORDS</p><h2>学部の言葉を<br>知っておく。</h2>
<p class="lead">志望理由書や面接で、学部の学びを自分の言葉で語るための言葉を、分野ごとに集めています。</p>
<div class="kwl">${KWF.map(([p, t]) => `<a href="${p}">${esc(t)}のキーワード</a>`).join('')}</div>
</section>

<section class="ch" id="c4"><p class="no"><b>04</b>NEXT</p><h2>学部が決まったら。</h2>
<ul class="shelf">${card('/gokui/shibou')}${card('/daigaku/keio-hou-fit')}${card('/calendar')}</ul>
<p style="margin-top:18px"><a href="/sogo">総合型選抜とは（仕組み・日程・テーマ別の記事）へ →</a></p>
</section>
`;
  out['gakubu/index.html'] = h + foot('学部別の総合型選抜対策');
}

/* ================= /suisen 学校推薦型選抜とは ================= */
{
  const url = '/suisen';
  const title = '学校推薦型選抜とは？公募制・指定校制の違い、総合型との違い、国公立の推薦を公式資料で解説｜' + SITE;
  const desc = '学校推薦型選抜（推薦入試）とは何かを、文部科学省の実施要項と入学者選抜の統計から解説。公募制と指定校制の違い、総合型選抜との違い、国公立大学の推薦と共通テスト、2027年度入試の日程、評定・面接・小論文の準備までまとめた入口です。';
  const FAQ = [
    ['学校推薦型選抜と指定校推薦は何が違いますか？', '指定校推薦は、学校推薦型選抜の中の種類の一つです。学校推薦型選抜には、条件を満たせばどの高校からでも出願できる「公募制」と、大学が指定した高校の生徒だけが出願できる「指定校制」があります。どちらも高校の校長の推薦が必要です。'],
    ['学校推薦型選抜の「公募制」とは何ですか？', '大学が示す出願の条件（推薦要件）を満たし、高校の校長の推薦を受けられれば、どの高校からでも出願できる方式です。評定平均などの条件は大学ごとに違うので、募集要項で確かめてください。'],
    ['総合型選抜と学校推薦型選抜は、両方受けられますか？', '大学や方式によって決まりが違います。日程の上では、総合型選抜の合格発表が11月1日から、学校推薦型選抜の出願が11月1日からなので、総合型選抜の結果を見てから推薦に出願する流れもあり得ます。専願（合格したら入学する約束）の方式もあるため、出願前に募集要項の「併願」の項目を確かめてください。'],
    ['学校推薦型選抜に評定はいくつ必要ですか？', '大学によります。実施要項では、大学が「一定水準以上の具体的な評定の獲得」を出願の条件にできるとされています。必要な評定平均は大学・学部ごとに違うので、志望校の募集要項で確かめてください。'],
    ['国公立大学の学校推薦型選抜に共通テストは必要ですか？', '大学によって、共通テストを課す推薦と課さない推薦があります。共通テストを課す場合は、合格発表が共通テストの後になります。志望校の募集要項で、共通テストの有無と科目を確かめてください。'],
  ];
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Article', '@id': B + url + '#article', headline: '学校推薦型選抜とは？公募制・指定校制の違い、総合型との違い、国公立の推薦を公式資料で解説', description: desc, url: B + url, mainEntityOfPage: B + url, inLanguage: 'ja', image: B + '/og/share/suisen.jpg', datePublished: PUBLISHED_S, dateModified: PUBLISHED_S, author: AUTHOR, publisher: PUB,
      about: { '@type': 'Thing', name: '学校推薦型選抜' },
      hasPart: ['/shiteiko', '/sogo', '/calendar', '/giho/hyotei', '/gokui/shibou', ...SUISEN_D].map(p => ({ '@type': 'WebPage', url: B + p })) },
    { '@type': 'FAQPage', '@id': B + url + '#faq', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    crumbLd([['トップ', '/'], ['学校推薦型選抜とは']]) ] };
  let h = head({ url, title, desc, og: '/og/share/suisen.jpg', ld, theme: '#5a2a6e' });
  h += `<body style="--c1:#5a2a6e;--c2:#ffb347;--c3:#5fd0c8;--c4:#ff7aa2">
<header class="nzh"><div class="nzh-in"><a class="nzh-b" href="/"><b>年内入試攻略<i>まるごとゼミ</i></b><small>総合型選抜9年選手運営</small></a></div></header>
<main class="page">
<nav class="crumb" aria-label="パンくずリスト"><a href="/">トップ</a><span>/</span>学校推薦型選抜とは</nav>

<section class="st" aria-labelledby="h">
  <p class="k">はじめての推薦入試</p>
  <h1 id="h"><span class="u">公募制・指定校制・国公立の推薦まで</span>学校推薦型選抜とは</h1>
  <span class="yr">2027年度入試（2026年実施）の実施要項にもとづく</span>
  <p class="ld">学校推薦型選抜は、<b>高校の校長の推薦を受けて出願する入試</b>です。昔の「推薦入試」が名前を変えたもので、いまは大学の入学者のおよそ3人に1人がこの入試で入っています。文部科学省の資料から、公募制と指定校制の違い、総合型選抜との違い、国公立大学の推薦をまとめました。</p>
</section>

<section class="sum" aria-labelledby="sum-h"><p class="kk">SUMMARY</p><h2 id="sum-h">3分でわかる要点</h2><ol>
<li>学校推薦型選抜は、<b>出身高校の校長の推薦にもとづき、調査書を主な資料にする</b>入試です。自分の意志だけでは出願できません。</li>
<li>大学が出す条件（推薦要件）を満たした人が出願できます。<b>評定平均を条件にする大学</b>もあります。</li>
<li>どの高校からでも出せる<b>「公募制」</b>と、大学が指定した高校の生徒だけが出せる<b>「指定校制」</b>があります。</li>
<li>出願は<b>11月1日から</b>、合格発表は<b>12月1日から</b>。総合型選抜より2か月あとです。</li>
<li>2026年度の大学入学者のうち<b>33.4%</b>が学校推薦型選抜でした。私立大学では37.8%です。</li>
</ol></section>

<nav class="toc" aria-label="目次"><p class="kk">CONTENTS</p><ol>
<li><a href="#c1"><i>01</i><span>学校推薦型選抜とは</span></a></li>
<li><a href="#c2"><i>02</i><span>公募制と指定校制の違い</span></a></li>
<li><a href="#c3"><i>03</i><span>総合型選抜との違い</span></a></li>
<li><a href="#c4"><i>04</i><span>国公立大学の推薦</span></a></li>
<li><a href="#c5"><i>05</i><span>日程と数字</span></a></li>
<li><a href="#c6"><i>06</i><span>何を準備するか</span></a></li>
<li><a href="#faq"><i>Q</i><span>よくある質問</span></a></li>
</ol></nav>

<section class="ch" id="c1"><p class="no"><b>01</b>WHAT IT IS</p><h2>高校が、<br>あなたを送り出す入試。</h2>
<p class="lead">文部科学省の「大学入学者選抜実施要項」は、学校推薦型選抜を、<mark>出身高校の校長の推薦にもとづき、調査書を主な資料にして評価する入試</mark>と位置づけています。</p>
<p>実施要項は、学校推薦型選抜を「自らの意志のみで出願できるものではない」入試としています。ここが、自分で出願できる総合型選抜との一番の違いです。大学は、どんな人を推薦してほしいか（推薦要件）を、できるだけ具体的に募集要項に書くことになっています。実施要項が求めているのは、次のようなことです。</p>
<ul class="pts">
<li><b>学力を見る方法を1つ以上使う。</b>調査書や推薦書だけで決めず、小論文、プレゼンテーション、口頭試問、実技、教科・科目のテスト、資格・検定試験の成績、大学入学共通テストのどれかを必ず使います。</li>
<li><b>面接をする。</b>ディベート、集団討論、プレゼンテーション、口頭試問なども面接に含まれます。ただし、合格したら入学すると約束して受ける非公募型（指定校制など）では、面接をするかどうかを大学が決められます。</li>
<li><b>推薦書に、学びと活動をふまえた評価を書いてもらう。</b>高校の先生が書く推薦書には、本人の学習歴や活動歴をふまえた評価が求められます。</li>
</ul>
<p class="small">学校推薦型選抜の募集人員は、学部などの入学定員の5割までと決められています。</p>
</section>

<section class="ch" id="c2"><p class="no"><b>02</b>TWO TYPES</p><h2>公募制と、<br>指定校制。</h2>
<p class="lead">学校推薦型選抜には、大きく2つの出し方があります。実施要項では、指定校制のような方式を「非公募型」と書いています。</p>
<div class="tw"><table class="vs"><thead><tr><th>項目</th><th>公募制</th><th>指定校制</th></tr></thead><tbody>
<tr><th>出願できる人</th><td>推薦要件を満たせば、どの高校からでも</td><td>大学が指定した高校の生徒だけ</td></tr>
<tr><th>高校の推薦</th><td>必要</td><td>必要。高校ごとの推薦枠に入る</td></tr>
<tr><th>最初の関門</th><td>出願の条件（評定など）を満たすこと</td><td>高校の中で推薦される人に選ばれること（校内選考）</td></tr>
<tr><th>面接</th><td>必ず行う</td><td>入学を約束して受ける方式なら、大学の判断で省ける</td></tr>
<tr><th>どこで分かるか</th><td>大学の募集要項</td><td>大学から高校に届く案内（高校の進路の先生に聞く）</td></tr>
</tbody></table></div>
<p>指定校制は、どの大学からどれだけ推薦枠が来ているかが高校ごとに違います。<mark>まずは自分の高校の進路の先生に、指定校の一覧と校内選考の時期を聞く</mark>ところから始めます。2つの違いは<a href="/shiteiko">指定校推薦と公募推薦の違い</a>でくわしく比べています。</p>
</section>

<section class="ch" id="c3"><p class="no"><b>03</b>DIFFERENCES</p><h2>推薦は、学校が送り出す。<br>総合型は、自分で出る。</h2>
<p class="lead">年内に結果が出る入試には、総合型選抜と学校推薦型選抜の2つがあります。実施要項にもとづいて並べました。</p>
<div class="tw"><table class="vs"><thead><tr><th>項目</th><th>学校推薦型選抜</th><th>総合型選抜</th></tr></thead><tbody>
<tr><th>出願</th><td>高校の校長の推薦が必要</td><td>自分の意志で出願できる</td></tr>
<tr><th>主な資料</th><td>調査書（高校の成績など）と推薦書</td><td>本人が書く書類と面接</td></tr>
<tr><th>面接</th><td>必ず行う（一部の例外あり）</td><td>必ず行う</td></tr>
<tr><th>学力の評価</th><td>小論文・口頭試問・共通テストなどから1つ以上</td><td>同じく1つ以上</td></tr>
<tr><th>出願の受付</th><td>11月1日から</td><td>9月1日から</td></tr>
<tr><th>合格発表</th><td>12月1日から</td><td>11月1日から</td></tr>
</tbody></table></div>
<p>総合型選抜の合格発表（11月1日から）と、学校推薦型選抜の出願（11月1日から）は日程がつながっています。そのため、<mark>総合型選抜の結果を見てから、推薦に出願する</mark>ことも日程の上ではできます。ただし、専願（合格したら入学する約束）の方式もあるので、両方を考えるなら出願前に募集要項の「併願」の項目を確かめてください。総合型選抜のくわしい仕組みは<a href="/sogo">総合型選抜とは</a>にまとめています。</p>
</section>

<section class="ch" id="c4"><p class="no"><b>04</b>NATIONAL &amp; PUBLIC</p><h2>国公立の推薦は、<br>共通テストを見る。</h2>
<p class="lead">国公立大学の学校推薦型選抜には、<mark>大学入学共通テストを課すものと、課さないもの</mark>があります。</p>
<p>実施要項は、総合型選抜と学校推薦型選抜でも共通テストを使えるとしています。共通テストを課す推薦では、合格発表が共通テストの後になり、一般選抜の試験日の前日までのなるべく早い日に発表されます。共通テストを課さない推薦は、ほかの推薦と同じく12月1日から発表できます。</p>
<p>2026年度、国立大学の入学者のうち学校推薦型選抜で入った人は12.8%でした。私立大学（37.8%）より少なく、募集人員も学部ごとに数人から数十人のことが多いので、<b>志望校の募集要項で、共通テストの有無と科目、推薦できる人数（高校ごとの上限）を早めに確かめる</b>ことが大切です。</p>
</section>

<section class="ch" id="c5"><p class="no"><b>05</b>SCHEDULE &amp; NUMBERS</p><h2>出願は11月1日から。<br>入学者の、3人に1人。</h2>
<p class="lead">2027年度入試（2026年度に実施）の、実施要項で決まっている日付です。</p>
<ul class="tl">
<li><span class="d">2026年9月1日から</span><span>総合型選抜の出願受付</span></li>
<li class="hot"><span class="d">2026年11月1日から</span><span>学校推薦型選抜の出願受付（総合型選抜の合格発表も）</span></li>
<li class="hot"><span class="d">2026年12月1日から</span><span>学校推薦型選抜の合格発表（共通テストを課さない場合）</span></li>
<li><span class="d">2027年1月16日・17日</span><span>大学入学共通テスト（本試験）</span></li>
<li><span class="d">一般選抜の試験日の前日まで</span><span>共通テストを課す学校推薦型選抜の合格発表</span></li>
<li><span class="d">2027年2月1日〜3月25日</span><span>一般選抜の個別試験</span></li>
</ul>
<ul class="nums">
<li><span class="v">33.4<small>%</small></span><p><b>2026年度、学校推薦型選抜で入学した人の割合</b>（大学全体、217,276人）。</p></li>
<li><span class="v">37.8<small>%</small></span><p><b>私立大学では、3人に1人を超えます。</b>国立大学は12.8%です。</p></li>
<li><span class="v">54.4<small>%</small></span><p><b>総合型選抜（21.0%）と合わせた年内入試の割合。</b>大学に入る人の半分を超えます。</p></li>
</ul>
<p>高2の冬から合格発表までの動きは、月ごとに<a href="/calendar">年内入試カレンダー</a>にまとめています。</p>
</section>

<section class="ch" id="c6"><p class="no"><b>06</b>PREPARE</p><h2>何を、準備するか。</h2>
<p class="lead">推薦は「調査書を主な資料に」する入試です。高3の秋に急にどうにかできる部分は多くありません。</p>
<h3>評定と、校内選考</h3>
<p>大学は、評定平均などを出願の条件にできます。指定校制では、高校の中で推薦される人に選ばれることが最初の関門です。調査書には成績の欄だけでなく、ほかの記載も活用するとされています。→ <a href="/giho/hyotei">評定平均をザクザク稼ぐ方法</a></p>
<h3>志望理由書・活動報告書</h3>
<p>実施要項は、総合型選抜と学校推薦型選抜で、本人が書く資料をプレゼンテーションなどで積極的に活用するよう大学に求めています。→ <a href="/gokui/shibou">志望理由書の極意</a>、<a href="/column/kaibou">落ちた志望理由書を、解剖する。</a></p>
<h3>面接と小論文</h3>
<p>面接は原則として必ず行われ、学力を見る方法として小論文や口頭試問を使う大学も多くあります。→ <a href="/giho/kincho">面接前の緊張をほぐす、科学的な方法</a>、<a href="/giho/logic">ロジカルシンキング</a></p>

${SUISEN_D.length ? `<div class="th"><h3>国公立大学の学校推薦型選抜</h3><ul class="shelf">
${SUISEN_D.map(p => card(p)).join('')}
</ul></div>` : ''}

<div class="th"><h3>あわせて読む</h3><ul class="shelf">
${card('/shiteiko')}${card('/sogo')}${card('/calendar')}${card('/giho/hyotei')}${card('/gokui/shibou')}${card('/column/oya')}
</ul></div>
</section>

<section class="ch" id="faq"><p class="no"><b>Q</b>FAQ</p><h2>よくある質問</h2><div class="faq">
${FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n')}
</div></section>

<section class="srcs" aria-labelledby="src-h"><h2 id="src-h">出典</h2><ul>
<li><a href="https://www.mext.go.jp/content/20260529-mxt_daigakuc02--000010813_1.pdf" target="_blank" rel="noopener">令和９年度大学入学者選抜実施要項（文部科学省、2026年5月27日）</a></li>
<li><a href="https://www.mext.go.jp/b_menu/houdou/2020/1414952_00001.html" target="_blank" rel="noopener">令和８年度国公私立大学・短期大学入学者選抜実施状況の概要（文部科学省）</a></li>
</ul></section>
`;
  out['suisen.html'] = h + foot('学校推薦型選抜とは');
}

/* ================= /shiteiko 指定校推薦と公募推薦の違い ================= */
{
  const url = '/shiteiko';
  const H = '指定校推薦と公募推薦の違い｜出願できる人・校内選考・面接・日程を公式資料で比較';
  const title = H + '｜' + SITE;
  const desc = '指定校推薦と公募推薦は、どちらも学校推薦型選抜の出し方の一つです。出願できる人、校内選考、面接の扱い、合格後の辞退、日程の違いを、文部科学省の大学入学者選抜実施要項と大学の募集要項をもとに比べました。';
  const TU = 'https://www.tohtech.ac.jp/admission/requirements/pdf/koubo.pdf';
  const FAQ = [
    ['指定校推薦と公募推薦の違いは何ですか？', 'どちらも学校推薦型選抜で、高校の校長の推薦が必要です。違いは出願できる人です。公募推薦は、大学が示す条件を満たせばどの高校からでも出願できます。指定校推薦は、大学が指定した高校の生徒だけが出願でき、高校ごとの推薦枠に入るための校内選考があります。'],
    ['指定校推薦には面接がないのですか？', '必ずなくなるわけではありません。文部科学省の実施要項では、面接は原則として必ず行いますが、合格したら入学することを確約して受ける非公募型（指定校推薦など）では、面接をするかどうかを大学が判断できるとされています。たとえば東北工業大学の指定校推薦（2025年度の要項）は、3分のプレゼンテーションを含む面接を行っています。'],
    ['指定校推薦の枠は、どこで分かりますか？', '大学から高校に届く案内で決まるため、自分の高校の進路の先生に聞くのが確実です。どの大学から何人分の枠が来ているか、出願に必要な評定などの条件は、高校ごとに違います。'],
    ['公募推薦は、ほかの大学と併願できますか？', '大学によって決まりが違います。合格したら入学することを出願の条件にしている大学（専願）もあります。国公立大学の学校推薦型選抜は、1つの大学・学部にしか出願できません。必ず志望校の募集要項の「出願資格」と「併願」の項目を確かめてください。'],
    ['推薦で合格して入学手続をしたあと、辞退するとどうなりますか？', '文部科学省の実施要項では、3月31日までに入学を辞退した人には授業料などを原則として返すこととされていますが、学校推薦型選抜に合格して入学の契約を結んだ人は、その原則から外されています。推薦は高校が責任をもって送り出す入試なので、出願する前に本当に進学するかを決めておく必要があります。'],
  ];
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Article', '@id': B + url + '#article', headline: H, description: desc, url: B + url, mainEntityOfPage: B + url, inLanguage: 'ja', image: B + '/og/share/shiteiko.jpg', datePublished: PUBLISHED_S, dateModified: PUBLISHED_S, author: AUTHOR, publisher: PUB,
      about: [{ '@type': 'Thing', name: '指定校推薦' }, { '@type': 'Thing', name: '公募推薦' }, { '@type': 'Thing', name: '学校推薦型選抜' }],
      isPartOf: { '@type': 'WebPage', url: B + '/suisen' } },
    { '@type': 'FAQPage', '@id': B + url + '#faq', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    crumbLd([['トップ', '/'], ['学校推薦型選抜とは', '/suisen'], ['指定校推薦と公募推薦の違い']]) ] };
  let h = head({ url, title, desc, og: '/og/share/shiteiko.jpg', ld, theme: '#3b2a7a' });
  h += `<body style="--c1:#3b2a7a;--c2:#ff6b4a;--c3:#3fc7b4;--c4:#ffd166">
<header class="nzh"><div class="nzh-in"><a class="nzh-b" href="/"><b>年内入試攻略<i>まるごとゼミ</i></b><small>総合型選抜9年選手運営</small></a></div></header>
<main class="page">
<nav class="crumb" aria-label="パンくずリスト"><a href="/">トップ</a><span>/</span><a href="/suisen">学校推薦型選抜とは</a><span>/</span>指定校推薦と公募推薦</nav>

<section class="st" aria-labelledby="h">
  <p class="k">推薦入試の2つの出し方</p>
  <h1 id="h"><span class="u">学校推薦型選抜の中の</span>指定校推薦と公募推薦の違い</h1>
  <span class="yr">2027年度入試（2026年実施）の実施要項にもとづく</span>
  <p class="ld">指定校推薦も公募推薦も、<b>どちらも学校推薦型選抜</b>です。高校の校長の推薦が要るのは同じで、違うのは<b>だれが出願できるか</b>。そこから、最初の関門、面接の扱い、日程の違いが生まれます。文部科学省の実施要項と、大学の募集要項から比べました。</p>
</section>

<section class="sum" aria-labelledby="sum-h"><p class="kk">SUMMARY</p><h2 id="sum-h">3分でわかる要点</h2><ol>
<li>公募推薦は、大学の条件を満たせば<b>どの高校からでも</b>出願できる。指定校推薦は、<b>大学が指定した高校の生徒だけ</b>。</li>
<li>指定校推薦の最初の関門は、高校ごとの推薦枠に入るための<b>校内選考</b>。枠と条件は、高校に届く案内で分かります。</li>
<li>面接は原則として必ず行います。ただし<b>入学を確約して受ける非公募型（指定校など）は、面接をするか大学が決められます</b>。</li>
<li>日程は大学ごとに違います。同じ大学でも、<b>指定校の方が先に決まる</b>例があります。</li>
<li>推薦で合格して入学手続をすると、3月31日までに辞退しても<b>授業料などを返す原則の対象から外れます</b>。</li>
</ol></section>

<nav class="toc" aria-label="目次"><p class="kk">CONTENTS</p><ol>
<li><a href="#c1"><i>01</i><span>ひと目でわかる違い</span></a></li>
<li><a href="#c2"><i>02</i><span>実施要項で決まっていること</span></a></li>
<li><a href="#c3"><i>03</i><span>同じ大学で比べる</span></a></li>
<li><a href="#c4"><i>04</i><span>確かめる順番</span></a></li>
<li><a href="#faq"><i>Q</i><span>よくある質問</span></a></li>
</ol></nav>

<section class="ch" id="c1"><p class="no"><b>01</b>AT A GLANCE</p><h2>違うのは、<br>だれが出せるか。</h2>
<p class="lead">文部科学省の実施要項は、学校推薦型選抜を<mark>出身高校の校長の推薦にもとづく入試</mark>としています。指定校推薦も公募推薦も、この中の出し方の違いです。</p>
<div class="tw"><table class="vs"><thead><tr><th>項目</th><th>公募推薦</th><th>指定校推薦</th></tr></thead><tbody>
<tr><th>出願できる人</th><td>大学の条件を満たせば、どの高校からでも</td><td>大学が指定した高校の生徒だけ</td></tr>
<tr><th>高校の推薦</th><td>必要</td><td>必要。高校ごとの推薦枠に入る</td></tr>
<tr><th>最初の関門</th><td>出願の条件（評定など）を満たすこと</td><td>高校の中で推薦される人に選ばれること（校内選考）</td></tr>
<tr><th>条件が書かれている所</th><td>大学の募集要項（だれでも読める）</td><td>大学から高校に届く案内（進路の先生に聞く）</td></tr>
<tr><th>面接</th><td>原則として必ず行う</td><td>入学を確約して受ける方式なら、大学の判断で省ける</td></tr>
<tr><th>学力の評価</th><td colspan="2">小論文・口頭試問・教科のテスト・共通テストなどを、少なくとも1つ使う（どちらも同じ）</td></tr>
</tbody></table></div>
<p>実施要項は、指定校推薦という言葉は使わず、こうした方式を<b>「非公募型」</b>と書いています。公募推薦は、募集要項が公開され、条件を満たせばだれでも挑戦できる入試です。指定校推薦は、<mark>大学と高校のあいだで決まった枠</mark>に、高校が生徒を選んで送り出す入試です。</p>
</section>

<section class="ch" id="c2"><p class="no"><b>02</b>THE RULES</p><h2>実施要項で、<br>決まっていること。</h2>
<p class="lead">2027年度入試の「大学入学者選抜実施要項」で、学校推薦型選抜について決まっていることです。公募推薦にも指定校推薦にもかかります。</p>
<ul class="pts">
<li><b>推薦書に、学びと活動をふまえた評価を書いてもらう。</b>大学は、本人の学習歴や活動歴をふまえた記載を推薦書に求めます。</li>
<li><b>調査書や推薦書だけで決めない。</b>小論文、プレゼンテーション、口頭試問、実技、教科のテスト、資格・検定試験、共通テストのどれかを必ず使います。</li>
<li><b>面接は原則として必ず行う。</b>例外は、合格したら入学することを確約して受ける非公募型だけで、面接をするかを大学が決められます。</li>
<li><b>出願は11月1日から、判定結果の発表は12月1日から。</b>一般選抜の試験日の10日前までに発表します。</li>
<li><b>募集人員は入学定員の5割まで。</b>附属高校からの推薦の分も含みます。</li>
<li><b>合格したあとも、高校と大学で学びをつなぐ。</b>推薦した高校の指導のもとで入学までの学習計画を立てさせるなど、高大連携の取り組みが望ましいとされています。</li>
</ul>
<p>もう一つ、知っておきたい決まりがあります。3月31日までに入学を辞退した人には授業料などを原則として返すことになっていますが、<mark>学校推薦型選抜に合格して入学の契約を結んだ人は、この原則から外されています</mark>。推薦は、出す前に「ここに進む」と決めて受ける入試です。</p>
</section>

<section class="ch" id="c3"><p class="no"><b>03</b>SIDE BY SIDE</p><h2>同じ大学で、<br>比べてみる。</h2>
<p class="lead">指定校推薦と公募推薦の両方を行う例として、東北工業大学の2027年度の要項を見てみます。<mark>指定校推薦は、公募推薦より1か月ほど早く決まります</mark>。</p>
<div class="tw"><table class="stk"><thead><tr><th>項目</th><th>指定校推薦</th><th>公募推薦</th></tr></thead><tbody>
<tr><th>出願期間（必着）</th><td data-l="指定校推薦">2026年11月2日〜11月9日</td><td data-l="公募推薦">2026年11月30日〜12月9日</td></tr>
<tr><th>試験</th><td data-l="指定校推薦">11月19日</td><td data-l="公募推薦">12月18日（金）</td></tr>
<tr><th>合格発表</th><td data-l="指定校推薦">12月1日</td><td data-l="公募推薦">12月25日（金）</td></tr>
<tr><th>入学手続の締切</th><td data-l="指定校推薦">12月22日</td><td data-l="公募推薦">2027年1月15日（金）</td></tr>
<tr><th>評定の条件</th><td data-l="指定校推薦">高校に知らせた推薦条件（要項には数字なし）</td><td data-l="公募推薦">普通科（理数科を含む）3.3以上、そのほかの学科3.5以上</td></tr>
<tr><th>選抜方法</th><td data-l="指定校推薦">書類審査と、3分のプレゼンテーションを含む約10分の面接（2025年度の要項）</td><td data-l="公募推薦">書類審査30点、小論文40点（80分・800字以内）、面接30点（約10分）</td></tr>
<tr><th>専願</th><td data-l="指定校推薦">専願・現役に限る</td><td data-l="公募推薦">専願・現役に限る</td></tr>
</tbody></table></div>
<p>この大学では、指定校推薦の条件は<b>高校に知らせる</b>形で、要項には「高校別の基準・人数枠などは在籍校に問い合わせ」と書かれています。公募推薦は条件も配点も要項で公開されていて、<b>小論文がいちばん大きい</b>配点です。</p>
<p class="small">どの大学でもこの形とは限りません。日程・条件・専願かどうかは、必ず志望校の要項で確かめてください。</p>
</section>

<section class="ch" id="c4"><p class="no"><b>04</b>CHECK</p><h2>どちらで行くか、<br>確かめる順番。</h2>
<p class="lead">どちらが向いているかは、志望校と自分の成績しだいです。決める前に、この順で確かめます。</p>
<h3>1. 志望校の指定校枠が、自分の高校に来ているか</h3>
<p>指定校推薦の一覧は、高校の進路の先生が持っています。枠の数、評定などの条件、校内選考の時期と決め方を聞きます。<b>校内選考は、大学の出願よりかなり前に行われます。</b></p>
<h3>2. 公募推薦の条件を、自分が満たしているか</h3>
<p>志望校の募集要項で、評定の条件、英語資格などの条件、1つの高校から推薦できる人数を確かめます。評定は高3の1学期までの成績で決まることが多く、いまから上げられる余地は限られます。→ <a href="/giho/hyotei">評定平均をザクザク稼ぐ方法</a></p>
<h3>3. 専願かどうか、ほかの入試との日程</h3>
<p>合格したら入学する約束（専願）かどうかで、総合型選抜や一般選抜との組み合わせ方が変わります。国公立大学の学校推薦型選抜は、1つの大学・学部にしか出願できません。→ <a href="/sogo">総合型選抜とは</a>、<a href="/calendar">年内入試カレンダー</a></p>
<h3>4. 何で選ばれるか</h3>
<p>公募推薦では、上の東北工業大学のように小論文や面接に大きな配点をおく大学があります。指定校推薦でも、面接や志望理由書が求められることがあります。→ <a href="/gokui/shibou">志望理由書の極意</a>、<a href="/giho/kincho">面接前の緊張をほぐす、科学的な方法</a></p>

${SUISEN_D.length ? `<div class="th"><h3>国公立大学の学校推薦型選抜（公募）</h3><ul class="shelf">
${SUISEN_D.map(p => card(p)).join('')}
</ul></div>` : ''}

<div class="th"><h3>あわせて読む</h3><ul class="shelf">
${card('/suisen')}${card('/sogo')}${card('/calendar')}${card('/giho/hyotei')}${card('/gokui/shibou')}
</ul></div>
</section>

<section class="ch" id="faq"><p class="no"><b>Q</b>FAQ</p><h2>よくある質問</h2><div class="faq">
${FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n')}
</div></section>

<section class="srcs" aria-labelledby="src-h"><h2 id="src-h">出典</h2><ul>
<li><a href="https://www.mext.go.jp/content/20260529-mxt_daigakuc02--000010813_1.pdf" target="_blank" rel="noopener">令和９年度大学入学者選抜実施要項（文部科学省、2026年5月27日）</a></li>
<li><a href="${TU}" target="_blank" rel="noopener">2027年度 学生募集要項 学校推薦型選抜 公募制推薦型選抜（東北工業大学）</a></li>
<li><a href="https://www.tohtech.ac.jp/admission/requirements/pdf/siteikou.pdf" target="_blank" rel="noopener">学生募集要項 学校推薦型選抜 指定校推薦型選抜（東北工業大学、2025年度版）</a></li>
</ul>
<p>このページの事実は、文部科学省と大学が公開している資料から書いています（2026年12月9日に確認）。出願の前には、必ずその年度の募集要項を確認してください。</p></section>
`;
  out['shiteiko.html'] = h + foot('指定校推薦と公募推薦の違い');
}

for (const [f, html] of Object.entries(out)) fs.writeFileSync(path.join(ROOT, f), html);
console.log('wrote', Object.keys(out).join(', '));
