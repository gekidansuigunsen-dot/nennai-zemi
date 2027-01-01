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
  '/kw/': { t: '総合型選抜キーワードマップ', h: '小論文・面接・志望理由書で使える1007語を、25の分野に。', img: '/og/kw/index.jpg' },
  '/sogo': { t: '総合型選抜とは', h: '仕組み・日程・学校推薦型との違いと、テーマ別の記事。', img: '/og.jpg' },
  '/suisen': { t: '学校推薦型選抜とは', h: '公募制・指定校制の違い、総合型との違い、国公立の推薦。', img: '/og/cover/suisen.jpg' },
  '/shiteiko': { t: '指定校推薦と公募推薦の違い', h: '出願できる人、校内選考、面接、日程を公式資料で比べる。', img: '/og/cover/shiteiko.jpg' },
  '/gakubu/': { t: '学部別の総合型選抜対策', h: '学部ごとに、志望理由書と面接で何を語るか。', img: '/og/thumb/gakubu-hub.jpg' },
};
// 大学別のページ（daigaku/*.html）は自動で拾う：題名は h1、ひと言は .yr、表紙は手引きの表紙
const DAIGAKU_ALL = fs.readdirSync(path.join(ROOT, 'daigaku')).filter(f => f.endsWith('.html')).sort().map(f => {
  const s = fs.readFileSync(path.join(ROOT, 'daigaku', f), 'utf8');
  const strip = t => t.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  const h1 = (s.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || f;
  const t = strip(h1.replace(/<span class="t">[\s\S]*?<\/span>/, ''));
  const h = strip((s.match(/<span class="yr">([\s\S]*?)<\/span>/) || [])[1] || '');
  const p = '/daigaku/' + f.replace(/\.html$/, '');
  // 大学ごとの表紙絵（og/thumb/daigaku-<ページ名>.jpg）。手引きの本棚の絵は、まだ作っていないページだけで借りる
  const own = '/og/thumb/daigaku-' + f.replace(/\.html$/, '.jpg');
  EXTRA[p] = fs.existsSync(path.join(ROOT, own)) ? { t, h, img: own } : { t, h, img: '/og/cover/hondana.jpg', fit: 'contain' };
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
const FLOW = require('./flow.js')(card);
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
<link rel="manifest" href="/manifest.json"><link rel="apple-touch-icon" href="/img/pwa/apple-touch-icon.png"><meta name="apple-mobile-web-app-title" content="まるごとゼミ"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><script>if("serviceWorker"in navigator)addEventListener("load",function(){navigator.serviceWorker.register("/sw.js")})</script><script src="/a2hs.js?v=3" defer></script>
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
<link rel="stylesheet" href="/daigaku/daigaku.css?v=d11">
<link rel="stylesheet" href="/hub/hub.css?v=3">
<link rel="stylesheet" href="/nzh.css?v=6">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
`;
const authorOf = (P = PUBLISHED, M = MODIFIED) => `<aside class="nza" aria-label="執筆者"><p class="nza-k">執筆者</p><div class="nza-in"><img src="/favicon.png" alt="" width="56" height="56" loading="lazy"><div><b>総合型選抜9年選手</b><small>年内入試攻略まるごとゼミ 運営</small><p class="nza-d">執筆日 <time datetime="${P}">${jp(P)}</time><span>更新日 <time datetime="${M}">${jp(M)}</time></span></p><p>総合型選抜専門塾のトップ講師として8年勤務。1,000人以上の授業を行い、合格をサポートしてきた。総合型選抜がAO入試と呼ばれていた時代からの老害。</p><a href="/about">プロフィールを見る →</a></div></div></aside>`;
const author = authorOf();
const foot = (name, P, M) => `${P ? authorOf(P, M || P) : author}
</main>
<footer>${esc(name)}<br>監修｜総合型選抜9年選手<nav class="sitelinks" aria-label="サイト内リンク"><a href="/">トップ</a><a href="/shiru">はじめて</a><a href="/erabu">学部選び</a><a href="/kaku">攻略</a><a href="/fukameru">教養の扉</a><a href="/tokuten">無料特典・相談</a></nav><div class="nzf"><small>© 2026 年内入試攻略まるごとゼミ</small><a href="/about">運営者情報</a><a href="/privacy">プライバシーポリシー</a><a href="https://lin.ee/QtevyPN" target="_blank" rel="noopener">お問い合わせ</a></div></footer>
<script src="/t.js?v=app2" defer></script>
<script src="/tabbar.js?v=9kk12kg" defer></script>
<script src="/kw/data.js?v=4" defer></script>
<script src="/kw/cols.js?v=58hs" defer></script>
<script src="/kw/colink.js?v=9" defer></script>
<script src="/kw/inline.js?v=5" defer></script>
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
  const title = '総合型選抜とは？わかりやすく解説｜仕組み・日程・実施大学・学校推薦型との違い｜' + SITE;
  const MOD_SOGO = '2026-12-15';
  const desc = '総合型選抜（旧AO入試）とは何かを、文部科学省の資料からわかりやすく解説。大学の95.5%（745校）が実施し、入学者の5人に1人が利用。選考の流れ、評価されるもの、学校推薦型選抜・一般選抜との違い、2027年度入試の日程、向いている人と注意点までまとめた総合型選抜の入口です。';
  const FAQ = [
    ['総合型選抜とAO入試は何が違いますか？', '総合型選抜は、AO入試が2021年度入試から名前を変えたものです。名前が変わるときに、学力の評価を必ず入れることが決まりました。いまは、志望理由書などの書類と面接に加えて、小論文や口頭試問、共通テストなどのうち少なくとも1つで学力を見ることになっています。'],
    ['総合型選抜に評定（内申点）は関係ありますか？', '大学によります。実施要項では、大学が「一定水準以上の具体的な評定の獲得」を出願の条件にできるとされています。評定の条件がない大学もあれば、全体の評定が3.5以上などの条件を付ける大学もあります。志望校の募集要項で確かめてください。'],
    ['総合型選抜と学校推薦型選抜は併願できますか？', '大学や方式によって決まりが違います。総合型選抜は自分の意志で出願でき、学校推薦型選抜は高校の校長の推薦が必要です。専願（合格したら入学する約束）の方式もあるので、出願前に募集要項の「併願」の項目を確かめてください。'],
    ['総合型選抜をわかりやすく言うと、どんな入試ですか？', '学力テストの点数だけで決めるのではなく、志望理由書などの書類と面接で「この大学で何を学びたいのか、そのためにどんな準備をしてきたのか」を見る入試です。高校の校長の推薦はいらず、条件を満たせば自分の意志で出願できます。'],
    ['総合型選抜を実施している大学はどれくらいありますか？', '文部科学省の調査では、2026年度入試で総合型選抜を実施した大学は745校で、大学全体の95.5%です。国立75校（92.6%）、公立83校（84.7%）、私立587校（97.7%）で、ほとんどの大学に総合型選抜があります。ただし、学部や学科によっては実施していないこともあります。'],
    ['総合型選抜は専願ですか？', '専願（合格したら必ず入学する約束）の方式が多いものの、併願できる方式もあります。大学や方式ごとに決まりが違うので、募集要項の出願資格や「併願」の項目で確かめてください。'],
    ['総合型選抜はいつから準備すればいいですか？', '出願は早い大学で高3の9月1日から始まります。志望理由書には、高2までの活動や、学びたいことを考えたきっかけを書くことが多いので、高2の冬には志望する分野を考え始めると間に合います。月ごとの動きは年内入試カレンダーにまとめています。'],
  ];
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Article', '@id': B + url + '#article', headline: '総合型選抜とは？わかりやすく解説｜仕組み・日程・実施大学・学校推薦型との違い', description: desc, url: B + url, mainEntityOfPage: B + url, inLanguage: 'ja', image: B + '/og.jpg', datePublished: PUBLISHED, dateModified: MOD_SOGO, author: AUTHOR, publisher: PUB,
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

<section class="sum" aria-labelledby="sum-h"><h2 id="sum-h">3分でわかる要点</h2><ol>
<li>総合型選抜は<b>「詳細な書類審査」と「時間をかけた丁寧な面接」</b>を組み合わせる入試です。</li>
<li>志望理由書などの<b>本人が書く書類と、面接は必ず</b>評価に使われます。さらに、小論文・口頭試問・共通テストなどのうち<b>少なくとも1つで学力</b>を見ます。</li>
<li>出願は<b>9月1日から</b>、合格発表は<b>11月1日から</b>。学校推薦型選抜より2か月早く始まります。</li>
<li>2026年度の大学入学者のうち<b>21.0%</b>が総合型選抜でした。3年前の16.1%から増えています。</li>
<li>学校推薦型選抜との大きな違いは、<b>高校の校長の推薦がいらず、自分の意志で出願できる</b>ことです。</li>
<li>大学の<b>95.5%（745校）</b>が総合型選抜を実施しています。私立大学では97.7%です。</li>
</ol></section>

<nav class="toc" aria-label="目次"><p class="kk">目次</p><ol>
<li><a href="#c1"><i>01</i><span>総合型選抜とは</span></a></li>
<li><a href="#c2"><i>02</i><span>学校推薦型選抜・一般選抜との違い</span></a></li>
<li><a href="#c3"><i>03</i><span>日程（2027年度入試）</span></a></li>
<li><a href="#c4"><i>04</i><span>数字で見る総合型選抜（実施大学・入学者）</span></a></li>
<li><a href="#c5"><i>05</i><span>選考の流れ</span></a></li>
<li><a href="#c6"><i>06</i><span>何が評価されるのか</span></a></li>
<li><a href="#c7"><i>07</i><span>メリット・デメリットと向いている人</span></a></li>
<li><a href="#c8"><i>08</i><span>テーマ別に読む</span></a></li>
<li><a href="#faq"><i>Q</i><span>よくある質問</span></a></li>
</ol></nav>

<section class="ch" id="c1"><p class="no"><b>01</b></p><h2>書類と面接に、<br>時間をかける入試。</h2>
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

<section class="ch" id="c2"><p class="no"><b>02</b></p><h2>推薦は、学校が送り出す。<br>総合型は、自分で出る。</h2>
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

<section class="ch" id="c3"><p class="no"><b>03</b></p><h2>出願は9月1日から。<br>一般選抜より5か月早い。</h2>
<p class="lead">2027年度入試（2026年度に実施）の、実施要項で決まっている日付です。各大学の日程は、この範囲の中で決まります。</p>
<ul class="tl">
<li class="hot"><span class="d">2026年9月1日から</span><span>総合型選抜の出願受付</span></li>
<li><span class="d">2026年11月1日から</span><span>総合型選抜の合格発表／学校推薦型選抜の出願受付</span></li>
<li><span class="d">2026年12月1日から</span><span>学校推薦型選抜の合格発表</span></li>
<li><span class="d">2026年12月15日まで</span><span>各大学が一般選抜などの募集要項を発表</span></li>
<li><span class="d">2027年1月16日・17日</span><span>大学入学共通テスト（本試験）</span></li>
<li><span class="d">2027年2月1日〜3月25日</span><span>一般選抜の個別試験</span></li>
</ul>
<p>実際の出願は、大学のウェブ出願の登録が8月中に始まることも多く、<mark>志望理由書は夏休みのうちに仕上がっている</mark>のが目安になります。高2の冬から合格発表までの動きは、月ごとに<a href="/calendar">年内入試カレンダー</a>にまとめています。 志望校の日程を1枚に並べるなら → <a href="/nittei">志望校の出願カレンダー</a></p>
</section>

<section class="ch" id="c4"><p class="no"><b>04</b></p><h2>大学の95%が実施。<br>入学者の、5人に1人。</h2>
<p class="lead">文部科学省の「国公私立大学・短期大学入学者選抜実施状況の概要」から、総合型選抜を実施している大学の数と、入学者に占める割合を並べました。</p>
<h3>総合型選抜を実施している大学（2026年度入試）</h3>
<div class="tw"><table class="num"><thead><tr><th>設置者</th><th class=n>実施した大学</th><th class=n>全体に対する割合</th></tr></thead><tbody>
<tr><th>国立</th><td class=n>75校</td><td class=n>92.6%</td></tr>
<tr><th>公立</th><td class=n>83校</td><td class=n>84.7%</td></tr>
<tr><th>私立</th><td class=n>587校</td><td class=n>97.7%</td></tr>
<tr><th>大学全体</th><td class=n><b>745校</b></td><td class=n><b>95.5%</b></td></tr>
</tbody></table></div>
<p class="small">大学単位の数です。同じ大学でも、総合型選抜をしていない学部・学科があります。志望する大学の条件は<a href="/erabu#dgw">大学をさがす</a>（出願資格つき）や<a href="/erabu#ck">出願できる大学チェック</a>で調べられます。</p>
<h3>総合型選抜で入学した人の割合</h3>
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

<section class="ch" id="c5"><p class="no"><b>05</b></p><h2>読む、書く、出す、<br>話す。</h2>
<p class="lead">総合型選抜の選考は、大学によって段階の数も中身も違います。ここでは、多くの大学に共通する流れを並べました。</p>
<ul class="tl">
<li><span class="d">まず</span><span>大学の<b>アドミッション・ポリシー</b>（どんな学生を求めるかの方針）と募集要項を読み、出願資格（評定・英語の資格など）を確かめる</span></li>
<li><span class="d">8月ごろ〜</span><span>大学によっては<b>エントリー</b>や事前面談、オープンキャンパスへの参加が出願の前に必要</span></li>
<li class="hot"><span class="d">9月1日から</span><span><b>出願</b>。志望理由書・活動報告書・調査書などを出す</span></li>
<li><span class="d">9〜10月</span><span><b>第1次選考</b>（書類審査）。ここで人数をしぼる大学が多い</span></li>
<li><span class="d">10〜11月</span><span><b>第2次選考</b>。面接に加えて、小論文・口頭試問・プレゼンテーション・グループ討論など</span></li>
<li><span class="d">11月1日から</span><span><b>合格発表</b>と入学手続き。国公立大学などでは共通テストの結果も使い、発表が2月になる方式もある</span></li>
</ul>
<p>実施要項は、大学が<mark>アドミッション・ポリシーにもとづいて選抜の方法を決める</mark>ことを求めています。何を書き、何を話すかの手がかりは、まずその大学の方針の中にあります。</p>
</section>

<section class="ch" id="c6"><p class="no"><b>06</b></p><h2>見られるのは、<br>書いたこと、話したこと。</h2>
<p class="lead">実施要項が必ず使うとしている書類と面接、そして学力の評価。それぞれについて、このサイトのくわしい記事があります。</p>
<h3>志望理由書・活動報告書</h3>
<p>本人が書く書類は、総合型選抜で必ず評価に使われます。実施要項は、書類をもとにしたプレゼンテーションなどで「積極的に活用」することも大学に求めています。書いたことは、面接で深く聞かれると考えておきます。→ <a href="/gokui/shibou">志望理由書の極意</a>、<a href="/column/kaibou">落ちた志望理由書を、解剖する。</a></p>
<h3>面接</h3>
<p>面接は総合型選抜で必ず行われ、集団討論やプレゼンテーション、口頭試問の形をとることもあります。→ <a href="/giho/kincho">面接前の緊張をほぐす、科学的な方法</a>、<a href="/giho/presentation">プレゼンの技法</a></p>
<h3>小論文・口頭試問など</h3>
<p>学力を見る方法として、小論文や口頭試問を使う大学が多くあります。読んで、考えて、筋道を立てて書く力が問われます。→ <a href="/giho/logic">ロジカルシンキング</a>、<a href="/giho/dokusho">科学的な読書の仕方</a>、<a href="/jiji/">時事のまとめ</a></p>
<h3>調査書と評定</h3>
<p>大学は調査書の成績の欄だけでなく、ほかの記載も活用するとされています。また、大学は具体的な評定を出願の条件にすることができます。→ <a href="/giho/hyotei">評定平均をザクザク稼ぐ方法</a>、<a href="/hyotei-nashi">評定がなくても受けられる総合型選抜</a></p>
</section>

<section class="ch" id="c7"><p class="no"><b>07</b></p><h2>向いている人と、<br>気をつけたいこと。</h2>
<p class="lead">総合型選抜は、点数で一発勝負する入試ではありません。そのぶん、向き不向きと、早めに知っておきたい落とし穴があります。</p>
<p class="small">自分が総合型選抜・推薦・一般選抜のどれに向いているかは → <a href="/houshiki-shindan">受験方式タイプ診断（14問・約2分）</a></p>
<h3>向いている人</h3>
<ul class="pts">
<li><b>大学で学びたいことが、ぼんやりとでもある人。</b>志望理由書と面接は、その「なぜ」を深めていく作業です。</li>
<li><b>授業や部活、探究、ボランティアなどで、自分から動いた経験がある人。</b>大きな実績でなくても、そこから何を考えたかが材料になります。</li>
<li><b>考えたことを、書いたり話したりして伝えるのが苦にならない人。</b>苦手でも、練習で伸ばせる力です。</li>
</ul>
<h3>気をつけたいこと</h3>
<ul class="pts">
<li><b>専願が多い。</b>合格したら入学する約束の方式が多く、併願できるかは大学・方式ごとに違います。→ <a href="/heigan">併願できる総合型選抜</a></li>
<li><b>準備に時間がかかる。</b>志望理由書は何度も書き直すのがふつうで、出願の9月までに仕上げるには夏前から動きます。→ <a href="/calendar">年内入試カレンダー</a></li>
<li><b>一般選抜の勉強も続ける。</b>学力の評価が必ず入るうえ、不合格のときに一般選抜へ切りかえられるようにしておきます。→ <a href="/ochitara">落ちたら次にやること</a></li>
<li><b>出願資格を早めに確かめる。</b>評定平均や英検などの条件は、あとから満たせないこともあります。→ <a href="/hyotei-nashi">評定がなくても受けられる総合型選抜</a></li>
<li><b>通信制高校・高卒認定・帰国生・編入の人は、出せる大学が変わる。</b>→ <a href="/tsushinsei">通信制高校からの総合型選抜</a>、<a href="/kosotsu-nintei">高卒認定で受ける総合型選抜</a>、<a href="/kikokusei">帰国生入試と総合型選抜</a>、<a href="/hennyu">大学編入の出願資格</a></li>
</ul>
</section>

<section class="ch" id="c8"><p class="no"><b>08</b></p><h2>テーマ別に読む</h2>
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
${soon('面接の極意', '面接で何を聞かれ、どう答えるか。')}${card('/gokui/presentation')}${card('/giho/kincho')}${card('/giho/presentation')}${card('/giho/interview')}
</ul></div>

<div class="th"><h3>小論文・考える力</h3><ul class="shelf">
${soon('小論文の極意', '課題文の読み方から、書き方まで。')}${card('/shoronbun')}${card('/shoronbun-genkou')}${card('/shoronbun-kango')}${card('/keio-shoronbun')}${card('/shoronbun-kakomon')}${card('/shoronbun-odai')}${card('/giho/logic')}${card('/giho/dokusho')}${card('/giho/fukugan')}
</ul></div>

<div class="th"><h3>時事・キーワード<a href="/jiji/">まとめを読む →</a></h3><ul class="shelf">
${card('/jiji/')}${card('/kw/')}${card('/jiji/ai')}${card('/jiji/kodomo')}${card('/jiji/jinko')}${card('/jiji/kiko')}
</ul></div>

<div class="th"><h3>準備とスケジュール</h3><ul class="shelf">
${card('/suisen')}${card('/calendar')}${card('/giho/hyotei')}${card('/jisseki-sheet')}${card('/hyotei-nashi')}${card('/column/oya')}${card('/column/juku')}${card('/column/beikoku-ao')}
</ul></div>
</section>

<section class="ch" id="faq"><p class="no"><b>Q</b></p><h2>よくある質問</h2><div class="faq">
${FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n')}
</div></section>

<section class="srcs" aria-labelledby="src-h"><h2 id="src-h">出典</h2><ul>
<li><a href="https://www.mext.go.jp/content/20260529-mxt_daigakuc02--000010813_1.pdf" target="_blank" rel="noopener">令和９年度大学入学者選抜実施要項（文部科学省、2026年5月27日）</a></li>
<li><a href="https://www.mext.go.jp/b_menu/houdou/2020/1414952_00001.html" target="_blank" rel="noopener">令和８年度国公私立大学・短期大学入学者選抜実施状況の概要（文部科学省）</a></li>
<li><a href="https://www.mext.go.jp/content/20261117-mxt_daigakuc02-000053351_01.pdf" target="_blank" rel="noopener">令和８年度国公私立大学入学者選抜実施状況（文部科学省、PDF）</a></li>
</ul></section>
`;
  out['sogo.html'] = h + foot('総合型選抜とは', PUBLISHED, MOD_SOGO);
}

/* ================= /gakubu/ 学部別の対策 ================= */
{
  const url = '/gakubu/';
  const FAC = NZ.filter(x => x.c === 'gakubu' && x.p.startsWith('/gakubu/') && x.p !== '/gakubu/hayari' && x.p !== '/gakubu/mezurashii');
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
  const desc = `法学部、経済学部、社会学部、心理学部、教育学部、看護学部など${n}学部の総合型選抜対策をまとめました。学部ごとに、何を学ぶところか、志望理由書と面接で何を語るか、読んでおきたい本を解説。学部診断とキーワードマップもあわせて使えます。`;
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

<section class="ch" id="c1"><p class="no"><b>01</b></p><h2>学部から選ぶ</h2>
${groups.map(([name, list]) => `<div class="th"><h3>${esc(name)}</h3><ul class="shelf">
${list.map(x => card(x.p, { t: x.t, h: x.h })).join('')}
</ul></div>`).join('\n')}
</section>

<section class="ch" id="c2"><p class="no"><b>02</b></p><h2>まだ決まって<br>いないなら。</h2>
<p class="lead">学部が決まらないうちは、志望理由書は書けません。まずは自分に近い学部を知るところから。</p>
<ul class="shelf">${card('/gakubu/mezurashii')}${card('/gakubu/hayari')}${card('/shindan')}${card('/kw/')}</ul>
</section>

<section class="ch" id="c3"><p class="no"><b>03</b></p><h2>学部の言葉を<br>知っておく。</h2>
<p class="lead">志望理由書や面接で、学部の学びを自分の言葉で語るための言葉を、分野ごとに集めています。</p>
<div class="kwl">${KWF.map(([p, t]) => `<a href="${p}">${esc(t)}のキーワード</a>`).join('')}</div>
</section>

<section class="ch" id="c4"><p class="no"><b>04</b></p><h2>学部が決まったら。</h2>
<ul class="shelf">${card('/gokui/shibou')}${card('/daigaku/keio-hou-fit')}${card('/calendar')}</ul>
<p style="margin-top:18px"><a href="/sogo">総合型選抜とは（仕組み・日程・テーマ別の記事）へ →</a></p>
</section>
`;
  out['gakubu/index.html'] = h + foot('学部別の総合型選抜対策');
}

/* ================= /suisen 学校推薦型選抜とは ================= */
{
  const url = '/suisen';
  const title = '学校推薦型選抜（推薦型選抜）とは？わかりやすく解説｜公募制・指定校制の違い、メリット・デメリット、総合型との違い、評定と国公立の推薦｜' + SITE;
  const MOD_SUISEN = '2026-12-24';
  const desc = '学校推薦型選抜（推薦入試）とは何かを、文部科学省の資料からわかりやすく解説。大学の99.2%（774校）が実施し、入学者の3人に1人が利用。公募制と指定校制の違い、総合型選抜との違い、選考の流れ、メリット・デメリットと向いている人、国公立大学の推薦と共通テスト、2027年度入試の日程までまとめた入口です。';
  const FAQ = [
    ['学校推薦型選抜をわかりやすく言うと、どんな入試ですか？', '高校の校長に推薦してもらって出願する入試です。高校の成績（調査書）と推薦書を主な資料にして、面接や小論文などで選びます。自分の意志だけでは出願できないところが、総合型選抜との一番の違いです。'],
    ['学校推薦型選抜を実施している大学はどれくらいありますか？', '文部科学省の調査では、2026年度入試で学校推薦型選抜を実施した大学は774校で、大学全体の99.2%です。国立76校（93.8%）、公立97校（99.0%）、私立601校（100.0%）でした。'],
    ['指定校推薦で落ちることはありますか？', 'あります。高校の中で推薦される人に選ばれても、そのあと大学の選考（書類、面接、小論文など）を経て合否が決まります。合格しやすい入試だと言われますが、面接や書類の準備は欠かせません。'],
    ['学校推薦型選抜と指定校推薦は何が違いますか？', '指定校推薦は、学校推薦型選抜の中の種類の一つです。学校推薦型選抜には、条件を満たせばどの高校からでも出願できる「公募制」と、大学が指定した高校の生徒だけが出願できる「指定校制」があります。どちらも高校の校長の推薦が必要です。'],
    ['学校推薦型選抜の「公募制」とは何ですか？', '大学が示す出願の条件（推薦要件）を満たし、高校の校長の推薦を受けられれば、どの高校からでも出願できる方式です。評定平均などの条件は大学ごとに違うので、募集要項で確かめてください。'],
    ['総合型選抜と学校推薦型選抜は、両方受けられますか？', '大学や方式によって決まりが違います。日程の上では、総合型選抜の合格発表が11月1日から、学校推薦型選抜の出願が11月1日からなので、総合型選抜の結果を見てから推薦に出願する流れもあり得ます。専願（合格したら入学する約束）の方式もあるため、出願前に募集要項の「併願」の項目を確かめてください。'],
    ['学校推薦型選抜に評定はいくつ必要ですか？', '大学によります。実施要項では、大学が「一定水準以上の具体的な評定の獲得」を出願の条件にできるとされています。必要な評定平均は大学・学部ごとに違うので、志望校の募集要項で確かめてください。'],
    ['国公立大学の学校推薦型選抜に共通テストは必要ですか？', '大学によって、共通テストを課す推薦と課さない推薦があります。共通テストを課す場合は、合格発表が共通テストの後になります。志望校の募集要項で、共通テストの有無と科目を確かめてください。'],
    ['推薦型選抜とは何ですか？', '学校推薦型選抜のことで、「推薦型選抜」「推薦入試」とも呼ばれます。出身高校の校長の推薦を受けて出願し、調査書や推薦書と、面接・小論文などで選ぶ入試です。2026年度は入学者全体の33.4%（217,276人）がこの入試で入学しました。'],
    ['学校推薦型選抜のメリットは？', '年内（12月1日以降の発表）に合格が決まること、ふだんの成績（評定）や活動が評価されること、公募推薦には近畿大学・京都産業大学・龍谷大学のように併願できる大学もあることです。'],
    ['学校推薦型選抜のデメリットは？', '評定などの出願条件があり、高3の秋からでは変えにくいこと、専願の方式が多いこと、校内選考があることです。学校推薦型選抜で入学の契約を結んだ人は、3月31日までの辞退で授業料などを返してもらえる原則からも外されています。'],
  ];
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Article', '@id': B + url + '#article', headline: '学校推薦型選抜（推薦型選抜）とは？わかりやすく解説｜公募制・指定校制の違い、メリット・デメリット、総合型との違い、評定と国公立の推薦', description: desc, url: B + url, mainEntityOfPage: B + url, inLanguage: 'ja', image: B + '/og/share/suisen.jpg', datePublished: PUBLISHED_S, dateModified: MOD_SUISEN, author: AUTHOR, publisher: PUB,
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

<section class="sum" aria-labelledby="sum-h"><h2 id="sum-h">3分でわかる要点</h2><ol>
<li>学校推薦型選抜は、<b>出身高校の校長の推薦にもとづき、調査書を主な資料にする</b>入試です。自分の意志だけでは出願できません。</li>
<li>大学が出す条件（推薦要件）を満たした人が出願できます。<b>評定平均を条件にする大学</b>もあります。</li>
<li>どの高校からでも出せる<b>「公募制」</b>と、大学が指定した高校の生徒だけが出せる<b>「指定校制」</b>があります。</li>
<li>出願は<b>11月1日から</b>、合格発表は<b>12月1日から</b>。総合型選抜より2か月あとです。</li>
<li>2026年度に学校推薦型選抜で入学したのは<b>217,276人</b>で、入学者全体の<b>33.4%</b>です。私立大学では37.8%です。</li>
<li>大学の<b>99.2%（774校）</b>が学校推薦型選抜を実施しています。私立大学は100%です。</li>
</ol></section>

<nav class="toc" aria-label="目次"><p class="kk">目次</p><ol>
<li><a href="#c1"><i>01</i><span>学校推薦型選抜とは</span></a></li>
<li><a href="#c2"><i>02</i><span>公募制と指定校制の違い</span></a></li>
<li><a href="#c3"><i>03</i><span>総合型選抜との違い</span></a></li>
<li><a href="#c4"><i>04</i><span>国公立大学の推薦</span></a></li>
<li><a href="#c5"><i>05</i><span>日程と数字（実施大学・入学者）</span></a></li>
<li><a href="#c6"><i>06</i><span>選考の流れ</span></a></li>
<li><a href="#c7"><i>07</i><span>メリット・デメリットと向いている人</span></a></li>
<li><a href="#c8"><i>08</i><span>何を準備するか</span></a></li>
<li><a href="#faq"><i>Q</i><span>よくある質問</span></a></li>
</ol></nav>

<section class="ch" id="c1"><p class="no"><b>01</b></p><h2>高校が、<br>あなたを送り出す入試。</h2>
<p class="lead">文部科学省の「大学入学者選抜実施要項」は、学校推薦型選抜を、<mark>出身高校の校長の推薦にもとづき、調査書を主な資料にして評価する入試</mark>と位置づけています。</p>
<p>実施要項は、学校推薦型選抜を「自らの意志のみで出願できるものではない」入試としています。ここが、自分で出願できる総合型選抜との一番の違いです。大学は、どんな人を推薦してほしいか（推薦要件）を、できるだけ具体的に募集要項に書くことになっています。実施要項が求めているのは、次のようなことです。</p>
<ul class="pts">
<li><b>学力を見る方法を1つ以上使う。</b>調査書や推薦書だけで決めず、小論文、プレゼンテーション、口頭試問、実技、教科・科目のテスト、資格・検定試験の成績、大学入学共通テストのどれかを必ず使います。</li>
<li><b>面接をする。</b>ディベート、集団討論、プレゼンテーション、口頭試問なども面接に含まれます。ただし、合格したら入学すると約束して受ける非公募型（指定校制など）では、面接をするかどうかを大学が決められます。</li>
<li><b>推薦書に、学びと活動をふまえた評価を書いてもらう。</b>高校の先生が書く推薦書には、本人の学習歴や活動歴をふまえた評価が求められます。</li>
</ul>
<p class="small">学校推薦型選抜の募集人員は、学部などの入学定員の5割までと決められています。</p>
</section>

<section class="ch" id="c2"><p class="no"><b>02</b></p><h2>公募制と、<br>指定校制。</h2>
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

<section class="ch" id="c3"><p class="no"><b>03</b></p><h2>推薦は、学校が送り出す。<br>総合型は、自分で出る。</h2>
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

<section class="ch" id="c4"><p class="no"><b>04</b></p><h2>国公立の推薦は、<br>共通テストを見る。</h2>
<p class="lead">国公立大学の学校推薦型選抜には、<mark>大学入学共通テストを課すものと、課さないもの</mark>があります。</p>
<p>実施要項は、総合型選抜と学校推薦型選抜でも共通テストを使えるとしています。共通テストを課す推薦では、合格発表が共通テストの後になり、一般選抜の試験日の前日までのなるべく早い日に発表されます。共通テストを課さない推薦は、ほかの推薦と同じく12月1日から発表できます。</p>
<p>2026年度、国立大学の入学者のうち学校推薦型選抜で入った人は12.8%でした。私立大学（37.8%）より少なく、募集人員も学部ごとに数人から数十人のことが多いので、<b>志望校の募集要項で、共通テストの有無と科目、推薦できる人数（高校ごとの上限）を早めに確かめる</b>ことが大切です。</p>
<p>国公立14大学の「共通テストあり・なし」と合格発表の時期は → <a href="/kyotsu-suisen">共通テストありの推薦、なしの推薦</a></p>
</section>

<section class="ch" id="c5"><p class="no"><b>05</b></p><h2>出願は11月1日から。<br>入学者の、3人に1人。</h2>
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
<li><span class="v">33.4<small>%</small></span><p><b>2026年度の入学者全体のうち、学校推薦型選抜で入学した人の割合。</b>人数は217,276人です。</p></li>
<li><span class="v">37.8<small>%</small></span><p><b>私立大学では、3人に1人を超えます。</b>国立大学は12.8%です。</p></li>
<li><span class="v">54.4<small>%</small></span><p><b>総合型選抜（21.0%）と合わせた年内入試の割合。</b>大学に入る人の半分を超えます。</p></li>
</ul>
<h3>学校推薦型選抜を実施している大学（2026年度入試）</h3>
<div class="tw"><table class="num"><thead><tr><th>設置者</th><th class=n>実施した大学</th><th class=n>全体に対する割合</th></tr></thead><tbody>
<tr><th>国立</th><td class=n>76校</td><td class=n>93.8%</td></tr>
<tr><th>公立</th><td class=n>97校</td><td class=n>99.0%</td></tr>
<tr><th>私立</th><td class=n>601校</td><td class=n>100.0%</td></tr>
<tr><th>大学全体</th><td class=n><b>774校</b></td><td class=n><b>99.2%</b></td></tr>
</tbody></table></div>
<p class="small">大学単位の数です。同じ大学でも、学校推薦型選抜をしていない学部・学科があります。総合型選抜の実施は745校（95.5%）で、推薦のほうが少し多くの大学で行われています。</p>
<p>高2の冬から合格発表までの動きは、月ごとに<a href="/calendar">年内入試カレンダー</a>にまとめています。</p>
</section>

<section class="ch" id="c6"><p class="no"><b>06</b></p><h2>校内で選ばれて、<br>大学で選ばれる。</h2>
<p class="lead">学校推薦型選抜は、高校と大学の2段階で選ばれる入試です。大学や高校によって時期は違いますが、多くの場合は次の流れになります。</p>
<ul class="tl">
<li><span class="d">高1〜高3の1学期</span><span><b>評定</b>が積み上がる。出願の条件や校内選考に使われるのは、ふつう高3の1学期までの成績</span></li>
<li><span class="d">高3の夏〜秋</span><span>募集要項や指定校の一覧を確かめ、高校に推薦を希望する。指定校制や、推薦できる人数に上限がある大学では<b>校内選考</b>がある</span></li>
<li class="hot"><span class="d">11月1日から</span><span><b>出願</b>。調査書・推薦書・志望理由書などを出す</span></li>
<li><span class="d">11月〜12月</span><span><b>大学の選考</b>。面接に加えて、小論文・口頭試問・プレゼンテーション・基礎学力の試験など</span></li>
<li class="hot"><span class="d">12月1日から</span><span><b>合格発表</b>と入学手続き。共通テストを課す推薦は、2月ごろの発表になる</span></li>
</ul>
<p>公募制でも、高校ごとに推薦できる人数の上限を決めている大学が多くあります。<mark>行きたい大学があるなら、まず担任や進路の先生に希望を伝える</mark>ことが最初の一歩です。</p>
</section>

<section class="ch" id="c7"><p class="no"><b>07</b></p><h2>メリットと、<br>デメリット。</h2>
<p class="lead">学校推薦型選抜（「推薦型選抜」「推薦入試」とも呼ばれます）は、高校での3年間の積み重ねがものを言う入試です。だからこそ、メリットとデメリット、向き不向きがはっきりしています。</p>
<h3>メリット</h3>
<ul class="pts">
<li><b>年内に合格が決まる。</b>合格発表は12月1日から（2027年度入試の国の決まり）。共通テストを使わない推薦なら、一般選抜より2〜3か月早く進路が決まります。</li>
<li><b>ふだんの成績と活動が評価される。</b>調査書と推薦書が主な資料なので、定期テストで取ってきた評定や、授業・委員会・部活への取り組みが生きます。</li>
<li><b>入学者の3人に1人が使う、大きな入口。</b>2026年度は217,276人（入学者全体の33.4%）が学校推薦型選抜で入学しました。私立大学では37.8%です。</li>
<li><b>公募推薦には、併願できる大学もある。</b>近畿大学・京都産業大学・龍谷大学などの公募推薦は専願ではなく、ほかの大学と併願できます。→ <a href="/koubo">公募推薦とは？</a></li>
</ul>
<h3>デメリット</h3>
<ul class="pts">
<li><b>出願に評定などの条件がある。</b>条件は高3の秋からでは変えにくく、届かなければ出せません。</li>
<li><b>専願が多く、受かったら入学する。</b>国の決まりでは、3月31日までに入学を辞退すれば授業料などを原則返すことになっていますが、学校推薦型選抜で入学の契約を結んだ人はこの原則から外されています。</li>
<li><b>校内選考がある。</b>指定校推薦や、高校ごとに推薦の人数が決まっている公募推薦では、まず高校の中で選ばれる必要があります。</li>
</ul>
<p class="small">自分が推薦に向いているか、総合型選抜や一般選抜のほうが合うかは → <a href="/houshiki-shindan">受験方式タイプ診断（14問・約2分）</a></p>
<h3>向いている人</h3>
<ul class="pts">
<li><b>定期テストで、評定をコツコツ取ってきた人。</b>調査書が主な資料なので、ふだんの成績がいちばんの武器になります。</li>
<li><b>行きたい大学・学部が、早めに決まっている人。</b>専願が多く、出せる大学を絞ることになるからです。</li>
<li><b>授業や委員会、部活などに、まじめに取り組んできた人。</b>推薦書や調査書には、成績以外の記載も書かれます。</li>
</ul>
<h3>気をつけたいこと</h3>
<ul class="pts">
<li><b>専願が多い。</b>合格したら入学する約束の方式が多く、指定校推薦は特にそうです。併願できる公募推薦もあるので、募集要項で確かめます。→ <a href="/heigan">併願できる総合型選抜</a></li>
<li><b>評定は、あとから上げられない。</b>高3の秋に気づいても、条件に届かないことがあります。高1から意識しておきます。→ <a href="/giho/hyotei">評定平均をザクザク稼ぐ方法</a></li>
<li><b>指定校推薦でも、面接と書類の準備はいる。</b>校内で選ばれたあとにも、大学の選考があります。→ <a href="/shiteiko">指定校推薦と公募推薦の違い</a></li>
<li><b>一般選抜の勉強も続ける。</b>推薦に落ちたときや、共通テストを課す推薦では、学力がそのまま必要になります。→ <a href="/ochitara">落ちたら次にやること</a></li>
</ul>
</section>

<section class="ch" id="c8"><p class="no"><b>08</b></p><h2>何を、準備するか。</h2>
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

<section class="ch" id="faq"><p class="no"><b>Q</b></p><h2>よくある質問</h2><div class="faq">
${FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n')}
</div></section>

<section class="srcs" aria-labelledby="src-h"><h2 id="src-h">出典</h2><ul>
<li><a href="https://www.mext.go.jp/content/20260529-mxt_daigakuc02--000010813_1.pdf" target="_blank" rel="noopener">令和９年度大学入学者選抜実施要項（文部科学省、2026年5月27日）</a></li>
<li><a href="https://www.mext.go.jp/b_menu/houdou/2020/1414952_00001.html" target="_blank" rel="noopener">令和８年度国公私立大学・短期大学入学者選抜実施状況の概要（文部科学省）</a></li>
<li><a href="https://www.mext.go.jp/content/20261117-mxt_daigakuc02-000053351_01.pdf" target="_blank" rel="noopener">令和８年度国公私立大学入学者選抜実施状況（文部科学省、PDF）</a></li>
</ul></section>
`;
  out['suisen.html'] = h + foot('学校推薦型選抜とは', PUBLISHED_S, MOD_SUISEN);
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

<section class="sum" aria-labelledby="sum-h"><h2 id="sum-h">3分でわかる要点</h2><ol>
<li>公募推薦は、大学の条件を満たせば<b>どの高校からでも</b>出願できる。指定校推薦は、<b>大学が指定した高校の生徒だけ</b>。</li>
<li>指定校推薦の最初の関門は、高校ごとの推薦枠に入るための<b>校内選考</b>。枠と条件は、高校に届く案内で分かります。</li>
<li>面接は原則として必ず行います。ただし<b>入学を確約して受ける非公募型（指定校など）は、面接をするか大学が決められます</b>。</li>
<li>日程は大学ごとに違います。同じ大学でも、<b>指定校の方が先に決まる</b>例があります。</li>
<li>推薦で合格して入学手続をすると、3月31日までに辞退しても<b>授業料などを返す原則の対象から外れます</b>。</li>
</ol></section>

<nav class="toc" aria-label="目次"><p class="kk">目次</p><ol>
<li><a href="#c1"><i>01</i><span>ひと目でわかる違い</span></a></li>
<li><a href="#c2"><i>02</i><span>実施要項で決まっていること</span></a></li>
<li><a href="#c3"><i>03</i><span>同じ大学で比べる</span></a></li>
<li><a href="#c4"><i>04</i><span>確かめる順番</span></a></li>
<li><a href="#faq"><i>Q</i><span>よくある質問</span></a></li>
</ol></nav>

<section class="ch" id="c1"><p class="no"><b>01</b></p><h2>違うのは、<br>だれが出せるか。</h2>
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

<section class="ch" id="c2"><p class="no"><b>02</b></p><h2>実施要項で、<br>決まっていること。</h2>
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

<section class="ch" id="c3"><p class="no"><b>03</b></p><h2>同じ大学で、<br>比べてみる。</h2>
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

<section class="ch" id="c4"><p class="no"><b>04</b></p><h2>どちらで行くか、<br>確かめる順番。</h2>
<p class="lead">どちらが向いているかは、志望校と自分の成績しだいです。決める前に、この順で確かめます。</p>
<p class="small">まだ迷っているなら、先に自分のタイプを見てみてください。→ <a href="/houshiki-shindan">受験方式タイプ診断（14問・約2分）</a></p>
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

<section class="ch" id="faq"><p class="no"><b>Q</b></p><h2>よくある質問</h2><div class="faq">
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

/* ================= /hyotei-nashi 評定がなくても受けられる総合型選抜 ================= */
{
  const url = '/hyotei-nashi';
  const SRC_HN = [["2027年度 総合型選抜 基礎学力テスト型入試 入学試験要項（東洋大学）", "https://www.toyo.ac.jp/nyushi/content/dam/toyowebstyle/admission/admission-data/achievement-test/achievement-test_entry-exam_2027.pdf"], ["総合型選抜・学校推薦型選抜（公募制・専願）入学試験要項（東洋大学）", "https://www.toyo.ac.jp/nyushi/admission/admission-data/requirements-special/"], ["2026年度 入試結果（東洋大学）", "https://www.toyo.ac.jp/nyushi/content/dam/toyowebstyle/admission/past-exam/toyo2026-nyushikekka.pdf"], ["総合型選抜（立正大学入試サイト）", "https://admissions.ris.ac.jp/examination/undergraduate/sogo/index.html"], ["入学試験要項2027（帝京大学・帝京大学短期大学）", "https://www.teikyo-u.ac.jp/application/files/4017/8409/4615/01_2027.pdf"], ["大東文化大学 2027年度 総合型選抜 入学試験要項", "https://assets.daito.ac.jp/articles/963/681e9e0b-9125-4737-b156-8e7df082def9.pdf"], ["2027年度 総合型選抜 入学試験要項（神奈川大学）", "https://www.kanagawa-u.ac.jp/admissions/faculty/about_application/selection/file/sougougata_youko2027.pdf"], ["2027年度（令和9年度）公募制自己推薦（AO型）入学試験要項（國學院大學）", "https://img-kokugakuin.com/wp/wp-content/uploads/2026/07/5c56f9c03bfdc27f430dd0612084a33e-2.pdf"], ["特別入試 入学試験要項（一覧）（中央大学）", "https://www.chuo-u.ac.jp/connect/admission/special/guide/"], ["2027年度 法学部 チャレンジ入学試験 入学試験要項（中央大学）", "https://www.chuo-u.ac.jp/common_d/connect/admission/2027/special/1_1.pdf"], ["2027年度 法学部 英語運用能力特別入学試験 入学試験要項（中央大学）", "https://www.chuo-u.ac.jp/common_d/connect/admission/2027/special/2_1_1.pdf"], ["2027年度 経済学部 高大接続入学試験 入学試験要項（中央大学）", "https://www.chuo-u.ac.jp/common_d/connect/admission/2027/special/3_1.pdf"], ["2027年度 経済学部 外国語能力特別入学試験 入学試験要項（中央大学）", "https://www.chuo-u.ac.jp/common_d/connect/admission/2027/special/4_1.pdf"], ["総合型選抜入学試験 募集要項 2027年度入学者対象（武蔵大学）", "https://www.musashi.ac.jp/admissions/sogotokubetsu/mr436c0000002kco-att/2027_sougou_yoko.pdf"], ["2027年度 自己推薦AO入学試験要項（明治学院大学）", "https://www.meijigakuin.ac.jp/admission/assets/guidelines/ao/ao_2027.pdf"], ["南山大学 2027年度 総合型選抜", "https://www.nanzan-u.ac.jp/admission/sougougata/"], ["南山大学 総合型選抜 資格・検定試験活用型", "https://www.nanzan-u.ac.jp/admission/nyushi/shubetsu/sonota02.html"], ["2027年度 AO入学試験要項（4月入学・国内選考）（早稲田大学）", "https://www.waseda.jp/fire/sils/assets/uploads/2026/06/2027_SILS_ApplicationGuide_Domestic.pdf"], ["国際教養学部 入試に関するよくある質問（早稲田大学）", "https://www.waseda.jp/fire/sils/applicants/faq/admission/"], ["2026年度 学生募集要項（特別選抜試験）（国際教養大学）", "https://admission.aiu.ac.jp/wp/wp-content/uploads/2025/07/2026-Special-Selection_Boshuyoko.pdf"], ["2027年度 商学部 外国語能力特別入学試験 入学試験要項（中央大学）", "https://www.chuo-u.ac.jp/common_d/connect/admission/2027/special/5_1.pdf"], ["2027年度 同志社大学 入学試験要項（AO入試・自己推薦入学試験・推薦選抜入学試験）", "https://www.doshisha.ac.jp/files/nyugk/page/00-ALL_2027.pdf"], ["同志社大学「アドミッションズオフィス方式による入学者選抜（AO入試）」", "https://www.doshisha.ac.jp/admissions_undergrad/ao_guide/index.html"], ["2027年度（総合型選抜）AO選抜入学試験 入学試験要項（立命館大学）", "https://admission.ritsumei.ac.jp/assets/file/2027/admission/ao/guidelines/ao-youkou27.pdf"], ["2027年度 関西大学 AO入試 入学試験要項", "https://files.microcms-assets.io/assets/76cac1d7ce9f4ad08d453f8f074f8419/fcd3babc75834fe6b81391e7523f62e5/2027_ao_yoko.pdf"], ["関西大学 入試情報「AO入試」", "https://www.nyusi.kansai-u.ac.jp/admission/ao/"], ["日本大学「総合型選抜」（学部ごとの要項）", "https://www.nihon-u.ac.jp/admission_info/application/general_information/ao/"], ["経済学部 総合型選抜 要項（日本大学）", "https://www.nihon-u.ac.jp/assets/sogo_keizai_260518.pdf"], ["名城大学 2027年度 入試ガイド", "https://www.meijo-u.ac.jp/admissions/assets/pdf/pamphlet/2027/guide2027.pdf"], ["福岡大学 2027年度 入試ガイド", "https://nyushi.fukuoka-u.ac.jp/cms/wp-content/themes/fukudai/assets/pdf/guidebook-entrance-examinations2027.pdf"], ["福岡大学 学校推薦型選抜", "https://nyushi.fukuoka-u.ac.jp/nyushi/type-4"], ["甲南大学 公募制推薦入試【AO型】個性重視方式", "https://ch.konan-u.ac.jp/admission/other/AO/"], ["甲南大学 公募制推薦入試", "https://ch.konan-u.ac.jp/admission/other/koubo/"], ["令和9年度 学校推薦型選抜 学生募集要項（京都工芸繊維大学）", "https://ac.web.kit.ac.jp/02/nyushi/yoko/gakubu/R09_suisen_yoko.pdf"], ["京都産業大学 入学試験要項2027（公募推薦 制度・科目編）", "https://www.kyoto-su.ac.jp/admissions/exam/pdf/adm-yoko.pdf"], ["京都産業大学 公募推薦入試", "https://www.kyoto-su.ac.jp/admissions/exam/entrance_method/recommend/"], ["慶應義塾大学 入学案内「法学部 FIT入試」", "https://www.keio.ac.jp/ja/admissions/examinations/ao-law"], ["2027年度 FIT入試 募集要項（慶應義塾大学）", "https://www.keio.ac.jp/fixed-files/2027_fit_youkou.pdf"]];

  const H = '評定なしで受けられる総合型選抜｜評定平均の条件がない大学・入試の一覧';
  const title = H + '｜' + SITE;
  const desc = '評定平均（学習成績の状況）の出願条件がない総合型選抜・推薦入試を、各大学の公式の入学試験要項で確かめて一覧にしました。東洋・立正・帝京・中央・同志社・早稲田 国際教養など。「条件がない」と「評定を見られない」の違い、英語資格が要る入試、確かめる順番も。';
  const D = p => `<a href="/daigaku/${p}">`;
  const FAQ = [
    ['評定平均がなくても受けられる総合型選抜はありますか？', 'あります。2027年度入試の要項では、東洋大学の基礎学力テスト型、立正大学（心理学部・経済学部を除く）・帝京大学の総合型選抜、大東文化大学の基礎学力テスト型、神奈川大学の適性検査型、中央大学 法学部のチャレンジ入試などに、評定平均の出願条件がありません。ただし条件は年度や学部で変わるので、出願する年度の要項で必ず確かめてください。'],
    ['評定の条件がない入試なら、評定は見られないのですか？', '見られることが多いです。「評定の条件がない」は、評定が低くても出願できるという意味です。調査書の提出を求める入試は多く、東洋大学の基礎学力テスト型は調査書等に30点、神奈川大学の適性検査型は評定の10倍（50点）を得点に加えます。評定を使わずに判定する例は、京都産業大学の公募推薦の基礎評価型などに限られます。'],
    ['評定が低い人は、どの入試を選べばいいですか？', '評定の代わりに何で評価されるかで選びます。国語・英語などのテストで勝負する型、英検などの資格で出願できる型、活動や探究の成果を出す型があります。テスト型は併願できるものが多く、資格型は出願の時点で基準のスコアが要ります。'],
    ['評定の条件がない入試は、受かりやすいのですか？', 'そうとは限りません。出願できる人が多いぶん、志願者も多くなります。たとえば東洋大学の基礎学力テスト型は、2026年度に18,684人が志願し、合格は4,370人でした。'],
    ['評定の条件は、毎年同じですか？', '変わることがあります。たとえば慶應義塾大学 法学部のFIT入試は、2028年度入試から評定3.7以上が出願の条件になります。前の年の情報で決めず、出願する年度の要項で確かめてください。'],
  ];
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Article', '@id': B + url + '#article', headline: H, description: desc, url: B + url, mainEntityOfPage: B + url, inLanguage: 'ja', image: B + '/og/share/hyotei-nashi.jpg', datePublished: '2026-12-11', dateModified: '2026-12-24', author: AUTHOR, publisher: PUB,
      about: [{ '@type': 'Thing', name: '総合型選抜' }, { '@type': 'Thing', name: '評定平均' }, { '@type': 'Thing', name: '出願資格' }],
      isPartOf: { '@type': 'WebPage', url: B + '/sogo' } },
    { '@type': 'FAQPage', '@id': B + url + '#faq', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    crumbLd([['トップ', '/'], ['総合型選抜とは', '/sogo'], ['評定がなくても受けられる総合型選抜']]) ] };
  let h = head({ url, title, desc, og: '/og/share/hyotei-nashi.jpg', ld, theme: '#7a2f8c' });
  const row = (slug, name, kind, eng, hei, note) => `<tr><th>${D(slug)}${name}</a></th><td data-l="入試">${kind}</td><td data-l="英語資格">${eng}</td><td data-l="併願">${hei}</td>${note ? `<td data-l="ひとこと">${note}</td>` : '<td data-l=""></td>'}</tr>`;
  const thead = '<thead><tr><th>大学</th><th>入試</th><th>英語資格</th><th>併願</th><th>ひとこと</th></tr></thead>';
  h += `<body style="--c1:#7a2f8c;--c2:#ff7a59;--c3:#ffb3d1;--c4:#5a3df0">
<header class="nzh"><div class="nzh-in"><a class="nzh-b" href="/"><b>年内入試攻略<i>まるごとゼミ</i></b><small>総合型選抜9年選手運営</small></a></div></header>
<main class="page">
<nav class="crumb" aria-label="パンくずリスト"><a href="/">トップ</a><span>/</span><a href="/sogo">総合型選抜とは</a><span>/</span>評定がなくても受けられる総合型選抜</nav>

<section class="st" aria-labelledby="h">
  <p class="k">出願の条件</p>
  <h1 id="h"><span class="u">評定平均の条件がない大学・入試の一覧</span>評定がなくても受けられる総合型選抜</h1>
  <span class="yr">2027年度入試の公式の要項で確認（2026年12月）</span>
  <p class="ld">評定平均が足りなくて、志望校の出願条件を見るたびに落ち込む。でも、<b>評定平均の出願条件がない総合型選抜や推薦入試</b>はあります。2027年度入試なら、東洋大学の基礎学力テスト型、大東文化大学の基礎学力テスト型、神奈川大学の適性検査型、中央大学 法学部のチャレンジ入試など。各大学の公式の入学試験要項で確かめて並べました。先に一つだけ。<mark>「条件がない」は「評定を見られない」という意味ではありません。</mark>そこも含めて説明します。</p>
</section>

<link rel="stylesheet" href="/lc.css?v=2"><aside class="nz-lc" aria-label="無料特典"><span class="nz-lc-top"><span class="nz-lc-fan" aria-hidden="true"><img src="/hondana/covers/waseda-sils.jpg" width="480" height="680" alt="" loading="lazy" decoding="async"><img src="/hondana/covers/icu.jpg" width="480" height="680" alt="" loading="lazy" decoding="async"><img src="/hondana/covers/keio-hou.jpg" width="480" height="680" alt="" loading="lazy" decoding="async"></span><span><span class="nz-lc-k">無料特典</span><b class="nz-lc-h"><span>あなたの志望校の</span><span><mark>「攻略の手引き」</mark>を、</span><span>無料で。</span></b><span class="nz-lc-s">大学・学部・受験方式に合わせて、ひとりずつ作ります。</span></span></span><a class="nz-lc-btn" href="https://lin.ee/QtevyPN" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3C6.5 3 2 6.6 2 11c0 2.6 1.6 4.9 4 6.3-.2.9-.7 2.4-1.6 3.4 0 0 2.9-.3 5.2-2.1.8.2 1.6.3 2.4.3 5.5 0 10-3.6 10-8s-4.5-8-10-8z"/></svg>LINEで受け取る<small>（無料）</small></a></aside>

<section class="sum" aria-labelledby="sum-h"><h2 id="sum-h">3分でわかる要点</h2><ol>
<li>評定平均の出願条件がない総合型選抜は、<b>私立大学を中心に、ちゃんとある</b>。東洋・立正・帝京・大東文化・神奈川・中央・同志社・早稲田 国際教養など。</li>
<li>ただし<b>「出願できる」と「評定を見られない」は別</b>。東洋の基礎学力テスト型は調査書等に30点、神奈川の適性検査型は評定×10を得点に足します。</li>
<li>評定の代わりに見られるのは、<b>テストの点</b>、<b>英語などの資格</b>、<b>活動や探究の成果</b>のどれか。自分が勝てる型を選ぶ。</li>
<li>英語資格が出願の条件になる入試も多い。<b>評定はいらないが、英検準1級は要る</b>という入試もあります。</li>
<li>条件は<b>年度で変わる</b>。慶應 法学部のFIT入試は、2028年度から評定3.7以上が必要になります。</li>
</ol></section>

<nav class="toc" aria-label="目次"><p class="kk">目次</p><ol>
<li><a href="#c1"><i>01</i><span>「条件がない」の本当の意味</span></a></li>
<li><a href="#c2"><i>02</i><span>評定も英語資格もいらない入試</span></a></li>
<li><a href="#c3"><i>03</i><span>評定はいらない、英語資格が要る入試</span></a></li>
<li><a href="#c4"><i>04</i><span>学部・方式によっては条件がない入試</span></a></li>
<li><a href="#c5"><i>05</i><span>評定の代わりに、何で勝つか</span></a></li>
<li><a href="#c6"><i>06</i><span>出願前に確かめる順番</span></a></li>
<li><a href="#faq"><i>Q</i><span>よくある質問</span></a></li>
</ol></nav>

<section class="ch" id="c1"><p class="no"><b>01</b></p><h2>条件がない、は<br>見ない、じゃない。</h2>
<p class="lead">文部科学省の実施要項は、大学が「一定水準以上の具体的な評定の獲得」を<mark>出願の条件にしてもよい</mark>としています。条件にするかどうかは大学が決めます。だから、条件をつけない大学・入試もあります。</p>
<p>ここで言う「評定の条件がない」は、<b>評定平均が何点でも出願できる</b>という意味です。評定が選考に使われないという意味ではありません。要項を読むと、評定の使われ方は大きく3つに分かれます。</p>
<div class="tw"><table class="vs"><thead><tr><th>使われ方</th><th>例（2027年度の要項）</th></tr></thead><tbody>
<tr><td>点数として足される</td><td>神奈川大学の適性検査型は、評定×10（50点）を得点に加える。東洋大学の基礎学力テスト型は、調査書等が30点。京都産業大学の公募推薦（総合評価型）は、評定×20（100点）</td></tr>
<tr><td>書類や面接の材料になる</td><td>国際教養大学（AIU）は、面接で調査書も見られる。多くの総合型選抜で、調査書は出願書類の一つ</td></tr>
<tr><td>判定に使わない</td><td>京都産業大学の公募推薦（基礎評価型）は、基礎考査200点だけで判定する</td></tr>
</tbody></table></div>
<p>つまり、評定が低くても<mark>出願はできる。でも、評定の分の点差は、ほかで取り返す必要がある</mark>入試が多い、ということです。</p>
</section>

<section class="ch" id="c2"><p class="no"><b>02</b></p><h2>評定も英語資格も、<br>出願の条件にない。</h2>
<p class="lead">評定平均の条件も、英語資格の条件もない入試です。大学名を押すと、日程・試験の中身・倍率をまとめたページに進みます。</p>
<div class="tw"><table class="stk">${thead}<tbody>
${row('toyo-sougou', '東洋大学', '総合型選抜 基礎学力テスト型', 'なし（スコアを英語の得点に使える）', '併願できる', '国語・数学・英語のテスト＋調査書等30点＋事前課題小論文20点')}
${row('rissho-sougou', '立正大学', '総合型選抜（活動評価型・探究実践型・基礎学力テスト型）', 'なし', '併願できる', '心理学部（3.6以上）・経済学部（3.0以上）を除き、2027年度は評定平均値の基準なし。学部によっては説明会への出席が条件')}
${row('teikyo-sougou', '帝京大学', '総合型選抜（Ⅰ期・Ⅱ期・Ⅲ期）', 'なし', '併願できる（医学部の公募制などを除く）', '要項に「出願基準として設けていません」。3回の出願機会')}
${row('daito-sougou', '大東文化大学', '総合型選抜 基礎学力テスト型', 'なし', '併願できる', '全学科で評定の数字の基準なし')}
${row('kanagawa-sougou', '神奈川大学', '総合型選抜 適性検査型', 'なし（スコアを外国語の点に換算できる）', '併願できる', '評定×10（50点）を得点に加える')}
${row('kokugakuin-kanko', '國學院大學 観光まちづくり学部', '公募制自己推薦（AO型）', 'なし（英検準2級以上などが「望まれる」）', '併願できる', '地域を歩いて、1枚で提案する')}
${row('chuo-sougou', '中央大学 法学部', 'チャレンジ入試', 'なし', '併願できる', '要項に評定・英語資格の条件の記載なし。出願は3部門のうち1つ')}
${row('chuo-keizai', '中央大学 経済学部', '高大接続入試 自己推薦型', 'なし', '併願できる（資格・実績評価型とは併願不可）', '')}
${row('musashi-media', '武蔵大学 メディア社会学科', '総合型選抜 メディア・クリエーション方式', 'なし', '併願できる', '既卒も出願できる')}
${row('meigaku-kokusai', '明治学院大学 国際学部 国際学科', '自己推薦AO', 'B方式は英検2級以上など', '第一志望・合格したら入学', '要項に評定平均の条件の記載なし')}
${row('nanzan-sougou', '南山大学', '総合型選抜', '資格・検定型は基準スコアが要る', '併願できる', '学修成績の状況は出願資格にない')}
</tbody></table></div>
<p class="small">「併願できる」は、他大学と併願できるという意味です。細かい決まり（同じ大学の中で何学科まで出せるか など）は、各大学のページと要項で確かめてください。</p>
</section>

<section class="ch" id="c3"><p class="no"><b>03</b></p><h2>評定はいらない。<br>英語資格は要る。</h2>
<p class="lead">評定平均の条件はないけれど、<mark>英語などの資格のスコアが出願の条件</mark>になる入試です。評定より、検定の結果で勝負する人向けです。</p>
<div class="tw"><table class="stk">${thead}<tbody>
${row('waseda-sils-ao', '早稲田大学 国際教養学部', 'AO入試（4月入学・国内選考）', 'スコア提出が必要（基準点はない）', '併願できる', '大学のよくある質問で、評定の「基準点はない」。調査書を出せない人は出願できない')}
${row('aiu-sougou', '国際教養大学（AIU）', '総合選抜型入試', '英検準1級以上など', '専願', '約1年の留学か国内IBでも可。面接では調査書も見られる')}
${row('chuo-shou', '中央大学 商学部', '外国語能力特別入試', '英検準1級以上など', '併願できる', '出願期間の初日から2年以内のスコア')}
${row('chuo-keizai', '中央大学 経済学部', '外国語能力特別入試', '英検2級以上（CSE2200以上）など', '併願できる', '')}
${row('chuo-sougou', '中央大学 法学部', '英語運用能力特別入試', '英検1級・IELTS 6.0など', '併願できる', '')}
${row('doshisha-sougou', '同志社大学 商学部', 'AO入試', 'TEAP 280・TOEIC L&R 650・IELTS 5.5など', '併願できる', '評定の基準を設けていない')}
${row('musashi-media', '武蔵大学 メディア社会学科', '総合型選抜 ゼミ力重視方式', '英検CSE1950以上（準2級以上）など', '専願', '既卒も出願できる')}
${row('chuo-keizai', '中央大学 経済学部', '高大接続入試 資格・実績評価型', '英語ではなく、簿記2級・基本情報技術者・IBなどの資格', '併願できる（自己推薦型とは併願不可）', '')}
</tbody></table></div>
</section>

<section class="ch" id="c4"><p class="no"><b>04</b></p><h2>学部や方式で、<br>条件がないことも。</h2>
<p class="lead">大学全体では評定の条件があっても、<mark>一部の学部・方式だけ条件がない</mark>ことがあります。志望学部がここに入っていれば、出願できます。</p>
<div class="tw"><table class="stk"><thead><tr><th>大学</th><th>入試</th><th>評定の条件がないところ</th><th>ひとこと</th></tr></thead><tbody>
<tr><th>${D('ritsumei-ao')}立命館大学</a></th><td data-l="入試">AO選抜入学試験</td><td data-l="条件なし">3つの方式を除く方式</td><td data-l="ひとこと">産業社会 小論文方式3.5、スポ健 教員熱望型3.5、理工は3.0以上。専願（志望学部を第1志望）</td></tr>
<tr><th>${D('kansai-ao')}関西大学</a></th><td data-l="入試">AO入試</td><td data-l="条件なし">法学部・政策創造学部</td><td data-l="ひとこと">多くの学部は3.5以上</td></tr>
<tr><th>${D('daito-sougou')}大東文化大学</a></th><td data-l="入試">総合型選抜（前期・中期・後期）</td><td data-l="条件なし">条件のない学科が多い</td><td data-l="ひとこと">教育3.3、経営3.5など、学科ごとに違う</td></tr>
<tr><th>${D('nihon-sougou')}日本大学</a></th><td data-l="入試">総合型選抜</td><td data-l="条件なし">経済学部 資格取得型</td><td data-l="ひとこと">英検2級・TOEIC 470などの資格を使う</td></tr>
<tr><th>${D('meijo-koubo')}名城大学</a></th><td data-l="入試">公募制推薦（学校推薦型）</td><td data-l="条件なし">薬学部以外</td><td data-l="ひとこと">校長の推薦が必要。専願か併願かを選ぶ</td></tr>
<tr><th>${D('fukuoka-suisen')}福岡大学</a></th><td data-l="入試">A方式推薦（学校推薦型）</td><td data-l="条件なし">人文・経済・商・理・工学部</td><td data-l="ひとこと">校長の推薦が必要。専願</td></tr>
<tr><th>${D('konan-koubo')}甲南大学</a></th><td data-l="入試">公募制推薦 教科科目型</td><td data-l="条件なし">全体</td><td data-l="ひとこと">学校長の推薦書はいらない</td></tr>
<tr><th>${D('kit-suisen')}京都工芸繊維大学</a></th><td data-l="入試">学校推薦型選抜（国立）</td><td data-l="条件なし">全体</td><td data-l="ひとこと">共通テスト＋書類で判定。校長の推薦が必要、専願</td></tr>
</tbody></table></div>
<p class="small">ここに載せたのは、このサイトの大学別ページで公式の要項を読み、条件がないと確かめられたものだけです。要項から読み取れなかった入試は、条件がないとは書いていません。</p>
</section>

<section class="ch" id="c5"><p class="no"><b>05</b></p><h2>評定の代わりに、<br>何で勝つか。</h2>
<p class="lead">評定の条件がない入試は、<mark>評定の代わりに何を見るか</mark>で3つに分かれます。いちばん勝てそうな型から選びます。</p>
<h3>1. テストで勝つ</h3>
<p>東洋大学・大東文化大学の基礎学力テスト型、神奈川大学の適性検査型、立正大学の基礎学力テスト型など。国語・英語などの試験の点がものを言います。<b>併願できるものが多い</b>ので、一般選抜の勉強をしている人も受けやすい型です。そのぶん志願者が多く、東洋大学の基礎学力テスト型は2026年度に<b>18,684人が志願し、4,370人が合格</b>でした。</p>
<h3>2. 資格で勝つ</h3>
<p>中央大学 商学部・経済学部の外国語能力特別入試、同志社大学 商学部のAO入試、国際教養大学など。<b>出願の時点で基準のスコアが要る</b>ので、高3の夏までに検定を受け終えておく計画が要ります。</p>
<h3>3. 活動・探究で勝つ</h3>
<p>立正大学の活動評価型・探究実践型、國學院大學 観光まちづくり学部のAO型、武蔵大学のメディア・クリエーション方式など。<b>志望理由書・課題・面接</b>で、やってきたことと大学で学びたいことのつながりを見せます。→ <a href="/gokui/shibou">志望理由書の極意</a></p>
<p>まだ高1・高2なら、評定はこれからでも上がります。評定の条件がある入試まで選べる幅が広がるので、並行して進めるのがいちばん強い形です。→ <a href="/giho/hyotei">評定平均をザクザク稼ぐ方法</a></p>
</section>

<section class="ch" id="c6"><p class="no"><b>06</b></p><h2>出願の前に、<br>確かめる順番。</h2>
<p class="lead">評定の条件がない入試を見つけたら、この順で要項を確かめます。</p>
<h3>1. 出願する年度の要項か</h3>
<p>このページは2027年度入試の要項にもとづきます。条件は年度で変わります。慶應義塾大学 法学部のFIT入試は、<b>2028年度入試から評定3.7以上が全員に必要</b>になります。→ <a href="/daigaku/keio-hou-fit">慶應義塾大学 法学部 FIT入試</a></p>
<h3>2. 志望学部・学科でも条件がないか</h3>
<p>同じ大学・同じ入試の名前でも、学部・学科ごとに条件が違うことがあります。「出願資格」の表を、自分の学科の行まで読みます。</p>
<h3>3. ほかの条件（英語資格・卒業年・説明会）</h3>
<p>評定の条件がなくても、英語資格、現役生だけ、オープンキャンパスや説明会への出席などが条件になっていることがあります。</p>
<h3>4. 専願か、併願できるか</h3>
<p>合格したら入学する約束（専願）の入試は、ほかの入試との組み合わせ方が変わります。→ <a href="/calendar">年内入試カレンダー</a></p>

<div class="th"><h3>大学別のページで、くわしく見る</h3><ul class="shelf">
${['/daigaku/toyo-sougou', '/daigaku/rissho-sougou', '/daigaku/teikyo-sougou', '/daigaku/daito-sougou', '/daigaku/kanagawa-sougou', '/daigaku/chuo-sougou', '/daigaku/doshisha-sougou', '/daigaku/waseda-sils-ao'].map(p => card(p)).join('')}
</ul></div>

<p>評定に基準がある入試は、基準の高さでもさがせます → <a href="/joken/hyotei-30">評定3.0で出せる</a>・<a href="/joken/hyotei-30#h35">評定3.5で出せる</a>・<a href="/joken/hyotei-30#h40">評定4.0で出せる</a>総合型選抜。自分の評定平均は → <a href="/hyotei-keisan">評定平均の計算機</a></p>

<div class="th"><h3>あわせて読む</h3><ul class="shelf">
${card('/giho/hyotei')}${card('/sogo')}${card('/suisen')}${card('/calendar')}${card('/gokui/shibou')}
</ul></div>
</section>

<section class="ch" id="faq"><p class="no"><b>Q</b></p><h2>よくある質問</h2><div class="faq">
${FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n')}
</div></section>

<link rel="stylesheet" href="/gift7.css?v=3">
<section class="st gift g7" aria-labelledby="gift-h">
  <p class="k">無料の特典</p>
  <h2 id="gift-h">LINEで受け取れる<br><mark>7つ</mark>の無料特典</h2>
  <ol class="g7l">
    <li><a href="/tokuten#tk1"><span class="im"><img src="/hondana/covers/keio-hou.jpg" alt="" width="480" height="680" loading="lazy" decoding="async"><i>1</i></span><b>攻略の手引き</b></a></li>
    <li><a href="/tokuten#tk2"><span class="im"><img src="/og/yoyaku/0.webp" alt="" width="560" height="792" loading="lazy" decoding="async"><i>2</i></span><b>要約の極意</b></a></li>
    <li><a href="/tokuten#tk3"><span class="im"><img src="/og/lp/t7/w1.webp?v=3" alt="" width="560" height="792" loading="lazy" decoding="async"><i>3</i></span><b><span>志望理由書</span><span>ワークシート</span></b></a></li>
    <li><a href="/tokuten#tk4"><span class="im"><img src="/og/lp/t7/s1.webp?v=3" alt="" width="560" height="792" loading="lazy" decoding="async"><i>4</i></span><b><span>出願</span><span>スケジュール帳</span></b></a></li>
    <li><a href="/tokuten#tk5"><span class="im"><img src="/og/lp/t7/d1.webp?v=3" alt="" width="560" height="792" loading="lazy" decoding="async"><i>5</i></span><b><span>穴場学部リスト</span></b></a></li>
    <li><a href="/tokuten#tk6"><span class="im"><img src="/og/lp/t7/g1.webp?v=3" alt="" width="560" height="792" loading="lazy" decoding="async"><i>6</i></span><b><span>学問の入口</span><span>キーワード集</span></b></a></li>
    <li class="zm"><a href="/tokuten#tk7"><span class="im av"><img src="/favicon.png" alt="" width="64" height="64" loading="lazy" decoding="async"><i>7</i></span><b><span>Zoom 40分</span><span>無料相談</span></b></a></li>
  </ol>
  <a class="ln" href="https://lin.ee/QtevyPN" target="_blank" rel="noopener">LINEで7つの特典を受け取る<small>無料・LINEの友だち追加へ進みます</small></a>
  <a class="more" href="/tokuten">7つの特典の中身を見る →</a>
  <p class="how">6つは友だち追加ですぐ届きます。攻略の手引きは、大学・学部・学科・受験方式を送るとあなた用に作ります。</p>
</section>

<section class="srcs" aria-labelledby="src-h"><h2 id="src-h">出典</h2><ul>
<li><a href="https://www.mext.go.jp/content/20260529-mxt_daigakuc02--000010813_1.pdf" target="_blank" rel="noopener">令和９年度大学入学者選抜実施要項（文部科学省、2026年5月27日）</a></li>
${SRC_HN.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join('\n')}
</ul>
<p>各大学の事実は、それぞれの大学が公開している入学試験要項・入試サイトから書いています（2026年12月9日〜11日に確認）。合格者数などは大学の公表資料の数字です。このページは受験指導のためにまとめたもので、大学の公式の資料ではありません。出願の前には、必ずその年度の募集要項を確認してください。</p></section>
`;
  out['hyotei-nashi.html'] = h + foot('評定がなくても受けられる総合型選抜', '2026-12-11');
}

/* ================= 出願条件まわりの記事（共通の部品） ================= */
const SRC4 = {"H": [["2027年度 総合型選抜 基礎学力テスト型入試 入学試験要項（東洋大学）", "https://www.toyo.ac.jp/nyushi/content/dam/toyowebstyle/admission/admission-data/achievement-test/achievement-test_entry-exam_2027.pdf"], ["総合型選抜・学校推薦型選抜（公募制・専願）入学試験要項（東洋大学）", "https://www.toyo.ac.jp/nyushi/admission/admission-data/requirements-special/"], ["2026年度 入試結果（東洋大学）", "https://www.toyo.ac.jp/nyushi/content/dam/toyowebstyle/admission/past-exam/toyo2026-nyushikekka.pdf"], ["総合型選抜（立正大学入試サイト）", "https://admissions.ris.ac.jp/examination/undergraduate/sogo/index.html"], ["入学試験要項2027（帝京大学・帝京大学短期大学）", "https://www.teikyo-u.ac.jp/application/files/4017/8409/4615/01_2027.pdf"], ["総合型選抜Ⅰ期（面接型）（武蔵野大学）", "https://www.musashino-u.ac.jp/admission/faculty/detail/ao.html"], ["入試日程（武蔵野大学）", "https://www.musashino-u.ac.jp/admission/faculty/schedule.html"], ["2027年度 入学試験要項（武蔵野大学）", "https://www.musashino-u.ac.jp/admission/0731_2027%E5%B9%B4%E5%BA%A6%E5%85%A5%E5%AD%A6%E8%A9%A6%E9%A8%93%E8%A6%81%E9%A0%85_%E3%83%AA%E3%83%B3%E3%82%AF%E8%A8%AD%E5%AE%9A%E6%B8%88.pdf"], ["亜細亜大学の入試制度 令和9年度入試 〜年内入試〜", "https://www.asia-u.ac.jp/albums/abm.php?d=3314&amp;f=abm00012000.pdf&amp;n=%E2%97%8E%E3%80%90HP%E7%94%A8%E3%80%91202609_OC%E5%85%A5%E8%A9%A6%E5%88%B6%E5%BA%A6%E8%AA%AC%E6%98%8E%EF%BC%88%E5%B9%B4%E5%86%85%E5%85%A5%E8%A9%A630%E5%88%86%EF%BC%89.pdf"], ["大東文化大学 2027年度 総合型選抜 入学試験要項", "https://assets.daito.ac.jp/articles/963/681e9e0b-9125-4737-b156-8e7df082def9.pdf"], ["2027年度 総合型選抜 入学試験要項（神奈川大学）", "https://www.kanagawa-u.ac.jp/admissions/faculty/about_application/selection/file/sougougata_youko2027.pdf"], ["2027年度（令和9年度）公募制自己推薦（AO型）入学試験要項（國學院大學）", "https://img-kokugakuin.com/wp/wp-content/uploads/2026/07/5c56f9c03bfdc27f430dd0612084a33e-2.pdf"], ["総合型選抜入学試験 募集要項 2027年度入学者対象（武蔵大学）", "https://www.musashi.ac.jp/admissions/sogotokubetsu/mr436c0000002kco-att/2027_sougou_yoko.pdf"], ["特別入試 入学試験要項（一覧）（中央大学）", "https://www.chuo-u.ac.jp/connect/admission/special/guide/"], ["2027年度 法学部 チャレンジ入学試験 入学試験要項（中央大学）", "https://www.chuo-u.ac.jp/common_d/connect/admission/2027/special/1_1.pdf"], ["2027年度 法学部 英語運用能力特別入学試験 入学試験要項（中央大学）", "https://www.chuo-u.ac.jp/common_d/connect/admission/2027/special/2_1_1.pdf"], ["2027年度 国際経営学部 自己推薦入学試験要項（中央大学）", "https://www.chuo-u.ac.jp/common_d/connect/admission/2027/special/9_1.pdf"], ["2027年度 経済学部 高大接続入学試験 入学試験要項（中央大学）", "https://www.chuo-u.ac.jp/common_d/connect/admission/2027/special/3_1.pdf"], ["2027年度 経済学部 外国語能力特別入学試験 入学試験要項（中央大学）", "https://www.chuo-u.ac.jp/common_d/connect/admission/2027/special/4_1.pdf"], ["2027年度 商学部 外国語能力特別入学試験 入学試験要項（中央大学）", "https://www.chuo-u.ac.jp/common_d/connect/admission/2027/special/5_1.pdf"], ["2027年度 AO入学試験要項（4月入学・国内選考）（早稲田大学）", "https://www.waseda.jp/fire/sils/assets/uploads/2026/06/2027_SILS_ApplicationGuide_Domestic.pdf"], ["国際教養学部 入試に関するよくある質問（早稲田大学）", "https://www.waseda.jp/fire/sils/applicants/faq/admission/"], ["早稲田大学 入学センター 入試制度", "https://www.waseda.jp/inst/admission/undergraduate/system/"], ["総合型選抜（日本語による学位取得プログラム）（早稲田大学）", "https://www.waseda.jp/inst/admission/undergraduate/system/ao/"], ["学校推薦型選抜（早稲田大学）", "https://www.waseda.jp/inst/admission/undergraduate/system/designated/"], ["2027年度 地域探究・貢献入試 入学試験要項（早稲田大学）", "https://www.waseda.jp/inst/admission/assets/uploads/2026/05/0_tankyu2027_youkou.pdf"], ["社会科学部 2027年度 全国自己推薦入試 要項（早稲田大学）", "https://www.waseda.jp/fsss/sss/assets/uploads/2026/06/2027_jikosui.pdf"], ["2027年度 同志社大学 入学試験要項（AO入試・自己推薦入学試験・推薦選抜入学試験）", "https://www.doshisha.ac.jp/files/nyugk/page/00-ALL_2027.pdf"], ["同志社大学「アドミッションズオフィス方式による入学者選抜（AO入試）」", "https://www.doshisha.ac.jp/admissions_undergrad/ao_guide/index.html"], ["学習院大学 学校推薦型選抜（公募制）各学部の募集要項（令和9年度）", "https://www.univ.gakushuin.ac.jp/admissions/faculty-exam/recommendation-open/"], ["学習院大学 総合型選抜（AO）各学部の募集要項（令和9年度）", "https://www.univ.gakushuin.ac.jp/admissions/faculty-exam/ao/"], ["経済学部 学校推薦型選抜（公募制）募集要項（学習院大学）", "https://www.univ.gakushuin.ac.jp/admissions/docs/kobo_eco_guide.pdf"], ["国際社会科学部 総合型選抜（AO）募集要項（学習院大学）", "https://www.univ.gakushuin.ac.jp/admissions/docs/ao_iss_guide.pdf"], ["南山大学 2027年度 総合型選抜", "https://www.nanzan-u.ac.jp/admission/sougougata/"], ["南山大学 総合型選抜 資格・検定試験活用型", "https://www.nanzan-u.ac.jp/admission/nyushi/shubetsu/sonota02.html"], ["APU 2027年度 入試概要（APU（立命館アジア太平洋大学））", "https://www.apumate.net/info/news_file/file/Outline_of_Entrance_Examination_260525.pdf"], ["立教大学 2026年度 入試結果", "https://www.rikkyo.ac.jp/admissions/undergraduate/mknpps00000072lq-att/mknpps000004k1py.pdf"], ["立教大学 2025年度 入試結果", "https://www.rikkyo.ac.jp/admissions/undergraduate/mknpps00000072lq-att/58-60.pdf"], ["特別入試についてのQ&amp;A（立教大学）", "https://www.rikkyo.ac.jp/admissions/faq/admissions2.html"], ["2026年度入試ガイド（アスリート選抜入試）（立教大学）", "https://www.rikkyo.ac.jp/admissions/undergraduate/qo9edr0000004yh3-att/48-49.pdf"], ["専修大学 入学試験要項（総合型選抜・公募制推薦）", "https://www.senshu-u.ac.jp/admission/shikenseido/nyushiyokodl.html"], ["2027年度 経営学部 総合型選抜入学試験要項（専修大学）", "https://www.senshu-u.ac.jp/albums/abm.php?d=7237&amp;f=abm00078718.pdf&amp;n=01_%E7%B7%8F%E5%90%88%E5%9E%8B%E5%85%A5%E8%A9%A6%E8%A6%81%E9%A0%85%EF%BC%88M%EF%BC%89.pdf"], ["日本大学「総合型選抜」（学部ごとの要項）", "https://www.nihon-u.ac.jp/admission_info/application/general_information/ao/"], ["法学部 総合型選抜 要項（日本大学）", "https://www.nihon-u.ac.jp/assets/sogo_hou_260526.pdf"], ["経済学部 総合型選抜 要項（日本大学）", "https://www.nihon-u.ac.jp/assets/sogo_keizai_260518.pdf"], ["商学部 総合型選抜 要項（日本大学）", "https://www.nihon-u.ac.jp/assets/sogo_syou_260518.pdf"], ["京都産業大学 入学試験要項2027（公募推薦 制度・科目編）", "https://www.kyoto-su.ac.jp/admissions/exam/pdf/adm-yoko.pdf"], ["京都産業大学 公募推薦入試", "https://www.kyoto-su.ac.jp/admissions/exam/entrance_method/recommend/"], ["近畿大学 推薦入試（一般公募）", "https://kindai.jp/exam/system/recommend/"], ["近畿大学 令和9年度 総合型選抜 出願要件", "https://kindai.jp/assets/pdf/exam/system/ao/2027_ao_requirements_a4.pdf"], ["甲南大学 公募制推薦入試【AO型】個性重視方式", "https://ch.konan-u.ac.jp/admission/other/AO/"], ["甲南大学 公募制推薦入試", "https://ch.konan-u.ac.jp/admission/other/koubo/"], ["名城大学 2027年度 入試ガイド", "https://www.meijo-u.ac.jp/admissions/assets/pdf/pamphlet/2027/guide2027.pdf"], ["2027年度 自己推薦AO入学試験要項（明治学院大学）", "https://www.meijigakuin.ac.jp/admission/assets/guidelines/ao/ao_2027.pdf"], ["自己推薦（入試サイト）（青山学院大学）", "https://www.aoyama.ac.jp/admission/undergraduate/examination/recommendation_self.html"], ["2027年度 自己推薦入学者選抜要項 文学部英米文学科（青山学院大学）", "https://www.aoyama.ac.jp/wp-content/uploads/2026/07/ad_2027_literature_english_20260709_Ka2F7.pdf"], ["2027年度 自己推薦入学者選抜要項 文学部史学科（青山学院大学）", "https://www.aoyama.ac.jp/wp-content/uploads/2026/07/ad_2027_literature_history_20260709_4aRA9.pdf"], ["2027年度 自己推薦入学者選抜要項 文学部比較芸術学科（青山学院大学）", "https://www.aoyama.ac.jp/wp-content/uploads/2026/07/ad_2027_literature_comparative_arts_20260709_8dA1h.pdf"], ["2027年度 自己推薦入学者選抜要項 地球社会共生学部（青山学院大学）", "https://www.aoyama.ac.jp/wp-content/uploads/2026/07/ad_2027_gsc_20260709_1aT8e.pdf"], ["2027年度 自己推薦入学者選抜要項 コミュニティ人間科学部（青山学院大学）", "https://www.aoyama.ac.jp/wp-content/uploads/2026/07/ad_2027_ccs_20260709_Bf2s5.pdf"], ["2026年度 学生募集要項（特別選抜試験）（国際教養大学）", "https://admission.aiu.ac.jp/wp/wp-content/uploads/2025/07/2026-Special-Selection_Boshuyoko.pdf"], ["2027年度 特別選抜試験の日程（国際教養大学）", "https://admission.aiu.ac.jp/info/8227/"], ["2027年度 入学試験要項 総合型選抜〈4月入学専願〉（国際基督教大学（ICU）総合型選抜）", "https://www.icu.ac.jp/admissions/undergraduate/images/AY2027_sogo.pdf"], ["ICU 入学者選抜結果（国際基督教大学（ICU）総合型選抜）", "https://www.icu.ac.jp/admissions/undergraduate/data/"], ["ICU 入学者選抜（国際基督教大学（ICU）総合型選抜）", "https://www.icu.ac.jp/admissions/undergraduate/exam/"], ["駒澤大学 think!「自己推薦選抜（総合評価型）」", "https://think.komazawa-u.ac.jp/admission/list/recommendation_a/"], ["駒澤大学 think!「自己推薦選抜（特性評価型）」", "https://think.komazawa-u.ac.jp/admission/list/recommendation_b"], ["2027年度 総合型選抜 入学試験要項（愛知淑徳大学）", "https://www.aasa.ac.jp/examination/pdf/sogo_2027.pdf"]], "E": [["2027年度 総合型選抜 基礎学力テスト型入試 入学試験要項（東洋大学）", "https://www.toyo.ac.jp/nyushi/content/dam/toyowebstyle/admission/admission-data/achievement-test/achievement-test_entry-exam_2027.pdf"], ["総合型選抜・学校推薦型選抜（公募制・専願）入学試験要項（東洋大学）", "https://www.toyo.ac.jp/nyushi/admission/admission-data/requirements-special/"], ["2026年度 入試結果（東洋大学）", "https://www.toyo.ac.jp/nyushi/content/dam/toyowebstyle/admission/past-exam/toyo2026-nyushikekka.pdf"], ["2027年度 総合型選抜 入学試験要項（神奈川大学）", "https://www.kanagawa-u.ac.jp/admissions/faculty/about_application/selection/file/sougougata_youko2027.pdf"], ["2027年度（令和9年度）公募制自己推薦（AO型）入学試験要項（國學院大學）", "https://img-kokugakuin.com/wp/wp-content/uploads/2026/07/5c56f9c03bfdc27f430dd0612084a33e-2.pdf"], ["総合型選抜入学試験 募集要項 2027年度入学者対象（武蔵大学）", "https://www.musashi.ac.jp/admissions/sogotokubetsu/mr436c0000002kco-att/2027_sougou_yoko.pdf"], ["慶應義塾大学 入試の種類", "https://www.keio.ac.jp/ja/admissions/faculty/examinations"], ["文学部 自主応募制による推薦入学者選考（慶應義塾大学）", "https://www.keio.ac.jp/ja/admissions/faculty/examinations/recommendation-self/"], ["文学部 自主応募制推薦 募集要項（2027年度）（慶應義塾大学）", "https://www.keio.ac.jp/fixed-files/2027_bunsui_youkou.pdf"], ["理工学部 分野志向型入試（慶應義塾大学）", "https://www.keio.ac.jp/ja/admissions/faculty/examinations/ao-st/"], ["総合政策学部・環境情報学部 AO入試（慶應義塾大学）", "https://www.keio.ac.jp/ja/admissions/faculty/examinations/ao-sfc-pem/"], ["看護医療学部 AO入試（慶應義塾大学）", "https://www.keio.ac.jp/ja/admissions/faculty/examinations/ao-nmc/"], ["特別入試 入学試験要項（一覧）（中央大学）", "https://www.chuo-u.ac.jp/connect/admission/special/guide/"], ["2027年度 法学部 チャレンジ入学試験 入学試験要項（中央大学）", "https://www.chuo-u.ac.jp/common_d/connect/admission/2027/special/1_1.pdf"], ["2027年度 法学部 英語運用能力特別入学試験 入学試験要項（中央大学）", "https://www.chuo-u.ac.jp/common_d/connect/admission/2027/special/2_1_1.pdf"], ["2027年度 国際経営学部 自己推薦入学試験要項（中央大学）", "https://www.chuo-u.ac.jp/common_d/connect/admission/2027/special/9_1.pdf"], ["2027年度 経済学部 高大接続入学試験 入学試験要項（中央大学）", "https://www.chuo-u.ac.jp/common_d/connect/admission/2027/special/3_1.pdf"], ["2027年度 経済学部 外国語能力特別入学試験 入学試験要項（中央大学）", "https://www.chuo-u.ac.jp/common_d/connect/admission/2027/special/4_1.pdf"], ["2027年度 商学部 外国語能力特別入学試験 入学試験要項（中央大学）", "https://www.chuo-u.ac.jp/common_d/connect/admission/2027/special/5_1.pdf"], ["2027年度 自己推薦AO入学試験要項（明治学院大学）", "https://www.meijigakuin.ac.jp/admission/assets/guidelines/ao/ao_2027.pdf"], ["お茶の水女子大学 令和9年度 特別選抜学生募集要項 総合型選抜（新フンボルト入試）", "https://www.ao.ocha.ac.jp/application/faculty/body/application_faculty_d/fil/R9sougou.pdf"], ["2027年度 AO入学試験要項（4月入学・国内選考）（早稲田大学）", "https://www.waseda.jp/fire/sils/assets/uploads/2026/06/2027_SILS_ApplicationGuide_Domestic.pdf"], ["国際教養学部 入試に関するよくある質問（早稲田大学）", "https://www.waseda.jp/fire/sils/applicants/faq/admission/"], ["2027年度 入学試験要項 総合型選抜〈4月入学専願〉（国際基督教大学（ICU）総合型選抜）", "https://www.icu.ac.jp/admissions/undergraduate/images/AY2027_sogo.pdf"], ["ICU 入学者選抜結果（国際基督教大学（ICU）総合型選抜）", "https://www.icu.ac.jp/admissions/undergraduate/data/"], ["ICU 入学者選抜（国際基督教大学（ICU）総合型選抜）", "https://www.icu.ac.jp/admissions/undergraduate/exam/"], ["2027年度 学生募集要項（特別選抜試験）（国際教養大学）", "https://admission.aiu.ac.jp/wp/wp-content/uploads/2026/08/2027_Special_Selection_Boshuyoko-2.pdf"], ["2027年度 特別選抜試験の日程（国際教養大学）", "https://admission.aiu.ac.jp/info/8227/"], ["早稲田大学 入学センター 入試制度", "https://www.waseda.jp/inst/admission/undergraduate/system/"], ["総合型選抜（日本語による学位取得プログラム）（早稲田大学）", "https://www.waseda.jp/inst/admission/undergraduate/system/ao/"], ["学校推薦型選抜（早稲田大学）", "https://www.waseda.jp/inst/admission/undergraduate/system/designated/"], ["2027年度 地域探究・貢献入試 入学試験要項（早稲田大学）", "https://www.waseda.jp/inst/admission/assets/uploads/2026/05/0_tankyu2027_youkou.pdf"], ["社会科学部 2027年度 全国自己推薦入試 要項（早稲田大学）", "https://www.waseda.jp/fsss/sss/assets/uploads/2026/06/2027_jikosui.pdf"], ["立教大学 2026年度 入試結果", "https://www.rikkyo.ac.jp/admissions/undergraduate/mknpps00000072lq-att/mknpps000004k1py.pdf"], ["立教大学 2025年度 入試結果", "https://www.rikkyo.ac.jp/admissions/undergraduate/mknpps00000072lq-att/58-60.pdf"], ["特別入試についてのQ&amp;A（立教大学）", "https://www.rikkyo.ac.jp/admissions/faq/admissions2.html"], ["2026年度入試ガイド（アスリート選抜入試）（立教大学）", "https://www.rikkyo.ac.jp/admissions/undergraduate/qo9edr0000004yh3-att/48-49.pdf"], ["専修大学 入学試験要項（総合型選抜・公募制推薦）", "https://www.senshu-u.ac.jp/admission/shikenseido/nyushiyokodl.html"], ["2027年度 経営学部 総合型選抜入学試験要項（専修大学）", "https://www.senshu-u.ac.jp/albums/abm.php?d=7237&amp;f=abm00078718.pdf&amp;n=01_%E7%B7%8F%E5%90%88%E5%9E%8B%E5%85%A5%E8%A9%A6%E8%A6%81%E9%A0%85%EF%BC%88M%EF%BC%89.pdf"], ["関西学院大学 探究評価型入学試験要項 2027年度", "https://www.kwansei.ac.jp/admissions/assets/2027_inquiry_assessment_guidelines.pdf"], ["2027年度 関西大学 AO入試 入学試験要項", "https://files.microcms-assets.io/assets/76cac1d7ce9f4ad08d453f8f074f8419/fcd3babc75834fe6b81391e7523f62e5/2027_ao_yoko.pdf"], ["関西大学 入試情報「AO入試」", "https://www.nyusi.kansai-u.ac.jp/admission/ao/"], ["叡啓大学 2027年春入学 学生募集要項 総合型選抜（専願枠）", "https://admissions.eikei.ac.jp/wp/wp-content/uploads/2026/07/★2027年春入学・学生募集要項・総合型（専願枠）.pdf"], ["叡啓大学 学生募集要項（2027年4月入学）学校推薦型選抜", "https://admissions.eikei.ac.jp/wp/wp-content/uploads/2026/07/【学生募集要項（2027年4月入学）】学校推薦型選抜.pdf"], ["都留文科大学 学部学科別入試区分", "https://www.tsuru.ac.jp/admission/classification/"], ["都留文科大学 2027年度 学校推薦型選抜（一般）募集要項", "https://www.tsuru.ac.jp/wp/wp-content/uploads/c39f8f4a7a6afc7538ffa2a9e39f4297.pdf"], ["都留文科大学 2027年度 総合型選抜（英文学科）募集要項", "https://www.tsuru.ac.jp/wp/wp-content/uploads/ef9b3c8089fffc4dbe65c6533b6f0cde.pdf"], ["近畿大学 推薦入試（一般公募）", "https://kindai.jp/exam/system/recommend/"], ["近畿大学 令和9年度 総合型選抜 出願要件", "https://kindai.jp/assets/pdf/exam/system/ao/2027_ao_requirements_a4.pdf"], ["日本大学「総合型選抜」（学部ごとの要項）", "https://www.nihon-u.ac.jp/admission_info/application/general_information/ao/"], ["法学部 総合型選抜 要項（日本大学）", "https://www.nihon-u.ac.jp/assets/sogo_hou_260526.pdf"], ["経済学部 総合型選抜 要項（日本大学）", "https://www.nihon-u.ac.jp/assets/sogo_keizai_260518.pdf"], ["商学部 総合型選抜 要項（日本大学）", "https://www.nihon-u.ac.jp/assets/sogo_syou_260518.pdf"], ["甲南大学 公募制推薦入試【AO型】個性重視方式", "https://ch.konan-u.ac.jp/admission/other/AO/"], ["甲南大学 公募制推薦入試", "https://ch.konan-u.ac.jp/admission/other/koubo/"], ["横浜市立大学 2027年度 入学者選抜要項", "https://www.yokohama-cu.ac.jp/admissions/admissions/documents/j8907d00000005zj-att/2027senbatsuyoukou_20260702.pdf"], ["2027年度 総合型選抜 募集概要（横浜市立大学）", "https://www.yokohama-cu.ac.jp/admissions/admissions/special_selection/sougou/pdf/2027sougoudata-20260316.pdf"], ["2027年度 総合型選抜 学生募集要項（閲覧用）（横浜市立大学）", "https://www.yokohama-cu.ac.jp/admissions/admissions/special_selection/sougou/j8907d0000000sid-att/2027sogo_yoko.pdf"], ["総合型選抜のページ（横浜市立大学）", "https://www.yokohama-cu.ac.jp/admissions/admissions/special_selection/sougou/"], ["2024年度 入試結果（横浜市立大学）", "https://www.yokohama-cu.ac.jp/admissions/admissions/pdf/2024gakubu-data.pdf"], ["学習院大学 学校推薦型選抜（公募制）各学部の募集要項（令和9年度）", "https://www.univ.gakushuin.ac.jp/admissions/faculty-exam/recommendation-open/"], ["学習院大学 総合型選抜（AO）各学部の募集要項（令和9年度）", "https://www.univ.gakushuin.ac.jp/admissions/faculty-exam/ao/"], ["経済学部 学校推薦型選抜（公募制）募集要項（学習院大学）", "https://www.univ.gakushuin.ac.jp/admissions/docs/kobo_eco_guide.pdf"], ["国際社会科学部 総合型選抜（AO）募集要項（学習院大学）", "https://www.univ.gakushuin.ac.jp/admissions/docs/ao_iss_guide.pdf"], ["2027年度 上智大学 入学試験要項 推薦入学試験（公募制）", "https://adm.sophia.ac.jp/assets/uploads/sites/2/2026/07/2027kobosuisen_application_proc.pdf"], ["上智大学 入試情報「推薦入学試験（公募制）」", "https://adm.sophia.ac.jp/jpn/gakubu_tokubetsu_ad/koubo/"], ["推薦入学試験（公募制）FAQ（上智大学）", "https://adm.sophia.ac.jp/jpn/gakubu_faq_toiawase/faq/koubo_of_nyushiqa/"], ["2027年度入試ガイド（入試の章）（明治大学）", "https://www.meiji.ac.jp/koho/guidebook/univ/guide2027_11admission.pdf"], ["総合型選抜 各入試要項・出願書類ダウンロード（明治大学）", "https://www.meiji.ac.jp/exam/reference/tgansho.html"], ["自己推薦（入試サイト）（青山学院大学）", "https://www.aoyama.ac.jp/admission/undergraduate/examination/recommendation_self.html"], ["2027年度 自己推薦入学者選抜要項 文学部英米文学科（青山学院大学）", "https://www.aoyama.ac.jp/wp-content/uploads/2026/07/ad_2027_literature_english_20260709_Ka2F7.pdf"], ["2027年度 自己推薦入学者選抜要項 文学部史学科（青山学院大学）", "https://www.aoyama.ac.jp/wp-content/uploads/2026/07/ad_2027_literature_history_20260709_4aRA9.pdf"], ["2027年度 自己推薦入学者選抜要項 文学部比較芸術学科（青山学院大学）", "https://www.aoyama.ac.jp/wp-content/uploads/2026/07/ad_2027_literature_comparative_arts_20260709_8dA1h.pdf"], ["2027年度 自己推薦入学者選抜要項 地球社会共生学部（青山学院大学）", "https://www.aoyama.ac.jp/wp-content/uploads/2026/07/ad_2027_gsc_20260709_1aT8e.pdf"], ["2027年度 自己推薦入学者選抜要項 コミュニティ人間科学部（青山学院大学）", "https://www.aoyama.ac.jp/wp-content/uploads/2026/07/ad_2027_ccs_20260709_Bf2s5.pdf"], ["2027年度 同志社大学 入学試験要項（AO入試・自己推薦入学試験・推薦選抜入学試験）", "https://www.doshisha.ac.jp/files/nyugk/page/00-ALL_2027.pdf"], ["同志社大学「アドミッションズオフィス方式による入学者選抜（AO入試）」", "https://www.doshisha.ac.jp/admissions_undergrad/ao_guide/index.html"], ["2027年度 学校推薦型選抜 学生募集要項（北九州市立大学）", "https://www.kitakyu-u.ac.jp/uploads/01e1d44210d3cd9c36fa2bb273c92396.pdf"], ["2027年度（総合型選抜）AO選抜入学試験 入学試験要項（立命館大学）", "https://admission.ritsumei.ac.jp/assets/file/2027/admission/ao/guidelines/ao-youkou27.pdf"], ["大東文化大学 2027年度 総合型選抜 入学試験要項", "https://assets.daito.ac.jp/articles/963/681e9e0b-9125-4737-b156-8e7df082def9.pdf"], ["龍谷大学 2027年度 総合型選抜 入試要項", "https://www.ryukoku.ac.jp/admission/nyushi/pdf/sogo/2027_sogo_00.pdf"], ["龍谷大学 入試情報サイト", "https://admission-nyushi.ryukoku.ac.jp/"]], "R": [["2027年度 総合型選抜 基礎学力テスト型入試 入学試験要項（東洋大学）", "https://www.toyo.ac.jp/nyushi/content/dam/toyowebstyle/admission/admission-data/achievement-test/achievement-test_entry-exam_2027.pdf"], ["総合型選抜・学校推薦型選抜（公募制・専願）入学試験要項（東洋大学）", "https://www.toyo.ac.jp/nyushi/admission/admission-data/requirements-special/"], ["2026年度 入試結果（東洋大学）", "https://www.toyo.ac.jp/nyushi/content/dam/toyowebstyle/admission/past-exam/toyo2026-nyushikekka.pdf"], ["入学試験要項2027（帝京大学・帝京大学短期大学）", "https://www.teikyo-u.ac.jp/application/files/4017/8409/4615/01_2027.pdf"], ["京都産業大学 入学試験要項2027（公募推薦 制度・科目編）", "https://www.kyoto-su.ac.jp/admissions/exam/pdf/adm-yoko.pdf"], ["京都産業大学 公募推薦入試", "https://www.kyoto-su.ac.jp/admissions/exam/entrance_method/recommend/"], ["令和9年度 学校推薦型選抜 学生募集要項（京都工芸繊維大学）", "https://ac.web.kit.ac.jp/02/nyushi/yoko/gakubu/R09_suisen_yoko.pdf"], ["亜細亜大学の入試制度 令和9年度入試 〜年内入試〜", "https://www.asia-u.ac.jp/albums/abm.php?d=3314&amp;f=abm00012000.pdf&amp;n=%E2%97%8E%E3%80%90HP%E7%94%A8%E3%80%91202609_OC%E5%85%A5%E8%A9%A6%E5%88%B6%E5%BA%A6%E8%AA%AC%E6%98%8E%EF%BC%88%E5%B9%B4%E5%86%85%E5%85%A5%E8%A9%A630%E5%88%86%EF%BC%89.pdf"], ["専修大学 入学試験要項（総合型選抜・公募制推薦）", "https://www.senshu-u.ac.jp/admission/shikenseido/nyushiyokodl.html"], ["2027年度 経営学部 総合型選抜入学試験要項（専修大学）", "https://www.senshu-u.ac.jp/albums/abm.php?d=7237&amp;f=abm00078718.pdf&amp;n=01_%E7%B7%8F%E5%90%88%E5%9E%8B%E5%85%A5%E8%A9%A6%E8%A6%81%E9%A0%85%EF%BC%88M%EF%BC%89.pdf"], ["2027年度 上智大学 入学試験要項 推薦入学試験（公募制）", "https://adm.sophia.ac.jp/assets/uploads/sites/2/2026/07/2027kobosuisen_application_proc.pdf"], ["上智大学 入試情報「推薦入学試験（公募制）」", "https://adm.sophia.ac.jp/jpn/gakubu_tokubetsu_ad/koubo/"], ["推薦入学試験（公募制）FAQ（上智大学）", "https://adm.sophia.ac.jp/jpn/gakubu_faq_toiawase/faq/koubo_of_nyushiqa/"], ["名城大学 2027年度 入試ガイド", "https://www.meijo-u.ac.jp/admissions/assets/pdf/pamphlet/2027/guide2027.pdf"], ["2027年度 総合型選抜 入学試験要項（愛知淑徳大学）", "https://www.aasa.ac.jp/examination/pdf/sogo_2027.pdf"]], "J": [["2027年度 自己推薦AO入学試験要項（明治学院大学）", "https://www.meijigakuin.ac.jp/admission/assets/guidelines/ao/ao_2027.pdf"], ["2027年度 総合型選抜 入学試験要項（愛知淑徳大学）", "https://www.aasa.ac.jp/examination/pdf/sogo_2027.pdf"], ["総合型選抜（立正大学入試サイト）", "https://admissions.ris.ac.jp/examination/undergraduate/sogo/index.html"], ["2027年度 総合型選抜 基礎学力テスト型入試 入学試験要項（東洋大学）", "https://www.toyo.ac.jp/nyushi/content/dam/toyowebstyle/admission/admission-data/achievement-test/achievement-test_entry-exam_2027.pdf"], ["総合型選抜・学校推薦型選抜（公募制・専願）入学試験要項（東洋大学）", "https://www.toyo.ac.jp/nyushi/admission/admission-data/requirements-special/"], ["2026年度 入試結果（東洋大学）", "https://www.toyo.ac.jp/nyushi/content/dam/toyowebstyle/admission/past-exam/toyo2026-nyushikekka.pdf"], ["大東文化大学 2027年度 総合型選抜 入学試験要項", "https://assets.daito.ac.jp/articles/963/681e9e0b-9125-4737-b156-8e7df082def9.pdf"], ["2027年度 総合型選抜 入学試験要項（神奈川大学）", "https://www.kanagawa-u.ac.jp/admissions/faculty/about_application/selection/file/sougougata_youko2027.pdf"], ["関西学院大学 探究評価型入学試験要項 2027年度", "https://www.kwansei.ac.jp/admissions/assets/2027_inquiry_assessment_guidelines.pdf"], ["特別入試 入学試験要項（一覧）（中央大学）", "https://www.chuo-u.ac.jp/connect/admission/special/guide/"], ["2027年度 法学部 チャレンジ入学試験 入学試験要項（中央大学）", "https://www.chuo-u.ac.jp/common_d/connect/admission/2027/special/1_1.pdf"], ["2027年度 法学部 英語運用能力特別入学試験 入学試験要項（中央大学）", "https://www.chuo-u.ac.jp/common_d/connect/admission/2027/special/2_1_1.pdf"], ["2027年度 国際経営学部 自己推薦入学試験要項（中央大学）", "https://www.chuo-u.ac.jp/common_d/connect/admission/2027/special/9_1.pdf"]]};
const LC_LINE = `<link rel="stylesheet" href="/lc.css?v=2"><aside class="nz-lc" aria-label="無料特典"><span class="nz-lc-top"><span class="nz-lc-fan" aria-hidden="true"><img src="/hondana/covers/waseda-sils.jpg" width="480" height="680" alt="" loading="lazy" decoding="async"><img src="/hondana/covers/icu.jpg" width="480" height="680" alt="" loading="lazy" decoding="async"><img src="/hondana/covers/keio-hou.jpg" width="480" height="680" alt="" loading="lazy" decoding="async"></span><span><span class="nz-lc-k">無料特典</span><b class="nz-lc-h"><span>あなたの志望校の</span><span><mark>「攻略の手引き」</mark>を、</span><span>無料で。</span></b><span class="nz-lc-s">大学・学部・受験方式に合わせて、ひとりずつ作ります。</span></span></span><a class="nz-lc-btn" href="https://lin.ee/QtevyPN" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3C6.5 3 2 6.6 2 11c0 2.6 1.6 4.9 4 6.3-.2.9-.7 2.4-1.6 3.4 0 0 2.9-.3 5.2-2.1.8.2 1.6.3 2.4.3 5.5 0 10-3.6 10-8s-4.5-8-10-8z"/></svg>LINEで受け取る<small>（無料）</small></a></aside>`;
const GIFT = ex => `<link rel="stylesheet" href="/gift7.css?v=3">
<section class="st gift g7" aria-labelledby="gift-h">
  <p class="k">無料の特典</p>
  <h2 id="gift-h">LINEで受け取れる<br><mark>7つ</mark>の無料特典</h2>
  <ol class="g7l">
    <li><a href="/tokuten#tk1"><span class="im"><img src="/hondana/covers/keio-hou.jpg" alt="" width="480" height="680" loading="lazy" decoding="async"><i>1</i></span><b>攻略の手引き</b></a></li>
    <li><a href="/tokuten#tk2"><span class="im"><img src="/og/yoyaku/0.webp" alt="" width="560" height="792" loading="lazy" decoding="async"><i>2</i></span><b>要約の極意</b></a></li>
    <li><a href="/tokuten#tk3"><span class="im"><img src="/og/lp/t7/w1.webp?v=3" alt="" width="560" height="792" loading="lazy" decoding="async"><i>3</i></span><b><span>志望理由書</span><span>ワークシート</span></b></a></li>
    <li><a href="/tokuten#tk4"><span class="im"><img src="/og/lp/t7/s1.webp?v=3" alt="" width="560" height="792" loading="lazy" decoding="async"><i>4</i></span><b><span>出願</span><span>スケジュール帳</span></b></a></li>
    <li><a href="/tokuten#tk5"><span class="im"><img src="/og/lp/t7/d1.webp?v=3" alt="" width="560" height="792" loading="lazy" decoding="async"><i>5</i></span><b><span>穴場学部リスト</span></b></a></li>
    <li><a href="/tokuten#tk6"><span class="im"><img src="/og/lp/t7/g1.webp?v=3" alt="" width="560" height="792" loading="lazy" decoding="async"><i>6</i></span><b><span>学問の入口</span><span>キーワード集</span></b></a></li>
    <li class="zm"><a href="/tokuten#tk7"><span class="im av"><img src="/favicon.png" alt="" width="64" height="64" loading="lazy" decoding="async"><i>7</i></span><b><span>Zoom 40分</span><span>無料相談</span></b></a></li>
  </ol>
  <a class="ln" href="https://lin.ee/QtevyPN" target="_blank" rel="noopener">LINEで7つの特典を受け取る<small>無料・LINEの友だち追加へ進みます</small></a>
  <a class="more" href="/tokuten">7つの特典の中身を見る →</a>
  <p class="how">6つは友だち追加ですぐ届きます。攻略の手引きは、大学・学部・学科・受験方式を送るとあなた用に作ります。</p>
</section>`;
const SRCS = (list, note, mext = true) => `<section class="srcs" aria-labelledby="src-h"><h2 id="src-h">出典</h2><ul>
${mext ? `<li><a href="https://www.mext.go.jp/content/20260529-mxt_daigakuc02--000010813_1.pdf" target="_blank" rel="noopener">令和９年度大学入学者選抜実施要項（文部科学省、2026年5月27日）</a></li>` : ''}
${list.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join('\n')}
</ul>
<p>${note || '各大学の事実は、それぞれの大学が公開している入学試験要項・入試サイトから書いています（2026年12月9日〜11日に確認）。このページは受験指導のためにまとめたもので、大学の公式の資料ではありません。出願の前には、必ずその年度の募集要項を確認してください。'}</p></section>`;
const FAQS = FAQ => `<section class="ch" id="faq"><p class="no"><b>Q</b></p><h2>よくある質問</h2><div class="faq">
${FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n')}
</div></section>`;
// 表：cols = 見出し（1列目は大学）、rows = [slug, 大学名, ...セル]
const TBL = (cols, rows) => `<div class="tw"><table class="stk"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>
${rows.map(([s, n, ...c]) => `<tr><th>${s ? `<a href="/daigaku/${s}">${n}</a>` : n}</th>${c.map((v, i) => v ? `<td data-l="${cols[i + 1]}">${v}</td>` : '<td data-l=""></td>').join('')}</tr>`).join('\n')}
</tbody></table></div>`;
// 「この表を引用する」（/inyo.js）をつける表：題名と、画像の下に添える注意
const IQJS = '<script src="/inyo.js?v=i3" defer></script>';
const IQ = (table, title, note = '') => table.replace('<div class="tw">', `<div class="tw" data-iq="${title}"${note ? ` data-iqn="${note}"` : ''}>`);
const RANKP = url => url === '/nanido' || url === '/anaba' || url === '/bairitsu-ugoki';   // 順位を要点・目次より先に出すページ
const PAGE4 = ({ url, H, card, desc, kicker, sub, theme, colors, crumb, lead, sum, toc, body, FAQ, gift, src, about, note, date = '2026-12-11', parent = ['総合型選抜とは', '/sogo'], og, yr = '2027年度入試の公式の要項で確認（2026年12月）', mext = true, hero, flow = '', mod = date, noindex }) => {
  flow = flow || FLOW.flow(url);   // 悩みごとの棚（hub/flow.js）
  const OG = og || '/og/share/' + url.slice(1) + '.jpg';
  const FILE = url.endsWith('/') ? url.slice(1) + 'index.html' : url.slice(1) + '.html';
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Article', '@id': B + url + '#article', headline: H, description: desc, url: B + url, mainEntityOfPage: B + url, inLanguage: 'ja', image: B + OG, datePublished: date, dateModified: mod, author: AUTHOR, publisher: PUB,
      about: about.map(n => ({ '@type': 'Thing', name: n })), isPartOf: { '@type': 'WebPage', url: B + '/sogo' } },
    { '@type': 'FAQPage', '@id': B + url + '#faq', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    crumbLd([['トップ', '/'], parent, [card]]) ] };
  let h = head({ url, title: H + '｜' + SITE, desc, og: OG, ld, theme });
  h += `<body style="--c1:${colors[0]};--c2:${colors[1]};--c3:${colors[2]};--c4:${colors[3]}">
<header class="nzh"><div class="nzh-in"><a class="nzh-b" href="/"><b>年内入試攻略<i>まるごとゼミ</i></b><small>総合型選抜9年選手運営</small></a></div></header>
<main class="page">
<nav class="crumb" aria-label="パンくずリスト"><a href="/">トップ</a><span>/</span><a href="${parent[1]}">${parent[0]}</a><span>/</span>${crumb || card}</nav>

${hero || `<section class="st" aria-labelledby="h">
  <p class="k">${kicker}</p>
  <h1 id="h"><span class="u">${sub}</span>${card}</h1>
  <span class="yr">${yr}</span>
  <p class="ld">${lead}</p>
</section>

${LC_LINE}

${RANKP(url) ? flow : ''}<section class="sum" aria-labelledby="sum-h"><h2 id="sum-h">3分でわかる要点</h2><ol>
${sum.map(x => `<li>${x}</li>`).join('\n')}
</ol></section>

${RANKP(url) ? '' : flow}<nav class="toc" aria-label="目次"><p class="kk">目次</p><ol>
${toc.map(([id, t], i) => `<li><a href="#${id}"><i>${id === 'faq' ? 'Q' : String(i + 1).padStart(2, '0')}</i><span>${t}</span></a></li>`).join('\n')}
</ol></nav>`}

${body}

${FAQS(FAQ)}

${GIFT(gift)}

${SRCS(src, note, mext)}
`;
  if (noindex) h = h.replace(/(<link rel="canonical")/, '<meta name="robots" content="noindex,follow">\n$1');
  out[FILE] = h + foot(card, date, mod);
};
const SHELF = (t, ps) => `<div class="th"><h3>${t}</h3><ul class="shelf">
${ps.map(p => card(p)).join('')}
</ul></div>`;

/* ================= /heigan 併願できる総合型選抜 ================= */
{
  const FAQ = [
    ['総合型選抜は併願できますか？', '入試によります。東洋大学の基礎学力テスト型、立正大学・帝京大学・武蔵野大学の総合型選抜、中央大学の各学部の特別入試、早稲田大学 国際教養学部のAO入試などは、他大学と併願できます（2027年度入試の要項）。一方で、国際教養大学や国際基督教大学のように、合格したら入学する約束（専願）の入試もあります。'],
    ['専願と第一志望は同じですか？', '同じではありません。専願は、合格したら必ず入学する約束です。第一志望は、その大学を第一に志望していることが条件ですが、大学によっては他大学への出願まで禁じていないことがあります。たとえば明治学院大学 国際学部の自己推薦AOは、他大学と併願はできるが、合格したら入学という決まりです。'],
    ['同じ大学の中で、複数の学部に出せますか？', '大学によって違います。立正大学は基礎学力テスト型なら学内で3つまでの学部・学科に出願でき、神奈川大学の適性検査型は複数学科に出願できます。立教大学の自由選抜入試は1学部・1学科だけです。'],
    ['併願するときに気をつけることは？', '試験日と合格発表日が重ならないか、入学手続の締切がほかの合格発表より前に来ないかを確かめます。専願の入試に合格すると、その時点でほかの入試をやめることになります。'],
  ];
  PAGE4({ url: '/heigan', mod: '2026-12-24', H: '併願できる総合型選抜｜他大学と併願OKの大学・入試の一覧と、専願との違い', card: '併願できる総合型選抜',
    desc: '他大学と併願できる総合型選抜・公募推薦を、各大学の公式の入学試験要項で確かめて一覧にしました。東洋・立正・帝京・武蔵野・中央・早稲田 国際教養・同志社 商など。専願・第一志望との違い、学内併願のルール、併願の組み方も。',
    kicker: '出願の条件', sub: '他大学と併願OKの大学・入試の一覧', theme: '#14907d', colors: ['#14907d', '#ffb38a', '#4f6bff', '#c9f7e6'],
    about: ['総合型選抜', '併願', '専願'],
    lead: '総合型選抜は「1校しか受けられない」と思われがちです。でも実際は、<b>他大学と併願できる総合型選抜</b>がたくさんあります。2027年度入試なら、東洋大学の基礎学力テスト型、立正・帝京・武蔵野の総合型選抜、早稲田大学 国際教養学部のAO入試など。各大学の公式の入学試験要項で、併願できるかを確かめて並べました。<mark>専願・第一志望・入学確約の違い</mark>も整理します。',
    sum: ['他大学と併願できる総合型選抜は、<b>私立大学を中心にたくさんある</b>。東洋・立正・帝京・武蔵野・中央・早稲田 国際教養・同志社 商など。',
      '<b>専願</b>は「合格したら必ず入学」。<b>第一志望</b>は「いちばん行きたい」で、他大学への出願まで禁じていないこともある。言葉ごとに意味が違う。',
      '同じ大学の中で何学部まで出せるかも、大学ごとに違う。<b>立正の基礎学力テスト型は3つまで、立教の自由選抜は1学部1学科</b>。',
      '公募推薦にも、<b>併願できる推薦</b>がある。京都産業大学は3日間で最大7出願、近畿大学の一般公募は公募併願制。',
      '併願するときは、<b>試験日・発表日・入学手続の締切</b>が重ならないかを並べて確かめる。'],
    toc: [['c1', '専願・第一志望・併願の違い'], ['c2', '他大学と併願できる総合型選抜'], ['c3', '併願できる公募推薦'], ['c4', '専願の入試（例）'], ['c5', '併願の組み方'], ['faq', 'よくある質問']],
    body: `<section class="ch" id="c1"><p class="no"><b>01</b></p><h2>専願と第一志望は、<br>同じじゃない。</h2>
<p class="lead">要項に出てくる言葉は似ていますが、<mark>縛りの強さがちがいます</mark>。出願前に、自分の入試がどれかを確かめます。</p>
<div class="tw"><table class="vs"><thead><tr><th>言葉</th><th>意味と例（2027年度の要項）</th></tr></thead><tbody>
<tr><td>併願できる</td><td>他大学にも出願できる。例：東洋大学 基礎学力テスト型、中央大学の特別入試（自由応募制）</td></tr>
<tr><td>第一志望</td><td>その大学をいちばんに志望していることが条件。例：青山学院大学の自己推薦（英米文学科以外）</td></tr>
<tr><td>第一志望・入学確約</td><td>他大学と併願はできるが、合格したら入学する。例：明治学院大学 国際学部・社会福祉学科の自己推薦AO</td></tr>
<tr><td>専願</td><td>合格したら必ず入学する。例：国際教養大学、国際基督教大学、東洋大学のAO型推薦・自己推薦</td></tr>
</tbody></table></div>
<p>京都橘大学のように、<b>1次の段階なら辞退でき、2次の出願から専願</b>になる入試もあります。「専願かどうか」は、どの時点から縛りが始まるかまで読むと安心です。</p>
</section>

<section class="ch" id="c2"><p class="no"><b>02</b></p><h2>他大学と併願できる、<br>総合型選抜。</h2>
<p class="lead">他大学と併願できると、大学の要項で確かめられた総合型選抜です。大学名を押すと、日程・試験の中身をまとめたページに進みます。</p>
${TBL(['大学', '入試', '学内の決まりなど', '評定の条件'], [
  ['toyo-sougou', '東洋大学', '総合型選抜 基礎学力テスト型', '', 'なし'],
  ['rissho-sougou', '立正大学', '総合型選抜（活動評価型・探究実践型・基礎学力テスト型）', '基礎学力テスト型は立正の中で3つまで。活動評価型・探究実践型は前期に両方の型へ出せる', '心理・経済学部だけあり'],
  ['teikyo-sougou', '帝京大学', '総合型選抜（Ⅰ期・Ⅱ期・Ⅲ期）', '医学部の公募制などを除く', 'なし'],
  ['musashino-sougou', '武蔵野大学', '総合型選抜（Ⅰ期・Ⅱ期・Ⅲ期）', 'どの期も他大学と併願できる', ''],
  ['asia-sougou', '亜細亜大学', '学科課題型・女性人材育成型・ホスピタリティAO', '自己推薦型は専願', ''],
  ['daito-sougou', '大東文化大学', '基礎学力テスト型（全学科）／総合型選抜 前期・中期（ほとんどの学科）', '後期は法律・経営以外は専願', 'テスト型はなし'],
  ['kanagawa-sougou', '神奈川大学', '総合型選抜 適性検査型', '神奈川大学の複数学科にも出せる', 'なし'],
  ['kokugakuin-kanko', '國學院大學 観光まちづくり学部', '公募制自己推薦（AO型）', '他大学・他制度と併願できる', 'なし'],
  ['musashi-media', '武蔵大学 メディア社会学科', 'メディア・クリエーション方式', '武蔵大学の一般選抜とも併願できる', 'なし'],
  ['chuo-sougou', '中央大学', '法・文・国際経営・理工の特別入試（自己推薦・チャレンジ・英語運用能力）', '文は1専攻、理工は1学科だけ志望できる', '入試ごとに違う'],
  ['chuo-keizai', '中央大学 経済学部', '高大接続入試・外国語能力特別入試', '高大接続の2つの型どうしは併願不可', 'なし'],
  ['chuo-shou', '中央大学 商学部', '外国語能力特別入試', '自由応募制', 'なし'],
  ['waseda-sils-ao', '早稲田大学 国際教養学部', 'AO入試（4月入学・国内選考）', '他学部にも出願できる', 'なし'],
  ['waseda-sougou', '早稲田大学', '地域探究・貢献入試', '専願ではない。住んでいる場所も問わない', ''],
  ['doshisha-sougou', '同志社大学 商学部', 'AO入試', '', 'なし'],
  ['gakushuin-sougou', '学習院大学', '総合型選抜（AO）', 'AOの中では、試験日が違えば併願できる', ''],
  ['nanzan-sougou', '南山大学', '総合型選抜', '', 'なし'],
  ['apu-sougou', '立命館アジア太平洋大学（APU）', '総合型選抜（全方式）', '出願資格を満たせば併願できる（大学の概要）', ''],
  ['rikkyo-sougou', '立教大学', '自由選抜入試', '他大学との併願は妨げない。立教の中は1学部・1学科だけ', ''],
  ['senshu-sougou', '専修大学 経営学部', '総合型選抜', '他大学と併願できる。専修の学校推薦型とは不可', ''],
  ['nihon-sougou', '日本大学 法学部', '総合型選抜 他大学併願型', '経済・商・文理の総合型は第一志望', ''],
])}
<p class="small">空欄は、このサイトの大学別ページで確かめていない項目です。評定の条件がない入試だけを知りたい人は → <a href="/hyotei-nashi">評定がなくても受けられる総合型選抜</a></p>
</section>

<section class="ch" id="c3"><p class="no"><b>03</b></p><h2>公募推薦にも、<br>併願できるものがある。</h2>
<p class="lead">学校推薦型選抜（公募推薦）は専願が多いイメージですが、<mark>併願できる推薦</mark>もあります。校長の推薦が要るかどうかも、入試ごとに違います。</p>
${TBL(['大学', '入試', '併願の決まり'], [
  ['kyosan-koubo', '京都産業大学', '公募推薦入試', '併願できる。3日間で最大7出願'],
  ['kindai-suisen', '近畿大学', '推薦入試（一般公募）', '公募併願制'],
  ['konan-koubo', '甲南大学', '公募制推薦 教科科目型', '専願制ではない。学校長の推薦書はいらない'],
  ['meijo-koubo', '名城大学', '公募制推薦', '専願か併願かを選ぶ。面接は専願だけ'],
])}
<p>国公立大学の学校推薦型選抜は、どれも<b>合格したら入学する専願</b>です。くわしくは → <a href="/shiteiko">指定校推薦と公募推薦の違い</a></p>
</section>

<section class="ch" id="c4"><p class="no"><b>04</b></p><h2>専願の入試は、<br>出す前に決める。</h2>
<p class="lead">専願の入試は、<mark>合格した時点で進学先が決まります</mark>。ほかの入試を残しておけないので、本当にそこに進むかを出願前に決めておきます。</p>
${TBL(['大学', '入試', '決まり'], [
  ['aiu-sougou', '国際教養大学（AIU）', '総合選抜型入試', '合格したら必ず入学'],
  ['icu-sougou', '国際基督教大学（ICU）', '総合型選抜', '合格したら入学を確約。一度出願すると再出願できない'],
  ['toyo-sougou', '東洋大学', 'AO型推薦入試・自己推薦入試', '合格したら必ず入学'],
  ['komazawa-jiko', '駒澤大学', '自己推薦選抜（総合評価型・特性評価型）', '合格したら入学'],
  ['aichi-shukutoku-sougou', '愛知淑徳大学', '総合型選抜（3つの入試）', '専願・第1志望'],
  ['asia-sougou', '亜細亜大学', '自己推薦型', '専願。亜細亜の公募推薦とも併願不可'],
])}
</section>

<section class="ch" id="c5"><p class="no"><b>05</b></p><h2>併願の組み方。</h2>
<p class="lead">併願できる入試を組み合わせるときは、<mark>日付を一枚に並べる</mark>のがいちばん確実です。</p>
<h3>1. 試験日と合格発表日を並べる</h3>
<p>総合型選抜の出願は9月1日から、合格発表は11月1日から。公募推薦の出願は11月1日から、発表は12月1日からです（文部科学省の実施要項）。同じ日に試験が重なっていないかを見ます。志望校をえらぶだけで、ぶつからない組み合わせを受ける順に並べる道具もあります → <a href="/heigan-plan">併願プランメーカー</a></p>
<h3>2. 入学手続の締切を確かめる</h3>
<p>先に合格した大学の入学手続の締切が、ほかの大学の合格発表より前に来ることがあります。入学金を払って押さえるかどうか、家族と先に話しておきます。</p>
<h3>3. 専願は、最後のカードにしない</h3>
<p>専願の入試に出すなら、そこが本命であるはずです。併願できる入試は「本命の前後に置く練習と保険」と考えると組みやすくなります。→ <a href="/calendar">年内入試カレンダー</a></p>
<p>地域ごとの一覧は → <a href="/joken/heigan-kanto">併願できる総合型選抜（関東）</a>・<a href="/joken/heigan-kansai">（関西）</a>。評定や英検の条件からもさがせます → <a href="/joken/">条件でさがす総合型選抜</a></p>
${SHELF('あわせて読む', ['/hyotei-nashi', '/ryoho', '/eiken', '/sogo', '/calendar'])}
</section>`,
    FAQ, gift: '東洋 経済学部 基礎学力テスト型', src: SRC4.H });
}

/* ================= /eiken 英検の基準一覧 ================= */
{
  const FAQ = [
    ['英検がなくても受けられる総合型選抜はありますか？', 'あります。2027年度入試の要項では、東洋大学の基礎学力テスト型、神奈川大学の総合型選抜、國學院大學 観光まちづくり学部のAO型、武蔵大学のメディア・クリエーション方式、慶應義塾大学 文学部の自主応募制推薦などは、英語資格が出願の条件ではありません。'],
    ['総合型選抜では、英検何級が必要ですか？', '入試によって、準2級前後から1級まで幅があります。2級（CSE1980前後）以上を条件にする入試が多く、国際系や英語を重視する入試では準1級以上を求めることがあります。級だけでなくCSEスコアの基準を出す大学もあります。'],
    ['英検はいつまでに取ればいいですか？', '出願の時点でスコアが要るので、出願期間より前に結果が出ている必要があります。スコアの有効期間を決めている大学もあり、たとえば中央大学 商学部の外国語能力特別入試は、出願期間の初日から2年以内のスコアです。'],
    ['英検以外の試験でも出願できますか？', '多くの入試で、TEAP・IELTS・GTEC・TOEFL iBT・TOEICなども使えます。どの試験の何点が英検の何級にあたるかは、大学ごとに表で示されています。'],
  ];
  PAGE4({ url: '/eiken', mod: '2026-12-24', H: '総合型選抜の英検の基準一覧｜英検なしで受けられる大学と、準2級・2級・準1級で出せる入試', card: '総合型選抜の英検の基準一覧',
    desc: '総合型選抜・推薦入試で出願に必要な英検（英語資格）の基準を、各大学の公式の入学試験要項で確かめて一覧にしました。英検なしで受けられる入試、準2級・2級・準1級以上で出せる入試、スコアを点数に換算する入試、いつまでに取るかも。',
    kicker: '出願の条件', sub: '英検なしで受けられる大学と、級ごとの入試', theme: '#e85a8c', colors: ['#e85a8c', '#ffc07a', '#8f6bff', '#5fe0c8'],
    about: ['総合型選抜', '英検', '出願資格'],
    lead: '「英検がないと総合型選抜は無理？」とよく聞かれます。答えは<b>入試による</b>です。東洋大学の基礎学力テスト型や神奈川大学の総合型選抜のように、英検がなくても出せる入試はあります（2027年度入試）。各大学の公式の入学試験要項から、<mark>英検なしで出せる入試</mark>と、<mark>準2級・2級・準1級で出せる入試</mark>を分けて並べました。',
    sum: ['英語資格の使われ方は3つ。<b>出願の条件</b>、<b>得点に換算</b>、<b>あれば望ましい</b>。条件でなければ、英検なしでも出願できる。',
      '<b>英検なしで出せる</b>入試の例：東洋 基礎学力テスト型、神奈川、國學院 観光まちづくり、武蔵 メディア・クリエーション方式、慶應 文学部の自主応募制推薦。',
      '条件にする入試は、<b>2級前後</b>がいちばん多い。国際系・英語重視では<b>準1級以上</b>（AIU、中央 商、明治 国際日本など）。',
      '級だけでなく<b>CSEスコア</b>や、<b>スコアの有効期間</b>まで決めている大学がある。',
      '出願の時点で結果が要る。<b>高3の夏までに受け終える</b>計画で動く。'],
    toc: [['c1', '英語資格の3つの使われ方'], ['c2', '英検なしで出せる入試'], ['c3', '準2級・2級前後で出せる入試'], ['c4', '準1級以上が要る入試'], ['c5', 'いつまでに、何を取るか'], ['faq', 'よくある質問']],
    body: `<section class="ch" id="c1"><p class="no"><b>01</b></p><h2>英検は、<br>条件とは限らない。</h2>
<p class="lead">要項を読むと、英語資格の扱いは大きく3つに分かれます。<mark>「条件」でなければ、英検なしでも出願できます</mark>。</p>
<div class="tw"><table class="vs"><thead><tr><th>使われ方</th><th>例（2027年度の要項）</th></tr></thead><tbody>
<tr><td>出願の条件</td><td>基準のスコアがないと出願できない。例：中央大学 商学部の外国語能力特別入試（英検準1級以上など）</td></tr>
<tr><td>得点に換算</td><td>出願には要らないが、持っていれば英語の点になる。例：東洋大学の基礎学力テスト型、神奈川大学の適性検査型（英検CSE2304で外国語100点）</td></tr>
<tr><td>あれば望ましい</td><td>条件ではない。例：國學院大學 観光まちづくり学部（英検準2級以上などが「望まれる」）</td></tr>
</tbody></table></div>
<p>早稲田大学 国際教養学部やICUのように、<b>スコアの提出は必要だが基準点はない</b>入試もあります。持っていないと出願できない点では「条件」ですが、点数の高さで切られるわけではありません。</p>
</section>

<section class="ch" id="c2"><p class="no"><b>02</b></p><h2>英検なしで、<br>出せる入試。</h2>
<p class="lead">英語資格が出願の条件ではないと、大学の要項で確かめられた入試です。</p>
${TBL(['大学', '入試', '英語資格の扱い'], [
  ['toyo-sougou', '東洋大学', '総合型選抜 基礎学力テスト型', '条件ではない。英検・GTEC・TEAP・IELTSのスコアを英語の得点に使える'],
  ['kanagawa-sougou', '神奈川大学', '総合型選抜 総合評価型・適性検査型', '条件ではない。適性検査型はスコアを外国語の点に換算できる'],
  ['kokugakuin-kanko', '國學院大學 観光まちづくり学部', '公募制自己推薦（AO型）', '条件ではない（英検準2級以上などが望まれる）'],
  ['musashi-media', '武蔵大学 メディア社会学科', 'メディア・クリエーション方式', '出願資格ではない'],
  ['keio-sougou', '慶應義塾大学 文学部', '自主応募制による推薦入学者選考', '外国語の資格は出願条件ではない（評定4.1以上が必要）'],
  ['chuo-sougou', '中央大学 法学部', 'チャレンジ入試', '要項に英語資格の条件の記載なし'],
  ['meigaku-kokusai', '明治学院大学 国際学部 国際学科', '自己推薦AO', '英検2級以上などが要るのはB方式'],
  ['ochanomizu-sougou', 'お茶の水女子大学', '新フンボルト入試', '理系は不要。文系は検定のスコアを提出（スコア・級・合否は問わない）'],
])}
<p class="small">ここに載せたのは、英語資格が条件ではないと要項で確かめられた入試だけです。大学別ページで英語の項目を確かめていない入試は載せていません。</p>
</section>

<section class="ch" id="c3"><p class="no"><b>03</b></p><h2>準2級・2級前後で、<br>出せる入試。</h2>
<p class="lead">英検2級前後（CEFR B1）を条件にする入試がいちばん多い層です。<mark>級と一緒にCSEスコアを指定する</mark>大学もあるので、数字まで確かめます。</p>
${TBL(['大学', '入試', '英語の基準'], [
  ['musashi-media', '武蔵大学 メディア社会学科', 'ゼミ力重視方式', '英検CSE1950以上（準2級以上）、GTEC 930、IELTS 4.0など'],
  ['waseda-sougou', '早稲田大学 社会科学部', '全国自己推薦入試', '英検CSE1,950以上、GTEC CBT 930、IELTS 4.0、TEAP 225など'],
  ['rikkyo-sougou', '立教大学', 'アスリート選抜入試', '英検1,950以上、IELTS 4.0、TOEFL iBT 42など'],
  ['senshu-sougou', '専修大学 商学部', '公募制推薦', '英検準2級以上など、14種類の資格のいずれか'],
  ['kansai-ao', '関西大学 法学部', 'AO入試 Ⅰ型', 'CEFR B1（英検2級 CSE1,950）'],
  ['kwansei-tankyu', '関西学院大学', '探究評価型入学試験', 'CEFR B1以上（理系A2）か、評定3.5以上のどちらか'],
  ['meigaku-kokusai', '明治学院大学 国際学部 国際学科', '自己推薦AO B方式', '英検2級以上など（CSE1980・TEAP 225・IELTS 4.0など）'],
  ['konan-koubo', '甲南大学 グローバル教養学環', '公募制推薦 AO型', '英検CSE1980など'],
  ['eikei-sougou', '叡啓大学', '総合型選抜（専願枠）', '英検2級以上など（CEFR B1）、GTEC 930、IELTS 4.0、TEAP 225など'],
  ['tsuru-suisen', '都留文科大学 英文学科', '総合型選抜', '英検2級以上など。TOEIC L&R 520、IELTS 4.0。活動実績でも可'],
  ['nihon-sougou', '日本大学 経済学部', '総合型選抜 資格取得型', '英検2級・TOEIC 470など'],
  ['kindai-suisen', '近畿大学 経済学部', '総合型選抜 A', '英検2級以上など'],
  ['chuo-keizai', '中央大学 経済学部', '外国語能力特別入試', '英検CSE2200以上（2級以上）、IELTS 5.0、TEAP 280、GTEC 1050など'],
  ['ycu-sougou', '横浜市立大学', '総合型選抜（区分B）', '評定で区分が変わる。区分Bは英検2級以上など'],
])}
</section>

<section class="ch" id="c4"><p class="no"><b>04</b></p><h2>準1級以上が、<br>要る入試。</h2>
<p class="lead">国際系の学部や、英語の力そのものを見る入試では<mark>準1級以上</mark>が条件になります。評定の条件がない入試も多く、英語に強い人には狙い目です。</p>
${TBL(['大学', '入試', '英語の基準'], [
  ['aiu-sougou', '国際教養大学（AIU）', '総合選抜型入試', '英検準1級以上、TOEFL iBT 61（1〜6のスコアは3.5）、IELTS 6.0、TEAP 300、GTEC 1000など（2027年度要項）'],
  ['chuo-shou', '中央大学 商学部', '外国語能力特別入試', '英検準1級以上、IELTS 6.0、TEAP 280、GTEC 1180など'],
  ['chuo-sougou', '中央大学', '国際経営学部 自己推薦／法学部 英語運用能力特別入試', '国際経営は英検CSE2304以上（準1級以上）、法は英検1級・IELTS 6.0など'],
  ['meiji-sougou', '明治大学 国際日本学部', '特別入試', '英検準1級・TEAP 309・IELTS 5.5など'],
  ['aoyama-jiko', '青山学院大学', '自己推薦（英米文・地球社会共生）', '英検準1級以上・TEAP 300・IELTS 5.5など'],
  ['doshisha-sougou', '同志社大学', '商学部 AO／法学部 自己推薦', '商はTEAP 280・TOEIC L&R 650・IELTS 5.5など（英検は使えない）、法は英検準1級・TOEIC 700・IELTS 6.0などのいずれか'],
  ['gakushuin-sougou', '学習院大学', '公募推薦（政治）・AO（国際社会科学）', '英検準1級かつCSE2304など'],
  ['kitakyu-suisen', '北九州市立大学 英米学科', '全国推薦', '英検準1級・TOEIC L&R 640・GTEC 1230などのどれか'],
  ['ycu-sougou', '横浜市立大学', '総合型選抜（区分A）・医学部医学科', '区分Aは準1級相当以上。データサイエンスも準1級相当以上'],
])}
<p>このほか、<b>早稲田大学 国際教養学部</b>と<b>国際基督教大学</b>は、スコアの提出が必要ですが基準点は示されていません。上智大学の公募推薦は、学科ごとに「英検2級かつCSE2150以上、または準1級以上」のような基準があります。</p>
</section>

<section class="ch" id="c5"><p class="no"><b>05</b></p><h2>いつまでに、<br>何を取るか。</h2>
<p class="lead">英語資格が条件の入試は、<mark>出願の時点で結果が出ている</mark>必要があります。逆算して動きます。</p>
<h3>1. スコアの「期限」も読む</h3>
<p>中央大学 商学部は出願期間の初日から2年以内、武蔵大学のゼミ力重視方式は2024年10月以降の4技能の試験、ICUは2年以内の公式スコアなど、<b>いつ受けた試験まで使えるか</b>が決まっていることがあります。</p>
<h3>2. 英検以外の試験も選べる</h3>
<p>多くの入試で、TEAP・IELTS・GTEC・TOEFL iBTなども使えます。自宅受験型は不可（立教 現代文化学科）など、<b>使えない形式</b>が書かれていることもあります。点数や級を入れて調べるなら → <a href="/eigo-shikaku">英語資格の換算と出願チェック</a></p>
<h3>3. 高3の夏までに受け終える</h3>
<p>総合型選抜の出願は9月1日から始まります。結果が出るまでの日数を考えると、<b>高3の夏までに受け終える</b>のが安全です。→ <a href="/calendar">年内入試カレンダー</a></p>
<p>英検2級（CEFR B1）以下で基準を満たせる入試の一覧は → <a href="/joken/eiken-2kyu">英検2級で出せる総合型選抜</a>。評定や併願の条件からもさがせます → <a href="/joken/">条件でさがす総合型選抜</a></p>
${SHELF('あわせて読む', ['/hyotei-nashi', '/heigan', '/jisseki-nashi', '/sogo', '/calendar'])}
</section>`,
    FAQ, gift: '中央 商学部 外国語能力特別入試', src: SRC4.E });
}

/* ================= /ryoho 総合型と推薦は両方受けられる？ ================= */
{
  const FAQ = [
    ['総合型選抜と学校推薦型選抜は、両方受けられますか？', '受けられます。ただし、先に受ける入試が専願（合格したら必ず入学）なら、合格した時点で進学先が決まります。両方を受けるには、併願できる入試を選ぶか、専願の入試を一つだけにして日程を組む必要があります。'],
    ['総合型選抜に落ちたあと、推薦入試に出せますか？', '出せます。総合型選抜の合格発表は11月1日から、学校推薦型選抜の出願は11月1日からです。総合型の結果を見てから、推薦に出願する流れが組めます。ただし学校推薦型は校長の推薦が必要なので、高校の校内の手続きや締切を先に確かめてください。'],
    ['同じ大学の総合型選抜と公募推薦を、両方受けられますか？', '大学によって違います。亜細亜大学の自己推薦型は公募推薦と併願できず、専修大学 経営学部の総合型選抜は専修の学校推薦型と併願できません（2027年度の要項）。'],
    ['指定校推薦と総合型選抜は、両方受けられますか？', '指定校推薦は、合格したら入学する前提で高校が推薦する入試です。高校によっては、指定校の校内選考に出たらほかの入試を受けられない決まりがあるので、必ず進路の先生に確かめてください。上智大学の公募推薦のように、指定校制との併願を認めない大学もあります。'],
    ['総合型選抜に落ちたら、同じ大学にもう一度出せますか？', '出願の機会が何回かある大学なら出せます。たとえば帝京大学の総合型選抜は、医学部以外ならⅠ期で不合格でもⅡ期・Ⅲ期に出願できます（2027年度）。2回目以降を認めない入試もあるので、要項の出願資格で確かめてください。'],
    ['公募推薦に落ちたら、次に何が受けられますか？', '一般選抜と、冬から春に出願できる総合型選抜があります。公募推薦の発表は12月1日以降なので、一般選抜の準備は発表の前から続けておきます。'],
    ['総合型選抜と公募推薦を、両方受けやすい大学はどこですか？', '他大学と併願できる入試を持つ大学なら組みやすくなります。たとえば東洋大学の基礎学力テスト型、近畿大学の推薦入試（一般公募）、中央大学の自由応募制の総合型は併願できます（2027年度）。一方、上智大学の公募制推薦や福岡大学の総合型選抜のように専願の入試もあるので、入試ごとに要項で確かめてください。'],
  ];
  PAGE4({ url: '/ryoho', H: '総合型選抜と学校推薦型選抜は両方受けられる？落ちたあとに出せる？｜指定校・公募との併願ルールと日程', card: '総合型と推薦は、両方受けられる？', crumb: '総合型と推薦は両方受けられる？',
    desc: '総合型選抜と学校推薦型選抜（公募推薦・指定校推薦）は両方受けられるのか。文部科学省の実施要項の日程と、各大学の入学試験要項の併願ルールから、受けられる組み合わせ、受けられない組み合わせ、日程の組み方をまとめました。',
    kicker: '出願の条件', sub: '併願のルールと、日程の組み方', theme: '#3d2fd8', colors: ['#3d2fd8', '#ff74b2', '#4fc3ff', '#b9f3e1'],
    about: ['総合型選抜', '学校推薦型選抜', '併願'],
    lead: '総合型選抜と推薦入試、<b>両方受けられるのか</b>。答えは「受けられる。ただし<mark>専願の入試に受かったら、そこで終わり</mark>」です。日程の決まりと、大学ごとの併願ルールから整理しました。仕組みそのものの違いは、<a href="/suisen">学校推薦型選抜とは</a>で比べています。',
    sum: ['総合型選抜と学校推薦型選抜は、<b>両方受けられる</b>。禁止する国の決まりはない。',
      '日程は<b>総合型が先</b>。総合型は出願9月1日〜・発表11月1日〜、推薦は出願11月1日〜・発表12月1日〜。<b>総合型の結果を見てから推薦に出せる</b>。',
      'ただし<b>専願の入試に合格したら、ほかは受けられない</b>。両方受けるなら、どれを専願にするかを先に決める。',
      '同じ大学の中で<b>総合型と推薦の併願を禁じる</b>例がある（亜細亜 自己推薦型、専修 経営、上智の公募と指定校）。',
      '推薦は<b>校長の推薦</b>が要る。高校の校内の締切と決まりも確かめる。'],
    toc: [['c1', '日程は、総合型が先'], ['c2', '両方受けられる組み合わせ'], ['c3', '受けられない組み合わせ'], ['c4', '実際の日程で組んでみる'], ['c5', '決める順番'], ['c6', '大学ごとの専願と併願'], ['c7', '落ちたあとに出せる入試'], ['faq', 'よくある質問']],
    body: `<section class="ch" id="c1"><p class="no"><b>01</b></p><h2>日程は、<br>総合型が先。</h2>
<p class="lead">文部科学省の実施要項で、出願と合格発表の始まりが決まっています。<mark>総合型の結果が出てから、推薦の出願が始まる</mark>並びです。</p>
<div class="tw"><table class="vs"><thead><tr><th>入試</th><th>出願の始まり／合格発表の始まり</th></tr></thead><tbody>
<tr><td>総合型選抜</td><td>9月1日から／11月1日から</td></tr>
<tr><td>学校推薦型選抜</td><td>11月1日から／12月1日から</td></tr>
</tbody></table></div>
<p>つまり、9〜10月に総合型を受け、11月に結果を見てから公募推薦に出す、という順番が組めます。ただし大学ごとの日程はこの範囲の中でばらばらなので、<b>志望校の日付を一枚に並べる</b>ことが前提です。</p>
</section>

<section class="ch" id="c2"><p class="no"><b>02</b></p><h2>両方受けられる、<br>組み合わせ。</h2>
<p class="lead">両方受けられるかは、<mark>それぞれの入試が専願か併願か</mark>で決まります。</p>
${TBL(['組み合わせ', '受けられるか', 'ポイント'], [
  ['', '併願できる総合型 ＋ 公募推薦', '受けられる', '総合型に受かっても入学の義務はない。例：東洋大学 基礎学力テスト型（併願可）'],
  ['', '総合型（不合格） → 公募推薦', '受けられる', '総合型の発表（11月〜）を見てから推薦に出す'],
  ['', '総合型 ＋ 併願できる公募推薦', '受けられる', '例：京都産業大学の公募推薦（3日間で最大7出願）、近畿大学の一般公募'],
  ['', '私立の総合型 ＋ 国公立の推薦', '受けられる（日程と専願しだい）', '国公立の推薦は専願で1大学1学部。京都工芸繊維大学のように、出願が共通テストのあと（1月）の推薦もある'],
])}
<p>併願できる入試の一覧は → <a href="/heigan">併願できる総合型選抜</a></p>
</section>

<section class="ch" id="c3"><p class="no"><b>03</b></p><h2>受けられない、<br>組み合わせ。</h2>
<p class="lead">要項で<mark>はっきり併願を禁じている</mark>例です。出願してからでは取り返せないので、先に読みます。</p>
${TBL(['大学', '入試', '決まり'], [
  ['asia-sougou', '亜細亜大学', '総合型選抜 自己推薦型', '専願。亜細亜の公募推薦とも併願不可'],
  ['senshu-sougou', '専修大学 経営学部', '総合型選抜', '他大学とは併願できるが、専修の学校推薦型とは不可'],
  ['sophia-koubo', '上智大学', '推薦入学試験（公募制）', '第一志望。指定校制との併願不可、1学科のみ'],
  ['toyo-sougou', '東洋大学', 'AO型推薦入試・自己推薦入試', '専願。合格したら必ず入学'],
])}
<p>このほか、専願の総合型（国際教養大学、愛知淑徳大学など）に合格すると、その後の推薦入試には進めません。<b>指定校推薦</b>は、高校が責任をもって送り出す入試です。校内選考に出たらほかの入試を受けない決まりの高校もあるので、進路の先生に確かめます。→ <a href="/shiteiko">指定校推薦と公募推薦の違い</a></p>
</section>

<section class="ch" id="c4"><p class="no"><b>04</b></p><h2>実際の日程で、<br>組んでみる。</h2>
<p class="lead">2027年度入試の要項の日付で、<mark>総合型 → 公募推薦</mark>の流れを並べた例です。</p>
${TBL(['時期', '入試', '日付（2027年度）'], [
  ['', '10月', '帝京大学 総合型選抜 Ⅰ期', '試験10月3日・4日（Ⅱ期11月14日・15日、Ⅲ期12月13日）'],
  ['', '11月はじめ', '京都橘大学・愛知淑徳大学 総合型選抜', '合格発表11月2日'],
  ['', '11月', '京都産業大学 公募推薦', '出願11月1日〜10日、試験11月21日〜23日、発表12月4日'],
  ['', '11月末', '東洋大学 基礎学力テスト型（総合型・併願可）', '試験11月29日、発表12月14日'],
  ['', '1月〜2月', '京都工芸繊維大学 学校推薦型（国立）', '出願1月20日〜27日（共通テストのあと）、発表2月10日'],
])}
<p class="small">組み合わせの例で、すすめる順番ではありません。日付は年度で変わるので、出願する年度の要項で確かめてください。</p>
</section>

<section class="ch" id="c5"><p class="no"><b>05</b></p><h2>決める順番。</h2>
<p class="lead">両方受けるかどうかは、この順で決めると迷いません。</p>
<h3>1. 本命を一つ決める</h3>
<p>専願の入試に出すなら、そこが本命です。本命が専願の総合型なら、推薦はその結果のあとに考えます。</p>
<h3>2. 本命の前後に、併願できる入試を置く</h3>
<p>併願できる総合型や公募推薦を、本命の試験日と重ならないように置きます。志望校をえらんで組むなら → <a href="/heigan-plan">併願プランメーカー</a></p>
<h3>3. 高校の手続きを確かめる</h3>
<p>推薦は校長の推薦が要ります。推薦書を頼む締切、校内で推薦できる人数、指定校との関係を、進路の先生に先に聞いておきます。→ <a href="/calendar">年内入試カレンダー</a></p>
</section>

<section class="ch" id="c6"><p class="no"><b>06</b></p><h2>大学ごとの、<br>専願と併願。</h2>
<p class="lead">同じ大学でも、<mark>入試ごとに専願か併願かが違います</mark>。このサイトの大学別ページで確かめた例です（2027年度の要項）。</p>
${TBL(['大学', '併願できる入試', '専願の入試・注意'], [
  ['toyo-sougou', '東洋大学', '基礎学力テスト型', 'AO型推薦入試と自己推薦入試は専願'],
  ['kindai-suisen', '近畿大学', '推薦入試（一般公募）。試験日がちがえば近畿大学のほかの学部も受けられる', '―'],
  ['chuo-sougou', '中央大学', '法学部チャレンジ入試、自己推薦入試など（自由応募制）', '志望できる部門・専攻・学科は1つ'],
  ['asia-sougou', '亜細亜大学', '学科課題型、女性人材育成型、ホスピタリティAO入試', '自己推薦型は専願で、公募推薦とも併願できない'],
  ['senshu-sougou', '専修大学', '経営学部の総合型、商学部の公募制推薦（どちらも他大学と併願できる）', '経営学部の総合型は、専修の学校推薦型とは併願できない'],
  ['sophia-koubo', '上智大学', '―', '公募制推薦は第一志望が条件。指定校制推薦との併願はできず、出願は1学科だけ'],
  ['fukuoka-suisen', '福岡大学', '―', '総合型選抜は自己推薦の専願制'],
  ['tohoku-gakuin-sougou', '東北学院大学', '―', '公募推薦も専願'],
])}
</section>

<section class="ch" id="c7"><p class="no"><b>07</b></p><h2>落ちたあとに、<br>出せる入試。</h2>
<p class="lead">総合型選抜に落ちても、<mark>年内にも年明けにも、出せる入試は残っています</mark>。</p>
<ul class="pts">
<li><b>同じ大学の次の日程</b>：出願の機会が何回かある大学があります。帝京大学は医学部以外、Ⅰ期で不合格でもⅡ期・Ⅲ期に出せます。</li>
<li><b>公募推薦</b>：出願は11月1日から。総合型の発表のあとでも間に合う大学があります。校長の推薦が必要です。</li>
<li><b>冬から春の総合型選抜</b>：1月〜3月に出願できる入試です。→ <a href="/madamaniau">総合型選抜・推薦は、まだ間に合う？</a></li>
<li><b>一般選抜</b>：推薦の結果を待つ間も、教科の勉強は続けます。→ <a href="/ochitara">総合型選抜に落ちたら、次にやること</a></li>
</ul>
${SHELF('あわせて読む', ['/heigan', '/suisen', '/shiteiko', '/sogo', '/calendar'])}
</section>`,
    FAQ, gift: '京都産業 経済学部 公募推薦', src: SRC4.R });
}

/* ================= /jisseki-nashi 活動実績がない人の総合型選抜 ================= */
{
  const FAQ = [
    ['活動実績がなくても総合型選抜に受かりますか？', '受かる入試はあります。活動実績を出願の条件にしていない総合型選抜は多く、テストで選ぶ型（東洋大学・大東文化大学の基礎学力テスト型など）や、課題や探究で選ぶ型（立正大学の探究実践型など）もあります。大事なのは、賞の有無より、何に疑問を持ち、どう動き、どう考えたかを話せることです。'],
    ['活動実績が出願の条件になる入試はありますか？', 'あります。明治学院大学 社会福祉学科の自己推薦AOは概ね1年以上の活動、愛知淑徳大学の活動実績入試は4部門のいずれかの実績が出願の条件です（2027年度の要項）。'],
    ['今から実績を作るには、何をすればいいですか？', '大きな成果から始めなくて大丈夫です。興味のある大学の模擬講義を受ける、研究者に質問する、地域の人に取材する、自分の企画を発表するなど、小さな行動から始めます。大学が主催するコンテストやイベントも、学びたいことを具体的にする機会になります。'],
    ['コンテストに参加すれば、入試で加点されますか？', '加点に直結するとは限りません。評価は大学・学部・入試方式によって違います。参加したこと自体より、そこで何に気づき、大学で何を学びたくなったかを語れるかが大事です。'],
  ];
  PAGE4({ url: '/jisseki-nashi', H: '活動実績がない人の総合型選抜｜実績なしで受けられる入試と、今から作れる「小さな実績」', card: '活動実績がない人の総合型選抜',
    desc: '部活の全国大会もボランティアの表彰もない。そんな人の総合型選抜を、総合型選抜9年選手が解説。実績が条件にならない入試の型、実績が条件になる入試、今から作れる小さな実績、記録の残し方、志望理由書と面接での語り方まで。',
    kicker: '出願の条件', sub: '実績なしで受けられる入試と、今から作れる「小さな実績」', theme: '#ff8f73', colors: ['#ff8f73', '#ffd36b', '#ff3d8b', '#6a4dff'],
    about: ['総合型選抜', '活動実績', '志望理由書'],
    lead: '部活で全国大会に出たわけでもない。ボランティアで表彰されたこともない。「自分には書くことがない」と総合型選抜をあきらめかける人は多いです。でも、<mark>総合型選抜で見られるのは、賞の数ではありません</mark>。実績がなくても受けられる入試と、今からでも作れる「小さな実績」をまとめました。',
    sum: ['活動実績を<b>出願の条件にしていない</b>総合型選抜は多い。条件になるのは一部の入試だけ。',
      '実績の代わりに<b>テスト</b>や<b>課題・探究</b>で選ぶ型もある。東洋・大東文化の基礎学力テスト型、立正の探究実践型など。',
      '総合型選抜9年選手の考え：大事なのは賞より、<b>「何に疑問を持ち、どう動き、その結果どう考えたのか」</b>を話せること。',
      '今からでも<b>小さな行動</b>から始められる。模擬講義、研究者への質問、地域の人への取材、自分の企画の発表。',
      'やったことは<b>その場で記録</b>する。疑問・仮説・自分の役割・わかったこと・失敗と改善。'],
    toc: [['c1', '「実績」は、賞のことじゃない'], ['c2', '実績がなくても出せる入試'], ['c3', '実績が条件になる入試'], ['c4', '今から作れる、小さな実績'], ['c5', '記録の残し方と、語り方'], ['faq', 'よくある質問']],
    body: `<section class="ch" id="c1"><p class="no"><b>01</b></p><h2>「実績」は、<br>賞のことじゃない。</h2>
<p class="lead">総合型選抜は、書類と面接に時間をかけて、受験生ひとりひとりを見る入試です。見られているのは、<mark>あなたが大学で何を学びたいか、それが本物か</mark>です。</p>
<p>全国大会の出場や表彰状は、たしかに目を引きます。でも、それだけで合格が決まるわけではありません。大学主催のコンテストやイベントに参加しても、<b>それがそのまま入試の加点になるとは限りません</b>。評価のしかたは、大学・学部・入試方式によって違います。</p>
<p>総合型選抜9年選手が生徒に聞くのは、いつも同じことです。<mark>何に疑問を持ち、どう動き、その結果どう考えたのか。</mark>この3つが話せれば、小さな活動でも立派な材料になります。逆に、賞をたくさん持っていても、ここが話せなければ面接で詰まります。</p>
<p>たとえば観光に興味がある人が、地元の観光客数を調べ、商店街の人に話を聞き、交通の不便さという課題に気づいた。これだけで「観光を学びたい」が、ぐっと具体的になります。</p>
</section>

<section class="ch" id="c2"><p class="no"><b>02</b></p><h2>実績がなくても、<br>出せる入試。</h2>
<p class="lead">活動実績の代わりに、<mark>テストの点</mark>や<mark>その場の課題・探究</mark>で選ぶ入試があります。実績に自信がない人は、まずここから探します。</p>
${TBL(['大学', '入試', '何で選ぶか'], [
  ['toyo-sougou', '東洋大学', '総合型選抜 基礎学力テスト型', '国語・数学・英語のテスト＋調査書等＋事前課題小論文。評定の条件なし、併願可'],
  ['daito-sougou', '大東文化大学', '総合型選抜 基礎学力テスト型', 'テストで選ぶ。全学科で評定の数字の基準なし、併願可'],
  ['kanagawa-sougou', '神奈川大学', '総合型選抜 適性検査型', '国語か数学＋外国語。評定×10を加点、併願可'],
  ['rissho-sougou', '立正大学', '総合型選抜 探究実践型・基礎学力テスト型', '学部の課題に取り組む型と、テストと面接の型。評定の条件は心理・経済学部だけ、併願可'],
  ['kwansei-tankyu', '関西学院大学', '探究評価型入学試験', '探究と発表の実績で出す。英語資格（CEFR B1以上など）か評定3.5以上のどちらかが必要'],
])}
<p class="small">「実績が要らない」のではなく、「実績が出願の条件ではない」入試です。書類や面接で、やってきたことを聞かれることはあります。評定の条件がない入試は → <a href="/hyotei-nashi">評定がなくても受けられる総合型選抜</a></p>
</section>

<section class="ch" id="c3"><p class="no"><b>03</b></p><h2>実績が、<br>条件になる入試。</h2>
<p class="lead">一部の入試は、<mark>活動の実績そのものが出願の条件</mark>です。志望校がこの型なら、早めに準備します。</p>
${TBL(['大学', '入試', '求められる活動'], [
  ['meigaku-sougou', '明治学院大学', '自己推薦AO（全体）', '2026', '志願1,026→391人', '2.6倍'],
  ['meigaku-fukushi', '明治学院大学 社会福祉学科', '自己推薦AO', '概ね1年以上の活動（ボランティア・社会貢献活動、または生徒会・部活動など）。評定3.5以上も'],
  ['aichi-shukutoku-sougou', '愛知淑徳大学', '活動実績入試', '4部門のいずれかの実績（資格になる実績は要項の表で確認）。現役のみ、評定3.0以上'],
  ['rissho-sougou', '立正大学', '総合型選抜 活動評価型', '活動の成果で見せる型。学部ごとにレポート・プレゼンなど'],
  ['chuo-sougou', '中央大学 国際経営学部', '自己推薦', '評定3.8以上か、活動実績のどちらか'],
])}
<p>明治学院大学 社会福祉学科の例のように、求められるのは<b>「続けてきたこと」</b>であることが多いです。大会の結果ではなく、続けた中で何を考えたかを書きます。</p>
</section>

<section class="ch" id="c4"><p class="no"><b>04</b></p><h2>今から作れる、<br>小さな実績。</h2>
<p class="lead">大きな成果を前提にする必要はありません。<mark>興味を、小さな行動に移す</mark>ところから始めます。</p>
<ul class="pts">
<li><b>興味のある大学の模擬講義や授業を受ける。</b>オープンキャンパスの模擬講義は、志望分野を見極める材料にもなります。</li>
<li><b>研究者に質問する。</b>講義のあとに一つ質問するだけでも、自分の疑問がはっきりします。</li>
<li><b>地域の人に取材する。</b>商店街、役所、NPO。教科書にない「現場の課題」が見つかります。→ <a href="/giho/interview">インタビューの技法</a></li>
<li><b>自分の企画を発表する。</b>探究の授業、学校の発表会、大学主催のコンテスト。人前に出すと、考えが深まります。→ <a href="/giho/presentation">プレゼンの技法</a></li>
</ul>
<p>大学が主催するコンテストやイベントは、国際交流、ビジネス・起業、論文・エッセイ、科学研究、地域活動、IT・ロボットなど、分野がたくさんあります。総合型選抜9年選手がnoteで101件にまとめています。→ <a href="https://note.com/sougougataao/n/naf1be10cf9a9" target="_blank" rel="noopener">実績になる大学主催のコンテスト・イベント101選（note）</a></p>
<p>時間があるのは高1・高2のうちです。<b>試して、迷って、やり直す時間</b>をとれるように、早めに一歩目を踏み出します。高3からでも、模擬講義や取材は1か月あればできます。</p>
</section>

<section class="ch" id="c5"><p class="no"><b>05</b></p><h2>記録して、<br>語れるようにする。</h2>
<p class="lead">小さな活動を「材料」に変えるのは、<mark>その場の記録</mark>です。あとから思い出して書くと、きれいな作り話になります。</p>
<h3>記録しておくこと</h3>
<ul class="pts">
<li>参加する前の疑問と仮説</li>
<li>自分の役割（チームの成果と、自分がやったことを分ける）</li>
<li>わかったこと、うまくいかなかったことと、どう直したか</li>
<li>さらに調べたくなったこと</li>
<li>応募原稿、集めたデータ、写真などの資料</li>
</ul>
<p>この項目に沿って質問に答えると、材料が一覧になります。→ <a href="/jisseki-sheet">活動実績の棚卸しシート</a></p>
<h3>志望理由書と面接での語り方</h3>
<p>記録がそろったら、「疑問 → 行動 → 考えたこと → 大学で学びたいこと」の順につなぎます。活動の大きさではなく、<b>つながりの太さ</b>で勝負します。→ <a href="/gokui/shibou">志望理由書の極意</a></p>
${SHELF('あわせて読む', ['/gokui/shibou', '/giho/interview', '/hyotei-nashi', '/eiken', '/calendar'])}
</section>`,
    FAQ, gift: '立正 経済学部 総合型', src: SRC4.J });
}

/* ================= 倍率と不合格の記事（出典） ================= */
const SRC_B = [
  ['入学試験の実施結果（札幌医科大学）', 'https://web.sapmed.ac.jp/jp/public/exam/cbv73600000000wj.html'],
  ['入学試験結果（山形県立保健医療大学）', 'https://www.yachts.ac.jp/admission/faculty/result/nyushigakubu.html'],
  ['令和9年度 学校推薦型選抜の結果（茨城県立医療大学）', 'https://www.ipu.ac.jp/entrance-exam-admission/faculty/gakko/page001852.html'],
  ['入学者選抜試験結果（群馬県立県民健康科学大学）', 'https://www.gchs.ac.jp/admissionsinfo/facadinfo/facresult'],
  ['令和9年度 学校推薦型選抜の結果（石川県立看護大学）', 'https://www.ishikawa-nu.ac.jp/admission/faculties'],
  ['入試結果（旭川市立大学）', 'https://www.asahikawa-u.ac.jp/admission-information/results/'],
  ['令和8年度 入学者選抜試験結果（秋田公立美術大学）', 'https://www.akibi.ac.jp/akibi_cms/assets/uploads/2026/04/R8nyusikekka.pdf'],
  ['令和8年度 入学試験実施状況（山梨県立大学）', 'https://www.yamanashi-ken.ac.jp/media/R8nyushikekka.pdf'],
  ['入試結果（愛知県立芸術大学）', 'https://www.aichi-fam-u.ac.jp/admission/information/08.html'],
  ['医学部 出願状況・選抜状況（福島県立医科大学）', 'https://www.fmu.ac.jp/admission/medicine/status.html'],
  ['過去の入試データ（奈良県立大学）', 'https://www.narapu.ac.jp/admission/data/'],
  ['2027年度 総合型選抜 合格者（芸術文化観光専門職大学）', 'https://www.at-hyogo.jp/wp/wp-content/uploads/2026/12/fcc6b48838a7078ff7464f7e8d1b1262.pdf'],
  ['2026年度 入学者選抜 実施結果（芸術文化観光専門職大学）', 'https://www.at-hyogo.jp/wp/wp-content/uploads/2026/04/f7026f4126479de84a84d7e6efcc506b.pdf'],
  ['出願状況・過去の入試結果（敦賀市立看護大学）', 'https://tsuruga-nu.ac.jp/pages/64/'],
  ['令和9年度 学校推薦型選抜の結果（千葉県立保健医療大学）', 'https://www.pref.chiba.lg.jp/hoidai/nyushijoho/documents/r9tokubetugoukaku.pdf'],
  ['令和9年度 学校推薦型選抜の合格者（青森県立保健大学）', 'https://www.auhw.ac.jp/boshu/exam/files/R9_jukenbangou_suisen.pdf'],
  ['令和9年度 学部入試情報（石川県立大学）', 'https://www.ishikawa-pu.ac.jp/admission/faculty_admission/faculty_2027-2/'],
  ['令和9年度 地域推薦の実施結果（公立小松大学）', 'https://www.komatsu-u.ac.jp/common/images/2027_admission_results_special.pdf'],
  ['令和8年度 入試結果総括表（釧路公立大学）', 'https://www.kushiro-pu.ac.jp/examinfo/c4490h0000000arx-att/vfn51500000009ha.pdf'],
  ['令和8年度 入試データ（名寄市立大学）', 'https://www.nayoro.ac.jp/exam/data/files/R08nyushichosyo.pdf'],
  ['令和8年度 入学者選抜試験 実施結果（札幌市立大学）', 'https://www2.scu.ac.jp/special-admission/past_results/'],
  ['令和9年度 出願者数と合格者受験番号（三条市立大学）', 'https://www.sanjo-u.ac.jp/exam/9616/'],
  ['令和9年度 総合型選抜の出願状況（公立鳥取環境大学）', 'https://www.kankyo-u.ac.jp/exam/r9/sougou/'],
  ['2027年度 入試データ（山陽小野田市立山口東京理科大学）', 'https://www.socu.ac.jp/examinee/exam-data/2027.html'],
  ['入試状況（周南公立大学）', 'https://www.shunan-u.ac.jp/admission/info/situation/'],
  ['2027年度 学校推薦型選抜の結果（公立諏訪東京理科大学）', 'https://www.sus.ac.jp/wp-content/uploads/2026/12/2027_suisen_kekka1202.pdf'],
  ['2026年度 入試結果（公立千歳科学技術大学）', 'https://www.chitose.ac.jp/uploads/files/exam/%E4%B8%80%E8%88%AC%E9%81%B8%E6%8A%9C/2026data.pdf'],
  ['入試結果（長岡造形大学）', 'https://www.nagaoka-id.ac.jp/examination/result/'],
  ['令和8年度 入学者選抜状況（秋田県立大学）', 'https://www.akita-pu.ac.jp/up/files/www/event2/e-gakubu2026/R8_nyugakushasenbatsujokyo.pdf'],
  ['令和9年度 学校推薦型選抜の合格発表（富山県立大学）', 'https://www.pu-toyama.ac.jp/tpu/wp-content/uploads/2026/12/R9hodo.pdf'],
  ['2026年度 入学者選抜の結果（尾道市立大学）', 'https://www.onomichi-u.ac.jp/guidance/result_gakubu_nyushi_2026.html'],
  ['2026年度 入学者選抜の実施状況（福山市立大学）', 'https://www.fcu.ac.jp/guide/2026/04/img/81e94b65e09dc5458127a36cf18390f2.pdf'],
  ['過去の総合型選抜入試データ（公立はこだて未来大学）', 'https://www.fun.ac.jp/admission/comp/result-comp/'],
  ['令和9年度 総合型選抜 実施結果（山口県立大学）', 'https://www.yamaguchi-pu.ac.jp/ee/contents/202610301250/6e8155834042825484de4cf6ac31b4e3e42adc7a.pdf'],
  ['令和9年度 志願状況等 国際関係・地域政策学部（島根県立大学）', 'https://www.u-shimane.ac.jp/admission/hamada/kokusai_chiiki_admission/data/examdata.html'],
  ['令和9年度 志願状況等 看護栄養学部（島根県立大学）', 'https://www.u-shimane.ac.jp/files/uploads/R9izumo_20261214_shiganjokyo_1.pdf'],
  ['2027年度選抜結果（長野県立大学）', 'https://www.u-nagano.ac.jp/admissions/data/selection/index.html'],
  ['過去の学校推薦型選抜入試データ（公立はこだて未来大学）', 'https://www.fun.ac.jp/admission/rec/result-rec/'],
  ['入試結果 地域経営学部（福知山公立大学）', 'https://www.fukuchiyama.ac.jp/prospective/admissions/result-rm/'],
  ['入試結果 情報学部（福知山公立大学）', 'https://www.fukuchiyama.ac.jp/prospective/admissions/result-inf/'],
  ['令和9年度 学校推薦型選抜 実施結果（山口県立大学）', 'https://www.yamaguchi-pu.ac.jp/ee/contents/202612041618/d2ef86a9091ddcb842c216ead484d59ffb5f9ea7.pdf'],
  ['2027年度 入学者選抜実施状況（下関市立大学）', 'https://www.shimonoseki-cu.ac.jp/wp-content/uploads/2026/12/kekka2027_261204.pdf'],
  ['令和8年度 入学試験結果（高知県立大学）', 'https://www.u-kochi.ac.jp/site/nyushi/past.html'],
  ['令和8年度の入試結果（新潟県立大学）', 'https://www.unii.ac.jp/wp-content/uploads/2026/04/efff05278bfef3f18f2f79b53e5a0870.pdf'],
  ['令和8年度 選抜状況（長崎県立大学）', 'https://www.sun.ac.jp/admission/cms_data/media/202604100954066411.pdf'],
  ['令和8年度 入学者選抜状況（熊本県立大学）', 'https://www.pu-kumamoto.ac.jp/sys/wp-content/uploads/2026/05/6bc4b5aa61b33f63a0e6bd7f8ace416f.pdf'],
  ['令和8年度 入学試験結果（名桜大学）', 'https://www.meio-u.ac.jp/admission/exam/assets/r8.pdf'],
  ['2026年度 入学者選抜状況 選抜別（静岡県立大学）', 'https://www.u-shizuoka-ken.ac.jp/media/2026_senbatsubetsukekka.pdf'],
  ['令和8年度 入学者選抜結果（県立広島大学）', 'https://www.pu-hiroshima.ac.jp/uploaded/attachment/24196.pdf'],
  ['2026年度 入学者選抜試験 結果一覧表（埼玉県立大学）', 'https://www.spu.ac.jp/Portals/0/nyushi/2026/nyushi_kekka/2026gakubu_nyushi.pdf'],
  ['入学者選抜実施状況（群馬県立女子大学）', 'https://www.gpwu.ac.jp/exam/dep/pass-index/post/'],
  ['2026年度 入試結果（前橋工科大学）', 'https://www.maebashi-it.ac.jp/examinee/upload/037055be36c64742e4658c6a8d2bf5d7062868bb.pdf'],
  ['令和8年度 入学試験志願者数等調（名古屋市立大学）', 'https://www.nagoya-cu.ac.jp/media/R08count__.pdf'],
  ['2026年度 入学者選抜実施結果（会津大学）', 'https://u-aizu.ac.jp/files/page/admissions/2026result.pdf'],
  ['令和8年度 入試データ（高知工科大学）', 'https://www.kochi-tech.ac.jp/entrance_info/img/R8%E5%85%A5%E8%A9%A6%E3%83%87%E3%83%BC%E3%82%BF.pdf'],
  ['令和8年度 入学試験結果概要（滋賀県立大学）', 'https://www.usp.ac.jp/nyushi/items/R8_B_nyushi_gaiyo_1.pdf'],
  ['2026年度 入学者選抜の実施状況（広島市立大学）', 'https://www.hiroshima-cu.ac.jp/uploads/2023/12/2026_nyushi-20260807015740347.pdf'],
  ['入学試験実施状況（神戸市外国語大学）', 'https://www.kobe-cufs.ac.jp/admissions/university/situation/'],
  ['2026年度入試情報（京都工芸繊維大学）', 'https://ac.web.kit.ac.jp/02/nyushi/gakubu/2026nyushijoho.pdf'],
  ['2027年度 法学部FIT入試 選考結果（慶應義塾大学）', 'https://www.keio.ac.jp/files/74580c3a79862eb7edad6227e66278ef639272257ab827339cc6e57c55b2d365'],
  ['2026年度 法学部FIT入試 選考結果（大学のサイトでの公開は終了。リンクは今のFIT入試のページ）（慶應義塾大学）', 'https://www.keio.ac.jp/ja/admissions/faculty/examinations/ao-law/'],
  ['2025年度 法学部FIT入試 選考結果（大学のサイトでの公開は終了。リンクは今のFIT入試のページ）（慶應義塾大学）', 'https://www.keio.ac.jp/ja/admissions/faculty/examinations/ao-law/'],
  ['ICU 入学者選抜結果（国際基督教大学）', 'https://www.icu.ac.jp/admissions/undergraduate/data/'],
  ['入試実績（2026年度）（国際教養大学）', 'https://web.aiu.ac.jp/wp-content/uploads/2026/09/2026_ug.pdf'],
  ['2026年度 学生募集要項（特別選抜試験）（国際教養大学）', 'https://admission.aiu.ac.jp/wp/wp-content/uploads/2025/07/2026-Special-Selection_Boshuyoko.pdf'],
  ['2027年度 経済学部 高大接続入学試験 入学試験要項（中央大学）', 'https://www.chuo-u.ac.jp/common_d/connect/admission/2027/special/3_1.pdf'],
  ['2027年度 経済学部 外国語能力特別入学試験 入学試験要項（中央大学）', 'https://www.chuo-u.ac.jp/common_d/connect/admission/2027/special/4_1.pdf'],
  ['2027年度 商学部 外国語能力特別入学試験 入学試験要項（中央大学）', 'https://www.chuo-u.ac.jp/common_d/connect/admission/2027/special/5_1.pdf'],
  ['2026年度入試結果（帝京大学）', 'https://www.teikyo-u.ac.jp/application/files/2517/8027/6619/nyushikekka_2026.pdf'],
  ['2025年度入試結果（帝京大学）', 'https://www.teikyo-u.ac.jp/application/files/7617/4882/6534/nyushikekka_2025.pdf'],
  ['2026年度 入試結果（東洋大学）', 'https://www.toyo.ac.jp/nyushi/content/dam/toyowebstyle/admission/past-exam/toyo2026-nyushikekka.pdf'],
  ['2027年度 自己推薦AO入学試験要項（明治学院大学）', 'https://www.meijigakuin.ac.jp/admission/assets/guidelines/ao/ao_2027.pdf'],
  ['2024年度 入試結果（横浜市立大学）', 'https://www.yokohama-cu.ac.jp/admissions/admissions/pdf/2024gakubu-data.pdf'],
  ['2027年度 総合型選抜 募集概要（横浜市立大学）', 'https://www.yokohama-cu.ac.jp/admissions/admissions/special_selection/sougou/pdf/2027sougoudata-20260316.pdf'],
  ['立教大学 2026年度 入試結果', 'https://www.rikkyo.ac.jp/admissions/undergraduate/mknpps00000072lq-att/mknpps000004k1py.pdf'],
  ['立教大学 2024年度 入試結果', 'https://www.rikkyo.ac.jp/admissions/undergraduate/mknpps00000072lq-att/54-57.pdf'],
  ['国際教養学部 入試データ（早稲田大学）', 'https://www.waseda.jp/fire/sils/applicants/data/'],
];
const SRC_O = [
  ['奈良女子大学 令和9（2027）年度 入学者選抜要項', 'http://www.nara-wu.ac.jp/nyusi/Senbatsuyoukou.pdf'],
  ['令和9年度 学生募集要項 総合型選抜・学校推薦型選抜（信州大学）', 'https://www.shinshu-u.ac.jp/ad_portal/selection/uploads/R09gakuseiboshuyoko_sougousuisen.pdf'],
  ['総合型選抜（立正大学入試サイト）', 'https://admissions.ris.ac.jp/examination/undergraduate/sogo/index.html'],
  ['2027年度 入学試験要項（武蔵野大学）', 'https://www.musashino-u.ac.jp/admission/0731_2027%E5%B9%B4%E5%BA%A6%E5%85%A5%E5%AD%A6%E8%A9%A6%E9%A8%93%E8%A6%81%E9%A0%85_%E3%83%AA%E3%83%B3%E3%82%AF%E8%A8%AD%E5%AE%9A%E6%B8%88.pdf'],
  ['令和9年度 学校推薦型選抜 学生募集要項（京都工芸繊維大学）', 'https://ac.web.kit.ac.jp/02/nyushi/yoko/gakubu/R09_suisen_yoko.pdf'],
  ['令和9年度 学校推薦型選抜 学生募集要項（静岡大学）', 'https://www.shizuoka.ac.jp/nyushi/guide/boshu/document/09_yoko_suisen_3.pdf'],
  ['令和9年度 学校推薦型選抜 学生募集要項（岡山大学）', 'https://www.okayama-u.ac.jp/user/st/nyushika/2027/pdf/bosyuyoko/suisen2027.pdf'],
  ['2027年度 学校推薦型選抜 学生募集要項（兵庫県立大学）', 'https://www.u-hyogo.ac.jp/hyogoon/s_bosyuyoukou2027.pdf'],
  ['入学試験要項2027（帝京大学・帝京大学短期大学）', 'https://www.teikyo-u.ac.jp/application/files/4017/8409/4615/01_2027.pdf'],
  ['2027年度 総合型選抜 学生募集要項（閲覧用）（横浜市立大学）', 'https://www.yokohama-cu.ac.jp/admissions/admissions/special_selection/sougou/j8907d0000000sid-att/2027sogo_yoko.pdf'],
  ['2026年度 学生募集要項（特別選抜試験）（国際教養大学）', 'https://admission.aiu.ac.jp/wp/wp-content/uploads/2025/07/2026-Special-Selection_Boshuyoko.pdf'],
  ['立教大学 2026年度 入試結果', 'https://www.rikkyo.ac.jp/admissions/undergraduate/mknpps00000072lq-att/mknpps000004k1py.pdf'],
  ['2026年度 法学部FIT入試 選考結果（大学のサイトでの公開は終了。リンクは今のFIT入試のページ）（慶應義塾大学）', 'https://www.keio.ac.jp/ja/admissions/faculty/examinations/ao-law/'],
];

/* ================= /bairitsu 総合型選抜の倍率一覧 ================= */
{
  const FAQ = [
    ['総合型選抜の倍率はどのくらいですか？', '大学・学科によって大きく違います。大学が公表している入試結果から計算すると、東洋大学の基礎学力テスト型は4.3倍、立教大学の自由選抜入試は全体で5.1倍、帝京大学の総合型選抜は学科によって1.3倍から16.6倍まででした（いずれも2026年度）。'],
    ['倍率が低い大学は、受かりやすいですか？', 'そうとは限りません。出願条件（英語資格や評定など）を満たした人だけが出す入試は、倍率が低くても競う相手のレベルが高いことがあります。中央大学 商学部の外国語能力特別入試のように、志願者がいても合格者が出ない学科もあります。'],
    ['実質倍率とは何ですか？', '実際に試験を受けた人の数を合格者数で割った倍率です。志願者数で割った倍率より低くなります。国際教養大学の2026年度は、受験者÷合格者で8.2倍、大学資料の志願者÷募集人員では14.3倍でした。'],
    ['倍率2.4倍は、どのくらいの難しさですか？', '合格者1人に対して2.4人が出している、という意味です。合格率に直すと1÷2.4で約42%、受けた人のおよそ5人に2人が受かる計算です。たとえば愛知県立大学の学校推薦型選抜（2026年度）は、159人が受けて65人が合格し2.4倍でした。'],
    ['学校推薦型選抜（公募推薦）の倍率も載っていますか？', '載せています。近畿大学の公募推薦は2027年度に受験60,722人・合格10,900人で約5.6倍、甲南大学の公募推薦（教科科目型）は7.15倍、東京大学の学校推薦型選抜は2026年度に志願265人・合格93人で2.8倍でした。'],
    ['総合型選抜の倍率は、どこで調べられますか？', '各大学の入試情報サイトにある「入試結果」「入試データ」のページや、翌年度の入学試験要項に載っていることがあります。倍率を載せず、志願者数と合格者数だけを出している大学も多いので、その場合は自分で割って計算します。'],
  ];
  PAGE4({ url: '/bairitsu', H: '総合型選抜の倍率一覧｜211大学の公式の入試結果で見る倍率（推薦・公募推薦も）と、「受かりやすい入試」の見つけ方', card: '総合型選抜の倍率一覧',
    desc: '総合型選抜の倍率を、大学が公表している入試結果だけで一覧に。東洋・明治・立教・中央・青山学院・立命館・近畿・甲南・東大・東北大・阪大・ICU・国際教養大学など211大学。倍率の3つの数え方、倍率が低い＝受かりやすいではない理由、倍率のほかに見るべき数字をまとめました。',
    kicker: '倍率と入試結果', sub: '公式の入試結果で見る倍率と、「受かりやすい入試」の見つけ方', theme: '#0f6fde', colors: ['#0f6fde', '#ffcf3f', '#ff5c8a', '#7ee0c0'],
    about: ['総合型選抜', '倍率', '入試結果'],
    lead: '総合型選抜の倍率は、大学・学科で大きく違います。大学が公表した2026年度の入試結果では、<mark>東洋大学の基礎学力テスト型が4.3倍、立教大学の自由選抜入試が5.1倍、帝京大学は学科によって1.3〜16.6倍</mark>。公式の数字だけを並べ、<b>倍率の数字が何を数えているのか</b>という読み方もまとめました。順位はつけていません。全体の傾向は<a href="/jittai#bairitsu">年内入試の実態調査</a>にまとめています。',
    sum: ['総合型選抜の倍率は、<b>同じ大学でも学科で1倍台から10倍以上</b>まで開く（帝京大学は2026年度、1.3倍〜16.6倍）。',
      '倍率の出し方は<b>3通り</b>。志願者÷合格者、受験者÷合格者（実質倍率）、志願者÷募集人員。国際教養大学は同じ年で<b>8.2倍とも14.3倍とも</b>書ける。',
      '<b>倍率が低い＝受かりやすい、ではない</b>。出願条件を満たした人だけで競う入試や、合格者を出さない学科もある。',
      '倍率のほかに、<b>書類（1次）を通る割合</b>、<b>合格者と募集人員の差</b>、<b>年ごとの動き</b>を見る。',
      '受かりやすさは、<b>自分の強みが評価される入試かどうか</b>で決まる。'],
    toc: [['c1', '倍率の3つの数え方'], ['c2', '公式の入試結果で見る倍率'], ['c3', '倍率が低い＝受かりやすい、ではない'], ['c4', '倍率のほかに見る数字'], ['c5', '「受かりやすい入試」の見つけ方'], ['faq', 'よくある質問']],
    body: `${IQJS}
<section class="ch" id="c1"><p class="no"><b>01</b></p><h2>倍率の、<br>3つの数え方。</h2>
<p class="lead">同じ入試でも、<mark>何で割るかによって倍率の数字が変わります</mark>。大学の資料や受験情報サイトを見るときは、まず割り方を確かめます。</p>
<div class="tw" data-iq="倍率の3つの数え方"><table class="vs"><thead><tr><th>呼び方</th><th>計算</th><th>特徴</th></tr></thead><tbody>
<tr><td>志願倍率</td><td>志願者数 ÷ 合格者数</td><td>出願したのに受けなかった人も入るので、少し高めに出る</td></tr>
<tr><td>実質倍率（競争率）</td><td>受験者数 ÷ 合格者数</td><td>実際に試験を受けた人の中での倍率。帝京大学の発表はこの数え方</td></tr>
<tr><td>募集人員に対する倍率</td><td>志願者数 ÷ 募集人員</td><td>合格者が募集人員より多い入試では、実際より高く見える</td></tr>
</tbody></table></div>
<p>たとえば国際教養大学（AIU）の総合選抜型入試（2026年度）は、志願者143人・受験者140人・合格者17人、募集人員は10名でした。受験者÷合格者なら<b>8.2倍</b>、大学資料の志願者÷募集人員なら<b>14.3倍</b>です。どちらも間違いではありません。</p>
</section>

<section class="ch" id="c2"><p class="no"><b>02</b></p><h2>公式の入試結果で見る、<br>倍率。</h2>
<p class="lead">大学が公表している入試結果から、このサイトの大学別ページで確かめた数字を並べました。大学名の五十音順で、<mark>倍率の高さ・低さで並べた順位ではありません</mark>。</p>
${IQ(TBL(['大学', '入試', '年度', '人数', '倍率'], [
  ['aichi-gakuin-sougou', '愛知学院大学', '総合型選抜（AO・高大接続型）（全体）', '2026', '志願403→139人', '2.9倍'],
  ['aichi-shukutoku-sougou', '愛知淑徳大学', '学科・専攻適性入試／大学理念入試（全体）', '2026', '受験897→444人／志願361→65人', '2.0倍／5.6倍'],
  ['aichi-sougou', '愛知大学', '学部ごとの総合型選抜（特別入試）（全体）', '2026', '受験102→62人', '1.6倍（実質）'],
  ['aichi-pu-suisen', '愛知県立大学', '学校推薦型選抜（共通テストなし・県内枠）', '2026', '受験159→65人', '2.4倍（実質）'],
  ['aichi-fam-sougou', '愛知県立芸術大学', '総合型選抜（全体）／音楽の推薦', '2026', '志願142→25人／53→10人', '5.7倍／5.3倍'],
  ['akita-sougou', '秋田大学', '総合型選抜Ⅰ／学校推薦型選抜Ⅱ（全体）', '2026', '受験116→53人／279→110人', '2.2倍／2.5倍（実質）'],
  ['akita-pu-sougou', '秋田県立大学', '総合型選抜／推薦選抜Ⅰ・Ⅱ（全体）', '2026', '志願53→43人／45→40人', '1.2倍／1.1倍'],
  ['akibi-suisen', '秋田公立美術大学', '学校推薦型選抜（全体）', '2026', '志願74→44人', '1.7倍'],
  ['auhw-suisen', '青森県立保健大学', '学校推薦型選抜（全体）', '2027', '志願152→96人', '1.6倍'],
  ['aomori-pu-suisen', '青森公立大学', '学校推薦型選抜（県内／県外）', '2026', '志願109→109人／14→14人', '1.0倍／1.0倍'],
  ['aoyama-jiko', '青山学院大学', '自己推薦（5学科の合計）', '2026', '674→173人', '3.9倍（学科で3.4〜7.3倍）'],
  ['asia-sougou', '亜細亜大学', '学科課題型（全体）', '2027', '受験822→382人', '2.2倍（実質）'],
  ['ibaraki-suisen', '茨城大学', '学校推薦型選抜（全体）', '2027', '受験703→302人', '2.3倍（実質）'],
  ['ipu-ibaraki-suisen', '茨城県立医療大学', '学校推薦型選抜（全体）', '2027', '志願220→85人', '2.6倍'],
  ['iwate-sougou', '岩手大学', '学校推薦型選抜（全体）／総合型選抜Ⅱ 共同獣医学科', '2026', '受験519→242人／115→15人', '2.1倍／7.7倍（実質）'],
  ['iwate-pu-suisen', '岩手県立大学', '学校推薦型（一般）（全体）', '2026', '—', '1.6倍（実質）'],
  ['eikei-sougou', '叡啓大学', '総合型選抜・学校推薦型選抜（全体）', '2026', '志願242→107人', '2.3倍'],
  ['ehime-sougou', '愛媛大学', '総合型選抜Ⅱ／学校推薦型選抜Ⅰ（全体）', '2026', '受験355→140人／271→116人', '2.5倍／2.3倍（実質）'],
  ['otemon-sougou', '追手門学院大学', '公募制推薦 前期／アサーティブ入試（全体）', '2027', '受験28,152→7,608人／志願551→95人', '3.7倍（実質）／5.8倍'],
  ['osaka-sougou', '大阪大学', '総合型選抜／学校推薦型選抜（全体）', '2026', '志願443人（募集187人）／640人（募集197人）', '2.4倍／3.2倍（募集人員に対する）'],
  ['ochanomizu-sougou', 'お茶の水女子大学', '総合型選抜（新フンボルト入試）（全体）', '2026', '志願178→33人', '5.4倍（文系全体9.2倍）'],
  ['obirin-sougou', '桜美林大学', '総合型選抜（全体）', '2026', '受験860→509人', '1.7倍（実質）'],
  ['okayama-suisen', '岡山大学', '学校推薦型選抜Ⅰ／Ⅱ（全体）', '2026', '受験566→242人／431→169人', '2.3倍／2.6倍（実質）'],
  ['okayama-sougou', '岡山大学', '総合型選抜（全体）', '2026', '志願667→167人', '4.0倍'],
  ['tottori-sougou', '鳥取大学', '総合型選抜Ⅰ／Ⅱ／学校推薦型選抜Ⅱ（全体）', '2026', '志願122→39人／71→40人／374→154人', '3.1倍／1.8倍／2.4倍'],
  ['kankyo-u-sougou', '公立鳥取環境大学', '総合型選抜／学校推薦型選抜Ⅰ型（全体）', '2027', '志願152→46人／130→80人', '3.3倍／1.6倍'],
  ['shimane-sougou', '島根大学', '総合型選抜 へるん入試／学校推薦型選抜（全体）', '2026', '志願735→398人／216→72人', '1.8倍／3.0倍'],
  ['u-shimane-sougou', '島根県立大学', '総合型選抜 浜田／出雲（全体）', '2027', '志願100→70人／71→16人', '1.4倍／4.4倍'],
  ['kagawa-sougou', '香川大学', '学校推薦型選抜（全体）', '2026', '志願916→289人', '3.2倍'],
  ['tokushima-sougou', '徳島大学', '学校推薦型選抜Ⅰ／Ⅱ（全体）', '2026', '志願118→59人／626→291人', '2.0倍／2.2倍'],
  ['naruto-suisen', '鳴門教育大学', '学校推薦型選抜Ⅱ型（全体）', '2026', '志願43→18人', '2.4倍'],
  ['kochi-sougou', '高知大学', '総合型選抜Ⅰ／学校推薦型選抜Ⅰ／Ⅱ（全体）', '2026', '志願335→90人／385→214人／151→71人', '3.7倍／1.8倍／2.1倍'],
  ['u-kochi-suisen', '高知県立大学', '学校推薦型選抜（昼の4学部）', '2026', '志願209→124人', '1.7倍'],
  ['kut-sougou', '高知工科大学', '総合型選抜／学校推薦型選抜（全体）', '2026', '志願581→276人／100→44人', '2.1倍／2.3倍'],
  ['kanagawa-sougou', '神奈川大学', '総合型選抜 総合評価型／適性検査型（全体）', '2026', '受験1,264→337人／3,177→759人', '3.8倍／4.2倍（実質）'],
  ['kanazawa-suisen', '金沢大学', '学校推薦型選抜（全体）', '2026', '—', '2.4倍'],
  ['kanazawa-sougou', '金沢大学', '総合型選抜 KUGS特別入試（全体）', '2026', '志願199→114人', '1.7倍'],
  ['kansai-ao', '関西大学', 'AO入試（全体）', '2027', '志願948→206人', '4.6倍'],
  ['kansai-koubo', '関西大学', '公募制推薦（商・理系3学部の合計）', '2027', '志願180→75人', '2.4倍'],
  ['kwansei-tokushoku', '関西学院大学', '学部特色入試（全体）', '2026', '志願465→144人', '3.2倍'],
  ['kwansei-tankyu', '関西学院大学', '探究評価型入学試験（全体）', '2026', '志願227→84人', '2.7倍'],
  ['kitakyu-suisen', '北九州市立大学', '学校推薦型選抜（全体）', '2026', '受験1,273→432人', '2.9倍（実質）'],
  ['kyushu-sougou', '九州大学', '総合型選抜Ⅰ・Ⅱ（全体）', '2026', '志願802→232人', '3.5倍'],
  ['kyutech-sougou', '九州工業大学', '総合型選抜 総合Ⅰ／総合Ⅱ／学校推薦型選抜（全体）', '2026', '志願240→59人／103→41人／480→187人', '4.1倍／2.5倍／2.6倍'],
  ['saga-sougou', '佐賀大学', '総合型選抜Ⅰ／Ⅱ／学校推薦型選抜（全体）', '2026', '志願228→83人／342→98人／466→186人', '2.7倍／3.5倍／2.5倍'],
  ['oita-sougou', '大分大学', '総合型選抜／学校推薦型選抜（全体）', '2026', '志願340→111人／353→186人', '3.1倍／1.9倍'],
  ['miyazaki-sougou', '宮崎大学', '総合型選抜Ⅰ（全体）／学校推薦型選抜Ⅰ（工）／（地域資源創成）', '2027', '志願165→49人／109→65人／76→25人', '3.4倍／1.7倍／3.0倍'],
  ['kyokyo-suisen', '京都教育大学', '学校推薦型選抜（全体）', '2027', '受験262→95人', '2.8倍（実質）'],
  ['okyo-suisen', '大阪教育大学', '学校推薦型選抜 共通テストなし／あり（全体）', '2026', '志願47→32人／280→114人', '1.5倍／2.5倍'],
  ['wakayama-sougou', '和歌山大学', '総合型選抜（観光）／学校推薦型選抜（全体）', '2026', '志願78→23人／385→131人', '3.4倍／2.9倍'],
  ['kit-suisen', '京都工芸繊維大学', '学校推薦型選抜（全体）', '2026', '出願500→合格122人', '4.1倍'],
  ['fukuchiyama-sougou', '福知山公立大学', '総合型選抜／学校推薦型選抜（全体）', '2026', '志願98→19人／106→71人', '5.2倍／1.5倍'],
  ['narapu-sougou', '奈良県立大学', '総合型選抜A／学校推薦型選抜', '2026', '志願29→1人／120→25人', '29.0倍／4.8倍'],
  ['at-hyogo-sougou', '芸術文化観光専門職大学', '総合型選抜（2027）／学校推薦型選抜（2026）', '2027', '志願96→31人／78→33人', '3.1倍／2.4倍'],
  ['kit-sougou', '京都工芸繊維大学', '総合型選抜 ダビンチ入試（全体）', '2026', '志願378→77人', '4.9倍'],
  ['kyosan-koubo', '京都産業大学', '総合評価型（全体）', '2027', '受験9,524→2,948人', '3.2倍（実質）'],
  ['tachibana-sougou', '京都橘大学', '総合型選抜 第1次選考／第2次選考', '2027', '受験562→429人／389→259人', '1.3倍／1.5倍（実質）'],
  ['kyoto-tokushoku', '京都大学', '特色入試（全体）', '2026', '志願731→171人', '4.3倍'],
  ['kindai-suisen', '近畿大学', '公募推薦（全体）', '2027', '受験60,722→10,900人', '5.6倍（実質）'],
  ['gifu-suisen', '岐阜大学', '推薦Ⅱ 教育学部（全体）／工学部（全体）', '2026', '—', '2.3倍／1.3倍'],
  ['gunma-suisen', '群馬大学', '学校推薦型選抜（全体）', '2026', '受験681→363人', '1.9倍（実質）'],
  ['gpwu-sougou', '群馬県立女子大学', '総合型選抜／学校推薦型選抜（全体）', '2026', '志願127→32人／76→46人', '4.0倍／1.7倍'],
  ['maebashi-sougou', '前橋工科大学', '総合型選抜／学校推薦型選抜 公募型（全体）', '2026', '志願83→23人／79→46人', '3.6倍／1.7倍'],
  ['gchs-suisen', '群馬県立県民健康科学大学', '学校推薦型選抜（全体）', '2026', '志願116→50人', '2.3倍'],
  ['keio-hou-fit', '慶應義塾大学 法学部', 'FIT入試 A方式（法律／政治）', '2027', '280→56人／302→56人', '5.0倍／5.4倍'],
  ['keio-hou-fit', '慶應義塾大学 法学部', 'FIT入試 B方式（法律／政治）', '2027', '174→51人／166→45人', '3.4倍／3.7倍'],
  ['konan-koubo', '甲南大学', '公募推薦 教科科目型（全体）', '2027', '受験5,793→810人', '7.15倍（実質）'],
  ['kobe-suisen', '神戸大学', '学校推薦型選抜（全体）', '2026', '503→124人', '4.1倍（経営4.6倍）'],
  ['kobe-cufs-sougou', '神戸市外国語大学', '総合型選抜／学校推薦型選抜 全国枠／市内枠', '2026', '志願190→34人／147→35人／43→24人', '5.6倍／4.2倍／1.8倍'],
  ['kobegakuin-suisen', '神戸学院大学', '公募制推薦入試（全体）', '2027', '受験5,983→2,829人', '2.1倍（実質）'],
  ['kokugakuin-sougou', '國學院大學', '公募制自己推薦（AO型）（全学部の合計）', '2026', '志願1,735→502人', '3.5倍（観光まちづくり3.1倍）'],
  ['aiu-sougou', '国際教養大学（AIU）', '総合選抜型入試', '2026', '受験140→合格17人', '8.2倍（実質）'],
  ['icu-sougou', '国際基督教大学（ICU）', '総合型選抜 英語外部試験利用', '2027', '333→81人', '4.1倍'],
  ['kokushikan-sougou', '国士舘大学', 'AO選抜Ⅰ期（全体）', '2026', '受験1,792→907人', '2.0倍（実質）'],
  ['komazawa-jiko', '駒澤大学', '自己推薦選抜 総合評価型／特性評価型（全体）', '2026', '受験689→236人／174→100人', '2.9倍／1.7倍（実質）'],
  ['niigata-sougou', '新潟大学', '総合型選抜／学校推薦型選抜Ⅰ／Ⅱ（全体）', '2026', '志願257→124人／592→256人／638→277人', '2.1倍／2.3倍／2.3倍'],
  ['unii-suisen', '新潟県立大学', '学校推薦型選抜（全体）', '2026', '志願247→96人', '2.6倍'],
  ['joetsu-sougou', '上越教育大学', '学校推薦型選抜／総合型選抜Ⅰ型', '2026', '志願72→50人／20→6人', '1.4倍／3.3倍'],
  ['nagaoka-suisen', '長岡技術科学大学', '学校推薦型選抜 工業系などの学科／普通科・理数科など', '2026', '志願40→26人／9→7人', '1.5倍／1.3倍'],
  ['nagaoka-id-sougou', '長岡造形大学', '総合型選抜／学校推薦型選抜（全体）', '2026', '志願263→69人／154→50人', '3.8倍／3.1倍'],
  ['sanjo-u-sougou', '三条市立大学', '総合型選抜／学校推薦型選抜（全体）', '2027', '志願24→20人／9→5人', '1.2倍／1.8倍'],
  ['yamagata-sougou', '山形大学', '総合型選抜／学校推薦型選抜Ⅰ／Ⅱ（全体）', '2026', '志願195→74人／577→318人／330→103人', '2.6倍／1.8倍／3.2倍'],
  ['yachts-sougou', '山形県立保健医療大学', '総合型選抜（看護）／学校推薦型選抜（全体）', '2026', '志願36→10人／79→38人', '3.6倍／2.1倍'],
  ['hirosaki-sougou', '弘前大学', '総合型選抜Ⅰ／Ⅱ（全体）', '2026', '志願450→271人／341→172人', '1.7倍／2.0倍'],
  ['hokkyodai-suisen', '北海道教育大学', '学校推薦型選抜（全体）／自己推薦入試（岩見沢校）', '2026', '志願611→296人／121→50人', '2.1倍／2.4倍'],
  ['otaru-sougou', '小樽商科大学', '学校推薦型選抜 昼間の一般枠／夜間主／グローカル総合入試 一般枠', '2026', '志願183→85人／47→25人／41→19人', '2.2倍／1.9倍／2.2倍'],
  ['muroran-sougou', '室蘭工業大学', '総合型選抜Ⅰ 創造工学科 一般枠／学校推薦型選抜（全体）', '2026', '志願143→69人／132→90人', '2.1倍／1.5倍'],
  ['fun-sougou', '公立はこだて未来大学', '総合型選抜／学校推薦型選抜（全体）', '2026', '志願71→35人／87→68人', '2.0倍／1.3倍'],
  ['chitose-sougou', '公立千歳科学技術大学', '総合型選抜／学校推薦型選抜B（全国）', '2026', '志願57→18人／63→38人', '3.2倍／1.7倍'],
  ['scu-sougou', '札幌市立大学', '総合型選抜（デザイン）／学校推薦型選抜（看護）', '2026', '志願48→8人／111→38人', '6.0倍／2.9倍'],
  ['asahikawa-u-sougou', '旭川市立大学', '総合型選抜／公募推薦（全体）', '2026', '志願96→58人／71→49人', '1.7倍／1.4倍'],
  ['sapmed-sougou', '札幌医科大学', '総合型選抜（医）／学校推薦型選抜（医）', '2026', '志願46→20人／47→15人', '2.3倍／3.1倍'],
  ['nayoro-sougou', '名寄市立大学', '総合型選抜／学校推薦型選抜（全体）', '2026', '受験27→25人／114→85人', '1.1倍／1.3倍'],
  ['kushiro-pu-suisen', '釧路公立大学', '学校推薦型選抜（全体）', '2026', '志願68→68人', '1.0倍'],
  ['obihiro-sougou', '帯広畜産大学', '学校推薦型選抜 A推薦／B推薦／総合型選抜', '2026', '志願34→15人／61→43人／28→5人', '2.3倍／1.4倍／5.6倍'],
  ['kitami-sougou', '北見工業大学', '総合型選抜／学校推薦型選抜（全体）', '2026', '志願105→69人／71→63人', '1.5倍／1.1倍'],
  ['asahikawa-sougou', '旭川医科大学', '医学科 総合型選抜／医学科 学校推薦型選抜／看護学科 学校推薦型選抜', '2026', '志願108→40人／22→7人／23→10人', '2.7倍／3.1倍／2.3倍'],
  ['miyakyo-sougou', '宮城教育大学', '学校推薦型選抜（全体）／総合型選抜 地域定着枠', '2026', '志願140→58人／50→8人', '2.4倍／6.3倍'],
  ['utsunomiya-sougou', '宇都宮大学', '総合型選抜／学校推薦型選抜（全体）', '2026', '志願254→89人／372→131人', '2.9倍／2.8倍'],
  ['tsukubatech-sougou', '筑波技術大学', '学校推薦型選抜（全体）', '2027', '志願49→38人', '1.3倍'],
  ['mie-sougou', '三重大学', '学校推薦型選抜（全体）', '2026', '志願567→238人', '2.4倍'],
  ['shiga-sougou', '滋賀大学', '総合型選抜／学校推薦型選抜（全体）', '2026', '志願138→79人／316→118人', '1.7倍／2.7倍'],
  ['usp-suisen', '滋賀県立大学', '学校推薦型選抜A／C／D（全体）', '2026', '志願192→100人／95→30人／18→10人', '1.9倍／3.2倍／1.8倍'],
  ['shigamed-suisen', '滋賀医科大学', '学校推薦型選抜 医学科／看護学科', '2026', '志願154→35人／44→15人', '4.4倍／2.9倍'],
  ['kumamoto-sougou', '熊本大学', '総合型選抜（共創学環）／学校推薦型選抜Ⅰ／Ⅱ（全体）', '2026', '志願106→24人／229→75人／557→265人', '4.4倍／3.1倍／2.1倍'],
  ['pu-kumamoto-suisen', '熊本県立大学', '自己推薦型選抜／学校推薦型選抜（全体）', '2026', '志願181→55人／139→73人', '3.3倍／1.9倍'],
  ['kagoshima-sougou', '鹿児島大学', '総合型選抜 自己推薦型／学校推薦型選抜Ⅰ／Ⅱ（全体）', '2026', '志願161→37人／282→102人／527→238人', '4.4倍／2.8倍／2.2倍'],
  ['kanoya-sougou', '鹿屋体育大学', '総合型選抜（2つの合計）／学校推薦型選抜', '2026', '志願14人／91人', '0.93倍／1.3倍（募集人員に対する）'],
  ['nagasaki-sougou', '長崎大学', '総合型選抜Ⅰ／Ⅱ／学校推薦型選抜Ⅰ／Ⅱ（全体）', '2026', '志願123→54人／107→37人／50→31人／656→203人', '2.3倍／2.9倍／1.6倍／3.2倍'],
  ['sun-suisen', '長崎県立大学', '総合型選抜（国際社会）／学校推薦型選抜（全体）', '2026', '志願15→6人／332→209人', '2.5倍／1.6倍'],
  ['ryukyu-sougou', '琉球大学', '総合型選抜Ⅰ／学校推薦型選抜Ⅰ／Ⅱ（全体）', '2026', '志願152→41人／201→87人／282→122人', '3.7倍／2.3倍／2.3倍'],
  ['meio-sougou', '名桜大学', '総合型選抜／学校推薦型選抜（全体）', '2026', '志願291→158人／243→175人', '1.8倍／1.4倍'],
  ['otsuma-sougou', '大妻女子大学', '自己推薦型Ⅰ期／公募制推薦（全体）', '2026', '受験613→435人／144→99人', '1.4倍／1.5倍（実質）'],
  ['dendai-sougou', '東京電機大学', '総合型選抜／公募推薦（全体）', '2026', '志願115→42人／609→175人', '2.7倍／3.5倍'],
  ['kogakuin-sougou', '工学院大学', '自己推薦型／総合評価型 先進工／探究成果活用型', '2026', '志願598→190人／13→7人／44→7人', '3.1倍／1.9倍／6.3倍'],
  ['dhw-sougou', 'デジタルハリウッド大学', '総合型選抜 コア選考 1期／2期／3期', '2026', '受験130→65人／98→24人／84→27人', '2.0倍／4.1倍／3.1倍（実質）'],
  ['paz-sougou', '群馬パース大学', '総合型選抜Ⅰ（全体）／推薦Ⅱ 公募制（全体）', '2026', '受験98→80人／23→20人', '1.2倍／1.2倍（実質）'],
  ['gifu-iryo-sougou', '岐阜医療科学大学', '総合型選抜 放射線技術学科 専願／併願', '2026', '受験31→21人／45→32人', '1.5倍／1.4倍（実質）'],
  ['kbu-sougou', '京都文教大学', '総合型選抜 総合社会／臨床心理／こども教育', '2027', '受験100→95人／97→93人／33→32人', '1.1倍／1.0倍／1.0倍（実質）'],
  ['kbu-sougou', '京都文教大学', '公募制推薦Ⅱ期 総合社会／臨床心理／こども教育', '2027', '受験18→14人／19→15人／5→5人', '1.3倍／1.3倍／1.0倍（実質）'],
  ['shotoku-gifu-sougou', '岐阜聖徳学園大学', 'Yawaragi方式 教育／人文／看護', '2026', '志願67→36人／34→27人／14→13人', '1.9倍／1.3倍／1.1倍'],
  ['shotoku-gifu-sougou', '岐阜聖徳学園大学', '公募制推薦 前期 教育／人文', '2026', '志願217→150人／24→21人', '1.4倍／1.1倍'],
  ['bunka-gakuen-sougou', '文化学園大学', '総合型選抜 1期／2期', '2026', '受験331→270人／75→37人', '1.2倍／2.0倍'],
  ['kufs-sougou', '京都外国語大学', '語学検定利用A／探究A／授業体験', '2027', '受験103→100人／48→44人／110→105人', '1.0倍／1.1倍／1.1倍'],
  ['kufs-sougou', '京都外国語大学', '公募制推薦 適性検査方式／評定plus方式', '2026', '受験782→621人／360→298人', '1.3倍／1.2倍'],
  ['kpu-suisen', '京都府立大学', '学校推薦型選抜（全体）', '2026', '志願540→149人', '3.6倍'],
  ['tcue-suisen', '高崎経済大学', '経済の推薦／地域政策 推薦Ⅰ', '2027', '志願182→100人／142→50人', '1.8倍／2.8倍'],
  ['saitama-sougou', '埼玉大学', '総合型選抜／学校推薦型選抜（全体）', '2026', '志願66→20人／391→148人', '3.3倍／2.6倍'],
  ['spu-suisen', '埼玉県立大学', '学校推薦型選抜（全体）', '2026', '志願368→167人', '2.2倍'],
  ['chiba-hoidai-suisen', '千葉県立保健医療大学', '学校推薦型選抜（全体）', '2027', '志願181→87人', '2.1倍'],
  ['shizuoka-suisen', '静岡大学', '推薦Ⅱ（全体）／推薦Ⅰ 教育学部', '2026', '志願461→256人', '1.8倍／4.1倍'],
  ['ushizuoka-suisen', '静岡県立大学', '学校推薦型選抜 共通テストなし／あり（全体）', '2026', '志願380→189人／52→31人', '2.0倍／1.7倍'],
  ['hamamatsu-suisen', '浜松医科大学', '学校推薦型選抜 医学科／看護学科', '2026', '志願69→28人／39→21人', '2.5倍／1.9倍'],
  ['juntendo-sougou', '順天堂大学', '総合型選抜（学部別）', '2026', '—', '2.6〜7.8倍'],
  ['swu-sougou', '昭和女子大学', '総合型選抜／公募制推薦 基礎学力テスト型（全体）', '2026', '志願875→502人／受験1,043→261人', '1.7倍／4.0倍'],
  ['seinan-sougou', '西南学院大学', '総合型選抜（全体）', '2026', '志願289→146人', '2.0倍'],
  ['shinshu-suisen', '信州大学', '学校推薦型選抜Ⅰ／Ⅱ（全体）', '2026', '受験474→206人／600→180人', '2.3倍／3.3倍（実質）'],
  ['u-nagano-sougou', '長野県立大学', '総合型選抜／学校推薦型選抜（全体）', '2027', '志願94→30人／119→74人', '3.1倍／1.6倍'],
  ['sus-suisen', '公立諏訪東京理科大学', '学校推薦型選抜（全体）', '2027', '受験143→118人', '1.2倍'],
  ['seijo-sougou', '成城大学', '総合型選抜 一次試験（全体）', '2026', '受験813→237人', '3.4倍（実質）'],
  ['setsunan-sougou', '摂南大学', 'AO入試／公募制推薦 前期（全体）', '2027', '志願599→281人／受験21,441→7,370人', '2.1倍／2.9倍（実質）'],
  ['daito-sougou', '大東文化大学', '総合型選抜 前期／基礎学力テスト型（全体）', '2026', '受験814→471人／1,334→626人', '1.7倍／2.1倍（実質）'],
  ['chuo-sougou', '中央大学 法学部', 'チャレンジ入試（法律／政治）', '2026', '279→22人／170→21人', '12.7倍／8.1倍'],
  ['chuo-sougou', '中央大学 法学部', '英語運用能力特別入学試験（3学科の合計）', '2026', '138→51人', '2.7倍'],
  ['chuo-sougou', '中央大学 文学部', '自己推薦 外国語型／専攻適性型', '2026', '211→60人／207→34人', '3.5倍／6.1倍'],
  ['chuo-sougou', '中央大学 国際経営学部', '自己推薦', '2026', '125→37人', '3.4倍'],
  ['chuo-keizai', '中央大学 経済学部', '高大接続 自己推薦型／資格・実績評価型', '2026', '53→10人／43→12人', '5.3倍／3.6倍'],
  ['chuo-keizai', '中央大学 経済学部', '英語運用能力特別入学試験', '2026', '185→65人', '2.8倍'],
  ['chuo-shou', '中央大学 商学部', '英語運用能力特別入学試験', '2026', '47→8人', '5.9倍'],
  ['chukyo-sougou', '中京大学', '総合型選抜・学校推薦型選抜（指定校などを含む合計）', '2027', '志願6,053→2,174人', '2.8倍'],
  ['tsukuba-sougou', '筑波大学', '推薦入試（学校推薦型選抜）（全体）', '2026', '受験1,676→551人', '3.0倍（実質）'],
  ['tsuda-sougou', '津田塾大学', '総合型選抜（全体）', '2026', '志願379→135人', '2.8倍'],
  ['teikyo-sougou', '帝京大学', '総合型選抜（学科別）', '2026', '看護 受験1,166→122人、経営 1,862→401人', '1.3〜16.6倍（実質）'],
  ['uec-suisen', '電気通信大学', '学校推薦型選抜（全体）', '2026', '志願162→72人', '2.3倍'],
  ['tuat-sougou', '東京農工大学', '総合型選抜 SAIL入試（工）／学校推薦型選抜（農）／（工）', '2026', '志願82→23人／292→43人／140→32人', '3.6倍／6.8倍／4.4倍'],
  ['kaiyodai-sougou', '東京海洋大学', '総合型選抜A／学校推薦型選抜A（全体）', '2026', '志願179→30人／129→29人', '6.0倍／4.4倍'],
  ['hitotsubashi-suisen', '一橋大学', '学校推薦型選抜（全体）', '2026', '志願71→33人', '2.2倍（社会学部2.3倍）'],
  ['isct-sougou', '東京科学大学', '総合型選抜 理工学系（一般枠／女子枠）', '2026', '志願383→79人／507→139人', '4.8倍／3.6倍'],
  ['todai-suisen', '東京大学', '学校推薦型選抜（全体）', '2026', '志願265→93人', '2.8倍（教養学部5.8倍）'],
  ['tufs-suisen', '東京外国語大学', '学校推薦型選抜（全体）', '2026', '志願167人（募集80人）', '2.1倍（募集人員に対する）'],
  ['gakugei-suisen', '東京学芸大学', '学校推薦型選抜（全体）', '2026', '受験398→136人', '2.9倍（実質）'],
  ['tmu-suisen', '東京都立大学', '一般推薦入試（全体）', '2026', '志願533→167人', '3.2倍'],
  ['nodai-sougou', '東京農業大学', '総合型選抜（全体）', '2026', '受験954→622人', '1.5倍（実質）'],
  ['tus-sougou', '東京理科大学', '英語資格検定＋特定教科評価（全体）', '2026', '志願178→88人', '2.0倍'],
  ['tohoku-ao', '東北大学', 'AO入試Ⅱ期（全体）', '2027', '志願1,310人（募集290人）', '4.5倍（募集人員に対する）'],
  ['toyo-sougou', '東洋大学', '基礎学力テスト型入試', '2026', '18,684→4,370人', '4.3倍'],
  ['toyo-sougou', '東洋大学', 'AO型推薦入試／自己推薦入試', '2026', '563→185人／651→273人', '3.0倍／2.4倍'],
  ['doshisha-sougou', '同志社大学', '自己推薦入学試験（全体）', '2026', '志願588→211人', '2.8倍'],
  ['dwc-sougou', '同志社女子大学', 'AO方式 第Ⅱ項（全体）', '2027', '受験175→119人', '1.5倍（実質）'],
  ['dokkyo-sougou', '獨協大学', '自己推薦入試（全体）', '2026', '受験421→244人', '1.7倍（実質）'],
  ['toyama-suisen', '富山大学', '学校推薦型選抜（全体）', '2026', '—', '2.2倍'],
  ['pu-toyama-suisen', '富山県立大学', '学校推薦型選抜（全体）', '2027', '志願262→146人', '1.8倍'],
  ['ishikawa-pu-suisen', '石川県立大学', '学校推薦型選抜（全体）', '2027', '受験25→19人', '1.3倍'],
  ['ishikawa-nu-suisen', '石川県立看護大学', '学校推薦型選抜', '2027', '志願56→30人', '1.9倍'],
  ['komatsu-u-suisen', '公立小松大学', '学校推薦型選抜 地域推薦（全体）', '2027', '志願88→62人', '1.4倍'],
  ['tsuruga-nu-suisen', '敦賀市立看護大学', '学校推薦型選抜', '2026', '志願22→21人', '1.0倍'],
  ['nagoya-suisen', '名古屋大学', '学校推薦型選抜（全体）', '2026', '志願960→369人', '2.6倍'],
  ['ncu-suisen', '名古屋市立大学', '学校推薦型選抜A（全体）／経済学部 推薦B', '2026', '志願205→52人／134→40人', '3.9倍／3.4倍'],
  ['nitech-sougou', '名古屋工業大学', '学校推薦型選抜Ⅰ／Ⅱ（昼間の全体）', '2026', '志願197→63人／127→63人', '3.1倍／2.0倍'],
  ['toyohashi-suisen', '豊橋技術科学大学', '学校推薦型選抜 工業に関する学科など／普通科・理数科など', '2026', '志願43→21人／37→15人', '2.0倍／2.5倍'],
  ['yamanashi-sougou', '山梨大学', '総合型選抜Ⅰ／Ⅱ／学校推薦型選抜Ⅰ（全体）', '2026', '志願68→30人／99→29人／299→139人', '2.3倍／3.4倍／2.2倍'],
  ['yamanashi-ken-sougou', '山梨県立大学', '総合型選抜／学校推薦型選抜（全体）', '2026', '志願67→16人／161→94人', '4.2倍／1.7倍'],
  ['nara-wu-sougou', '奈良女子大学', '探究力入試「Q」（全体）', '2026', '志願124→26人', '4.8倍'],
  ['nanzan-sougou', '南山大学', '資格・検定試験活用型（全体）', '2026', '志願236→136人', '1.7倍'],
  ['jwu-sougou', '日本女子大学', '総合型選抜（全体）', '2026', '志願1,012→447人', '2.3倍'],
  ['nihon-sougou', '日本大学', '総合型選抜 法学部／商学部', '2026', '受験95→34人／232→103人', '2.8倍／2.3倍（実質）'],
  ['nichigei', '日本大学 芸術学部（日藝）', '総合型選抜／公募推薦（全体）', '2026', '受験629→310人／336→139人', '2.0倍／2.4倍（実質）'],
  ['nittai-sougou', '日本体育大学', '総合型選抜 体育学科／健康学科（全方式）', '2026', '受験883→319人／465→190人', '2.9倍／4.3倍（大学公表）'],
  ['suac-suisen', '静岡文化芸術大学', '学校推薦型選抜 公募制（全体）', '2026', '受験236→68人', '3.5倍（実質）'],
  ['nara-u-sougou', '奈良大学', '公募推薦（全体）／AO入試 第1回', '2027', '志願204→183人／102→101人', '1.1倍／1.0倍'],
  ['eiyo-sougou', '女子栄養大学', '総合型選抜 1期／2期（栄養学部）', '2026', '受験167→96人／167→70人', '1.7倍／2.4倍（実質）'],
  ['osaka-dent-sougou', '大阪歯科大学', '学校推薦型 歯学部／看護学部 総合型', '2026', '受験104→56人／35→20人', '1.9倍／1.8倍（実質）'],
  ['gmu-sougou', 'ぐんま未来大学（旧 桐生大学）', '総合型選抜（2学科）', '2026', '受験48→46人', '1.0倍（実質）'],
  ['shukutoku-sougou', '淑徳大学', '総合型選抜（全体）', '2026', '受験877→707人', '1.2倍（実質）'],
  ['kusw-sougou', '関西福祉大学', '総合型選抜 10月期／9月期（4学科）', '2026', '受験244→121人／91→79人', '2.0倍／1.2倍（実質）'],
  ['hiroshima-sougou', '広島大学', '総合型選抜 Ⅰ型／Ⅱ型（全体）', '2026', '志願128→43人／512→129人', '3.0倍／4.0倍'],
  ['onomichi-suisen', '尾道市立大学', '学校推薦型選抜（全体）', '2026', '受験235→97人', '2.4倍'],
  ['fcu-sougou', '福山市立大学', '学校推薦型選抜（全体）', '2026', '志願181→35人', '5.2倍'],
  ['hcu-sougou', '広島市立大学', '総合型選抜／学校推薦型選抜（全体）', '2026', '志願156→38人／148→74人', '4.1倍／2.0倍'],
  ['puh-sougou', '県立広島大学', '総合型選抜／学校推薦型選抜（全体）', '2026', '志願90→22人／524→172人', '4.1倍／3.0倍'],
  ['hyokyo-suisen', '兵庫教育大学', '学校推薦型選抜（全体）', '2026', '受験172→60人', '2.9倍（実質）'],
  ['fukui-suisen', '福井大学', '推薦Ⅰ 工学部（全体）／医学部 看護学科', '2026', '—', '2.3倍／2.4倍（実質）'],
  ['fpu-suisen', '福井県立大学', '学校推薦型選抜（全体）', '2026', '受験217→162人', '1.3倍（実質）'],
  ['fukuoka-suisen', '福岡大学', 'A方式推薦（全体）', '2027', '受験1,854→533人', '3.5倍（実質）'],
  ['fukuoka-edu-suisen', '福岡教育大学', '学校推薦型選抜Ⅰ／Ⅱ（全体）', '2026', '志願229→100人／67→18人', '2.3倍／3.7倍'],
  ['fukushima-sougou', '福島大学', '総合型選抜（全体）', '2027', '志願277→175人', '1.6倍'],
  ['fmu-sougou', '福島県立医科大学', '総合型選抜（医）／学校推薦型選抜（医）', '2026', '志願16→5人／169→55人', '3.2倍／3.1倍'],
  ['fukushima-suisen', '福島大学', '政経学部 推薦Ⅰ A推薦／B推薦', '2027', '受験148→65人／37→27人', '2.3倍／1.4倍（実質）'],
  ['aizu-suisen', '会津大学', '学校推薦型選抜（全体）', '2026', '志願166→96人', '1.7倍'],
  ['hokkai-gakuen-sougou', '北海学園大学', '総合型選抜（全体）', '2026', '志願275→150人', '1.8倍'],
  ['hokudai-frontier', '北海道大学', 'フロンティア入試 TypeⅠ／TypeⅡ', '2026', '志願127→43人／190→63人', '3.0倍／3.0倍'],
  ['matsuyama-sougou', '松山大学', '総合型選抜 Ⅰ期 基礎学力試験型／自己推薦型', '2027', '受験975→294人／128→78人', '3.3倍／1.6倍（実質）'],
  ['musashi-sougou', '武蔵大学', '総合型選抜（4学部の計）', '2026', '志願827→318人', '2.6倍（社会学部2.6倍）'],
  ['musashino-sougou', '武蔵野大学', '総合型選抜Ⅰ期（面接型）／Ⅱ期（基礎学力型）', '2026', '受験1,292→744人／930→307人', '1.7倍／3.0倍（実質）'],
  ['meiji-sougou', '明治大学', '自己推薦特別入試など（学部別）', '2026', '文276→39人、理工150→51人', '2.9〜7.1倍'],
  ['meigaku-fukushi', '明治学院大学 社会福祉学科', '自己推薦AO', '2026', '110→44人', '2.5倍'],
  ['meigaku-kokusai', '明治学院大学 国際学科', '自己推薦AO A方式／B方式', '2026', '15→3人／156→56人', '5.0倍／2.8倍'],
  ['meijo-koubo', '名城大学', '公募制推薦（専願／併願）（全体）', '2027', '受験693→265人／2,225→768人', '2.6倍／2.9倍（実質）'],
  ['yamaguchi-sougou', '山口大学', '総合型選抜／学校推薦型選抜Ⅱ（全体）', '2026', '受験282→115人／434→147人', '2.5倍／3.0倍（実質）'],
  ['shimonoseki-suisen', '下関市立大学', '学校推薦型選抜 全国／地域（全体）', '2027', '志願192→89人／158→99人', '2.2倍／1.6倍'],
  ['yamaguchi-pu-sougou', '山口県立大学', '総合型選抜／学校推薦型選抜（全体）', '2027', '志願156→30人／262→158人', '5.2倍／1.7倍'],
  ['socu-sougou', '山陽小野田市立山口東京理科大学', '総合型選抜Ⅰ（工）／推薦 薬学部 全国枠', '2027', '志願55→19人／159→28人', '2.9倍／5.7倍'],
  ['shunan-u-sougou', '周南公立大学', '総合型選抜／学校推薦型選抜（全体）', '2027', '志願227→41人／397→194人', '5.5倍／2.0倍'],
  ['ynu-sougou', '横浜国立大学', '総合型選抜（全体）', '2026', '受験841→182人', '4.6倍（実質）'],
  ['ycu-sougou', '横浜市立大学', '総合型選抜／学校推薦型選抜（公募制）（全体）', '2026', '志願172→42人／受験272→57人', '4.1倍／4.8倍'],
  ['ycu-kokusai', '横浜市立大学 国際教養学部', '総合型選抜', '2024', '105→27人', '3.9倍'],
  ['rikkyo-sougou', '立教大学', '自由選抜入試（全12学部）', '2026', '2,612→508人', '5.1倍（学部で3.3〜16.1倍）'],
  ['rikkyo-gendai', '立教大学 社会学部', '自由選抜入試（学科別）', '2026', '—', '13.3〜19.9倍'],
  ['rissho-sougou', '立正大学', '探究実践型（前期）／活動評価型（前期）', '2026', '受験717→391人／252→174人', '1.8倍／1.4倍（実質）'],
  ['ritsumei-ao', '立命館大学', 'AO選抜入試（全体）', '2026', '志願1,856→654人', '2.8倍'],
  ['apu-sougou', '立命館アジア太平洋大学（APU）', '活動アピール方式（4月入学・全体）', '2026', '志願890→281人', '3.2倍'],
  ['ryukoku-sougou', '龍谷大学', '総合型選抜 学部独自方式（全体）', '2027', '志願175→71人', '2.5倍'],
  ['waseda-sils-ao', '早稲田大学 国際教養学部', 'AO入試', '2026', '筆記受験668→合格150人', '4.5倍（実質）'],
]), '総合型選抜・推薦の倍率一覧', '大学名の五十音順で、倍率の順位ではありません。割り方（志願者・受験者・募集人員）は大学ごとに違います。')}
<p class="small">「→」の左が志願者数（「受験」とあるものは受験者数）、右が合格者数です。倍率は、大学が倍率を発表していない場合は志願者数÷合格者数で計算し、「実質」とあるものは受験者数÷合格者数です。年度は入学する年度で、2026年度は2025年に行われた入試です。学科・学部ごとの細かい数字は、各大学のページで見られます。</p>
<p>学科・入試ごとの倍率は、大学のページにまとめています。→ <a href="/daigaku/toyo-sougou#c5">東洋大学</a>　<a href="/daigaku/teikyo-sougou#c4">帝京大学</a>　<a href="/daigaku/musashino-sougou#c4">武蔵野大学</a>　<a href="/daigaku/aoyama-jiko#c4">青山学院大学</a>　<a href="/daigaku/chuo-sougou#c4">中央大学</a>　<a href="/daigaku/rissho-sougou#c4">立正大学</a>　<a href="/daigaku/okayama-suisen#c5">岡山大学</a>　<a href="/daigaku/shinshu-suisen#c5">信州大学</a>　<a href="/daigaku/kobe-suisen#c5">神戸大学</a>　<a href="/daigaku/yamaguchi-sougou#c4">山口大学</a>　<a href="/daigaku/iwate-sougou#c4">岩手大学</a>　<a href="/daigaku/ehime-sougou#c4">愛媛大学</a>　<a href="/daigaku/ibaraki-suisen#c5">茨城大学</a>　<a href="/daigaku/gunma-suisen#c5">群馬大学</a>　<a href="/daigaku/dokkyo-sougou#c4">獨協大学</a>　<a href="/daigaku/nanzan-sougou#c4">南山大学</a>　<a href="/daigaku/tsukuba-sougou#c4">筑波大学</a>　<a href="/daigaku/seijo-sougou#c3">成城大学</a>　<a href="/daigaku/kokushikan-sougou#c3">国士舘大学</a>　<a href="/daigaku/nihon-sougou#c4">日本大学</a>　<a href="/daigaku/nodai-sougou#c3">東京農業大学</a>　<a href="/daigaku/tus-sougou#c4">東京理科大学</a>　<a href="/daigaku/nagoya-suisen#c4">名古屋大学</a>　<a href="/daigaku/ynu-sougou#c4">横浜国立大学</a>　<a href="/daigaku/matsuyama-sougou#c3">松山大学</a>　<a href="/daigaku/meijo-koubo#c3">名城大学</a>　<a href="/daigaku/otemon-sougou#c4">追手門学院大学</a>　<a href="/daigaku/kyosan-koubo#c4">京都産業大学</a>　<a href="/daigaku/asia-sougou#c3">亜細亜大学</a>　<a href="/daigaku/doshisha-sougou#c4">同志社大学</a>　<a href="/daigaku/kansai-ao#c5">関西大学</a>　<a href="/daigaku/gakugei-suisen#c2">東京学芸大学</a>　<a href="/daigaku/eikei-sougou#c4">叡啓大学</a>　<a href="/daigaku/hokkai-gakuen-sougou#c3">北海学園大学</a>　<a href="/daigaku/tmu-suisen#c4">東京都立大学</a>　<a href="/daigaku/kagawa-sougou#c4">香川大学</a>　<a href="/daigaku/apu-sougou#c4">立命館アジア太平洋大学（APU）</a>　<a href="/daigaku/dwc-sougou#c4">同志社女子大学</a>　<a href="/daigaku/tsuda-sougou#c4">津田塾大学</a>　<a href="/daigaku/fukuoka-suisen#c3">福岡大学</a>　<a href="/daigaku/kyushu-sougou#c5">九州大学</a>　<a href="/daigaku/kwansei-tankyu#c4">関西学院大学</a>　<a href="/daigaku/hiroshima-sougou#c4">広島大学</a>　<a href="/daigaku/kobegakuin-suisen#c3">神戸学院大学</a>　<a href="/daigaku/obirin-sougou#c4">桜美林大学</a>　<a href="/daigaku/jwu-sougou#c4">日本女子大学</a>　<a href="/daigaku/ycu-sougou#c4">横浜市立大学</a>　<a href="/daigaku/setsunan-sougou#c4">摂南大学</a>　<a href="/daigaku/kokugakuin-kanko#c3">國學院大學</a>　<a href="/daigaku/chukyo-sougou#c3">中京大学</a>　<a href="/daigaku/nichigei#c4">日本大学 芸術学部</a>　<a href="/daigaku/hokudai-frontier#c4">北海道大学</a>　<a href="/daigaku/kanagawa-sougou#c4">神奈川大学</a>　<a href="/daigaku/daito-sougou#c4">大東文化大学</a>　<a href="/daigaku/tachibana-sougou#c5">京都橘大学</a>　<a href="/daigaku/komazawa-jiko#c3">駒澤大学</a>　<a href="/daigaku/aichi-shukutoku-sougou#c5">愛知淑徳大学</a>　<a href="/daigaku/akita-sougou#c4">秋田大学</a>　<a href="/daigaku/aichi-sougou#c3">愛知大学</a>　<a href="/daigaku/kyoto-tokushoku#c3">京都大学</a>　<a href="/daigaku/aichi-gakuin-sougou#c3">愛知学院大学</a>　<a href="/daigaku/ryukoku-sougou#c5">龍谷大学</a>　<a href="/daigaku/swu-sougou#c3">昭和女子大学</a>　<a href="/daigaku/musashi-media#c3">武蔵大学</a>　<a href="/daigaku/ochanomizu-sougou#c5">お茶の水女子大学</a></p>
</section>

<section class="ch" id="c3"><p class="no"><b>03</b></p><h2>倍率が低い＝<br>受かりやすい、ではない。</h2>
<p class="lead">倍率は「何人が出して、何人が受かったか」しか表しません。<mark>誰が出しているか</mark>は、数字に出てきません。</p>
<h3>1. 出願条件で、すでに絞られている</h3>
<p>国際教養大学の総合選抜型は、英検準1級以上などの英語資格か、約1年の留学などが出願の条件です。8.2倍の相手は、全員がその条件を満たした人です。条件の厳しい入試は、倍率が低くても相手が強いことがあります。</p>
<h3>2. 志願者が少なくても、合格者を出さないことがある</h3>
<p>中央大学 商学部の英語運用能力特別入学試験では、会計学科と金融学科で<b>2年続けて合格者が出ていません</b>。ICUの理数探究利用も、2026年度は志願者6人で合格者0人でした。<mark>人数が少ない＝入りやすい、ではなく、基準に届かなければ通さない入試</mark>があります。</p>
<h3>3. 専願の入試は、覚悟のある人が出す</h3>
<p>合格したら必ず入学する専願の入試は、その大学を本気で第一志望にしている人が集まります。併願できる入試と倍率を並べても、同じ重さでは比べられません。</p>
</section>

<section class="ch" id="c4"><p class="no"><b>04</b></p><h2>倍率のほかに、<br>見る数字。</h2>
<p class="lead">入試結果には、倍率より役に立つ数字が載っていることがあります。</p>
${TBL(['見る数字', 'わかること', '例（大学の公表した数字から）'], [
  ['', '書類（1次）を通る割合', 'どこで落ちる入試か', '慶應 法学部 FIT入試 A方式は、2025〜2027年度に書類を通ったのが22〜32%。立教 社会学部の自由選抜は339人が書類で53人に'],
  ['', '合格者と募集人員の差', '枠が実際より広いか', '国際教養大学は募集10名に対し、合格者は3年続けて17名'],
  ['', '年ごとの動き', '倍率が安定しているか', '立教 社会学部 現代文化学科は10.2倍→10.4倍→15.7倍（2024〜2026年度）。帝京 データサイエンス学科は1.6倍→5.3倍（2025→2026年度）'],
  ['', '志願者と受験者の差', '出願しても受けない人の数', '早稲田 国際教養学部のAOは、志願721人のうち筆記を受けたのは668人（2026年度）'],
])}
<p>書類で大半が落ちる入試なら、準備の重心は<b>志望理由書と活動の書き方</b>です。2次で絞る入試なら、<b>小論文や面接</b>に時間を回します。倍率の大小より、<mark>どの段階で落ちる入試なのか</mark>を見るほうが、準備に直結します。</p>
</section>

<section class="ch" id="c5"><p class="no"><b>05</b></p><h2>「受かりやすい入試」の、<br>見つけ方。</h2>
<p class="lead">受かりやすい入試は、倍率の表から見つけるものではありません。<mark>自分の強みが評価され、弱みが問われない入試</mark>が、その人にとって受かりやすい入試です。</p>
<h3>1. 出願できる入試を広げる</h3>
<p>評定や英語資格が足りないと思っていても、条件のない入試はたくさんあります。→ <a href="/hyotei-nashi">評定がなくても受けられる総合型選抜</a>　<a href="/eiken">英検の基準一覧</a></p>
<h3>2. 何で選ぶ入試かを確かめる</h3>
<p>テストで選ぶ型、書類と面接で選ぶ型、課題や探究で選ぶ型があります。自分が戦える型を選びます。</p>
<h3>3. 回数を増やす</h3>
<p>併願できる入試や、帝京大学のように1年に何度も出せる入試を組み合わせると、1回あたりの倍率より合格の機会が増えます。→ <a href="/heigan">併願できる総合型選抜</a></p>
<p>合格率の高い入試の例と、受かりやすい入試の5つの条件は → <a href="/ukariyasui">総合型選抜で受かりやすい大学は？</a></p>
${SHELF('あわせて読む', ['/nanido', '/ukariyasui', '/heigan', '/hyotei-nashi', '/eiken', '/ochitara'])}
</section>`,
    FAQ, gift: '帝京 経済学部 総合型', src: SRC_B, mod: '2026-12-24' });
}

/* ================= /ochitara 総合型選抜に落ちたら ================= */
{
  const FAQ = [
    ['総合型選抜に落ちたら、一般選抜は受けられますか？', '受けられます。総合型選抜で不合格になっても、一般選抜への出願が制限されることはありません。ただし大学入学共通テストを使う入試は、共通テストに出願している必要があります（2027年度の共通テストは2027年1月16日・17日、出願は2026年9月15日〜10月2日でした）。'],
    ['12月からでも出願できる総合型選抜や推薦はありますか？', 'あります。2027年度入試では、立正大学の探究実践型 後期（出願2027年2月17日〜24日）、武蔵野大学の総合型選抜Ⅲ期（通信制のデータサイエンス学科のみ、出願1月18日〜29日）、信州大学 経法学部の学校推薦型選抜Ⅱ（出願12月17日〜22日、共通テストあり）などがあります。'],
    ['同じ大学を、もう一度受けられますか？', '入試によります。帝京大学はⅠ期・Ⅱ期・Ⅲ期の3回出願でき、信州大学の経法・農・繊維学部と岡山大学の経済学部は、共通テストを課さない推薦で不合格になっても、共通テストを課す推薦（Ⅱ）に出願できます（2027年度）。'],
    ['落ちた理由は教えてもらえますか？', '多くの大学は、不合格の理由を個別には伝えていません。国際教養大学の総合選抜型入試のように、不合格者が得点とランクの開示を請求できる入試もあります。'],
  ];
  PAGE4({ url: '/ochitara', H: '総合型選抜に落ちたら、次にやること｜12月からでも出せる入試と、一般選抜への切り替え', card: '総合型選抜に落ちたら、次にやること', crumb: '総合型選抜に落ちたら',
    desc: '総合型選抜に落ちたとき、次に何をすればいいのか。12月以降に出願できる総合型選抜・学校推薦型選抜（立正・武蔵野・信州・京都工芸繊維など）、同じ大学にもう一度出せる入試、一般選抜への切り替え、落ちた理由のふりかえり方を、大学の公式の要項からまとめました。',
    kicker: '不合格のあと', sub: '12月からでも出せる入試と、一般選抜への切り替え', theme: '#5b3cc4', colors: ['#5b3cc4', '#ff9f5a', '#3fd0c9', '#ffd6e8'],
    about: ['総合型選抜', '不合格', '一般選抜'],
    lead: '総合型選抜の結果が出る11月から12月。不合格の通知を見て、頭が真っ白になる人もいます。でも、<mark>入試はまだ終わっていません</mark>。12月以降に出せる入試と、一般選抜への切り替え方を、大学の公式の要項からまとめました。',
    sum: ['総合型選抜に落ちても、<b>12月以降に出願できる総合型・推薦</b>がある（立正 後期は2月出願、武蔵野 Ⅲ期（通信制のみ）は1月出願など）。',
      'まずやるのは、<b>次の締切を一枚に並べる</b>こと。出願は「消印有効」か「必着」かも見る。',
      '<b>共通テストを使う推薦</b>は、共通テストに出願した人だけが出せる。2027年度の共通テストは<b>1月16日・17日</b>。',
      '<b>同じ大学にもう一度出せる</b>入試もある（帝京 Ⅰ〜Ⅲ期、信州・岡山の推薦Ⅰ→Ⅱ）。',
      '落ちた理由は、<b>書類で落ちたのか、試験で落ちたのか</b>で分けてふりかえる。'],
    toc: [['c1', 'まず、3つだけやる'], ['c2', '12月からでも出せる入試'], ['c3', '同じ大学に、もう一度出せることもある'], ['c4', '一般選抜に切り替える'], ['c5', '落ちた理由をふりかえる'], ['faq', 'よくある質問']],
    body: `<section class="ch" id="c1"><p class="no"><b>01</b></p><h2>まず、<br>3つだけやる。</h2>
<p class="lead">不合格がわかった日に、全部を決める必要はありません。<mark>締切を逃さないこと</mark>だけを先に片づけます。</p>
<h3>1. 次の締切を、一枚に並べる</h3>
<p>出願を考えている入試の、出願期間・試験日・合格発表日・入学手続の締切を書き出します。郵送の書類は「消印有効」か「必着」かで、出す日が変わります。</p>
<h3>2. 高校の先生に伝える</h3>
<p>学校推薦型選抜は校長の推薦が要ります。調査書や推薦書の準備に日数がかかるので、次に出す入試を決めたら、すぐに進路の先生に相談します。</p>
<h3>3. 一般選抜の勉強を止めない</h3>
<p>次の総合型・推薦の準備をしながらも、一般選抜の勉強は続けます。年明けの入試は、出願と試験の間が短いからです。</p>
</section>

<section class="ch" id="c2"><p class="no"><b>02</b></p><h2>12月からでも、<br>出せる入試。</h2>
<p class="lead">2027年度入試の要項で確かめた、<mark>12月以降に出願できる総合型選抜・学校推薦型選抜</mark>の例です。</p>
${TBL(['大学', '入試', '出願', '試験・発表'], [
  ['nara-wu-sougou', '奈良女子大学 理・生活環境・工学部', '学校推薦型選抜（共通テストあり）', '12月16日〜23日', '共通テスト＋面接など（学部で違う）'],
  ['shinshu-suisen', '信州大学 経法学部', '学校推薦型選抜Ⅱ（共通テストあり）', '12月17日〜22日（必着）', '合格発表 2月10日'],
  ['musashino-sougou', '武蔵野大学', '総合型選抜Ⅲ期（オンライン面接型・通信制のデータサイエンス学科のみ）', '2027年1月18日〜29日', '試験 2月21日、発表 3月3日'],
  ['hyogo-suisen', '兵庫県立大学 工学部', '学校推薦型選抜（1月出願、共通テストあり）', 'ネット登録 1月18日〜22日', '面接 2月9日、発表 2月10日'],
  ['okayama-suisen', '岡山大学 経済学部', '学校推薦型選抜Ⅱ（共通テストあり）', '1月18日〜22日（必着）', '面接 1月30日、発表 2月10日'],
  ['kit-suisen', '京都工芸繊維大学', '学校推薦型選抜（共通テストあり）', '1月20日〜27日（消印有効）', '面接なし、発表 2月10日'],
  ['shizuoka-suisen', '静岡大学 教育・情報・理・工・農など', '学校推薦型選抜（共通テストを課す、1月出願）', '1月25日〜29日', '試験 2月6日'],
  ['rissho-sougou', '立正大学', '総合型選抜 探究実践型 後期', '2027年2月17日〜24日', '試験 3月6日、発表 3月12日'],
])}
<p class="small">日付は2027年度入試（2026〜2027年実施）の要項によります。学部・学科によって出せる入試が違い、国公立大学の推薦は校長の推薦と、合格したら入学する確約が必要です。出願資格は必ず要項で確かめてください。</p>
<p><mark>「共通テストあり」の推薦に出せるのは、共通テストに出願している人だけ</mark>です。2027年度の共通テストの出願は2026年9月15日〜10月2日でした。</p>
<p>年明けに出願できる入試を締切順に並べた一覧は → <a href="/madamaniau">総合型選抜・推薦は、まだ間に合う？</a></p>
</section>

<section class="ch" id="c3"><p class="no"><b>03</b></p><h2>同じ大学に、<br>もう一度出せることもある。</h2>
<p class="lead">1回落ちたら終わり、とは限りません。<mark>同じ年度のうちに、同じ大学へ出し直せる</mark>入試があります。</p>
${TBL(['大学', 'しくみ（2027年度）'], [
  ['teikyo-sougou', '帝京大学', '総合型選抜はⅠ期・Ⅱ期・Ⅲ期の3回（医学部以外）。Ⅲ期は出願11月24日〜12月7日、試験12月13日。2回目からは検定料が35,000円から20,000円に下がる（1日受験）'],
  ['shinshu-suisen', '信州大学', '経法・農・繊維学部は、推薦Ⅰ（共通テストなし）で不合格でも、同じ学科・コースの推薦Ⅱに出願できる'],
  ['okayama-suisen', '岡山大学', '経済学部は、推薦Ⅰで不合格になった人も推薦Ⅱに出願できる'],
  ['rissho-sougou', '立正大学', '探究実践型は前期・中期・後期の3回'],
])}
<p>反対に、<b>総合型選抜で不合格になったときだけ、国公立大学の学校推薦型選抜に出せる</b>という決まりもあります（横浜市立大学の総合型選抜）。合格すると、ほかの国公立の推薦には出せません。不合格は、次の入試の出願資格になることもあるのです。</p>
<p>総合型と推薦の日程の組み方は → <a href="/ryoho">総合型と推薦は、両方受けられる？</a></p>
</section>

<section class="ch" id="c4"><p class="no"><b>04</b></p><h2>一般選抜に、<br>切り替える。</h2>
<p class="lead">総合型選抜に落ちても、<mark>一般選抜の出願が制限されることはありません</mark>。</p>
<div class="tw"><table class="vs"><thead><tr><th>確かめること</th><th>内容</th></tr></thead><tbody>
<tr><td>共通テスト</td><td>2027年度は2027年1月16日（土）・17日（日）。出願は2026年9月15日〜10月2日で、すでに締め切られている</td></tr>
<tr><td>共通テストを使う推薦</td><td>共通テストに出願していれば、1月出願の国公立の推薦（京都工芸繊維・静岡・岡山・兵庫県立など）も候補になる</td></tr>
<tr><td>私立の一般選抜</td><td>出願は多くが1月。総合型の準備で見つけた志望学部の理由は、そのまま勉強を続ける理由にもなる</td></tr>
</tbody></table></div>
<p>総合型選抜のために書いた志望理由書や、調べた学部の中身は、むだになりません。年明けの推薦や後期の総合型でそのまま使え、入学したあとに何を学ぶかの地図にもなります。</p>
</section>

<section class="ch" id="c5"><p class="no"><b>05</b></p><h2>落ちた理由を、<br>ふりかえる。</h2>
<p class="lead">ふりかえりは、<mark>書類で落ちたのか、試験で落ちたのか</mark>を分けるところから始めます。</p>
<h3>書類で落ちたとき</h3>
<p>書類の段階で大半が落ちる入試は珍しくありません。慶應義塾大学 法学部のFIT入試 A方式は、2025〜2027年度に書類を通ったのが22〜32%、立教大学 社会学部の自由選抜入試は、2026年度に339人が書類で53人まで絞られています。志望理由書の「なぜその大学・学部なのか」が具体的だったかを見直します。→ <a href="/gokui/shibou">志望理由書の極意</a></p>
<h3>試験・面接で落ちたとき</h3>
<p>書類と面接で話した内容がずれていなかったか、小論文の問いにまっすぐ答えたかを思い出して書き出します。国際教養大学の総合選抜型入試のように、<b>不合格者が得点とランクの開示を請求できる</b>入試もあります。開示の制度があるかは、要項で確かめます。</p>
<h3>倍率で自分を責めない</h3>
<p>帝京大学の看護学科は9.6倍、立教大学 社会学部は16.1倍でした（2026年度）。人気の学科では、準備をした人の多くも落ちます。→ <a href="/bairitsu">総合型選抜の倍率一覧</a></p>
${SHELF('あわせて読む', ['/ryoho', '/bairitsu', '/heigan', '/suisen', '/calendar'])}
</section>`,
    FAQ, gift: '立正 経済学部 総合型', src: SRC_O });
}

/* ================= /shakaijin 社会人入試の対策 ================= */
{
  // 大学のデータ（2027年度の要項・入試サイトで確認）。min = 年齢の条件の下限（決まりがなければ 18）、end = 出願の締切
  // [slug, 大学, 学部, min, 条件, 選考, 出願, end, 夜間か通信]
  const D = [
    ['dwc-sougou', '同志社女子大学', '全学部', 23, '2027年4月1日に満23歳以上の女性', '英語・小論文・面接（薬・食物栄養は理科も、演奏は実技）', '1月4日〜13日', '2027-01-13', ''],
    ['tus-sougou', '東京理科大学', '理学部第二部', 18, '大学などに学籍のない社会人（高卒認定などの人は19歳に達すること）', '書類・面接（口頭試問の場合あり）', '1月7日〜12日', '2027-01-12', '夜間'],
    ['keio-tsushin', '慶應義塾大学 通信教育課程', '文・経済・法', 18, '高校を卒業した人など。年齢の上限なし', '書類だけ（志望理由書720字×2と150字）', '1月13日〜2月1日', '2027-02-01', '通信'],
    ['nihon-hou', '日本大学 法学部第二部', '法律学科', 18, '仕事をしていて入学後も働く人（有職者選抜）。または2026年4月1日に満22歳以上の人（社会人選抜）', '書類・小論文・口頭試問か面接', '第2期 1月15日〜29日', '2027-01-29', '夜間'],
    ['musashino-sougou', '武蔵野大学', '薬・看護を除く11学部', 22, '2027年4月1日に22歳以上で、フルタイムで1年以上働いている（いた）人', '書類・面接と口頭試問20分', '1月18日〜29日', '2027-01-29', ''],
    ['', '琉球大学', '工学部', 18, '常勤で3年以上働き、入学後も同じ勤め先で働き続ける人（自営業なども可）', '志願理由書・面接（口頭試問をふくむ）', '1月18日〜22日', '2027-01-22', ''],
    ['', '高知県立大学 夜間主コース', '文化学部 文化学科', 18, '社会人の経験が1年以上ある人（パートや家事も可）。または働きながら学ぶ意思のある人', '小論文・面接', 'B日程 1月25日〜2月3日', '2027-02-03', '夜間'],
    ['', '静岡大学 夜間主コース', '人文社会科学部 経済学科', 18, '1年以上の職歴がある人（主婦・主夫、退職した人も可）、働いていて続ける人、就職が決まっている人', '小論文・面接', '第2期 2月1日〜5日', '2027-02-05', '夜間'],
    ['toyo-sougou', '東洋大学 第2部・イブニングコース', '文・経済・経営・法・社会・国際', 22, '2027年3月31日までに22歳。社会学科だけは23歳以上、または働いている人', '書類・小論文・面接（経営は小論文なし）', '11月9日〜11日（昼は東洋思想文化学科だけで10月2日〜5日）', '2026-11-11', '夜間'],
    ['kagawa-sougou', '香川大学 夜間主コース', '法・経済', 18, '22歳以上で社会人の経験が2年以上の人、働いていて続ける人など', '小論文・面接', '12月7日〜11日', '2026-12-11', '夜間'],
    ['uec-suisen', '電気通信大学 夜間主課程', '先端工学基礎課程', 18, '週25時間以上働く社会人が原則の対象', '総合問題120分（数学・物理・英語など）・面接', '11月2日〜5日', '2026-11-05', '夜間'],
    ['tachibana-sougou', '京都橘大学', '募集する学科は要項で確認', 20, '高校を卒業してから、2年以上の社会生活の経験がある人', '小論文60分・面接15分（書道は実技）', '12月15日〜22日', '2026-12-22', ''],
    ['okayama-suisen', '岡山大学', '法・経済・医（保健学科）・農', 21, '21歳以上で、職歴が3年以上（家事に従事した期間も含む）', '書類・小論文・面接（学部による）。法・経済・農は英語4技能の成績も', '11月4日〜10日', '2026-11-10', ''],
    ['chuo-shou', '中央大学', '商学部', 21, '21歳以上でフルタイムで1年以上働いている（いた）人。または23歳以上', '小論文60分・外国語60分・面接', '10月9日〜16日', '2026-10-16', ''],
    ['seikei-jiko', '成蹊大学', '経済・法・文・理工など', 21, '21歳以上。英語などのスコアが要る学部がある', '学部ごと（レポート、基礎読解力、発表、面接など）', '9月23日〜10月7日', '2026-10-07', ''],
    ['jwu-sougou', '日本女子大学', '文・人間社会など', 22, '学科により22歳以上または25歳以上の女性。外国語の検定スコアが必要', '志望理由書・小論文60分・口述試験', '10月19日〜23日', '2026-10-23', ''],
    ['doshisha-sougou', '同志社大学', 'スポーツ健康科学部', 22, '2005年4月1日以前に生まれ、社会人の経験が3年以上で、トップレベルの競技歴がある人', '志望理由書1,200字・小論文・面接', '9月25日〜10月2日', '2026-10-02', ''],
    ['kanagawa-sougou', '神奈川大学', '全学部（英語英文学科のGECを除く）', 23, '2027年4月1日に満23歳以上', '書類・小論文60分・面接', '10月1日〜8日', '2026-10-08', ''],
    ['rissho-sougou', '立正大学', '全学部', 23, '2027年4月1日に満23歳以上', '小論文60分か事前課題の小論文・面接', '10月22日〜28日', '2026-10-28', ''],
    ['kyoto-wu-sougou', '京都女子大学', '全学部', 23, '2027年4月1日に満23歳以上の女性', '自己推薦書1,200字程度・小論文・面接', '日程は要項で確認', '', ''],
    ['meiji-bun', '明治大学', '文学部（3学科）', 30, '30歳以上', '小論文90分・口頭試問', '10月8日〜14日', '2026-10-14', ''],
  ];
  const N = D.length, NOW = '2026-12-23', OPEN = D.filter(d => d[7] >= NOW).sort((a, b) => a[7] < b[7] ? -1 : 1);
  const uni = d => d[0] ? `<a href="/daigaku/${d[0]}">${d[1]}</a>` : d[1];
  const SRC_S = [
    ['2027年度 社会人特別選抜 入学試験要項（東洋大学）', 'https://www.toyo.ac.jp/nyushi/content/dam/toyowebstyle/admission/admission-data/other-examinations/selected-adult_entry-exam_2027.pdf'],
    ['社会人入試（日本大学）', 'https://www.nihon-u.ac.jp/admission_info/application/general_information/continuing_education/'],
    ['社会人特別選抜（東京理科大学）', 'https://www.tus.ac.jp/admissions/university/list/society/'],
    ['社会人入試（武蔵野大学）', 'https://www.musashino-u.ac.jp/admission/faculty/detail/society.html'],
    ['社会人入試（同志社女子大学）', 'https://www.dwc.doshisha.ac.jp/admissions/exam_information/overview/society'],
    ['令和9年度 社会人選抜 学生募集要項（静岡大学 夜間主コース）', 'https://www.shizuoka.ac.jp/nyushi/guide/boshu/document/09_yoko_shakai.pdf'],
    ['令和9年度 社会人特別選抜 学生募集要項（琉球大学）', 'https://www.u-ryukyu.ac.jp/wp-content/uploads/2026/09/R9syakaijin.pdf'],
    ['令和9年度 文化学科 夜間主コース 学生募集要項（高知県立大学）', 'https://www.u-kochi.ac.jp/uploaded/attachment/11302.pdf'],
    ['慶應義塾大学 通信教育課程 2027年度 正科生学生募集要項', 'https://www.tsushin.keio.ac.jp/assets/pdf/application/application/essentials20261117.pdf'],
    ['慶應義塾大学 通信教育課程 学費', 'https://www.tsushin.keio.ac.jp/admissions/tuition.html'],
    ['2027年度 夜間主コース 社会人選抜 学生募集要項（香川大学）', 'https://www.kagawa-u.ac.jp/files/3917/8243/0936/82fba96ce15731d14c05d8f83cec33fa.pdf'],
    ['2027年度 先端工学基礎課程（夜間主課程）学生募集要項（電気通信大学）', 'https://www.uec.ac.jp/education/undergraduate/admission/special-transfer/pdf/2027yakan.pdf'],
    ['2027年度 社会人選抜 学生募集要項（岡山大学）', 'https://www.okayama-u.ac.jp/user/st/nyushika/2027/pdf/kansuruyoko/2027-035_shakai.pdf'],
    ['2027年度 商学部 社会人入試 入学試験要項（中央大学）', 'https://www.chuo-u.ac.jp/common_d/connect/admission/2027/special/6_1.pdf'],
    ['2027年度 文学部 社会人特別入学試験要項（明治大学）', 'https://www.meiji.ac.jp/exam/reference/6t5h7p00000burkr-att/ts_youkou_27.pdf'],
    ['2027年度 総合型選抜 入学試験要項（成蹊大学）', 'https://www.seikei.ac.jp/university/s-net/pdf/2027_jikosui_kikoku_shakai_Admission_Guidelines_4.pdf'],
    ['社会人入試（日本女子大学）', 'https://www.jwu.ac.jp/unv/admission/exam/worker.html'],
    ['社会人入試（神奈川大学）', 'https://www.kanagawa-u.ac.jp/admissions/faculty/worker/'],
    ['2027年度 特別入試 要項（立正大学）', 'https://secure.nanaop-web.com/ris/special_yoko_2027/'],
    ['2027年度 社会人入試 学生募集要項（京都橘大学）', 'https://www.tachibana-u.ac.jp/admission/pdf/nyushiyoukou_worker.pdf'],
    ['2027年度 スポーツ健康科学部 社会人特別選抜入学試験要項（同志社大学）', 'https://www.doshisha.ac.jp/files/nyugk/page/syakaizin-2027.pdf'],
    ['社会人特別選抜（京都女子大学）', 'https://www.kyoto-wu.ac.jp/nyushi/shakai/rhnb3000000034ym-att/n0oio7000000njcj.pdf'],
  ];
  const FAQ = [
    ['社会人入試とは何ですか？', '大学が、社会人を対象に別枠で行う入試です。「社会人特別選抜」「社会人選抜」とも呼ばれます。年齢や職歴が出願の条件になり、書類・小論文・面接を中心に選びます。募集は若干名の大学が多いです。'],
    ['社会人入試は何歳から受けられますか？', '大学によって違います。2027年度は、岡山大学・中央大学 商学部・成蹊大学が21歳以上、東洋大学の夜間部や武蔵野大学が22歳以上、神奈川大学・立正大学・京都女子大学が満23歳以上、明治大学 文学部が30歳以上です。夜間のコースには、働いていれば年齢の決まりがない入試もあります。'],
    ['社会人入試に評定平均の基準はありますか？', `このページで要項を確かめた${N}大学の社会人入試では、評定平均の基準点は見当たりませんでした。調査書や卒業証明書の提出を求める大学はあります。慶應義塾大学 通信教育課程は、高校卒業から5年以内の人だけ調査書の評定もあわせて見ます。`],
    ['社会人入試は総合型選抜と違うのですか？', '重なっています。中央大学 商学部の要項には、大学入学者選抜実施要項の「総合型選抜」として実施すると書かれています。成蹊大学の社会人特別受験も総合型選抜の一つです。志望理由と面接で見られるところも同じです。'],
    ['働きながら大学に通う方法はありますか？', '夜間のコースか、通信教育課程があります。夜間は、東洋大学、日本大学 法学部第二部、東京理科大学 理学部第二部、静岡大学、香川大学、電気通信大学など。通信は、慶應義塾大学 通信教育課程が書類だけの選考です。神奈川大学の法・経済・人間科学部には、6年かけて卒業する長期履修もあります。'],
    ['社会人入試の対策は、どこから始めればいいですか？', '志望理由書からです。なぜ今、大学で学ぶのか。それが仕事や経験とどうつながるのか。ここが決まると、小論文と面接で話すことも決まります。'],
  ];
  const LN = (t, s) => `<a class="ln" href="https://lin.ee/QtevyPN" target="_blank" rel="noopener">${t}<small>${s}</small></a>`;
  PAGE4({ url: '/shakaijin', H: `社会人入試の対策｜何歳から？志望理由書・小論文・面接と、${N}大学の出願資格・日程【2027年度】`, card: '社会人入試とは', crumb: '社会人入試の対策',
    desc: `社会人入試の対策を、志望理由書・小論文・面接の3つに分けて解説。何歳から出せるか、試験は何か、いつまで出願できるかを、東洋・日本・東京理科・武蔵野・中央・明治など${N}大学の2027年度の要項で確かめて一覧にしました。働きながら通える夜間・通信も。`,
    theme: '#8f2455', colors: ['#8f2455', '#ff8a4c', '#7b3fe4', '#ffb46b'],
    about: ['社会人入試', '社会人特別選抜', '夜間部', '通信教育課程'], src: SRC_S, FAQ, gift: '慶應通信 経済学部', date: '2026-12-15', mod: '2026-12-23',
    note: '各大学の事実は、それぞれの大学が公開している入学試験要項・入試サイトから書いています（2026年12月に確認）。年齢・職歴などの条件は年度で変わるので、出願する年度の要項で必ず確かめてください。このページは受験指導のためにまとめたもので、大学の公式の資料ではありません。',
    hero: `<link rel="stylesheet" href="/hub/shakaijin.css?v=1">
<section class="sj" aria-labelledby="h">
  <h1 id="h"><b>社会人入試</b><span>の対策、やってます</span></h1>
  <ul class="sj-3"><li><a href="#c1-1">志望理由書</a></li><li><a href="#c1-2">小論文</a></li><li><a href="#c1-3">面接</a></li></ul>
  <p class="sj-me"><img src="/favicon.png" alt="" width="52" height="52"><span>1,000人以上の授業をしてきた<br><b>総合型選抜9年選手</b>が教えます</span></p>
  ${LN('LINEで社会人入試の対策を申し込む', '友だち追加のあと「社会人入試」と送ってください')}
</section>
<p class="sj-ld">何歳からでも、大学には入れます。社会人入試で問われるのは、<mark>なぜ今、大学で学ぶのか</mark>。働いてきた時間が、そのまま志望理由書と面接の材料になります。</p>`,
    body: `<section class="ch" id="c1"><p class="no"><b>01</b></p><h2>対策するのは、この3つです</h2>
<p class="lead">社会人入試の試験は、ほとんどが<mark>志望理由書・小論文・面接</mark>の組み合わせです。各大学の要項で、何がどれだけ求められるかを確かめました。</p>
<div class="sj-t" id="c1-1"><h3><i>1</i>志望理由書</h3>
<p>「学び直したい」だけでは足りません。仕事や生活の中で何に引っかかったのか、それを考えるのになぜその学部が要るのか。経歴の説明で終わらせず、<b>経験を問いに変える</b>ところまで書きます。</p>
<dl><div><dt>慶應通信</dt><dd>720字×2と150字</dd></div><div><dt>同志社 スポーツ健康</dt><dd>1,200字</dd></div><div><dt>京都女子</dt><dd>自己推薦書 1,200字程度</dd></div><div><dt>日本女子</dt><dd>400〜1,000字</dd></div></dl>
<a class="sj-a" href="/shakaijin-shibou">社会人入試の志望理由書の書き方</a>　<a class="sj-a" href="/keio-tsushin/shibou">慶應通信の志望理由書の書き方</a></div>
<div class="sj-t" id="c1-2"><h3><i>2</i>小論文</h3>
<p>試験会場で書く大学と、家で書いて送る大学があります。久しぶりに長い文章を書く人は、<b>時間を計って最後まで書く</b>ところから始めます。</p>
<dl><div><dt>明治 文</dt><dd>90分</dd></div><div><dt>東洋・神奈川・京都橘</dt><dd>60分</dd></div><div><dt>中央 商</dt><dd>60分（外国語60分も）</dd></div><div><dt>立正 法</dt><dd>事前課題 1,600字</dd></div></dl></div>
<div class="sj-t" id="c1-3"><h3><i>3</i>面接</h3>
<p>働いてきたことは、面接でいちばん深く聞かれます。志望理由書に書いたことを自分の言葉で説明し、<b>仕事や家庭と両立できるか</b>にも答えられるようにします。</p>
<dl><div><dt>武蔵野</dt><dd>口頭試問をふくめて20分</dd></div><div><dt>京都橘</dt><dd>15分</dd></div><div><dt>成蹊 理工</dt><dd>社会での経験と学びたいことを約10分発表</dd></div><div><dt>東洋 社会</dt><dd>小論文と同じ100点</dd></div></dl>
<a class="sj-a" href="/shakaijin-mensetsu">社会人入試の面接で聞かれること</a>　<a class="sj-a" href="/giho/kincho">面接で緊張しない方法を読む</a></div>
</section>

<section class="ch" id="c2"><p class="no"><b>02</b></p><h2 id="sjo-h">いまから出せる社会人入試</h2>
<p class="lead" id="sjo-p">2027年4月の入学に、<mark>まだ間に合う入試</mark>です。締切の早い順に並べました。</p>
<ol class="sj-o">
${OPEN.map(d => `<li data-end="${d[7]}"><p class="d">${d[6].replace(/^(第.期|.日程) (.*)$/, '$2<small>$1</small>')}</p><div><b>${uni(d)}</b><span>${d[2]}${d[8] ? `<i>${d[8]}</i>` : ''}</span><small>${d[5]}</small></div></li>`).join('\n')}
</ol>
<p class="sj-n">締切は、郵送の必着か消印かが大学で違います。出す前に要項で確かめてください。</p>
<!--cn--><link rel="stylesheet" href="/cn.css?v=2"><section class="cn hot" aria-labelledby="cn-h">
<span class="kd"><span class="kd-t">慶應通信 2027年4月入学<br>出願の期間</span><span class="kd-n" hidden></span><span class="kd-s">受付は2027年1月13日（水）10時から<br>締切は2027年2月1日（月）17時</span></span>
<h2 id="cn-h"><b>慶應通信</b>の志望理由書を<br>1対1で完成まで見ます</h2>
<p>最初にビデオチャットで、志望の動機と経歴、学びたいことを整理します。そのあと構成づくりから添削まで。どこを、なぜ、どう直すかをコメントで返すので、自分の言葉で仕上げられます。下書きがまだ8割まで書けていない人は、申し込む前にココナラで伝えてください。</p>
<dl><div><dt>料金</dt><dd><span class="big">28,000円</span></dd></div><div><dt>対応</dt><dd>文学部・経済学部・法学部</dd></div><div><dt>評価</dt><dd>4.9（16件、2026年12月23日時点）</dd></div><div><dt>お届け</dt><dd>7日が目安。締切まで日がないときは、申し込む前にココナラで相談してください</dd></div><div><dt>教える人</dt><dd>総合型選抜9年選手</dd></div></dl>
<a class="cn-b" href="https://coconala.com/services/2199159" target="_blank" rel="noopener">駆け込みはこちら<small>ココナラの申し込みページへ進みます</small></a>
<script src="/cn.js?v=3" defer></script>
</section><!--/cn-->
</section>

<section class="ch" id="c3"><p class="no"><b>03</b></p><h2>何歳なら、どこに出せる？</h2>
<p class="lead">年齢を押すと、<mark>${N}大学のうち出せるところ</mark>が残ります。年齢は2027年春の入学のときで考えてください。</p>
<div class="sj-f" id="sjf" role="group" aria-label="年齢で絞る"><button type="button" data-a="99" aria-pressed="true">すべて</button><button type="button" data-a="18">18〜19歳</button><button type="button" data-a="20">20歳</button><button type="button" data-a="21">21歳</button><button type="button" data-a="22">22歳</button><button type="button" data-a="23">23〜29歳</button><button type="button" data-a="30">30歳以上</button><button type="button" data-n="1" aria-pressed="false">夜間・通信だけ</button></div>
<p class="sj-c" id="sjc" aria-live="polite"><b>${N}</b>大学</p>
<ul class="sj-l" id="sjl">
${D.map(d => `<li data-m="${d[3]}"${d[8] ? ' data-y="1"' : ''} data-end="${d[7]}"><h3>${uni(d)}${d[8] ? `<i>${d[8]}</i>` : ''}</h3><p class="f">${d[2]}</p><dl><div><dt>条件</dt><dd>${d[4]}</dd></div><div><dt>試験</dt><dd>${d[5]}</dd></div><div><dt>出願</dt><dd class="e">${d[6]}</dd></div></dl></li>`).join('\n')}
</ul>
<p>国公立だけを見たい人は、滋賀・岡山・愛媛・下関市立などもふくめた<a href="/shakaijin-kokkoritsu">国公立大学の社会人入試（12大学）</a>にまとめています。</p>
<p class="sj-n">職歴や卒業からの年数など、年齢のほかにも条件があります。受付が終わった大学の日程は、来年度の目安にしてください。</p>
</section>

<section class="ch" id="c4"><p class="no"><b>04</b></p><h2>社会人入試は、総合型選抜でもあります</h2>
<p class="lead">中央大学 商学部の要項には、社会人入試を<mark>「総合型選抜」として実施する</mark>と書かれています。成蹊大学の社会人特別受験も、総合型選抜の一つです。</p>
<p>点数の競争ではなく、志望理由と、その人がしてきたことを見る入試です。だから対策のしかたも総合型選抜と同じで、違うのは材料です。高校生が部活や探究を書くところに、社会人は仕事や生活を書きます。</p>
<p>募集は若干名の大学が多く、出願者も多くありません。2026年度は、東洋大学の全体で志願者22名・合格者19名、中央大学 商学部で志願者10名・合格者5名、京都女子大学で志願者4名・合格者2名でした。</p>
</section>

<section class="ch" id="c5"><p class="no"><b>05</b></p><h2>準備の順番</h2>
<ol class="sj-s">
<li><b>出せる大学を決める</b><span>年齢と職歴の条件、夜間か昼か、英語のスコアが要るかを要項で見ます。</span></li>
<li><b>書類を頼む</b><span>高校の調査書か卒業証明書、勤め先の在職証明書など。発行に時間がかかるものから先に。</span></li>
<li><b>志望理由書を書く</b><span>いちばん時間がかかります。ここが固まると、小論文と面接の軸も決まります。</span></li>
<li><b>小論文と面接を練習する</b><span>時間を計って書き、声に出して答えます。書いたものを人に見せて直します。</span></li>
</ol>
<h3>働きながら通うなら</h3>
<p>夜間のコースは、電気通信大学の夜間主課程だと平日17時50分〜21時と土曜の授業です。通信なら<a href="/daigaku/keio-tsushin">慶應義塾大学 通信教育課程</a>があり、初年度の学費は230,000円。神奈川大学の法・経済・人間科学部には、6年かけて卒業する長期履修もあります。</p>
</section>

<section class="sj sj-b" aria-labelledby="sjb-h">
  <h2 id="sjb-h">社会人入試の指導は<br>1対1です</h2>
  <ol><li>LINEで友だち追加</li><li>「社会人入試」と送る</li><li>日程と料金をご案内</li></ol>
  ${LN('LINEで社会人入試の対策を申し込む', '指導は有料です。料金はLINEでお答えします')}
</section>

<section class="ch">${SHELF('あわせて読む', ['/daigaku/keio-tsushin', '/hyotei-nashi', '/jisseki-nashi', '/sogo'])}</section>
<script>(function(){
var t=new Date(Date.now()+324e5).toISOString().slice(0,10),q=function(s){return[].slice.call(document.querySelectorAll(s))};
var o=q('.sj-o li'),live=0;o.forEach(function(l){if(l.dataset.end<t)l.classList.add('x');else live++});
if(!live){document.getElementById('sjo-h').textContent='冬に出願できた社会人入試';document.getElementById('sjo-p').textContent='2027年4月入学の受付は終わりました。来年度の日程の目安にしてください。'}
q('.sj-l li').forEach(function(l){if(l.dataset.end&&l.dataset.end<t){l.classList.add('x')}});
var a=99,n=0,f=document.getElementById('sjf');
f.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
if(b.dataset.n){n=n?0:1;b.setAttribute('aria-pressed',!!n)}else{a=+b.dataset.a;q('#sjf [data-a]').forEach(function(x){x.setAttribute('aria-pressed',x===b)})}
var c=0;q('.sj-l li').forEach(function(l){var ok=+l.dataset.m<=a&&(!n||l.dataset.y);l.hidden=!ok;if(ok)c++});
document.getElementById('sjc').innerHTML='<b>'+c+'</b>大学'});
})()</script>` });
}

const SRC_K = [
[
"東京学芸大学 2027年度 入学者選抜要項",
"https://www.u-gakugei.ac.jp/nyushi/upload/2027_tgu_nyusen_colored.pdf"
],
[
"東京学芸大学 2027年度 学校推薦型選抜 学生募集要項",
"https://www.u-gakugei.ac.jp/nyushi/upload/2027_tgu_suisen_appguide.pdf"
],
[
"東京学芸大学 2027年度 総合型選抜 学生募集要項",
"https://www.u-gakugei.ac.jp/nyushi/upload/2027_tgu_sougou_appguide.pdf"
],
[
"2027年度 学校推薦型選抜 学生募集要項（群馬大学）",
"https://www.gunma-u.ac.jp/wp-content/uploads/2026/09/2027suisen.pdf"
],
[
"2027年度 学校推薦型選抜 学生募集要項（兵庫県立大学）",
"https://www.u-hyogo.ac.jp/hyogoon/s_bosyuyoukou2027.pdf"
],
[
"2027年度 入学者選抜方法等（兵庫県立大学）",
"https://www.u-hyogo.ac.jp/hyogoon/senbatu2027.pdf"
],
[
"令和9年度 学校推薦型選抜 学生募集要項（茨城大学）",
"https://www.ibaraki.ac.jp/admission/uploads/2026/09/suisen2027.pdf"
],
[
"令和9年度 入学者選抜要項（茨城大学）",
"https://www.ibaraki.ac.jp/admission/uploads/2026/08/R9senbatuyoko.pdf"
],
[
"令和9年度 学校推薦型選抜 学生募集要項（京都工芸繊維大学）",
"https://ac.web.kit.ac.jp/02/nyushi/yoko/gakubu/R09_suisen_yoko.pdf"
],
[
"2026年度入試情報（京都工芸繊維大学）",
"https://ac.web.kit.ac.jp/02/nyushi/gakubu/2026nyushijoho.pdf"
],
[
"2027年度 学校推薦型選抜 学生募集要項（北九州市立大学）",
"https://www.kitakyu-u.ac.jp/uploads/01e1d44210d3cd9c36fa2bb273c92396.pdf"
],
[
"2027年度 学校推薦型選抜 推薦要件の変更（北九州市立大学、2025年12月17日）",
"https://www.kitakyu-u.ac.jp/uploads/bfbddd931c263373b21366a8ce3acd11_2.pdf"
],
[
"2026年度 入試結果（北九州市立大学）",
"https://www.kitakyu-u.ac.jp/uploads/a3e2b81c564d9259435407810c669cba.pdf"
],
[
"令和9年度 経営学部 学校推薦型選抜 学生募集要項（神戸大学）",
"https://b.kobe-u.ac.jp/wp-jp/wp-content/uploads/files/R9_SBA_Recommendation_Procedure.pdf"
],
[
"令和9年度 国際人間科学部 学校推薦型選抜（グローバル文化学科）学生募集要項（神戸大学）",
"https://www.fgh.kobe-u.ac.jp/system/files/2026-06/admission_2027_sogosuisen.pdf"
],
[
"令和9年度 システム情報学部 学校推薦型選抜（女子枠）学生募集要項",
"https://www.csi.kobe-u.ac.jp/exam/department/2026/files/r9_yoko_gakkosuisen.pdf"
],
[
"令和9年度 医学部保健学科 作業療法学専攻 学校推薦型選抜 学生募集要項（神戸大学）",
"https://www.ams.kobe-u.ac.jp/applicant/img/R9_OT_recommendation.pdf"
],
[
"2027年度「志」特別選抜 学生募集要項（神戸大学）",
"https://www.office.kobe-u.ac.jp/stdnt-examinavi/wp-content/uploads/2026/06/2027kokorozashi_bosyuyoukou.pdf"
],
[
"名古屋大学 令和9年度 学校推薦型選抜 学生募集要項",
"https://www.nagoya-u.ac.jp/admissions/exam/upload/R9_application_guide_sui.pdf"
],
[
"名古屋大学 令和9年度 入学者選抜要項",
"https://www.nagoya-u.ac.jp/admissions/exam/upload/r9_senbatsuyoko.pdf"
],
[
"令和9年度 学校推薦型選抜 学生募集要項（岡山大学）",
"https://www.okayama-u.ac.jp/user/st/nyushika/2027/pdf/bosyuyoko/suisen2027.pdf"
],
[
"大阪公立大学 2027年度 学校推薦型選抜 学生募集要項（リンクは入試情報のトップ）",
"https://www.omu.ac.jp/admissions/"
],
[
"大阪公立大学 2027年度 工学部 総合型選抜 学生募集要項（リンクは入試情報のトップ）",
"https://www.omu.ac.jp/admissions/"
],
[
"令和9年度 学生募集要項 総合型選抜・学校推薦型選抜（信州大学）",
"https://www.shinshu-u.ac.jp/ad_portal/selection/uploads/R09gakuseiboshuyoko_sougousuisen.pdf"
],
[
"令和9年度 入学者選抜要項（信州大学）",
"https://www.shinshu-u.ac.jp/ad_portal/selection/uploads/R09senbatsuyoukou.pdf"
],
[
"令和9年度 学校推薦型選抜 学生募集要項（静岡大学）",
"https://www.shizuoka.ac.jp/nyushi/guide/boshu/document/09_yoko_suisen_3.pdf"
],
[
"東京都立大学 令和9年度 一般推薦入試 学生募集要項",
"https://www.tmu.ac.jp/assets/files/download/entrance/guide/2026/2027_sis_bosyuuyoukou.pdf"
],
[
"東京都立大学 令和9年度 入学者選抜要項",
"https://www.tmu.ac.jp/assets/files/download/entrance/guide/2026/2027_is_sennbatsuyoukou.pdf"
],
[
"東京外国語大学 2027年度 学校推薦型選抜 学生募集要項",
"https://www.tufs.ac.jp/documents/admission/exam/01_2027_suisen_yoko_rev.pdf"
]
];
const SRC_U = [
  ['2026年度入試結果（帝京大学）', 'https://www.teikyo-u.ac.jp/application/files/2517/8027/6619/nyushikekka_2026.pdf'],
  ['2025年度入試結果（帝京大学）', 'https://www.teikyo-u.ac.jp/application/files/7617/4882/6534/nyushikekka_2025.pdf'],
  ['入学試験要項2027（帝京大学・帝京大学短期大学）', 'https://www.teikyo-u.ac.jp/application/files/4017/8409/4615/01_2027.pdf'],
  ['2026年度 入試結果（東洋大学）', 'https://www.toyo.ac.jp/nyushi/content/dam/toyowebstyle/admission/past-exam/toyo2026-nyushikekka.pdf'],
  ['入試実績（2026年度）（国際教養大学）', 'https://web.aiu.ac.jp/wp-content/uploads/2026/09/2026_ug.pdf'],
  ['2026年度 学生募集要項（特別選抜試験）（国際教養大学）', 'https://admission.aiu.ac.jp/wp/wp-content/uploads/2025/07/2026-Special-Selection_Boshuyoko.pdf'],
  ['国際教養学部 入試データ（早稲田大学）', 'https://www.waseda.jp/fire/sils/applicants/data/'],
  ['2027年度 AO入学試験要項（4月入学・国内選考）（早稲田大学）', 'https://www.waseda.jp/fire/sils/assets/uploads/2026/06/2027_SILS_ApplicationGuide_Domestic.pdf'],
  ['総合型選抜（立正大学入試サイト）', 'https://admissions.ris.ac.jp/examination/undergraduate/sogo/index.html'],
  ['2027年度 商学部 外国語能力特別入学試験 入学試験要項（中央大学）', 'https://www.chuo-u.ac.jp/common_d/connect/admission/2027/special/5_1.pdf'],
];

/* ================= /ukariyasui 総合型選抜で受かりやすい大学は？ ================= */
{
  const FAQ = [
    ['総合型選抜で受かりやすい大学はどこですか？', 'どの大学が受かりやすいかを一つに決める公式の数字はありません。大学が公表しているのは志願者数・受験者数・合格者数です。たとえば帝京大学の2026年度の総合型選抜では、視能矯正学科は受けた人の72%、法律学科は60%が合格しました。ただし学科や年で大きく変わり、出願条件や志願者の層も違うので、数字だけで決めないことが大切です。'],
    ['合格率とは何ですか？', '受験者（または志願者）のうち、合格した人の割合です。倍率の逆数で、倍率2倍なら合格率は50%です。このページでは、大学が受験者数を出している場合は受験者で、出していない場合は志願者で計算しています。'],
    ['受かりやすい大学ランキングはありますか？', 'このページでは順位をつけていません。合格率は学科・年度・数え方で大きく変わり、出願条件や専願かどうかも違うので、同じ物差しで並べられないからです。'],
    ['受かりやすい入試を探すには、どうすればいいですか？', '募集人員が大きい、評定や資格の条件がない、併願できる・1年に何度も出せる、自分の得意なもので選んでくれる、という条件を満たす入試を探します。そのうえで、学びたい学科かどうかを最後に必ず確かめます。'],
  ];
  const pct = (a, b) => Math.round(b / a * 100) + '%';
  PAGE4({ url: '/ukariyasui', H: '総合型選抜で受かりやすい大学は？｜公式の合格率と、「受かりやすい入試」の5つの条件', card: '総合型選抜で受かりやすい大学は？', crumb: '受かりやすい大学は？',
    desc: '総合型選抜で受かりやすい大学はどこか。大学が公表した入試結果から合格率の高い入試を並べ（帝京・東洋など）、募集人員・出願条件・併願・回数・選び方の「受かりやすい入試の5つの条件」と、受かりやすさで選ぶときの落とし穴をまとめました。順位はつけていません。',
    kicker: '倍率と入試結果', sub: '公式の合格率と、「受かりやすい入試」の5つの条件', theme: '#e0457b', colors: ['#e0457b', '#ffd36b', '#4f6bff', '#8ff0d4'], date: '2026-12-15',
    about: ['総合型選抜', '合格率', '倍率'],
    lead: '「総合型選抜で、受かりやすい大学はどこ？」。いちばん多く検索されている問いの一つです。答えを先に言うと、<mark>どこでも受かりやすい大学はありませんが、受かりやすい入試の条件はあります</mark>。大学が公表した入試結果の数字と、要項の決まりから整理しました。順位はつけていません。',
    sum: ['「受かりやすい大学」を決める公式の数字はない。大学が出すのは<b>志願者・受験者・合格者の人数</b>。',
      '公式の入試結果では、<b>受けた人の半分以上が合格した学科</b>もある（帝京大学 視能矯正学科72%、法律学科60%、2026年度）。',
      '受かりやすい入試の条件は5つ。<b>募集が大きい、条件がない、何度も出せる、得意で選ばれる、合格者が募集より多い</b>。',
      '合格率は<b>1年で大きく動く</b>。人数の少ない学科は、1人の差で数字が変わる。',
      '最後は<b>学びたい学科か</b>で決める。そうでないと、志望理由書が書けない。'],
    toc: [['c1', '「受かりやすい」は、何で測る？'], ['c2', '公式の数字で見る、合格率の高い入試'], ['c3', '受かりやすい入試の、5つの条件'], ['c4', '「受かりやすさ」で選ぶときの落とし穴'], ['c5', '自分にとっての「受かりやすい」を探す'], ['faq', 'よくある質問']],
    body: `<section class="ch" id="c1"><p class="no"><b>01</b></p><h2>「受かりやすい」は、<br>何で測る？</h2>
<p class="lead">受かりやすさを表す数字は2つあります。どちらも、大学が公表した人数から計算します。</p>
<div class="tw"><table class="vs"><thead><tr><th>数字</th><th>計算</th><th>読み方</th></tr></thead><tbody>
<tr><td>倍率</td><td>受験者数（または志願者数）÷ 合格者数</td><td>何人に1人が受かるか。2倍なら2人に1人</td></tr>
<tr><td>合格率</td><td>合格者数 ÷ 受験者数（または志願者数）</td><td>受けた人のうち何%が受かるか。倍率2倍なら50%</td></tr>
</tbody></table></div>
<p>倍率の数え方のちがいは → <a href="/bairitsu">総合型選抜の倍率一覧</a>。このページでは、より直感的な<mark>合格率</mark>で見ていきます。</p>
</section>

<section class="ch" id="c2"><p class="no"><b>02</b></p><h2>公式の数字で見る、<br>合格率の高い入試。</h2>
<p class="lead">大学が公表した入試結果から、<mark>受けた人（または出した人）の半分以上が合格した入試</mark>の例です。順位ではなく、大学・学科の順に並べています。</p>
${TBL(['大学', '学科・入試', '年度', '人数', '合格率'], [
  ['teikyo-sougou', '帝京大学', '経済学部 国際経済学科（総合型）', '2026', '受験185→合格122人', pct(185, 122)],
  ['teikyo-sougou', '帝京大学', '経済学部 地域経済学科（総合型）', '2026', '受験130→合格83人', pct(130, 83)],
  ['teikyo-sougou', '帝京大学', '法学部 法律学科（総合型）', '2026', '受験347→合格209人', pct(347, 209)],
  ['teikyo-sougou', '帝京大学', '法学部 政治学科（総合型）', '2026', '受験176→合格98人', pct(176, 98)],
  ['teikyo-sougou', '帝京大学', '外国語学部 国際日本学科（総合型）', '2026', '受験62→合格39人', pct(62, 39)],
  ['teikyo-sougou', '帝京大学', '医療技術学部 視能矯正学科（総合型）', '2026', '受験222→合格159人', pct(222, 159)],
  ['teikyo-sougou', '帝京大学', '医療技術学部 柔道整復学科（総合型）', '2026', '受験100→合格68人', pct(100, 68)],
  ['toyo-sougou', '東洋大学', '基礎学力テスト型 第2部（6学部）', '2026', '志願369→合格279人', pct(369, 279)],
  ['toyo-sougou', '東洋大学', '自己推薦 福祉社会デザイン学部 人間環境デザイン学科', '2026', '志願42→合格30人', pct(42, 30)],
  ['toyo-sougou', '東洋大学', '自己推薦 福祉社会デザイン学部 社会福祉学科', '2026', '志願78→合格42人', pct(78, 42)],
])}
<p class="small">帝京大学は合格者数÷受験者数、東洋大学は受験者数が公表されていないため志願者数で計算しました。年度は入学する年度で、2026年度は2025年に行われた入試です。</p>
<p>同じ学科でも、年によって数字は動きます。帝京大学の視能矯正学科は、2025年度は倍率2.3倍（合格率およそ43%）、2026年度は1.4倍（72%）でした。<mark>去年の合格率は、今年の合格率ではありません</mark>。</p>
</section>

<section class="ch" id="c3"><p class="no"><b>03</b>5 CONDITIONS</p><h2>受かりやすい入試の、<br>5つの条件。</h2>
<p class="lead">合格率の数字は毎年動きます。動きにくいのは、<mark>入試のしくみ</mark>のほうです。</p>
${TBL(['条件', 'なぜ受かりやすいか', '例（要項・入試結果から）'], [
  ['', '1. 募集が大きい', '合格者の数そのものが多い', '帝京大学 経済学科・経営学科は総合型の募集が各137名（2027年度）。東洋大学の基礎学力テスト型は2026年度に4,370人が合格'],
  ['', '2. 評定や資格の条件がない', '出せる人が多く、評定で門前払いされない', '帝京大学は評定を出願基準にしていない（2027年度）。→ <a href="/hyotei-nashi">評定がなくても受けられる総合型選抜</a>'],
  ['', '3. 併願できる・何度も出せる', '1回の結果に賭けなくていい', '帝京大学はⅠ期・Ⅱ期・Ⅲ期の3回、立正大学の探究実践型は前期・中期・後期。→ <a href="/heigan">併願できる総合型選抜</a>'],
  ['', '4. 自分の得意で選ばれる', '苦手なもので比べられない', 'テストで選ぶ型（東洋大学 基礎学力テスト型）、書類と面接で選ぶ型、課題や探究で選ぶ型がある'],
  ['', '5. 合格者が募集人員より多い', '枠が見た目より広い', '国際教養大学は募集10名に合格17名、早稲田大学 国際教養学部のAOは募集100名に合格150名（2026年度）'],
])}
</section>

<section class="ch" id="c4"><p class="no"><b>04</b></p><h2>「受かりやすさ」で<br>選ぶときの落とし穴。</h2>
<p class="lead">合格率の高さだけで出願先を決めると、かえって受からなくなることがあります。</p>
<h3>1. 学びたくない学科だと、志望理由書が書けない</h3>
<p>総合型選抜は「なぜこの学科なのか」を書類と面接で問われる入試です。合格率で選んだ学科では、その理由が薄くなります。→ <a href="/gokui/shibou">志望理由書の極意</a></p>
<h3>2. 合格者がいても、基準に届かなければ通らない</h3>
<p>中央大学 商学部の英語運用能力特別入学試験では、会計学科と金融学科で2年続けて合格者が出ていません。志願者が少ない＝入りやすい、ではありません。</p>
<h3>3. 専願の入試は、合格したら行くしかない</h3>
<p>専願の入試に受かると、ほかの入試は受けられなくなります。「受かりやすいから」で専願に出すのは、いちばん後悔しやすい選び方です。</p>
</section>

<section class="ch" id="c5"><p class="no"><b>05</b></p><h2>自分にとっての<br>「受かりやすい」を探す。</h2>
<p class="lead">受かりやすい入試は、人によって違います。<mark>自分の強みで勝負でき、弱みが問われない入試</mark>が、その人にとっての受かりやすい入試です。</p>
<h3>1. 学びたい学部・学科を、先に決める</h3>
<p>決まっていなければ、学部の中身から調べます。→ <a href="/shindan">学部診断</a></p>
<h3>2. その学科がある大学の、入試のしくみを並べる</h3>
<p>募集人員、評定や資格の条件、専願か併願か、何で選ぶか、何回出せるかを表にします。→ <a href="/kiji?c=daigaku">大学別の攻略法</a></p>
<h3>3. 最後に、去年の数字を見る</h3>
<p>合格率や倍率は、しくみを比べたあとの参考にします。→ <a href="/bairitsu">総合型選抜の倍率一覧</a></p>
${SHELF('あわせて読む', ['/nanido', '/bairitsu', '/hyotei-nashi', '/heigan', '/ochitara', '/sogo'])}
</section>`,
    FAQ, gift: '帝京 経済学部 総合型', src: SRC_U });
}

/* ================= /kyotsu-suisen 共通テストありの推薦・なしの推薦 ================= */
{
  const FAQ = [
    ['国公立大学の推薦に、共通テストは必要ですか？', '大学・学部によります。茨城大学・北九州市立大学・東京学芸大学・東京外国語大学の推薦は共通テストを課しません。京都工芸繊維大学の推薦はすべて課し、名古屋大学は文学部以外で課します。岡山大学や信州大学のように、課さない「Ⅰ」と課す「Ⅱ」を分けている大学もあります（2027年度）。'],
    ['共通テストありの推薦は、いつ合格がわかりますか？', '多くは2月10日です（京都工芸繊維大学・名古屋大学・神戸大学・岡山大学Ⅱ・信州大学Ⅱ・群馬大学など、2027年度）。共通テストを課さない推薦は、12月に合格が決まるものが多くあります。'],
    ['共通テストに出願していなくても、共通テストありの推薦に出せますか？', '出せません。共通テストを課す推薦は、共通テストを受けていることが前提です。2027年度入試の共通テストの出願期間は2026年9月15日〜10月2日、試験は2027年1月16日・17日でした。'],
    ['共通テストなしの推薦で落ちたら、ありの推薦に出せますか？', '大学によっては出せます。岡山大学の経済学部は、推薦Ⅰで不合格になった人も推薦Ⅱに出願でき、信州大学の経法・農・繊維学部も、Ⅰで不合格なら同じ学科・コースのⅡに出願できます（2027年度）。'],
  ];
  PAGE4({ url: '/kyotsu-suisen', mod: '2026-12-24', H: '共通テストありの推薦・なしの推薦｜国公立大学の学校推薦型選抜14大学の一覧と、日程・準備のちがい', card: '共通テストありの推薦、なしの推薦', crumb: '共通テストありの推薦',
    desc: '国公立大学の学校推薦型選抜は、大学入学共通テストを課すかどうかで日程も準備も変わります。名古屋・神戸・岡山・信州・静岡・京都工芸繊維など14大学の「共通テストあり・なし」を2027年度の募集要項から一覧にし、合格発表の時期、出願の時期、点数の使われ方をまとめました。',
    kicker: '学校推薦型選抜', sub: '国公立14大学の一覧と、日程・準備のちがい', theme: '#1f8a70', colors: ['#1f8a70', '#ffd36b', '#5a6cff', '#ff9bb8'], date: '2026-12-15',
    about: ['学校推薦型選抜', '大学入学共通テスト', '国公立大学'],
    lead: '国公立大学の推薦には、<b>共通テストを受けなくていい推薦</b>と、<b>共通テストの点で合否が決まる推薦</b>があります。茨城大学・東京学芸大学・東京外国語大学の推薦は課さず、京都工芸繊維大学の推薦はすべて課します（2027年度入試）。どちらかで、<mark>合格がわかる時期も、夏から何を勉強するかも変わります</mark>。2027年度の募集要項から、14大学を一覧にしました。',
    sum: ['国公立の推薦は<b>共通テストを課すか課さないか</b>で分かれる。同じ大学の中でも学部で違う。',
      '共通テストなしは<b>12月</b>、ありは多くが<b>2月10日</b>に合格が決まる（2027年度）。',
      'ありの推薦には、<b>共通テストのあと1月に出願</b>するもの（京都工芸繊維・名古屋・静岡など）と、11月に出願するもの（神戸・群馬など）がある。',
      'ありの推薦に出すには<b>共通テストの出願</b>が必要（2027年度は2026年9月15日〜10月2日）。指定科目を受けていないと合格できない。',
      '岡山・信州のように、<b>なしで落ちても、ありに出し直せる</b>大学がある。'],
    toc: [['c1', 'あり・なしで、何が変わる？'], ['c2', '国公立14大学の一覧'], ['c3', 'ありの推薦の、点数の使われ方'], ['c4', 'なしで落ちても、ありがある'], ['c5', 'どちらを目指すか'], ['faq', 'よくある質問']],
    body: `<section class="ch" id="c1"><p class="no"><b>01</b></p><h2>あり・なしで、<br>何が変わる？</h2>
<p class="lead">同じ「学校推薦型選抜」でも、共通テストを課すかどうかで、<mark>入試の性格がまるで違います</mark>。</p>
<div class="tw"><table class="vs"><thead><tr><th></th><th>共通テストなし</th><th>共通テストあり</th></tr></thead><tbody>
<tr><td>合否を決めるもの</td><td>書類・小論文・面接・口頭試問など</td><td>共通テスト＋書類（面接をする大学もある）</td></tr>
<tr><td>合格がわかる時期</td><td>12月が多い</td><td>2月10日が多い</td></tr>
<tr><td>出願の時期</td><td>11月</td><td>11月、または共通テストのあとの1月</td></tr>
<tr><td>夏からの勉強</td><td>小論文・面接・志望理由書</td><td>共通テストの勉強が中心。書類も手を抜けない</td></tr>
</tbody></table></div>
<p>推薦そのものの仕組みは → <a href="/suisen">学校推薦型選抜とは</a></p>
</section>

<section class="ch" id="c2"><p class="no"><b>02</b></p><h2>国公立14大学の、<br>一覧。</h2>
<p class="lead">このサイトの大学別ページで、2027年度の募集要項から確かめた内容です。</p>
${TBL(['大学', '共通テストなし', '共通テストあり'], [
  ['ibaraki-suisen', '茨城大学', 'すべて（5学部・293人）', '—'],
  ['gunma-suisen', '群馬大学', '情報・理工・共同教育（数学専攻以外）。発表12月7日', '医学部、共同教育学部 数学専攻。発表2月10日'],
  ['nagoya-suisen', '名古屋大学', '文学部。発表12月9日', 'ほかの全学部。出願1月19日〜22日、発表2月10日'],
  ['kit-suisen', '京都工芸繊維大学', '—', 'すべて。面接なし。出願1月20日〜27日、発表2月10日'],
  ['kobe-suisen', '神戸大学', '—（「志」特別選抜は総合型で、共通テストなし）', '確認できた経済・経営・グローバル文化・システム情報（女子枠）・作業療法。発表2月10日'],
  ['okayama-suisen', '岡山大学', 'Ⅰ：教育・経済・理（生物）・工・農。発表12月21日', 'Ⅱ：教育・経済・歯。発表2月10日'],
  ['omu-suisen', '大阪公立大学', '環境社会システム・教育福祉・工学部 応用化学。発表12月4日', '経済・商・心理など。経済・心理は2月9日に合格決定'],
  ['kitakyu-suisen', '北九州市立大学', 'すべて（453人）', '—'],
  ['shinshu-suisen', '信州大学', 'Ⅰ：教育・経法・工・農・繊維。発表12月3日', 'Ⅱ：教育・理（数学）・医（保健）・経法・農・繊維。発表2月10日'],
  ['shizuoka-suisen', '静岡大学', '教育学部の17人だけ', '302人。人文社会は11月出願、ほかは1月25日〜29日出願'],
  ['gakugei-suisen', '東京学芸大学', 'すべて（推薦134名）', '—'],
  ['tufs-suisen', '東京外国語大学', 'すべて（共通テスト免除）', '—'],
  ['tmu-suisen', '東京都立大学', '多くの学科。発表12月14日', '人間社会学科（発表2月10日）。人文・看護などは受験が必要だが点数は使わない'],
  ['hyogo-suisen', '兵庫県立大学', 'ほとんどの学部（11月出願）', '工学部の1月出願（ネット登録1月18日〜22日）。発表2月10日'],
])}
<p class="small">並びは順位ではありません。学部・学科ごとの条件（評定、1校から推薦できる人数、科目）は、各大学のページと募集要項で確かめてください。</p>
</section>

<section class="ch" id="c3"><p class="no"><b>03</b></p><h2>ありの推薦の、<br>点数の使われ方。</h2>
<p class="lead">「共通テストあり」でも、<mark>点数の重さは大学によって大きく違います</mark>。</p>
${TBL(['大学', '共通テストの使われ方（2027年度）'], [
  ['kobe-suisen', '神戸大学 経済学部', '共通テスト1000点＋書類240点。面接の記載なし'],
  ['kobe-suisen', '神戸大学 経営学部', '共通テスト950点＋書類100点。共通テストがほぼすべて'],
  ['kit-suisen', '京都工芸繊維大学', '面接・小論文なし。共通テストと出願書類（志望理由書・推薦書・調査書）で判定'],
  ['nagoya-suisen', '名古屋大学（文学部以外）', '共通テストと書類で1次、2月8日に面接などの2次'],
  ['shinshu-suisen', '信州大学Ⅱ', '共通テストと面接・書類。指定の科目を受けていないと合格にならない'],
  ['tmu-suisen', '東京都立大学 人文学科・看護学科など', '共通テストの受験が必要だが、点数は合否に使わない'],
])}
<p>出願する前に、<b>何教科何科目が必要か</b>と、<b>共通テストと書類・面接の配点</b>を要項で確かめます。共通テストに出願していなければ、ありの推薦には出せません（2027年度入試の出願は2026年9月15日〜10月2日でした）。</p>
</section>

<section class="ch" id="c4"><p class="no"><b>04</b></p><h2>なしで落ちても、<br>ありがある。</h2>
<p class="lead">共通テストなしの推薦は12月、ありの推薦は2月に決まります。この時間差で、<mark>同じ大学にもう一度挑める</mark>ことがあります。</p>
<ul class="pts">
<li><b>岡山大学</b>：経済学部は、推薦Ⅰで不合格になった人も推薦Ⅱに出願できる（2027年度）。</li>
<li><b>信州大学</b>：経法・農・繊維学部は、推薦Ⅰで不合格でも、同じ学科・コースの推薦Ⅱに出願できる。経法学部のⅡは出願が12月17日〜22日で、Ⅰの結果（12月3日）を見てから出せる。</li>
</ul>
<p>国公立の推薦は、多くが「合格したら必ず入学する」ことが出願の条件です。どの推薦に、どの順番で出すかは、本命の大学から逆算して決めます。→ <a href="/ochitara">総合型選抜に落ちたら、次にやること</a></p>
</section>

<section class="ch" id="c5"><p class="no"><b>05</b></p><h2>どちらを、<br>目指すか。</h2>
<p class="lead">選び方の目安です。</p>
<h3>共通テストなしが向く人</h3>
<p>評定の条件を満たしていて、小論文や面接、志望理由書で勝負したい人。12月に結果が出るので、そのあと一般選抜に切り替える時間もあります。→ <a href="/giho/hyotei">評定平均の上げ方</a></p>
<h3>共通テストありが向く人</h3>
<p>一般選抜の勉強を続けていて、共通テストで点が取れる人。推薦の書類と面接が、一般選抜にはない上乗せのチャンスになります。</p>
<p>どちらの推薦も、高校の校内選考を通る必要があります。→ <a href="/shiteiko">指定校推薦と公募推薦の違い</a></p>
${SHELF('あわせて読む', ['/suisen', '/shiteiko', '/ryoho', '/ochitara', '/giho/hyotei'])}
</section>`,
    FAQ, gift: '岡山 経済学部 学校推薦型Ⅱ', src: SRC_K });
}


/* ================= 基礎の5本（2026-12-16、ほかのサイトにあってうちになかったページ） ================= */
const SRC_MEXT_POL = [
  ['「卒業認定・学位授与の方針」（ディプロマ・ポリシー）、「教育課程編成・実施の方針」（カリキュラム・ポリシー）及び「入学者受入れの方針」（アドミッション・ポリシー）の策定及び運用に関するガイドライン（中央教育審議会 大学分科会 大学教育部会、2016年3月31日）', 'https://www.mext.go.jp/content/1413026_012.pdf'],
  ['「三つのポリシー」に基づく大学改革（文部科学省）', 'https://www.mext.go.jp/content/20201027-mxt_daigakuc02-000010610_3.pdf'],
];
const SRC_TOKAI = ['東海大学 2027年度 総合型選抜スポーツ・音楽自己推薦型 入学試験要項', 'https://www.u-tokai.ac.jp/uploads/2026/06/0e684022b21e7b3d44b4467f21bba673.pdf'];
const SRC_TOKAI_K = ['東海大学 2027年度 公募制学校推薦型選抜 入学試験要項', 'https://www.u-tokai.ac.jp/uploads/2026/06/1151bb64343875d4857d98a45c670f7f.pdf'];
const SRC_OTSUMA = ['大妻女子大学 令和9（2027）年度 学生募集要項 総合型選抜（自己推薦型）Ⅱ期', 'https://www.otsuma.ac.jp/wp-content/uploads/2026/09/2027sougo2_guideline.pdf'];
const SRC_WSPS = ['早稲田大学スポーツ科学部 入学試験情報', 'https://www.waseda.jp/fsps/sps/applicants/admissions/'];
const SRC_WSPS3 = ['早稲田大学スポーツ科学部 2027年度 総合型選抜Ⅲ群（スポーツ自己推薦入学試験）入学試験要項', 'https://www.waseda.jp/fsps/sps/assets/uploads/2026/07/3ee37dd0ca5fcf573a755b64ba394e84-4.pdf'];
const SRC_RIKKYO_A = ['立教大学 2026年度入試ガイド（アスリート選抜入試）', 'https://www.rikkyo.ac.jp/admissions/undergraduate/qo9edr0000004yh3-att/48-49.pdf'];
const SRC_MATSUTAN = ['松山短期大学 総合型選抜 オープンキャンパス参加型のご案内（2027年度入試）', 'https://nyushi.matsuyama-u.ac.jp/_cms/wp-content/uploads/2026/04/tandai20260605_01.pdf'];
const NOTE_KISO = '国の決まりは文部科学省の「令和９年度大学入学者選抜実施要項」、各大学の事実はそれぞれの大学が公開している入学試験要項・入試サイトから書いています（2026年12月16日に確認）。「目安」と書いたところは、このサイトの受験指導上の考えで、大学や国の決まりではありません。出願の前には、必ずその年度の募集要項を確認してください。';
const NO = (n, w) => `<p class="no"><b>${n}</b>${w}</p>`;

/* ---------- /shutsugan 出願の準備と、試験当日の流れ ---------- */
{
  const FAQ = [
    ['総合型選抜の出願はいつからですか？', '国の決まり（2027年度入試の大学入学者選抜実施要項）では、総合型選抜の出願の受付は2026年9月1日以降、合格発表は11月1日以降です。学校推薦型選抜は出願が11月1日以降、発表が12月1日以降です。実際の日程は大学ごとに決まります。'],
    ['調査書はどうやって用意しますか？', '調査書は、在籍している高校が作る書類です。自分では作れないので、担任の先生や進路の先生に発行を頼みます。発行にかかる日数は高校ごとに違うので、出願の予定が決まったら早めに相談してください。'],
    ['「必着」と「消印有効」はどう違いますか？', '「必着」はその日までに大学に届いていること、「消印有効」はその日までに郵便局で受け付けてもらえば間に合うことです。たとえば東海大学のスポーツ・音楽自己推薦型（湘南キャンパス、2027年度）は、出願書類の郵送が10月19日「締切日必着」です。'],
    ['試験当日は何を持っていけばいいですか？', '受験票と、大学の要項の「受験上の注意」に書かれた持ち物です。あわせて、出した志望理由書などのコピーを持っていき、待ち時間に読み返すのがおすすめです（このサイトの目安）。面接は出した書類をもとに質問されることが多いからです。'],
  ];
  PAGE4({ url: '/shutsugan', H: '総合型選抜の出願準備と試験当日の流れ｜いつ何をそろえる？調査書・Web出願・郵送・持ち物', card: '出願の準備と、試験当日の流れ', crumb: '出願の準備と当日の流れ', date: '2026-12-16',
    desc: '総合型選抜・学校推薦型選抜の出願はいつから？そろえる書類（志望理由書・調査書・推薦書・資格の証明）、Web登録と郵送の2段階の出願、「必着」の意味、試験当日の流れと持ち物、合格後の手続きまでを、2027年度の国の決まりと大学の要項の例でまとめます。',
    kicker: '出願の準備', sub: 'いつ、何をそろえる？', theme: '#14907d', colors: ['#14907d', '#ffb38a', '#4f6bff', '#c9f7e6'],
    about: ['総合型選抜', '出願', '調査書', 'Web出願'],
    lead: '総合型選抜は、<b>出願の書類をそろえるところから</b>もう始まっています。国の決まりでは、総合型選抜の出願は<mark>9月1日以降</mark>、合格発表は<mark>11月1日以降</mark>。出願までに何をそろえ、当日どう動くかを、2027年度の要項の例でまとめます。',
    sum: ['出願の受付は<b>総合型が9月1日以降、学校推薦型が11月1日以降</b>（国の決まり、2027年度入試）。',
      '<b>調査書は高校が作る書類</b>。自分では用意できないので、早めに先生に頼む。',
      '多くの大学は<b>Web登録のあとに書類を郵送</b>する2段階。郵送が「必着」なら、締切日に届いていないといけない。',
      '検定料は大学ごと。<b>東海大学は32,000円、大妻女子大学は35,000円</b>（2027年度）。',
      '面接は出した書類から聞かれる。<b>当日は書類のコピーを持っていき</b>、読み返す。'],
    toc: [['c1', '出願はいつから？'], ['c2', '出願までに、何をそろえる？'], ['c3', 'Web出願と郵送は、どう進む？'], ['c4', '試験当日は、どう動く？'], ['c5', '合格したあとは、何をする？'], ['faq', 'よくある質問']],
    body: `<section class="ch" id="c1">${NO('01', '日程の決まり')}<h2>出願はいつから？</h2>
<p class="lead">年内入試の日程には、国が決めた<mark>「これより前にはやらない」という線</mark>があります。2027年度入試（2026年に行う入試）の決まりです。</p>
${TBL(['入試', '出願の受付', '合格発表'], [
  ['', '総合型選抜', '2026年9月1日以降', '2026年11月1日以降'],
  ['', '学校推薦型選抜', '2026年11月1日以降', '2026年12月1日以降'],
  ['', '一般選抜（参考）', '共通テストは2027年1月16日・17日', '大学ごとの試験は2月1日〜3月25日'],
])}
<p>この線の中で、日程は大学ごとに決まります。たとえば<b>早稲田大学スポーツ科学部のスポーツ自己推薦</b>は出願が9月15日〜28日、<b>東海大学のスポーツ・音楽自己推薦型</b>（湘南キャンパス）は10月9日〜17日でした。月ごとの準備の流れは → <a href="/calendar">総合型選抜はいつから準備する？</a> 志望校の日程を1枚に並べるなら → <a href="/nittei">志望校の出願カレンダー</a></p>
</section>

<section class="ch" id="c2">${NO('02', 'そろえるもの')}<h2>出願までに、<br>何をそろえる？</h2>
<p class="lead">書類は大きく分けて<mark>自分で書くもの</mark>と<mark>人に頼むもの</mark>があります。頼むものほど時間がかかります。</p>
${TBL(['書類', 'だれが用意する', 'ポイント'], [
  ['', '志望理由書・自己推薦書など', '自分', '様式は大学の出願サイトや要項からダウンロードすることが多い。字数と書き方の指定を先に確かめる'],
  ['', '調査書', '高校', '国の決まりで、大学は高校が作った調査書の提出を求める。発行は担任や進路の先生に頼む'],
  ['', '推薦書', '校長・先生', '学校推薦型選抜と、一部の総合型選抜で必要'],
  ['', '資格・検定の証明', '自分（検定の団体）', '英検などのスコアの証明。出願期間の何年前までの受験が有効かは大学ごと'],
  ['', '活動の証明', '自分・大会の主催者など', '立教大学のアスリート選抜入試（2026年度）は「競技実績証明書および証明資料」が必要'],
  ['', '写真・検定料', '自分', '写真のサイズや撮影時期の指定に注意'],
])}
<p><b>目安</b>：人に頼む書類（調査書・推薦書）は、高校ごとに手続きと日数が違います。出願する大学が決まったら、締切から逆算して<b>先生に早めに相談</b>してください。英検の基準は → <a href="/eiken">総合型選抜の英検の基準一覧</a></p>
</section>

<section class="ch" id="c3">${NO('03', '出願の手順')}<h2>Web出願と郵送は、<br>どう進む？</h2>
<p class="lead">いまの出願は、<mark>Webで登録して、書類は郵送</mark>する2段階が多くなっています。東海大学のスポーツ・音楽自己推薦型（湘南キャンパス、2027年度）の例です。</p>
${TBL(['手順', '日付', '注意'], [
  ['', '1. Webで出願登録', '10月9日〜10月17日', '23時59分まで（厳守）'],
  ['', '2. 書類を郵送', '10月19日まで', '「締切日必着」＝この日に大学に届いていること'],
  ['', '3. 試験', '11月8日', '午前の部10時、午後の部13時30分に開始'],
  ['', '4. 合格発表', '11月17日', ''],
  ['', '5. 入学手続', '11月17日〜11月27日', '17時まで（厳守）'],
])}
<p>Web登録だけでは出願は終わりません。<b>検定料の支払い</b>と<b>書類の到着</b>までそろって、はじめて出願になります。「必着」と「消印有効」の違いにも気をつけます。</p>
<p><b>目安</b>：締切の直前は、Webの登録画面が混んだり、書類の書き直しが出たりします。登録は締切の数日前に終え、郵送は<b>追跡できる方法</b>（大学の指定があればそれ）で送ると安心です。</p>
</section>

<section class="ch" id="c4">${NO('04', '試験当日')}<h2>試験当日は、<br>どう動く？</h2>
<p class="lead">総合型選抜の試験は、<mark>面接・小論文・プレゼン・グループディスカッション</mark>などの組み合わせです。どれをやるかは大学・学科ごとに違います。</p>
<ul class="pts">
<li><b>面接</b>：大妻女子大学の総合型選抜（自己推薦型）Ⅱ期は、個人面接で約30分、面接官は複数です（2027年度）。</li>
<li><b>プレゼン</b>：東海大学のスポーツ・音楽自己推薦型は、書類審査のあと課題発表（プレゼンテーション）と面接（口述試験を含む）です。</li>
<li><b>小論文と面接</b>：早稲田大学スポーツ科学部のスポーツ自己推薦は、書類選考のあと、11月14日に小論文と面接でした（2027年度）。</li>
</ul>
<h3>持ち物</h3>
<p>受験票と、要項の「受験上の注意」に書かれたものが基本です。<b>目安</b>として、出した志望理由書などの<b>コピー</b>も持っていきます。面接では出した書類をもとに聞かれることが多く、待ち時間に読み返せるからです。</p>
<p>当日に向けた準備は → <a href="/giho/kincho">面接で緊張しない方法</a>・<a href="/giho/presentation">プレゼンの技法</a>・<a href="/giho/gd">グループディスカッションの立ち回り方</a></p>
</section>

<section class="ch" id="c5">${NO('05', '合格のあと')}<h2>合格したあとは、<br>何をする？</h2>
<p class="lead">合格したら、<mark>入学手続の期限</mark>をすぐに確かめます。東海大学の例では、合格発表から入学手続の締切まで<b>10日</b>でした（11月17日〜27日）。</p>
<p>総合型選抜には、合格したら入学することが条件の<b>専願</b>の入試が多くあります。専願で合格したら、ほかの大学の受験はそこで終わりです。ほかの大学と併せて受けたいなら、出願の前に確かめます。→ <a href="/heigan">併願できる総合型選抜</a>・<a href="/ryoho">総合型と推薦は、両方受けられる？</a></p>
<p>不合格だったときの動き方は → <a href="/ochitara">総合型選抜に落ちたら、次にやること</a></p>
${SHELF('あわせて読む', ['/calendar', '/shiboko', '/heigan', '/eiken', '/ochitara'])}
</section>`,
    FAQ, gift: '東洋 経済学部 基礎学力テスト型', src: [SRC_TOKAI, SRC_OTSUMA, SRC_WSPS, SRC_RIKKYO_A], note: NOTE_KISO });
}

/* ---------- /shiboko 総合型選抜の志望校の決め方 ---------- */
{
  const FAQ = [
    ['総合型選抜の志望校は、偏差値で決めてもいいですか？', '偏差値は一般選抜の目安で、総合型選抜の合否は書類・面接・小論文などで決まります。国の決まりでも、総合型選抜は「詳細な書類審査と時間をかけた丁寧な面接等」で意欲や適性を評価する入試とされています。偏差値だけでなく、学びたいこと・出願条件・日程・選考の形もあわせて決めます。'],
    ['志望校はいつまでに決めればいいですか？', '総合型選抜の出願は9月1日以降に始まり、志望理由書はその大学に合わせて書くので、高3の夏前には候補をしぼるのが目安です（このサイトの考え）。月ごとの流れは「総合型選抜はいつから準備する？」にまとめています。'],
    ['総合型選抜で何校まで受けられますか？', '決まった上限はありませんが、合格したら入学が条件の専願の入試に受かると、そこで受験は終わります。併願できる入試を組み合わせれば、複数の大学を受けられます。'],
    ['出願条件を満たしているかは、どこで確かめますか？', 'その年度の大学の募集要項の「出願資格」です。このサイトの「出願できる大学チェック」では、評定や英検などの条件から、出願できる大学をしぼりこめます。'],
  ];
  PAGE4({ url: '/shiboko', H: '総合型選抜の志望校の決め方｜偏差値の前に見る5つのこと（学びたいこと・アドミッション・ポリシー・出願条件・専願と日程・選考の形）', card: '総合型選抜の志望校の決め方', crumb: '志望校の決め方', date: '2026-12-16',
    desc: '総合型選抜の志望校は、偏差値の表だけで決めると出願条件や日程で後から詰まります。学びたいこと、アドミッション・ポリシー、出願条件（評定・英検・実績）、専願か併願かと日程、選考の形（面接・小論文・プレゼン）の5つの順で決める方法を、国の決まりと大学の例で解説。',
    kicker: '志望校選び', sub: '偏差値の前に見る5つのこと', theme: '#3d2fd8', colors: ['#3d2fd8', '#ff74b2', '#4fc3ff', '#b9f3e1'],
    about: ['総合型選抜', '志望校', 'アドミッション・ポリシー', '専願', '併願'],
    lead: '総合型選抜は、<b>大学が求める人と、受験生の学びたいことが合っているか</b>を見る入試です。偏差値の表だけで志望校を決めると、<mark>出願条件や日程で後から詰まります</mark>。決める順番を5つにまとめました。',
    sum: ['まず<b>学びたいこと</b>から学部・学科を決める。大学名はそのあと。',
      '<b>アドミッション・ポリシー</b>で、その大学が求める人を確かめる。',
      '<b>出願条件</b>（評定・英検・活動）を満たしているか、要項で確かめる。',
      '<b>専願か併願か</b>と<b>日程</b>で、受ける大学の組み合わせを決める。',
      '<b>選考の形</b>（面接・小論文・プレゼン）が自分に合うかも見る。'],
    toc: [['c1', 'なぜ偏差値だけで決めると困る？'], ['c2', '学びたいことから決めるには？'], ['c3', 'その大学は、どんな人を求めている？'], ['c4', '出願条件で、しぼりこむには？'], ['c5', '専願・併願と日程は、どう組む？'], ['c6', '選考の形が、自分に合うか'], ['faq', 'よくある質問']],
    body: `<section class="ch" id="c1">${NO('01', '考え方')}<h2>なぜ偏差値だけで<br>決めると困る？</h2>
<p class="lead">偏差値は、一般選抜の学力試験の目安です。総合型選抜は、国の決まりで<mark>「詳細な書類審査と時間をかけた丁寧な面接等」</mark>を組み合わせて、意欲や適性を総合的に評価する入試とされています。</p>
<p>だから同じ大学でも、総合型選抜で見られるのは<b>何を学びたいか、なぜこの大学か</b>です。志望理由書は大学ごとに書き分けるので、受ける大学が多すぎると準備が追いつきません。</p>
<p>総合型選抜のしくみは → <a href="/sogo">総合型選抜とは</a></p>
</section>

<section class="ch" id="c2">${NO('02', '学びたいこと')}<h2>学びたいことから<br>決めるには？</h2>
<p class="lead">志望校選びの最初の問いは<mark>「どの大学か」ではなく「何を学ぶか」</mark>です。学部・学科が決まると、候補の大学は自然にしぼれます。</p>
<ul class="pts">
<li>まだ決まっていない人は → <a href="/shindan">あなたにぴったり学部診断</a></li>
<li>学部で何を学ぶかは → <a href="/gakubu/">学部別の総合型選抜対策</a></li>
<li>気になる言葉から学問を広げるなら → <a href="/kw/">総合型選抜キーワードマップ</a></li>
</ul>
<p><b>目安</b>：同じ名前の学部でも、大学ごとに授業やゼミは違います。候補を3〜5校にしぼったら、カリキュラムと先生の研究を見比べます。実際に見に行くなら → <a href="/opencampus">オープンキャンパスの活かし方</a></p>
</section>

<section class="ch" id="c3">${NO('03', '大学の方針')}<h2>その大学は、<br>どんな人を求めている？</h2>
<p class="lead">どの大学も<mark>アドミッション・ポリシー（入学者受入れの方針）</mark>を公表しています。2017年4月から、すべての大学に公表が求められています。</p>
<p>アドミッション・ポリシーには、その大学が<b>入学前にどんな力を身につけてきた人を求めるか</b>と、<b>それをどの試験で評価するか</b>が書かれています。自分の学びたいことと重なる言葉があるかを確かめます。</p>
<p>読み方は → <a href="/admission-policy">アドミッション・ポリシーとは？読み方と使い方</a></p>
</section>

<section class="ch" id="c4">${NO('04', '出願条件')}<h2>出願条件で、<br>しぼりこむには？</h2>
<p class="lead">総合型選抜には、<mark>評定平均・英語の検定・活動の実績</mark>などの出願条件がある入試があります。条件を満たしていないと、そもそも出せません。</p>
<ul class="pts">
<li>評定と英検などの条件から、出せる大学をしぼる → <a href="/erabu#ck">出願できる大学チェック</a></li>
<li>評定の条件がない入試 → <a href="/hyotei-nashi">評定がなくても受けられる総合型選抜</a></li>
<li>英検の基準 → <a href="/eiken">総合型選抜の英検の基準一覧</a></li>
<li>実績がなくても受けられる入試 → <a href="/jisseki-nashi">活動実績がない人の総合型選抜</a></li>
</ul>
<p>条件は年度で変わります。たとえば早稲田大学スポーツ科学部のスポーツ自己推薦は、2027年度から出願資格の一部が変わりました。<b>出願する年度の要項</b>で確かめます。</p>
</section>

<section class="ch" id="c5">${NO('05', '組み合わせ')}<h2>専願・併願と日程は、<br>どう組む？</h2>
<p class="lead">総合型選抜には、<mark>合格したら入学することが条件の専願</mark>の入試が多くあります。受ける順番と組み合わせが大事です。</p>
<p>出願の受付は、総合型選抜が9月1日以降、学校推薦型選抜が11月1日以降です（国の決まり、2027年度入試）。<b>目安</b>として、次の順で並べます。</p>
<ol class="pts">
<li><b>1. 本命</b>：いちばん行きたい大学の入試（専願ならここで決まる）。</li>
<li><b>2. 併願できる入試</b>：本命と日程が重ならず、併願が認められている入試。</li>
<li><b>3. 学校推薦型選抜・一般選抜</b>：年内に決まらなかったときの道。</li>
</ol>
<p>→ <a href="/heigan">併願できる総合型選抜</a>・<a href="/ryoho">総合型と推薦は、両方受けられる？</a>・<a href="/calendar">総合型選抜はいつから準備する？</a>・<a href="/nittei">志望校の出願カレンダー</a></p>
</section>

<section class="ch" id="c6">${NO('06', '選考の形')}<h2>選考の形が、<br>自分に合うか。</h2>
<p class="lead">同じ総合型選抜でも、<mark>試験の中身は大学ごとにまったく違います</mark>。得意な形で勝負できる大学を選ぶのも、立派な決め方です。</p>
${TBL(['大学・入試', '選考（2027年度）'], [
  ['waseda-sps', '早稲田大学 スポーツ科学部 スポーツ自己推薦', '書類選考 → 小論文と面接'],
  ['tokai-suisen', '東海大学 スポーツ・音楽自己推薦型', '書類審査・課題発表（プレゼン）・面接'],
  ['', '大妻女子大学 総合型選抜（自己推薦型）Ⅱ期', '書類と個人面接（約30分）'],
])}
<p>倍率や合格率は、ここまで決めたあとの参考にします。→ <a href="/bairitsu">総合型選抜の倍率一覧</a>・<a href="/ukariyasui">総合型選抜で受かりやすい大学は？</a></p>
${SHELF('あわせて読む', ['/admission-policy', '/opencampus', '/shutsugan', '/heigan', '/calendar'])}
</section>`,
    FAQ, gift: '東洋 経済学部 基礎学力テスト型', src: [...SRC_MEXT_POL, SRC_WSPS, ['スポーツ自己推薦入学試験の出願資格変更について（早稲田大学スポーツ科学部、2026年3月6日）', 'https://www.waseda.jp/fsps/sps/news/2026/03/06/9123/'], SRC_TOKAI, SRC_OTSUMA], note: NOTE_KISO });
}

/* ---------- /opencampus オープンキャンパスの活かし方 ---------- */
{
  const FAQ = [
    ['オープンキャンパスに行かないと、総合型選抜で不利になりますか？', '多くの大学では、参加は出願の条件ではありません。ただし、参加が出願の条件になる入試（松山短期大学のオープンキャンパス参加型など）や、参加を選考で重視する項目に挙げる学科（大妻女子大学の社会学科など、2027年度）もあります。志望校の要項で確かめてください。'],
    ['オープンキャンパスは何年生で行くといいですか？', '学部や大学を比べるなら高1・高2、志望校を決めて志望理由を深めるなら高3の夏までが目安です（このサイトの考え）。総合型選抜の出願は9月1日以降なので、高3の夏は最後の機会になりやすいです。'],
    ['オープンキャンパスに行けないときはどうすればいいですか？', 'オンラインの説明会や、大学が公開している模擬授業の動画、入試説明の資料を使います。早稲田大学スポーツ科学部のトップアスリート入試のように、事前のセミナーや面談が出願の条件になる入試もあるので、要項は必ず確かめます。'],
    ['オープンキャンパスのことを志望理由書に書いてもいいですか？', '書いてかまいませんが、「行って感動した」だけでは理由になりません。どの授業で何を知り、それが自分の学びたいこととどうつながったかまで書けると材料になります（このサイトの考え）。'],
  ];
  PAGE4({ url: '/opencampus', H: 'オープンキャンパスは総合型選抜に関係ある？｜参加が出願の条件・評価になる入試と、行く前・当日・帰ってからやること', card: 'オープンキャンパスの活かし方', crumb: 'オープンキャンパスの活かし方', date: '2026-12-16',
    desc: 'オープンキャンパスへの参加は総合型選抜の合否に関係する？参加が出願の条件になる入試（松山短期大学）、選考で重視する項目に挙げる学科（大妻女子大学）、事前セミナーと面談が必須の入試（早稲田大学スポーツ科学部）を2027年度の要項で紹介。行く前・当日・帰ってからやることも。',
    kicker: 'オープンキャンパス', sub: '総合型選抜に関係ある？', theme: '#e85a8c', colors: ['#e85a8c', '#ffc07a', '#8f6bff', '#5fe0c8'],
    about: ['オープンキャンパス', '総合型選抜', '志望理由書'],
    lead: 'オープンキャンパスは、多くの大学で<b>合否には直接関係しません</b>。でも、<mark>参加が出願の条件になる入試</mark>や、<mark>参加を選考で重視する学科</mark>もあります。2027年度の要項で確かめた例と、行くなら何をすればいいかをまとめます。',
    sum: ['多くの大学では、オープンキャンパスへの参加は<b>出願の条件ではない</b>。',
      '<b>松山短期大学</b>のオープンキャンパス参加型は、体験授業への参加が<b>出願の条件</b>（2027年度）。',
      '<b>大妻女子大学</b>の社会学科などは、体験授業への参加と課題の提出を<b>選考で重視する項目</b>に挙げている。',
      '<b>早稲田大学スポーツ科学部</b>のトップアスリート入試は、事前セミナーと個別面談が必須。',
      '行くなら<b>アドミッション・ポリシーを読んでから</b>。聞きたいことを3つ決めて行く。'],
    toc: [['c1', 'オープンキャンパスは、合否に関係する？'], ['c2', '行く前に、何をする？'], ['c3', '当日は、どこを見る？'], ['c4', '帰ってから、何をする？'], ['c5', '行けないときは？'], ['faq', 'よくある質問']],
    body: `<section class="ch" id="c1">${NO('01', '合否との関係')}<h2>オープンキャンパスは、<br>合否に関係する？</h2>
<p class="lead">多くの大学では、オープンキャンパスに行ったかどうかは<mark>出願の条件ではありません</mark>。ただし、次のような入試もあります（2027年度）。</p>
${TBL(['学校・入試', 'オープンキャンパスとの関係'], [
  ['', '松山短期大学 総合型選抜 オープンキャンパス参加型', '6〜8月のオープンキャンパスの体験授業に参加することが<b>出願の条件</b>。参加レポート（感想と入学後に学びたいことを各200字以内）をもとに当日に個別面談'],
  ['', '大妻女子大学 総合型選抜（自己推薦型）Ⅱ期', '出願の条件ではない。社会学科・心理学科・福祉学科・共生デザイン学科は、オープンキャンパスの体験授業への参加や課題の提出などを<b>選考で重視する項目</b>に挙げている'],
  ['waseda-sps', '早稲田大学 スポーツ科学部 トップアスリート入試', 'オープンキャンパスとは別に、出願前の<b>事前セミナーの受講と個別面談</b>が必須。参加しないと出願できない'],
])}
<p>自分の志望校がどれにあたるかは、<b>その年度の募集要項</b>の出願資格と選考方法で確かめます。</p>
</section>

<section class="ch" id="c2">${NO('02', '行く前')}<h2>行く前に、<br>何をする？</h2>
<p class="lead">何も調べずに行くと、<mark>キャンパスがきれいだった</mark>で終わります。<b>目安</b>として、行く前に次の3つをやります。</p>
<ol class="pts">
<li><b>1. アドミッション・ポリシーを読む</b>：その大学が求める人を知っておく。→ <a href="/admission-policy">読み方</a></li>
<li><b>2. カリキュラムと先生の研究を見る</b>：受けたい授業、話を聞きたい先生を見つけておく。</li>
<li><b>3. 聞きたいことを3つ決める</b>：パンフレットやサイトを読んでもわからなかったことだけを聞く。</li>
</ol>
</section>

<section class="ch" id="c3">${NO('03', '当日')}<h2>当日は、<br>どこを見る？</h2>
<p class="lead">オープンキャンパスでいちばん価値があるのは、<mark>人から直接聞けること</mark>です（目安）。</p>
<ul class="pts">
<li><b>模擬授業・体験授業</b>：その学部の学び方がわかる。何が面白かったか、どこがわからなかったかをメモする。</li>
<li><b>在学生との話</b>：1年生で何を学ぶか、ゼミはいつからか、授業の課題はどのくらいか。</li>
<li><b>入試の相談</b>：総合型選抜の書類や面接について、入試の担当者に聞ける大学もある。</li>
</ul>
<p>メモは「何をしたか」より、<b>何に心が動いたか、なぜか</b>を残します。これがあとで志望理由書の材料になります。</p>
</section>

<section class="ch" id="c4">${NO('04', '帰ってから')}<h2>帰ってから、<br>何をする？</h2>
<p class="lead">記憶が新しいうちに、<mark>その日のうちに書き出す</mark>のが目安です。</p>
<ul class="pts">
<li>受けた授業の名前、先生の名前、心に残った言葉。</li>
<li>自分の学びたいことと、どこが重なったか。どこがずれていたか。</li>
<li>ほかの大学と比べて、ここにしかないもの。</li>
</ul>
<p>志望理由書に書くなら、「行って感動した」ではなく、<b>何を知って、自分の考えがどう変わったか</b>まで書きます。→ <a href="/gokui/shibou">志望理由書の極意</a></p>
</section>

<section class="ch" id="c5">${NO('05', '行けないとき')}<h2>行けないときは？</h2>
<p class="lead">遠くて行けない、日程が合わないときは、<mark>オンラインの説明会や公開の動画</mark>を使います。</p>
<p>ただし、早稲田大学スポーツ科学部のトップアスリート入試のように、<b>出願前の参加が必須</b>の入試では、行けないと出願できません。志望校の要項は、高3の春までに一度読んでおきます。</p>
${SHELF('あわせて読む', ['/shiboko', '/admission-policy', '/calendar', '/shutsugan', '/gokui/shibou'])}
</section>`,
    FAQ, gift: '東洋 経済学部 基礎学力テスト型', src: [SRC_MATSUTAN, SRC_OTSUMA, SRC_WSPS], note: NOTE_KISO });
}

/* ---------- /admission-policy アドミッション・ポリシーとは ---------- */
{
  const FAQ = [
    ['アドミッション・ポリシーとは何ですか？', '大学が定める「入学者受入れの方針」です。どんな力を身につけてきた人に入学してほしいか、それをどんな方法で評価するかを示します。学校教育法施行規則で、すべての大学が定めて公表することになっています（2017年4月1日施行）。'],
    ['アドミッション・ポリシーはどこに載っていますか？', '大学の公式サイトの「入試情報」や「教育理念・3つのポリシー」のページ、募集要項の最初のほうに載っていることが多いです。大学全体のものと、学部・学科ごとのものがあります。'],
    ['ディプロマ・ポリシー、カリキュラム・ポリシーとは何ですか？', 'ディプロマ・ポリシーは卒業までに身につける力（卒業認定・学位授与の方針）、カリキュラム・ポリシーはそのための授業の組み方（教育課程編成・実施の方針）です。アドミッション・ポリシーとあわせて「三つの方針」と呼ばれ、一貫したものとして定めることになっています。'],
    ['アドミッション・ポリシーの言葉を、志望理由書にそのまま書いてもいいですか？', 'そのまま写すのはおすすめしません（このサイトの考え）。大学の言葉を写しても、あなたがその人だという証拠にはならないからです。求められている力を、自分の経験や学びたいことで言いかえて示します。'],
  ];
  PAGE4({ url: '/admission-policy', H: 'アドミッション・ポリシーとは？読み方と使い方｜総合型選抜の志望理由書・面接で「大学が求める人」をつかむ', card: 'アドミッション・ポリシーとは？', crumb: 'アドミッション・ポリシーとは', date: '2026-12-16',
    desc: 'アドミッション・ポリシー（入学者受入れの方針）とは何か、どこに載っているか、何が書かれているかを、文部科学省の資料と国の決まりで解説。ディプロマ・ポリシー、カリキュラム・ポリシーとの関係、総合型選抜の志望理由書と面接での使い方まで。',
    kicker: '大学の方針', sub: '読み方と使い方', theme: '#5b3cc4', colors: ['#5b3cc4', '#ff9f5a', '#3fd0c9', '#ffd6e8'],
    about: ['アドミッション・ポリシー', '三つの方針', '総合型選抜', '志望理由書'],
    lead: 'アドミッション・ポリシーは、大学が<b>「こんな人に入ってほしい」</b>と公表している方針です。総合型選抜では、<mark>志望理由書も面接も、この方針に照らして読まれます</mark>。何が書いてあって、どう読めばいいかをまとめます。',
    sum: ['アドミッション・ポリシーは<b>「入学者受入れの方針」</b>。すべての大学が定めて公表している（2017年4月から）。',
      '書かれているのは<b>求める力</b>と、<b>それをどの試験で、どのくらいの比重で評価するか</b>。',
      '<b>ディプロマ・ポリシー</b>（卒業までに身につける力）・<b>カリキュラム・ポリシー</b>（授業の組み方）とセットの「三つの方針」。',
      '読むときは、<b>言葉に線を引く→評価方法を見る→入学後の学びとつなぐ</b>の3段階。',
      '志望理由書には<b>そのまま写さない</b>。自分の経験で言いかえる。'],
    toc: [['c1', 'アドミッション・ポリシーとは？'], ['c2', '何が書いてある？'], ['c3', 'どうやって読む？'], ['c4', '志望理由書と面接で、どう使う？'], ['faq', 'よくある質問']],
    body: `<section class="ch" id="c1">${NO('01', 'しくみ')}<h2>アドミッション・ポリシーとは？</h2>
<p class="lead">アドミッション・ポリシーは、大学の<mark>「入学者受入れの方針」</mark>です。学校教育法施行規則の改正で、<b>2017年4月1日から</b>すべての大学が、次の3つの方針を一貫したものとして定め、公表することになりました。</p>
${TBL(['方針', '中身'], [
  ['', 'ディプロマ・ポリシー（卒業認定・学位授与の方針）', '卒業までに、学生が身につけるべき力'],
  ['', 'カリキュラム・ポリシー（教育課程編成・実施の方針）', 'その力を身につけるための授業の組み方・評価の方法'],
  ['', 'アドミッション・ポリシー（入学者受入れの方針）', '入学する人に求める力と、入学者選抜の方法'],
])}
<p>国の入試の決まり（2027年度の大学入学者選抜実施要項）でも、アドミッション・ポリシーは<b>ディプロマ・ポリシーとカリキュラム・ポリシーを踏まえて</b>、ふさわしいものになるよう定めるとされています。つまり「卒業までにこう育てる、だからこういう人に来てほしい」という順番です。</p>
</section>

<section class="ch" id="c2">${NO('02', '書いてあること')}<h2>何が書いてある？</h2>
<p class="lead">国のガイドライン（2016年3月）は、アドミッション・ポリシーに次のことを<mark>できるだけ具体的に</mark>示すよう求めています。</p>
<ul class="pts">
<li><b>求める力</b>：入学前に、どんな力を、どのように身につけてきた人を求めるか。</li>
<li><b>評価の方法</b>：その力を、入学者選抜でどんな方法で評価するか。</li>
<li><b>比重</b>：それぞれの評価方法を、どのくらいの比重で扱うか。</li>
<li><b>入学前の学習</b>：必要に応じて、入学前に学んでおいてほしい内容。</li>
</ul>
<p>大学によっては、総合型選抜・学校推薦型選抜・一般選抜の<b>方式ごと</b>に、どの力をどの試験で見るかを表にしています。総合型選抜を受けるなら、自分の受ける方式の欄を読みます。</p>
</section>

<section class="ch" id="c3">${NO('03', '読み方')}<h2>どうやって読む？</h2>
<p class="lead"><b>目安</b>として、次の3段階で読みます。ここでは説明のための<mark>架空の例</mark>を使います。</p>
<p style="border-left:3px solid var(--ink);padding:6px 0 6px 14px;margin:16px 0;line-height:1.9">（架空の例）本学部は、<b>身近な地域の課題に関心を持ち</b>、<b>自ら問いを立てて調べ</b>、<b>異なる立場の人と協働できる</b>人を求めます。総合型選抜では、志望理由書と活動報告書で関心と探究の経験を、面接とグループディスカッションで協働する力を評価します。</p>
<ol class="pts">
<li><b>1. 言葉に線を引く</b>：求められている力を抜き出す（例：地域の課題への関心、問いを立てて調べる力、協働する力）。</li>
<li><b>2. 評価方法を見る</b>：どの力を、どの書類・試験で見るのか（例：関心と探究は書類、協働は面接とグループディスカッション）。</li>
<li><b>3. 入学後の学びとつなぐ</b>：カリキュラム・ポリシーで、入学後に何を学ぶかを確かめる。求められている力が、どの授業で生きるのかがわかる。</li>
</ol>
</section>

<section class="ch" id="c4">${NO('04', '使い方')}<h2>志望理由書と面接で、<br>どう使う？</h2>
<p class="lead">アドミッション・ポリシーは、<mark>答えを写すためのものではなく、自分の経験を選ぶための物差し</mark>です（このサイトの考え）。</p>
<ul class="pts">
<li><b>志望理由書</b>：「協働できる人を求める」とあるなら、「私は協働できます」と書くのではなく、協働した経験の場面を書く。</li>
<li><b>面接</b>：評価方法に「面接で協働する力を見る」とあるなら、意見がぶつかったときにどうしたかを聞かれると考えて準備する。</li>
<li><b>大学選び</b>：読んでも自分と重なる言葉が見つからない大学は、志望校を考え直すきっかけになる。→ <a href="/shiboko">総合型選抜の志望校の決め方</a></li>
</ul>
<p>志望理由書の書き方は → <a href="/gokui/shibou">志望理由書の極意</a></p>
${SHELF('あわせて読む', ['/gokui/shibou', '/shiboko', '/opencampus', '/sogo', '/giho/kincho'])}
</section>`,
    FAQ, gift: '東洋 経済学部 基礎学力テスト型', src: SRC_MEXT_POL, note: NOTE_KISO });
}

/* ---------- /sports-suisen スポーツ推薦とは ---------- */
{
  const FAQ = [
    ['スポーツ推薦とは何ですか？', 'スポーツの競技実績を評価して選ぶ入試の呼び名です。国の決まりにある入試の区分は一般選抜・総合型選抜・学校推薦型選抜で、「スポーツ推薦」という区分はありません。多くは総合型選抜か学校推薦型選抜の中で、大学ごとの名前で行われています。'],
    ['スポーツ推薦に評定は必要ですか？', '大学によります。早稲田大学スポーツ科学部のスポーツ自己推薦（2027年度）は、全体の評定平均3.5以上が条件です。立教大学のアスリート選抜入試（2026年度）は、第2学年末までの評定平均値3.5以上が出願の条件で、理学部はさらに指定科目の評定の基準があります。'],
    ['スポーツ推薦に勉強の試験はありますか？', 'あるのがふつうです。早稲田大学スポーツ科学部のスポーツ自己推薦は書類選考のあと小論文と面接、立教大学のアスリート選抜入試は第2次選考で小論文と面接です（立教は英語資格のスコアも必要）。'],
    ['どのくらいの競技実績が必要ですか？', '大学によります。早稲田大学スポーツ科学部のスポーツ自己推薦（2027年度）は、高校在学中の全国大会出場以上の成績が条件です。立教大学のアスリート選抜入試（2026年度）は、全国大会で16位以上、地域ブロック大会で4位以上などが条件です。東海大学のスポーツ・音楽自己推薦型は「優秀な成績を残した者またはそれに相当する能力を有する者」で、数字の基準は示していません。'],
  ];
  PAGE4({ url: '/sports-suisen', H: 'スポーツ推薦とは？｜条件（競技実績・評定）・試験内容・日程を、早稲田・立教・東海の公式の要項で解説', card: 'スポーツ推薦とは？', crumb: 'スポーツ推薦とは', date: '2026-12-16', mod: '2026-12-25',
    desc: 'スポーツ推薦とは何か、総合型選抜・学校推薦型選抜とどう違うのか。出願の条件（競技実績・評定・英語資格）、試験（書類・小論文・面接・プレゼン）、日程を、早稲田大学スポーツ科学部のスポーツ自己推薦、立教大学のアスリート選抜入試、東海大学のスポーツ・音楽自己推薦型の公式の要項で解説。',
    kicker: 'スポーツ推薦', sub: '競技の実績で出す入試', theme: '#1f8a70', colors: ['#1f8a70', '#ffd36b', '#5a6cff', '#ff9bb8'],
    about: ['スポーツ推薦', '総合型選抜', 'アスリート選抜'],
    lead: 'スポーツ推薦は、<b>競技の実績を評価して選ぶ入試</b>の呼び名です。ただ、<mark>実績だけで受かる入試ではありません</mark>。評定、英語、小論文、面接が求められることも多くあります。公式の要項で確かめた4大学の例でまとめます。',
    sum: ['「スポーツ推薦」は呼び名。国の入試の区分にはなく、多くは<b>総合型選抜か学校推薦型選抜</b>の中で行われる。',
      '<b>早稲田大学スポーツ科学部</b>のスポーツ自己推薦は60名。<b>全国大会出場以上</b>の成績と<b>評定3.5以上</b>が条件で、書類選考のあと<b>小論文と面接</b>（2027年度）。',
      '<b>立教大学</b>のアスリート選抜入試は、<b>評定3.5以上</b>、全国16位以上などの実績、<b>英語資格のスコア</b>が条件（2026年度）。',
      '<b>東海大学</b>のスポーツ・音楽自己推薦型は、書類・<b>プレゼン</b>・面接。東海大学が第一志望であることが条件。',
      '入学後は<b>競技と学業の両立</b>が前提。体育会での活動を求める大学もある。'],
    toc: [['c1', 'スポーツ推薦とは？'], ['c2', '大学ごとに、どう違う？'], ['c3', '競技の実績だけで受かる？'], ['c4', 'いつ、何を準備する？'], ['faq', 'よくある質問']],
    body: `<section class="ch" id="c1">${NO('01', 'しくみ')}<h2>スポーツ推薦とは？</h2>
<p class="lead">国の入試の決まり（大学入学者選抜実施要項）にある入試の区分は、<mark>一般選抜・総合型選抜・学校推薦型選抜</mark>の3つです。「スポーツ推薦」という区分はありません。</p>
<p>そのかわり、国の決まりは大学に、<b>スポーツ・文化活動</b>などの多様な経験や、特定の分野で卓越した力を持つ人を適切に評価することが望ましいとしています。これを受けて、大学ごとに「スポーツ自己推薦」「アスリート選抜」などの名前で、<b>総合型選抜や学校推薦型選抜の中で</b>行われているのがスポーツ推薦です。</p>
<p>総合型選抜と学校推薦型選抜のちがいは → <a href="/sogo">総合型選抜とは</a>・<a href="/suisen">学校推薦型選抜とは</a></p>
</section>

<section class="ch" id="c2">${NO('02', '大学の例')}<h2>大学ごとに、<br>どう違う？</h2>
<p class="lead">公式の要項で確かめた4大学の例です。<mark>名前も、条件も、試験も</mark>大学ごとに違います。</p>
${TBL(['大学・入試', '出願の条件', '選考'], [
  ['waseda-sps', '早稲田大学 スポーツ科学部 スポーツ自己推薦（総合型選抜Ⅲ群、60名、2027年度）', '全国大会出場以上の競技成績と、全体の評定平均3.5以上。2027年3月卒業見込みか2026年3月卒業の人', '書類選考 → 小論文と面接（11月14日）'],
  ['waseda-sps', '早稲田大学 スポーツ科学部 トップアスリート入試（総合型選抜Ⅰ群、若干名、2027年度）', '事前セミナーの受講と個別面談が必須。国際舞台での活躍が期待できるアスリート', '要項で確認'],
  ['', '立教大学 アスリート選抜入試（若干名、2026年度）', '評定平均値3.5以上、全国大会16位以上・地域ブロック大会4位以上など、英語資格のスコア', '書類選考 → 小論文と面接'],
  ['tokai-suisen', '東海大学 スポーツ・音楽自己推薦型（総合型選抜、2027年度）', '東海大学が第一志望。競技で優秀な成績を残した人、またはそれに相当する力のある人', '書類審査・課題発表（プレゼン）・面接'],
  ['nittai-sougou', '日本体育大学 スポーツ推薦（学校推薦型選抜、2027年度）', '評定平均値が原則3.0以上。2024年4月1日以降に、全国規模の大会に出場したなどの競技成績', '書類審査・小論文60分・集団面接'],
])}
<p>立教大学は2026年度入試ガイドの内容です。2027年度の条件は、その年度の要項で確かめてください。</p>
</section>

<section class="ch" id="c3">${NO('03', '実績と勉強')}<h2>競技の実績だけで<br>受かる？</h2>
<p class="lead">上の4大学は、どれも<mark>実績のほかに、書く力・話す力を試験で見ています</mark>。</p>
<ul class="pts">
<li><b>評定</b>：早稲田大学のスポーツ自己推薦と立教大学は、評定平均3.5以上。立教大学の理学部は数学科4.2以上など、指定科目の評定の基準もあります。</li>
<li><b>英語</b>：立教大学は英語資格・検定試験のスコアの提出が必要です。</li>
<li><b>小論文・面接</b>：早稲田大学と立教大学は、第2次選考で小論文と面接。日本体育大学も小論文と集団面接。</li>
<li><b>プレゼン</b>：東海大学は課題発表（プレゼンテーション）。</li>
</ul>
<p>立教大学は出願資格に「学業と体育会活動を両立させる強い意欲」を挙げています。面接では、<b>競技の経験を、大学で何を学ぶかにどうつなげるか</b>を話せるように準備します（目安）。→ <a href="/giho/kincho">面接で緊張しない方法</a>・<a href="/giho/presentation">プレゼンの技法</a></p>
</section>

<section class="ch" id="c4">${NO('04', '準備')}<h2>いつ、何を準備する？</h2>
<p class="lead">スポーツ推薦も、総合型選抜なら<mark>出願は9月1日以降</mark>です（国の決まり）。早稲田大学のスポーツ自己推薦は9月15日〜28日、東海大学（湘南キャンパス）は10月9日〜17日に出願でした（2027年度）。</p>
<ul class="pts">
<li><b>高2まで</b>：評定を落とさない。英語資格が要る大学なら、早めに受けておく。→ <a href="/giho/hyotei">評定平均の上げ方</a>・<a href="/eiken">英検の基準一覧</a></li>
<li><b>高3の春〜夏</b>：大会の結果を証明できる書類をそろえる。出願前のセミナーや面談が必要な入試（早稲田のトップアスリート入試など）は、その申込みを逃さない。</li>
<li><b>出願まで</b>：志望理由書で、競技の経験と学びたいことをつなぐ。→ <a href="/gokui/shibou">志望理由書の極意</a></li>
</ul>
<p>出願の書類と当日の流れは → <a href="/shutsugan">出願の準備と、試験当日の流れ</a></p>
${SHELF('あわせて読む', ['/daigaku/waseda-sps', '/daigaku/tokai-suisen', '/shutsugan', '/giho/hyotei', '/eiken'])}
</section>`,
    FAQ, gift: '早稲田 スポーツ科学部 スポーツ自己推薦', src: [SRC_WSPS, SRC_WSPS3, SRC_RIKKYO_A, SRC_TOKAI], note: NOTE_KISO });
}

/* ================= /madamaniau まだ間に合う総合型・推薦（2026-12-17、年明けの検索の山に向けて。2026-12-24 私立を足した） =================
   締切を過ぎた行は madamaniau.js が表の下の「もう締め切られた入試」へ移す。来年度は ROWS の日付を要項で確かめて入れ直す。 */
{
  const SRC_M = [
    ['日本国際学園大学 2027年度 学生募集要項', 'https://www.japan-iu.ac.jp/wp/wp-content/uploads/2026/06/45821af1805ea76811a830cfd886c4a3.pdf'],
    ['ぐんま未来大学 2027年度 学生募集要項', 'https://www.gmu.ac.jp/wp2024/wp-content/uploads/2026/2027yoko_daigaku.pdf'],
    ['関東学園大学 2027年度 学生募集要項', 'https://www.kanto-gakuen.ac.jp/univer2/special/assets/pdf/student-recruitment_2027.pdf'],
    ['奈良大学 2027年度 AO入試 募集要項', 'https://www.nara-u.ac.jp/admission/2027_youkou_ao.pdf'],
    ['静岡産業大学 入学試験要項2027', 'https://www.ssu.ac.jp/media/nyushiyoukou2027.pdf'],
    ['国士舘大学 入学試験ガイドブック（令和9年度）', 'https://www.kokushikan.ac.jp/admission/undergraduate/guidebook/docs/guidebook_R9.pdf'],
    ['桜美林大学 2027年度 入試ガイド', 'https://admissions.obirin.ac.jp/wp-2022/wp-content/uploads/2026/02/2027_admission_guide_A3.pdf'],
    ['立正大学 総合型選抜（入試サイト）', 'https://admissions.ris.ac.jp/examination/undergraduate/sogo/index.html'],
    ['横浜市立大学 2027年度 入学者選抜要項', 'https://www.yokohama-cu.ac.jp/admissions/admissions/documents/j8907d00000005zj-att/2027senbatsuyoukou_20260702.pdf'],
    ['信州大学 令和9年度 学生募集要項（総合型選抜・学校推薦型選抜）', 'https://www.shinshu-u.ac.jp/ad_portal/selection/uploads/R09gakuseiboshuyoko_sougousuisen.pdf'],
    ['高千穂大学 総合型選抜（2027年度）', 'https://www.takachiho.jp/exam/comprehensive-selection/'],
    ['城西大学 総合型選抜 入試日程', 'https://admission.josai.ac.jp/examination/schedule/economics-47849-70781/'],
    ['多摩大学 グローバルスタディーズ学部 総合型選抜', 'https://www.tama.ac.jp/admissions/exam/gs-comprehensive/'],
    ['東洋英和女学院大学 2027年度 入学試験要項', 'https://www.toyoeiwa.ac.jp/daigaku/prospect/nyushi/data/nyugakusikenyoukou2027.pdf'],
    ['デジタルハリウッド大学 2027年度 学生募集要項', 'https://www.dhw.ac.jp/wp/wp-content/uploads/2026/10/DHU_2027GFA_SinglePage_final_1020.pdf'],
    ['大阪学院大学 入試ガイド2027', 'https://www.ogu.ac.jp/admissions/assets/files/admission/seido/2027/guide.pdf'],
    ['関西国際大学 2027年度 学生募集要項', 'https://www.kuins.ac.jp/admission/assets/2689ce76d1bb0c364500d1a99a17fb643b62d1a8.pdf'],
    ['淑徳大学 入試ガイド2027', 'https://www.shukutoku.ac.jp/extra/pdf/Shukutokunyushiguide2027.pdf'],
    ['江戸川大学 総合型選抜', 'https://www.edogawa-u.ac.jp/jukensei/nyuushi/highschool/sougou.html'],
    ['玉川大学 総合型入学審査（Ⅲ期）', 'https://www.tamagawa.jp/uni_admission/examination/ao/ao07.html'],
    ['聖徳大学 2027年度 総合型選抜 入学試験要項', 'https://ouen.seitoku.ac.jp/exam/cmn/pdf/entrance_exam_guide/2027/entrance_exam_guide14_yoko.pdf'],
    ['明海大学 2027年度 入学者選抜要項', 'https://www.meikai.ac.jp/03applicant/media/admissions_guide_undergraduate_2027_fixed.pdf'],
    ['帝塚山大学 総合型選抜 3月自由応募型', 'https://www.tezukayama-u.ac.jp/admission/admissions/admissions_office_ao03/'],
    ['慶應義塾大学 通信教育課程 2027年度 正科生学生募集要項', 'https://www.tsushin.keio.ac.jp/assets/pdf/application/application/essentials20261117.pdf'],
    ['京都芸術大学 総合型選抜4期 テーマ選択型', 'https://www.kyoto-art.ac.jp/admission/interview2/'],
    ['兵庫大学 入試日程', 'https://juken.hyogo-dai.ac.jp/exam/system/'],
    ['藍野大学 2027年度入試日程', 'https://univ.aino.ac.jp/ouen/admission/schedule/'],
    ['城西国際大学 選抜日程（学部生）', 'https://www.jiu.ac.jp/entrance-exam/detail/id=21012'],
    ['酪農学園大学 入学試験要項（総合型選抜）', 'https://nyushi-media.rakuno.ac/wp-content/uploads/2026/07/15150100/250c605d5aded38ce9456f4db6e90153.pdf'],
    ['京都外国語大学 英語論述入学試験', 'https://www.kufs.ac.jp/admissions/exam/ronjutsu/'],
    ['2027年度 入学試験要項 総合型選抜（京都外国語大学）', 'https://www.kufs.ac.jp/admissions/exam/online/files/sogo/sogo_guidelines.pdf'],
    ['2027年度 地域政策学部 学校推薦型選抜Ⅱ 学生募集要項（高崎経済大学）', 'https://www.tcue.ac.jp/files/leafpage/leafpage-314-11-1.pdf'],
    ['北海道医療大学 2027年度 学部要項', 'https://manavi.hoku-iryo-u.ac.jp/assets/pdf/nyushi/gakubu_youkou.pdf'],
    ['桐蔭横浜大学 入試日程', 'https://toin.ac.jp/ouen/examination/'],
    ['鈴鹿医療科学大学 総合型選抜', 'https://www.suzuka-u.ac.jp/nyushi/nyushi-department/ao/'],
    ['千里金蘭大学 エクステンドAO', 'https://www.kinran.ac.jp/cheer/exam/ao_01ex.html'],
    ['人間環境大学 環境科学部 AO入試要項', 'https://www.uhe.ac.jp/exam/r9/r9_env_ao_guide.pdf?oke'],
    ['東海学園大学 総合型選抜2027', 'https://www.tokaigakuen-u.ac.jp/lp/togaku-sogosenbatu/'],
    ['常葉大学 入試日程', 'https://info.tokoha-u.ac.jp/univ-admissions/schedule/index.html'],
    ['文京学院大学 2月総合型選抜', 'https://info.bgu.ac.jp/examination/sougou/sougou-2'],
    ['東京工芸大学 工学部 総合型選抜Ⅲ期・Ⅳ期', 'https://www.t-kougei.ac.jp/admission/engineering/ao4/'],
    ['東京国際大学 AO入試', 'https://www.tiu.ac.jp/jukensei/entrance/ao/'],
    ['埼玉医科大学 保健医療学部 総合型選抜', 'https://adm.saitama-med.ac.jp/admission/comprehensive/'],
    ['大阪経済法科大学 入試日程', 'https://www.keiho-u.ac.jp/admission/guidance/schedule.html'],
    ['椙山女学園大学 総合型選抜 募集要項', 'https://www.sugiyama-u.ac.jp/univ/admissions/ogo7gd0000000yg4-att/2027sougouyoko2.pdf'],
    ['神戸女子大学 入試制度2027', 'https://www.kobe-wu.ac.jp/exam/2027/system/'],
    ['大阪産業大学 AO入学試験', 'https://www.osaka-sandai.ac.jp/admission/ao.html'],
    ['帝京科学大学 総合型選抜 日程', 'https://www.ntu.ac.jp/admissions/exam/schedule/sougou/'],
    ['福岡工業大学 専願制総合型選抜 後期', 'https://www.fit.ac.jp/nyushi/daigaku/suisen_koki'],
    ['大妻女子大学 2027年度 総合型選抜 要項', 'https://www.otsuma.ac.jp/wp-content/uploads/2026/07/nyushi_g2027_20260701.pdf'],
    ['桃山学院大学 総合型選抜', 'https://www.andrew.ac.jp/nyushi/admission/index.html'],
    ['東京経済大学 スカラシップ選抜', 'https://www.tku.ac.jp/exam/entrance/ss-s.html'],
    ['実践女子大学 2027年度 総合型選抜 募集要項', 'https://www.jissen.ac.jp/admission_guidance/information/qv8vbu00000c38p8-att/sougougata_youkou2027_0804.pdf'],
    ['流通経済大学 総合型選抜 課題チャレンジ型', 'https://www.rku.ac.jp/with/admissions/ao/challenge/'],
    ['流通経済大学 総合型選抜 学部専願型', 'https://www.rku.ac.jp/with/admissions/ao/faculty/'],
    ['流通経済大学 総合型選抜 得意科目型', 'https://www.rku.ac.jp/with/admissions/ao/subject/'],
    ['日本福祉大学 AO入学試験', 'https://www.n-fukushi.ac.jp/ad/admissions/system/ao/'],
    ['徳島文理大学 総合型選抜', 'https://jyuken.bunri-u.ac.jp/admissions/ex-admissions/coordination/'],
    ['日本経済大学 総合型選抜', 'https://kobe.jue.ac.jp/entry_kobe/entry_schedule_kobe/'],
    ['沖縄国際大学 総合型選抜', 'https://www.okiu.ac.jp/admissions/examination_system/sougou_b'],
    ['崇城大学 実技選抜', 'https://www.sojo-u.ac.jp/nyushi/admissions/examlist/faculty/'],
    ['東京福祉大学 総合型選抜', 'https://jukennavi.tokyo-fukushi.ac.jp/admissions/comprehensive/'],
    ['天理大学 自己アピール選抜', 'https://www.tenri-u.ac.jp/ent/system/self_rec_moti/'],
    ['天理大学 英語外部試験利用選抜', 'https://www.tenri-u.ac.jp/ent/system/en_ext/'],
    ['宝塚医療大学 入試ガイドライン2027', 'https://www.tumh.ac.jp/asset/pdf/admission/2027/entrance_exam_guideline_ver2.pdf'],
    ['秀明大学 総合型選抜', 'https://www.shumei-u.ac.jp/admission/overview'],
    ['埼玉学園大学 2027年度 学生募集要項', 'https://www.saigaku.ac.jp/wp-content/uploads/application-guidelines/2027/yoko.pdf'],
    ['日本薬科大学 総合型選抜', 'https://www.nichiyaku.ac.jp/admission/ao/'],
    ['日本医療科学大学 総合型選抜 Ⅲ期', 'https://www.nims.ac.jp/jyuken/admission-system01-3.html'],
    ['日本医療科学大学 総合型選抜 Ⅳ期', 'https://www.nims.ac.jp/jyuken/admission-system01-4.html'],
    ['田園調布学園大学 総合型選抜', 'https://www.dcu.ac.jp/other/exam/integrated/index.html'],
    ['岐阜医療科学大学 2027年度 学生募集要項', 'https://www.u-gifu-ms.ac.jp/wp/wp-content/themes/gifu2025/pdf/youkou2027.pdf'],
    ['上武大学 ビジネス情報学部 総合型選抜', 'https://www.jobu.ac.jp/admission/business/'],
    ['上武大学 看護学部 総合型選抜', 'https://www.jobu.ac.jp/admission/nursing/'],
    ['東京情報大学 総合型選抜', 'https://www.tuis.ac.jp/examinee/examination/department/sougou-202612/'],
    ['相模女子大学 総合型選抜', 'https://www.sagami-wu.ac.jp/exam/exam-info/admission-list/ao/'],
    ['修文大学 総合型選抜', 'https://www.shubun.ac.jp/exam/ao/'],
    ['太成学院大学 総合型選抜', 'https://nyushi.tgu.ac.jp/selection-total/'],
    ['人間総合科学大学 総合型選抜', 'https://www.human.ac.jp/ad/examination/schedule/'],
    ['四條畷学園大学 総合型選抜', 'https://un.shijonawate-gakuen.ac.jp/ouen/examination/detail/sogo_aptitude/'],
    ['日本大学 国際関係学部 総合型選抜 要項', 'https://www.nihon-u.ac.jp/assets/sogo_kokusai_26709.pdf'],
    ['朝日大学 特別選抜入試（総合型）', 'https://nyuusi.asahi-u.ac.jp/admission/schedule.html'],
    ['愛知みずほ大学 Be yourself入試', 'https://juken.mizuho-c.ac.jp/c/admissions/overview/'],
    ['大手前大学 総合型選抜', 'http://www.otemae.ac.jp/jukensei-navi/admission/index.php'],
    ['文教大学 総合型選抜 情報学部', 'https://www.bunkyo.ac.jp/admission/overview/download/file/file_ao_zyouhou.pdf'],
    ['文教大学 総合型選抜 文学部', 'https://www.bunkyo.ac.jp/admission/overview/download/file/file_ao_bungaku.pdf'],
  ];
  const FAQ = [
    ['総合型選抜は、12月からでもまだ間に合いますか？', '間に合う入試があります。2027年度入試では、玉川大学の総合型入学審査Ⅲ期（2月8日〜18日）、淑徳大学の総合型選抜 3月（2月18日〜3月4日）、桜美林大学の総合型選抜 第4回（出願12月22日〜2月18日）、国士舘大学のAO選抜Ⅲ期（1月5日〜13日）とⅣ期（2月16日〜19日）、立正大学の探究実践型 後期（2月17日〜24日）など、年明けに出願できる総合型選抜があります。3月に入ってから締め切る大学も、酪農学園大学（3月9日）、北海道医療大学（3月14日）、東京工芸大学 工学部（3月15日）などがあります。'],
    ['3月に試験がある総合型選抜はありますか？', 'あります。2027年度入試では、玉川大学のⅢ期（面接3月4日・5日）、城西大学のD日程（試験3月10日）、高千穂大学の第7回（試験3月17日）、国士舘大学のAO選抜Ⅳ期（試験3月2日）、立正大学の探究実践型 後期（試験3月6日）、桜美林大学の総合型選抜 第4回（試験3月10日）、実践女子大学のⅢ期（試験3月4日）などが3月に試験です。'],
    ['共通テストを受けてから出せる推薦はありますか？', 'あります。京都工芸繊維大学（出願1月20日〜27日）、名古屋大学（文学部以外、1月19日〜22日）、横浜市立大学の公募制推薦（1月5日〜22日）、静岡大学（1月25日〜29日）などです。共通テストに出願していることと、高校の校長の推薦が必要です。'],
    ['年明けの総合型選抜は、受かりにくいですか？', '回によって違います。国士舘大学のAO選抜Ⅲ期は2026年度に94人が受けて24人が合格（3.9倍）で、Ⅰ期の2.0倍より高くなりました。立正大学の探究実践型 後期は1人が受けて1人が合格でした。募集人員が少ない回が多いので、大学の公表している入試結果で確かめます。'],
  ];
  // [受付の始まり（分からないときは空）, 締切, 国公立pub/私立pri, 大学別ページか公式ページ, 大学, 入試, 出願, 試験・発表, 主な条件]。締切の早い順
  const ROWS = [
    ['2026-12-17', '2026-12-22', 'pub', 'shinshu-suisen', '信州大学 経法学部', '学校推薦型選抜Ⅱ（共通テストあり）', '12月17日〜22日（必着）', '発表 2月10日', '校長の推薦、合格したら入学'],
    ['2026-12-16', '2026-12-23', 'pub', 'nara-wu-sougou', '奈良女子大学 理・生活環境・工学部', '学校推薦型選抜（共通テストあり）', '12月16日〜23日', '生活環境は面接 1月31日、発表 2月5日', '校長の推薦'],
    ['', '2027-01-05', 'pri', 'https://www.kyoto-art.ac.jp/admission/interview2/', '京都芸術大学', '総合型選抜4期 テーマ選択型', '1月5日 23時59分まで', '試験 1月27日（オンライン面接）、発表 2月5日', '合格しても、ほかの大学と併願できる'],
    ['2026-12-01', '2027-01-05', 'pri', 'https://kobe.jue.ac.jp/entry_kobe/entry_schedule_kobe/', '日本経済大学', '総合型選抜 4期', '12月1日〜1月5日（書類は必着）', '試験 1月9日、発表 1月18日', '専願'],
    ['2026-12-14', '2027-01-05', 'pri', 'https://www.saigaku.ac.jp/wp-content/uploads/application-guidelines/2027/yoko.pdf', '埼玉学園大学', '総合型選抜 面接型 1月期', '12月14日〜1月5日（17時必着）', '試験 1月9日、発表 1月14日', '専願。評定の基準なし'],
    ['2026-12-14', '2027-01-08', 'pri', 'https://juken.hyogo-dai.ac.jp/exam/system/', '兵庫大学', '総合型選抜 マッチング入試 Ⅳ期', '12月14日〜1月8日（消印有効）', '試験 1月16日、発表 1月23日', '専願'],
    ['2027-01-04', '2027-01-08', 'pub', 'tsukubatech-sougou', '筑波技術大学 産業技術学部（聴覚）', '総合型選抜 第2回', '1月4日〜8日（必着）', '試験 1月23日、発表 1月29日', '聴覚に障害のある人が対象（程度の条件あり）。医師の診断書がいる。評定の基準なし'],
    ['2026-09-01', '2027-01-12', 'pri', 'dhw-sougou', 'デジタルハリウッド大学', '総合型選抜 コア選考 3期', '9月1日〜1月12日（消印有効）', '試験 1月24日、発表 1月29日', '専願'],
    ['2027-01-06', '2027-01-12', 'pri', 'https://www.tku.ac.jp/exam/entrance/ss-s.html', '東京経済大学', 'スカラシップ選抜 第2期', '1月6日〜12日（消印有効）', '試験 2月3日、発表 2月12日', '専願。評定は全体3.5以上、外国語・国語・数学が各3.3以上。英検は準1級以上でCSE2500以上（ほかの資格でも出せる）'],
    ['2026-12-28', '2027-01-12', 'pub', 'tcue-suisen', '高崎経済大学 地域政策学部', '学校推薦型選抜Ⅱ（共通テストあり）', 'Webの登録 12月28日〜1月12日、書類は1月4日〜12日（消印有効）', '共通テスト3教科3科目と書類だけ、発表 2月5日', '現役、校長の推薦、合格したら入学。評定の数字の基準なし'],
    ['2027-01-05', '2027-01-13', 'pri', 'kokushikan-sougou', '国士舘大学 政経・理工・法・文・21世紀アジア学部', 'AO選抜Ⅲ期', '1月5日〜13日', '試験 1月31日、発表 2月12日', '国士舘が第一志望'],
    ['2027-01-04', '2027-01-14', 'pri', 'https://admission.josai.ac.jp/examination/schedule/economics-47849-70781/', '城西大学 経済・総合政策・経営・理（化学・生命科学科）・薬学部', '総合型選抜 C日程（面接型）', '1月4日〜14日（消印有効）', '試験 1月22日、発表 1月29日', '併願できる'],
    ['2027-01-04', '2027-01-14', 'pri', 'https://www.shumei-u.ac.jp/admission/overview', '秀明大学 総合経営・グローバルマネジメント・観光ビジネス学部', '総合型選抜 資格検定型・探究学習型 A日程', '1月4日〜14日（消印有効）', '試験 1月24日か31日、発表 2月5日', '面接は原則オンライン。専願か併願かは要項で確認'],
    ['2027-01-04', '2027-01-15', 'pri', 'bunkyo-sougou', '文教大学 情報学部（データサイエンス・メディア表現学科）', '総合型選抜 3期', '1月4日〜15日（消印有効）', '試験 1月23日、発表 1月30日', 'メディア表現は英検2級などの資格が必要。専願か併願かは要項で確認'],
    ['2026-09-01', '2027-01-15', 'pri', 'https://jukennavi.tokyo-fukushi.ac.jp/admissions/comprehensive/', '東京福祉大学（2027年4月に開智大学へ改称予定）', '総合型選抜 AO型 後期Ⅰ', '9月1日〜1月15日（書類は必着）', '試験 1月23日、発表日は要項で確認', '専願と併願を選べる'],
    ['2027-01-05', '2027-01-15', 'pri', 'http://www.otemae.ac.jp/jukensei-navi/admission/index.php', '大手前大学 国際日本・建築＆芸術・現代社会・経営・健康栄養・人間情報学部（人間情報は第2回）', '総合型選抜 第3回（課題方式・英語方式・特技方式）', 'エントリーは1月5日〜15日（必着）。出願は2月11日〜24日', '面談 2月3日、発表 3月4日', '専願（エントリーのあと、出願するときから）'],
    ['2027-01-04', '2027-01-16', 'pri', 'https://nyushi.tgu.ac.jp/selection-total/', '太成学院大学', '総合型選抜 1月期', '1月4日〜16日（消印有効）', '試験 1月24日、発表 1月29日', '併願できる。定員に達したら締め切り'],
    ['2026-12-15', '2027-01-18', 'pri', 'https://www.takachiho.jp/exam/comprehensive-selection/', '高千穂大学', '総合型選抜 小論文提出型・高校生活PR型 第4回', '12月15日〜1月18日（消印有効）', '試験 1月25日、結果 1月30日', '専願。評定の最低基準なし'],
    ['2026-12-16', '2027-01-18', 'pri', 'https://univ.aino.ac.jp/ouen/admission/schedule/', '藍野大学 臨床工学科', '総合型選抜 臨床工学体験型 C日程', '12月16日〜1月18日', '試験 1月23日、発表 2月12日', '専願'],
    ['2026-12-21', '2027-01-19', 'pri', 'https://www.ogu.ac.jp/admissions/assets/files/admission/seido/2027/guide.pdf', '大阪学院大学', '総合型選抜 自己PR型（後期）', '12月21日〜1月19日（消印有効）', '試験 1月28日、発表 2月4日', '併願できる。活動や資格の実績'],
    ['2026-12-18', '2027-01-19', 'pri', 'https://www.jiu.ac.jp/entrance-exam/detail/id=21012', '城西国際大学', '総合型選抜 第4期', 'ネット登録 12月18日〜1月19日（書類は1月7日〜20日）', '試験 1月31日、発表 2月11日', '課題・活動・基礎能力テストから方式を選ぶ'],
    ['2027-01-06', '2027-01-19', 'pri', 'https://nyushi.rakuno.ac.jp/guidance/examination01.html', '酪農学園大学', '総合型選抜Ⅲ期（事前提出レポート型）', '1月6日〜19日 15時（書類は必着）', '面接 2月4日、発表 2月13日', '併願できる。行う学類は要項で確認'],
    ['2027-01-12', '2027-01-20', 'pri', 'https://www.toyoeiwa.ac.jp/daigaku/prospect/nyushi/data/nyugakusikenyoukou2027.pdf', '東洋英和女学院大学 人間社会学部', '総合型選抜 自己推薦 活動評価型（1月）', '1月12日〜20日（消印有効）', '試験 1月24日、発表 1月27日', '女子。併願できる。顧問やコーチなどの推薦'],
    ['2027-01-06', '2027-01-20', 'pri', 'kufs-sougou', '京都外国語大学', '総合型選抜 英語論述入試 B日程', '1月6日〜20日（書類は21日の消印有効）', '試験 2月4日、発表 2月12日', '併願できる。英語論述だけで合否が決まる'],
    ['2027-01-06', '2027-01-20', 'pri', 'kufs-sougou', '京都外国語大学', '総合型選抜 語学検定利用入試 D日程', '1月6日〜20日（書類は21日の消印有効）', '試験なし（検定・評定・書類）、発表 2月12日', '併願できる。英検CSE1798などの検定。評定の基準なし'],
    ['2026-12-21', '2027-01-20', 'pri', 'https://www.nichiyaku.ac.jp/admission/ao/', '日本薬科大学', '総合型選抜 面接型 Ⅳ期', '12月21日〜1月20日（消印有効）', '試験 1月25日、発表 2月2日', '専願。高校の校長の推薦'],
    ['2027-01-14', '2027-01-20', 'pub', 'tuat-sougou', '東京農工大学', '学校推薦型選抜（共通テストあり）', '1月14日〜20日（17時必着）', '面接なし、発表 2月10日', '校長の推薦。評定の数字の基準なし、合格したら入学'],
    ['2027-01-14', '2027-01-21', 'pub', 'otaru-sougou', '小樽商科大学 商学部 昼間コース', '学校推薦型選抜（共通テストあり）', '1月14日〜21日（必着）', '面接なし、発表 2月8日', '現役、校長の推薦、評定4.0以上（3.8以上で国数外のどれかが4.3以上でもよい）、合格したら入学。登録は1月7日から'],
    ['2026-12-14', '2027-01-21', 'pri', 'https://manavi.hoku-iryo-u.ac.jp/assets/pdf/nyushi/gakubu_youkou.pdf', '北海道医療大学 薬・歯・福祉マネジメント・臨床心理・臨床データサイエンス', '総合型選抜 1月（基礎学力評価型・オンライン活用型）', '12月14日〜1月21日', '試験 1月31日、発表 薬・歯は2月9日、ほかは2月13日', '評定の基準なし。合格しても入学の約束はいらない'],
    ['2027-01-15', '2027-01-21', 'pri', 'https://toin.ac.jp/ouen/examination/', '桐蔭横浜大学 医用工学部・現代教養学環', '総合型選抜（1月の回）', '1月15日〜21日 16時', '試験 1月26日、発表 1月30日', '専願か併願かは要項で確認'],
    ['2027-01-06', '2027-01-21', 'pri', 'https://www.suzuka-u.ac.jp/nyushi/nyushi-department/ao/', '鈴鹿医療科学大学 放射線・臨床検査・理学療法・看護以外', '総合型選抜 5期', '1月6日〜21日（消印有効）', '試験 1月29日、発表 2月10日', '専願と併願を選べる。評定の基準なし'],
    ['2026-12-01', '2027-01-21', 'pri', 'https://www.tama.ac.jp/admissions/exam/gs-comprehensive/', '多摩大学 グローバルスタディーズ学部', '総合型選抜 Ⅳ期（コミュニケーション方式）', '面談の予約は1月21日まで。出願は12月19日〜1月29日（消印有効）', '面談は出願の前、発表 2月5日', '事前の面談で内定した人だけが出願できる。併願できる'],
    ['2027-01-11', '2027-01-21', 'pri', 'japan-iu-sougou', '日本国際学園大学（旧 筑波学院大学）', '総合型選抜 面接タイプ 4期', '1月11日〜21日', '試験 1月30日、発表 2月8日', '専願。評定の基準の記載なし'],
    ['2027-01-04', '2027-01-21', 'pri', 'https://www.n-fukushi.ac.jp/ad/admissions/system/ao/', '日本福祉大学', 'AO入学試験 後期', '1月4日〜21日 10時（書類は22日必着）', '試験 2月6日、発表 2月13日', '専願。看護学部と理学療法学専攻は行わない'],
    ['2026-12-22', '2027-01-21', 'pri', 'https://www.tenri-u.ac.jp/ent/system/self_rec_moti/', '天理大学 人文・国際・医療学部', '自己アピール選抜 意欲重視型 第3期', '12月22日〜1月21日（必着）', '試験 2月2日、発表 2月10日', '専願。レポートなどを出す。オープンキャンパスへの参加が原則'],
    ['2027-01-05', '2027-01-22', 'pub', 'ycu-sougou', '横浜市立大学 国際教養・国際商・理・データサイエンス学部', '公募制学校推薦型選抜（共通テストあり）', '1月5日〜22日（必着）', '発表 2月10日', '校長の推薦、第1志望'],
    ['2027-01-18', '2027-01-22', 'pub', 'okayama-suisen', '岡山大学 経済学部', '学校推薦型選抜Ⅱ（共通テストあり）', '1月18日〜22日（必着）', '面接 1月30日、発表 2月10日', '評定4.3以上、合格したら入学'],
    ['2027-01-18', '2027-01-21', 'pub', 'yamagata-sougou', '山形大学 人文社会科学部、医学部 看護学科', '学校推薦型選抜Ⅱ（共通テストあり）', '1月18日〜21日（必着）。ネット登録は1月12日から', '面接 1月30日（看護と、人文社会の法律・公共政策・経済のコースだけ）、発表 2月10日', '校長の推薦、評定の数字の基準なし、合格したら入学。現役（人間文化コースは1浪まで）'],
    ['2027-01-18', '2027-01-22', 'pub', 'kumamoto-sougou', '熊本大学', '学校推薦型選抜Ⅱ（共通テストあり）', '1月18日〜22日', '試験 2月6日、発表 2月10日', '合格したら入学。学部・枠で評定や卒業年の条件が違う'],
    ['2027-01-18', '2027-01-22', 'pub', 'hyogo-suisen', '兵庫県立大学 工学部', '学校推薦型選抜（1月出願、共通テストあり）', 'ネット登録 1月18日〜22日', '面接 2月9日、発表 2月10日', '校長の推薦、合格したら入学'],
    ['2027-01-19', '2027-01-22', 'pub', 'nagoya-suisen', '名古屋大学 文学部以外', '学校推薦型選抜（共通テストあり）', '1月19日〜22日', '2次 2月8日、発表 2月10日', '校長の推薦'],
    ['2027-01-20', '2027-01-26', 'pub', 'ushizuoka-suisen', '静岡県立大学 薬学部・国際関係学部', '学校推薦型選抜（共通テストを課す）', '1月20日〜26日（17時必着）', '試験 2月6日、発表 2月10日', '校長の推薦、合格したら入学。評定は薬が数理英4.3以上、国際関係が全体4.0以上など。国際関係は静岡県内の高校で、本人か保護者の住民票も県内'],
    ['2027-01-18', '2027-01-22', 'pub', 'ncu-suisen', '名古屋市立大学（医学科・リハビリ・薬学部は1月4日から）', '学校推薦型選抜B（共通テストあり）', '1月18日〜22日（16時必着）', '面接は医学科・リハビリ・薬・理だけで2月7日、発表 2月10日', '校長の推薦、合格したら入学。評定の基準は学部で違う。理は数学Ⅲ・Cの履修も条件'],
    ['2027-01-18', '2027-01-22', 'pub', 'kochi-sougou', '高知大学 教育学部、数学物理学科、海洋資源科学科', '学校推薦型選抜Ⅱ（共通テストあり）', '1月18日〜22日（必着）', '試験 1月30日、発表 2月10日', '校長の推薦、合格したら入学。評定は教育・数学物理が3.8以上、海洋資源は数字の基準なし（専門推薦は4.3以上）'],
    ['2027-01-18', '2027-01-22', 'pub', 'kagawa-sougou', '香川大学 法・経済・創造工・農学部', '学校推薦型選抜Ⅱ（共通テストあり）', '1月18日〜22日（書類は22日17時必着）', '書類と共通テストだけ、発表 2月10日', '校長の推薦、現役だけ（農は2026年3月の卒業も可）、合格したら入学。評定は法・創造工・農が概評B以上、経済は4教科が4.0以上'],
    ['2027-01-19', '2027-01-22', 'pub', 'tottori-sougou', '鳥取大学 地域学部 国際地域文化コース、工学部（機械物理系以外）', '学校推薦型選抜Ⅱ（共通テストあり）', '1月19日〜22日（消印有効）', '面接 2月5日、発表 2月10日', '校長の推薦、評定の数字の基準なし、合格したら入学。国際地域文化・化学バイオ系・土木系は現役だけ。登録は1月13日から'],
    ['2027-01-19', '2027-01-22', 'pub', 'tokushima-sougou', '徳島大学', '学校推薦型選抜Ⅱ（共通テストあり）', '1月19日〜22日15時（書類は22日17時必着）', '1次の結果 2月4日、試験 2月7日、発表 2月10日', '校長の推薦、合格したら入学。評定は学部で3.5〜4.3以上、1校の人数制限なし。総合科学・看護・放射線・検査・理工の多く・生物資源産業は現役だけ、ほかは2025年4月以降の卒業も可'],
    ['2027-01-12', '2027-01-22', 'pub', 'nitech-sougou', '名古屋工業大学', '学校推薦型選抜Ⅱ（共通テストあり）', '登録 1月12日〜22日、書類 1月19日〜22日', '面接 1月29日、発表 2月9日', '校長の推薦、学習成績概評AかB（3.5以上）、合格したら入学'],
    ['2027-01-19', '2027-01-22', 'pub', 'tohoku-ao', '東北大学 文・法・経済・理・医・歯・薬・工・農', 'AO入試Ⅲ期（共通テストあり）', '1月19日〜22日（郵送必着）', '発表 2月10日', '合格したら入学'],
    ['2027-01-19', '2027-01-22', 'pub', 'gifu-suisen', '岐阜大学 医学部医学科・工学部', '学校推薦型選抜Ⅱ（共通テストあり）', '1月19日〜22日', '試験 1月28日〜30日、発表 2月8日', '校長の推薦'],
    ['2026-09-01', '2027-01-22', 'pri', 'https://www.rku.ac.jp/with/admissions/ao/challenge/', '流通経済大学', '総合型選抜 課題チャレンジ型 5期', '9月1日〜1月22日（消印有効）', '試験 2月2日、発表 2月6日', '専願。小論文・探究の成果・資格などから選ぶ'],
    ['2026-09-01', '2027-01-22', 'pri', 'https://www.rku.ac.jp/with/admissions/ao/faculty/', '流通経済大学', '総合型選抜 学部専願型 4期', '9月1日〜1月22日（消印有効）', '試験 2月2日、発表 2月6日', '専願。志望理由書と小論文を前もって出す'],
    ['2027-01-06', '2027-01-22', 'pri', 'https://nyuusi.asahi-u.ac.jp/admission/schedule.html', '朝日大学 法学部', '特別選抜入試（総合型） Ⅰ期', '1月6日〜22日（書類は25日必着）', '試験 2月6日、発表 2月17日', '併願できる。2027年度は法学部だけで行う'],
    ['2026-12-11', '2027-01-25', 'pri', 'https://www.tuis.ac.jp/examinee/examination/department/sougou-202612/', '東京情報大学', '総合型選抜 Ⅴ期', '12月11日〜1月25日（必着）', '試験 1月29日、発表 2月10日', '併願できる。総合情報学部はレポートを出す'],
    ['2027-01-18', '2027-01-25', 'pub', 'mie-sougou', '三重大学 工学部 総合工学科（機械工学・情報工学コース）', '学校推薦型選抜Ⅱ（共通テストあり）', '1月18日〜25日（書類は19日から、17時必着）', '1次の結果 2月4日、面接 2月8日、発表 2月10日', '校長の推薦、学習成績概評B以上（3.5以上）、1浪まで、合格したら入学'],
    ['2027-01-04', '2027-01-26', 'pri', 'ssu-sougou', '静岡産業大学', '総合型選抜 2月期（参加型・自己推薦型）', '1月4日〜26日', '試験 2月4日、発表 2月15日', '専願。評定の基準の記載なし'],
    ['2027-01-05', '2027-01-26', 'pri', 'https://jyuken.bunri-u.ac.jp/admissions/ex-admissions/coordination/', '徳島文理大学', '総合型選抜 Ⅳ期', '1月5日〜26日（消印有効）', '面接は出願後、1月31日まで、発表 2月16日', '体験型・作文型・資格利用型から選ぶ。専願か併願かは要項で確認'],
    ['2027-01-07', '2027-01-26', 'pri', 'https://www.sojo-u.ac.jp/nyushi/admissions/examlist/faculty/', '崇城大学 芸術学部', '実技選抜 後期', '1月7日〜26日（書類は消印有効）', '試験 2月8日、発表 2月22日', '併願できる。実技の課題は前もって公開'],
    ['2027-01-04', '2027-01-26', 'pri', 'https://www.saigaku.ac.jp/wp-content/uploads/application-guidelines/2027/yoko.pdf', '埼玉学園大学', '総合型選抜 面接型 2月期①', '1月4日〜26日（17時必着）', '試験 2月3日、発表 2月9日', '専願。評定の基準なし'],
    ['2026-12-28', '2027-01-26', 'pri', 'https://www.dcu.ac.jp/other/exam/integrated/index.html', '田園調布学園大学', '総合型選抜 探究型・活動型 Ⅴ期', '12月28日〜1月26日（書類は28日必着）', '試験 2月1日、発表 2月3日', '専願。活動型は部活動や生徒会などの経験'],
    ['2027-01-22', '2027-01-26', 'pub', 'kagoshima-sougou', '鹿児島大学 農学部 農学科', '学校推薦型選抜Ⅱ（共通テストあり）', '1月22日〜26日（郵送必着）', '書類と共通テストだけ、発表 2月10日', '評定の数字の基準なし、2024年3月以降の卒業も可、合格したら入学。登録は1月15日から'],
    ['2027-01-20', '2027-01-26', 'pub', 'miyazaki-sougou', '宮崎大学 農学部 農学科', '総合型選抜Ⅱ（共通テストあり）', '1月20日〜26日（17時必着）', '書類と共通テストだけ、発表 2月10日', '評定の基準なし、合格したら入学'],
    ['2027-01-19', '2027-01-26', 'pub', 'shimane-sougou', '島根大学 総合理工学部・材料エネルギー学部', '学校推薦型選抜Ⅱ 女子枠（共通テストあり）', '1月19日〜26日（必着）', '面接 2月5日、発表 2月10日', '校長の推薦、評定3.5以上、1浪まで、合格したら入学'],
    ['2027-01-18', '2027-01-26', 'pub', 'kankyo-u-sougou', '公立鳥取環境大学', '学校推薦型選抜Ⅱ型（鳥取県内の高校、共通テストあり）', '1月18日〜26日', '面接 1月31日、発表 2月9日', '校長の推薦、合格したら入学。評定の基準の記載なし'],
    ['2027-01-20', '2027-01-27', 'pub', 'kit-suisen', '京都工芸繊維大学', '学校推薦型選抜（共通テストあり）', '1月20日〜27日（消印有効）', '面接なし、発表 2月10日', '評定の基準なし、合格したら入学'],
    ['2027-01-18', '2027-01-28', 'pub', 'saga-sougou', '佐賀大学 経済・理工・農・教育学部、コスメティックサイエンス学環', '総合型選抜Ⅱ（共通テストあり）', '1月18日〜28日（17時必着）', '書類と共通テストだけ、発表 2月9日', '評定の基準なし、合格したら入学。登録は1月12日から'],
    ['2027-01-12', '2027-01-28', 'pri', 'https://kobe.jue.ac.jp/entry_kobe/entry_schedule_kobe/', '日本経済大学', '総合型選抜 5期', '1月12日〜28日（書類は必着）', '試験 2月6日、発表 2月15日', '専願'],
    ['2027-01-15', '2027-01-28', 'pri', 'https://www.shumei-u.ac.jp/admission/overview', '秀明大学 総合経営・グローバルマネジメント・観光ビジネス学部', '総合型選抜 資格検定型・探究学習型 B日程', '1月15日〜28日（消印有効）', '試験 2月7日、発表 2月12日', '面接は原則オンライン。専願か併願かは要項で確認'],
    ['2027-01-05', '2027-01-28', 'pri', 'https://www.jobu.ac.jp/admission/business/', '上武大学 ビジネス情報学部', '総合型選抜 B方式 第5回', '1月5日〜28日（消印有効）', '試験 2月11日、発表 2月18日', '併願できる'],
    ['2027-01-25', '2027-01-28', 'pri', 'https://www.nihon-u.ac.jp/assets/sogo_kokusai_26709.pdf', '日本大学 国際関係学部', '総合型選抜 第4期', '書類の提出 1月25日〜28日（必着）。通過した人の出願は2月15日〜18日', '試験 2月27日、発表 3月12日', '第一志望。活動の実績や高大連携の授業への参加など'],
    ['2027-01-18', '2027-01-29', 'pri', 'musashino-sougou', '武蔵野大学 データサイエンス学科（通信制）', '総合型選抜Ⅲ期（オンライン面接型）', '1月18日〜29日', '試験 2月21日、発表 3月3日', '通信制の学科だけ'],
    ['2027-01-25', '2027-01-29', 'pub', 'shizuoka-suisen', '静岡大学 教育・情報・理・工・農・グローバル共創科学部', '学校推薦型選抜（共通テストを課す、1月出願）', '1月25日〜29日（17時必着）', '試験 2月6日', '校長の推薦、合格したら入学'],
    ['2027-01-13', '2027-02-01', 'pri', 'keio-tsushin', '慶應義塾大学 通信教育課程（4月入学）', '書類選考（志望理由書・書評）', '1月13日〜2月1日', '結果 3月中旬', '試験・面接なし'],
    ['2027-01-25', '2027-02-02', 'pub', 'muroran-sougou', '室蘭工業大学 理工学部 昼間コース', '学校推薦型選抜（共通テストあり）', '1月25日〜2月2日（消印有効）', '面接なし、発表 2月10日', '現役、校長の推薦、評定の数字の基準なし、合格したら入学。入力は1月22日から'],
    ['2026-12-14', '2027-02-02', 'pri', 'https://www.kinran.ac.jp/cheer/exam/', '千里金蘭大学 栄養・教育学部', '総合型選抜 エクステンドAO（2月）', '12月14日〜2月2日（必着）', '試験 2月7日、発表 2月15日', '女子。専願と併願を選べる'],
    ['2026-09-01', '2027-02-02', 'pri', 'https://www.rku.ac.jp/with/admissions/ao/subject/', '流通経済大学', '総合型選抜 得意科目型 3期', '9月1日〜2月2日（消印有効）', '試験 2月13日、発表 2月18日', '併願できる'],
    ['2026-12-28', '2027-02-02', 'pri', 'https://www.dcu.ac.jp/other/exam/integrated/index.html', '田園調布学園大学', '総合型選抜 探究型・活動型 Ⅵ期', '12月28日〜2月2日（書類は5日必着）', '試験 2月12日、発表 2月15日', '専願。活動型は部活動や生徒会などの経験'],
    ['2027-01-25', '2027-02-03', 'pub', 'kaiyodai-sougou', '東京海洋大学 海洋政策文化学科', '学校推薦型選抜A（共通テストあり）', '1月25日〜2月3日', '面接なし、発表 2月10日', '現役か、2026年4月以降の卒業。校長の推薦、英検準2級以上など、合格したら入学'],
    ['2026-12-04', '2027-02-05', 'pri', 'https://www.tumh.ac.jp/asset/pdf/admission/2027/entrance_exam_guideline_ver2.pdf', '宝塚医療大学 観光学部', '総合型選抜 講義入試 5期', '12月4日〜2月5日（消印有効）', '試験 2月13日、発表 2月19日', '専願。当日に講義を受け、確認テストと面接'],
    ['2027-01-27', '2027-02-09', 'pri', 'https://www.saigaku.ac.jp/wp-content/uploads/application-guidelines/2027/yoko.pdf', '埼玉学園大学', '総合型選抜 面接型 2月期②', '1月27日〜2月9日（17時必着）', '試験 2月17日、発表 2月20日', '専願。評定の基準なし'],
    ['2027-01-25', '2027-02-09', 'pri', 'https://www.nims.ac.jp/jyuken/admission-system01-3.html', '日本医療科学大学', '総合型選抜 Ⅲ期', '1月25日〜2月9日（必着）', '試験 2月14日、発表 2月15日', '専願。評定の基準の記載なし'],
    ['2027-01-19', '2027-02-10', 'pri', 'https://www.takachiho.jp/exam/comprehensive-selection/', '高千穂大学', '総合型選抜 小論文提出型・高校生活PR型 第5回', '1月19日〜2月10日（消印有効）', '試験 2月17日、結果 2月22日', '専願。評定の最低基準なし'],
    ['2027-02-01', '2027-02-10', 'pri', 'https://ouen.seitoku.ac.jp/exam/cmn/pdf/entrance_exam_guide/2027/entrance_exam_guide14_yoko.pdf', '聖徳大学（女子のみ） 教育・心理・福祉・文・人間栄養・音楽学部', '総合型選抜 面接方式 併願制Ⅰ期', '2月1日〜10日', '試験 2月16日、発表 2月20日', '出願できるのは女性だけ。併願できる。成績の条件なし'],
    ['2027-02-02', '2027-02-10', 'pri', 'bunkyo-sougou', '文教大学 情報学部（データサイエンス・メディア表現学科）', '総合型選抜 4期', '2月2日〜10日（消印有効）', '試験 2月24日、発表 3月3日', 'メディア表現は英検2級などの資格が必要。専願か併願かは要項で確認'],
    ['2027-02-08', '2027-02-12', 'pri', 'edogawa-sougou', '江戸川大学 マス・コミュニケーション学科、こどもコミュニケーション学科', '総合型選抜 3期（総合評価型）', '2月8日〜12日（必着）', '試験 2月20日・27日、発表 3月9日', '併願できる'],
    ['2027-02-02', '2027-02-12', 'pri', 'kanto-gakuen-sougou', '関東学園大学', '総合型入試 5期', '2月2日〜12日（必着）', '試験 2月19日、発表 3月5日', '評定の基準の記載なし。小論文の題は前もって届く'],
    ['2027-01-29', '2027-02-12', 'pri', 'https://www.shumei-u.ac.jp/admission/overview', '秀明大学 総合経営・グローバルマネジメント・観光ビジネス学部', '総合型選抜 資格検定型・探究学習型 C日程', '1月29日〜2月12日（消印有効）', '試験 2月21日、発表 2月26日', '面接は原則オンライン。専願か併願かは要項で確認'],
    ['2027-02-05', '2027-02-12', 'pri', 'https://www.human.ac.jp/ad/examination/schedule/', '人間総合科学大学 心身健康科学・健康栄養・ヘルスフードサイエンス学科', '総合型選抜 適性試験方式 E日程', '2月5日〜12日（必着）', '試験 2月17日、発表 2月24日', '併願できる'],
    ['2027-01-05', '2027-02-13', 'pri', 'otsuma-sougou', '大妻女子大学', '総合型選抜 自己推薦型Ⅲ期', '1月5日〜2月13日（郵送必着）', '面接 2月24日、発表 2月26日', '女子。併願できる。行う学科は要項で確認'],
    ['2027-01-25', '2027-02-13', 'pri', 'https://nyushi.tgu.ac.jp/selection-total/', '太成学院大学', '総合型選抜 2月期', '1月25日〜2月13日（消印有効）', '試験 2月19日、発表 2月26日', '併願できる。定員に達したら締め切り'],
    ['2027-01-12', '2027-02-13', 'pri', 'kbu-sougou', '京都文教大学', '春期推薦入試 2月', '1月12日〜2月13日（消印有効）', '試験 2月19日、発表 2月26日', '専願。推薦書が必要。面接20分'],
    ['2027-01-18', '2027-02-16', 'pri', 'https://www.kuins.ac.jp/admission/assets/2689ce76d1bb0c364500d1a99a17fb643b62d1a8.pdf', '関西国際大学 情報・グローバル・心理・教育・経営学部', '総合型選抜 後期A日程', '1月18日〜2月16日', '面接 2月21日、発表 3月2日', '併願できる。成績の条件なし'],
    ['2027-01-28', '2027-02-16', 'pri', 'shukutoku-sougou', '淑徳大学 看護栄養学部以外の学部', '総合型選抜 2月', '1月28日〜2月16日（書類は17日必着）', '試験 2月25日、発表 3月3日', '専願と併願を選べる'],
    ['2027-01-04', '2027-02-16', 'pri', 'https://www.uhe.ac.jp/exam/r9/r9_env_ao_guide.pdf?oke', '人間環境大学 環境科学部', 'AO入試Ⅲ期', '1月4日〜2月16日（消印有効）', '試験 2月23日、発表 3月2日', '併願できる。評定の基準なし'],
    ['2027-02-10', '2027-02-16', 'pri', 'https://www.okiu.ac.jp/admissions/examination_system/sougou_b', '沖縄国際大学', '総合型選抜 B日程', '2月10日〜16日', '試験 3月3日（面接は3日〜5日）、発表 3月17日', '行う学科は要項で確認。専願か併願かは要項で確認'],
    ['2027-02-01', '2027-02-17', 'pri', 'https://www.tokaigakuen-u.ac.jp/lp/togaku-sogosenbatu/', '東海学園大学', '総合型選抜 後期', '2月1日〜17日', '試験 2月23日、発表 3月2日', '専願'],
    ['2026-12-22', '2027-02-18', 'pri', 'obirin-sougou', '桜美林大学', '総合型選抜 第4回（総合評価方式・探究入試 ディスカバ！育成型）', '12月22日〜2月18日', '試験 3月10日、発表 3月15日', '評定の基準なし'],
    ['2027-02-08', '2027-02-18', 'pri', 'https://www.tamagawa.jp/uni_admission/examination/ao/ao07.html', '玉川大学', '総合型入学審査 Ⅲ期', '2月8日〜18日（消印有効）', '面接 3月4日・5日、発表 3月12日', '併願できる。行う学科は要項で確認'],
    ['2027-02-12', '2027-02-18', 'pri', 'kufs-sougou', '京都外国語大学', '総合型選抜 語学検定利用入試 E日程', '2月12日〜18日（書類は19日の消印有効）', '試験なし（検定・評定・書類）、発表 3月8日', '併願できる。英検CSE1798などの検定。評定の基準なし'],
    ['2027-02-01', '2027-02-18', 'pri', 'https://info.tokoha-u.ac.jp/univ-admissions/schedule/index.html', '常葉大学', '総合能力入試 自己アピール型', '2月1日〜18日（消印有効）', '試験 3月3日、発表 3月18日', '行う学部は要項で確認'],
    ['2026-12-16', '2027-02-18', 'pri', 'https://info.bgu.ac.jp/examination/sougou/sougou-2', '文京学院大学 ヒューマン・データサイエンス・外国語・経営・人間学部', '2月総合型選抜', '12月16日〜2月18日（消印有効）', '試験 2月26日、発表 3月4日', '専願'],
    ['2027-02-01', '2027-02-18', 'pri', 'japan-iu-sougou', '日本国際学園大学（旧 筑波学院大学）', '総合型選抜 面接タイプ 5期', '2月1日〜18日', '試験 2月27日、発表 3月8日', '専願。評定の基準の記載なし'],
    ['2026-09-01', '2027-02-18', 'pri', 'https://jukennavi.tokyo-fukushi.ac.jp/admissions/comprehensive/', '東京福祉大学（2027年4月に開智大学へ改称予定）', '総合型選抜 AO型 後期Ⅱ', '9月1日〜2月18日（書類は必着）', '試験 2月23日、発表日は要項で確認', '専願と併願を選べる'],
    ['2027-02-16', '2027-02-19', 'pri', 'kokushikan-sougou', '国士舘大学 政経・21世紀アジア学部', 'AO選抜Ⅳ期', '2月16日〜19日', '試験 3月2日、発表 3月8日', '国士舘が第一志望'],
    ['2027-02-08', '2027-02-19', 'pri', 'https://www.t-kougei.ac.jp/admission/engineering/ao4/', '東京工芸大学 工学部', '総合型選抜 Ⅲ期（課題型）', '2月8日〜19日', '面接 2月27日、発表 3月4日', 'レポートなどの課題を出す'],
    ['2027-02-01', '2027-02-19', 'pri', 'https://nyuusi.asahi-u.ac.jp/admission/schedule.html', '朝日大学 法学部', '特別選抜入試（総合型） Ⅱ期', '2月1日〜19日（書類は20日必着）', '試験 2月26日、発表 3月5日', '併願できる。2027年度は法学部だけで行う'],
    ['2027-01-01', '2027-02-20', 'pri', 'https://www.tama.ac.jp/admissions/exam/gs-comprehensive/', '多摩大学 グローバルスタディーズ学部', '総合型選抜 Ⅴ期（コミュニケーション方式）', '面談の予約は2月20日まで。出願は2月4日〜3月1日（消印有効）', '面談は出願の前、発表 3月5日', '事前の面談で内定した人だけが出願できる。併願できる'],
    ['2027-02-15', '2027-02-22', 'pri', 'https://www.tiu.ac.jp/jukensei/entrance/ao/', '東京国際大学', 'AO入試 3月（総合評価型・資格評価型）', '2月15日〜22日', '面接 3月3日、発表 3月10日', '併願はできない'],
    ['2027-01-20', '2027-02-22', 'pri', 'https://www.tuis.ac.jp/examinee/examination/department/sougou-202612/', '東京情報大学', '総合型選抜 Ⅵ期', '1月20日〜2月22日（必着）', '試験 2月26日、発表 3月5日', '併願できる。総合情報学部はレポートを出す'],
    ['2027-01-25', '2027-02-23', 'pri', 'https://www.jiu.ac.jp/entrance-exam/detail/id=21012', '城西国際大学', '総合型選抜 第5期', 'ネット登録 1月25日〜2月23日（書類は2月15日〜24日）', '試験 3月4日、発表 3月15日', '課題・活動・基礎能力テストから方式を選ぶ'],
    ['2027-02-08', '2027-02-23', 'pri', 'https://adm.saitama-med.ac.jp/admission/comprehensive/', '埼玉医科大学 保健医療学部', '総合型選抜 Ⅲ', '2月8日〜23日（必着）', '試験 2月27日、発表 3月3日', '専願。評定の基準の記載なし'],
    ['2027-02-01', '2027-02-23', 'pri', 'https://www.dcu.ac.jp/other/exam/integrated/index.html', '田園調布学園大学', '総合型選抜 探究型・活動型 Ⅶ期', '2月1日〜23日（書類は25日必着）', '試験 3月1日、発表 3月3日', '専願。活動型は部活動や生徒会などの経験'],
    ['2027-02-17', '2027-02-24', 'pri', 'rissho-sougou', '立正大学 仏教・データサイエンス・地球環境科学部（環境システム学科）', '総合型選抜 探究実践型 後期', '2月17日〜24日', '試験 3月6日、発表 3月12日', '評定の基準なし、併願できる'],
    ['2027-02-15', '2027-02-24', 'pri', 'bunkyo-sougou', '文教大学 情報学部（データサイエンス・メディア表現学科）、文学部 中国語中国文学科', '総合型選抜 5期', '2月15日〜24日（消印有効）', '試験 3月4日、発表 3月9日', 'メディア表現は英検2級などの資格が必要。専願か併願かは要項で確認'],
    ['2027-02-01', '2027-02-24', 'pri', 'https://www.nichiyaku.ac.jp/admission/ao/', '日本薬科大学', '総合型選抜 面接型 Ⅴ期', '2月1日〜24日（消印有効）', '試験 2月27日、発表 3月6日', '専願。高校の校長の推薦'],
    ['2027-02-01', '2027-02-24', 'pri', 'https://www.shubun.ac.jp/exam/ao/', '修文大学 健康栄養・医療科学部', '総合型選抜 AO6期', '2月1日〜24日', '試験 3月5日、発表 3月12日', '専願。600字の事前課題'],
    ['2026-09-01', '2027-02-24', 'pri', 'dhw-sougou', 'デジタルハリウッド大学', '総合型選抜 特待生選考 2期', '9月1日〜2月24日（必着）', '書類審査 3月2日、面接 3月9日、発表 3月12日', '併願できる。実績を示すPDF（40ページ以内）が必要'],
    ['2027-02-16', '2027-02-25', 'pri', 'juntendo-sougou', '順天堂大学 スポーツ健康科学部', '総合型選抜Ⅲ（オンライン）', '2月16日〜25日', '試験 3月3日、発表 3月10日', '募集5人。数値の基準なし'],
    ['2027-02-08', '2027-02-25', 'pri', 'https://www.keiho-u.ac.jp/admission/guidance/schedule.html', '大阪経済法科大学', '学部AO入試 Ⅲ期', '2月8日〜25日', '試験 3月3日、発表 3月11日', '行う学部と条件は要項で確認'],
    ['2027-02-01', '2027-02-25', 'pri', 'https://www.jobu.ac.jp/admission/business/', '上武大学 ビジネス情報学部', '総合型選抜 B方式 第6回', '2月1日〜25日（消印有効）', '試験 3月5日、発表 3月11日', '併願できる'],
    ['2027-02-01', '2027-02-25', 'pri', 'https://www.jobu.ac.jp/admission/nursing/', '上武大学 看護学部', '総合型選抜 B方式 第4回', '2月1日〜25日（消印有効）', '試験 3月5日、発表 3月11日', '併願できる'],
    ['2027-02-15', '2027-02-25', 'pri', 'https://www.sagami-wu.ac.jp/exam/exam-info/admission-list/ao/', '相模女子大学 管理栄養学科以外', '総合型選抜 3月（アピールシート方式・部活動等シート方式）', '2月15日〜25日（15時必着）', '面接 3月2日、発表 3月9日', '女子。評定の基準なし。専願か併願かは要項で確認'],
    ['2027-02-10', '2027-02-25', 'pri', 'https://un.shijonawate-gakuen.ac.jp/ouen/examination/detail/sogo_aptitude/', '四條畷学園大学 リハビリテーション学部', '総合型選抜 授業体験型', '2月10日〜25日 15時（書類は消印有効）', '試験 3月7日、発表 3月11日', '専願。当日に体験授業を受けてレポートを書く'],
    ['2026-12-17', '2027-02-25', 'pri', 'https://juken.mizuho-c.ac.jp/c/admissions/overview/', '愛知みずほ大学', 'Be yourself入試 後期', '12月17日〜2月25日（消印有効）', '試験 3月6日、発表日は要項で確認', '併願できる。事前の課題がある'],
    ['2027-02-12', '2027-02-26', 'pri', 'https://www.suzuka-u.ac.jp/nyushi/nyushi-department/ao/', '鈴鹿医療科学大学 放射線・臨床検査・理学療法・看護以外', '総合型選抜 6期', '2月12日〜26日（消印有効）', '試験 3月5日、発表 3月12日', '専願と併願を選べる。評定の基準なし'],
    ['2027-02-12', '2027-02-26', 'pri', 'https://www.sugiyama-u.ac.jp/univ/admissions/ogo7gd0000000yg4-att/2027sougouyoko2.pdf', '椙山女学園大学 生活環境デザイン・英語英米・国際教養・人間共生・心理・情報デザイン・現代社会・現代マネジメント学科', '総合型選抜 自己アピール入試', '2月12日〜26日（消印有効）', '試験 3月5日、発表 3月12日', '女子。専願'],
    ['2027-02-12', '2027-02-27', 'pri', 'https://www.takachiho.jp/exam/comprehensive-selection/', '高千穂大学', '総合型選抜 小論文提出型・高校生活PR型 第6回', '2月12日〜27日（消印有効）', '試験 3月5日、結果 3月9日', '専願。評定の最低基準なし'],
    ['2027-01-14', '2027-02-28', 'pri', 'https://www.kobe-wu.ac.jp/exam/2027/system/', '神戸女子大学 文・教育・家政・健康福祉・心理学部', '総合型選抜 後期', '1月14日〜2月28日（消印有効）', '試験 3月7日、発表 3月14日', '併願できる'],
    ['2027-02-17', '2027-03-01', 'pri', 'https://www.osaka-sandai.ac.jp/admission/ao.html', '大阪産業大学', 'AO入試 後期', '2月17日〜3月1日', '試験 3月11日、発表 3月13日', '専願。学力試験なし、面接で選ぶ'],
    ['2027-02-17', '2027-03-01', 'pri', 'https://univ.aino.ac.jp/ouen/admission/schedule/', '藍野大学 作業療法学専攻', '総合型選抜 作業療法体験型 C日程', '2月17日〜3月1日', '試験 3月5日、発表 3月12日', '専願'],
    ['2027-02-15', '2027-03-01', 'pri', 'https://www.ntu.ac.jp/admissions/exam/schedule/sougou/', '帝京科学大学', '総合型選抜（共通テスト併用）', '2月15日〜3月1日（必着）', '試験 3月7日、発表 3月11日', '共通テストを受けていなくても出せる'],
    ['2027-02-08', '2027-03-01', 'pri', 'https://www.tumh.ac.jp/asset/pdf/admission/2027/entrance_exam_guideline_ver2.pdf', '宝塚医療大学 保健医療・和歌山保健医療学部', '総合型選抜 小論文入試 後期', '2月8日〜3月1日（消印有効）', '試験 3月9日、発表 3月16日', '専願と併願を選べる'],
    ['2027-02-05', '2027-03-01', 'pri', 'https://www.tumh.ac.jp/asset/pdf/admission/2027/entrance_exam_guideline_ver2.pdf', '宝塚医療大学 観光学部', '総合型選抜 講義入試 6期', '2月5日〜3月1日（消印有効）', '試験 3月9日、発表 3月16日', '専願。当日に講義を受け、確認テストと面接'],
    ['2026-09-01', '2027-03-02', 'pri', 'dhw-sougou', 'デジタルハリウッド大学', '総合型選抜 コア選考 4期', '9月1日〜3月2日（必着）', '試験 3月9日、発表 3月12日', '専願'],
    ['2027-02-17', '2027-03-02', 'pri', 'https://www.kuins.ac.jp/admission/assets/2689ce76d1bb0c364500d1a99a17fb643b62d1a8.pdf', '関西国際大学 情報・グローバル・心理・教育・経営学部', '総合型選抜 後期B日程', '2月17日〜3月2日', '面接 3月7日、発表 3月13日', '併願できる。成績の条件なし'],
    ['2027-02-05', '2027-03-02', 'pri', 'https://www.jissen.ac.jp/admission_guidance/information/qv8vbu00000c38p8-att/sougougata_youkou2027_0804.pdf', '実践女子大学', '総合型選抜 Ⅲ期', '2月5日〜3月2日 11時59分（書類は必着）', '試験 3月4日、発表 3月6日', '女子。専願'],
    ['2027-02-22', '2027-03-03', 'pri', 'https://www.meikai.ac.jp/03applicant/media/admissions_guide_undergraduate_2027_fixed.pdf', '明海大学 外国語・経済・不動産・ホスピタリティ・ツーリズム学部', '総合型選抜（AO）F日程', '2月22日〜3月3日（必着）', '試験 3月13日、発表 3月16日', '第一志望'],
    ['2027-02-19', '2027-03-03', 'pri', 'https://toin.ac.jp/ouen/examination/', '桐蔭横浜大学 全学部', '総合型選抜（3月の回）', '2月19日〜3月3日 16時', '試験 3月10日、発表 3月17日', '専願か併願かは要項で確認'],
    ['2027-02-22', '2027-03-03', 'pri', 'kanto-gakuen-sougou', '関東学園大学', '総合型入試 6期', '2月22日〜3月3日（必着）', '試験 3月8日、発表 3月17日', '評定の基準の記載なし。小論文の題は前もって届く'],
    ['2027-02-19', '2027-03-03', 'pri', 'https://www.andrew.ac.jp/nyushi/admission/index.html', '桃山学院大学 ビジネスデザイン学部', '総合型選抜 学科別選考入試（3月）', '2月19日〜3月3日', '試験 3月12日、発表 3月19日', '併願できる'],
    ['2027-02-18', '2027-03-04', 'pri', 'shukutoku-sougou', '淑徳大学', '総合型選抜 3月', '2月18日〜3月4日（書類は5日必着）', '試験 3月11日、発表 3月18日', '専願と併願を選べる'],
    ['2027-02-18', '2027-03-04', 'pri', 'https://ouen.seitoku.ac.jp/exam/cmn/pdf/entrance_exam_guide/2027/entrance_exam_guide14_yoko.pdf', '聖徳大学（女子のみ） 教育・心理・福祉・文・人間栄養・音楽学部', '総合型選抜 面接方式 併願制Ⅱ期', '2月18日〜3月4日', '試験 3月9日、発表 3月12日', '出願できるのは女性だけ。併願できる。心理学科はⅡ期の募集なし'],
    ['2027-02-22', '2027-03-04', 'pri', 'https://admission.josai.ac.jp/examination/schedule/economics-47849-70781/', '城西大学 経済・総合政策・経営・理（化学・生命科学科）・薬学部', '総合型選抜 D日程', '2月22日〜3月4日（必着）', '試験 3月10日、発表 3月13日', '専願'],
    ['2027-02-22', '2027-03-04', 'pri', 'https://www.fit.ac.jp/nyushi/daigaku/suisen_koki', '福岡工業大学 生命環境科学コース・社会環境学科', '専願制総合型選抜 後期', '2月22日〜3月4日（書類は5日必着）', '試験 3月9日、発表 3月13日', '専願。評定の基準あり（普通科は工3.6、社会環境3.4）'],
    ['2027-02-08', '2027-03-04', 'pri', 'ssu-sougou', '静岡産業大学', '総合型選抜 3月期（参加型・自己推薦型）', '2月8日〜3月4日', '試験 3月12日、発表 3月19日', '専願。評定の基準の記載なし'],
    ['2027-02-22', '2027-03-04', 'pri', 'https://www.tenri-u.ac.jp/ent/system/en_ext/', '天理大学 国際学部', '英語外部試験利用選抜 第3期', '2月22日〜3月4日（必着）', '発表 3月16日', '評定3.0以上と英語の検定。専願か併願かは要項で確認'],
    ['2027-02-15', '2027-03-04', 'pri', 'https://www.saigaku.ac.jp/wp-content/uploads/application-guidelines/2027/yoko.pdf', '埼玉学園大学', '総合型選抜 面接型 3月期', '2月15日〜3月4日（17時必着）', '試験 3月10日、発表 3月13日', '専願。評定の基準なし'],
    ['2027-02-01', '2027-03-05', 'pri', 'https://jyuken.bunri-u.ac.jp/admissions/ex-admissions/coordination/', '徳島文理大学', '総合型選抜 Ⅴ期', '2月1日〜3月5日（消印有効）', '面接は出願後、3月10日まで、発表 3月19日まで', '体験型・作文型・資格利用型から選ぶ。専願か併願かは要項で確認'],
    ['2027-03-01', '2027-03-05', 'pri', 'kbu-sougou', '京都文教大学', '春期推薦入試 3月', '3月1日〜5日（消印有効）', '試験 3月15日、発表 3月20日', '専願。推薦書が必要。面接20分'],
    ['2027-02-01', '2027-03-07', 'pri', 'https://www.tama.ac.jp/admissions/exam/gs-comprehensive/', '多摩大学 グローバルスタディーズ学部', '総合型選抜 Ⅵ期（コミュニケーション方式）', '面談の予約は3月7日まで。出願は3月4日〜15日（消印有効）', '面談は出願の前、発表 3月19日', '事前の面談で内定した人だけが出願できる。併願できる'],
    ['2027-02-03', '2027-03-08', 'pri', 'https://www.kinran.ac.jp/cheer/exam/', '千里金蘭大学 栄養・教育学部', '総合型選抜 エクステンドAO（3月）', '2月3日〜3月8日（必着）', '試験 3月11日、発表 3月12日', '女子。専願と併願を選べる'],
    ['2027-02-13', '2027-03-08', 'pri', 'nara-u-sougou', '奈良大学 国文・地理・心理・総合社会', 'AO入試 第3回', '2月13日〜3月8日（書類は9日必着）', '試験 3月20日、発表 3月22日', '専願。評定の基準の記載なし'],
    ['2027-02-15', '2027-03-08', 'pri', 'https://nyushi.tgu.ac.jp/selection-total/', '太成学院大学', '総合型選抜 3月期', '2月15日〜3月8日（消印有効）', '試験 3月15日、発表 3月15日', '併願できる。定員に達したら締め切り'],
    ['2027-02-22', '2027-03-08', 'pri', 'https://nyuusi.asahi-u.ac.jp/admission/schedule.html', '朝日大学 法学部', '特別選抜入試（総合型） Ⅲ期', '2月22日〜3月8日（書類は10日必着）', '試験 3月15日、発表 3月19日', '併願できる。2027年度は法学部だけで行う'],
    ['2027-02-22', '2027-03-09', 'pri', 'https://www.tezukayama-u.ac.jp/admission/admissions/admissions_office_ao03/', '帝塚山大学', '総合型選抜 3月自由応募型', '2月22日〜3月9日（消印有効）', '試験 3月13日、発表 3月14日', '専願'],
    ['2027-02-24', '2027-03-09', 'pri', 'https://nyushi.rakuno.ac.jp/guidance/examination01.html', '酪農学園大学', '総合型選抜Ⅳ期（事前提出レポート型）', '2月24日〜3月9日 15時（書類は必着）', '面接 3月15日、発表 3月18日', '併願できる。行う学類は要項で確認'],
    ['2027-02-23', '2027-03-09', 'pri', 'gmu-sougou', 'ぐんま未来大学（旧 桐生大学）', '総合型選抜 Ⅲ期', '2月23日〜3月9日 13時（必着）', '試験 3月12日、発表 3月17日', '事前課題と面接。オープンキャンパスなどの参加が条件'],
    ['2027-02-15', '2027-03-09', 'pri', 'https://www.shumei-u.ac.jp/admission/overview', '秀明大学 総合経営・グローバルマネジメント・観光ビジネス学部', '総合型選抜 資格検定型・探究学習型 D日程', '2月15日〜3月9日（消印有効）', '試験 3月15日、発表 3月16日', '面接は原則オンライン。専願か併願かは要項で確認'],
    ['2027-02-22', '2027-03-09', 'pri', 'https://www.nims.ac.jp/jyuken/admission-system01-4.html', '日本医療科学大学', '総合型選抜 Ⅳ期', '2月22日〜3月9日（必着）', '試験 3月14日、発表 3月15日', '専願。評定の基準の記載なし'],
    ['2026-09-01', '2027-03-10', 'pri', 'https://jukennavi.tokyo-fukushi.ac.jp/admissions/comprehensive/', '東京福祉大学（2027年4月に開智大学へ改称予定）', '総合型選抜 AO型 後期Ⅲ', '9月1日〜3月10日（書類は必着）', '試験 3月11日、発表日は要項で確認', '専願と併願を選べる'],
    ['2027-03-01', '2027-03-11', 'pri', 'https://www.takachiho.jp/exam/comprehensive-selection/', '高千穂大学', '総合型選抜 小論文提出型・高校生活PR型 第7回', '3月1日〜11日（消印有効）', '試験 3月17日、結果 3月19日', '専願。評定の最低基準なし'],
    ['2027-02-26', '2027-03-11', 'pri', 'https://www.tuis.ac.jp/examinee/examination/department/sougou-202612/', '東京情報大学', '総合型選抜 Ⅶ期', '2月26日〜3月11日（必着）', '試験 3月15日、発表 3月16日', '併願できる。総合情報学部はレポートを出す'],
    ['2027-03-08', '2027-03-12', 'pri', 'https://www.toyoeiwa.ac.jp/daigaku/prospect/nyushi/data/nyugakusikenyoukou2027.pdf', '東洋英和女学院大学 人間社会学部', '総合型選抜 専願3期', '3月8日〜12日（消印有効）', '試験 3月16日、発表 3月18日', '女子。専願'],
    ['2027-03-01', '2027-03-12', 'pri', 'https://www.nichiyaku.ac.jp/admission/ao/', '日本薬科大学', '総合型選抜 面接型 Ⅵ期', '3月1日〜12日（消印有効）', '試験 3月18日、発表 3月23日', '専願。高校の校長の推薦'],
    ['2027-02-01', '2027-03-14', 'pri', 'https://manavi.hoku-iryo-u.ac.jp/assets/pdf/nyushi/gakubu_youkou.pdf', '北海道医療大学 薬・歯・福祉マネジメント・臨床心理・臨床データサイエンス', '総合型選抜 3月（基礎学力評価型・オンライン活用型）', '2月1日〜3月14日', '試験 3月18日、発表 3月24日', '評定の基準なし。合格しても入学の約束はいらない'],
    ['2027-03-08', '2027-03-15', 'pri', 'https://www.t-kougei.ac.jp/admission/engineering/ao4/', '東京工芸大学 工学部', '総合型選抜 Ⅳ期（課題型）', '3月8日〜15日', '面接 3月23日、発表 3月24日', 'レポートなどの課題を出す'],
    ['2027-03-01', '2027-03-15', 'pri', 'gifu-iryo-sougou', '岐阜医療科学大学', '総合型選抜 適性検査型 Ⅳ期', '3月1日〜15日 15時（書類は16日必着）', '試験 3月23日、発表 3月25日', '併願できる'],
    ['2027-03-05', '2027-03-15', 'pri', 'https://nyuusi.asahi-u.ac.jp/admission/schedule.html', '朝日大学 法学部', '特別選抜入試（総合型） Ⅳ期', '3月5日〜15日（書類は16日必着）', '試験 3月23日、発表 3月23日', '併願できる。2027年度は法学部だけで行う'],
    ['2027-02-15', '2027-03-16', 'pri', 'https://kobe.jue.ac.jp/entry_kobe/entry_schedule_kobe/', '日本経済大学', '総合型選抜 6期', '2月15日〜3月16日（書類は必着）', '試験 3月19日、発表 3月20日', '専願'],
    ['2026-09-01', '2027-03-18', 'pri', 'https://jukennavi.tokyo-fukushi.ac.jp/admissions/comprehensive/', '東京福祉大学（2027年4月に開智大学へ改称予定）', '総合型選抜 AO型 後期Ⅳ', '9月1日〜3月18日（書類は必着）', '試験 3月23日、発表日は要項で確認', '専願と併願を選べる'],
    ['2027-01-04', '2027-03-24', 'pri', 'ssu-sougou', '静岡産業大学', '総合型選抜 しずおか未来入試', '1月4日〜3月24日', '日程は大学が指定', '静岡県内の高校に在籍し、2027年3月に卒業見込みの人だけ。専願'],
  ];
  const NPRI = new Set(ROWS.filter(r => r[2] === 'pri').map(r => r[4].split(' ')[0])).size, COLS = ['大学', '入試', '出願', '試験・発表', '主な条件'];
  // 学部がおもに学ぶキャンパスの都道府県。表を地域でしぼるときに使う
  const PREF = { 香川大学: '香川', 札幌医科大学: '北海道', 山形県立保健医療大学: '山形', 茨城県立医療大学: '茨城', 群馬県立県民健康科学大学: '群馬', 石川県立看護大学: '石川', 旭川市立大学: '北海道', 秋田公立美術大学: '秋田', 山梨県立大学: '山梨', 愛知県立芸術大学: '愛知', 福島県立医科大学: '福島', 奈良県立大学: '奈良', 芸術文化観光専門職大学: '兵庫', 敦賀市立看護大学: '福井', 千葉県立保健医療大学: '千葉', 青森県立保健大学: '青森', 石川県立大学: '石川', 公立小松大学: '石川', 釧路公立大学: '北海道', 名寄市立大学: '北海道', 札幌市立大学: '北海道', 三条市立大学: '新潟', 公立鳥取環境大学: '鳥取', 山陽小野田市立山口東京理科大学: '山口', 周南公立大学: '山口', 公立諏訪東京理科大学: '長野', 公立千歳科学技術大学: '北海道', 長岡造形大学: '新潟', 秋田県立大学: '秋田', 富山県立大学: '富山', 尾道市立大学: '広島', 福山市立大学: '広島', 長野県立大学: '長野', 公立はこだて未来大学: '北海道', 福知山公立大学: '京都', 山口県立大学: '山口', 島根県立大学: '島根', 下関市立大学: '山口', 高知県立大学: '高知', 新潟県立大学: '新潟', 長崎県立大学: '長崎', 熊本県立大学: '熊本', 名桜大学: '沖縄', 静岡県立大学: '静岡', 名古屋市立大学: '愛知', 小樽商科大学: '北海道', 筑波技術大学: '茨城', 室蘭工業大学: '北海道', 東京海洋大学: '東京', 鳥取大学: '鳥取', 島根大学: '島根', 高知大学: '高知', 徳島大学: '徳島', 宮崎大学: '宮崎', 佐賀大学: '佐賀', 名古屋工業大学: '愛知', 東京農工大学: '東京', 京都文教大学: '京都', 国士舘大学: '東京', 桜美林大学: '東京', 立正大学: '東京・埼玉', 横浜市立大学: '神奈川', 高千穂大学: '東京', 城西大学: '埼玉', 多摩大学: '神奈川', 東洋英和女学院大学: '神奈川', デジタルハリウッド大学: '東京', 淑徳大学: '千葉・埼玉・東京', 江戸川大学: '千葉', 玉川大学: '東京', 聖徳大学: '千葉', 明海大学: '千葉', 城西国際大学: '千葉', 桐蔭横浜大学: '神奈川', 文京学院大学: '東京・埼玉', 東京工芸大学: '神奈川', 東京国際大学: '埼玉・東京', 埼玉医科大学: '埼玉', 順天堂大学: '千葉', 帝京科学大学: '東京・山梨',
    奈良女子大学: '奈良', 京都芸術大学: '京都', 兵庫大学: '兵庫', 藍野大学: '大阪', 大阪学院大学: '大阪', 京都外国語大学: '京都', 高崎経済大学: '群馬', 兵庫県立大学: '兵庫', 京都工芸繊維大学: '京都', 千里金蘭大学: '大阪', 関西国際大学: '兵庫', 大阪経済法科大学: '大阪', 神戸女子大学: '兵庫', 大阪産業大学: '大阪', 帝塚山大学: '奈良',
    信州大学: '長野', 鈴鹿医療科学大学: '三重', 人間環境大学: '愛知', 東海学園大学: '愛知', 常葉大学: '静岡', 椙山女学園大学: '愛知', 名古屋大学: '愛知', 岐阜大学: '岐阜', 静岡大学: '静岡', 静岡産業大学: '静岡', 奈良大学: '奈良', ぐんま未来大学: '群馬', 関東学園大学: '群馬', 日本国際学園大学: '茨城・宮城',
    酪農学園大学: '北海道', 北海道医療大学: '北海道', 東北大学: '宮城', 岡山大学: '岡山', 福岡工業大学: '福岡', 武蔵野大学: '通信制', 慶應義塾大学: '通信制',
    熊本大学: '熊本', 山形大学: '山形', 三重大学: '三重', 鹿児島大学: '鹿児島', 大妻女子大学: '東京', 東京経済大学: '東京', 実践女子大学: '東京', 東京福祉大学: '東京・群馬', 流通経済大学: '茨城・千葉', 秀明大学: '千葉', 東京情報大学: '千葉', 埼玉学園大学: '埼玉', 日本薬科大学: '埼玉・東京', 日本医療科学大学: '埼玉', 人間総合科学大学: '埼玉', 田園調布学園大学: '神奈川', 相模女子大学: '神奈川', 文教大学: '神奈川', 上武大学: '群馬',
    桃山学院大学: '大阪', 太成学院大学: '大阪', 四條畷学園大学: '大阪', 大手前大学: '兵庫', 天理大学: '奈良', '宝塚医療大学 保健医療・和歌山保健医療学部': '兵庫・和歌山', '宝塚医療大学 観光学部': '兵庫・沖縄',
    日本福祉大学: '愛知', 修文大学: '愛知', 愛知みずほ大学: '愛知', 岐阜医療科学大学: '岐阜', 朝日大学: '岐阜', 日本大学: '静岡', '文教大学 情報学部（データサイエンス・メディア表現学科）、文学部 中国語中国文学科': '神奈川・埼玉',
    日本経済大学: '福岡・東京・兵庫', 徳島文理大学: '徳島・香川', 崇城大学: '熊本', 沖縄国際大学: '沖縄' };
  const REGS = { 関東: '東京 神奈川 埼玉 千葉 茨城 群馬 山梨', 関西: '大阪 京都 兵庫 奈良', '東海・中部': '愛知 岐阜 三重 静岡 長野' };
  const pf = r => { const u = r[4].split(/[ （]/)[0], p = PREF[r[4]] || PREF[u]; if (!p) throw new Error('PREF にない大学: ' + u); return p; };
  const inReg = (r, g) => pf(r).split('・').some(p => REGS[g].split(' ').includes(p) && p !== '山梨');
  const un = r => r[4].split(/[ （]/)[0], uniq = rs => [...new Set(rs.map(un))], sh = u => u.replace(/大学$/, '');
  const REGOF = r => [...Object.keys(REGS).filter(g => inReg(r, g)), ...(Object.keys(REGS).some(g => inReg(r, g)) ? [] : ['ほか'])].join(' ');
  const MT = (rows, kinds = true) => `<style>.ns{display:flex;flex-wrap:wrap;gap:6px;margin-top:16px}.ns button{font:inherit;font-size:.84rem;font-weight:700;line-height:1.4;padding:10px 16px;border:0;border-radius:999px;background:rgba(255,255,255,.75);box-shadow:inset 0 0 0 1px var(--line);color:var(--ink);cursor:pointer}.ns button[aria-pressed=true]{background:var(--mk);box-shadow:none}
.md tr[hidden]{display:none}@media (max-width:640px){.md .stk th{width:auto;max-width:none}.md .stk td em{grid-column:2}}@media (min-width:641px){.md .stk th{white-space:normal;min-width:9em}.md .stk td{min-width:8em}}.md td em{display:block;width:max-content;font-style:normal;font-weight:700;background:linear-gradient(var(--mk),var(--mk)) 0 90%/100% 38% no-repeat}.md .off td,.md .off th{opacity:.6}
.md-m{display:block;width:100%;margin:18px 0 5px;min-height:50px;border:1px solid var(--ink);border-radius:999px;background:#fff;color:var(--ink);font:inherit;font-weight:700;cursor:pointer;box-shadow:0 5px 0 var(--ink)}.md-m[hidden]{display:none}.md-x{margin-top:22px}.md-x summary{cursor:pointer;font-weight:700;padding:10px 0}</style>
${kinds ? `<div class="ns" id="md-k" role="group" aria-label="国公立・私立"><button type="button" data-k="" aria-pressed="true">すべて</button><button type="button" data-k="pri" aria-pressed="false">私立</button><button type="button" data-k="pub" aria-pressed="false">国公立</button></div>
` : ''}<div class="ns" id="md-r" role="group" aria-label="地域"><button type="button" data-r="" aria-pressed="true">全国</button>${Object.keys(REGS).filter(g => rows.some(r => inReg(r, g))).map(g => `<button type="button" data-r="${g}" aria-pressed="false">${g}</button>`).join('')}<button type="button" data-r="ほか" aria-pressed="false">ほか・通信制</button></div>
<p class="small" id="md-n" aria-live="polite" hidden></p>
<div class="tw md"><table class="stk" id="md-t"><thead><tr>${COLS.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>
${rows.map(([a, z, k, s, n, ...c]) => `<tr data-a="${a}" data-e="${z}" data-k="${k}" data-r="${REGOF([a, z, k, s, n])}"><th><a href="${/^http/.test(s) ? s + '" target="_blank" rel="noopener' : '/daigaku/' + s}">${n}</a></th>${c.map((v, i) => `<td data-l="${COLS[i + 1]}">${v}</td>`).join('')}</tr>`).join('\n')}
</tbody></table></div>
<button type="button" class="md-m" id="md-m" hidden></button>
<details class="md-x" id="md-x" hidden><summary></summary><div class="tw md"><table class="stk"><tbody></tbody></table></div></details>
<script src="/madamaniau.js?v=m4" defer></script>`;
  const PREFTB = rs => { const by = {}; rs.forEach(r => pf(r).split('・').forEach(p => { (by[p] = by[p] || []).push(r); }));
    return TBL(['場所', '大学', '件数'], Object.entries(by).sort((a, b) => b[1].length - a[1].length).map(([p, l]) => [null, p, uniq(l).map(sh).join('、'), `${l.length}件`])); };
  ['関東', '関西', '東海・中部'].forEach(g => {
    const rs = ROWS.filter(r => r[1] >= '2026-12-26' && r[2] === 'pri' && inReg(r, g)), la = rs[rs.length - 1];
    FAQ.push([`${g}で、まだ間に合う総合型選抜はどこですか？`, `${uniq(rs).join('、')}などです（私立、2027年度入試、このサイトで要項を確かめた範囲）。いちばん遅い締切は、${un(la)}の${+la[1].slice(5, 7)}月${+la[1].slice(8)}日です。`]);
  });
  // 月別・併願のページ（下で書き出す）。地域は、ページを分けずに表のボタンでしぼる（似たページを増やさないため、2026-12-25）
  const MADA = [['/joken/mada-1gatsu', '1月に締め切られる総合型・推薦'], ['/joken/mada-2gatsu', '2月に締め切られる総合型・推薦'], ['/joken/mada-3gatsu', '3月に締め切られる総合型'],
    ['/joken/mada-heigan', 'まだ間に合う、併願できる総合型']];
  const MTB = MT(ROWS);
  PAGE4({ url: '/madamaniau', date: '2026-12-17', mod: '2026-12-30', H: '総合型選抜・推薦はまだ間に合う？｜1月・2月・3月に出願できる大学の一覧（2027年度）', card: '総合型選抜・推薦は、まだ間に合う？', crumb: 'まだ間に合う総合型・推薦',
    desc: `12月からでも、まだ間に合う総合型選抜・学校推薦型選抜はあります。2027年度入試で1月・2月・3月に出願できる入試（桜美林・国士舘・玉川・大妻女子・東京経済・京都外国語など私立${NPRI}大学と、共通テストを使う国公立の推薦）を、大学の公式の要項で確かめて締切順に一覧にしました。関東・関西・東海でしぼれます。`,
    kicker: '年明けの出願', sub: '1月・2月・3月に出願できる大学の一覧', theme: '#2a1f6c', colors: ['#2a1f6c', '#ff7a59', '#8f6bff', '#2fd1c5'],
    about: ['総合型選抜', '学校推薦型選抜', '入試日程'],
    lead: '総合型選抜は秋に終わる、と思われがちです。でも2027年度入試の要項を見ていくと、<mark>年明けに出願できる総合型選抜や推薦</mark>が、私立にも国公立にもあります。締切の早い順に並べました。',
    sum: ['12月からでも出せる総合型・推薦は<b>ある</b>。私立は<b>後期・Ⅲ期・第4回</b>、国公立は<b>共通テストを使う推薦</b>が中心。',
      '<b>3月に試験</b>がある総合型もある（国士舘 AOⅣ期、玉川 Ⅲ期、立正 探究実践型 後期、桜美林 第4回など）。',
      '国公立の1月出願の推薦は、<b>共通テストに出願している人だけ</b>。校長の推薦と、合格したら入学する確約も要る。',
      '年明けの回は<b>募集人員が少ない</b>。国士舘のAO選抜Ⅲ期は2026年度に3.9倍だった。',
      '準備の時間は短い。<b>出願書類→高校の書類→試験の準備</b>の順に、締切から逆算する。'],
    toc: [['c1', '年明けに出せる入試は、3つの型'], ['c2', '締切順の一覧（2027年度）'], ['c3', '出せるか、5つの条件で確かめる'], ['c4', '締切から逆算する準備'], ['faq', 'よくある質問']],
    body: `<section class="ch" id="c1"><p class="no"><b>01</b></p><h2>年明けに出せる入試は、<br>3つの型。</h2>
<p class="lead">「まだ間に合う」入試は、ばらばらに見えて、<mark>3つの型</mark>に分けられます。どの型かで、準備することが変わります。</p>
${TBL(['型', 'どんな入試か', '例（2027年度）'], [
  [null, '私立の後期・Ⅲ期・第4回', '秋の総合型選抜と同じ方式を、年明けにもう一度行う。募集人員は少なめ', '桜美林 第4回、国士舘 AO選抜Ⅲ期・Ⅳ期、玉川 Ⅲ期、淑徳 2月・3月、東京国際 3月、福岡工業 後期'],
  [null, '共通テストを使う国公立の推薦・総合型', '多くは共通テスト（1月16日・17日）のあとに出願し、共通テストと書類・面接で決まる', '京都工芸繊維、名古屋、東北 AOⅢ期、横浜市立、岡山 経済Ⅱ、静岡'],
  [null, '書類だけで選ぶ通信教育課程', '学力試験も面接もなく、志望理由書などの書類で選考する', '慶應義塾大学 通信教育課程（4月入学）'],
])}
<p>秋の入試に落ちた人は、同じ大学の次の回に出せることもあります。日程の組み方は → <a href="/ochitara">総合型選抜に落ちたら、次にやること</a></p>
</section>

<section class="ch" id="c2"><p class="no"><b>02</b></p><h2>締切順の一覧。<br>2027年度入試。</h2>
<p class="lead"><mark>公式の要項や入試サイトで日程を確かめた入試</mark>だけを、出願の締切が早い順に並べました。私立は${NPRI}大学あります。締切を過ぎた入試は、自動で表の下に移ります。</p>
<div class="th"><h3>月や条件ごとに、くわしく見る</h3><ul class="pts">${MADA.map(([u, t]) => `<li><a href="${u}">${t}</a></li>`).join('')}</ul></div>
${MTB}
<h3>都道府県ごとの大学</h3>
<p>通う場所からさがす人のために、<b>その学部のキャンパスがある都道府県</b>で分けました。</p>
${PREFTB(ROWS.filter(r => r[1] >= '2026-12-26'))}
<p class="small">日付は2027年度入試（2026〜2027年実施）の要項によります。出願は「必着」と「消印有効」で出す日が変わります。学部・学科で出せる入試や条件が違うので、出願の前に必ず要項で確かめてください。このほかの大学にも、年明けに出願できる入試はあります。</p>
<p>山口大学の推薦Ⅱ（共通テストあり）は12月11日〜17日、産業能率大学のAO方式Ⅲ期は12月1日〜16日が出願で、もう締め切られています。</p>
</section>

<section class="ch" id="c3"><p class="no"><b>03</b></p><h2>出せるか、<br>5つの条件で確かめる。</h2>
<p class="lead">日程が合っても、出せるとは限りません。要項で<mark>この5つ</mark>を先に確かめます。</p>
<h3>1. 共通テストに出願しているか</h3>
<p>国公立の1月出願の推薦は、共通テストの成績で選びます。2027年度の共通テストの出願は2026年9月15日〜10月2日で、すでに締め切られています。出願していない人は、共通テストを使わない私立の後期・Ⅲ期が候補になります。</p>
<h3>2. 校長の推薦が要るか</h3>
<p>学校推薦型選抜は、高校の校長の推薦書が要ります。推薦書や調査書は高校が用意するので、冬休みの前に進路の先生へ伝えておきます。</p>
<h3>3. 合格したら入学する約束（専願）か</h3>
<p>国公立の推薦の多くは、合格したら入学することが出願の条件です。国士舘のAO選抜は、国士舘を第一志望とする人が対象です。私立の一般選抜と並べて受けるなら、入学手続の締切がどの合格発表より前に来るかも見ます。</p>
<h3>4. 評定の基準があるか</h3>
<p>岡山大学 経済学部の推薦Ⅱは評定4.3以上。京都工芸繊維大学や桜美林大学の総合型選抜、立正大学の探究実践型 後期には評定の基準がありません。→ <a href="/hyotei-nashi">評定がなくても受けられる総合型選抜</a></p>
<h3>5. その学部・学科で行うか</h3>
<p>年明けの回は、行う学部が絞られます。立正の探究実践型 後期は仏教・データサイエンス・地球環境科学部（環境システム学科）だけ、国士舘のAO選抜Ⅳ期は政経学部と21世紀アジア学部だけです（2027年度）。</p>
</section>

<section class="ch" id="c4"><p class="no"><b>04</b></p><h2>締切から、<br>逆算する。</h2>
<p class="lead">年明けの入試は、出願から試験までが短いのが特徴です。<mark>締切の日から逆に数えて</mark>、やることを並べます。</p>
<div class="tw"><table class="vs"><thead><tr><th>いつ</th><th>やること</th></tr></thead><tbody>
<tr><td>今日</td><td>出す入試を2〜3つに絞り、出願期間・試験日・合格発表・入学手続の締切を一枚に書き出す</td></tr>
<tr><td>締切の3週間前まで</td><td>進路の先生に伝え、調査書・推薦書を頼む。証明書（英語の検定など）を出す入試なら、手元にあるか確かめる</td></tr>
<tr><td>締切の2週間前まで</td><td>志望理由書・自己推薦書を書き上げる。大学のアドミッション・ポリシーと照らし合わせて読み直す</td></tr>
<tr><td>締切の1週間前まで</td><td>Web出願の登録、検定料の支払い、書類の郵送。「必着」なら郵送の日数を見込む</td></tr>
<tr><td>試験まで</td><td>面接・小論文・プレゼンなど、その入試の選考方法に合わせて練習する</td></tr>
</tbody></table></div>
<p>志望理由書の書き方は → <a href="/gokui/shibou">志望理由書の極意</a>。出願の手続きの流れは → <a href="/shutsugan">出願の準備と、試験当日の流れ</a></p>
${SHELF('あわせて読む', ['/ochitara', '/kyotsu-suisen', '/bairitsu', '/hyotei-nashi', '/calendar'])}
</section>`,
    FAQ, gift: '国士舘 政経学部 AO選抜Ⅲ期', src: SRC_M,
    note: '各大学の事実は、それぞれの大学が公開している入学試験要項・入試サイトから書いています（2026年12月9日〜17日に確認。私立の追加分は12月24日〜27日に確認。表の各大学の出典は、リンク先の大学別ページか公式サイトにあります）。このページは受験指導のためにまとめたもので、大学の公式の資料ではありません。出願の前には、必ずその年度の募集要項を確認してください。' });

  /* ---------- /joken/mada-* 月別・併願（2026-12-25、「2月 出願 総合型選抜」などの検索に）。ROWS から作る。日付を直すときは ROWS だけ直す ---------- */
  const hei = r => /併願できる|併願を選べる|入学の約束はいらない/.test(r[8]) && r[2] === 'pri';
  const LV0 = ROWS.filter(r => r[1] >= '2026-12-26'), LV = LV0.filter(r => un(r) !== '慶應義塾大学');  // 慶應通信は書類選考で総合型ではないので、月別には入れない
  const nm = r => `<a href="${/^http/.test(r[3]) ? r[3] + '" target="_blank" rel="noopener' : '/daigaku/' + r[3]}">${r[4]}</a>`;
  const md = d => `${+d.slice(5, 7)}月${+d.slice(8)}日`;
  // 試験日（「試験 1月31日、…」の最初の日付）。面接が複数日のときは最初の日
  const exam = r => { const m = r[7].match(/(?:試験|面接|2次)[^、]*?(\d+)月(\d+)日/); return m && !/出願の前/.test(r[7]) ? [+m[1] * 100 + +m[2], `${m[1]}月${m[2]}日`] : null; };
  const OTHER = url => `<div class="th"><h3>ほかの月や条件で見る</h3><ul class="pts"><li><a href="/madamaniau">全国・全期間の一覧</a>　<small>${LV0.length}件</small></li>${MADA.filter(m => m[0] !== url).map(([u, t]) => `<li><a href="${u}">${t}</a></li>`).join('')}</ul></div>`;
  const SRCOF = rs => { const hit = SRC_M.filter(([t]) => rs.some(r => t.startsWith(un(r)))); return hit; };
  const EXTB = rs => TBL(['大学', '入試', '試験日', '出願の締切'], rs.map(r => [r, exam(r)]).filter(x => x[1]).sort((a, b) => a[1][0] - b[1][0]).map(([r, e]) => [null, nm(r), r[5], e[1], md(r[1])]));
  const NOTE_M = '日付と条件は、それぞれの大学が公開している2027年度の入学試験要項・入試サイトから書いています（2026年12月17日〜27日に確認）。「場所」は、その学部がおもに学ぶキャンパスの都道府県です。学年や学科で変わることがあります。このページは受験指導のためにまとめたもので、大学の公式の資料ではありません。出願の前には、必ずその年度の募集要項を確認してください。';
  const CHECK = `<h3>出願の前に、この3つ</h3>
<ul class="pts"><li><b>必着か、消印有効か</b>。必着なら、郵送にかかる日数を引いて考える。</li><li><b>専願か、併願できるか</b>。専願の入試は、合格したら入学する約束になる。</li><li><b>その学部・学科で行うか</b>。年明けの回は、行う学部がしぼられることが多い。</li></ul>`;
  const COMMON = { date: '2026-12-25', mod: '2026-12-30', kicker: 'まだ間に合う', parent: ['まだ間に合う総合型・推薦', '/madamaniau'], mext: false, note: NOTE_M, about: ['総合型選抜', '学校推薦型選抜', '入試日程'], gift: '志望校 学部 年明けの入試の名前' };
  const PG = o => { const og = `/og/share/joken-${o.url.split('/').pop()}.jpg`; PAGE4(Object.assign({}, COMMON, { og }, o)); };

  // ---- 月別 ----
  const MO = {
    1: { slug: 'mada-1gatsu', theme: '#e8543c', colors: ['#e8543c', '#ffcf5a', '#ff3d8b', '#6a4dff'], next: 2,
      feat: rs => { const pu = rs.filter(r => r[2] === 'pub'); return `<section class="ch" id="c2"><p class="no"><b>02</b></p><h2>1月だけの、<br>国公立の推薦。</h2>
<p class="lead">国公立の推薦が年明けに出せるのは、<mark>ほぼ1月だけ</mark>です。多くは共通テスト（1月16日・17日）のあとに出願します。高崎経済大学は1月12日が締切で、共通テストより前です。横浜市立大学は1月5日から受け付けます。</p>
${TBL(['大学', '締切', '主な条件'], pu.map(r => [null, nm(r), md(r[1]), r[8]]))}
<p>どれも<b>共通テストに出願している人だけ</b>が対象です。推薦には校長の推薦も要るので、出すかどうかを早めに高校へ伝えます。東北大学のAO入試Ⅲ期だけは総合型選抜です。くわしくは → <a href="/kyotsu-suisen">共通テストを使う推薦</a></p>
</section>`; }, featT: '1月だけの、国公立の推薦',
      prep: [['今週', '出す入試を決めて、高校に調査書を頼む。冬休みは事務室が閉まる日があるので、最初に確かめる'], ['年末年始', '志望理由書を書き上げる。郵便の配達日も調べておく'], ['1月第1週', 'Web出願の登録と検定料の支払い。1月5日〜14日に締め切る大学は、ここで出す'], ['共通テストのあと', '自己採点をして、国公立の推薦に出すかを高校と決める。締切は1月22日が多い'], ['試験まで', '出願から試験まで1〜2週間の大学が多い。書類を出したその日から面接の練習を始める']],
      q: ['冬休みに高校が閉まっていたら、調査書はどうすればいいですか？', '高校の事務室や進路の先生に、年内の最後の受付日と年明けの最初の受付日を先に聞いておきます。1月上旬に締め切る入試は、年明けに頼むと間に合わないことがあります。'] },
    2: { slug: 'mada-2gatsu', theme: '#3d2fd8', colors: ['#3d2fd8', '#ff74b2', '#4fc3ff', '#b9f3e1'], next: 3,
      feat: rs => { const o = LV.filter(r => r[0] && r[0] < '2027-02-01' && r[1].startsWith('2027-02') && !/面談の予約/.test(r[6])); return `<section class="ch" id="c2"><p class="no"><b>02</b></p><h2>1月のうちから、<br>出せる入試。</h2>
<p class="lead">締切は2月でも、<mark>受付が1月のうちに始まっている入試</mark>があります。早めに出しておくと、2月は試験の準備に使えます。</p>
${TBL(['大学', '受付の始まり', '締切'], o.map(r => [null, nm(r), md(r[0]), md(r[1])]))}
<p>私立の一般選抜は2月上旬に集まります。一般選抜も受ける人は、<b>試験日が重ならないか</b>をいちばん先に見ます。</p>
</section>`; }, featT: '1月のうちから出せる入試',
      prep: [['1月中旬まで', '一般選抜の日程と並べて、試験日が重ならない入試を選ぶ'], ['1月下旬', '高校に調査書を頼む。志望理由書の下書きを終える'], ['2月上旬', 'Web出願。1月に受付が始まる大学は、ここまでに出しておく'], ['締切の前の週', '必着の大学は、郵送の日数を見て出す。大妻女子・千里金蘭・江戸川・埼玉医科は必着（2027年度）'], ['試験まで', '2月下旬〜3月上旬の試験が中心。面接と、課題やレポートの説明を練習する']],
      q: ['一般選抜と両方受けられますか？', '日程が重ならなければ受けられます。ただし専願の総合型選抜は、合格したら入学する約束です。先に合格した大学があるときは、入学手続の締切とあわせて確かめます。'] },
    3: { slug: 'mada-3gatsu', theme: '#e85a8c', colors: ['#e85a8c', '#ffc07a', '#8f6bff', '#5fe0c8'], next: 0,
      feat: rs => { const fast = rs.map(r => [r, exam(r)]).filter(x => x[1]).map(([r, e]) => { const m = r[7].match(/発表 (\d+)月(\d+)日|結果 (\d+)月(\d+)日/); return [r, e, m ? (+(m[1] || m[3])) + '月' + (+(m[2] || m[4])) + '日' : '要項で確認']; }); return `<section class="ch" id="c2"><p class="no"><b>02</b></p><h2>締切から発表まで、<br>2週間かからない大学も。</h2>
<p class="lead">3月の回は、<mark>出願・試験・発表・入学手続がひと続き</mark>です。試験日と発表日を並べました。</p>
${TBL(['大学', '出願の締切', '試験日', '発表'], fast.map(([r, e, h]) => [null, nm(r), md(r[1]), e[1], h]))}
<p>発表のあと、入学手続の締切まで数日しかない大学もあります。高千穂大学の第7回は、3月19日に結果が出て、入学手続は3月24日までです（2027年度）。<b>入学金の用意と、家族との相談は出願の前に</b>すませておきます。</p>
</section>`; }, featT: '締切・試験・発表を並べて見る',
      prep: [['2月中', '調査書を先にもらっておく。3月は卒業式で、先生に頼みにくくなる'], ['出願まで', '志望理由書を、その大学に合わせて書き直す。ほかの大学に出したものをそのまま使わない'], ['出願と同時', '入学金と、入学手続の締切を家族と確かめる'], ['試験まで', '「なぜこの時期に出願したのか」を自分の言葉で話せるようにする'], ['発表のあと', '手続の締切まで数日の大学がある。その日のうちに書類を開く']],
      q: ['高校を卒業したあとでも出せますか？', '出せる入試が多いです。3月の総合型選抜は、2027年3月に卒業する人のほか、すでに卒業した人を対象に含む大学があります。卒業後に調査書をもらう方法は、早めに高校へ聞いておきます。浪人（既卒）で出せる入試は「浪人でも出せる総合型選抜」にまとめています。'] },
  };
  for (const [mo, o] of Object.entries(MO)) {
    const key = `2027-0${mo}`, rs = LV.filter(r => r[1].startsWith(key)), url = `/joken/${o.slug}`;
    const us = uniq(rs), h = rs.filter(hei), pub = rs.filter(r => r[2] === 'pub'), pri = rs.filter(r => r[2] === 'pri');
    const la = rs[rs.length - 1], ex = uniq(pri).slice(0, 5).map(sh).join('・');
    PG({ url, H: `${mo}月に出願できる総合型選抜${pub.length ? '・推薦' : ''}｜まだ間に合う${us.length}大学の締切一覧（2027年度）`, card: `まだ間に合う総合型選抜、${mo}月締切の一覧`, crumb: `${mo}月締切`, sub: `${mo}月に締め切る${us.length}大学・${rs.length}件`,
      theme: o.theme, colors: o.colors, src: SRCOF(rs),
      desc: `${mo}月に出願できて、まだ間に合う総合型選抜${pub.length ? '・学校推薦型選抜' : ''}を、2027年度の公式の要項で確かめて締切順に一覧に。${ex}など${us.length}大学・${rs.length}件。${h.length ? `併願できる入試は${h.length}件。` : ''}試験日と合格発表、${mo}月に出す人の準備の順番も。`,
      lead: `${mo}月に締め切られる総合型選抜${pub.length ? '・推薦' : ''}は、このサイトで要項を確かめた範囲で<mark>${us.length}大学・${rs.length}件</mark>あります（2027年度入試）。いちばん遅い締切は${md(la[1])}の${un(la)}です。締切の早い順に並べました。`,
      sum: [`${mo}月締切は<b>${us.length}大学・${rs.length}件</b>。${pub.length ? `私立が${pri.length}件、国公立が${pub.length}件。` : '全部が私立。国公立の推薦は、1月までの締切がほとんど。'}`,
        `このうち<b>併願できると要項で確かめた私立は${h.length}件</b>（${uniq(h).slice(0, 5).map(sh).join('・')}${uniq(h).length > 5 ? 'など' : ''}）。`,
        `いちばん早い締切は<b>${md(rs[0][1])}</b>（${un(rs[0])}）、いちばん遅いのは<b>${md(la[1])}</b>（${un(la)}）。`,
        mo === '1' ? '国公立の推薦は、<b>共通テストに出願した人だけ</b>。校長の推薦が要る。' : mo === '2' ? '<b>一般選抜と試験日が重ならないか</b>を最初に見る。' : '発表から<b>入学手続の締切までが短い</b>。お金の話は出願の前に。'],
      toc: [['c1', `${mo}月締切の一覧`], ['c2', o.featT], ['c3', `${mo}月に出す人の、準備の順番`], ['faq', 'よくある質問']],
      body: `<section class="ch" id="c1"><p class="no"><b>01</b></p><h2>${mo}月に締め切る、<br>総合型${pub.length ? '・推薦' : ''}の一覧。</h2>
<p class="lead">締切の早い順です。締切を過ぎた入試は、自動で表の下に移ります。大学名を押すと、大学別ページか大学の公式サイトに進みます。</p>
${MT(rs, pub.length > 0)}
<p class="small">「必着」と「消印有効」で、出す日が変わります。このほかの大学にも、${mo}月に出願できる入試はあります。</p>
</section>
${o.feat(rs)}
<section class="ch" id="c3"><p class="no"><b>03</b></p><h2>${mo}月に出す人の、<br>準備の順番。</h2>
<p class="lead">年明けの入試は時間が短いので、<mark>やる順番</mark>で差がつきます。目安は、このサイトの受験指導の考えです。</p>
<div class="tw"><table class="vs"><thead><tr><th>いつ</th><th>やること</th></tr></thead><tbody>
${o.prep.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('\n')}
</tbody></table></div>
<p>志望理由書の書き方は → <a href="/gokui/shibou">志望理由書の極意</a>。落ちたあとの立て直しは → <a href="/ochitara">総合型選抜に落ちたら、次にやること</a></p>
${CHECK}
${OTHER(url)}
</section>`,
      FAQ: [[`${mo}月に出願できる総合型選抜はありますか？`, `あります。2027年度入試では、${rs.slice().filter(r => r[2] === 'pri').slice(0, 4).map(r => `${r[4].split(' ')[0]}の${r[5]}（締切${md(r[1])}）`).join('、')}などがあります。このサイトで要項を確かめた${mo}月締切の入試は${us.length}大学・${rs.length}件です。`],
        [`${mo}月に出せる、併願できる総合型選抜はどこですか？`, `要項や入試サイトで併願できると確かめたのは、${uniq(h).join('、')}です（2027年度）。ほかの大学と両方受けられるかは、出願の前に要項でもう一度確かめてください。`], o.q] });
  }

  // ---- 併願できる ----
  {
    const rs = LV.filter(hei), url = '/joken/mada-heigan', us = uniq(rs), la = rs[rs.length - 1], sel = uniq(rs.filter(r => /併願を選べる/.test(r[8])));
    PG({ url, H: `まだ間に合う、併願できる総合型選抜｜1月〜3月に出願できる${us.length}大学（2027年度）`, card: 'まだ間に合う、併願できる総合型選抜', crumb: '併願できる', sub: `1月〜3月に出願できる${us.length}大学・${rs.length}件`,
      theme: '#6a2fd0', colors: ['#6a2fd0', '#ff8a6b', '#5fd0ff', '#ffc9dc'], src: SRCOF(rs), about: ['総合型選抜', '併願', '入試日程'],
      desc: `年明けにまだ出願できて、ほかの大学と併願できる総合型選抜の一覧。${us.slice(0, 7).map(sh).join('・')}など${us.length}大学・${rs.length}件を、2027年度の公式の要項で確かめて締切順に。試験日の順の表と、一般選抜と組み合わせるときの注意も。`,
      lead: `一般選抜も受けるつもりの人が年明けに出すなら、<mark>合格しても入学の約束にならない総合型選抜</mark>が使いやすいです。要項や入試サイトで併願できると確かめたのは、${us.length}大学・${rs.length}件でした（2027年度入試）。`,
      sum: [`年明けに出せて併願できる総合型は、確かめた範囲で<b>${us.length}大学・${rs.length}件</b>。全部が私立。`, `<b>専願と併願を選べる</b>大学もある（${sel.map(sh).join('・')}）。どちらで出すかで、入学手続の決まりが変わる。`,
        `いちばん遅い締切は<b>${md(la[1])}</b>（${un(la)}）。`, '国公立の推薦は<b>合格したら入学する専願</b>。併願には使えない。'],
      toc: [['c1', '締切順の一覧'], ['c2', '試験日の順に並べる'], ['c3', '一般選抜と組み合わせるとき'], ['faq', 'よくある質問']],
      body: `<section class="ch" id="c1"><p class="no"><b>01</b></p><h2>併願できる、<br>締切順の一覧。</h2>
<p class="lead">締切の早い順です。締切を過ぎた入試は、自動で表の下に移ります。</p>
${MT(rs, false)}
<p class="small">併願できるかどうかを要項で読み取れなかった入試は、入れていません。</p>
</section>
<section class="ch" id="c2"><p class="no"><b>02</b></p><h2>試験日の順に、<br>並べる。</h2>
<p class="lead">いくつ受けられるかは、<mark>試験日が重ならないか</mark>で決まります。事前の面談で決まる多摩大学は、試験日がないので表から外しました。</p>
${EXTB(rs)}
<p>志望校をえらんで、ぶつからない組み合わせを作る道具もあります → <a href="/heigan-plan">併願プランメーカー</a></p>
</section>
<section class="ch" id="c3"><p class="no"><b>03</b></p><h2>一般選抜と、<br>組み合わせるとき。</h2>
<h3>1. 入学手続の締切を、先に見る</h3><p>併願できても、合格した大学の入学金の締切が、本命の発表より前に来ることがあります。<b>いつまでに、いくら払えば席を残せるか</b>を、出願の前に要項で確かめます。</p>
<h3>2. 専願と併願を選べる大学は、選び方で変わる</h3><p>${sel.join('、')}は、出願のときに専願か併願かを選べます（2027年度）。募集人員や試験の扱いが区分で違うことがあるので、要項の両方の欄を読みます。</p>
<h3>3. 「併願できる」の意味を確かめる</h3><p>ほかの大学と両方受けられることと、同じ大学の中で複数の学科に出せることは、別の話です。→ <a href="/heigan">併願できる総合型選抜と、専願との違い</a></p>
${OTHER(url)}
</section>`,
      FAQ: [['年明けに出せて、併願できる総合型選抜はありますか？', `あります。2027年度入試では、${us.join('、')}の総合型選抜を、併願できると要項や入試サイトで確かめています。`],
        ['国公立の推薦と、私立の総合型は両方出せますか？', '国公立の推薦は、合格したら入学する約束（専願）です。日程の上では私立と両方出せることがありますが、国公立の推薦に合格したら、そこに入学します。私立の側も、併願できる入試かどうかを確かめてから出します。'],
        ['専願と併願、どちらが受かりやすいですか？', '大学によって違います。専願と併願で募集人員や合格者数を分けて公表している大学なら、その年の入試結果で比べられます。公表がない大学では、受かりやすさを数字で確かめることはできません。']] });
  }
}

/* ================= 春の基本ページ（2026-12-17、4〜7月の検索の山に向けて） ================= */
const SRC_SEIJO = ['成城大学 2027年度 総合型選抜 募集要項', 'https://admission.seijo.ac.jp/application/files/6917/9384/1848/2027_Seijo_Bosyu_SinglePage_0522.pdf'];
const SRC_SEIKEI = ['2027年度 成蹊大学 総合型選抜入試要項（自己推薦型・帰国生特別・社会人特別）', 'https://www.seikei.ac.jp/university/s-net/pdf/2027_jikosui_kikoku_shakai_Admission_Guidelines_4.pdf'];
const SRC_OCHA = ['お茶の水女子大学 令和9年度 特別選抜学生募集要項 総合型選抜（新フンボルト入試）', 'https://www.ao.ocha.ac.jp/application/faculty/body/application_faculty_d/fil/R9sougou.pdf'];
const SRC_DWC = ['同志社女子大学 AO方式入学者選抜', 'https://www.dwc.doshisha.ac.jp/admissions/exam_information/overview/ao'];
const SRC_NICHIGEI = ['日本大学 2027年度 総合型選抜 募集要項（芸術学部）', 'https://www.nihon-u.ac.jp/assets/sogo_geijyutsu_260518.pdf'];
const SRC_MEIJI_K = ['2027年度 国際日本学部 自己推薦特別入学試験要項（明治大学）', 'https://www.meiji.ac.jp/exam/reference/6t5h7p00000burkr-att/tp9_youkou_27.pdf'];
const SRC_MEIJI_S = ['2027年度 総合数理学部 自己推薦特別入学試験要項（明治大学）', 'https://www.meiji.ac.jp/exam/reference/6t5h7p00000burkr-att/tp26_youkou_27_2.pdf'];
const NOTE_HARU = '国の決まりは文部科学省の「令和９年度大学入学者選抜実施要項」、各大学の事実はそれぞれの大学が公開している2027年度の入学試験要項・入試サイトから書いています（2026年12月17日に確認）。「目安」と書いたところは、このサイトの受験指導上の考えで、大学や国の決まりではありません。出願の前には、必ずその年度の募集要項を確認してください。';

/* ---------- /katsudo-hokokusho 活動報告書とは ---------- */
{
  const FAQ = [
    ['活動報告書とは何ですか？', '高校での学習や課外の活動、資格・検定などを、大学が決めた欄に書いて出す書類です。文部科学省の2027年度入試の実施要項は、総合型選抜で受験生本人が書く資料を使うよう求めていて、その例として活動報告書を挙げ、参考の様式も示しています。'],
    ['活動報告書と志望理由書は、何が違いますか？', '活動報告書は高校でやってきた「これまで」の記録、志望理由書はその大学で学びたい「これから」を書く書類です。たとえばお茶の水女子大学の総合型選抜（2027年度）は、志望理由書の中で、活動報告書に書いた内容と関連させて説明するよう指定しています。'],
    ['活動報告書に字数の決まりはありますか？', '国の参考様式には字数の指定はなく、大学ごとに決まります。たとえば成城大学経済学部の総合型選抜（2027年度）は、高校時代に取り組んだ主な活動を400字以内で書く欄があります。'],
    ['大会で入賞した実績がなくても書けますか？', '書けます。国の参考様式は、総合的な探究の時間や部活動、生徒会活動で取り組んだ課題研究なども書く欄としています。実績がなくても受けられる入試は「活動実績がない人の総合型選抜」にまとめています。'],
  ];
  PAGE4({ url: '/katsudo-hokokusho', H: '活動報告書とは？総合型選抜の書き方と志望理由書との違い｜国の様式の欄と大学の例（2027年度）', card: '活動報告書とは？書き方と、志望理由書との違い', crumb: '活動報告書とは', date: '2026-12-17',
    desc: '総合型選抜の活動報告書とは何か。文部科学省の参考様式にある欄（学内・学外の活動、課題研究、資格・検定）、成城・成蹊・同志社女子・お茶の水女子の2027年度の様式の違い、志望理由書との書き分け、書く前にそろえるものを、公式の要項からまとめます。',
    kicker: '出願書類', sub: '「これまで」を書く書類', theme: '#1d6b4f', colors: ['#1d6b4f', '#ffcf5a', '#3f8cff', '#d6f5e3'],
    about: ['総合型選抜', '活動報告書', '志望理由書', '出願書類'],
    lead: '活動報告書は、<b>高校でやってきたことを、大学が決めた欄に書いて出す書類</b>です。国の決まりは、総合型選抜で<mark>受験生本人が書く資料</mark>を使うよう大学に求めていて、その例に活動報告書を挙げています。何を書く書類で、志望理由書とどう違うのかをまとめます。',
    sum: ['活動報告書は、高校での<b>学習・課外の活動と資格・検定</b>を、決まった欄に書く書類。',
      '国の参考様式の欄は<b>学内の活動・学外の活動・課題研究・資格と検定</b>。',
      '様式は大学ごと。成城 経済は主な活動を<b>400字以内</b>、成蹊 経済は<b>3つの点</b>を書く。',
      '志望理由書は「これから」、活動報告書は「これまで」。お茶の水女子は<b>2つを関連させて</b>書くよう指定。',
      '面接は出した書類から聞かれる。成蹊 経済は活動報告書などを<b>中心に面接</b>すると明記。'],
    toc: [['c1', '活動報告書とは？'], ['c2', '国の様式には、何を書く？'], ['c3', '大学ごとに、様式はどう違う？'], ['c4', '志望理由書とは、どう違う？'], ['c5', '書く前に、何をそろえる？'], ['faq', 'よくある質問']],
    body: `<section class="ch" id="c1">${NO('01', 'しくみ')}<h2>活動報告書とは？</h2>
<p class="lead">国の2027年度入試の実施要項は、総合型選抜で<mark>受験生本人が書く資料</mark>を必ず使うよう大学に求めています。その例として挙げられているのが、<b>活動報告書・大学入学希望理由書・学修計画書</b>です。</p>
<p>実施要項は、大学が活動報告書で<b>高校での学習や活動の履歴</b>をつかむこと、本人が書いた資料を<b>プレゼンテーションなどに活かす</b>ことも挙げています。つまり活動報告書は、出して終わりではなく、面接やプレゼンの材料にもなる書類です。</p>
<p>総合型選抜のしくみは → <a href="/sogo">総合型選抜とは</a></p>
</section>

<section class="ch" id="c2">${NO('02', '国の様式')}<h2>国の様式には、<br>何を書く？</h2>
<p class="lead">実施要項には、活動報告書の<mark>参考の様式</mark>がついています。大学はこれを参考に、自分の大学の様式を作ります。</p>
${TBL(['欄', '書くこと'], [
  [null, '学業に関する活動（学内）', '総合的な探究の時間、部活動、生徒会活動などで取り組んだ課題研究など。活動期間も書く'],
  [null, '学業に関する活動（学外）', 'ボランティア活動、各種大会・コンクール、留学・海外経験など。活動期間も書く'],
  [null, '課題研究など', 'テーマを選んだ理由と、研究の概要・成果'],
  [null, '資格・検定など', '名称、級やスコア、取得した年月'],
])}
<p>参考の様式には<b>字数の指定はありません</b>。字数や欄の数は、大学ごとの様式で決まります。実施要項は、大学が<b>パソコンで書き込める様式のデータ</b>を配ることが望ましいともしています。</p>
</section>

<section class="ch" id="c3">${NO('03', '大学の様式')}<h2>大学ごとに、<br>様式はどう違う？</h2>
<p class="lead">同じ「活動報告書」でも、<mark>大学ごとに欄も字数も違います</mark>。2027年度の要項の例です。</p>
${TBL(['大学・入試', '書くこと'], [
  [null, '成城大学 経済学部（総合型選抜）', '高校時代に取り組んだ主な活動を400字以内で。活動での自分の貢献と成果を具体的に。英語の資格、ほかの外国語検定、アドミッション・ポリシーと関連があると考える資格、課外活動の顕著な成果の欄もある'],
  [null, '成蹊大学 経済学部（自己推薦型）', '①高校入学以降の課外活動・生徒会・地域活動・ボランティアで自分が貢献した内容（内容を示すものを添付）②持っているすべての検定・資格（数検と統計検定は特に重要な評価対象）③人に誇れること・得意なこと・長所を具体例で'],
  [null, '同志社女子大学（AO方式）', '名前は「エントリーカード」。学校歴、生徒会・委員会、クラブ、受賞歴、資格、ボランティア・地域活動、海外滞在歴などを書く'],
  [null, 'お茶の水女子大学（新フンボルト入試）', '大学指定の用紙。志望理由書（1200字以内・自筆）で、活動報告書に書いた内容と関連させて説明する'],
])}
<p>成蹊大学は、欄の行数が足りなければ<b>自分で線を引いて増やしてよい</b>と書いています。こうした細かい決まりは要項にしか書かれていないので、様式と一緒に要項の説明も読みます。</p>
<p>同志社女子大学のように、<b>名前が違っても中身は活動報告書</b>ということもあります。名前ではなく、何を書く欄かで見分けます。→ <a href="/entry-sheet">エントリーシートとは？出願との違い</a></p>
</section>

<section class="ch" id="c4">${NO('04', '書き分け')}<h2>志望理由書とは、<br>どう違う？</h2>
<p class="lead">志望理由書は<mark>その大学で学びたい「これから」</mark>、活動報告書は<mark>高校でやってきた「これまで」</mark>を書く書類です。</p>
${TBL(['書類', '向き', '中身'], [
  [null, '活動報告書', 'これまで', '高校での学習・活動・資格の事実'],
  [null, '志望理由書', 'これから', 'その大学で学びたいこと、そう考えた理由、将来'],
])}
<p>2つはつながっています。お茶の水女子大学の志望理由書は、高校での活動で<b>何を経験し、何を学び取ったか</b>を、活動報告書と関連させて書くよう指定しています。成蹊大学文学部は、志望理由書と活動報告書について<b>「内容が明確で具体的なものほど高い評価が得られます」</b>と書いています。</p>
<p>面接でも使われます。成蹊大学経済学部の面接は、<b>志望理由書、活動報告書、活動歴の資料など、出した書類の内容を中心に</b>行うと要項にあります。書いたことは、面接で聞かれても話せるようにしておきます。</p>
<p>志望理由書の書き方は → <a href="/gokui/shibou">志望理由書の極意</a></p>
</section>

<section class="ch" id="c5">${NO('05', '準備')}<h2>書く前に、<br>何をそろえる？</h2>
<p class="lead"><b>目安</b>：活動報告書は、書き始める前の<mark>書き出しと資料集め</mark>で決まります。</p>
<ul class="pts">
<li><b>活動を年表にする</b>：高1から今までの活動を、期間と一緒に書き出す。国の様式も大学の様式も、活動期間を書く欄がある。質問に答えて書き出すなら → <a href="/jisseki-sheet">活動実績の棚卸しシート</a></li>
<li><b>証明できるものを集める</b>：賞状、大会の記録、資格の合格証など。成蹊大学経済学部は活動の内容を示すものの添付、成城大学は資格や活動の成果を証明する資料を求めている。</li>
<li><b>資格・検定の時期を確かめる</b>：英検などは、何年前の受験まで有効かが大学ごとに違う。→ <a href="/eiken">総合型選抜の英検の基準一覧</a></li>
</ul>
<p>大会の入賞などの実績がなくても、探究の時間や部活動で取り組んだことは書けます。→ <a href="/jisseki-nashi">活動実績がない人の総合型選抜</a></p>
${SHELF('あわせて読む', ['/jisseki-sheet', '/gokui/shibou', '/shutsugan', '/jisseki-nashi', '/admission-policy', '/calendar'])}
</section>`,
    FAQ, gift: '成蹊 経済学部 自己推薦型', src: [SRC_SEIJO, SRC_SEIKEI, SRC_DWC, SRC_OCHA], note: NOTE_HARU });
}

/* ---------- /entry-sheet エントリーシートとは ---------- */
{
  const FAQ = [
    ['総合型選抜の「エントリー」とは何ですか？', '国の大学入学者選抜実施要項には「エントリー」という言葉はなく、意味は大学ごとに違います。日本大学芸術学部の総合型選抜（2027年度）のように、出願の前にエントリーシートを出して審査を受け、通った人だけが出願できる入試もあります。'],
    ['エントリーシートと志望理由書は、何が違いますか？', '大学によって違います。明治大学国際日本学部の自己推薦特別入試（2027年度）は、志望理由書に学部で学びたいことと将来像を、エントリーシートに出願資格になった活動を書く、と分けています。名前ではなく、何を書くよう指定されているかで見分けます。'],
    ['エントリーシートはいつ出しますか？', '大学ごとに違います。日本大学芸術学部の総合型選抜（2027年度）は9月1日〜3日に郵送で受け付け（締切日必着）、9月28日に結果が通知され、通った人が10月1日〜7日に出願しました。出願より前に締切が来るので、日程を早めに確かめます。'],
    ['エントリーシートは手書きですか？', '大学・学科ごとに違います。明治大学総合数理学部（2027年度）では、現象数理統計学科は自筆、先端メディアサイエンス学科はWebで提出しワープロも使えました。'],
  ];
  PAGE4({ url: '/entry-sheet', H: '総合型選抜のエントリー・エントリーシートとは？出願との違いと大学の例（2027年度）', card: 'エントリーシートとは？出願との違い', crumb: 'エントリーシートとは', date: '2026-12-17',
    desc: '総合型選抜の「エントリー」と「エントリーシート」は大学ごとに意味が違います。出願の前にエントリーシートで審査する入試（日本大学芸術学部）と、出願書類の1つとして出す入試（明治大学）の2つの型、志望理由書・活動報告書との違い、準備の時期を、2027年度の要項からまとめます。',
    kicker: '出願書類', sub: '大学ごとに、意味が違う', theme: '#8a2d5c', colors: ['#8a2d5c', '#ffb36b', '#5b6bff', '#ffe0ec'],
    about: ['総合型選抜', 'エントリーシート', 'エントリー', '出願書類'],
    lead: '総合型選抜の「エントリー」と「エントリーシート」は、<b>大学ごとに意味が違う言葉</b>です。国の実施要項にはこの言葉は出てきません。2027年度の要項で見ると、<mark>出願の前の審査</mark>と<mark>出願書類の1つ</mark>の2つの型があります。',
    sum: ['「エントリー」は国の決まりの言葉ではなく、<b>意味は大学ごと</b>。',
      '型1 <b>出願の前の審査</b>：日藝はエントリーシートを9月1日〜3日に出し、9月28日の結果で通った人だけ10月に出願。この段階は検定料なし。',
      '型2 <b>出願書類の1つ</b>：明治 国際日本は出願資格の活動を自筆で、総合数理 現象数理統計は「最も美しい公式」を800字以内で。',
      '同志社女子の「エントリーカード」は中身が活動の記録。<b>名前より中身</b>で見分ける。',
      '様式とテーマは要項で先に見る。日藝の様式は<b>7月上旬</b>に掲載予定だった。'],
    toc: [['c1', '「エントリー」とは？'], ['c2', '出願の前にエントリーする入試は？'], ['c3', '出願書類としてのエントリーシートは？'], ['c4', '志望理由書・活動報告書とどう違う？'], ['c5', 'いつから準備する？'], ['faq', 'よくある質問']],
    body: `<section class="ch" id="c1">${NO('01', '言葉の意味')}<h2>「エントリー」とは？</h2>
<p class="lead">国の2027年度入試の実施要項には、<mark>「エントリー」という言葉は出てきません</mark>。国が決めているのは、総合型選抜で受験生本人が書く資料を使うことと、その例（活動報告書・大学入学希望理由書・学修計画書）です。</p>
<p>そのため「エントリー」「エントリーシート」が何を指すかは、<b>大学が要項で決めています</b>。2027年度の要項を見ると、大きく2つの型があります。</p>
${TBL(['型', 'どういうもの', '例'], [
  [null, '出願の前の審査', 'エントリーシートを先に出し、審査を通った人だけが出願できる', '日本大学芸術学部'],
  [null, '出願書類の1つ', '志望理由書などと一緒に、出願のときに出す', '明治大学 国際日本学部・総合数理学部'],
])}
</section>

<section class="ch" id="c2">${NO('02', '型1')}<h2>出願の前に<br>エントリーする入試は？</h2>
<p class="lead">日本大学芸術学部（日藝）の総合型選抜は、<mark>エントリーを経て審査を通過した人</mark>だけが出願できます（2027年度）。</p>
${TBL(['手順', '日付', 'ポイント'], [
  [null, '1. エントリーシートの提出', '9月1日〜9月3日', '簡易書留の郵送のみ、締切日必着。学科ごとの提出物もある'],
  [null, '2. エントリーの結果', '9月28日', 'エントリーシートと提出物で審査し、試験を受けられる人が決まる'],
  [null, '3. 出願', '10月1日〜10月7日', '調査書などを出す'],
  [null, '4. 選考', '10月25日', '学科ごとに小論文・実技・面接など'],
  [null, '5. 合格発表', '11月2日', ''],
])}
<p>エントリーの段階では<b>検定料はかかりません</b>（要項に「この段階まで入学検定料は一切徴収しません」）。出願資格には、日藝（学科）が第一志望で、合格したら<b>入学を確約できる</b>ことも入っています。</p>
<p>日藝の学科ごとの選考は → <a href="/daigaku/nichigei">日本大学芸術学部（日藝）の総合型選抜</a></p>
</section>

<section class="ch" id="c3">${NO('03', '型2')}<h2>出願書類としての<br>エントリーシートは？</h2>
<p class="lead">明治大学の自己推薦特別入試では、エントリーシートは<mark>出願のときに出す書類の1つ</mark>です。学部・学科ごとに、書くことがまったく違います（2027年度）。</p>
${TBL(['学部・学科', 'エントリーシートに書くこと', '書き方'], [
  [null, '国際日本学部', '出願資格の「活動の実績」のうち、自分が当てはまる活動について', '大学指定の書式に自筆・日本語'],
  [null, '総合数理学部 現象数理統計学科', '①高校以上で学ぶ数学で最も美しいと思う公式・定理とその理由 ②数学が社会で役立っている具体例（どちらも図式を除き800字以内）', '指定の書式に自筆'],
  [null, '総合数理学部 先端メディアサイエンス学科', '学科で学びたいことと提出作品との関連など、テーマごとに', 'Webで提出、ワープロ可'],
])}
<p>同じ大学の同じ名前の書類でも、<b>活動を書くもの</b>もあれば<b>小論文に近いもの</b>もあります。要項のテーマ指定を読んでから書き始めます。</p>
<p>明治大学の学部ごとの入試は → <a href="/daigaku/meiji-kokusai">明治大学 国際日本学部</a>・<a href="/daigaku/meiji-sousuu">明治大学 総合数理学部</a></p>
</section>

<section class="ch" id="c4">${NO('04', '書類の違い')}<h2>志望理由書・活動報告書と<br>どう違う？</h2>
<p class="lead">書類の名前は大学ごとにばらばらです。<mark>名前ではなく、何を書くよう指定されているか</mark>で見分けます。</p>
${TBL(['大学', '書類の名前', '中身'], [
  [null, '明治大学 国際日本学部', '志望理由書', '学部で学びたいことと自分の将来像'],
  [null, '明治大学 国際日本学部', 'エントリーシート', '出願資格になった活動'],
  [null, '同志社女子大学 AO方式', 'エントリーカード', '学校歴、生徒会・クラブ、受賞歴、資格、ボランティア・地域活動など'],
])}
<p>明治大学国際日本学部の例では、エントリーシートは<b>活動報告書に近い役割</b>、同志社女子大学のエントリーカードも<b>活動の記録</b>です。活動を書く書類の考え方は → <a href="/katsudo-hokokusho">活動報告書とは？書き方と、志望理由書との違い</a></p>
</section>

<section class="ch" id="c5">${NO('05', '時期')}<h2>いつから準備する？</h2>
<p class="lead">型1の入試は、<mark>出願よりも前にエントリーシートの締切</mark>が来ます。日藝は9月1日〜3日でした。</p>
<p>様式とテーマが公開される時期も確かめます。日藝のエントリーシートは、学部のホームページに<b>7月上旬に掲載予定</b>と要項にありました。<b>目安</b>：テーマが出てから書き始めるのでは、夏休みのうちに何度も書き直す時間が取りにくくなります。志望校の要項は、前の年度のものでも早めに読んでおき、テーマの傾向をつかんでおきます。</p>
<p>月ごとの準備の流れは → <a href="/calendar">総合型選抜はいつから準備する？</a></p>
${SHELF('あわせて読む', ['/katsudo-hokokusho', '/gokui/shibou', '/shutsugan', '/calendar', '/daigaku/nichigei'])}
</section>`,
    FAQ, gift: '明治 国際日本学部 自己推薦', src: [SRC_NICHIGEI, SRC_MEIJI_K, SRC_MEIJI_S, SRC_DWC], note: NOTE_HARU });
}

/* ---------- /merit-demerit 総合型選抜のメリット・デメリット ---------- */
{
  const FAQ = [
    ['総合型選抜のメリットは何ですか？', '一般選抜より早い時期に結果が出ること（国の決まりで、出願は9月1日以降、合格発表は11月1日以降）、学力試験の点数だけでなく書類や面接などで意欲や適性を見てもらえること、評定の条件がない入試もあることなどです。'],
    ['総合型選抜のデメリットは何ですか？', '志望理由書などの書類や面接の準備に時間がかかること、合格したら入学が条件の専願の入試が多いこと、準備の時期が一般選抜の勉強と重なること、評定や英語の資格などの出願条件がある入試もあることです。'],
    ['総合型選抜は学力を見ないのですか？', '見ます。国の2027年度入試の実施要項は、総合型選抜でも、小論文やプレゼンテーション、口頭試問、教科・科目のテスト、資格・検定の成績、共通テストなどのうち、少なくとも1つで学力を評価するよう大学に求めています。'],
    ['総合型選抜に落ちたら、一般選抜は受けられますか？', '受けられます。一般選抜の共通テストは2027年1月16日・17日、大学ごとの試験は2月1日〜3月25日です。年明けに出願できる総合型・推薦もあります。'],
  ];
  PAGE4({ url: '/merit-demerit', H: '総合型選抜のメリット・デメリット｜一般選抜とくらべて分かる5つと4つ（2027年度の国の決まりと要項から）', card: '総合型選抜のメリット・デメリット', crumb: 'メリット・デメリット', date: '2026-12-17',
    desc: '総合型選抜のメリット（結果が早い・点数だけで決まらない・評定の条件がない入試もある・落ちても一般選抜がある）とデメリット（書類と面接の準備・専願が多い・一般選抜の勉強と重なる・出願条件）を、2027年度の国の大学入学者選抜実施要項と大学の要項の例で、一般選抜とくらべてまとめます。',
    kicker: '総合型選抜の基本', sub: '一般選抜とくらべると', theme: '#b0461c', colors: ['#b0461c', '#ffd25e', '#4c7dff', '#ffe6d6'],
    about: ['総合型選抜', '一般選抜', '専願', '併願'],
    lead: '総合型選抜は、<b>書類と面接などに時間をかけて選ぶ入試</b>です。一般選抜とくらべると、<mark>良いところと、気をつけるところ</mark>がはっきりしています。2027年度の国の決まりと大学の要項から、メリット5つとデメリット4つにまとめます。',
    sum: ['メリット：<b>結果が早い</b>。出願は9月1日以降、発表は11月1日以降（一般選抜の試験は1〜3月）。',
      'メリット：<b>点数だけで決まらない</b>。書類と面接などで意欲や適性を見る。',
      'デメリット：<b>書類と面接の準備に時間がかかる</b>。成蹊 経済は課題レポート1200字程度も。',
      'デメリット：<b>専願が多い</b>。日藝は入学の確約が条件。明治 国際日本のように併願できる入試もある。',
      '「学力は見ない」は誤り。国は<b>少なくとも1つの方法で学力を評価</b>するよう求めている。'],
    toc: [['c1', '一般選抜と、何が違う？'], ['c2', 'メリットは？'], ['c3', 'デメリットは？'], ['c4', '「学力は見ない」は本当？'], ['c5', 'デメリットを小さくするには？'], ['faq', 'よくある質問']],
    body: `<section class="ch" id="c1">${NO('01', 'くらべる')}<h2>一般選抜と、<br>何が違う？</h2>
<p class="lead">国の実施要項は、総合型選抜を<mark>「詳細な書類審査と時間をかけた丁寧な面接等」</mark>を組み合わせて、意欲や適性を総合的に評価する入試としています。</p>
${TBL(['', '総合型選抜', '一般選抜'], [
  [null, '出願', '2026年9月1日以降', '大学ごと（共通テストの出願は前の年の秋）'],
  [null, '試験・発表', '発表は2026年11月1日以降', '共通テストは2027年1月16日・17日、大学ごとの試験は2月1日〜3月25日'],
  [null, '見られるもの', '書類・面接などと、学力の評価を組み合わせる', '学力試験が中心'],
  [null, '受け方', '専願の入試が多い', '何校でも併願できる'],
])}
<p>総合型選抜のしくみは → <a href="/sogo">総合型選抜とは</a>。推薦との違いは → <a href="/suisen">学校推薦型選抜とは</a></p>
</section>

<section class="ch" id="c2">${NO('02', '良いところ')}<h2>メリットは？</h2>
<p class="lead">国の決まりと大学の要項から言える、<mark>総合型選抜の良いところ</mark>です。</p>
<ol class="pts">
<li><b>結果が早い</b>：合格発表は11月1日以降。合格すれば、年内に進学先が決まる。</li>
<li><b>点数だけで決まらない</b>：書類や面接などで、何を学びたいか、なぜこの大学かを見てもらえる。</li>
<li><b>評定の条件がない入試もある</b>：日本大学芸術学部の総合型選抜（2027年度）の要項には、評定平均の基準の記載がない。→ <a href="/hyotei-nashi">評定がなくても受けられる総合型選抜</a></li>
<li><b>落ちても一般選抜がある</b>：秋に落ちても、1〜3月の一般選抜や、年明けに出願できる総合型・推薦がある。→ <a href="/madamaniau">総合型選抜・推薦は、まだ間に合う？</a></li>
<li><b>学びたいことを先に考える</b>（目安）：志望理由書を書くために、大学で何を学ぶかを高校のうちに考えることになる。入学後の学びにもつながる。</li>
</ol>
</section>

<section class="ch" id="c3">${NO('03', '気をつけるところ')}<h2>デメリットは？</h2>
<p class="lead">良いところの裏返しで、<mark>準備と受け方に気をつけるところ</mark>があります。</p>
<ol class="pts">
<li><b>書類と面接の準備に時間がかかる</b>：志望理由書、活動報告書、課題レポートなど。成蹊大学経済学部の自己推薦型（2027年度）は、発表されるテーマで1200字程度の課題レポートも出す。</li>
<li><b>専願が多い</b>：日本大学芸術学部の総合型選抜は、合格したら入学を確約できることが出願資格。合格したら、ほかの大学の受験はそこで終わる。→ <a href="/heigan">併願できる総合型選抜</a></li>
<li><b>一般選抜の勉強と時期が重なる</b>（目安）：書類と面接の準備は夏から秋。一般選抜も受けるなら、勉強の時間をどう分けるか先に決めておく。</li>
<li><b>出願条件がある入試もある</b>：明治大学国際日本学部の自己推薦特別入試（2027年度）は、評定平均4.0以上と英検準1級以上などが条件。→ <a href="/eiken">総合型選抜の英検の基準一覧</a></li>
</ol>
</section>

<section class="ch" id="c4">${NO('04', 'よくある誤解')}<h2>「学力は見ない」は<br>本当？</h2>
<p class="lead">本当ではありません。国の実施要項は、総合型選抜でも<mark>学力の評価を必ず行う</mark>よう大学に求めています。</p>
<p>方法は、<b>小論文、プレゼンテーション、口頭試問、実技、教科・科目のテスト、資格・検定の成績、共通テスト</b>などのうち、少なくとも1つです。たとえば明治大学国際日本学部の自己推薦特別入試は、二次選考で<b>小論文（60分）と口頭試問（20分）</b>を行います（2027年度）。</p>
<p>共通テストを使う推薦・使わない推薦は → <a href="/kyotsu-suisen">共通テストありの推薦・なしの推薦</a></p>
</section>

<section class="ch" id="c5">${NO('05', '準備')}<h2>デメリットを<br>小さくするには？</h2>
<p class="lead"><b>目安</b>：デメリットの多くは、<mark>早く知っておけば小さくできる</mark>ものです。</p>
<ul class="pts">
<li><b>準備の時間</b>：高2のうちに、志望校の要項（前の年度のものでよい）で書類とテーマを見ておく。→ <a href="/calendar">総合型選抜はいつから準備する？</a></li>
<li><b>専願</b>：専願の入試と併願できる入試を組み合わせる。→ <a href="/ryoho">総合型と推薦は、両方受けられる？</a></li>
<li><b>出願条件</b>：評定と英検から、出せる大学を先にしぼる。→ <a href="/erabu#ck">出願できる大学チェック</a></li>
</ul>
<p>落ちたときの動き方も、先に知っておくと安心です。→ <a href="/ochitara">総合型選抜に落ちたら、次にやること</a></p>
${SHELF('あわせて読む', ['/sogo', '/calendar', '/heigan', '/hyotei-nashi', '/shiboko'])}
</section>`,
    FAQ, gift: '日藝 総合型選抜', src: [SRC_NICHIGEI, SRC_MEIJI_K, SRC_SEIKEI], note: NOTE_HARU });
}


/* ================= /joken/ 条件でさがす総合型選抜（hub/joken.json から生成） =================
   データは /mnt/project-files/homepage/daigaku/joken/joken_data.py が elig.py（大学別ページの出願資格）と daigaku/list.js から作る。
   大学別ページを足したら joken_data.py → node hub/build-hubs.js → node hub/link-clusters.js。 */
{
  const J = JSON.parse(fs.readFileSync(path.join(__dirname, 'joken.json'), 'utf8'));
  const RA = J.rows, R = RA.filter(r => !r.dup), U = J.univ;   // dup=学部のページと同じ入試（入試の一覧では数えない）
  const yomi = {}; U.forEach(u => yomi[u.s] = u.y || u.u);
  const byY = (a, b) => (yomi[a.s] || '').localeCompare(yomi[b.s] || '', 'ja') || a.s.localeCompare(b.s);
  const nU = rs => new Set(rs.map(r => r.u)).size;
  const OGJ = '/og/share/joken.jpg';
  const PAR = ['条件でさがす総合型選抜', '/joken/'];
  const KOKU = { koku: '国立', kou: '公立', shi: '私立' };
  const TY = { sougou: '総合型選抜など', suisen: '学校推薦型選抜' };
  const cut = (t, n = 40) => { t = String(t || ''); return t.length > n ? t.slice(0, n - 1) + '…' : t; };
  const fx = v => v === '記載なし' ? '要項で確認' : v;
  const val = (x) => x ? esc(fx(x[0])) : '<span style="color:#888">—</span>';
  const hv = r => r.hv ? [r.hv] : r.h;   // 「ひとこと」の欄がない表の評定
  const pick = (rs, k) => { const v = [...new Set(rs.filter(r => r[k]).map(r => fx((k === 'h' ? hv(r) : r[k])[0])))]; return v.length ? esc(cut(v.slice(0, 2).join('／') + (v.length > 2 ? ' ほか' : ''), 44)) : '<span style="color:#888">—</span>'; };
  const DATE = '2026-12-17';
  const NOTE = '一覧の事実は、このサイトの大学別ページで各大学の公式の入学試験要項・入試サイトから確かめたものです（出典は各大学のページに載せています）。要項が読めなかった項目は一覧に入れていません。このページは受験指導のためにまとめたもので、大学の公式の資料ではありません。出願の前には、必ずその年度の募集要項を確認してください。';
  const BASE = { kicker: '条件でさがす', mod: '2026-12-24', theme: '#4f6bff', colors: ['#4f6bff', '#ffd36b', '#ff7aa8', '#8ff0d4'], date: DATE, parent: PAR, og: OGJ, gift: '志望校 志望学部 入試の名前', src: [], note: NOTE };
  const PAGES = [];   // [url, 題名, ひとこと]
  const OTHER = url => `<div class="th"><h3>ほかの条件でさがす</h3><ul class="pts">
${PAGES.filter(p => p[0] !== url).map(([u, t, h]) => `<li><a href="${u}">${esc(t)}</a>　<small>${esc(h)}</small></li>`).join('\n')}
</ul></div>`;
  const DEF = [];   // あとで PAGES がそろってから書く
  const add = (o) => { PAGES.push([o.url, o.card, o.short]); DEF.push(o); };
  const HOWTO = `<h3>一覧の見かた</h3>
<ul class="pts"><li>大学名を押すと、その大学の入試の日程・選考・出願資格をまとめたページに移ります。</li>
<li>同じ大学でも、学部・学科・方式ごとに条件が違うことがあります。「ひとこと」の欄と、大学別ページの「出願資格」まで確かめてください。</li>
<li>2027年度入試（2026年実施）の要項にもとづきます。条件は年度ごとに変わります。</li></ul>`;

  // 「しぼる」ボタンつきの表（/joken-filter.js）。rows = [行の属性, slug, 大学名, ...セル]
  const JKF = `<script src="/joken-filter.js?v=j1" defer></script>
<style>.ns{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0 0}.ns button{font:inherit;font-size:.88rem;font-weight:700;line-height:1.4;padding:10px 14px;border:0;border-radius:999px;background:rgba(255,255,255,.75);box-shadow:inset 0 0 0 1px var(--line);color:var(--ink);cursor:pointer}.ns button[aria-pressed=true]{background:var(--mk);box-shadow:none}table[data-first] tr[hidden]{display:none}.jk-n{margin:12px 0}.jk-m{display:block;width:100%;margin:12px 0 0;font:inherit;font-weight:700;padding:14px;border:0;border-radius:999px;background:rgba(255,255,255,.75);box-shadow:inset 0 0 0 1px var(--line);color:var(--ink);cursor:pointer}.jk-m[hidden]{display:none}</style>`;
  const NS = (k, label, bs, on = 0) => `<div class="ns" data-jk="${k}" role="group" aria-label="${label}">${bs.map(([q, t], i) => `<button type="button" data-q="${q}" aria-pressed="${i === on}">${t}</button>`).join('')}</div>`;
  const TBF = (cols, rows, first) => {
    let i = 0;
    return TBL(cols, rows.map(r => r.slice(1))).replace('<table class="stk">', `<table class="stk" data-first="${first}">`).replace(/<tr><th>(?=<a href="\/daigaku\/|[^<]*<\/th><td)/g, () => `<tr ${rows[i++][0]}><th>`);
  };

  // ---- 評定で出せる（3.0・3.5・4.0 を1ページに。2026-12-25まで3ページに分けていた。URLは読まれている hyotei-30 を残し、35・40 は転送だけのページ） ----
  {
    const XS = [3.0, 3.5, 4.0], f1 = x => x.toFixed(1);
    const at = X => R.filter(r => r.h && r.h[2] === 'num' && r.h[3] <= X).sort((a, b) => a.h[3] - b.h[3] || byY(a, b));
    const rs = at(4.0), none = R.filter(r => r.h && r.h[2] === 'none');
    const ex = X => [...new Set(at(X).filter(r => X === 3 || r.h[3] > X - 0.5).map(r => r.u))].slice(0, 5).join('・');
    const N = X => `${nU(at(X))}大学・${at(X).length}件`;
    add({ url: '/joken/hyotei-30', mod: '2026-12-25', card: '評定3.0・3.5・4.0で出せる総合型選抜', short: `評定の基準が4.0以下の入試 ${rs.length}件を、自分の評定でしぼる`,
      H: `評定3.0・3.5・4.0で出せる総合型選抜・推薦｜評定平均の基準でしぼれる大学・入試一覧（${nU(rs)}大学）`,
      flow: FLOW.flow('/joken/hyotei-30', none.length),
      crumb: '評定でさがす', sub: '評定平均の基準でしぼれる大学・入試一覧',
      desc: `評定平均3.0で出願できる総合型選抜・学校推薦型選抜は${ex(3)}など${N(3)}。3.5なら${N(3.5)}、4.0なら${N(4)}。各大学の公式の入学試験要項で確かめ、自分の評定でしぼれる一覧にしました。評定の条件がない入試${none.length}件への案内も。`,
      about: ['総合型選抜', '評定平均', '出願資格'],
      lead: `「評定平均が3.0だけど、総合型選抜に出せる大学はある？」。あります。<mark>${ex(3)}など${N(3)}</mark>が、評定の基準を3.0以下にしています（一部の学科だけの基準を含む）。3.5あれば${N(3.5)}、4.0あれば${N(4)}に増えます。このサイトで要項から確かめた範囲の一覧です（2027年度入試）。`,
      sum: [`評定<b>3.0</b>で基準に届く入試は<b>${N(3)}</b>。${ex(3)}など。`,
        `評定<b>3.5</b>なら<b>${N(3.5)}</b>、<b>4.0</b>なら<b>${N(4)}</b>。`,
        `評定の<b>条件がない入試</b>も${none.length}件ある。→ <a href="/hyotei-nashi">評定がなくても受けられる総合型選抜</a>`,
        '同じ入試でも<b>学部・学科ごとに基準が違う</b>ことが多い。「ひとこと」で、自分の学科の基準を確かめる。',
        '評定平均は、ふつう<b>高1から高3の1学期（前期）までの全科目の平均</b>。学科ごとの教科の指定にも注意。'],
      toc: [['c1', '自分の評定で出せる入試の一覧'], ['c2', '評定の条件がない入試'], ['c3', '出す前に確かめること'], ['faq', 'よくある質問']],
      body: () => `<section class="ch" id="c1"><p class="no"><b>01</b></p><h2>自分の評定で<br>出せる入試の一覧。</h2>
<p class="lead">いまの評定を押すと、<mark>その評定で基準に届く入試</mark>だけになります。基準が低い順です。順位ではありません。</p>
${JKF}
${NS('v', '自分の評定', XS.map(x => [f1(x), `評定${f1(x)}`]))}
<p class="jk-n" aria-live="polite" data-t="評定の基準に届く入試は、N件です。">評定の基準が4.0以下の入試を、基準が低い順に${rs.length}件並べています。</p>
${TBF(['大学', '入試', '評定の基準', 'ひとこと', '併願'], rs.map(r => [`data-v="${r.h[3]}"`, r.s, esc(r.u), esc(cut(r.m, 30)), esc(r.h[0]), esc(r.h[1] || ''), val(r.g)]), 20)}
<p>「ひとこと」に学部・学科の指定があるものは、一部の学科だけの基準です。</p>
${HOWTO}
</section>
<section class="ch" id="c2"><p class="no"><b>02</b></p><h2>評定の条件が<br>ない入試。</h2>
<p class="lead">評定の基準を設けていない入試は、このサイトで確かめた範囲で${nU(none)}大学・${none.length}件です。<mark>評定が3.0に届かなくても出せます</mark>。</p>
<p>${[...new Set(none.map(r => r.u))].join('、')}。</p>
<p>入試ごとの一覧は → <a href="/hyotei-nashi">評定がなくても受けられる総合型選抜</a></p>
</section>
<section class="ch" id="c3"><p class="no"><b>03</b></p><h2>出す前に、<br>確かめること。</h2>
<h3>1. どの期間・どの教科の評定か</h3><p>多くの入試は「全体の学習成績の状況」（全科目の平均）を使います。理系の学科では、数学や理科だけの評定を別に求めることがあります。自分の数字がわからない人は → <a href="/hyotei-keisan">評定平均の計算機</a></p>
<h3>2. ほかの出願条件</h3><p>英語資格、現役生だけ、専願（合格したら入学）など、評定のほかにも条件があります。→ <a href="/eiken">総合型選抜の英検の基準一覧</a>・<a href="/heigan">併願できる総合型選抜</a></p>
<h3>3. 基準ぎりぎりなら</h3><p>評定は出願の条件であると同時に、書類や面接で見られることもあります。いまから上げられる分は上げておきます。→ <a href="/giho/hyotei">評定平均をザクザク稼ぐ方法</a></p>
${OTHER('/joken/hyotei-30')}
</section>`,
      FAQ: [...XS.map(X => [`評定${f1(X)}で総合型選抜は受けられますか？`, `受けられる入試はあります。このサイトで要項から確かめた範囲では、${X === 3 ? '' : `基準が${f1(X - 0.4)}〜${f1(X)}の`}${ex(X)}などを含めて、${N(X)}の入試が評定${f1(X)}以下を基準にしています（一部の学科だけの基準を含む、2027年度）。${X === 3 ? `評定の条件がない入試も${none.length}件あります。` : ''}`]),
        ['評定平均は、いつまでの成績で計算しますか？', '多くの入試では、出願の時点で高校が出す調査書の「全体の学習成績の状況」、つまり高校1年から3年の1学期（前期）までの全科目の成績の平均を使います。入試によって教科を指定することもあるので、要項で確かめてください。'],
        ['評定が基準に少し届かないときは、どうすればいいですか？', '評定の条件がない入試や、英語資格・活動実績など別の条件で出せる入試を探します。評定の基準を「または」で英語資格などに置きかえられる入試もあります。']] });
    // 前のURL（3.5・4.0）は、評定を選んだ形で開く転送だけのページにする
    for (const k of ['35', '40']) {
      const to = `/joken/hyotei-30#h${k}`, t = `評定${k[0]}.${k[1]}で出せる総合型選抜`;
      out[`joken/hyotei-${k}.html`] = `<!DOCTYPE html>
<html lang="ja"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${t}｜${SITE}</title>
<link rel="canonical" href="${B}/joken/hyotei-30">
<meta property="og:title" content="${t}"><meta property="og:type" content="article"><meta property="og:url" content="${B}/joken/hyotei-30"><meta property="og:image" content="${B}/og/share/joken-hyotei-${k}.jpg">
<meta http-equiv="refresh" content="0;url=${to}">
<script>location.replace('${to}');</script>
</head><body><p><a href="${to}">${t}のページへ</a></p></body></html>
`;
    }
  }

  // ---- 英検2級で出せる ----
  {
    const rs = R.filter(r => r.e && r.e[2] === '2kyu').sort(byY);
    const none = R.filter(r => r.e && r.e[2] === 'none');
    const ex = [...new Set(rs.map(r => r.u))].slice(0, 5).join('・');
    add({ url: '/joken/eiken-2kyu', card: '英検2級で出せる総合型選抜', short: `英語の基準が英検2級以下の入試 ${rs.length}件`,
      H: `英検2級で出せる総合型選抜・推薦｜英語の基準が英検2級（CEFR B1）以下の大学・入試一覧`, crumb: '英検2級で出せる', sub: '英語の基準が英検2級以下の大学・入試一覧',
      desc: `英検2級（CEFR B1）や準2級で出願の基準を満たせる総合型選抜・学校推薦型選抜を、各大学の公式の入学試験要項で確かめて一覧にしました。${ex}など${nU(rs)}大学・${rs.length}件。英語の条件がない入試への案内も。`,
      about: ['総合型選抜', '英検', '出願資格'],
      lead: `「英検2級を持っている。どこに出せる？」。<mark>${ex}など${nU(rs)}大学・${rs.length}件</mark>が、英語の基準を英検2級（CEFR B1）以下にしています（一部の学部・学科だけの基準を含む）。このサイトで要項から確かめた範囲の一覧です（2027年度入試）。`,
      sum: [`英語の基準が<b>英検2級以下</b>の入試は、このサイトで確かめた範囲で<b>${nU(rs)}大学・${rs.length}件</b>。`,
        '多くは<b>一部の学部・学科・方式だけ</b>の基準。「ひとこと」で、自分の学科が当てはまるか確かめる。',
        '英検2級の合格者のCSEスコアは<b>1980以上</b>。基準が「CSE ○○以上」の入試は、スコアの数字で比べる。',
        `英語の<b>条件がない入試</b>（スコアの提出だけを含む）も${none.length}件。→ <a href="/eiken">総合型選抜の英検の基準一覧</a>`,
        '英検以外の試験（GTEC・TEAP・IELTSなど）を使える入試が多い。<b>何技能のスコアか、いつまでの受験か</b>も要項で。'],
      toc: [['c1', '英検2級以下で出せる入試の一覧'], ['c2', 'スコアの読みかた'], ['c3', '英語の条件がない入試'], ['faq', 'よくある質問']],
      body: () => `<section class="ch" id="c1"><p class="no"><b>01</b></p><h2>英検2級以下で<br>出せる入試の一覧。</h2>
<p class="lead">大学の読みの順に並べています。<mark>準1級以上を求める入試や、基準のスコアが英検2級の合格点を超える入試</mark>は入れていません。</p>
${TBL(['大学', '入試', '英語の基準', 'ひとこと', '評定'], rs.map(r => [r.s, esc(r.u), esc(cut(r.m, 30)), esc(r.e[0]), esc(r.e[1] || ''), val(hv(r))]))}
${HOWTO}
</section>
<section class="ch" id="c2"><p class="no"><b>02</b></p><h2>スコアの<br>読みかた。</h2>
<p class="lead">英語の基準は「級」ではなく<mark>CSEスコアやCEFRのレベル</mark>で書かれていることがあります。</p>
<div class="tw"><table class="vs"><thead><tr><th>書きかた</th><th>英検2級の合格者は</th></tr></thead><tbody>
<tr><td>英検2級以上</td><td>満たす</td></tr>
<tr><td>英検CSE 1950以上・1980以上</td><td>満たす（2級の合格に必要なCSEスコアは1980）</td></tr>
<tr><td>英検CSE 2200以上など</td><td>2級のスコアしだい。合格しただけでは届かないことがある</td></tr>
<tr><td>CEFR B1以上</td><td>満たす（英検ではCSE 1950〜2299がB1）</td></tr>
<tr><td>CEFR B2以上・英検準1級以上</td><td>満たさない</td></tr>
</tbody></table></div>
<p class="small">英検のCSEスコアとCEFRの対応は、日本英語検定協会の公表にもとづきます。ほかの試験の点数や級を入れて調べるなら → <a href="/eigo-shikaku">英語資格の換算と出願チェック</a>　</p>
</section>
<section class="ch" id="c3"><p class="no"><b>03</b></p><h2>英語の条件が<br>ない入試。</h2>
<p class="lead">英語資格を出願の条件にしていない入試、スコアを出すだけで基準のない入試は、このサイトで確かめた範囲で${nU(none)}大学・${none.length}件です。</p>
<p>${[...new Set(none.map(r => r.u))].join('、')}。</p>
<p>入試ごとの一覧は → <a href="/eiken">総合型選抜の英検の基準一覧</a></p>
${OTHER('/joken/eiken-2kyu')}
</section>`,
      FAQ: [['英検2級で出せる総合型選抜はありますか？', `あります。このサイトで要項から確かめた範囲では、${ex}など${nU(rs)}大学・${rs.length}件の入試が、英検2級（CEFR B1）以下を英語の基準にしています（一部の学部・学科だけの基準を含む、2027年度）。`],
        ['英検CSE 1950以上は、英検2級で満たせますか？', '満たせます。英検2級の合格に必要なCSEスコアは1980なので、2級に合格していれば1950以上です。ただし基準が2200や2304のように高い入試は、合格しただけでは届かないことがあります。'],
        ['英検以外の試験でも出せますか？', '多くの入試で、GTEC・TEAP・IELTS・TOEFLなどのスコアも使えます。使える試験、何技能のスコアが必要か、いつまでに受けたものかは、入試ごとに違うので要項で確かめてください。']] });
  }

  // ---- 併願できる（地域） ----
  for (const [rg, slug, nm] of [['関東', 'kanto', '関東'], ['関西', 'kansai', '関西']]) {
    const rs = R.filter(r => r.r === rg && r.g && (r.g[2] === 'yes' || r.g[2] === 'part')).sort(byY);
    const ex = [...new Set(rs.map(r => r.u))].slice(0, 6).join('・');
    add({ url: `/joken/heigan-${slug}`, card: `併願できる総合型選抜（${nm}）`, short: `${nm}の大学で他大学と併願できる入試 ${rs.length}件`,
      H: `${nm}の併願できる総合型選抜・推薦｜他大学と併願OKの大学・入試一覧（${nU(rs)}大学）`, crumb: `併願できる（${nm}）`, sub: `${nm}で他大学と併願OKの大学・入試一覧`,
      desc: `${nm}の大学で、他大学と併願できる総合型選抜・学校推薦型選抜を、各大学の公式の入学試験要項で確かめて一覧にしました。${ex}など${nU(rs)}大学・${rs.length}件。評定と英語の条件もいっしょに。`,
      about: ['総合型選抜', '併願', nm],
      lead: `${nm}で他大学と併願できる総合型選抜・推薦は、<mark>${ex}など${nU(rs)}大学・${rs.length}件</mark>あります（一部の方式だけのものを含む、2027年度入試）。このサイトで要項から確かめた範囲の一覧です。専願（合格したら必ず入学）ではないので、ほかの大学の入試と組み合わせて出せます。`,
      sum: [`${nm}で他大学と併願できる入試は、このサイトで確かめた範囲で<b>${nU(rs)}大学・${rs.length}件</b>。`,
        '「一部だけ併願できる」入試もある。<b>併願の欄</b>で、自分の方式が当てはまるか確かめる。',
        '併願できても、<b>試験日・合格発表・入学手続の締切</b>が重なると両方は活かせない。日程を並べて組む。',
        '評定と英語の条件も同じ表に。<b>出せるかどうか</b>を一度に見られる。',
        `全国の一覧と、専願・第一志望との違いは → <a href="/heigan">併願できる総合型選抜</a>`],
      toc: [['c1', `${nm}の併願できる入試の一覧`], ['c2', '併願の組みかた'], ['faq', 'よくある質問']],
      body: () => `<section class="ch" id="c1"><p class="no"><b>01</b></p><h2>${nm}の、<br>併願できる入試。</h2>
<p class="lead">大学の読みの順に並べています。順位ではありません。</p>
${TBL(['大学', '入試', '併願', '評定', '英語'], rs.map(r => [r.s, esc(r.u), esc(cut(r.m, 30)), esc(r.g[0]), val(hv(r)), val(r.e)]))}
${HOWTO}
</section>
<section class="ch" id="c2"><p class="no"><b>02</b></p><h2>併願の、<br>組みかた。</h2>
<h3>1. 本命の入試を先に決める</h3><p>本命が専願の入試なら、その合格発表までは、ほかの専願の入試には出せません。併願できる入試は、本命の前後に入れます。</p>
<h3>2. 日程を1枚に並べる</h3><p>出願・試験・合格発表・入学手続の締切を並べ、重なりと、手続の締切がほかの発表より前に来ないかを確かめます。→ <a href="/calendar">年内入試カレンダー</a></p>
<h3>3. 書類の使い回しは、しない</h3><p>大学ごとに、学部の学びと自分の経験をつなぎ直します。→ <a href="/gokui/shibou">志望理由書の極意</a></p>
${OTHER(`/joken/heigan-${slug}`)}
</section>`,
      FAQ: [[`${nm}で併願できる総合型選抜はどこですか？`, `このサイトで要項から確かめた範囲では、${ex}など${nU(rs)}大学・${rs.length}件の入試が、他大学との併願を認めています（一部の方式だけのものを含む、2027年度）。`],
        ['併願できる入試に受かったら、入学しなくてもいいですか？', '併願できる入試は、合格しても入学する約束はありません。ただし入学金などの手続の締切が、ほかの大学の合格発表より前に来ることがあります。締切までに入学金を払うかどうかを決める必要があります。'],
        ['専願と第一志望は、どう違いますか？', '専願は「合格したら必ず入学する」約束です。第一志望は「その大学をいちばんに志望している」ことが条件で、他大学への出願まで禁じていない入試もあります。言葉ではなく、要項の書きかたで確かめてください。']] });
  }

  // ---- 地域の一覧 ----
  for (const [rg, slug, nm, nm2] of [['関東', 'kanto', '関東', '東京・神奈川・千葉・埼玉など'], ['関西', 'kansai', '関西', '大阪・京都・兵庫・奈良'], ['中部', 'chubu', '東海・中部', '愛知・静岡・長野など'], ['そのほか', 'chiho', '北海道・東北・中国・四国・九州', '']]) {
    const us = U.filter(u => u.r === rg).sort(byY);
    const rowsOf = s => RA.filter(r => r.s === s);
    const n = new Set(us.map(u => u.u)).size;
    const ex = [...new Set(us.map(u => u.u))].slice(0, 6).join('・');
    const nk = new Set(us.filter(u => u.k !== 'shi').map(u => u.u)).size;
    add({ url: `/joken/${slug}`, card: `${nm}の総合型選抜 大学一覧`, short: `${n}大学・${us.length}ページ`,
      H: `${nm}の総合型選抜・推薦 大学一覧｜${n}大学の入試と出願資格（評定・併願）`, crumb: `${nm}の大学一覧`, sub: `${n}大学の入試と出願資格`,
      desc: `${nm}${nm2 ? '（' + nm2 + '）' : ''}の大学の総合型選抜・学校推薦型選抜を一覧に。${ex}など${n}大学。評定平均の基準と、併願できるかを、各大学の公式の入学試験要項で確かめてまとめました。`,
      about: ['総合型選抜', '学校推薦型選抜', nm],
      lead: `${nm}${nm2 ? '（' + nm2 + '）' : ''}の大学の、総合型選抜と学校推薦型選抜をまとめました。${ex}など<b>${n}大学</b>です（2027年度入試）。<mark>評定の基準と、併願できるか</mark>を、大学ごとに一目で比べられます。`,
      sum: [`${nm}の大学は、このサイトで<b>${n}大学</b>（国公立${nk}大学）。学部・方式ごとのページを含めて${us.length}ページ。`,
        '評定と併願は、大学別ページで<b>要項から確かめた値</b>。読めなかったものは「—」。',
        '同じ大学でも、<b>学部・方式ごとに条件が違う</b>ことが多い。大学名を押して、出願資格の表まで確かめる。',
        `評定・英語・併願の条件からさがすなら → <a href="/joken/">条件でさがす総合型選抜</a>`],
      toc: [['c1', `${nm}の大学一覧`], ['faq', 'よくある質問']],
      body: () => `<section class="ch" id="c1"><p class="no"><b>01</b></p><h2>${nm}の、<br>大学一覧。</h2>
<p class="lead">大学の読みの順に並べています。順位ではありません。<mark>評定と併願</mark>は、その入試の方式ごとの値です。</p>
${TBL(['大学', '入試', '種類', '評定', '併願'], us.map(u => [u.s, esc(u.u) + (u.k !== 'shi' ? `（${KOKU[u.k]}）` : ''), esc(cut(u.m, 32)), TY[u.t], pick(rowsOf(u.s), 'h'), pick(rowsOf(u.s), 'g')]))}
${HOWTO}
${OTHER(`/joken/${slug}`)}
</section>`,
      FAQ: [[`${nm}で総合型選抜がある大学はどこですか？`, `このサイトで要項から確かめた範囲では、${ex}など${n}大学の総合型選抜・学校推薦型選抜をまとめています（2027年度）。ほとんどの私立大学と多くの国公立大学が、総合型選抜を行っています。`],
        [`${nm}の大学の総合型選抜は、評定がなくても出せますか？`, '入試によります。評定の基準を設けていない入試もあれば、3.5以上・4.0以上などを求める入試もあります。一覧の「評定」の欄と、大学別ページの出願資格で確かめてください。']] });
  }

  // ---- 国公立 ----
  {
    const us = U.filter(u => u.k !== 'shi').sort(byY);
    const rowsOf = s => RA.filter(r => r.s === s);
    const n = new Set(us.map(u => u.u)).size;
    const ex = [...new Set(us.map(u => u.u))].slice(0, 6).join('・');
    add({ url: '/joken/kokkoritsu', card: '国公立大学の総合型選抜・推薦 一覧', short: `${n}大学・共通テストの有無も`,
      H: `国公立大学の総合型選抜・学校推薦型選抜 一覧｜${n}大学の評定と共通テストの有無`, crumb: '国公立大学の一覧', sub: `${n}大学の評定と共通テストの有無`,
      desc: `国公立大学の総合型選抜・学校推薦型選抜を一覧に。${ex}など${n}大学。評定平均の基準と、大学入学共通テストが必要かを、各大学の公式の募集要項で確かめてまとめました。`,
      about: ['国公立大学', '総合型選抜', '学校推薦型選抜'],
      lead: `${ex}など、<b>国公立${n}大学</b>の総合型選抜と学校推薦型選抜をまとめました（2027年度入試）。私立と大きく違うのは、<mark>共通テストが必要な入試があること</mark>と、<mark>評定の基準が高めのこと</mark>です。`,
      sum: [`このサイトでまとめた国公立大学は<b>${n}大学</b>（学部・方式ごとのページを含めて${us.length}ページ）。`,
        '国公立の総合型・推薦は、<b>共通テストを課す入試</b>と課さない入試がある。課す入試は、合格発表が2月になることが多い。',
        '評定の基準は<b>3.5〜4.3以上</b>など、私立より高めのことが多い。学部・学科ごとに違う。',
        '国公立の推薦は、<b>合格したら入学する約束（専願）</b>のことが多い。',
        `推薦の共通テストの有無は → <a href="/kyotsu-suisen">共通テストありの推薦、なしの推薦</a>`],
      toc: [['c1', '国公立大学の一覧'], ['faq', 'よくある質問']],
      body: () => `<section class="ch" id="c1"><p class="no"><b>01</b></p><h2>国公立大学の、<br>一覧。</h2>
<p class="lead">大学の読みの順に並べています。順位ではありません。</p>
${TBL(['大学', '入試', '種類', '評定', '共通テスト'], us.map(u => [u.s, esc(u.u) + `（${KOKU[u.k]}）`, esc(cut(u.m, 32)), TY[u.t], pick(rowsOf(u.s), 'h'), pick(rowsOf(u.s), 'c')]))}
${HOWTO}
${OTHER('/joken/kokkoritsu')}
</section>`,
      FAQ: [['国公立大学にも総合型選抜はありますか？', `あります。このサイトで要項から確かめた範囲では、${ex}など${n}大学の総合型選抜・学校推薦型選抜をまとめています（2027年度）。`],
        ['国公立大学の総合型選抜に、共通テストは必要ですか？', '入試によります。共通テストを課す入試は、共通テストの点と書類・面接などで合否が決まり、合格発表が2月になることが多いです。課さない入試は、12月ごろまでに合格が決まります。']] });
  }

  // ---- 英検準1級で出せる ----
  {
    const r2 = R.filter(r => r.e && /^2kyu/.test(r.e[2])), r1 = R.filter(r => r.e && r.e[2] === 'jun1');
    const rs = r1.concat(r2).sort((a, b) => (a.e[2] === 'jun1' ? 0 : 1) - (b.e[2] === 'jun1' ? 0 : 1) || byY(a, b));
    const ex = [...new Set(r1.map(r => r.u))].slice(0, 5).join('・');
    add({ url: '/joken/eiken-jun1', card: '英検準1級で出せる総合型選抜', short: `英語の基準が英検準1級以下の入試 ${rs.length}件`,
      H: `英検準1級で出せる総合型選抜・推薦｜英語の基準が英検準1級（CEFR B2）以下の大学・入試一覧`, crumb: '英検準1級で出せる', sub: '英語の基準が英検準1級以下の大学・入試一覧',
      desc: `英検準1級（CEFR B2・CSE 2304）で出願の基準を満たせる総合型選抜・学校推薦型選抜を、各大学の公式の入学試験要項で確かめて一覧にしました。準1級を求める${ex}など${nU(r1)}大学・${r1.length}件と、2級以下で出せる${r2.length}件。`,
      about: ['総合型選抜', '英検', '出願資格'],
      lead: `「英検準1級を取った。どこに出せる？」。準1級（CEFR B2）を基準にしているのは、<mark>${ex}など${nU(r1)}大学・${r1.length}件</mark>です。基準が2級以下の${r2.length}件も、準1級なら英語の基準を満たせます（一部の学部・学科だけの基準を含む、2027年度入試）。このサイトで要項から確かめた範囲で、準1級がちょうど求められる入試を先に、2級以下で出せる入試をあとに並べています。英検を使えない入試は入れていません。`,
      sum: [`英語の基準が<b>英検準1級</b>（CSE 2304・CEFR B2）ちょうどの入試は、このサイトで確かめた範囲で<b>${nU(r1)}大学・${r1.length}件</b>。`,
        `基準が<b>2級以下</b>の入試も${r2.length}件あり、準1級ならどれも満たせる。合わせて<b>${nU(rs)}大学・${rs.length}件</b>。`,
        '準1級を求める入試は、<b>国際系の学部・学科</b>や英語で学ぶコースに多い。',
        '英検準1級の合格者のCSEスコアは<b>2304以上</b>。基準が「CSE ○○以上」の入試は、スコアの数字で比べる。',
        '英検1級・IELTS 6.0以上などを求める入試は入れていない。<b>何技能のスコアか、いつまでの受験か</b>も要項で。'],
      toc: [['c1', '英検準1級以下で出せる入試の一覧'], ['c2', 'スコアの読みかた'], ['faq', 'よくある質問']],
      body: () => `<section class="ch" id="c1"><p class="no"><b>01</b>LIST</p><h2>英検準1級以下で<br>出せる入試の一覧。</h2>
<p class="lead">「基準」の欄が<mark>準1級</mark>の入試を先に、<mark>2級以下</mark>の入試をあとに、それぞれ大学の読みの順に並べています。順位ではありません。${r2.filter(r => r.e[2] === '2kyu_cse').map(r => r.u + ' ' + r.m).join('、')}は、受ける級が2級でもよいものの、2級の合格だけでは足りず、CSE2200以上が要ります。</p>
${TBL(['大学', '入試', '英語の基準', 'ひとこと', '基準'], rs.map(r => [r.s, esc(r.u), esc(cut(r.m, 30)), esc(r.e[0]), esc(r.e[1] || ''), r.e[2] === 'jun1' ? '準1級' : '2級以下']))}
${HOWTO}
</section>
<section class="ch" id="c2"><p class="no"><b>02</b>SCORE</p><h2>スコアの<br>読みかた。</h2>
<p class="lead">英語の基準は「級」ではなく<mark>CSEスコアやCEFRのレベル</mark>で書かれていることがあります。</p>
<div class="tw"><table class="vs"><thead><tr><th>書きかた</th><th>英検準1級の合格者は</th></tr></thead><tbody>
<tr><td>英検準1級以上</td><td>満たす</td></tr>
<tr><td>英検CSE 2304以上</td><td>満たす（準1級の合格に必要なCSEスコアは2304）</td></tr>
<tr><td>英検CSE 2200以上・2150以上など</td><td>満たす</td></tr>
<tr><td>CEFR B2以上</td><td>満たす（英検ではCSE 2300〜2599がB2）</td></tr>
<tr><td>英検1級・CEFR C1・IELTS 6.0以上など</td><td>準1級だけでは満たさないことがある</td></tr>
</tbody></table></div>
<p class="small">英検のCSEスコアとCEFRの対応は、日本英語検定協会の公表にもとづきます。ほかの試験の点数や級を入れて調べるなら → <a href="/eigo-shikaku">英語資格の換算と出願チェック</a>　英検2級で出せる入試だけを見るなら → <a href="/joken/eiken-2kyu">英検2級で出せる総合型選抜</a></p>
${OTHER('/joken/eiken-jun1')}
</section>`,
      FAQ: [['英検準1級で出せる総合型選抜はありますか？', `あります。このサイトで要項から確かめた範囲では、${ex}など${nU(r1)}大学・${r1.length}件の入試が英検準1級（CEFR B2）を英語の基準にしています。基準が2級以下の${r2.length}件も、準1級なら満たせます（一部の学部・学科だけの基準を含む、2027年度）。`],
        ['英検CSE 2304以上は、英検準1級で満たせますか？', '満たせます。英検準1級の合格に必要なCSEスコアは2304です。'],
        ['英検準1級は、出願のほかにも役に立ちますか？', '入試によっては、英語資格を点数に換算したり、書類や面接で評価したりします。どう使われるかは入試ごとに違うので、要項の「選考方法」で確かめてください。']] });
  }

  // ---- 浪人（既卒）でも出せる ----
  {
    const OK = v => (/既卒/.test(v) && !/現役/.test(v)) || ['高校卒業か卒業見込み', '2026年3月卒まで', '2027年3月卒業見込み・2026年3月卒業', '卒業後2年目まで', '多くは2025年4月以降'].includes(v);
    const rs = R.filter(r => r.d && OK(r.d[0])).sort(byY);
    const ng = R.filter(r => r.d && /現役/.test(r.d[0]));
    const ex = [...new Set(rs.map(r => r.u))].slice(0, 5).join('・');
    add({ url: '/joken/kisotsu', card: '浪人（既卒）でも出せる総合型選抜', short: `既卒生も出せる入試 ${rs.length}件`,
      H: `浪人（既卒）でも出せる総合型選抜・推薦｜既卒生が出願できる大学・入試一覧（${nU(rs)}大学）`, crumb: '浪人でも出せる', sub: '既卒生が出願できる大学・入試一覧',
      desc: `高校を卒業した人（浪人生・既卒生）も出願できる総合型選抜・学校推薦型選抜を、各大学の公式の入学試験要項で確かめて一覧にしました。${ex}など${nU(rs)}大学・${rs.length}件。卒業した年の条件も入試ごとに。現役生だけの入試${ng.length}件にも注意。`,
      about: ['総合型選抜', '浪人', '既卒'],
      lead: `「浪人したら、総合型選抜はもう受けられない？」。そんなことはありません。<mark>${ex}など${nU(rs)}大学・${rs.length}件</mark>は、高校を卒業した人も出せます。ただし、卒業した年に条件がある入試が多くあります。このサイトで要項から確かめた範囲の一覧です（2027年度入試）。`,
      sum: [`既卒生（浪人生）も出せる入試は、このサイトで確かめた範囲で<b>${nU(rs)}大学・${rs.length}件</b>。`,
        '「既卒も可」でも、<b>卒業した年</b>に条件があることが多い。「2026年3月卒まで」なら1浪まで。',
        `反対に<b>現役生だけ</b>の入試も${ng.length}件ある。学校推薦型選抜（推薦）に多い。`,
        '既卒生は、高校の<b>調査書</b>を卒業した高校に頼んで出してもらう。早めに連絡する。',
        '浪人の1年でしたことも、書類と面接の材料になる。<b>なぜもう一度この大学か</b>を語れるようにする。'],
      toc: [['c1', '既卒生も出せる入試の一覧'], ['c2', '現役生だけの入試'], ['c3', '既卒で出すときの準備'], ['faq', 'よくある質問']],
      body: () => `<section class="ch" id="c1"><p class="no"><b>01</b>LIST</p><h2>既卒生も出せる、<br>入試の一覧。</h2>
<p class="lead">大学の読みの順に並べています。順位ではありません。<mark>「卒業の条件」</mark>の欄で、自分の卒業年が入るかを確かめてください。</p>
${TBL(['大学', '入試', '卒業の条件', 'ひとこと', '評定'], rs.map(r => [r.s, esc(r.u), esc(cut(r.m, 30)), esc(r.d[0]), esc(r.d[1] || ''), val(hv(r))]))}
${HOWTO}
</section>
<section class="ch" id="c2"><p class="no"><b>02</b>CURRENT ONLY</p><h2>現役生だけの、<br>入試。</h2>
<p class="lead">次の入試は、要項で<mark>現役生（その年度に卒業見込みの人）だけ</mark>が出せるとしています。</p>
<p>${[...new Set(ng.map(r => r.u + '（' + cut(r.m, 24) + '）'))].map(esc).join('、')}。</p>
</section>
<section class="ch" id="c3"><p class="no"><b>03</b>PREPARE</p><h2>既卒で出すときの、<br>準備。</h2>
<h3>1. 調査書を卒業した高校に頼む</h3><p>調査書は、卒業した高校が発行します。発行に時間がかかることがあるので、出願の1か月前には連絡します。</p>
<h3>2. 浪人の1年を、志望理由につなげる</h3><p>なぜもう一度その大学を目指すのか、この1年で何を考え、何をしたのかを、書類と面接で語れるようにします。→ <a href="/gokui/shibou">志望理由書の極意</a></p>
<h3>3. 一般選抜との両立を決める</h3><p>総合型選抜の結果が出るのは多くが11〜12月です。落ちたときの次の出願先も先に決めておきます。→ <a href="/ochitara">総合型選抜に落ちたら、次にやること</a>・<a href="/madamaniau">まだ間に合う？</a></p>
${OTHER('/joken/kisotsu')}
</section>`,
      FAQ: [['浪人生でも総合型選抜を受けられますか？', `受けられる入試はたくさんあります。このサイトで要項から確かめた範囲では、${ex}など${nU(rs)}大学・${rs.length}件の入試が、高校を卒業した人の出願を認めています（2027年度）。ただし卒業した年に条件があることが多く、現役生だけの入試も${ng.length}件あります。`],
        ['何浪までなら出せますか？', '入試ごとに違います。「2026年3月卒まで」なら1浪まで、国際基督教大学（ICU）のように「卒業後2年目まで」の入試もあります。条件を書いていない「既卒も可」の入試もあるので、要項の出願資格で卒業年を確かめてください。'],
        ['浪人生は総合型選抜で不利になりますか？', '大学は、浪人生かどうかで有利・不利があるとは公表していません。出願資格で既卒生を認めている入試なら、浪人の1年に何を考え、何をしたかを、書類と面接で具体的に語れるようにします。']] });
  }

  // ---- 共通テストなしの国公立 ----
  {
    const rs = R.filter(r => r.k !== 'shi' && r.c && /^(不要|なし)$/.test(r.c[0])).sort(byY);
    const ex = [...new Set(rs.map(r => r.u))].slice(0, 6).join('・');
    add({ url: '/joken/kyotsu-nashi', card: '共通テストなしの国公立 総合型・推薦', short: `共通テストが要らない国公立の入試 ${rs.length}件`,
      H: `共通テストなしで受けられる国公立大学の総合型選抜・推薦｜${nU(rs)}大学の一覧`, crumb: '共通テストなしの国公立', sub: `${nU(rs)}大学の一覧`,
      desc: `大学入学共通テストを受けなくても出願・合格できる国公立大学の総合型選抜・学校推薦型選抜を、各大学の公式の募集要項で確かめて一覧にしました。${ex}など${nU(rs)}大学・${rs.length}件。評定の基準もいっしょに。`,
      about: ['国公立大学', '総合型選抜', '大学入学共通テスト'],
      lead: `国公立大学の総合型選抜・推薦には、共通テストを課さない入試があります。このサイトで要項から確かめた範囲では、<mark>${ex}など${nU(rs)}大学・${rs.length}件</mark>です（2027年度入試）。書類・小論文・面接などで合否が決まり、合格が12月ごろまでにわかります。`,
      sum: [`共通テストなしの国公立の入試は、このサイトで確かめた範囲で<b>${nU(rs)}大学・${rs.length}件</b>。`,
        '同じ大学でも、<b>学部や区分（Ⅰ・Ⅱ）で共通テストの有無が違う</b>ことがある。表は入試ごとの値。',
        '共通テストを課さない入試は、合格発表が<b>12月ごろ</b>のことが多い。落ちても一般選抜に切り替えられる。',
        '評定の基準は<b>3.5〜4.3以上</b>など高めのことが多い。表の「評定」で確かめる。',
        `推薦の「あり・なし」の違いは → <a href="/kyotsu-suisen">共通テストありの推薦、なしの推薦</a>`],
      toc: [['c1', '共通テストなしの国公立の一覧'], ['faq', 'よくある質問']],
      body: () => `<section class="ch" id="c1"><p class="no"><b>01</b>LIST</p><h2>共通テストなしの、<br>国公立の一覧。</h2>
<p class="lead">大学の読みの順に並べています。順位ではありません。</p>
${TBL(['大学', '入試', '共通テスト', '評定', '併願'], rs.map(r => [r.s, esc(r.u) + `（${KOKU[r.k]}）`, esc(cut(r.m, 30)), esc(r.c[0]) + (r.c[1] ? `<br><small>${esc(cut(r.c[1], 40))}</small>` : ''), val(hv(r)), val(r.g)]))}
${HOWTO}
<p>共通テストを課す入試も含めた国公立の一覧は → <a href="/joken/kokkoritsu">国公立大学の総合型選抜・推薦 一覧</a></p>
${OTHER('/joken/kyotsu-nashi')}
</section>`,
      FAQ: [['共通テストなしで受けられる国公立大学はありますか？', `あります。このサイトで要項から確かめた範囲では、${ex}など${nU(rs)}大学・${rs.length}件の総合型選抜・学校推薦型選抜が、共通テストを課していません（2027年度）。`],
        ['共通テストなしの国公立に落ちたら、どうなりますか？', '共通テストを課さない入試は12月ごろまでに合否が出るので、そのあと共通テストと一般選抜に切り替えられます。共通テストの出願は9〜10月なので、総合型・推薦を受ける人も出しておくのが安全です。']] });
  }

  // ---- 女子大 ----
  {
    const us = U.filter(u => /女子/.test(u.u) || u.u === '津田塾大学').sort(byY);
    const rowsOf = s => RA.filter(r => r.s === s);
    const n = new Set(us.map(u => u.u)).size;
    const ex = [...new Set(us.map(u => u.u))].join('・');
    add({ url: '/joken/joshidai', card: '女子大の総合型選抜 一覧', short: `${n}大学の入試と出願資格`,
      H: `女子大の総合型選抜・推薦 一覧｜${n}大学の入試と出願資格（評定・併願）`, crumb: '女子大の一覧', sub: `${n}大学の入試と出願資格`,
      desc: `女子大学の総合型選抜・学校推薦型選抜を一覧に。${ex}。評定平均の基準と、併願できるかを、各大学の公式の入学試験要項で確かめてまとめました。`,
      about: ['女子大学', '総合型選抜', '学校推薦型選抜'],
      lead: `女子大学の総合型選抜と学校推薦型選抜をまとめました。<mark>国立の女子大（お茶の水女子・奈良女子）</mark>から私立まで、評定の基準と併願できるかを比べられます。`,
      sum: [`このサイトでまとめた女子大は<b>${n}大学</b>。`,
        '評定と併願は、大学別ページで<b>要項から確かめた値</b>。読めなかったものは「—」。',
        '同じ大学でも、<b>学部・方式ごとに条件が違う</b>ことが多い。大学名を押して、出願資格の表まで確かめる。',
        `評定・英語・併願の条件からさがすなら → <a href="/joken/">条件でさがす総合型選抜</a>`],
      toc: [['c1', '女子大の一覧'], ['faq', 'よくある質問']],
      body: () => `<section class="ch" id="c1"><p class="no"><b>01</b>LIST</p><h2>女子大の、<br>一覧。</h2>
<p class="lead">大学の読みの順に並べています。順位ではありません。</p>
${TBL(['大学', '入試', '種類', '評定', '併願'], us.map(u => [u.s, esc(u.u) + (u.k !== 'shi' ? `（${KOKU[u.k]}）` : ''), esc(cut(u.m, 32)), TY[u.t], pick(rowsOf(u.s), 'h'), pick(rowsOf(u.s), 'g')]))}
${HOWTO}
${OTHER('/joken/joshidai')}
</section>`,
      FAQ: [['総合型選抜がある女子大はどこですか？', `このサイトで要項から確かめた範囲では、${ex}の総合型選抜・学校推薦型選抜をまとめています（2027年度）。`],
        ['女子大の総合型選抜は、評定がなくても出せますか？', '入試によります。一覧の「評定」の欄と、大学別ページの出願資格で確かめてください。']] });
  }

  // ---- 選考方法でさがす（hub/senko.json：大学別ページの選考方法。作り方は .github/scripts/senko.py） ----
  if (fs.existsSync(path.join(__dirname, 'senko.json'))) {
    const S = JSON.parse(fs.readFileSync(path.join(__dirname, 'senko.json'), 'utf8'));
    const UM = {}; U.forEach(u => UM[u.s] = u);
    const PT = {}; const ptxt = s => PT[s] || (PT[s] = fs.readFileSync(path.join(ROOT, 'daigaku', s + '.html'), 'utf8').replace(/<wbr>/g, '').replace(/<[^>]+>/g, ' '));
    const st = (m, i) => (m.items[i] || {}).state;
    const vv = (s, m, i) => { const v = (m.items[i] || {}).value; return v && ptxt(s).includes(v) ? v : ''; };
    const facPage = s => { const f = ((UM[s] || {}).m || '').split(/[ 　]/)[0]; return /学部|学科|学類/.test(f) && !/^(総合型|学校推薦|公募|推薦|自己推薦)/.test(f) && !/大学全体|学部ごと/.test(f); };
    // 同じ大学・同じ方式名が大学全体ページと学部ページの両方にあるときは、学部ページを残す
    const rowsOf = pred => {
      const out = [];
      for (const [s, ms] of Object.entries(S)) { if (!UM[s]) continue; for (const m of ms) if (pred(m)) out.push({ s, u: UM[s].u, pm: UM[s].m, k: UM[s].k, r: UM[s].r, m }); }
      return out.filter(x => facPage(x.s) || !out.some(y => y !== x && y.u === x.u && y.m.name === x.m.name && facPage(y.s))).sort(byY);
    };
    const NAMEOF = x => { if (!x.m.name) return x.pm; const f = x.pm.split(/[ 　]/)[0]; return facPage(x.s) && /学部|学科/.test(f) && !x.m.name.includes(f) ? f + ' ' + x.m.name : x.m.name; };
    const EXAM = ['面接', 'プレゼン', '討論', '学力', '共テ', '実技'];
    const LBL = { '面接': '面接', 'プレゼン': 'プレゼン', '討論': '討論・GD', '学力': '学力試験', '共テ': '共通テスト', '実技': '実技' };
    const exams = x => EXAM.filter(i => ['ある', '一部'].includes(st(x.m, i))).map(i => LBL[i] + (st(x.m, i) === '一部' ? '（一部）' : '')).join('・') || '<span style="color:#888">—</span>';
    const docs = x => { const a = []; if (st(x.m, '書類') === 'ある') a.push('書類'); if (st(x.m, 'プレゼン') === 'ある') a.push('プレゼン'); else if (st(x.m, 'プレゼン') === '一部') a.push('プレゼン（一部）'); return a.join('・') || '—'; };
    const where = x => esc(x.r || '') + (x.k !== 'shi' ? `・${KOKU[x.k]}` : '');
    const SKNOTE = '「なし」は、大学別ページで要項から「その試験がない」と確かめられた方式だけです。学部・学科によって違う方式（一部）や、要項から読み取れなかった方式は入れていません。';

    // 当日の試験は面接だけ
    {
      const rs = rowsOf(m => st(m, '面接') === 'ある' && ['小論文', '学力', '共テ', '討論', '実技', '課題'].every(i => st(m, i) === 'なし'));
      const n = nU(rs), ex = [...new Set(rs.map(r => r.u))].slice(0, 5).join('・');
      add({ url: '/joken/mensetsu-dake', card: '当日の試験が面接だけの総合型選抜', short: `小論文・学力試験なし ${rs.length}件`,
        H: `面接だけの総合型選抜・推薦｜小論文・学力試験・課題なし、当日の試験が面接だけの大学一覧（${n}大学）`, crumb: '当日の試験は面接だけ', sub: '小論文・学力試験・課題なしの大学・入試一覧',
        desc: `小論文・学力試験・グループ討論・実技・事前課題がなく、当日の試験が面接だけの総合型選抜・学校推薦型選抜を一覧に。${ex}など${n}大学・${rs.length}件。書類審査やプレゼンがあるかも添えて、大学別ページで要項から確かめた方式だけをまとめました。`,
        about: ['総合型選抜', '面接', '選考方法'],
        lead: `「小論文が苦手。面接だけで受けられる総合型選抜は？」。<mark>${ex}など${n}大学・${rs.length}件</mark>あります。小論文・学力試験・討論・実技・事前課題がどれもない方式です（ほとんどの方式で書類審査があります）。このサイトで要項から確かめた範囲の一覧です（2027年度入試）。`,
        sum: [`当日の試験が面接だけの方式は、このサイトで確かめた範囲で<b>${n}大学・${rs.length}件</b>。`,
          'ほとんどの方式で<b>書類審査（志望理由書・活動報告書など）</b>がある。面接は書類をもとに聞かれる。',
          '面接の中で<b>プレゼンや口頭試問</b>をする方式もある。表の「書類・プレゼン」で確かめる。',
          '学部・学科によって小論文がある方式（一部）は、この一覧に入れていない。',
          `面接の準備は → <a href="/giho/kincho">面接で緊張しない方法</a>`],
        toc: [['c1', '当日の試験が面接だけの一覧'], ['c2', '面接だけの入試で見られること'], ['faq', 'よくある質問']],
        body: () => `<section class="ch" id="c1"><p class="no"><b>01</b></p><h2>当日の試験が<br>面接だけの一覧。</h2>
<p class="lead">大学の読みの順に並べています。順位ではありません。${SKNOTE}</p>
${TBL(['大学', '入試', '書類・プレゼン', '地域'], rs.map(x => [x.s, esc(x.u), esc(cut(NAMEOF(x), 32)), docs(x), where(x)]))}
${HOWTO}
</section>
<section class="ch" id="c2"><p class="no"><b>02</b></p><h2>面接だけの入試で、<br>見られること。</h2>
<h3>1. 書類と話がつながっているか</h3><p>面接だけの入試でも、ほとんどは志望理由書や活動報告書を先に出します。面接では、その書類に書いたことを深く聞かれます。→ <a href="/gokui/shibou">志望理由書の極意</a></p>
<h3>2. 試験が少ないぶん、倍率は高めになりやすい</h3><p>小論文や学力試験がないことは、出しやすい理由にもなります。倍率は大学別ページで確かめてください。→ <a href="/bairitsu">総合型選抜の倍率一覧</a></p>
<h3>3. 小論文がないかは、年度ごとに確かめる</h3><p>選考方法は年度ごとに変わることがあります。出願の前に、その年度の募集要項で確かめてください。</p>
${OTHER('/joken/mensetsu-dake')}
</section>`,
        FAQ: [['面接だけで受けられる総合型選抜はありますか？', `あります。このサイトで要項から確かめた範囲では、${ex}など${n}大学・${rs.length}件の方式で、小論文・学力試験・討論・実技・事前課題がなく、当日の試験は面接だけです（2027年度）。ほとんどの方式で書類審査があります。`],
          ['面接だけの入試は、受かりやすいですか？', 'そうとは限りません。試験が少ないぶん出願しやすく、倍率が高くなることもあります。面接は出した書類をもとに聞かれるので、志望理由書の中身がそのまま問われます。']] });
    }

    // 小論文なし
    {
      const base = rowsOf(m => st(m, '小論文') === 'なし');
      const rs = base.filter(x => !['ある', '一部'].includes(st(x.m, '課題')));
      const kd = base.filter(x => ['ある', '一部'].includes(st(x.m, '課題')));
      const n = nU(rs), ex = [...new Set(rs.map(r => r.u))].slice(0, 5).join('・');
      add({ url: '/joken/shoronbun-nashi', card: '小論文なしの総合型選抜', short: `小論文も事前課題もない入試 ${rs.length}件`,
        H: `小論文なしの総合型選抜・推薦｜小論文も事前課題もない大学・入試一覧（${n}大学）`, crumb: '小論文なし', sub: '小論文も事前課題もない大学・入試一覧',
        desc: `小論文を課さない総合型選抜・学校推薦型選抜を一覧に。出願のときの課題レポートもない方式だけで、${ex}など${n}大学・${rs.length}件。かわりに何の試験があるか（面接・プレゼン・学力試験・共通テスト）も、大学別ページで要項から確かめてまとめました。`,
        about: ['総合型選抜', '小論文', '選考方法'],
        lead: `「小論文がない総合型選抜は？」。<mark>${ex}など${n}大学・${rs.length}件</mark>あります。小論文がなく、出願のときの課題（レポート・作文）もない方式です。このサイトで要項から確かめた範囲の一覧です（2027年度入試）。`,
        sum: [`小論文も事前課題もない方式は、このサイトで確かめた範囲で<b>${n}大学・${rs.length}件</b>。`,
          `小論文はないが、<b>出願のときに課題（400字〜2,000字の文章など）</b>を出す方式も${kd.length}件ある。この一覧には入れていない。`,
          'かわりに<b>面接・プレゼン・学力試験・共通テスト</b>のどれがあるかを、表の「当日の試験」で確かめる。',
          '学部・学科によって小論文がある方式（一部）や、要項から読み取れなかった方式は入れていない。',
          `面接だけで受けられる方式は → <a href="/joken/mensetsu-dake">当日の試験が面接だけの総合型選抜</a>`],
        toc: [['c1', '小論文も事前課題もない入試の一覧'], ['c2', '小論文はないが、事前課題がある入試'], ['faq', 'よくある質問']],
        body: () => `<section class="ch" id="c1"><p class="no"><b>01</b></p><h2>小論文も事前課題も<br>ない入試の一覧。</h2>
<p class="lead">大学の読みの順に並べています。順位ではありません。${SKNOTE}</p>
${TBL(['大学', '入試', '当日の試験', '地域'], rs.map(x => [x.s, esc(x.u), esc(cut(NAMEOF(x), 32)), exams(x), where(x)]))}
${HOWTO}
</section>
<section class="ch" id="c2"><p class="no"><b>02</b></p><h2>小論文はないが、<br>事前課題がある入試。</h2>
<p class="lead">当日の小論文はなくても、<mark>出願のときに文章の課題を出す</mark>方式があります（東洋大学 基礎学力テスト型の400字の事前課題小論文、武蔵野大学 Ⅰ期の一部の学科の2,000字程度の課題など）。書く力がいらないわけではありません。${nU(kd)}大学・${kd.length}件です。</p>
<p>${[...new Set(kd.map(x => x.u))].join('、')}。</p>
${OTHER('/joken/shoronbun-nashi')}
</section>`,
        FAQ: [['小論文なしで受けられる総合型選抜はありますか？', `あります。このサイトで要項から確かめた範囲では、${ex}など${n}大学・${rs.length}件の方式で、小論文も出願時の課題もありません（2027年度）。かわりに面接やプレゼン、学力試験などがあります。`],
          ['小論文がない入試なら、文章を書かなくていいですか？', 'そうとは限りません。ほとんどの方式で志望理由書などの書類を出します。また、当日の小論文はなくても、出願のときに課題の文章を出す方式もあります。']] });
    }
  }

  // ---- 学部でさがす（hub/gakubu.json：大学別ページの本文にある学部・学科名を /gakubu/ の分類にまとめたもの） ----
  const GK = [];   // [url, 題名, ひとこと, gakubu の slug]
  {
    const G = JSON.parse(fs.readFileSync(path.join(__dirname, 'gakubu.json'), 'utf8'));
    const KK = {}; U.forEach(u => KK[u.s] = u.k);
    for (const c in G) G[c].forEach(r => { r.k = KK[r.s] || 'shi'; });
    const LB = { kango: '看護学部', shinri: '心理学部', hou: '法学部', keizai: '経済学部', keiei: '経営学部・商学部', bun: '文学部', kyoiku: '教育学部', kokusai: '国際系の学部', gaikokugo: '外国語・英語系の学部', shakai: '社会学部', nogaku: '農学・生命科学系の学部', design: 'デザイン・芸術系の学部', sports: 'スポーツ系の学部', fukushi: '福祉系の学部', kenchiku: '建築系の学部・学科', seisaku: '総合政策・政策系の学部', kankyo: '環境系の学部', yakugaku: '薬学部', media: 'メディア系の学部', eiyo: '栄養・食物系の学部', kanko: '観光学部', ds: '情報・データサイエンス系の学部', riko: '理工・工学系の学部' };
    const ORD = ['kango', 'shinri', 'kyoiku', 'hou', 'keizai', 'keiei', 'bun', 'kokusai', 'gaikokugo', 'shakai', 'fukushi', 'media', 'ds', 'riko', 'kenchiku', 'nogaku', 'yakugaku', 'eiyo', 'sports', 'design', 'kankyo', 'seisaku', 'kanko'];
    const GT = {}; for (const k of ORD) { const m = fs.existsSync(path.join(ROOT, 'gakubu', k + '.html')) && fs.readFileSync(path.join(ROOT, 'gakubu', k + '.html'), 'utf8').match(/<title>([^｜<]+)の総合型選抜対策/); GT[k] = m ? m[1] : LB[k]; }
    const facs = r => [...new Set(r.f.filter(t => !/大学/.test(t)))].slice(0, 3).map(esc).join('・');
    const tb = rs => TBL(['大学', '学部・学科', '入試', '地域'], rs.map(r => [r.s, esc(r.u), facs(r), esc(cut(r.m, 30)), esc(r.r || '') + (r.k !== 'shi' ? `・${KOKU[r.k]}` : '')]));
    // 観光は大学が少ないので、まだ一覧ページを作らない
    const ks = ORD.filter(k => k !== 'kanko' && G[k] && G[k].length >= 6);
    for (const k of ks) GK.push([`/joken/gakubu-${k}`, `${LB[k]}の総合型選抜がある大学`, `${G[k].length}大学`, k]);
    const REG = [['kanto', '関東', 8], ['kansai', '関西', 5]];
    // 栄養・メディア・政策と、デザイン・建築の関西は、学部×地域のページを作らない（検索から外した34ページを増やさない）
    const regOf = k => ['eiyo', 'media', 'seisaku'].includes(k) ? [] : REG.filter(([rs, rn, min]) => !['design-kansai', 'kenchiku-kansai'].includes(k + '-' + rs) && G[k].filter(r => r.r === rn).length >= min);
    const GREG = (k, cur) => { const l = regOf(k).filter(([rs]) => rs !== cur); return l.length || cur ? `<div class="th"><h3>地域でしぼる</h3><ul class="pts">${cur ? `<li><a href="/joken/gakubu-${k}">全国の一覧</a>　<small>${G[k].length}大学</small></li>` : ''}${l.map(([rs, rn]) => `<li><a href="/joken/gakubu-${k}-${rs}">${rn}の${esc(LB[k])}の総合型選抜</a>　<small>${G[k].filter(r => r.r === rn).length}大学</small></li>`).join('')}</ul></div>` : ''; };
    const GOTHER = url => `<div class="th"><h3>ほかの学部でさがす</h3><ul class="pts">
${GK.filter(p => p[0] !== url).map(([u, t, h]) => `<li><a href="${u}">${esc(t)}</a>　<small>${esc(h)}</small></li>`).join('\n')}
</ul></div>`;
    // 学部ごとの倍率と選考（hub/nanido.txt：学部・学科・方式ごとに、大学が公表した志願→合格の人数）
    const NR = fs.readFileSync(path.join(__dirname, 'nanido.txt'), 'utf8').split('\n').filter(l => l && l[0] !== '#').map(l => l.split('|'))
      .map(c => ({ u: c[0], n: c[1], s: c[4], a: c[6].split('+').reduce((x, y) => x + +y, 0), b: c[7].split('+').reduce((x, y) => x + +y, 0), kind: c[8], y: c[9], h: c[10], k: c[13], x: c[14] || '' }));
    const NC = {
      kango: /看護/, shinri: /心理/, kyoiku: /教育学[部類科専]|教員養成|教育支援|学校教育/, hou: /法学[部科]|法律|経法学部 総合/, keizai: /経済/, keiei: /経営|商学|ビジネスデータ/, bun: /(?:^| )文学部|人文学|文化学類|芸術学科|人間文化/,
      kokusai: /国際|地球社会共生/, gaikokugo: /外国語学部|言語文化|英語学科|英文学科|英米|言語学科/, shakai: /社会学|社会科学部 現代|社会イノベ|人間社会学部 現代|産業社会/, fukushi: /福祉/, media: /メディア|映像学部/, ds: /情報|データサイエンス/,
      riko: /理工学|(?<!芸術)工学[部類課]|基礎工学|(?:^| )理学部|(?<!文)化学類|物理学類|数学類|地球学類|繊維学部|システム工学課程|応用化学課程/, kenchiku: /建築/, nogaku: /農学|生物資源|獣医|応用生物/, yakugaku: /薬学/, eiyo: /栄養|食品|食科学/, sports: /スポーツ|体育/, design: /芸術|デザイン・|音楽/, kankyo: /環境工学|都市環境|圏環境|環境共生|環境類|環境社会基盤|環境・社会/, seisaku: /政策/ };
    const NX = { ds: /電気情報物理|電気電子情報|ビジネスデータ/, kango: /看護福祉学部 社会/, design: /情報デザイン/, kyoiku: /スポーツ/, kokusai: /国際商学部|公共政策|国際方式|スポーツ/, hou: /理学療法|応用経済/, keizai: /政治学科|政策学科/, fukushi: /看護学科/, sports: /アジア/, kankyo: /工学部 建築/, shakai: /社会工学|人間社会学部 (?:心理|社会福祉)/, keiei: /国際企業/ };
    const nrOf = k => NR.filter(r => (/教育大学|学芸大学/.test(r.u) ? k === 'kyoiku' : NC[k].test(r.n)) && !(NX[k] && NX[k].test(r.n))).map(r => ({ ...r, r: r.a / r.b })).sort((a, b) => b.r - a.r);
    const x1 = v => (Math.round(v * 10) / 10).toFixed(1), EXN = [['M', '面接'], ['S', '小論文'], ['G', '学力試験・筆記'], ['K', '共通テスト'], ['P', 'プレゼン'], ['T', '実技'], ['D', '討論'], ['R', '出願時の課題']];
    const UNI = rs => [...new Set(rs.map(r => r.u))].join('、');
    const REGN = [['関東', '関東'], ['関西', '関西'], ['中部', '東海・中部'], ['そのほか', '北海道・東北・中国・四国・九州']];
    for (const k of ks) {
      const L = LB[k], url = `/joken/gakubu-${k}`, LL = L.replace(/の学部.*$|系の学部$/, '');
      const rs = G[k].slice().sort(byY);
      const kk = rs.filter(r => r.k !== 'shi'), sh = rs.filter(r => r.k === 'shi'), n = rs.length;
      const ex = rs.slice().sort((a, b) => (b.split ? 1 : 0) - (a.split ? 1 : 0)).slice(0, 5).map(r => r.u).join('・');
      const jr = r => RA.filter(x => x.s === r.s), hN = r => jr(r).some(x => x.h && x.h[2] === 'none'), gY = r => jr(r).some(x => x.g && (x.g[2] === 'yes' || x.g[2] === 'part'));
      const noH = rs.filter(hN), canG = rs.filter(gY);
      const nr = nrOf(k), many = nr.length >= 3, top = nr[0], low = nr[nr.length - 1];
      const cnt = c => nr.filter(r => r.k.includes(c)).length, exs = EXN.map(([c, t]) => [t, cnt(c)]).filter(x => x[1]).sort((a, b) => b[1] - a[1]);
      const h0 = nr.filter(r => r.h === '0'), h4 = nr.filter(r => parseFloat(r.h) >= 4);
      const REGB = REGN.filter(([q]) => rs.some(r => r.r === q));
      const hi = many ? `${top.u}（${top.n}）の${x1(top.r)}倍` : '';
      DEF.push({ url, mod: '2026-12-25', card: `${L}の総合型選抜がある大学`, crumb: `${L}でさがす`, sub: `${L}の総合型・推薦がある${n}大学の${many ? '評定・併願と倍率' : '評定と併願'}`,
        H: `${L}の総合型選抜・推薦がある大学一覧｜${n}大学の評定・併願${many ? 'と倍率' : ''}`,
        desc: `${L}の総合型選抜・学校推薦型選抜がある${n}大学（国公立${kk.length}・私立${sh.length}）を一覧に。${ex}など。評定の基準がない方式がある大学は${noH.length}、併願できる方式がある大学は${canG.length}。${many ? `学部・学科ごとの倍率${nr.length}件（最も高いのは${hi}）も、公式の要項と入試結果で確かめました。` : '地域や条件でしぼれます。公式の要項で確かめました。'}`,
        about: [L, '総合型選抜', '学校推薦型選抜'], gift: `志望校 ${L.replace(/の学部.*$/, '')} 入試の名前`, kicker: '学部でさがす',
        lead: `「${L}で総合型選抜を受けられる大学は？」。このサイトで確かめた範囲では、<mark>${ex}など${n}大学</mark>（国公立${kk.length}・私立${sh.length}）あります。${noH.length ? `そのうち${noH.length}大学には、評定の基準がない方式があります（学科によっては対象外）。` : ''}${many ? `学部・学科ごとの倍率は、${x1(low.r)}倍から${x1(top.r)}倍まで開きがあります。` : ''}地域と条件でしぼって、くらべてください（2027年度入試）。`,
        sum: [`${L}の総合型選抜・推薦は、このサイトで確かめた範囲で<b>${n}大学</b>（国公立${kk.length}・私立${sh.length}）。`,
          `<b>評定の基準がない方式</b>がある大学は${noH.length}、<b>併願できる方式</b>がある大学は${canG.length}。`,
          ...(many ? [`公表されている倍率${nr.length}件の真ん中は<b>${x1(nr[Math.floor(nr.length / 2)].r)}倍</b>。最も高いのは${esc(hi)}。`,
            `選考は<b>${exs.slice(0, 3).map(([t, c]) => `${t}${c}件`).join('・')}</b>（${nr.length}件のうち）。`] : []),
          `志望理由書と面接で何を語るかは → <a href="/gakubu/${k}">${esc(GT[k])}の総合型選抜対策</a>`],
        toc: [['c1', '大学の一覧（地域・条件でしぼる）'], ...(many ? [['c2', '学部・学科ごとの倍率']] : []), ['c3', many ? '選考と条件の傾向' : '条件の傾向'], ['c4', '出す前に確かめること'], ['faq', 'よくある質問']],
        body: () => `<section class="ch" id="c1"><p class="no"><b>01</b></p><h2>${LL}の${n}大学を、<br>しぼって見る。</h2>
<p class="lead">地域と条件を押すと、<mark>両方に合う大学</mark>だけになります。大学の読みの順です。順位ではありません。</p>
${JKF}
${NS('r', '地域', [['', '全国'], ...REGB])}
${NS('r', '条件', [['', 'すべての条件'], ['国公立', '国公立'], ['評定なし', '評定の基準なし'], ['併願', '併願できる']].filter(([q]) => !q || (q === '国公立' ? kk : q === '評定なし' ? noH : canG).length))}
<p class="jk-n" aria-live="polite" data-t="N大学が当てはまります。">全部で${n}大学を並べています。</p>
${TBF(['大学', '学部・学科', '評定', '併願', '地域'], rs.map(r => [`data-r="${[r.r, r.k !== 'shi' ? '国公立' : '', hN(r) ? '評定なし' : '', gY(r) ? '併願' : ''].filter(Boolean).join(' ')}"`, r.s, esc(r.u), facs(r), pick(jr(r), 'h'), pick(jr(r), 'g'), esc(r.r || '') + (r.k !== 'shi' ? `・${KOKU[r.k]}` : '')]), 15)}
<p>評定と併願の欄は、大学別ページにのせた方式ごとの条件です。<b>${LL}の学科が、その方式で募集しているか</b>は、大学名を押して確かめてください。</p>
</section>
${many ? `<section class="ch" id="c2"><p class="no"><b>02</b></p><h2>学部・学科ごとの、<br>倍率。</h2>
<p class="lead">大学が学部・学科・方式ごとに人数を公表している${nr.length}件を、<mark>倍率の高い順</mark>に並べました。大学全体の倍率は入れていません。</p>
${TBF(['大学', '入試', '倍率', '志願と合格', 'ひとこと'], nr.map(r => ['', r.s, esc(r.u), esc(r.n), `<b>${x1(r.r)}倍</b>`, `${r.a}→${r.b}人（${esc(r.y)}年度）`, esc(r.x)]), 12)}
<p>倍率は、志願した人（大学によっては受験した人）を合格した人で割った数です。合格者数を出していない大学は、入学した人で割っています。志願が20人に満たない入試や、人数を公表していない入試は入れていません。</p>
<p>条件や選考の重さも合わせた難しさは → <a href="/nanido">総合型選抜の難易度ランキング</a></p>
</section>` : ''}
<section class="ch" id="c3"><p class="no"><b>${many ? '03' : '02'}</b></p><h2>${many ? '選考と条件の、<br>傾向。' : '条件の、<br>傾向。'}</h2>
${many ? `<h3>当日の試験と書類</h3><p>上の${nr.length}件では、${exs.map(([t, c]) => `<b>${t}が${c}件</b>`).join('、')}です。${h0.length ? `評定の基準がないものは${h0.length}件` : '評定の基準がないものはありません'}${h4.length ? `、4.0以上を求めるものは${h4.length}件あります` : ''}。</p>` : ''}
${noH.length ? `<h3>評定の基準がない方式がある大学（${nU(noH)}）</h3><p>${UNI(noH)}。大学の中のどれかの方式なので、${LL}の学科が対象かは大学名を押して確かめてください。</p>` : ''}
${canG.length ? `<h3>他大学と併願できる方式がある大学（${nU(canG)}）</h3><p>${UNI(canG)}。</p>` : ''}
</section>
<section class="ch" id="c4"><p class="no"><b>${many ? '04' : '03'}</b></p><h2>出す前に、<br>確かめること。</h2>
<p>同じ大学でも<b>学科・専攻ごとに募集があるかどうか</b>が違います。その年度の募集要項の「募集人員」の表で確かめてください。志望理由書と面接では、その学部で何を学びたいかを自分の言葉で話せるかが問われます。→ <a href="/gakubu/${k}">${esc(GT[k])}の総合型選抜対策</a></p>
${GOTHER(url)}
</section>`,
        FAQ: [[`${L}の総合型選抜がある大学はどこですか？`, `このサイトで要項から確かめた範囲では、${ex}など${n}大学で、総合型選抜・学校推薦型選抜の募集や結果に${LL}の学部・学科の名前が載っています（2027年度入試）。一覧は、このサイトで大学別ページを作った大学だけです。`],
          ...(many ? [[`${L}の総合型選抜の倍率はどのくらいですか？`, `学部・学科ごとに人数が公表されている${nr.length}件では、${x1(low.r)}倍から${x1(top.r)}倍で、真ん中は${x1(nr[Math.floor(nr.length / 2)].r)}倍です。最も高いのは${hi}（${top.y}年度）です。`]] : []),
          ...(noH.length ? [[`評定が低くても、${L}の総合型選抜は受けられますか？`, `${noH.slice(0, 5).map(r => r.u).join('・')}など${nU(noH)}大学に、評定の基準がない方式があります。${LL}の学科がその方式で募集しているかは、大学別ページと募集要項で確かめてください。`]] : [])] });
    }
    // 学部×地域（2026-12-24。中身の半分以上が全国の一覧と同じなので、2026-12-25から検索には出さない。サイトマップにも入れず、全国の一覧の「しぼる」ボタンが代わり）
    for (const k of ks) for (const [rs, rn] of regOf(k)) {
      const L = LB[k], url = `/joken/gakubu-${k}-${rs}`;
      const rows = G[k].filter(r => r.r === rn).sort(byY);
      const kk = rows.filter(r => r.k !== 'shi'), sh = rows.filter(r => r.k === 'shi');
      const n = rows.length, ex = rows.slice(0, 5).map(r => r.u).join('・');
      const LL = L.replace(/の学部.*$|系の学部$/, '');
      DEF.push({ url, noindex: true, date: '2026-12-24', card: `${rn}の${L}の総合型選抜`, crumb: `${rn}の${L}`, sub: `${rn}で${L}の総合型・推薦がある${n}大学`,
        H: `${rn}の${L}の総合型選抜がある大学一覧｜推薦も、${n}大学（国公立${kk.length}・私立${sh.length}）`,
        desc: `${rn}で${L}の総合型選抜・学校推薦型選抜がある大学を一覧に。${ex}など${n}大学。大学別ページで公式の要項から確かめた学部・学科の名前と入試名、全国の一覧と${GT[k]}の対策ページへの案内も。`,
        about: [L, '総合型選抜', '学校推薦型選抜', rn], gift: `志望校 ${L.replace(/の学部.*$/, '')} 入試の名前`, kicker: '学部と地域でさがす',
        lead: `「${rn}で、${LL}の総合型選抜を受けられる大学は？」。このサイトで確かめた範囲では、<mark>${ex}など${n}大学</mark>（国公立${kk.length}・私立${sh.length}）あります。総合型選抜・推薦の募集や結果に、${LL}の学部・学科の名前が載っている大学です（2027年度入試）。`,
        sum: [`${rn}の${L}の総合型選抜・推薦は、このサイトで確かめた範囲で<b>${n}大学</b>（国公立${kk.length}・私立${sh.length}）。`,
          `全国では<b>${G[k].length}大学</b>。ほかの地域も見るなら → <a href="/joken/gakubu-${k}">${esc(L)}の総合型選抜がある大学</a>`,
          '出願資格（評定・英語・併願）は、大学名を押して<b>大学別ページの「出願資格」</b>で確かめる。',
          `志望理由書と面接で何を語るかは → <a href="/gakubu/${k}">${esc(GT[k])}の総合型選抜対策</a>`],
        toc: [['c1', `${rn}の一覧`], ['c2', '出す前に確かめること'], ['faq', 'よくある質問']],
        body: () => `<section class="ch" id="c1"><p class="no"><b>01</b></p><h2>${rn}の、<br>一覧。</h2>
<p class="lead">国公立、私立の順に、大学の読みの順で並べています。順位ではありません。<mark>「入試」の欄は、大学別ページの題名</mark>です。</p>
${tb(kk.concat(sh))}
${HOWTO}
${GREG(k, rs)}
</section>
<section class="ch" id="c2"><p class="no"><b>02</b></p><h2>出す前に、<br>確かめること。</h2>
<h3>1. 自分の学科が、その方式で募集しているか</h3><p>総合型選抜や推薦は、同じ大学でも<b>学科・専攻ごとに募集があるかどうか</b>が違います。大学別ページと、その年度の募集要項の「募集人員」の表で確かめてください。</p>
<h3>2. 出願資格と併願</h3><p>評定平均・英語資格・専願かどうかは、入試ごとに違います。→ <a href="/joken/heigan-${rs}">${rn}で併願できる総合型選抜</a>　<a href="/joken/${rs}">${rn}の総合型選抜</a></p>
<h3>3. 学部で何を学ぶか</h3><p>志望理由書と面接では、その学部で何を学びたいかを自分の言葉で話せるかが問われます。→ <a href="/gakubu/${k}">${esc(GT[k])}の総合型選抜対策</a></p>
${GOTHER(url)}
</section>`,
        FAQ: [[`${rn}で${L}の総合型選抜がある大学はどこですか？`, `このサイトで要項から確かめた範囲では、${ex}など${n}大学で、総合型選抜・学校推薦型選抜の募集や結果に${LL}の学部・学科の名前が載っています（2027年度入試）。`],
          ['一覧にない大学は、総合型選抜をしていないのですか？', 'そうとは限りません。一覧は、このサイトで大学別ページを作った大学だけです。ほかの大学は、大学の入試サイトにある募集要項を確かめてください。']] });
    }
    fs.writeFileSync(path.join(__dirname, 'gakubu-pages.json'), JSON.stringify(GK));
  }

  // ---- 書き出し ----
  for (const o of DEF) {
    const body = o.body();
    // 表紙絵はページごとに1枚（og/share・thumb の joken-<ページ名>.jpg）。まだ作っていない新しいページだけ、共通の joken.jpg を借りる
    const og = `/og/share/joken-${o.url.split('/').pop()}.jpg`;
    PAGE4(Object.assign({}, BASE, fs.existsSync(path.join(__dirname, '..' + og)) ? { og } : {}, o, { body }));
  }

  // ---- 入口 /joken/ ----
  {
    const FAQ = [['条件から総合型選抜の大学をさがせますか？', '評定平均の基準（3.0・3.5・4.0）、英検2級・準1級、併願できるか（関東・関西）、浪人（既卒）でも出せるか、地域、国公立（共通テストなしも）、女子大、選考方法（面接だけ・小論文なし）、学部（看護・心理・教育など）から、大学・入試の一覧をさがせます。どれも、このサイトの大学別ページで各大学の公式の要項から確かめた出願資格をもとにしています。'],
      ['一覧にない大学はどうすればいいですか？', '一覧は、このサイトで大学別ページを作った大学だけです。ほかの大学は、大学の入試サイトにある募集要項の「出願資格」を確かめてください。大学別ページは順に増やしています。']];
    PAGE4(Object.assign({}, BASE, { url: '/joken/', card: '条件でさがす総合型選抜', crumb: '条件でさがす', flow: FLOW.entry(),
      parent: ['総合型選抜とは', '/sogo'],
      H: '条件でさがす総合型選抜｜評定・英検・併願・浪人・地域・国公立・学部から大学一覧', sub: '評定・英検・併願・浪人・地域・国公立・学部から大学一覧',
      desc: `総合型選抜・学校推薦型選抜を、評定平均（3.0・3.5・4.0）、英検2級・準1級、併願できるか、浪人でも出せるか、地域（関東・関西・東海・地方）、国公立、女子大、学部（看護・心理・教育など）から一覧でさがせます。${new Set(U.map(u => u.u)).size}大学の出願資格を、各大学の公式の要項で確かめました。`,
      about: ['総合型選抜', '出願資格', '大学一覧'],
      lead: `「自分の評定で出せる大学は？」「英検2級で出せる入試は？」。${new Set(U.map(u => u.u)).size}大学の出願資格を<mark>条件ごとの一覧</mark>にしました。`,
      sum: ['<b>評定</b>：基準が3.0・3.5・4.0以下の入試。',
        '<b>英語</b>：英検2級（CEFR B1）・準1級（B2）で出せる入試。',
        '<b>併願</b>：他大学と併願できる入試（関東・関西）。',
        '<b>卒業年</b>：浪人（既卒）でも出せる入試。',
        '<b>地域・国公立・女子大</b>：地域ごと、国公立（共通テストなしも）、女子大の一覧。',
        '<b>選考方法</b>：当日の試験が面接だけ、小論文なしの入試。',
        '<b>学部</b>：看護・心理・教育・法・経済など、学部ごとに総合型選抜がある大学の一覧。',
        '大学名や略称でさがすなら、各大学のページの下にある<b>大学のタイル</b>から。'],
      toc: [['c1', '条件ごとの一覧'], ['faq', 'よくある質問']],
      body: `<section class="ch" id="c1"><p class="no"><b>01</b></p><h2>条件ごとの、<br>一覧。</h2>
<p class="lead">どれも、このサイトの大学別ページで<mark>公式の要項から確かめた出願資格</mark>だけで作っています。</p>
<h3>評定平均でさがす</h3><ul class="pts">${PAGES.filter(p => p[0].includes('hyotei')).map(([u, t, h]) => `<li><a href="${u}">${esc(t)}</a>　<small>${esc(h)}</small></li>`).join('')}<li><a href="/hyotei-nashi">評定がなくても受けられる総合型選抜</a>　<small>評定の条件がない入試</small></li></ul>
<h3>英語資格でさがす</h3><ul class="pts">${PAGES.filter(p => p[0].includes('eiken')).map(([u, t, h]) => `<li><a href="${u}">${esc(t)}</a>　<small>${esc(h)}</small></li>`).join('')}<li><a href="/eiken">総合型選抜の英検の基準一覧</a>　<small>英検なしで出せる入試と、基準の一覧</small></li></ul>
<h3>併願できるかでさがす</h3><ul class="pts">${PAGES.filter(p => p[0].includes('heigan')).map(([u, t, h]) => `<li><a href="${u}">${esc(t)}</a>　<small>${esc(h)}</small></li>`).join('')}<li><a href="/heigan">併願できる総合型選抜</a>　<small>全国の一覧と、専願との違い</small></li></ul>
<h3>卒業年でさがす</h3><ul class="pts">${PAGES.filter(p => p[0].includes('kisotsu')).map(([u, t, h]) => `<li><a href="${u}">${esc(t)}</a>　<small>${esc(h)}</small></li>`).join('')}</ul>
<h3>地域・国公立・女子大でさがす</h3><ul class="pts">${PAGES.filter(p => /kanto$|kansai$|chubu|chiho|kokkoritsu|kyotsu-nashi|joshidai/.test(p[0]) && !p[0].includes('heigan')).map(([u, t, h]) => `<li><a href="${u}">${esc(t)}</a>　<small>${esc(h)}</small></li>`).join('')}</ul>
<h3>選考方法でさがす</h3><ul class="pts">${PAGES.filter(p => /mensetsu-dake|shoronbun-nashi/.test(p[0])).map(([u, t, h]) => `<li><a href="${u}">${esc(t)}</a>　<small>${esc(h)}</small></li>`).join('')}</ul>
<h3>学部でさがす</h3><ul class="pts">${GK.map(([u, t, h]) => `<li><a href="${u}">${esc(t)}</a>　<small>${esc(h)}</small></li>`).join('')}</ul>
${SHELF('あわせて読む', ['/hyotei-nashi', '/eiken', '/heigan', '/ukariyasui', '/sogo'])}
</section>`, FAQ }));
  }
}

/* ================= 第3弾（2026-12-17、合格発表と国公立の推薦の倍率） ================= */
const NOTE_B3 = '国の決まりは文部科学省の「令和９年度大学入学者選抜実施要項」、各大学の日付と数字はそれぞれの大学が公開している入学試験要項・入試結果から書いています（2026年12月9日〜17日に確認。表の大学名から、出典つきの大学別ページに進めます）。倍率はこのサイトで計算したものです。出願の前には、必ずその年度の募集要項を確認してください。';

/* ---------- /happyo 総合型選抜・推薦の合格発表はいつ？ ---------- */
{
  const FAQ = [
    ['総合型選抜の合格発表はいつですか？', '国の決まり（2027年度入試の大学入学者選抜実施要項）では、総合型選抜の合格発表は2026年11月1日以降です。実際の日付は大学ごとに決まり、11月2日に発表する大学が多くあります（愛知淑徳・関西・東京女子・横浜市立など）。'],
    ['学校推薦型選抜の合格発表はいつですか？', '国の決まりでは2026年12月1日以降です。共通テストを使わない推薦は12月上旬〜中旬の発表が多く、共通テストを使う国公立の推薦は2月上旬（名古屋・神戸・岡山Ⅱ・信州Ⅱなどは2月10日）です。'],
    ['指定校推薦の合格発表日はいつですか？', '指定校推薦も学校推薦型選抜の一つなので、国の決まりでは2026年12月1日以降です（2027年度入試）。大学ごとの日付は、大学から指定を受けた高校に渡される要項に書かれています。校内選考の結果は大学の合格発表とは別で、高校が知らせます。日付は進路指導の先生に確かめてください。'],
    ['合格発表はどうやって見ますか？', '多くの大学は、決まった時刻にWebの合否照会のページで発表します。お茶の水女子大学の総合型選抜は合否照会システムで通知し、電話などでの問い合わせには応じないと要項に書いています。見方は出願した大学の要項で確かめてください。'],
    ['倍率はいつわかりますか？', '大学によって違います。群馬大学のように発表の日に推薦の実施状況を出す大学もあれば、入試全体の結果を春（4月ごろ）にまとめて出す大学もあります。'],
  ];
  const D = (s, n, ...c) => [s, n, ...c];
  PAGE4({ url: '/happyo', H: '推薦入試・総合型選抜の結果はいつわかる？｜大学別の合格発表日一覧（指定校推薦も、2027年度）', card: '総合型選抜・推薦の合格発表はいつ？', crumb: '合格発表はいつ？', date: '2026-12-17',
    desc: '総合型選抜の結果は11月1日以降、公募推薦・指定校推薦の結果は12月1日以降にわかります（2027年度入試の国の決まり）。大学別の合格発表日を、総合型・共通テストなしの推薦・共通テストありの推薦に分けて一覧に。発表の見方、倍率が出る時期、次の出願との関係もまとめます。',
    kicker: '合格発表', sub: '11月・12月・2月の3つの山', theme: '#3a2a8c', colors: ['#3a2a8c', '#ffcf6b', '#ff6f91', '#c8e9ff'],
    about: ['総合型選抜', '学校推薦型選抜', '合格発表', '倍率'],
    lead: '総合型選抜・推薦の合格発表は、国の決まりで<mark>総合型が11月1日以降、推薦が12月1日以降</mark>です。大学の要項を並べると、発表は<b>11月はじめ・12月上旬〜中旬・2月10日前後</b>の3つの山に分かれます。2027年度の発表日を一覧にしました。',
    sum: ['国の決まりは<b>総合型が11月1日以降、学校推薦型が12月1日以降</b>（2027年度入試）。',
      '総合型は<b>11月2日</b>の発表が多い（愛知淑徳・関西・東京女子・横浜市立など）。',
      '共通テストなしの推薦は<b>12月上旬〜中旬</b>（茨城12月4日、北九州市立12月11日、都立12月14日など）。',
      '共通テストありの国公立の推薦は<b>2月10日前後</b>（名古屋・神戸・京都工芸繊維・岡山Ⅱ・信州Ⅱ）。',
      '倍率は、<b>発表の日に出す大学</b>と<b>春にまとめて出す大学</b>がある。'],
    toc: [['c1', '発表はいつから？'], ['c2', '総合型選抜の発表日は？'], ['c3', '推薦の発表日は？'], ['c4', '発表はどう見る？'], ['c5', '倍率はいつ出る？'], ['faq', 'よくある質問']],
    body: `<section class="ch" id="c1">${NO('01', '国の決まり')}<h2>発表はいつから？</h2>
<p class="lead">年内入試の発表には、国が決めた<mark>「これより前には発表しない」日</mark>があります。2027年度入試（2026年に行う入試）の決まりです。</p>
${TBL(['入試', '出願の受付', '合格発表'], [
  [null, '総合型選抜', '2026年9月1日以降', '2026年11月1日以降'],
  [null, '学校推薦型選抜', '2026年11月1日以降', '2026年12月1日以降'],
])}
<p>総合型選抜の発表（11月1日以降）と推薦の出願（11月1日以降）はつながっています。<b>総合型の結果を見てから推薦に出す</b>ことも、日程の上ではできます。専願の入試に受かったら、そこで受験は終わりです。→ <a href="/ryoho">総合型と推薦は、両方受けられる？</a></p>
</section>

<section class="ch" id="c2">${NO('02', '総合型選抜')}<h2>総合型選抜の<br>発表日は？</h2>
<p class="lead">総合型選抜は、<mark>11月はじめの発表</mark>がいちばん多い山です。2027年度の大学の要項から並べました。</p>
${TBL(['大学・入試', '合格発表'], [
  D(null, '国の決まり', '11月1日以降'),
  D('aichi-gakuin-sougou', '愛知学院大学', '11月1日'),
  D('aichi-shukutoku-sougou', '愛知淑徳大学', '11月2日'),
  D('kansai-ao', '関西大学 AO入試', '11月2日'),
  D('twcu-sougou', '東京女子大学', '11月2日'),
  D('ycu-sougou', '横浜市立大学', '11月2日'),
  D('tsukuba-sougou', '筑波大学 AC入試', '11月2日'),
  D('nichigei', '日本大学芸術学部', '11月2日'),
  D('ritsumei-ao', '立命館大学（多くの学部）', '11月4日'),
  D('meiji-seikei', '明治大学 政治経済学部', '11月4日'),
  D('chuo-bun', '中央大学 文学部', '11月5日'),
  D('komazawa-jiko', '駒澤大学', '11月6日'),
  D('kwansei-tankyu', '関西学院大学 探究評価型', '11月13日'),
  D('meiji-riko', '明治大学 理工学部', '11月17日'),
  D('meiji-kokusai', '明治大学 国際日本学部', '12月8日'),
  D('kyushu-sougou', '九州大学 総合型Ⅰ', '12月21日'),
])}
<p>同じ大学でも、<b>学部や方式で発表日が違う</b>ことがあります。明治大学は学部ごとに11月4日から12月8日まで分かれていました。</p>
<p>志望校の出願・試験・発表の日を並べて見るなら → <a href="/nittei">志望校の出願カレンダー</a></p>
</section>

<section class="ch" id="c3">${NO('03', '学校推薦型選抜')}<h2>推薦の発表日は？</h2>
<p class="lead">推薦は、<mark>共通テストを使うかどうか</mark>で発表の時期が大きく変わります。</p>
<h3>共通テストを使わない推薦</h3>
${TBL(['大学', '合格発表'], [
  D(null, '国の決まり', '12月1日以降'),
  D('tokai-suisen', '東海大学 公募制', '12月1日'),
  D('kobegakuin-suisen', '神戸学院大学 公募制', '12月2日'),
  D('ibaraki-suisen', '茨城大学', '12月4日'),
  D('ehime-sougou', '愛媛大学 推薦Ⅰ', '12月4日'),
  D('kyosan-koubo', '京都産業大学 公募制', '12月4日'),
  D('meijo-koubo', '名城大学 公募制', '12月5日'),
  D('gunma-suisen', '群馬大学（共通テストなしの学部）', '12月7日'),
  D('fukuoka-suisen', '福岡大学', '12月9日'),
  D('sophia-koubo', '上智大学 公募制', '12月10日'),
  D('kitakyu-suisen', '北九州市立大学', '12月11日'),
  D('tmu-suisen', '東京都立大学 一般推薦', '12月14日'),
  D('tufs-suisen', '東京外国語大学', '12月16日'),
  D('okayama-suisen', '岡山大学 推薦Ⅰ', '12月21日'),
])}
<h3>共通テストを使う推薦（国公立）</h3>
${TBL(['大学', '合格発表'], [
  D('nara-wu-sougou', '奈良女子大学', '2月5日'),
  D('ehime-sougou', '愛媛大学 推薦Ⅱ（最終）', '2月8日'),
  D('nagoya-suisen', '名古屋大学', '2月10日'),
  D('ushizuoka-suisen', '静岡県立大学（共通テストを使う推薦）', '2月10日'),
  D('ncu-suisen', '名古屋市立大学 推薦B', '2月10日'),
  D('kobe-suisen', '神戸大学（最終）', '2月10日'),
  D('kit-suisen', '京都工芸繊維大学', '2月10日'),
  D('okayama-suisen', '岡山大学 推薦Ⅱ', '2月10日'),
  D('shinshu-suisen', '信州大学 推薦Ⅱ', '2月10日'),
  D('gunma-suisen', '群馬大学（共通テストありの学部）', '2月10日'),
  D('yamaguchi-sougou', '山口大学 推薦Ⅱ', '2月10日'),
])}
<p>共通テストを使う推薦は、<b>1月の共通テストのあと</b>に合否が決まります。年明けに出願できる推薦は → <a href="/madamaniau">総合型選抜・推薦は、まだ間に合う？</a></p>
</section>

<section class="ch" id="c4">${NO('04', '見方')}<h2>発表はどう見る？</h2>
<p class="lead">いまは多くの大学が、<mark>決まった時刻にWebで発表</mark>します。見方は大学の要項に書いてあります。</p>
<ul class="pts">
<li><b>合否照会のページ</b>：お茶の水女子大学の総合型選抜（2027年度）は、合否照会システムで結果を通知し、電話などの問い合わせには応じないと要項に書いています。</li>
<li><b>発表の時刻</b>：群馬大学の推薦は12月7日10時から、神山まるごと高専の一次は11月20日10時からなど、時刻まで決まっています。</li>
<li><b>入学手続の締切</b>：発表のあと、入学手続までの日数は短いことがあります。東海大学のスポーツ・音楽自己推薦型は、発表から10日でした。→ <a href="/shutsugan">出願の準備と、試験当日の流れ</a></li>
</ul>
<p>不合格だったときに次に出せる入試は → <a href="/ochitara">総合型選抜に落ちたら、次にやること</a></p>
</section>

<section class="ch" id="c5">${NO('05', '倍率')}<h2>倍率はいつ出る？</h2>
<p class="lead">倍率のもとになる入試結果は、<mark>発表のすぐあとに出す大学</mark>と、<mark>春にまとめて出す大学</mark>があります。</p>
<ul class="pts">
<li><b>すぐ出す例</b>：群馬大学は2027年度の推薦の実施状況を、発表の日（2026年12月7日現在）の資料で出しています。茨城大学も2027年度の推薦の合格状況を12月に出しています。</li>
<li><b>春に出す例</b>：筑波大学・広島大学・神戸大学などは、2026年度の入試結果を2026年4月ごろの資料にまとめています。</li>
</ul>
<p>大学ごとの倍率は → <a href="/bairitsu">総合型選抜の倍率一覧</a>・<a href="/kokuritsu-suisen-bairitsu">国公立大学の推薦の倍率一覧</a></p>
${SHELF('あわせて読む', ['/ochitara', '/madamaniau', '/bairitsu', '/ryoho', '/shutsugan'])}
</section>`,
    FAQ, gift: '明治 国際日本学部 自己推薦', src: [SRC_OCHA, SRC_NICHIGEI, SRC_MEIJI_K, ['群馬大学 2027年度学校推薦型選抜等 実施状況（2026年12月7日現在）', 'https://www.gunma-u.ac.jp/wp-content/uploads/2026/12/24d88d37b8692f229ae290070eff7f54.pdf'], ['令和9年度 茨城大学入学者選抜（学校推薦型選抜）合格状況', 'https://www.ibaraki.ac.jp/admission/uploads/2026/12/2027_suisengoukakujoukyou.pdf'], ['令和８年度入学試験実施結果（筑波大学）', 'https://ac.tsukuba.ac.jp/wp/wp-content/uploads/2026/04/R8_nyusikekka.pdf']], note: NOTE_B3 });
}

/* ---------- /kokuritsu-suisen-hyotei 国公立の推薦の評定を学部別に（2026-12-25、「国公立 推薦 評定 学部」の検索に）。表は hub/suisen-hyotei.txt ---------- */
{
  const ROWS = fs.readFileSync(path.join(__dirname, 'suisen-hyotei.txt'), 'utf8').split('\n').filter(l => l && l[0] !== '#').map(l => l.split('|'));
  const NU = new Set(ROWS.map(r => r[2])).size, NA = ROWS.length, num = r => /^[1-9]/.test(r[4]), ZERO = ROWS.filter(r => r[4] === '0');
  const ge = x => ROWS.filter(r => num(r) && +r[4] >= x).length, cnt = x => ROWS.filter(r => num(r) && +r[4] === x).length;
  const ORD = v => v === 's' ? -1 : v === '0' ? -2 : +v;
  // 評定の高い順。教科だけの条件と、数値の基準なしは表の下に置く
  const TB = g => {
    const rs = ROWS.filter(r => r[0] === g).map((r, i) => [r, i]).sort((a, b) => ORD(b[0][4]) - ORD(a[0][4]) || a[1] - b[1]).map(x => x[0]);
    const t = TBL(['大学', '学部・区分', '評定の条件', '共通テスト', '募集人員'], rs.map(r => [r[1], r[2], r[3], `<b>${r[5]}</b>`, r[6], r[7]]));
    let i = 0; return t.replace(/<tr><th><a/g, () => { const r = rs[i++]; return `<tr data-v="${num(r) ? r[4] : 0}"><th><a`; });
  };
  const G = [
    ['kyoiku', '教育学部', '教育学部の評定は、<br>3.5から4.3。', '教員養成の推薦は、大学の中でも<mark>専攻や教科ごと</mark>に基準が分かれます。', '同じ大学でも、京都教育大学は英語・国語が4.2以上、美術・体育が3.8以上です。静岡大学は多くの専修が概評A（4.3以上）で、美術は概評Bです。志望する専攻の行を見てください。'],
    ['bun', '文学・外国語・国際系', '文学・国際系は、<br>4.0以上が多い。', '東京外国語・名古屋・千葉の文学部は<mark>概評A（4.3以上）</mark>。英語や国語の評定を別に求める学部もあります。', '英語の資格が条件になることが多い分野です。→ <a href="/eiken">総合型選抜の英検の基準一覧</a>'],
    ['hou', '法・経済・経営・政策系', '法・経済系は、<br>3.5から4.3。', '神戸の経済・経営は<mark>4.0以上</mark>、岡山の経済は4.3以上、大阪公立の経済・商は3.5以上です。', '商業科や総合学科の人だけが出せる区分では、普通科より高い4.3以上を求める大学があります（兵庫県立・北九州市立など）。'],
    ['ri', '理工・情報系', '理工・情報系は、<br>基準なしもある。', '数値の基準を<mark>書いていない学部</mark>が、ほかの分野より多くあります。そのかわり、数学Ⅲや物理の履修を条件にする学部があります。', '電気通信大学は「4.0以上、または数学と理科の平均4.5以上」、横浜国立大学の電子情報システムは国数理外の平均4.2以上でも出せます。全体の評定が足りなくても、得意教科で届くことがあります。'],
    ['no', '農学・環境・生物系', '農学・環境系は、<br>3.5からねらえる。', '名古屋の農学部は、同じ大学の文学部・医学科と違って<mark>概評B（3.5以上）</mark>です。', '農業科や総合学科の人向けの区分は、普通科向けと条件が分かれます。'],
    ['iryo', '看護・医療・福祉系', '看護・福祉系は、<br>4.0が目安。', '看護・保健・福祉の推薦は、<mark>3.8から4.3</mark>に集まっています。県内の高校生に限る区分も多くあります。', '県内枠は、住所や高校の場所が条件です。評定より先に確かめてください。'],
    ['igaku', '医・歯・薬学部', '医学科は、<br>ほぼ全部が4.3以上。', '医学科の推薦は、香川大学（4.0以上）をのぞいて、ここに載せた大学は<mark>どこも概評Aか4.3以上</mark>です。', '医学科の推薦には、卒業後にその県で働く約束がある「地域枠」があります。募集人員や条件は枠ごとに違います。'],
  ];
  const FAQ = [
    ['国公立大学の推薦は、評定いくつから出せますか？', `学部によって違います。${NU}大学の2027年度の要項を見ると、4.0以上か4.3以上を求める学部が多く、教育・経済・農学などには3.5以上で出せる学部もあります。北九州市立大学 文学部の特別推薦と、静岡大学 人文社会科学部の夜間主コースは3.0以上です。`],
    ['評定3.5で出せる国公立の推薦はありますか？', '愛知教育大学、兵庫教育大学、岐阜大学 教育学部、大阪公立大学 経済学部・商学部、名古屋大学 農学部、香川大学 法学部・創造工学部・農学部、静岡大学 法学科・経済学科・農学部などが3.5以上（概評B）です（2027年度）。岐阜大学 工学部のように、教科ごとの条件が加わる学部もあります。'],
    ['評定の基準がない国公立の推薦はありますか？', `あります。京都工芸繊維大学、一橋大学、信州大学 工学部、群馬大学 理工学部、福島大学 教育学部などは、要項に評定の数字を書いていません（2027年度）。ただし「学業成績が優秀」などの条件はあり、一橋大学のように英語の資格などを求める大学もあります。`],
    ['学習成績概評A・Bとは何ですか？', '全体の評定を5段階に分けたものです。Aは4.3〜5.0、Bは3.5〜4.2です。要項に「概評A」とあれば4.3以上、「概評B以上」とあれば3.5以上と読みます。'],
    ['評定は、いつまでの成績で計算しますか？', '現役生は、高校3年生の1学期（2学期制なら前期）までの成績で計算するのがふつうです。年明けに出願する推薦では扱いが違うことがあるので、要項と高校の先生に確かめてください。'],
  ];
  const SRC = [...new Set(ROWS.map(r => r[1]))].flatMap(s => {
    const sec = (fs.readFileSync(path.join(__dirname, `../daigaku/${s}.html`), 'utf8').match(/<section class="srcs"[\s\S]*?<\/section>/) || [''])[0], uni = ROWS.find(r => r[1] === s)[2];
    const ls = [...sec.matchAll(/<a href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].map(m => [m[2].replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').trim(), m[1].replace(/&amp;/g, '&')]);
    const a = ls.filter(l => /学校推薦型|一般推薦/.test(l[0]) && !/結果|状況/.test(l[0].replace(/（電気通信.*/, '')));
    return (a.length ? a : ls.filter(l => /要項|選抜概要/.test(l[0])).slice(0, 1)).map(([t, u]) => [t.includes(uni) ? t : `${t}（${uni}）`, u]);
  });
  PAGE4({ url: '/kokuritsu-suisen-hyotei', H: `国公立大学の推薦の評定平均｜学部別に${NU}大学の基準を一覧で（2027年度）`, card: '国公立の推薦の評定を、学部別に一覧で', crumb: '国公立の推薦の評定', date: '2026-12-25', parent: ['学校推薦型選抜とは', '/suisen'],
    desc: `国公立大学の学校推薦型選抜に必要な評定平均を、教育・文学・経済・理工・農学・看護・医学部の学部別に一覧に。${NU}大学の2027年度の公式の要項から、評定の基準、共通テストの有無、募集人員をまとめました。評定3.5や4.0で出せる学部、基準のない学部も。`,
    kicker: '国公立の推薦', sub: '同じ大学でも、学部で違う', theme: '#5b2fd0', colors: ['#5b2fd0', '#ffd36b', '#ff6a8d', '#8fe3d4'],
    about: ['学校推薦型選抜', '国公立大学', '評定平均', '学習成績の状況'],
    lead: `国公立の推薦は、<b>同じ大学でも学部で評定の基準が違います</b>。${NU}大学の2027年度の要項から、<mark>学部の分野ごとに、評定の高い順</mark>で並べました。自分の評定でしぼりこめます。`,
    sum: [`並べた${NA}件のうち、<b>4.0以上を求めるのは${ge(4)}件</b>。4.3以上（概評A）は${cnt(4.3)}件ある。`,
      '<b>3.5以上で出せる学部</b>もある。愛知教育、大阪公立の経済・商、名古屋の農、香川の法など。',
      '<b>医学科はほぼ4.3以上</b>。ここに載せた中では、香川大学だけが4.0以上。',
      `評定の数字を<b>書いていない学部が${ZERO.length}件</b>。いちばん多いのは理工系。共通テストや履修科目の条件がつくことが多い。`,
      '「概評A」は4.3以上、「概評B」は3.5以上の意味。'],
    toc: [['c0', '自分の評定でしぼる'], ...G.map((g, i) => ['c' + (i + 1), g[1]]), ['c8', '評定が足りないときは'], ['faq', 'よくある質問']],
    body: `${IQJS}<script src="/suisen-hyotei.js?v=h1" defer></script>
<section class="ch" id="c0">${NO('01', 'しぼる')}<h2>自分の評定で、<br>しぼる。</h2>
<p class="lead">いまの<mark>全体の評定</mark>にいちばん近い数字を押すと、下の表が、条件に届く学部だけになります。</p>
<style>.ns{display:flex;flex-wrap:wrap;gap:6px;margin:16px 0}.ns button{font:inherit;font-weight:700;line-height:1.4;padding:10px 18px;border:0;border-radius:999px;background:rgba(255,255,255,.75);box-shadow:inset 0 0 0 1px var(--line);color:var(--ink);cursor:pointer}.ns button[aria-pressed=true]{background:var(--mk);box-shadow:none}.ch[data-sh] tr[hidden]{display:none}</style>
<div class="ns" id="sh-k" role="group" aria-label="自分の評定"><button type="button" data-v="" aria-pressed="true">すべて</button>${['3.5', '3.8', '4.0', '4.2', '4.3'].map(v => `<button type="button" data-v="${v}" aria-pressed="false">${v}</button>`).join('')}</div>
<p id="sh-n" aria-live="polite">全部で${NA}件を並べています。</p>
<p>評定の計算がまだの人は → <a href="/hyotei-keisan">評定平均の計算機</a></p>
</section>

${G.map(([g, , h2, ld, p], i) => `<section class="ch" id="c${i + 1}" data-sh>${NO(String(i + 2).padStart(2, '0'), G[i][1])}<h2>${h2}</h2>
<p class="lead">${ld}</p>
${IQ(TB(g), `国公立の推薦の評定（${G[i][1]}）`, '2027年度入試の各大学の公式の要項から。学部の中の一部の区分だけを載せている大学があります。')}
<p>${p}</p>
</section>`).join('\n\n')}

<section class="ch" id="c8">${NO('09', '次の手')}<h2>評定が足りないときは？</h2>
<p class="lead">全体の評定が届かなくても、<mark>出せる道は3つ</mark>あります。</p>
<ul class="pts">
<li><b>教科の評定で出せる学部をさがす</b>：福井県立大学は英語・国語・数学などの平均、兵庫県立大学 理学部は数学と理科の評定が条件です。</li>
<li><b>数字の基準がない学部をさがす</b>：上の表で「数値の基準なし」と書いた学部です。共通テストが要るかも、いっしょに確かめます。</li>
<li><b>総合型選抜を見る</b>：評定の条件がない入試は、総合型選抜のほうに多くあります。→ <a href="/hyotei-nashi">評定がなくても受けられる総合型選抜</a></li>
</ul>
<p>表は、このサイトに大学別のページがある${NU}大学の分です。載っていない国公立大学にも推薦はあります。要項は年度ごとに変わるので、出願の前に必ずその年度の要項で確かめてください。</p>
${SHELF('あわせて読む', ['/kokuritsu-suisen-bairitsu', '/joken/kokkoritsu', '/kyotsu-suisen', '/hyotei-keisan', '/giho/hyotei', '/suisen'])}
</section>`,
    FAQ, gift: '岡山大学 学校推薦型選抜Ⅰ', src: SRC, mext: true,
    note: '評定・共通テスト・募集人員は、それぞれの大学が公開している2027年度（令和9年度）の要項から書いています（2026年12月に確認）。このページは受験指導のためにまとめたもので、大学の公式の資料ではありません。出願の前には、必ず募集要項を確認してください。' });
}

/* ---------- /kokuritsu-suisen-bairitsu 国公立大学の推薦の倍率一覧 ---------- */
{
  const FAQ = [
    ['国公立大学の推薦の倍率はどのくらいですか？', 'このサイトで大学の公式の入試結果から計算した2026年度の数字では、全体でおよそ2〜5倍です。群馬大学1.9倍、岩手大学2.1倍、名古屋大学2.6倍、筑波大学3.0倍、京都工芸繊維大学・神戸大学4.1倍、横浜市立大学の公募推薦4.8倍などです。'],
    ['共通テストありの推薦は、なしより倍率が高いですか？', '大学によります。岡山大学（推薦Ⅰ 2.3倍、推薦Ⅱ 2.6倍）、信州大学（Ⅰ 2.3倍、Ⅱ 3.3倍）、山口大学（Ⅰ 2.4倍、Ⅱ 3.0倍）では共通テストありの推薦Ⅱのほうが高く、秋田大学（推薦Ⅰ 2.0倍、推薦Ⅱ 2.5倍）も同じでした。反対に、熊本大学（Ⅰ 3.1倍、Ⅱ 2.1倍）と鹿児島大学（Ⅰ 2.8倍、Ⅱ 2.2倍）では、共通テストなしの推薦Ⅰのほうが高くなりました（2026年度）。'],
    ['倍率が低い学科を選べば受かりやすいですか？', 'そうとは限りません。国公立の推薦は評定などの出願条件を満たした人が受けるので、倍率が低くても受験者のレベルは高いことがあります。また、受験者が少ない学科は年によって倍率が大きく変わります。'],
    ['倍率は大学によって計算のしかたが違いますか？', '違います。大学が出している数字によって、このサイトでは「受験者数÷合格者数」か「志願者数÷合格者数」で計算しています。表には、どちらで計算したかを書いています。'],
  ];
  const R = (s, n, k, a, b, x) => [s, n, k, `${a}→${b}人`, `<b>${x}倍</b>`];
  PAGE4({ url: '/kokuritsu-suisen-bairitsu', H: '国公立大学の学校推薦型選抜の倍率一覧｜大学の公式の入試結果から（2026年度）', card: '国公立大学の推薦の倍率一覧', crumb: '国公立の推薦の倍率', date: '2026-12-17', parent: ['学校推薦型選抜とは', '/suisen'],
    desc: '国公立大学の学校推薦型選抜の倍率を、各大学の公式の入試結果から計算して一覧に（2026年度、32大学）。筑波・名古屋・神戸・岡山・信州・群馬・茨城・横浜国立・東京都立・横浜市立など。共通テストあり・なしの推薦の倍率の違い、倍率の見方も。',
    kicker: '国公立の推薦', sub: '公式の入試結果で見る', theme: '#0f5e6b', colors: ['#0f5e6b', '#ffd36b', '#6a6bff', '#c9f2ee'],
    about: ['学校推薦型選抜', '国公立大学', '倍率', '大学入学共通テスト'],
    lead: '国公立大学の推薦の倍率を、<b>各大学が公表している入試結果</b>から計算して並べました。2026年度の数字で、全体では<mark>およそ2〜5倍</mark>。共通テストを使う推薦と使わない推薦で、倍率が違う大学もあります。',
    sum: ['2026年度の国公立の推薦は、全体で<b>およそ2〜5倍</b>（このサイトで計算）。',
      '低いほう：<b>山形の推薦Ⅰ1.8倍・群馬1.9倍・高崎経済の経済2.0倍</b>。高いほう：<b>京都工芸繊維・神戸4.1倍、横浜市立の公募推薦4.8倍</b>。',
      '岡山・信州・山口・秋田・山形・長崎・高崎経済（地域政策）は<b>共通テストありの推薦Ⅱのほうが高く</b>、熊本・鹿児島は<b>なしの推薦Ⅰのほうが高い</b>。',
      '同じ大学でも学科で大きく違う。茨城の教育実践科学コースは<b>7.6倍</b>（2027年度）。',
      '倍率は<b>受験者数÷合格者数</b>か<b>志願者数÷合格者数</b>。表に計算のしかたを書いている。'],
    toc: [['c1', '国公立の推薦の倍率は？'], ['c2', '共通テストあり・なしで違う？'], ['c3', '学科ごとの差は？'], ['c4', '倍率はどう見る？'], ['faq', 'よくある質問']],
    body: `${IQJS}
<section class="ch" id="c1">${NO('01', '一覧')}<h2>国公立の推薦の<br>倍率は？</h2>
<p class="lead">各大学の公式の入試結果から、<mark>学校推薦型選抜の全体の倍率</mark>を並べました。2026年度の数字です（茨城大学と筑波技術大学だけ2027年度）。大学名から、学部・学科ごとの数字と出典がある大学別ページに進めます。</p>
${IQ(TBL(['大学', '入試', '人数', '倍率'], [
  R('gunma-suisen', '群馬大学', '推薦 全体（受験→合格）', '681', '363', '1.9'),
  R('gpwu-sougou', '群馬県立女子大学', '推薦 全体（出願→合格）', '76', '46', '1.7'),
  R('maebashi-sougou', '前橋工科大学', '推薦 公募型（出願→合格）', '79', '46', '1.7'),
  R('gchs-suisen', '群馬県立県民健康科学大学', '推薦 全体（出願→合格）', '116', '50', '2.3'),
  R('hokkyodai-suisen', '北海道教育大学', '推薦 全体（出願→合格）', '611', '296', '2.1'),
  R('otaru-sougou', '小樽商科大学', '推薦 昼間の一般枠（出願→合格）', '183', '85', '2.2'),
  R('muroran-sougou', '室蘭工業大学', '推薦 全体（出願→合格）', '132', '90', '1.5'),
  R('fun-sougou', '公立はこだて未来大学', '推薦 全体（出願→合格）', '87', '68', '1.3'),
  R('chitose-sougou', '公立千歳科学技術大学', '推薦B 全国（出願→合格）', '63', '38', '1.7'),
  R('scu-sougou', '札幌市立大学', '推薦 看護学部（出願→合格）', '111', '38', '2.9'),
  R('asahikawa-u-sougou', '旭川市立大学', '公募推薦 全体（出願→合格）', '71', '49', '1.4'),
  R('sapmed-sougou', '札幌医科大学', '推薦 医学部（出願→合格）', '47', '15', '3.1'),
  R('fmu-sougou', '福島県立医科大学', '推薦 医学部（出願→合格）', '169', '55', '3.1'),
  R('nayoro-sougou', '名寄市立大学', '推薦 全体（受験→合格）', '114', '85', '1.3'),
  R('kushiro-pu-suisen', '釧路公立大学', '推薦 全体（出願→合格）', '68', '68', '1.0'),
  R('obihiro-sougou', '帯広畜産大学', '推薦 A・Bの全体（出願→合格）', '95', '58', '1.6'),
  R('kitami-sougou', '北見工業大学', '推薦 全体（出願→合格）', '71', '63', '1.1'),
  R('asahikawa-sougou', '旭川医科大学', '推薦 医学科（出願→合格）', '22', '7', '3.1'),
  R('miyakyo-sougou', '宮城教育大学', '推薦 全体（出願→合格）', '140', '58', '2.4'),
  R('akita-sougou', '秋田大学', '推薦Ⅱ（受験→合格）', '279', '110', '2.5'),
  R('akita-pu-sougou', '秋田県立大学', '推薦Ⅰ・Ⅱ 全体（出願→合格）', '45', '40', '1.1'),
  R('akibi-suisen', '秋田公立美術大学', '推薦Ⅰ・Ⅱ 全体（出願→合格）', '74', '44', '1.7'),
  R('aichi-fam-sougou', '愛知県立芸術大学', '音楽の推薦 全体（出願→合格）', '53', '10', '5.3'),
  R('auhw-suisen', '青森県立保健大学', '推薦 全体・2027年度（出願→合格）', '152', '96', '1.6'),
  R('iwate-sougou', '岩手大学', '推薦 全体（受験→合格）', '519', '242', '2.1'),
  R('yamagata-sougou', '山形大学', '推薦Ⅰ（出願→合格）', '577', '318', '1.8'),
  R('yachts-sougou', '山形県立保健医療大学', '推薦 全体（出願→合格）', '79', '38', '2.1'),
  R('aizu-suisen', '会津大学', '推薦 全体（出願→合格）', '166', '96', '1.7'),
  R('tsukuba-sougou', '筑波大学', '推薦 全体（受験→合格）', '1,676', '551', '3.0'),
  R('ibaraki-suisen', '茨城大学', '推薦 全体・2027年度（受験→合格）', '703', '302', '2.3'),
  R('ipu-ibaraki-suisen', '茨城県立医療大学', '推薦 全体・2027年度（出願→合格）', '220', '85', '2.6'),
  R('utsunomiya-sougou', '宇都宮大学', '推薦 全体（出願→合格）', '372', '131', '2.8'),
  R('tsukubatech-sougou', '筑波技術大学', '推薦 全体・2027年度（出願→合格）', '49', '38', '1.3'),
  R('gakugei-suisen', '東京学芸大学', '推薦 全体（受験→合格）', '398', '136', '2.9'),
  R('tuat-sougou', '東京農工大学', '推薦 全体（出願→合格）', '432', '75', '5.8'),
  R('kaiyodai-sougou', '東京海洋大学', '推薦A 全体（出願→合格）', '129', '29', '4.4'),
  R('tmu-suisen', '東京都立大学', '一般推薦（出願→合格）', '533', '167', '3.2'),
  R('ynu-sougou', '横浜国立大学', '推薦 全体（受験→合格）', '226', '101', '2.2'),
  R('ycu-sougou', '横浜市立大学', '公募制推薦（受験→合格）', '272', '57', '4.8'),
  R('hitotsubashi-suisen', '一橋大学', '推薦 全体（出願→合格）', '71', '33', '2.2'),
  R('saitama-sougou', '埼玉大学', '推薦 全体（出願→合格）', '391', '148', '2.6'),
  R('spu-suisen', '埼玉県立大学', '推薦 全体（出願→合格）', '368', '167', '2.2'),
  R('chiba-hoidai-suisen', '千葉県立保健医療大学', '推薦 全体・2027年度（出願→合格）', '181', '87', '2.1'),
  R('niigata-sougou', '新潟大学', '推薦Ⅰ（出願→合格）', '592', '256', '2.3'),
  R('unii-suisen', '新潟県立大学', '推薦 全体（出願→合格）', '247', '96', '2.6'),
  R('joetsu-sougou', '上越教育大学', '推薦 全体（出願→合格）', '72', '50', '1.4'),
  R('nagaoka-suisen', '長岡技術科学大学', '推薦 全体（出願→合格）', '49', '33', '1.5'),
  R('nagaoka-id-sougou', '長岡造形大学', '推薦 全体（出願→合格）', '154', '50', '3.1'),
  R('sanjo-u-sougou', '三条市立大学', '推薦 全体・2027年度（出願→合格）', '9', '5', '1.8'),
  R('pu-toyama-suisen', '富山県立大学', '推薦 全体・2027年度（出願→合格）', '262', '146', '1.8'),
  R('ishikawa-pu-suisen', '石川県立大学', '推薦 全体・2027年度（受験→合格）', '25', '19', '1.3'),
  R('ishikawa-nu-suisen', '石川県立看護大学', '推薦・2027年度（出願→合格）', '56', '30', '1.9'),
  R('komatsu-u-suisen', '公立小松大学', '地域推薦 全体・2027年度（出願→合格）', '88', '62', '1.4'),
  R('tsuruga-nu-suisen', '敦賀市立看護大学', '推薦（出願→合格）', '22', '21', '1.0'),
  R('shinshu-suisen', '信州大学', '推薦Ⅰ（受験→合格）', '474', '206', '2.3'),
  R('u-nagano-sougou', '長野県立大学', '推薦 全体（出願→合格）', '119', '74', '1.6'),
  R('sus-suisen', '公立諏訪東京理科大学', '推薦 全体・2027年度（受験→合格）', '143', '118', '1.2'),
  R('nagoya-suisen', '名古屋大学', '推薦 全体（出願→合格）', '960', '369', '2.6'),
  R('ushizuoka-suisen', '静岡県立大学', '推薦 共通テストなし（出願→合格）', '380', '189', '2.0'),
  R('ncu-suisen', '名古屋市立大学', '推薦A 全体（出願→合格）', '205', '52', '3.9'),
  R('nitech-sougou', '名古屋工業大学', '推薦Ⅰ（出願→合格）', '197', '63', '3.1'),
  R('toyohashi-suisen', '豊橋技術科学大学', '推薦 全体（出願→合格）', '80', '36', '2.2'),
  R('hamamatsu-suisen', '浜松医科大学', '推薦 医学科（出願→合格）', '69', '28', '2.5'),
  R('yamanashi-sougou', '山梨大学', '推薦Ⅰ（出願→合格）', '299', '139', '2.2'),
  R('yamanashi-ken-sougou', '山梨県立大学', '推薦 全体（出願→合格）', '161', '94', '1.7'),
  R('mie-sougou', '三重大学', '推薦 全体（出願→合格）', '567', '238', '2.4'),
  R('shiga-sougou', '滋賀大学', '推薦 全体（出願→合格）', '316', '118', '2.7'),
  R('usp-suisen', '滋賀県立大学', '推薦A 全体（出願→合格）', '192', '100', '1.9'),
  R('shigamed-suisen', '滋賀医科大学', '推薦 医学科（出願→合格）', '154', '35', '4.4'),
  R('kit-suisen', '京都工芸繊維大学', '推薦 全体（出願→合格）', '500', '122', '4.1'),
  R('fukuchiyama-sougou', '福知山公立大学', '推薦 全体（出願→合格）', '106', '71', '1.5'),
  R('narapu-sougou', '奈良県立大学', '推薦（出願→合格）', '120', '25', '4.8'),
  R('at-hyogo-sougou', '芸術文化観光専門職大学', '推薦（出願→合格）', '78', '33', '2.4'),
  R('okyo-suisen', '大阪教育大学', '推薦 共通テストあり（出願→合格）', '280', '114', '2.5'),
  R('wakayama-sougou', '和歌山大学', '推薦 全体（出願→合格）', '385', '131', '2.9'),
  R('kobe-suisen', '神戸大学', '推薦 全体（出願→合格）', '503', '124', '4.1'),
  R('kobe-cufs-sougou', '神戸市外国語大学', '推薦 全国枠と市内枠の合計（出願→合格）', '190', '59', '3.2'),
  R('okayama-suisen', '岡山大学', '推薦Ⅰ（受験→合格）', '566', '242', '2.3'),
  R('tottori-sougou', '鳥取大学', '推薦Ⅱ（出願→合格）', '374', '154', '2.4'),
  R('kankyo-u-sougou', '公立鳥取環境大学', '推薦Ⅰ型 全体・2027年度（出願→合格）', '130', '80', '1.6'),
  R('shimane-sougou', '島根大学', '推薦 全体（出願→合格）', '216', '72', '3.0'),
  R('hiroshima-sougou', '広島大学', '情報科学部 地方創生枠（受験→合格）', '87', '45', '1.9'),
  R('hcu-sougou', '広島市立大学', '推薦 全体（出願→合格）', '148', '74', '2.0'),
  R('onomichi-suisen', '尾道市立大学', '推薦 全体（受験→合格）', '235', '97', '2.4'),
  R('fcu-sougou', '福山市立大学', '推薦 全体（出願→合格）', '181', '35', '5.2'),
  R('puh-sougou', '県立広島大学', '推薦 全体（出願→合格）', '524', '172', '3.0'),
  R('yamaguchi-sougou', '山口大学', '推薦Ⅰ（受験→合格）', '320', '134', '2.4'),
  R('shimonoseki-suisen', '下関市立大学', '推薦 全体（出願→合格）', '427', '183', '2.3'),
  R('yamaguchi-pu-sougou', '山口県立大学', '推薦 全体（出願→合格）', '262', '158', '1.7'),
  R('socu-sougou', '山陽小野田市立山口東京理科大学', '推薦 薬学部 全国枠・2027年度（出願→合格）', '159', '28', '5.7'),
  R('shunan-u-sougou', '周南公立大学', '推薦 全体・2027年度（出願→合格）', '397', '194', '2.0'),
  R('kagawa-sougou', '香川大学', '推薦 全体（出願→合格）', '916', '289', '3.2'),
  R('tokushima-sougou', '徳島大学', '推薦Ⅱ（出願→合格）', '626', '291', '2.2'),
  R('naruto-suisen', '鳴門教育大学', '推薦Ⅱ型 全体（出願→合格）', '43', '18', '2.4'),
  R('kochi-sougou', '高知大学', '推薦Ⅰ（出願→合格）', '385', '214', '1.8'),
  R('u-kochi-suisen', '高知県立大学', '推薦 昼の4学部（出願→合格）', '209', '124', '1.7'),
  R('kut-sougou', '高知工科大学', '推薦 全体（出願→合格）', '100', '44', '2.3'),
  R('ehime-sougou', '愛媛大学', '推薦Ⅰ（受験→合格）', '271', '116', '2.3'),
  R('kyushu-sougou', '九州大学', '推薦 全体（出願→合格）', '124', '44', '2.8'),
  R('kyutech-sougou', '九州工業大学', '推薦 全体（出願→合格）', '480', '187', '2.6'),
  R('fukuoka-edu-suisen', '福岡教育大学', '推薦 全体（出願→合格）', '296', '118', '2.5'),
  R('saga-sougou', '佐賀大学', '推薦 全体（出願→合格）', '466', '186', '2.5'),
  R('oita-sougou', '大分大学', '推薦 全体（出願→合格）', '353', '186', '1.9'),
  R('miyazaki-sougou', '宮崎大学', '推薦Ⅱ 医学科 地域枠（出願→合格）', '102', '40', '2.6'),
  R('nagasaki-sougou', '長崎大学', '推薦Ⅱ（出願→合格）', '656', '203', '3.2'),
  R('sun-suisen', '長崎県立大学', '推薦 全体（出願→合格）', '332', '209', '1.6'),
  R('kumamoto-sougou', '熊本大学', '推薦Ⅱ（出願→合格）', '557', '265', '2.1'),
  R('pu-kumamoto-suisen', '熊本県立大学', '推薦 全体（出願→合格）', '139', '73', '1.9'),
  R('kagoshima-sougou', '鹿児島大学', '推薦Ⅱ（出願→合格）', '527', '238', '2.2'),
  R('ryukyu-sougou', '琉球大学', '推薦Ⅱ（出願→合格）', '282', '122', '2.3'),
  R('meio-sougou', '名桜大学', '推薦 全体（出願→合格）', '243', '175', '1.4'),
  R('kpu-suisen', '京都府立大学', '推薦 全体（出願→合格）', '540', '149', '3.6'),
  R('tcue-suisen', '高崎経済大学', '経済の推薦（出願→合格）', '196', '100', '2.0'),
]), '国公立大学の推薦の倍率', '2026年度の結果（茨城大学と筑波技術大学だけ2027年度）。受験者数か出願者数を、合格者数で割っています。')}
<p>私立大学もふくめた総合型選抜の倍率は → <a href="/bairitsu">総合型選抜の倍率一覧</a></p>
</section>

<section class="ch" id="c2">${NO('02', '共通テスト')}<h2>共通テストあり・なしで<br>違う？</h2>
<p class="lead">推薦を<mark>共通テストなし（Ⅰ）とあり（Ⅱ）</mark>に分けている大学を並べました。2026年度は<b>Ⅱのほうが高い大学が多い</b>のですが、熊本と鹿児島は反対で、Ⅰのほうが高くなっています。</p>
${IQ(TBL(['大学', '推薦Ⅰ（共通テストなし）', '推薦Ⅱ（共通テストあり）'], [
  ['okayama-suisen', '岡山大学', '566→242人 <b>2.3倍</b>', '431→169人 <b>2.6倍</b>'],
  ['shinshu-suisen', '信州大学', '474→206人 <b>2.3倍</b>', '600→180人 <b>3.3倍</b>'],
  ['yamaguchi-sougou', '山口大学', '320→134人 <b>2.4倍</b>', '434→147人 <b>3.0倍</b>'],
  ['akita-sougou', '秋田大学', '22→11人 <b>2.0倍</b>', '279→110人 <b>2.5倍</b>'],
  ['ehime-sougou', '愛媛大学', '271→116人 <b>2.3倍</b>', '344→143人 <b>2.4倍</b>'],
  ['yamagata-sougou', '山形大学（出願）', '577→318人 <b>1.8倍</b>', '330→103人 <b>3.2倍</b>'],
  ['nagasaki-sougou', '長崎大学（出願）', '50→31人 <b>1.6倍</b>', '656→203人 <b>3.2倍</b>'],
  ['tokushima-sougou', '徳島大学（出願）', '118→59人 <b>2.0倍</b>', '626→291人 <b>2.2倍</b>'],
  ['naruto-suisen', '鳴門教育大学（出願）', '5→3人 <b>1.7倍</b>', '43→18人 <b>2.4倍</b>'],
  ['tottori-sougou', '鳥取大学（出願）', '101→66人 <b>1.5倍</b>', '374→154人 <b>2.4倍</b>'],
  ['kochi-sougou', '高知大学（出願）', '385→214人 <b>1.8倍</b>', '151→71人 <b>2.1倍</b>'],
  ['fukuoka-edu-suisen', '福岡教育大学（出願）', '229→100人 <b>2.3倍</b>', '67→18人 <b>3.7倍</b>'],
  ['niigata-sougou', '新潟大学（出願）', '592→256人 <b>2.3倍</b>', '638→277人 <b>2.3倍</b>'],
  ['ryukyu-sougou', '琉球大学（出願）', '201→87人 <b>2.3倍</b>', '282→122人 <b>2.3倍</b>'],
  ['tcue-suisen', '高崎経済大学 地域政策（出願）', '125→50人 <b>2.5倍</b>', '165→45人 <b>3.7倍</b>'],
  ['kagoshima-sougou', '鹿児島大学（出願）', '282→102人 <b>2.8倍</b>', '527→238人 <b>2.2倍</b>'],
  ['kumamoto-sougou', '熊本大学（出願）', '229→75人 <b>3.1倍</b>', '557→265人 <b>2.1倍</b>'],
]), '国公立の推薦 共通テストなし・ありの倍率', '2026年度の結果。人数は受験者数→合格者数（「出願」とあるものは出願者数）です。')}
<p>人数は受験者数→合格者数で、「出願」とある大学だけ出願者数です。共通テストありの推薦は、<b>1月の共通テストまで勉強を続けながら</b>受ける入試です。しくみは → <a href="/kyotsu-suisen">共通テストありの推薦・なしの推薦</a></p>
</section>

<section class="ch" id="c3">${NO('03', '学科の差')}<h2>学科ごとの差は？</h2>
<p class="lead">全体の倍率が2倍台でも、<mark>学科によっては5倍以上</mark>になります。</p>
${IQ(TBL(['大学・学科', '人数', '倍率'], [
  ['ibaraki-suisen', '茨城大学 教育学部 教育実践科学コース（2027年度）', '38→5人', '<b>7.6倍</b>'],
  ['okayama-suisen', '岡山大学 推薦Ⅱ 医学部 地域枠（岡山県）', '21→3人', '<b>7.0倍</b>'],
  ['tmu-suisen', '東京都立大学 一般推薦 人文社会学部', '118→18人（出願）', '<b>6.6倍</b>'],
  ['shinshu-suisen', '信州大学 推薦Ⅱ 経法学部 総合法律学科', '63→10人', '<b>6.3倍</b>'],
  ['kagawa-sougou', '香川大学 医学部 医学科', '168→30人（出願）', '<b>5.6倍</b>'],
  ['ehime-sougou', '愛媛大学 推薦Ⅰ 工学部 建築・社会デザインコース', '22→4人', '<b>5.5倍</b>'],
  ['ibaraki-suisen', '茨城大学 工学部 物質科学工学科（2027年度）', '20→16人', '<b>1.3倍</b>'],
]), '国公立の推薦 学科ごとの倍率の例', '2026年度の結果（茨城大学は2027年度）。人数は受験者数→合格者数（「出願」とあるものは出願者数）です。')}
<p>受験者が数十人の学科は、<b>数人の増減で倍率が大きく動きます</b>。1年分の数字だけで決めず、志望する学科の数字を大学別ページで確かめてください。</p>
</section>

<section class="ch" id="c4">${NO('04', '見方')}<h2>倍率はどう見る？</h2>
<p class="lead">国公立の推薦は、<mark>評定などの出願条件を満たした人</mark>が、高校の推薦を受けて出す入試です。倍率が低くても、受ける人のレベルが低いとは限りません。</p>
<ul class="pts">
<li><b>計算のしかた</b>：大学が受験者数を出していればそれで、出していなければ志願者数で割っています。表の「受験→合格」「出願→合格」で区別しています。</li>
<li><b>出願条件</b>：岡山大学は多くの区分で評定4.3以上、神戸大学は確認できた区分がどれも4.0以上です（2027年度）。→ <a href="/hyotei-nashi">評定がなくても受けられる総合型選抜</a></li>
<li><b>専願</b>：国公立の推薦は、合格したら入学することが条件の大学がほとんどです。</li>
</ul>
<p>学校推薦型選抜のしくみは → <a href="/suisen">学校推薦型選抜とは</a>。発表の時期は → <a href="/happyo">総合型選抜・推薦の合格発表はいつ？</a></p>
${SHELF('あわせて読む', ['/suisen', '/kyotsu-suisen', '/bairitsu', '/shiteiko', '/happyo'])}
</section>`,
    FAQ, gift: '岡山大学 学校推薦型選抜Ⅰ', src: [
      ['群馬大学 2026年度入試に関する統計資料 ほか（群馬大学）', 'https://www.gunma-u.ac.jp/wp-content/uploads/2026/12/24d88d37b8692f229ae290070eff7f54.pdf'],
      ['令和8年度 秋田大学入学試験状況調（総表）', 'https://www.akita-u.ac.jp/honbu/exam/date/r8block_04.pdf'],
      ['令和8年度 岩手大学入学者選抜実施結果（学部）', 'https://www.iwate-u.ac.jp/upload/R8-1.syousai.pdf'],
      ['令和８年度入学試験実施結果（筑波大学）', 'https://ac.tsukuba.ac.jp/wp/wp-content/uploads/2026/04/R8_nyusikekka.pdf'],
      ['令和9年度 茨城大学入学者選抜（学校推薦型選抜）合格状況', 'https://www.ibaraki.ac.jp/admission/uploads/2026/12/2027_suisengoukakujoukyou.pdf'],
      ['東京学芸大学 令和８年度 入試結果情報', 'https://www.u-gakugei.ac.jp/nyushi/upload/2026_tgu_examination_result.pdf'],
      ['2026年度 東京都立大学 学部入試（多様な選抜）実施状況', 'https://www.tmu.ac.jp/assets/files/download/entrance/guide/2026/2026_entrance_tayou_examination_implementation_status.pdf'],
      ['令和8年度（2026年度）横浜国立大学学校推薦型選抜実施状況', 'https://www.ynu.ac.jp/exam/faculty/enforce/pdf/R8_01-5.pdf'],
      ['2026（令和8）年度 横浜市立大学 入試結果', 'https://www.yokohama-cu.ac.jp/admissions/admissions/pdf/2026gakubu-data.pdf'],
      ['令和8年度信州大学入学者選抜の状況（入試区分別）', 'https://www.shinshu-u.ac.jp/ad_portal/past-selection/R08toukei1.pdf'],
      ['令和8年度名古屋大学入学試験志願者数、受験者数、合格者数、入学者数一覧', 'https://www.nagoya-u.ac.jp/admissions/exam/upload/R8.nyushidata.pdf'],
      ['入学者数等 令和8年度（一橋大学）', 'https://juken.hit-u.ac.jp/admission/info/data/files/resultR8.pdf'],
      ['令和8年度 学校推薦型選抜 実施結果（埼玉大学）', 'https://www.saitama-u.ac.jp/entrance/exam_info/result/r8suisen.pdf'],
      ['2026年度入試情報（京都工芸繊維大学）', 'https://ac.web.kit.ac.jp/02/nyushi/gakubu/2026nyushijoho.pdf'],
      ['令和8年度 神戸大学入学試験状況（全日程）', 'https://www.office.kobe-u.ac.jp/stdnt-examinavi/wp-content/uploads/2026/04/R8nyushikekka.pdf'],
      ['2026年度 岡山大学入学試験実施状況 学校推薦型選抜Ⅰ', 'https://www.okayama-u.ac.jp/user/st/nyushika/2026/pdf/goukaku-zyokyo/2026suisen1.pdf'],
      ['2026年度 岡山大学入学試験実施状況 学校推薦型選抜Ⅱ', 'https://www.okayama-u.ac.jp/user/st/nyushika/2026/pdf/goukaku-zyokyo/2026suisen2.pdf'],
      ['令和8年度 広島大学入学者選抜実施状況', 'https://www.hiroshima-u.ac.jp/system/files/290712/R08_kekkajoho.pdf'],
      ['令和8年度 入学試験実施状況表（山口大学）', 'https://www.yamaguchi-u.ac.jp/nyushi/wp-content/uploads/2026/04/r8jisshijokyo.pdf'],
      ['２０２６年度 香川大学 入試実施結果', 'https://www.kagawa-u.ac.jp/files/3917/7883/9049/jissikekka2026.pdf'],
      ['令和8年度 特別選抜等実施状況（愛媛大学）', 'https://www.ehime-u.ac.jp/wp-content/uploads/2024/04/R8_jitsushijoukyou_tokubetsu.pdf'],
      ['令和8年度 入学者選抜実施状況（九州大学）', 'https://www.kyushu-u.ac.jp/f/65713/R8_joukyo.pdf'],
      ['令和8年度 学部入試実施状況（山形大学）', 'https://www.yamagata-u.ac.jp/jp/files/4517/7734/9030/R8gakubujishik.pdf'],
      ['入試結果（宇都宮大学 入学案内資料）', 'https://admission.utsunomiya-u.ac.jp/docs/2026uuadmissions2.pdf'],
      ['令和9年度 学校推薦型選抜学生募集要項（新潟大学）', 'https://www.niigata-u.ac.jp/wp-content/uploads/2026/08/gakkousuisen_youkou.pdf'],
      ['令和8年度 学校推薦型選抜実施状況（三重大学 入試情報）', 'https://www.mie-u.ac.jp/exam/'],
      ['令和8年度 学部選抜状況（滋賀大学）', 'https://www.shiga-u.ac.jp/wp/wp-content/uploads/R8senbatsuzyokyo_gakubu0605.pdf'],
      ['令和8年度 入試情報（東京農工大学）', 'https://www.tuat.ac.jp/documents/tuat/admission/nyushi_gakubu/digital_pamphlet/r8_nyusi_joho.pdf'],
      ['令和8年度 入学者選抜状況（名古屋工業大学）', 'https://www.nitech.ac.jp/examination/mt_files/2026_nyugakusyasenbatsuzyoukyou.pdf'],
      ['令和8年度 学校推薦型選抜 結果（大阪教育大学）', 'https://osaka-kyoiku.ac.jp/Portals/0/files/university/data/kako-nyushijyoho_past/r8/suisen_kekka08.pdf'],
      ['入試結果（九州工業大学）', 'https://www.kyutech.ac.jp/examination/gs-entrance.html'],
      ['令和8年度 入試結果（鳥取大学）', 'https://www.tottori-u.ac.jp/secure/3583/r8_nyushikekka.pdf'],
      ['令和8年度 入試実施状況（島根大学）', 'https://www.shimane-u.ac.jp/_files/00420891/R08_jisshijyoukyou.pdf'],
      ['2026年度 入試結果（高知大学）', 'https://p1.ssl-dl.jp/dl/83852-4a5b9a523dcce38c8c323f3ac2f82f6a'],
      ['入学者選抜状況（福岡教育大学）', 'https://www.fukuoka-edu.ac.jp/admissions/examination/qfrve400000009ej-att/qfrve400000009g7.pdf'],
      ['入学試験に関する調査（北海道教育大学）', 'https://www.hokkyodai.ac.jp/exam/faculties/exam/data/research.html'],
      ['学部入試の実施結果（東京海洋大学）', 'https://www.kaiyodai.ac.jp/entranceexamination/undergraduate/application/'],
      ['2026年度 選抜状況（小樽商科大学）', 'https://nyushi.otaru-uc.ac.jp/wp-content/uploads/sites/2/2026/04/2026senbatsu.pdf'],
      ['2026年度 入学者選抜状況（室蘭工業大学）', 'https://muroran-it.ac.jp/uploads/sites/6/2026/04/r08nyujokyo-1.pdf'],
      ['入学者選抜結果 聴覚障害系（筑波技術大学）', 'https://www.tsukuba-tech.ac.jp/admission/it/results/index.html'],
      ['入学者選抜結果 視覚障害系（筑波技術大学）', 'https://www.tsukuba-tech.ac.jp/admission/hs/results/index.html'],
      ['入学試験の実施結果（札幌医科大学）', 'https://web.sapmed.ac.jp/jp/public/exam/cbv73600000000wj.html'],
      ['入学試験結果（山形県立保健医療大学）', 'https://www.yachts.ac.jp/admission/faculty/result/nyushigakubu.html'],
      ['令和9年度 学校推薦型選抜の結果（茨城県立医療大学）', 'https://www.ipu.ac.jp/entrance-exam-admission/faculty/gakko/page001852.html'],
      ['入学者選抜試験結果（群馬県立県民健康科学大学）', 'https://www.gchs.ac.jp/admissionsinfo/facadinfo/facresult'],
      ['令和9年度 学校推薦型選抜の結果（石川県立看護大学）', 'https://www.ishikawa-nu.ac.jp/admission/faculties'],
      ['入試結果（旭川市立大学）', 'https://www.asahikawa-u.ac.jp/admission-information/results/'],
      ['令和8年度 入学者選抜試験結果（秋田公立美術大学）', 'https://www.akibi.ac.jp/akibi_cms/assets/uploads/2026/04/R8nyusikekka.pdf'],
      ['令和8年度 入学試験実施状況（山梨県立大学）', 'https://www.yamanashi-ken.ac.jp/media/R8nyushikekka.pdf'],
      ['入試結果（愛知県立芸術大学）', 'https://www.aichi-fam-u.ac.jp/admission/information/08.html'],
      ['医学部 出願状況・選抜状況（福島県立医科大学）', 'https://www.fmu.ac.jp/admission/medicine/status.html'],
      ['過去の入試データ（奈良県立大学）', 'https://www.narapu.ac.jp/admission/data/'],
      ['2027年度 総合型選抜 合格者（芸術文化観光専門職大学）', 'https://www.at-hyogo.jp/wp/wp-content/uploads/2026/12/fcc6b48838a7078ff7464f7e8d1b1262.pdf'],
      ['2026年度 入学者選抜 実施結果（芸術文化観光専門職大学）', 'https://www.at-hyogo.jp/wp/wp-content/uploads/2026/04/f7026f4126479de84a84d7e6efcc506b.pdf'],
      ['出願状況・過去の入試結果（敦賀市立看護大学）', 'https://tsuruga-nu.ac.jp/pages/64/'],
      ['令和9年度 学校推薦型選抜の結果（千葉県立保健医療大学）', 'https://www.pref.chiba.lg.jp/hoidai/nyushijoho/documents/r9tokubetugoukaku.pdf'],
      ['令和9年度 学校推薦型選抜の合格者（青森県立保健大学）', 'https://www.auhw.ac.jp/boshu/exam/files/R9_jukenbangou_suisen.pdf'],
      ['令和9年度 学部入試情報（石川県立大学）', 'https://www.ishikawa-pu.ac.jp/admission/faculty_admission/faculty_2027-2/'],
      ['令和9年度 地域推薦の実施結果（公立小松大学）', 'https://www.komatsu-u.ac.jp/common/images/2027_admission_results_special.pdf'],
      ['令和8年度 入試結果総括表（釧路公立大学）', 'https://www.kushiro-pu.ac.jp/examinfo/c4490h0000000arx-att/vfn51500000009ha.pdf'],
      ['令和8年度 入試データ（名寄市立大学）', 'https://www.nayoro.ac.jp/exam/data/files/R08nyushichosyo.pdf'],
      ['令和8年度 入学者選抜試験 実施結果（札幌市立大学）', 'https://www2.scu.ac.jp/special-admission/past_results/'],
      ['令和9年度 出願者数と合格者受験番号（三条市立大学）', 'https://www.sanjo-u.ac.jp/exam/9616/'],
      ['令和9年度 総合型選抜の出願状況（公立鳥取環境大学）', 'https://www.kankyo-u.ac.jp/exam/r9/sougou/'],
      ['2027年度 入試データ（山陽小野田市立山口東京理科大学）', 'https://www.socu.ac.jp/examinee/exam-data/2027.html'],
      ['入試状況（周南公立大学）', 'https://www.shunan-u.ac.jp/admission/info/situation/'],
      ['2027年度 学校推薦型選抜の結果（公立諏訪東京理科大学）', 'https://www.sus.ac.jp/wp-content/uploads/2026/12/2027_suisen_kekka1202.pdf'],
      ['2026年度 入試結果（公立千歳科学技術大学）', 'https://www.chitose.ac.jp/uploads/files/exam/%E4%B8%80%E8%88%AC%E9%81%B8%E6%8A%9C/2026data.pdf'],
      ['入試結果（長岡造形大学）', 'https://www.nagaoka-id.ac.jp/examination/result/'],
      ['令和8年度 入学者選抜状況（秋田県立大学）', 'https://www.akita-pu.ac.jp/up/files/www/event2/e-gakubu2026/R8_nyugakushasenbatsujokyo.pdf'],
      ['令和9年度 学校推薦型選抜の合格発表（富山県立大学）', 'https://www.pu-toyama.ac.jp/tpu/wp-content/uploads/2026/12/R9hodo.pdf'],
      ['2026年度 入学者選抜の結果（尾道市立大学）', 'https://www.onomichi-u.ac.jp/guidance/result_gakubu_nyushi_2026.html'],
      ['2026年度 入学者選抜の実施状況（福山市立大学）', 'https://www.fcu.ac.jp/guide/2026/04/img/81e94b65e09dc5458127a36cf18390f2.pdf'],
      ['2027年度選抜結果（長野県立大学）', 'https://www.u-nagano.ac.jp/admissions/data/selection/index.html'],
      ['過去の学校推薦型選抜入試データ（公立はこだて未来大学）', 'https://www.fun.ac.jp/admission/rec/result-rec/'],
      ['入試結果 地域経営学部（福知山公立大学）', 'https://www.fukuchiyama.ac.jp/prospective/admissions/result-rm/'],
      ['入試結果 情報学部（福知山公立大学）', 'https://www.fukuchiyama.ac.jp/prospective/admissions/result-inf/'],
      ['令和9年度 学校推薦型選抜 実施結果（山口県立大学）', 'https://www.yamaguchi-pu.ac.jp/ee/contents/202612041618/d2ef86a9091ddcb842c216ead484d59ffb5f9ea7.pdf'],
      ['2026年度 入試結果（下関市立大学）', 'https://www.shimonoseki-cu.ac.jp/wp-content/uploads/2026/04/kekka2026.pdf'],
      ['令和8年度 入学試験結果（高知県立大学）', 'https://www.u-kochi.ac.jp/site/nyushi/past.html'],
      ['令和8年度の入試結果（新潟県立大学）', 'https://www.unii.ac.jp/wp-content/uploads/2026/04/efff05278bfef3f18f2f79b53e5a0870.pdf'],
      ['令和8年度 選抜状況（長崎県立大学）', 'https://www.sun.ac.jp/admission/cms_data/media/202604100954066411.pdf'],
      ['令和8年度 入学者選抜状況（熊本県立大学）', 'https://www.pu-kumamoto.ac.jp/sys/wp-content/uploads/2026/05/6bc4b5aa61b33f63a0e6bd7f8ace416f.pdf'],
      ['令和8年度 入学試験結果（名桜大学）', 'https://www.meio-u.ac.jp/admission/exam/assets/r8.pdf'],
      ['2026年度 入学者選抜状況 選抜別（静岡県立大学）', 'https://www.u-shizuoka-ken.ac.jp/media/2026_senbatsubetsukekka.pdf'],
      ['令和8年度 入学者選抜結果（県立広島大学）', 'https://www.pu-hiroshima.ac.jp/uploaded/attachment/24196.pdf'],
      ['2026年度 入学者選抜試験 結果一覧表（埼玉県立大学）', 'https://www.spu.ac.jp/Portals/0/nyushi/2026/nyushi_kekka/2026gakubu_nyushi.pdf'],
      ['入学者選抜実施状況（群馬県立女子大学）', 'https://www.gpwu.ac.jp/exam/dep/pass-index/post/'],
      ['2026年度 入試結果（前橋工科大学）', 'https://www.maebashi-it.ac.jp/examinee/upload/037055be36c64742e4658c6a8d2bf5d7062868bb.pdf'],
      ['令和8年度 入学試験志願者数等調（名古屋市立大学）', 'https://www.nagoya-cu.ac.jp/media/R08count__.pdf'],
      ['2026年度 入学者選抜実施結果（会津大学）', 'https://u-aizu.ac.jp/files/page/admissions/2026result.pdf'],
      ['令和8年度 入試データ（高知工科大学）', 'https://www.kochi-tech.ac.jp/entrance_info/img/R8%E5%85%A5%E8%A9%A6%E3%83%87%E3%83%BC%E3%82%BF.pdf'],
      ['令和8年度 入学試験結果概要（滋賀県立大学）', 'https://www.usp.ac.jp/nyushi/items/R8_B_nyushi_gaiyo_1.pdf'],
      ['2026年度 入学者選抜の実施状況（広島市立大学）', 'https://www.hiroshima-cu.ac.jp/uploads/2023/12/2026_nyushi-20260807015740347.pdf'],
      ['入学試験実施状況（神戸市外国語大学）', 'https://www.kobe-cufs.ac.jp/admissions/university/situation/'],
      ['令和8年度 入学者選抜実施状況（帯広畜産大学）', 'https://www.obihiro.ac.jp/wp/wp-content/uploads/2026/04/R8jyoukyou.pdf'],
      ['学校推薦型選抜 実施状況（北見工業大学）', 'https://koho5.office.kitami-it.ac.jp/wp-content/uploads/2026/04/R8toukei-suisen.pdf'],
      ['令和8年度 入学者選抜状況 医学科（旭川医科大学）', 'https://www.asahikawa-med.ac.jp/uploads/files/admission/exam/faculty_stat/selection_med_2026.pdf'],
      ['入試統計（浜松医科大学）', 'https://www.hama-med.ac.jp/admission/senbatsu.html'],
      ['入学者選抜状況（滋賀医科大学）', 'https://www.shiga-med.ac.jp/admission/undergraduate/exam-data'],
      ['第1学年 入学志願者数・合格者数（長岡技術科学大学）', 'https://www.nagaokaut.ac.jp/admissions/exam/bachelor1/number/'],
      ['第1年次 入学者選抜状況（豊橋技術科学大学）', 'https://www.tut.ac.jp/exam/entrance/docs/B1jokyo.pdf'],
      ['令和8年度 入学者選抜実施状況（宮城教育大学）', 'https://www.miyakyo-u.ac.jp/wp-content/uploads/2026/04/R8jissijoukyou.pdf'],
      ['学部入学者選抜状況 過去3年（上越教育大学）', 'https://www.juen.ac.jp/060admissions/020faculty/080examold/files/R08g_examstatus_3years2.pdf'],
      ['令和8年度 入学者選抜状況（鳴門教育大学）', 'https://www.naruto-u.ac.jp/wp-content/uploads/2026/04/media-20260430053214-h3szWq2u.pdf'],
      ['入試データ 志願状況・合格状況（徳島大学）', 'https://www.tokushima-u.ac.jp/admission/admission/data.html'],
      ['入学者選抜状況（和歌山大学）', 'https://www.wakayama-u.ac.jp/admission/faculty/data/state/index.html'],
      ['令和8年度 入学者選抜試験実施結果（山梨大学）', 'https://www.yamanashi.ac.jp/wp-content/uploads/2026/09/R08_kekka.pdf'],
      ['令和8年度 志願者数等調（佐賀大学）', 'https://www.sao.saga-u.ac.jp/PDF/R8/toukei3.pdf'],
      ['令和8年度 入学者選抜試験実施状況（大分大学）', 'https://www.oita-u.ac.jp/000070086.pdf'],
      ['令和8年度 入学試験実施状況（宮崎大学）', 'https://www.miyazaki-u.ac.jp/exam/R8Entrance_exam_statistics.pdf'],
      ['令和8年度 学校推薦型選抜実施状況（長崎大学）', 'https://www.nagasaki-u.ac.jp/nyugaku/admission/result/file/R08-Suisen-Jisshi.pdf'],
      ['令和8年度 入試実施状況（熊本大学）', 'https://www.kumamoto-u.ac.jp/nyuushi/gakubunyushi/kako_data_file/1_r8_nyushijishijoukyouhyou2.pdf'],
      ['令和8年度 入試状況（鹿児島大学）', 'https://www.kagoshima-u.ac.jp/exam/jyoukyou-R08.pdf'],
      ['令和8年度 入試実施状況（琉球大学）', 'https://www.u-ryukyu.ac.jp/wp-content/uploads/2026/05/R8_nyushi_jishijyokyo_min.pdf'],
      ['令和8年度 入学者状況（一般・推薦）（京都府立大学）', 'https://www.kpu.ac.jp/media/08_gakubu_nyugakusya_0608.pdf'],
      ['経済学部 入試結果（高崎経済大学）', 'https://www.tcue.ac.jp/leafpage/341.html'],
      ['地域政策学部 入試結果（高崎経済大学）', 'https://www.tcue.ac.jp/leafpage/342.html'],
    ], note: NOTE_B3 });
}

/* ================= 2028年度入試の変更（2026-12-22）： /henko-2028・/toyo-2028・/kobe-shi-2028 ================= */
{
  const DATE = '2026-12-22';
  const YR = '大学の公式発表で確認（2026年12月22日時点）';
  const NOTE28 = '変更の内容は、それぞれの大学が公開している予告・お知らせから書いています（2026年12月22日に確認）。予備校や進学サイトだけが伝えている話は載せていません。予告のあとに内容が変わることがあります。出願の前には、必ず2028年度の募集要項を確認してください。';
  const A = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
  const U = {
    toyo: 'https://www.toyo.ac.jp/nyushi/news/2026/20261111_01/',
    kobe: 'https://www.office.kobe-u.ac.jp/stdnt-examinavi/r10change-2/index.html',
    kobePdf: 'https://www.office.kobe-u.ac.jp/stdnt-examinavi/wp-content/uploads/2026/10/r10change_20261002.pdf',
    kobeEnd: 'https://www.office.kobe-u.ac.jp/stdnt-examinavi/news/2026/20260710-6176.html',
    kyoto: 'https://www.kyoto-u.ac.jp/ja/admissions/tokusyoku/henko',
    waseda: 'https://www.waseda.jp/inst/admission/undergraduate/change/',
    doSho: 'https://www.doshisha.ac.jp/news/detail/001-m27xIa.html',
    doTetsu: 'https://www.doshisha.ac.jp/news/detail/001-yVIJZf.html',
    hiro: 'https://www.hiroshima-u.ac.jp/system/files/304888/r10henkou_20261028.pdf',
    iba: 'https://www.ibaraki.ac.jp/admission/uploads/2026/07/2028yokoku_jinbun.pdf',
    ibaKyo: 'https://www.ibaraki.ac.jp/admission/uploads/2026/07/2028yokoku_kyouiku.pdf',
    ibaRi: 'https://www.ibaraki.ac.jp/admission/uploads/2026/10/2028yokoku_rigakubu.pdf',
    rikkyo: 'https://www.rikkyo.ac.jp/admissions/undergraduate/notices.html',
    kandai: 'https://www.nyusi.kansai-u.ac.jp/news/04060/',
    twcu: 'https://www.twcu.ac.jp/main/topics/2026/0618_02.html',
    osaka: 'https://www.nyusi.icho.osaka-u.ac.jp/news/1693',
    gakugei: 'https://www.u-gakugei.ac.jp/nyushi/upload/20251203_R10yokoku_notice2.pdf',
    keio: 'https://www.keio.ac.jp/ja/admissions/faculty/examinations/changes/',
    seijo: 'https://www.seijo.ac.jp/exam/cvt4qu000001b8g6.html',
    aoyama: 'https://www.aoyama.ac.jp/wp-content/uploads/2026/07/ad_exam_info_2028W_selfrecommendation_20260731_sFmW2.pdf',
    meiji: 'https://www.meiji.ac.jp/exam/information/change/index.html',
    gaku: 'https://www.univ.gakushuin.ac.jp/admissions/docs/R10_ao_20260518.pdf',
    uec: 'https://www.uec.ac.jp/education/undergraduate/admission/senbatsu_change.html',
    hokudai: 'https://www.hokudai.ac.jp/admission/faculty/notice/',
    nagaoka: 'https://www.nagaoka-id.ac.jp/topics/news/38358/',
    nihon: 'https://www.nihon-u.ac.jp/assets/%E4%BB%A4%E5%92%8C10%E5%B9%B4%E5%BA%A6%E5%85%A5%E5%AD%A6%E8%80%85%E9%81%B8%E6%8A%9C%E3%81%AB%E3%81%8A%E3%81%91%E3%82%8B%E5%A4%89%E6%9B%B4%E7%82%B9%EF%BC%88%E4%BA%88%E5%91%8A%EF%BC%89%E3%81%AB%E3%81%A4%E3%81%84%E3%81%A6.pdf',
  };
  // スマホで縦に積む表は、セルの中身をひとまとまりにしないと、太字と続きの文が別の列に割れる
  const TB = (cols, rows) => TBL(cols, rows).replace(/<td data-l="([^"]+)">(.*?)<\/td>/g, '<td data-l="$1"><div>$2</div></td>');
  const BASE = { date: DATE, yr: YR, mext: false, note: NOTE28, parent: ['総合型選抜とは', '/sogo'] };

  /* ---------- 入口：変更点のまとめ ---------- */
  {
    const COL = ['大学・学部', '何が変わる？', '公式の発表'];
    const FAQ = [
      ['2028年度入試は、だれが受ける入試ですか？', '2028年4月に大学へ入学する人の入試です。いまの高校2年生（2028年3月に卒業する人）が、高校3年生の秋から受けます。大学の資料では「令和10年度入学者選抜（令和9年度実施）」と書かれていることもあります。'],
      ['2028年度に廃止される総合型選抜はどれですか？', '大学の公式発表で確認できたものでは、東洋大学の基礎学力テスト型入試、神戸大学の「志」特別選抜、京都大学 理学部の特色入試（数理科学入試）、早稲田大学 スポーツ科学部の地域探究・貢献入試、同志社大学 商学部のAO入試などです（2026年12月22日時点）。'],
      ['慶應のFIT入試は2028年度からどう変わりますか？', 'A方式とB方式が「新FIT入試（仮称）」にまとまります。高校の全期間の成績を記載した調査書で、全体の学習成績の状況が3.7以上であることが全員の条件になります。慶應義塾大学法学部が2025年12月23日に発表しました。'],
      ['ここに載っていない大学は、変更がないのですか？', 'そうとは限りません。このページは、公式の発表を確認できた変更だけを載せています。まだ発表していない大学もあるので、志望校の「入試の変更点」のページを自分でも確かめてください。'],
      ['2028年度の募集要項はいつ出ますか？', '大学によって違います。慶應義塾大学 法学部のFIT入試は2027年6月上旬ごろ、同志社大学 文学部 哲学科の推薦選抜は2027年6月、神戸大学 システム情報学部の新しい総合型選抜は2027年6月ごろと予告されています。'],
    ];
    PAGE4(Object.assign({}, BASE, { url: '/henko-2028', H: '2028年度入試の総合型選抜・推薦の変更点まとめ｜廃止・新設・評定や英検の条件（いまの高2向け）', card: '2028年度入試の変更点まとめ', crumb: '2028年度の変更点',
      desc: '2028年度入試（いまの高2が受ける入試）で変わる総合型選抜・学校推薦型選抜を、大学の公式発表だけで一覧にしました。東洋の基礎学力テスト型と神戸の「志」の廃止、慶應FIT入試の統合と評定3.7、関西大 文学部の評定3.8、早稲田・同志社・立教・明治・青学など。発表日と公式ページのリンクつき。',
      kicker: 'いまの高2が受ける入試', sub: '総合型選抜・推薦の廃止・新設・条件の変更', theme: '#3d2fd8', colors: ['#3d2fd8', '#ff74b2', '#4fc3ff', '#b9f3e1'],
      about: ['総合型選抜', '学校推薦型選抜', '2028年度入試'],
      lead: '先輩が受けた入試が、来年も同じ形であるとは限りません。2028年度入試（2027年の秋からの入試）では、<mark>なくなる入試、新しく始まる入試、条件が変わる入試</mark>が、もう発表されています。大学の公式発表を確認できたものだけを、発表日とリンクつきで並べました。',
      sum: ['<b>なくなる</b>：東洋の基礎学力テスト型、神戸の「志」特別選抜、京大 理学部の数理科学入試、早稲田 スポーツ科学部の地域探究・貢献入試、同志社 商学部のAO入試など。',
        '<b>始まる</b>：東京女子の「プレゼンテーション型」、大阪大 理学部 生物科学科の推薦、同志社 哲学科の推薦、茨城大 人文社会科学部の総合型選抜など。',
        '<b>評定の条件が変わる</b>：慶應 法学部のFIT入試は全員が3.7以上に。関西大 文学部のAO入試は3.5から3.8に上がる。',
        '<b>英語の条件が変わる</b>：青学 地球社会共生、関西大 文学部（外国語能力重視型）、広島大 国際共創学科で、英検2級ではなく準1級などが必要に。',
        'くわしい募集要項が出るのは<b>2027年の5月〜6月ごろ</b>が多い。高2のうちに動けるのは、評定と英語。'],
      toc: [['c1', 'なくなる入試は？'], ['c2', '新しく始まる入試は？'], ['c3', '評定や英語の条件が変わる入試は？'], ['c4', '試験の中身が変わる入試は？'], ['c5', '高2のいま、何をしておく？'], ['faq', 'よくある質問']],
      body: `<section class="ch" id="c1">${NO('01', '廃止・募集停止')}<h2>なくなる入試は？</h2>
<p class="lead">過去の合格体験記や対策本に載っていても、<mark>2028年度からは受けられない入試</mark>です。志望校がある人は、代わりの受け方まで確かめてください。</p>
${TB(COL, [
  ['toyo-sougou', '東洋大学', `<b>基礎学力テスト型入試を実施しない。</b>AO型推薦・自己推薦など、ほかの総合型選抜と学校推薦型選抜は続く。→ <a href="/toyo-2028">くわしく</a>`, A(U.toyo, '2026年11月11日')],
  ['kobe-suisen', '神戸大学', `<b>「志」特別選抜を2027年度入試で終了。</b>国際人間科学部・システム情報学部・看護学専攻では、新しい総合型・推薦が始まる。→ <a href="/kobe-shi-2028">くわしく</a>`, A(U.kobeEnd, '2026年7月10日')],
  ['kyoto-tokushoku', '京都大学 理学部', '<b>特色入試のうち「数理科学入試」の募集を停止。</b>大学は当面、物理学・数学入試などの特色入試を活用するとしている。', A(U.kyoto, '2026年3月17日')],
  ['waseda-sps', '早稲田大学 スポーツ科学部', '<b>「地域探究・貢献入試」の募集を停止。</b>大学の変更点のページで募集停止が載っているのは、スポーツ科学部だけ（12月22日時点）。', A(U.waseda, '2026年1月13日')],
  ['doshisha-sougou', '同志社大学 商学部', '<b>AO入試は2027年度入試が最後。</b>2028年度からは、新しい方式の自己推薦入学試験になる。内容は後日発表。', A(U.doSho, '2026年7月24日')],
  ['ibaraki-suisen', '茨城大学 人文社会科学部', '<b>学校推薦型選抜を廃止</b>して、総合型選抜を始める（次の章）。', A(U.iba, '2026年7月24日')],
  ['hiroshima-sougou', '広島大学 文学部', '<b>総合型選抜Ⅱ型（20名）の募集を停止。</b>代わりに総合型選抜Ⅰ型と学校推薦型選抜Ⅱ型を新設（次の章）。', A(U.hiro, '2025年10月22日<br>（2026年10月28日更新）')],
  ['rikkyo-sougou', '立教大学 経営学部', '<b>帰国生入試の募集を停止</b>し、自由選抜入試の方式Bにまとめる。', A(U.rikkyo, '予告ページ<br>（2026年12月17日更新）')],
  ['kansai-ao', '関西大学 化学生命工学部', 'AO入試の<b>「関大メディカルポリマー（KUMP）型」を廃止。</b>探究評価型・実績評価型は続く予定。', A(U.kandai, '2026年4月30日')],
])}
</section>

<section class="ch" id="c2">${NO('02', '新設')}<h2>新しく始まる入試は？</h2>
<p class="lead">1年目の入試には<mark>過去問も、過去の倍率もありません</mark>。大学が発表している「求める学生」と選考の中身が、いちばんの手がかりです。</p>
${TB(COL, [
  ['twcu-sougou', '東京女子大学（全学科）', '<b>「知のかけはし入学試験（プレゼンテーション型）」を新設。</b>自分で立てた「問い」についてのプレゼンテーション、面接、コメントペーパーで選ぶ。募集人員は未発表。', A(U.twcu, '2026年6月18日')],
  ['osaka-sougou', '大阪大学 理学部 生物科学科', '<b>学校推薦型選抜を開始</b>（Aタイプ7名・Bタイプ5名）。共通テストと書類で1次選考、Aは面接、Bは口頭試問。', A(U.osaka, '2026年3月23日')],
  ['doshisha-sougou', '同志社大学 文学部 哲学科', '<b>推薦選抜入学試験を開始</b>（6名）。英検準1級、TOEIC L&amp;R 550点など外国語の条件と、2,000字程度の志望理由書、2,000字程度の読書・探究活動報告書がある。', A(U.doTetsu, '2026年12月17日')],
  ['ibaraki-suisen', '茨城大学 人文社会科学部', '<b>総合型選抜を開始</b>（現代社会30名・法律経済25名・人間文化25名）。評定は現代社会4.0以上、ほかの2学科は3.8以上。小論文と面接。合格したら入学を確約。', A(U.iba, '2026年7月24日')],
  ['hiroshima-sougou', '広島大学 文学部', '<b>総合型選抜Ⅰ型</b>（5名、自分の研究を発表）と、<b>学校推薦型選抜Ⅱ型</b>（15名、評定4.0以上、面接と共通テスト）を新設。', A(U.hiro, '2025年10月22日<br>（2026年10月28日更新）')],
  ['hiroshima-sougou', '広島大学 理学部 化学科', '<b>総合型選抜Ⅰ型を新設。</b>高3の5〜8月に大学が行う「高大接続型プログラム（育成型）」に、すべて参加することが出願の条件（2026年10月時点の予定）。', A(U.hiro, '2025年10月22日<br>（2026年10月28日更新）')],
  ['rikkyo-sougou', '立教大学 経済学部 会計ファイナンス学科', '<b>自由選抜入試に方式Bを新設</b>（若干名）。日商簿記2級以上と英語のスコアを持ち、公認会計士や税理士を目指す人が対象。', A(U.rikkyo, '予告ページ<br>（2026年12月17日更新）')],
  ['gakugei-suisen', '東京学芸大学', '<b>学校推薦型選抜を行うコースを追加。</b>A類・B類の社会と数学、A類 現代教育実践（学校教育）、E類の生涯学習・文化遺産教育と多文化共生教育。評定は数学が3.7以上、ほかは4.0以上。', A(U.gakugei, '2025年12月3日')],
  ['kobe-suisen', '神戸大学', '<b>国際人間科学部 環境共生学科（10名）、システム情報学部（5名）の総合型選抜と、看護学専攻（5名）の学校推薦型選抜を開始。</b>→ <a href="/kobe-shi-2028">くわしく</a>', A(U.kobe, '2026年10月8日更新')],
])}
</section>

<section class="ch" id="c3">${NO('03', '出願の条件')}<h2>評定や英語の条件が<br>変わる入試は？</h2>
<p class="lead">高2にいちばん関係するのがここです。<mark>条件に届かないと、書類がどれだけ良くても出願できません</mark>。</p>
${TB(COL, [
  ['keio-hou-fit', '慶應義塾大学 法学部', '<b>FIT入試のA方式・B方式を「新FIT入試（仮称）」に統合。</b>評定は全員3.7以上（2027年度まではA方式に条件なし、B方式は4.0以上）。外国語学習を含む活動の証明も必要。', A(U.keio, '2025年12月23日')],
  ['kansai-ao', '関西大学 文学部', '<b>AO入試の評定を3.5以上から3.8以上に。</b>外国語能力重視型は英検2級から準1級以上に上がる。総合人文学科（初等教育学専修以外）は「地域探究型」と「外国語能力重視型」になる。', A(U.kandai, '2026年10月19日')],
  ['aoyama-chikyu', '青山学院大学 地球社会共生学部', '<b>自己推薦は全員に英検準1級などが必要に。</b>2027年度までは、留学・ボランティアなどの分野なら英検2級などで出願できた。2027年度にあった評定3.8以上の条件は、発表された2028年度の出願資格には書かれていない。', A(U.aoyama, '2026年7月31日')],
  ['hiroshima-sougou', '広島大学 総合科学部 国際共創学科', '総合型選抜（IGS国内選抜型）の英語を<b>CEFR B1（英検2級）以上からB2（英検準1級）以上に。</b>', A(U.hiro, '2025年10月22日<br>（2026年10月28日更新）')],
  ['ibaraki-suisen', '茨城大学 教育学部 数学選修', '<b>学校推薦型選抜の評定を、全体4.2以上・数学4.5以上から、全体3.5以上に下げる。</b>口頭試問をやめ、数学の試験を行う。', A(U.ibaKyo, '2026年7月24日')],
  ['meiji-seikei', '明治大学 政治経済学部', 'グローバル型特別入試の英語スコアを引き上げ。<b>TOEIC L&amp;Rは680点から850点、TEAPは285点から340点に。</b>英検の準1級以上は変わらない。', A(U.meiji, '2026年3月4日')],
  ['gakushuin-sougou', '学習院大学 国際社会科学部', '総合型選抜（AO）の英検が<b>「準1級合格かつCSE2304以上」から「CSE2300以上」に。</b>TOEIC（L&amp;R＋S&amp;W）は910点から1095点に上がる。', A(U.gaku, '2025年7月1日<br>（2026年5月18日更新）')],
  ['seijo-sougou', '成城大学 経済学部', '<b>英語の評定4.2以上での出願を認めなくなる。</b>英語の外部検定試験が必要に。', A(U.seijo, '2026年7月16日')],
  ['seijo-sougou', '成城大学 文芸学部 マスコミュニケーション学科', '<b>他学部・他大学の総合型選抜と併願できなくなる。</b>第一志望で、合格したら入学を確約することが条件に加わる。', A(U.seijo, '2026年7月16日')],
  ['meiji-sougou', '明治大学 商学部', '公募制特別入試（全国商業高等学校長協会会員校対象）の<b>「欠席日数10日以内」の条件をなくす。</b>評定4.2以上などは変わらない。', A(U.meiji, '2026年6月25日')],
])}
<p>英語の基準を大学別に見るなら → <a href="/eiken">英検で受けられる総合型選抜</a>。併願のルールは → <a href="/heigan">併願できる総合型選抜</a></p>
</section>

<section class="ch" id="c4">${NO('04', '選考方法')}<h2>試験の中身が変わる入試は？</h2>
<p class="lead">出願できる人は同じでも、<mark>準備することが変わる</mark>入試です。古い過去問の使い方に気をつけます。</p>
${TB(COL, [
  ['meiji-nou', '明治大学 農学部', '自己推薦の2次から<b>特別講義がなくなり、学科ごとの試験に。</b>農は小論文・プレゼン・口頭試問・面接、農芸化学は化学の筆記と口頭試問・面接、生命科学と食料環境政策は小論文・面接。', A(U.meiji, '2026年3月6日')],
  ['uec-suisen', '電気通信大学', '<b>推薦は総合問題をやめて共通テストを使う</b>（面接は続く）。総合型のⅡ類・Ⅲ類は、パソコンで受ける基礎学力検査（CBT）が加わる。英語の条件は推薦がCEFR B1以上、総合型（昼間）がA2以上。', A(U.uec, '予告ページ<br>（日付の記載なし）')],
  ['ibaraki-suisen', '茨城大学 教育学部 英語選修', '学校推薦型選抜に<b>小論文が加わる</b>（日本語400字程度と英語150語程度）。面接は日本語で行う。', A(U.ibaKyo, '2026年7月24日')],
  ['ibaraki-suisen', '茨城大学 理学部 地球環境科学コース', '学校推薦型選抜の<b>総合問題が、数学・理科から地学に。</b>地学を履修していなくても出願できる。', A(U.ibaRi, '2026年10月30日')],
  ['hokudai-frontier', '北海道大学 医学部 保健学科', 'フロンティア入試の1次で<b>自己推薦書の配点を100点中20点に</b>下げ、調査書とコンピテンシー評価書を80点にする。', A(U.hokudai, '2026年2月18日')],
  ['nichigei', '日本大学 芸術学部', 'デザイン学科の総合型選抜は、<b>小論文がなくなりプレゼンテーションシートに。</b>事前課題の持参物も、A2のボード2枚から制作物に変わる。音楽学科の作曲専攻・理論専攻も選考方法が変わる。', A(U.nihon, '2026年9月現在の予告')],
  ['nagaoka-id-sougou', '長岡造形大学', '総合型選抜の<b>1次の課題制作（実技）を廃止</b>し、書類で選ぶ。2次は面接（建築・環境デザイン学科は課題制作も）。', A(U.nagaoka, '2026年6月10日')],
  ['meiji-sousuu', '明治大学 総合数理学部 現象数理統計学科', '自己推薦の数学に、<b>数学Bの「統計的な推測」が加わる。</b>', A(U.meiji, '2026年3月3日')],
])}
</section>

<section class="ch" id="c5">${NO('05', '準備')}<h2>高2のいま、<br>何をしておく？</h2>
<p class="lead">並べてみると、<mark>評定と英語の基準を上げたり、全員の条件にしたりする変更</mark>が目につきます。どちらも、高3の夏からでは間に合いにくいものです。</p>
<ul class="pts">
<li><b>志望校の「入試の変更点」を見る</b>：大学名と「入試 変更点 2028」で検索し、大学のサイト（ac.jpなど）で確かめます。合格体験記の年度にも気をつけます。</li>
<li><b>評定を計算しておく</b>：3.7や3.8が条件の入試に、今の成績で届くか。足りなければ、高3の1学期までにどの科目で上げるかを決めます。→ <a href="/giho/hyotei">評定平均の上げ方</a></li>
<li><b>英語の検定を先に受ける</b>：英検準1級レベルを求める変更が目立ちます。スコアの有効期間を「2年以内」としている大学もあるので、受ける時期も合わせます。→ <a href="/eiken">英検の基準一覧</a></li>
<li><b>新しい入試は「求める学生」から読む</b>：過去問がない分、大学の説明がそのまま対策の材料になります。→ <a href="/admission-policy">アドミッション・ポリシーの読み方</a></li>
</ul>
<h3>くわしい発表が予告されている時期</h3>
${TB(['大学・入試', '出るもの', '時期'], [
  ['rikkyo-sougou', '立教大学 自由選抜入試', '入試ガイド／入試要項', '2027年5月／6月'],
  ['keio-hou-fit', '慶應義塾大学 法学部 新FIT入試', '募集要項', '2027年6月上旬ごろ'],
  ['doshisha-sougou', '同志社大学 文学部 哲学科の推薦選抜', '入学試験要項', '2027年6月'],
  ['kansai-ao', '関西大学 AO入試', 'AO入学試験要項', '2027年6月中旬'],
  ['kobe-suisen', '神戸大学 システム情報学部の総合型選抜', '募集要項', '2027年6月ごろ'],
])}
<p>1年の流れをつかむなら → <a href="/calendar">総合型選抜はいつから準備する？</a></p>
${SHELF('あわせて読む', ['/toyo-2028', '/kobe-shi-2028', '/calendar', '/giho/hyotei', '/eiken'])}
</section>`,
      FAQ, gift: '慶應義塾大学 法学部 新FIT入試',
      src: [
        ['東洋大学「2028年度入学者選抜における『基礎学力テスト型入試』の取り扱いおよび東洋大学における今後の入学者選抜方針について」', U.toyo],
        ['神戸大学「令和10年度（令和9年度実施）神戸大学入学者選抜入試方法等の変更について」', U.kobe],
        ['神戸大学「『志』特別選抜の終了のお知らせ」', U.kobeEnd],
        ['京都大学「特色入試における選抜方法等の変更」', U.kyoto],
        ['早稲田大学 入学センター「入試の変更点」', U.waseda],
        ['同志社大学「2028年度 商学部AO入試の廃止および自己推薦入学試験の実施について」', U.doSho],
        ['同志社大学「2028年度 文学部哲学科推薦選抜入学試験の実施について」', U.doTetsu],
        ['茨城大学「令和10年度入学者選抜における変更について（予告）」人文社会科学部', U.iba],
        ['茨城大学「令和10年度入学者選抜における変更について（予告）」教育学部', U.ibaKyo],
        ['茨城大学「令和10年度入学者選抜における変更について（予告）」理学部', U.ibaRi],
        ['広島大学「令和10年度入学者選抜の変更点等について」', U.hiro],
        ['立教大学「入試の主な変更点」', U.rikkyo],
        ['関西大学「2027年度以降の入試について」（2028年度の変更もここに掲載）', U.kandai],
        ['東京女子大学「2028年度入学試験よりプレゼンテーション方式の総合型選抜を新設」', U.twcu],
        ['大阪大学「令和10年度からの理学部における入学者選抜方法等の変更について」', U.osaka],
        ['東京学芸大学「令和10年度大学入学者選抜について（予告）（第二報）」', U.gakugei],
        ['慶應義塾大学「入試の変更点」（法学部 FIT入試の変更点）', U.keio],
        ['青山学院大学「2028年度 地球社会共生学部 自己推薦入学者選抜における出願資格の変更について」', U.aoyama],
        ['明治大学「入学試験の主な変更点について」', U.meiji],
        ['学習院大学「令和10年度の総合型選抜（AO）における出願資格の変更について」', U.gaku],
        ['成城大学「令和10年度 総合型選抜における変更点について（予告）」', U.seijo],
        ['電気通信大学「2028年度入学 入学者選抜における試験内容の変更について」', U.uec],
        ['北海道大学「入試の変更について（予告）」', U.hokudai],
        ['日本大学「令和10年度入学者選抜における変更点（予告）について」', U.nihon],
        ['長岡造形大学「2028年度入試から総合型選抜が変わります」', U.nagaoka],
      ] }));
  }

  /* ---------- 東洋大学 基礎学力テスト型の廃止 ---------- */
  {
    const FAQ = [
      ['東洋大学の基礎学力テスト型入試はいつまでですか？', '2027年度入試（2026年11月29日に実施）が最後です。東洋大学は2026年11月11日に、2028年度入学者選抜から基礎学力テスト型入試を実施しないと発表しました。'],
      ['東洋大学の総合型選抜は全部なくなるのですか？', 'なくなりません。取りやめるのは基礎学力テスト型入試だけです。AO型推薦入試・自己推薦入試などのほかの総合型選抜と、学校推薦型選抜は、2028年度以降も続けると大学が発表しています。'],
      ['東洋大学の2028年度の一般選抜はどうなりますか？', '2月1日に前期日程（3科目型）、3月5日に後期日程（2科目型）を設けると発表されています。くわしい内容は、大学が改めて知らせるとしています。'],
      ['なぜ基礎学力テスト型をやめるのですか？', '発表では、基礎学力テスト型で培った実績やノウハウを一般選抜へ統合・再編すると説明しています。それ以上の理由は書かれていません。'],
      ['東洋大学の年内入試は、ほかの大学と併願できますか？', '2027年度入試では、基礎学力テスト型は併願でき、AO型推薦・自己推薦・学校推薦は合格したら入学する専願でした。2028年度の決まりは、募集要項で確かめてください。'],
    ];
    PAGE4(Object.assign({}, BASE, { url: '/toyo-2028', H: '東洋大学の基礎学力テスト型入試は2028年度から廃止｜残る年内入試と、いまの高2の受け方', card: '東洋大の基礎学力テスト型は2028年度から廃止', crumb: '東洋 基礎学力テスト型の廃止',
      desc: '東洋大学は2028年度入試から、総合型選抜の基礎学力テスト型入試を実施しないと発表しました（2026年11月11日）。続く入試（AO型推薦・自己推薦・学校推薦型）、2月1日と3月5日の新しい一般選抜、いまの高2の受け方を、大学の公式発表からまとめました。',
      kicker: '2028年度入試の変更', sub: '残る年内入試と、いまの高2の受け方', theme: '#2a1f6c', colors: ['#2a1f6c', '#ff7a59', '#8f6bff', '#2fd1c5'],
      about: ['東洋大学', '総合型選抜', '基礎学力テスト型入試'],
      lead: '11月に教科のテストで受けられ、他大学とも併願できた東洋大学の「基礎学力テスト型入試」。大学は、<mark>2028年度入試からは実施しない</mark>と発表しました。いまの高2は受けられません。何が残り、どう受ければいいのかを整理します。',
      sum: ['基礎学力テスト型入試は<b>2027年度入試（2026年11月29日）が最後</b>。いまの高2からは受けられない。',
        '<b>AO型推薦・自己推薦などの総合型選抜と、学校推薦型選抜は続く。</b>総合型選抜が全部なくなるわけではない。',
        '一般選抜に、<b>2月1日の前期日程（3科目型）と3月5日の後期日程（2科目型）</b>ができる。',
        '残る年内入試は、2027年度の要項では<b>合格したら入学する専願</b>。「とりあえず東洋を年内に」はできなくなりそうだ。',
        '東洋が第一志望なら書類と面接の準備、併願先として考えていたなら一般選抜かほかの大学を見る。'],
      toc: [['c1', '大学は何を発表した？'], ['c2', '2028年度も残る入試は？'], ['c3', 'いまの高2は、どう受ける？'], ['c4', '年内にテストで受けたい人は？'], ['faq', 'よくある質問']],
      body: `<section class="ch" id="c1">${NO('01', '発表の中身')}<h2>大学は何を発表した？</h2>
<p class="lead">東洋大学が入試情報サイトで<mark>2026年11月11日</mark>に出したお知らせの内容です。</p>
<div class="tw"><table class="vs"><thead><tr><th>項目</th><th>発表の内容</th></tr></thead><tbody>
<tr><td>やめる入試</td><td>総合型選抜のうち「基礎学力テスト型入試」だけ</td></tr>
<tr><td>いつから</td><td>2028年度入学者選抜から（いまの高2から）</td></tr>
<tr><td>2027年度入試</td><td>当初の公表どおり、2026年11月29日に実施</td></tr>
<tr><td>続く入試</td><td>AO型推薦入試・自己推薦入試などの総合型選抜、学校推薦型選抜</td></tr>
<tr><td>新しい一般選抜</td><td>2月1日に前期日程（3科目型）、3月5日に後期日程（2科目型）</td></tr>
<tr><td>これから発表</td><td>一般選抜のくわしい内容</td></tr>
</tbody></table></div>
<p>やめる理由について、大学は「基礎学力テスト型入試」で培った実績やノウハウを「一般選抜」へ統合・再編すると説明しています。それ以上の理由は書かれていません。</p>
<p>${A(U.toyo, '東洋大学の発表を読む（公式サイト）')}</p>
</section>

<section class="ch" id="c2">${NO('02', '続く入試')}<h2>2028年度も残る入試は？</h2>
<p class="lead">残る年内入試は、テストの点ではなく、<mark>書類・課題・面接などで選ぶ入試</mark>が中心です。</p>
${TB(['入試', '2028年度', '2027年度の要項・2026年度の結果'], [
  [null, '基礎学力テスト型（総合型）', '<b>実施しない</b>', '併願できる。国語・数学・英語のテスト。2026年度は18,684人が志願、4,370人が合格（4.3倍）'],
  [null, 'AO型推薦（総合型）', '続く', '専願。学科ごとに課題・プレゼン・面接など。2026年度は563人が志願、185人が合格（3.0倍）'],
  [null, '自己推薦（総合型）', '続く', '専願。学校長の推薦はいらない。2026年度は651人が志願、273人が合格（2.4倍）'],
  [null, '学校推薦型選抜', '続く', '専願。学校長の推薦が必要'],
])}
<p class="small">倍率は大学の発表ではなく、志願者数÷合格者数の計算です。2028年度の募集人員や条件は、まだ発表されていません。</p>
<p>学部ごとの条件・試験・倍率は → <a href="/daigaku/toyo-sougou">東洋大学の総合型選抜</a></p>
</section>

<section class="ch" id="c3">${NO('03', '受け方')}<h2>いまの高2は、どう受ける？</h2>
<p class="lead">これまで基礎学力テスト型を考えていた人は、<mark>東洋が第一志望かどうか</mark>で道が分かれます。</p>
<h3>東洋が第一志望の人</h3>
<p>AO型推薦・自己推薦・学校推薦が年内の選択肢です。学科によって、課題論文、プレゼン、ディベート、Web体験授業など試験がまったく違います。まず志望学科が何を課しているかを見て、高3の夏までに書類の材料をそろえます。2027年度は、出願期間が9月7日〜10日の学科がありました。</p>
<h3>ほかに第一志望がある人</h3>
<p>専願の入試は、合格したら入学する約束です。東洋を併願先にするなら、一般選抜で受けることになります。2月1日の前期日程は、ほかの大学の試験と日が重なりやすい時期なので、早めに日程を並べておきます。</p>
<h3>まだ決めていない人</h3>
<p>教科の勉強は、一般選抜でもほかの大学の年内入試でも使えます。続けながら、評定と英語の検定を先に固めておくと、どちらにも動けます。→ <a href="/ryoho">総合型選抜と一般選抜の両立</a></p>
</section>

<section class="ch" id="c4">${NO('04', 'ほかの大学')}<h2>年内にテストで<br>受けたい人は？</h2>
<p class="lead">年内に教科のテストを行う総合型選抜は、ほかの大学にもあります。次は<mark>2027年度入試で実施した例</mark>です。</p>
${TB(['大学', '入試', '特徴（2027年度）'], [
  ['daito-sougou', '大東文化大学', '基礎学力テスト型', '全学科で実施。面接なし。英検を英語の点に換算できる'],
  ['kanagawa-sougou', '神奈川大学', '総合型選抜 適性検査型', '評定の基準なし。併願できる。国語か数学と、外国語'],
  ['rissho-sougou', '立正大学', '総合型選抜 基礎学力テスト型', '国語か数学と、英語。面接もある。立正の中で3つまで併願できる'],
])}
<p>この3校が2028年度も同じ形で行うかは、<b>来年の要項が出るまでわかりません</b>。東洋のように途中で変わることがあるので、志望校の発表は春から定期的に確かめてください。</p>
<p>ほかの大学の変更は → <a href="/henko-2028">2028年度入試の変更点まとめ</a></p>
${SHELF('あわせて読む', ['/henko-2028', '/daigaku/toyo-sougou', '/heigan', '/ryoho', '/calendar'])}
</section>`,
      FAQ, gift: '東洋大学 社会学部 自己推薦', src: [
        ['東洋大学「2028年度入学者選抜における『基礎学力テスト型入試』の取り扱いおよび東洋大学における今後の入学者選抜方針について」（2026年11月11日）', U.toyo],
        ['2027年度 総合型選抜・学校推薦型選抜（公募制・専願）入学試験要項（東洋大学）', 'https://www.toyo.ac.jp/nyushi/content/dam/toyowebstyle/admission/admission-data/requirements-special/public-recruitment_entry-exam_2027.pdf'],
        ['2026年度 入試結果（東洋大学）', 'https://www.toyo.ac.jp/nyushi/content/dam/toyowebstyle/admission/past-exam/toyo2026-nyushikekka.pdf'],
        ['2027年度 総合型選抜 基礎学力テスト型入試 入学試験要項（東洋大学）', 'https://www.toyo.ac.jp/nyushi/content/dam/toyowebstyle/admission/admission-data/achievement-test/achievement-test_entry-exam_2027.pdf']] }));
  }

  /* ---------- 神戸大学「志」特別選抜の終了 ---------- */
  {
    const FAQ = [
      ['神戸大学の「志」特別選抜はいつまでですか？', '2027年度入試（2026年度中に実施）が最後です。神戸大学が2026年7月10日に終了を発表しました。いまの高2が受ける2028年度入試では募集がありません。'],
      ['「志」特別選抜の代わりになる入試はありますか？', '2028年度入試から、国際人間科学部 環境共生学科の総合型選抜（10名）、システム情報学部の総合型選抜（5名）、医学部保健学科 看護学専攻の学校推薦型選抜（5名）が新しく始まります。ほかの学部は、一般選抜の募集人員を増やします。'],
      ['神戸大学の新しい総合型選抜は、共通テストが必要ですか？', '国際人間科学部 環境共生学科の「自然科学研究受験」は共通テスト（英語、数学2科目、理科2科目）が必要です。大学の発表には「3教科4科目」とありますが、並んでいる科目は英語、『数学Ⅰ・A』と『数学Ⅱ・B・C』、理科から2科目です。「数理・データサイエンス受験」とシステム情報学部の総合型選抜は、発表された選抜方法に共通テストがありません。'],
      ['神戸大学の新しい入試に評定の条件はありますか？', 'システム情報学部の総合型選抜は、英語4.0以上・数学4.5以上・物理4.5以上です。看護学専攻の学校推薦型選抜は、全体で4.0以上です。環境共生学科の2つの総合型選抜の出願要件には、評定の数字は書かれていません。'],
    ];
    PAGE4(Object.assign({}, BASE, { url: '/kobe-shi-2028', H: '神戸大学「志」特別選抜は2027年度入試で終了｜2028年度から始まる新しい総合型選抜・推薦', card: '神戸大学の「志」特別選抜は終了、新しい総合型選抜へ', crumb: '神戸「志」特別選抜の終了',
      desc: '神戸大学の「志」特別選抜は2027年度入試で終わり、2028年度入試（いまの高2）からは募集がありません。国際人間科学部・システム情報学部の新しい総合型選抜と、看護学専攻の学校推薦型選抜の条件・日程・選考方法を、大学の公式発表からまとめました。',
      kicker: '2028年度入試の変更', sub: '2028年度から始まる入試の条件と日程', theme: '#14907d', colors: ['#14907d', '#c9f7e6', '#4f6bff', '#ffb38a'],
      about: ['神戸大学', '「志」特別選抜', '総合型選抜'],
      lead: '共通テストを課さず、学校長の推薦もいらなかった神戸大学の<b>「志」特別選抜</b>は、2027年度入試で終わります。いまの高2が受ける2028年度入試では、<mark>3つの学部で新しい入試が始まり</mark>、ほかの学部は一般選抜の人数が増えます。',
      sum: ['「志」特別選抜は<b>2027年度入試が最後</b>。2028年度は募集がない。',
        '新しく始まるのは、<b>国際人間科学部 環境共生学科の総合型10名、システム情報学部の総合型5名、看護学専攻の推薦5名</b>。',
        '文・法・農・海洋政策科学部と、看護以外の保健学科は、<b>一般選抜の人数が増える</b>。',
        'システム情報学部は<b>英語4.0・数学4.5・物理4.5以上</b>と、教科ごとの評定が条件。',
        '環境共生学科は、<b>自分の研究を発表する</b>入試。高2のうちに研究を始めておきたい。'],
      toc: [['c1', '「志」の枠はどこへ行く？'], ['c2', '環境共生学科の新しい総合型選抜は？'], ['c3', 'システム情報学部の総合型選抜は？'], ['c4', '看護学専攻の学校推薦型選抜は？'], ['c5', '「志」を目指していた高2は？'], ['faq', 'よくある質問']],
      body: `<section class="ch" id="c1">${NO('01', '振り分け')}<h2>「志」の枠はどこへ行く？</h2>
<p class="lead">神戸大学は終了の理由として、<mark>これからは、学部・学科ごとの方針に基づいた選び方へ移す</mark>と説明しています。募集人員の行き先は、次のとおり発表されています。</p>
${TB(['学部', '「志」の人数（2027年度）', '2028年度からの行き先'], [
  [null, '文学部', '3名', '一般選抜 後期（20名→23名）'],
  [null, '国際人間科学部', '10名', '<b>新しい総合型選抜</b>（環境共生学科 10名）'],
  [null, '法学部', '3名', '一般選抜 前期（117名→120名）'],
  [null, '医学部 保健学科 看護学専攻', '7名', '<b>新しい学校推薦型選抜 5名</b>、一般選抜 前期 2名'],
  [null, '医学部 保健学科 検査技術科学・理学療法学・作業療法学専攻', '各2名', '一般選抜 前期（各2名増）'],
  [null, 'システム情報学部', '5名', '<b>新しい総合型選抜</b>（5名）'],
  [null, '農学部', '12名', '一般選抜 前期（116名→122名）、後期（32名→38名）'],
  [null, '海洋政策科学部', '15名', '一般選抜 前期 理系科目重視型（115名→130名）'],
])}
<p>「志」のほかに、経済学部の学校推薦型選抜は<b>50名から70名に増えます</b>。2027年度からある推薦は → <a href="/daigaku/kobe-suisen">神戸大学の学校推薦型選抜</a></p>
</section>

<section class="ch" id="c2">${NO('02', '国際人間科学部')}<h2>環境共生学科の<br>新しい総合型選抜は？</h2>
<p class="lead">2つの受け方があり、どちらも<mark>自分が取り組んできた研究を発表する</mark>入試です。</p>
${TB(['項目', '自然科学研究受験', '数理・データサイエンス受験'], [
  [null, '募集人員', '6名', '4名'],
  [null, '向いている人', '理科の研究課題に、自然科学の方法で取り組んできた人', '数学・統計・データを使って研究課題に取り組んできた人'],
  [null, '出願', '2027年9月上旬', '2027年9月上旬'],
  [null, '書類', '調査書、志望理由書、活動報告書、学業等評価書', '調査書、志望理由書、活動報告書、学業等評価書、学修計画書'],
  [null, '試験（2027年11月1日予定）', 'ポスター発表、総括レポート（60分）、面接・口頭試問', 'プレゼンテーション（15分）、面接・口頭試問'],
  [null, '共通テスト', '<b>必要</b>（英語、数学2科目、理科2科目）', '発表された選抜方法にはない'],
  [null, '合格発表', '2028年2月上旬', '2027年11月下旬'],
])}
<p>どちらも、合格したら入学することを確約できる人が対象です。1次の合格者は募集人員の2倍（自然科学研究受験は2倍程度）が上限とされています。</p>
<p class="small">自然科学研究受験の共通テストは、大学の発表に「3教科4科目」とありますが、並んでいる科目は英語、『数学Ⅰ・数学A』と『数学Ⅱ・数学B・数学C』、理科（物理・化学・生物・地学）から2科目です。科目の数え方は、これから出る募集要項で確かめてください。</p>
</section>

<section class="ch" id="c3">${NO('03', 'システム情報学部')}<h2>システム情報学部の<br>総合型選抜は？</h2>
<p class="lead">書類だけでなく、<mark>数学と物理の力を記述の試験で見る</mark>入試です。</p>
<div class="tw"><table class="vs"><thead><tr><th>項目</th><th>発表の内容</th></tr></thead><tbody>
<tr><td>募集人員</td><td>5名</td></tr>
<tr><td>評定の条件</td><td>英語4.0以上、数学4.5以上、物理（物理基礎・物理）4.5以上</td></tr>
<tr><td>履修の条件</td><td>数学Ⅱ・Ⅲ・A・B・C、物理、化学</td></tr>
<tr><td>出願</td><td>2027年9月1日〜7日17時（必着）</td></tr>
<tr><td>1次（9月下旬）</td><td>書類200点＋総合問題600点（数学・物理学・システム情報学の、主に論述）</td></tr>
<tr><td>最終（10月下旬）</td><td>面接・口頭試問400点＋1次の800点</td></tr>
<tr><td>合格発表</td><td>2027年11月下旬</td></tr>
<tr><td>そのほか</td><td>合格したら入学を確約。募集要項は2027年6月ごろ公表予定</td></tr>
</tbody></table></div>
</section>

<section class="ch" id="c4">${NO('04', '医学部 保健学科')}<h2>看護学専攻の<br>学校推薦型選抜は？</h2>
<p class="lead">「志」と違って、<mark>学校長の推薦と共通テストが必要</mark>になります。</p>
<div class="tw"><table class="vs"><thead><tr><th>項目</th><th>発表の内容</th></tr></thead><tbody>
<tr><td>募集人員</td><td>5名（1校から2人まで）</td></tr>
<tr><td>評定の条件</td><td>全体で4.0以上</td></tr>
<tr><td>出願</td><td>2027年11月上旬</td></tr>
<tr><td>1次</td><td>書類（調査書・志望理由書・活動報告書・推薦書）</td></tr>
<tr><td>2次（12月上旬）</td><td>面接・口頭試問</td></tr>
<tr><td>最終</td><td>2次の合格者から、共通テスト（6教科8科目か7教科8科目）の成績の上位で決める</td></tr>
<tr><td>合格発表</td><td>2028年2月中旬</td></tr>
</tbody></table></div>
</section>

<section class="ch" id="c5">${NO('05', '準備')}<h2>「志」を目指していた高2は？</h2>
<p class="lead">学部によって、これからの準備が変わります。<mark>「神戸の総合型」と一つにくくらない</mark>ことが大事です。</p>
<ul class="pts">
<li><b>環境共生学科</b>：発表できる研究が要ります。学校の探究を、データや実験のあるところまで進めておきます。→ <a href="/giho/presentation">プレゼンの技法</a></li>
<li><b>システム情報学部</b>：数学と物理の評定4.5が出願の条件です。高3の1学期までの成績を先に計算します。→ <a href="/giho/hyotei">評定平均の上げ方</a></li>
<li><b>看護学専攻</b>：共通テストの勉強と、面接の準備を並べて進めます。学校の中で推薦をもらえるかも早めに先生に確かめます。</li>
<li><b>文・法・農・海洋政策科学部など</b>：「志」に代わる総合型選抜は発表されていません。一般選抜を軸にして、総合型選抜を受けたい人は、ほかの国公立大学も見ておきます。→ <a href="/joken/">条件でさがす総合型選抜</a></li>
</ul>
<p>ほかの大学の変更は → <a href="/henko-2028">2028年度入試の変更点まとめ</a></p>
${SHELF('あわせて読む', ['/henko-2028', '/daigaku/kobe-suisen', '/kokuritsu-suisen-bairitsu', '/kyotsu-suisen', '/giho/hyotei'])}
</section>`,
      FAQ, gift: '神戸大学 システム情報学部 総合型選抜', src: [
        ['神戸大学「『志』特別選抜の終了のお知らせ」（2026年7月10日）', U.kobeEnd],
        ['神戸大学「令和10年度（令和9年度実施）神戸大学入学者選抜入試方法等の変更について」（2026年10月8日更新）', U.kobe],
        ['同上（PDF）', U.kobePdf]] }));
  }
}

/* ================= 年内入試の実態調査（2026-12-23）： /jittai =================
   数字は全部 hub/jittai.json から出す（python3 .github/scripts/jittai.py で作り直す）。毎年この URL のまま更新する。 */
{
  const J = JSON.parse(fs.readFileSync(path.join(__dirname, 'jittai.json'), 'utf8'));
  const YEAR = '2027', DATE = '2026-12-23', MOD = '2026-12-24', AT = '2026年12月';
  const pc = ([n, of]) => Math.round(n / of * 100) + '%';
  const num = n => n.toLocaleString('en-US');
  // 列が短い表なので、スマホでも縦に積まずに3列のまま見せる
  const T3 = (cols, rows) => TBL(cols, rows).replace('class="stk"', 'class="jtb"');
  const BIG = (v, unit, cap) => `<p class="jt"><b>${v}<small>${unit}</small></b><span>${cap}</span></p>`;
  const SPLIT = (d, h) => T3(['', h, '割合'], [['', '国公立', `${d.pub[1]}大学中 ${d.pub[0]}大学`, pc(d.pub)], ['', '私立', `${d.pri[1]}大学中 ${d.pri[0]}大学`, pc(d.pri)]]);
  const LIST = (d, t) => `<div class="faq jl"><details><summary>${t}<span style="white-space:nowrap">（${d.list.length}大学）</span></summary><p>${d.list.map(([s, n]) => `<a href="/daigaku/${s}">${n}</a>`).join('')}</p></details></div>`;
  // 前の年との比較の表。年度がそろっていれば見出しに、混ざっていれば数字の横に書く
  const MOVE = rs => {
    const y = rs[0].y, same = rs.every(r => r.y === y);
    return T3(['入試・学科', same ? `${y - 1}年度` : '前の年', same ? `${y}年度` : '新しい年'], rs.map(r => [r.s, `${r.u} ${r.n}`, `${r.q.toFixed(1)}倍`, `${r.r.toFixed(1)}倍${same ? '' : `（${r.y}年度）`}`]));
  };
  const { hyotei: H1, hyotei_low: HL, kyotsu: KT, heigan: HG, eiken2: E2, eiken1: E1, mensetsu: MS, mensetsu_dake: MD, shoron_nashi: SN, bairitsu: BR, nenhi: NH, all: ALL } = J;
  const sum = a => a.reduce((x, y) => x + y, 0);
  const lowPub = [HL.pub[2] + HL.pub[3], sum(HL.pub)], lowPri = [HL.pri[2] + HL.pri[3], sum(HL.pri)];
  const under3 = [BR.bands[0] + BR.bands[1], BR.n];
  const URL_ = B + '/jittai', NAME_ = `年内入試の実態調査 ${YEAR}`;
  const css = `<style>.jt{margin:26px 0 20px;line-height:1.5}.jt b{display:block;font-family:var(--min);font-weight:800;font-size:clamp(4rem,21vw,6.2rem);line-height:1.05;letter-spacing:-.02em;font-variant-numeric:lining-nums}.jt b small{font-size:.3em;letter-spacing:0;margin-left:.12em}.jt span{display:block;margin-top:8px;font-size:.92rem;font-weight:700;line-height:1.75}.jtb th,.jtb td{white-space:normal}.jtb tbody th{min-width:0}.page .ch .jl+.jl{margin-top:0}.jl{margin-top:20px}.jl summary::before{display:none}.ch p+.th{margin-top:28px}.jl details p{line-height:1.6}.jl p a{display:inline-block;margin:0 14px 0 0;padding:6px 0}.jq{margin-top:16px;padding:16px 0;border-top:1px solid var(--ink);border-bottom:1px solid var(--line);line-height:1.9;overflow-wrap:anywhere;user-select:all;-webkit-user-select:all}</style>`;
  const FAQ = [
    ['総合型選抜で、評定平均の条件がない大学はどのくらいありますか？', `このサイトが評定の基準を確かめられた${H1.of}大学のうち、${H1.n}大学（${pc([H1.n, H1.of])}）に、評定の条件なしで出せる総合型選抜・推薦がありました。国公立は${H1.pub[1]}大学中${H1.pub[0]}大学、私立は${H1.pri[1]}大学中${H1.pri[0]}大学です（${AT}時点）。`],
    ['国公立の総合型選抜・推薦は、共通テストが必要ですか？', `いらない入試もあります。調べた国公立${KT.of}大学のうち、少なくとも${KT.n}大学に、共通テストを受けずに合否が決まる総合型選抜・推薦がありました。同じ大学でも、学部や方式によって必要なことがあります。`],
    ['国公立の総合型選抜は、他大学と併願できますか？', `併願の扱いを確かめられた国公立${HG.pub[1]}大学では、「他大学と併願できる」と書いた総合型選抜・推薦は見つかりませんでした。私立は${HG.pri[1]}大学中${HG.pri[0]}大学にありました。`],
    ['総合型選抜の倍率は、平均でどのくらいですか？', `大学全体の倍率を確かめられた${BR.univ}大学・${BR.n}入試では、真ん中の値（中央値）が${BR.med}倍でした。国公立は${BR.pub.toFixed(1)}倍、私立は${BR.pri.toFixed(1)}倍です。多くは2026年度入試の結果です。`],
    ['この調査の数字は、レポートや記事に使ってもいいですか？', `使えます。出典として「総合型選抜9年選手『${NAME_}』」とURL（${URL_}）を書いてください。事前の連絡はいりません。`],
  ];
  PAGE4({ url: '/jittai', H: `${NAME_}｜評定・共通テスト・併願・倍率を${ALL.univ}大学で数えた`, card: NAME_, crumb: '年内入試の実態調査',
    desc: `総合型選抜・学校推薦型選抜を${ALL.univ}大学（国公立${ALL.pub}・私立${ALL.pri}）で数えた独自調査。評定の条件がない入試がある大学は${pc([H1.n, H1.of])}、共通テストなしで受けられる国公立は${KT.of}大学中${KT.n}大学、倍率の中央値は${BR.med}倍。`,
    kicker: '独自調査', sub: `${ALL.univ}大学の要項を読んで、数えた。`, theme: '#4b3bd6', colors: ['#6a4dff', '#ff8f73', '#4fc3ff', '#ffd9a8'],
    date: DATE, mod: MOD, yr: `${YEAR}年度入試・${AT}時点`, mext: false, og: '/og/share/jittai.jpg',
    about: ['総合型選抜', '学校推薦型選抜', '入学者選抜', '倍率'],
    lead: `「総合型は評定がないと無理」「国公立は共通テストがいる」。よく聞く話は、どこまで本当なのか。このサイトの大学別ページで調べた<b>${ALL.univ}大学（国公立${ALL.pub}・私立${ALL.pri}）</b>の総合型選抜・学校推薦型選抜を、ひとつずつ数えました。評定の条件なしで出せる入試があるのは<mark>${H1.of}大学中${H1.n}大学（${pc([H1.n, H1.of])}）</mark>、倍率の真ん中の値は<mark>${BR.med}倍</mark>でした。`,
    sum: [
      `評定の条件なしで出せる入試がある大学は、<mark>${H1.of}大学中${H1.n}大学（${pc([H1.n, H1.of])}）</mark>。`,
      `国公立でも、<mark>${KT.of}大学中 少なくとも${KT.n}大学</mark>に、共通テストなしで受けられる入試がある。`,
      `他大学と併願できる入試は、私立では${HG.pri[1]}大学中${HG.pri[0]}大学。<mark>国公立では見つからなかった</mark>。`,
      `倍率の真ん中の値は<mark>${BR.med}倍</mark>。${BR.n}入試のうち${under3[0]}が3倍未満。`,
    ],
    toc: [['hyotei', '評定'], ['kyotsu', '共通テスト'], ['heigan', '併願'], ['eiken', '英語の検定'], ['senko', '面接と小論文'], ['bairitsu', '倍率'], ['zennen', '前の年との比較'], ['shirabe', '調べ方と、数字の限界'], ['inyo', '引用するときは'], ['faq', 'よくある質問']],
    body: `${css}
${IQJS}
<section class="ch" id="hyotei">${NO('01', '')}<h2>評定がなくても、出せる大学は？</h2>
${BIG(H1.n, '大学', `評定の基準を確かめられた${H1.of}大学のうち、条件なしで出せる入試がある大学（${pc([H1.n, H1.of])}）`)}
<p>約半分の大学に、評定平均の数字を条件にしない総合型選抜・推薦があります。ただし、<mark>国公立と私立で大きく違います</mark>。</p>
${IQ(SPLIT(H1, '評定の条件なしの入試がある'), '評定の条件なしで出せる入試がある大学', `評定の基準を確かめられた${H1.of}大学を数えた結果です。日本の全部の大学ではありません。`)}
<p>評定の基準がある大学で、その中のいちばん低い基準を見ると、国公立は${lowPub[1]}大学中${lowPub[0]}大学が<b>3.8以上</b>。私立で3.8以上は${lowPri[1]}大学中${lowPri[0]}大学だけです。国公立を考えるなら、評定は早くから上げておくほうがいい、ということになります。</p>
${LIST(H1, '評定の条件なしの入試がある大学')}
<p>くわしくは → <a href="/hyotei-nashi">評定がなくても受けられる総合型選抜</a></p>
</section>

<section class="ch" id="kyotsu">${NO('02', '')}<h2>国公立は、共通テストがいる？</h2>
${BIG(KT.n, '大学', `調べた国公立${KT.of}大学のうち、共通テストなしで受けられる入試がある大学（少なくとも・${pc([KT.n, KT.of])}）`)}
<p>国公立の総合型選抜・推薦は、共通テストを受けないと出せないと思われがちです。数えてみると、<mark>ほとんどの国公立に、共通テストを使わない入試が最低ひとつありました</mark>。</p>
<p>ただし「その大学のどの学部でも、いらない」という意味ではありません。医学部や一部の学科だけ共通テストを課す大学は多くあります。志望する学部の要項で確かめてください。</p>
${LIST(KT, '共通テストなしの入試がある国公立')}
<p>くわしくは → <a href="/kyotsu-suisen">共通テストを使う推薦・総合型</a></p>
</section>

<section class="ch" id="heigan">${NO('03', '')}<h2>総合型は、1校しか受けられない？</h2>
${BIG(HG.pri[0], '大学', `併願の扱いを確かめられた私立${HG.pri[1]}大学のうち、他大学と併願できる入試がある大学（${pc(HG.pri)}）`)}
<p>私立は、半分以上の大学に併願できる入試がありました。一方で<mark>国公立は、確かめられた${HG.pub[1]}大学で、ひとつも見つかりませんでした</mark>。国公立は「合格したら入学する」約束で出す入試が基本です。</p>
${LIST(HG, '他大学と併願できる入試がある大学')}
<p>くわしくは → <a href="/heigan">併願できる総合型選抜</a></p>
</section>

<section class="ch" id="eiken">${NO('04', '')}<h2>英検は、何級あればいい？</h2>
${BIG(E2.n, '大学', '英検2級か、それより低い基準で出せる入試がある大学')}
<p>英語の検定を出願の条件にする入試のうち、2級以下で届くものがある大学です（準2級や、2級に近いCSEスコアの基準も含みます）。国公立が${E2.pub[0]}、私立が${E2.pri[0]}でした。</p>
<p>準1級が基準の入試がある大学は<b>${E1.n}大学</b>。<mark>準1級がないと何も出せない、というわけではありません</mark>。そもそも英語の検定を条件にしない入試もあります。</p>
${LIST(E2, '英検2級以下の基準の入試がある大学')}
${LIST(E1, '準1級の基準の入試がある大学')}
<p>くわしくは → <a href="/eiken">総合型選抜の英検の基準一覧</a></p>
</section>

<section class="ch" id="senko">${NO('05', '')}<h2>面接は、どこでもある？</h2>
${BIG(pc([MS.n, MS.of]).replace('%', ''), '%', `選考方法を確かめられた${MS.of}大学のうち、面接のある入試がある大学（${MS.n}大学）`)}
<p>面接は、ほとんどの大学で避けて通れません。<mark>どこを受けるにしても、面接の準備はむだになりません</mark>。</p>
<p>反対に、選考の全部を確かめられた${SN.of}大学のうち<b>${SN.n}大学</b>には、小論文も事前課題もない入試がありました。当日の試験が面接だけの入試がある大学は<b>${MD.n}大学</b>です。</p>
${LIST(SN, '小論文も事前課題もない入試がある大学')}
${LIST(MD, '当日の試験が面接だけの入試がある大学')}
<p>くわしくは → <a href="/joken/shoronbun-nashi">小論文なしの総合型選抜</a>・<a href="/joken/mensetsu-dake">面接だけの総合型選抜</a></p>
</section>

<section class="ch" id="bairitsu">${NO('06', '')}<h2>倍率は、どのくらい？</h2>
${BIG(BR.med, '倍', `${BR.univ}大学・${BR.n}入試の、大学全体の倍率の真ん中の値（中央値）`)}
<p>${BR.n}の入試を倍率の低い順に並べたとき、ちょうど真ん中が${BR.med}倍でした。国公立は<b>${BR.pub.toFixed(1)}倍</b>（${BR.npub}入試）、私立は<b>${BR.pri.toFixed(1)}倍</b>（${BR.npri}入試）です。</p>
${IQ(T3(['倍率', '入試の数', '割合'], ['2倍未満', '2倍台', '3倍台', '4倍以上'].map((t, i) => ['', t, `${BR.bands[i]}入試`, pc([BR.bands[i], BR.n])])), '総合型選抜・推薦の倍率の分布', `${BR.univ}大学・${BR.n}入試の、大学全体の倍率を数えた結果です。日本の全部の大学ではありません。`)}
<p><mark>${BR.n}のうち${under3[0]}が3倍未満</mark>です。ただ、倍率が低い入試は、評定や活動の条件が厳しくて出せる人が少ないこともあります。倍率だけで「受かりやすい」とは言えません。</p>
<p>ひとつずつの倍率は → <a href="/bairitsu">総合型選抜の倍率一覧</a></p>
</section>

<section class="ch" id="zennen">${NO('07', '')}<h2>前の年より、難しくなった？</h2>
${BIG(NH.up, '入試', `前の年と比べられた${NH.n}の入試・学科のうち、倍率が上がった数（${pc([NH.up, NH.n])}）`)}
<p>下がったのは${NH.down}、同じだったのは${NH.same}。<mark>上がったところのほうが多い</mark>結果です。ただし、2年分の人数が公式に出ていて、両方の年とも50人以上が受けた入試・学科に限った数字で、大学も${NH.by.length}校にかたよっています。</p>
<div class="th"><h3>上がり方が大きかった入試・学科</h3>${IQ(MOVE(NH.tup.slice(0, 6)), '倍率の上がり方が大きかった入試・学科', `2年分の人数が公式に出ていて、両方の年とも50人以上が受けた${NH.n}入試・学科（${NH.by.length}大学）の中での結果です。`)}</div>
<div class="th"><h3>下がり方が大きかった入試・学科</h3>${IQ(MOVE(NH.tdn.slice(0, 6)), '倍率の下がり方が大きかった入試・学科', `2年分の人数が公式に出ていて、両方の年とも50人以上が受けた${NH.n}入試・学科（${NH.by.length}大学）の中での結果です。`)}</div>
<p>大きく動いた入試は、次の年に反対へ動くこともあります。前の年の倍率を見て志望校を決めるのは、おすすめしません。</p>
<div class="faq jl"><details><summary>大学ごとの内訳（${NH.by.length}大学）</summary>${T3(['大学', '比べた数', '上がった', '下がった', '同じ'], NH.by.map(([u, n, a, b]) => ['', u, String(n), String(a), String(b), String(n - a - b)]))}</details></div>
</section>

<section class="ch" id="shirabe">${NO('08', '')}<h2>どうやって数えた？</h2>
<ul class="pts">
<li><b>数えた大学</b>：このサイトに大学別ページがある${ALL.univ}大学（国公立${ALL.pub}・私立${ALL.pri}）。日本の全部の大学ではありません。</li>
<li><b>もとの資料</b>：各大学が公開している2027年度入試の募集要項と、入試結果。${AT}までに確かめた内容です。</li>
<li><b>数え方</b>：学部ごとにページが分かれている大学も、1大学として数えました。条件に合う入試が大学の中にひとつでもあれば「ある」としています。</li>
<li><b>わからない大学</b>：要項で確かめられなかった大学は、その項目の分母から外しました。項目ごとに分母が違うのは、このためです。</li>
<li><b>「少なくとも」</b>：載っていない大学に「ない」とは言えません。まだ確かめていない学部や方式があるからです。</li>
<li><b>倍率</b>：多くは2026年度入試の結果で、一部は2027年度入試です。志願者÷合格者と、受験者÷合格者の両方が混ざっています（大学が公表している人数に合わせたため）。1人が何回も出せる公募推薦では、のべ人数の倍率です。募集人員に対する倍率しか出していない大学は、数えていません。</li>
</ul>
<p>間違いを見つけたら、<a href="https://lin.ee/QtevyPN" target="_blank" rel="noopener">LINE</a>で教えてください。確かめて直します。</p>
</section>

<section class="ch" id="inyo">${NO('09', '')}<h2>数字を使いたい人へ</h2>
<p>レポート、記事、SNS、授業の資料に、このページの数字を使えます。事前の連絡はいりません。出典に、次の一文を入れてください。</p>
<p class="jq">総合型選抜9年選手「${NAME_}」（年内入試攻略まるごとゼミ、${AT}）${URL_}</p>
<p>章ごとのURLもあります。たとえば倍率の章は <b>nennainyushi.com/jittai#bairitsu</b> です。数字は毎年この場所で更新するので、年度と時点も一緒に書くと正確です。</p>
<p>表の下の「この表を引用する」を押すと、出典の入った画像と、リンクつきの文をコピーできます。調査のおもな結果は、ここから1枚にまとめて持っていけます。</p>
<div data-iq="${NAME_} おもな結果" data-iqj data-iqn="このサイトに大学別ページがある${ALL.univ}大学の要項と入試結果を数えた結果です。日本の全部の大学ではありません。"></div>
${SHELF('あわせて読む', ['/nanido', '/bairitsu', '/hyotei-nashi', '/heigan', '/eiken', '/henko-2028'])}
</section>`,
    FAQ, gift: '志望校の総合型選抜',
    src: [], note: '' });
  // 出典は大学別ページに1校ずつある。ここには共通の決まり（文科省の実施要項）だけを置く
  out['jittai.html'] = out['jittai.html'].replace(/<section class="srcs"[\s\S]*?<\/section>/, SRCS([], `それぞれの大学の募集要項・入試結果へのリンクは、大学別ページのいちばん下にあります。このページの数字は、その内容をこのサイトが数えたものです（${AT}時点）。大学の公式の集計ではありません。出願の前には、必ずその年度の募集要項を確認してください。`))
    .replace('"@graph":[', '"@graph":[' + JSON.stringify({ '@type': 'Dataset', '@id': URL_ + '#data', name: NAME_, description: `総合型選抜・学校推薦型選抜の評定の条件、共通テストの有無、併願、英語の検定、選考方法、倍率を、国公立${ALL.pub}・私立${ALL.pri}の計${ALL.univ}大学の公式資料から数えた調査。${AT}時点。`, url: URL_, inLanguage: 'ja', creator: AUTHOR, publisher: PUB, datePublished: DATE, dateModified: MOD, isAccessibleForFree: true, license: URL_ + '#inyo', spatialCoverage: '日本', variableMeasured: ['評定平均の条件がない入試がある大学の数', '共通テストなしで受けられる入試がある国公立大学の数', '他大学と併願できる入試がある大学の数', '英語の検定の基準', '面接・小論文の有無', '倍率の中央値', '倍率の前年比較'] }) + ',');
}

/* ================= 総合型選抜・学校推薦型選抜の難易度ランキング（2026-12-24）： /nanido =================
   点数と順位は hub/nanido.json から（python3 hub/nanido.py で作り直す。元データは hub/nanido.txt）。並べ替えは daigaku/nanido.js。 */
{
  const J = JSON.parse(fs.readFileSync(path.join(__dirname, 'nanido.json'), 'utf8'));
  const R = J.rows, M = J.max, DATE = '2026-12-24', FIRST = 30;
  const PUBLIC = /^(東京|京都|一橋|名古屋|大阪|神戸|東北|九州|北海道|筑波|横浜国立|お茶の水女子|奈良女子|横浜市立|国際教養|東京学芸|東京都立|東京外国語|福井|福井県立|岐阜|群馬|信州|金沢|京都工芸繊維|富山|岡山|電気通信|茨城|福島|愛知県立|京都教育|兵庫教育|岩手県立|静岡|静岡文化芸術|北九州市立)大学/;
  const pt = v => Number(v).toFixed(1).replace(/\.0$/, '');
  const nm = r => `${r.u.replace(/（.*）$/, '')} ${r.n}`;
  const T3 = (cols, rows) => TBL(cols, rows).replace('class="stk"', 'class="ntb"');
  const byR = [...R].sort((x, y) => y.a / y.b - x.a / x.b);
  const topR = byR[0], first = R[0], BUN = R.filter(r => r.f !== '理'), RI = R.filter(r => r.f !== '文'), hit = R.find(r => r.u === '一橋大学');
  const TYPE = r => r.t === '推' ? '推薦' : '総合型', AB = { 志: ['志願', '合格'], 受: ['受験', '合格'], 入: ['志願', '入学'] };
  const TIER = i => i < 3 ? `top t${i + 1}` : i < 10 ? 'ten' : i >= FIRST ? 'more' : '';
  const row = (r, i) => `<li class="${TIER(i)}" data-t="${r.total}" data-r="${(r.a / r.b).toFixed(3)}" data-b="${r.p.bairitsu}" data-j="${r.p.joken}" data-s="${r.p.senko}" data-g="${r.p.gun}" data-k="${PUBLIC.test(r.u) ? 'pub' : 'pri'}" data-y="${r.t === '推' ? 'sui' : 'sou'}" data-f="${{ 文: 'bun', 理: 'ri', 両: 'bun ri' }[r.f]}"><details><summary><span class="rk"><b>${r.rank}</b>位</span><span class="nm"><small>${r.u}</small><strong>${r.n.split(' ').map(w => `<i>${w}</i>`).join(' ')}</strong><em><span class="ty">${TYPE(r)}</span>倍率${r.r}倍</em></span><span class="pt"><b>${pt(r.total)}</b>点</span><span class="why">${r.x}</span></summary>
<div class="dt"><p class="x">${r.x}</p><dl><div><dt>倍率</dt><dd>${pt(r.p.bairitsu)}<small>/${M.bairitsu}</small></dd></div><div><dt>出願条件</dt><dd>${pt(r.p.joken)}<small>/${M.joken}</small></dd></div><div><dt>選考</dt><dd>${pt(r.p.senko)}<small>/${M.senko}</small></dd></div><div><dt>学力帯</dt><dd>${pt(r.p.gun)}<small>/${M.gun}</small></dd></div></dl>
<p class="s">${r.y}年度${/〜/.test(r.y) ? 'の合計' : ''} ${AB[r.kind][0]}${r.a.toLocaleString('en-US')}人→${AB[r.kind][1]}${r.b.toLocaleString('en-US')}人${r.kind === '入' ? '（大学が合格者数を出していないため、入学者数で計算）' : ''}${r.b < 5 ? '。人数が少なく、1人の差で倍率が大きく動きます' : ''}</p><a class="go" href="/daigaku/${r.s}">${r.u.replace(/（.*）$/, '')}のページを見る</a><button type="button" class="nzc-b">この順位を画像にする</button></div></details></li>`;
  // 「自分の大学をさがす」：読みと略称は daigaku/list.js から。ランキングに無い大学も、大学別ページへ案内する
  const NU = (() => {
    const L = JSON.parse(fs.readFileSync(path.join(__dirname, '../daigaku/list.js'), 'utf8').match(/window\.NZ_DG=(\[.*\]);?\s*$/s)[1]), U = new Map();
    // 学部のページの略称（「日藝」「SFC」など）も、その大学の読みに足す
    L.forEach(d => { const u = d.u.replace(/（.*）$/, ''), o = U.get(u) || [d.s, new Set()]; [d.y, ...String(d.k || '').split(/\s+/)].forEach(w => w && o[1].add(w)); U.set(u, o); });
    return [...U].filter(([u]) => /大学|大學/.test(u)).map(([u, [s, w]]) => [u, s, [...w].join(' ')]);
  })();
  const GRAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .5 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;
  const css = `<style>
.ch#ranking{margin-top:44px}
.ns{display:flex;flex-wrap:wrap;gap:6px;margin-top:16px}.ns button{font:inherit;font-size:.8rem;font-weight:700;line-height:1.4;padding:10px 11px;border:0;border-radius:999px;background:rgba(255,255,255,.75);box-shadow:inset 0 0 0 1px var(--line);color:var(--ink);cursor:pointer}.ns button[aria-pressed=true]{background:var(--mk);box-shadow:none}.ns+.ns{margin-top:8px}.ns#nbunri button{padding:14px 6px;font-size:1.05rem}.ns.big{gap:0;padding:4px;border-radius:999px;background:rgba(255,255,255,.75);box-shadow:inset 0 0 0 1px var(--line)}.ns.big button{flex:1;padding:12px 6px;font-size:.95rem;background:none;box-shadow:none}.ns.big button[aria-pressed=true]{background:var(--mk)}
.nl{list-style:none;margin:22px 0 0;padding:0}.nl:not(.all) .more{display:none}.nl li[hidden]{display:none}
.nl li{border-bottom:1px solid var(--line)}
.nl summary{list-style:none;cursor:pointer;display:grid;grid-template-columns:3.7rem 1fr auto;column-gap:10px;align-items:center;padding:16px 0}.nl summary::-webkit-details-marker{display:none}
.nl .rk{font-family:var(--min);font-weight:800;font-size:.76rem;white-space:nowrap}.nl .rk b{font-size:1.7rem;line-height:1;letter-spacing:-.03em;margin-right:.06em;font-variant-numeric:lining-nums}
.nl .nm small{display:block;font-size:.78rem;font-weight:500;color:var(--sub)}.nl .nm strong{display:block;font-size:.96rem;font-weight:700;line-height:1.5}.nl .nm em{display:block;font-style:normal;font-size:.78rem;color:var(--sub)}
.nl .pt{font-size:.76rem;white-space:nowrap}.nl .pt b{font-family:var(--min);font-size:1.3rem;font-weight:800;margin-right:.1em;font-variant-numeric:lining-nums}
.nl .ty{display:inline-block;margin-right:.7em;padding:0 .6em;border:1px solid currentColor;border-radius:999px;font-size:.92em;line-height:1.55}
.nl .nm i{font-style:normal;display:inline-block}.nl .why{display:none}
.nl .ten summary{grid-template-columns:4.7rem 1fr auto;padding:22px 0}.nl .ten .rk b{font-size:3.1rem}.nl .ten .nm strong{font-family:var(--min);font-weight:800;font-size:1.1rem}.nl .ten .pt b{font-size:1.6rem}
.nl .top{position:relative;overflow:hidden;isolation:isolate;border:0;border-radius:22px;color:#fff;margin-bottom:14px;box-shadow:0 14px 30px -16px rgba(30,20,60,.45)}
.nl .top::after{content:"";position:absolute;inset:0;z-index:-1;background:${GRAIN};mix-blend-mode:overlay;opacity:.8}
.nl .t1{background:radial-gradient(circle at 12% 8%,#f08a2c 0,transparent 46%),radial-gradient(circle at 92% 88%,#8a2fc4 0,transparent 52%),#d8345f}
.nl .t2{background:radial-gradient(circle at 10% 10%,#2f7fd8 0,transparent 48%),radial-gradient(circle at 92% 90%,#b0398f 0,transparent 50%),#5138c4}
.nl .t3{background:radial-gradient(circle at 10% 10%,#23906f 0,transparent 48%),radial-gradient(circle at 92% 90%,#4a49c9 0,transparent 52%),#157a86}
.nl .top summary{grid-template-columns:auto 1fr;column-gap:18px;align-items:end;padding:20px 22px 22px;text-shadow:0 1px 14px rgba(20,10,50,.35)}
.nl .top .rk{font-size:1.15rem}.nl .top .rk b{font-size:5.4rem;line-height:.86}.nl .t1 .rk{font-size:1.5rem}.nl .t1 .rk b{font-size:9rem}
.nl .top .pt{justify-self:end;font-size:1rem;font-weight:700}.nl .top .pt b{font-size:2.3rem;line-height:1}.nl .t1 .pt b{font-size:3.1rem}
.nl .top .nm{grid-column:1/-1;grid-row:2;margin-top:16px}.nl .top .nm small{font-size:.98rem;font-weight:700;color:#fff}.nl .top .nm strong{font-family:var(--min);font-weight:800;font-size:1.35rem;line-height:1.45}.nl .t1 .nm strong{font-size:1.75rem}.nl .top .nm em{font-size:.9rem;font-weight:700;color:#fff;margin-top:4px}
.nl .top .why{display:block;grid-column:1/-1;grid-row:3;margin-top:6px;font-size:.86rem;line-height:1.7}
.nl .dt{padding:0 0 20px;font-size:.9rem}.nl .dt p{margin:0;line-height:1.8}.nl .dt dl{display:grid;grid-template-columns:repeat(4,auto);justify-content:space-between;gap:6px;margin:12px 0}.nl .dt dt{font-size:.74rem;color:var(--sub)}.nl .dt dd{margin:0;font-family:var(--min);font-weight:800;font-size:1.15rem;font-variant-numeric:lining-nums}.nl .dt dd small{font-size:.62em;font-weight:500}.nl .dt .s{font-size:.8rem;color:var(--sub)}
.nl .top .dt{padding:0 22px 22px}.nl .top .dt .x{display:none}.nl .top .dt dl{margin-top:0;padding-top:14px;border-top:1px solid rgba(255,255,255,.5)}.nl .top .dt dt,.nl .top .dt .s{color:#fff}
.nq{margin-top:20px}.nq label{display:block;font-weight:700;font-size:.92rem}.nq .bx{display:flex;align-items:center;gap:8px;margin-top:8px;padding:0 8px 0 18px;border-radius:999px;background:#fff;box-shadow:inset 0 0 0 1.5px var(--ink)}.nq .bx:focus-within{box-shadow:inset 0 0 0 2.5px var(--ink)}
.nq input{flex:1;min-width:0;border:0;outline:0;background:none;font:inherit;font-size:16px;padding:14px 0;color:var(--ink)}.nq input::-webkit-search-cancel-button{display:none}
.nq button{flex:none;width:34px;height:34px;border:0;border-radius:50%;background:#eceae4;color:var(--ink);font:inherit;font-size:1rem;line-height:1;cursor:pointer}.nq button[hidden]{display:none}
.nq p{margin:14px 0 0;font-size:.92rem;line-height:1.8}.nq p:empty{display:none}.nq p b{font-family:var(--min);font-weight:800;font-size:1.5rem;margin:0 .08em}
.nl.fd{margin-top:14px}.nl.fd .more{display:block}
.nl .go{display:block;margin-top:16px;padding:14px 18px;border-radius:999px;background:var(--ink);color:#fff;font-weight:700;font-size:.96rem;line-height:1.5;text-align:center;text-decoration:none;text-shadow:none}.nl .top .go{background:#fff;color:var(--ink);--nz-e:rgba(20,10,50,.45)}
.nl .nzc-b{margin-top:14px}
.nm-b{display:block;width:100%;margin-top:20px;padding:15px;border:0;border-radius:999px;background:rgba(255,255,255,.75);box-shadow:inset 0 0 0 1px var(--line);font:inherit;font-weight:700;color:var(--ink);cursor:pointer}.nm-b[hidden]{display:none}
.ntb th,.ntb td{white-space:normal}
</style>`;
  const FAQ = [
    ['総合型選抜や推薦で、いちばん難しい入試はどこですか？', `このランキングでは${nm(first)}（${TYPE(first)}）が${pt(first.total)}点で1位です。倍率${first.r}倍に加えて、${first.x.replace(/。/g, '、')}がそろうためです。総合型選抜だけなら${nm(R.find(r => r.t === '総'))}が1位です。倍率だけなら${nm(topR)}の${topR.r}倍（志願${topR.a}人→合格${topR.b}人）がいちばん高い数字でした。`],
    ['これは公式の難易度や偏差値ですか？', 'いいえ。大学や予備校が出している数字ではなく、このサイトが公式の人数と募集要項をもとに計算した目安です。総合型選抜や推薦は、一人ひとりの活動や志望理由も見て決まるので、点数が高い入試でも合う人には受かりやすく、低い入試でも準備がなければ落ちます。'],
    ['倍率が2倍台の一橋大学が、上のほうにあるのはなぜですか？', `一橋大学の学校推薦型選抜は、出願に英検1級・IELTS 6.5などの資格が要り、そのうえで共通テスト・小論文・面接があるからです。出願できる人が限られるので、倍率は低く見えます。このランキングでは${nm(hit)}が${pt(hit.total)}点で${hit.rank}位です。`],
    ['早稲田大学の地域探究・貢献入試や、私立の公募推薦がないのはなぜですか？', '学部・方式ごとの志願者数と合格者数、または出願条件のどちらかを確かめられなかった入試は、推測で埋めずに外しています。学校推薦型選抜は国公立が中心で、私立の公募推薦は、合格したら必ず入学する専願の入試から入れています。'],
    ['点数が低い入試は、受かりやすいのですか？', 'そうとは限りません。点数は同じ物差しで並べるためのものです。総合型選抜の合格率は「総合型選抜で受かりやすい大学は？」のページで、受かりやすい入試の条件と一緒にまとめています。'],
    ['文系と理系は、どう分けていますか？', `学部の系統で分けました。医・歯・薬・看護・農も理系に入れています。文理をまたぐ学部と、体育・芸術・教員養成の${R.filter(r => r.f === '両').length}入試は、文系と理系の両方に出ます。文系の1位は${nm(BUN[0])}（${TYPE(BUN[0])}）、理系の1位は${nm(RI[0])}（${TYPE(RI[0])}）です。`],
  ];
  // ランキングは表紙のすぐ下に置く（PAGE4 の要点・目次より先）
  const RANK = `${css}
<section class="ch" id="ranking"><h2>いちばん難しい入試は？</h2>
<p>学部・学科・方式ごとの順位です。文系と理系を分けて、それぞれの中の順位も見られます。押すと点数の内訳が開きます。</p>
<div class="ns big" id="nbunri" role="group" aria-label="文系・理系"><button type="button" data-f="" aria-pressed="true">すべて</button><button type="button" data-f="bun" aria-pressed="false">文系</button><button type="button" data-f="ri" aria-pressed="false">理系</button></div>
<div class="ns big" id="ntype" role="group" aria-label="入試の種類"><button type="button" data-y="" aria-pressed="true">総合型＋推薦</button><button type="button" data-y="sou" aria-pressed="false">総合型</button><button type="button" data-y="sui" aria-pressed="false">推薦</button></div>
<div class="nq" id="nq" role="search"><label for="nqi">自分の大学をさがす</label><div class="bx"><input type="search" id="nqi" placeholder="早稲田、日大、看護 など" autocomplete="off" enterkeyhint="search"><button type="button" id="nqx" aria-label="消す" hidden>×</button></div><p id="nqr" aria-live="polite"></p></div>
<div class="ns" id="nsort" role="group" aria-label="並べ替え"><button type="button" data-o="t" aria-pressed="true">総合</button><button type="button" data-o="n" aria-pressed="false">学力帯なし</button><button type="button" data-o="r" aria-pressed="false">倍率</button><button type="button" data-o="j" aria-pressed="false">出願条件</button><button type="button" data-o="s" aria-pressed="false">選考</button></div>
<div class="ns" id="nkind" role="group" aria-label="国公立・私立"><button type="button" data-k="" aria-pressed="true">国公立＋私立</button><button type="button" data-k="pub" aria-pressed="false">国公立</button><button type="button" data-k="pri" aria-pressed="false">私立</button></div>
<ol class="nl" id="nlist">
${R.map(row).join('\n')}
</ol>
<button type="button" class="nm-b" id="nmore">残りも全部見る</button>
<button type="button" class="iq-b" id="niq">この順位表を引用する</button>
<script>window.NZ_NU=${JSON.stringify(NU)}</script>
<script src="/share-card.js?v=s1" defer></script>
<script src="/inyo.js?v=i3" defer></script>
<script src="/daigaku/nanido.js?v=n9" defer></script>
</section>`;
  PAGE4({ url: '/nanido', H: `総合型選抜・推薦の難易度ランキング｜倍率・出願条件・選考で${J.univ}大学${J.n}入試を点数に`, card: '総合型選抜・推薦の難易度ランキング', crumb: '難易度ランキング',
    desc: `総合型選抜と学校推薦型選抜（公募）の難易度を、倍率だけでなく出願条件（評定・英検・実績）、選考の重さ、大学の学力帯の4つで点数にしたランキング。${J.univ}大学${J.n}入試を学部・方式ごとに比べ、文系・理系で分けたり、倍率順や出願条件の厳しい順に並べ替えたりできます。`,
    kicker: '独自調査', sub: '倍率だけでは、見えない。', theme: '#c93f6b', colors: ['#e85a8c', '#ffc07a', '#8f6bff', '#5fe0c8'], date: DATE, mext: false,
    yr: '倍率は2026・2027年度、条件は2027年度', about: ['総合型選抜', '学校推薦型選抜', '倍率', '出願資格'],
    lead: `倍率が高い入試と、難しい入試は同じではありません。<b>倍率・出願条件・選考・学力帯</b>を点数にして、${J.univ}大学${J.n}入試に順位をつけました（総合型${J.sou}、国公立を中心にした学校推薦型${J.sui}）。<mark>1位は${nm(first)}の${TYPE(first)}</mark>、総合型選抜だけなら${nm(R.find(r => r.t === '総'))}が1位です。`,
    sum: [
      `1位は<mark>${nm(first)}の${TYPE(first)}（${pt(first.total)}点）</mark>。倍率${first.r}倍に、評定4.3以上・共通テスト・小論文・面接が重なる。`,
      `文系だけで見ると、1位は<b>${nm(BUN[0])}（${pt(BUN[0].total)}点）</b>。理系は医学科が上に並ぶ。`,
      `一橋は倍率2倍台でも、いちばん上の学部が${hit.rank}位（文系では${BUN.indexOf(hit) + 1}位）。<mark>英検1級などを持っていないと、そもそも出願できない</mark>から。`,
      `倍率がいちばん高いのは${nm(topR)}の${topR.r}倍。<b>条件や選考も入れると${topR.rank}位</b>。`,
      '公式の難易度や偏差値ではなく、<b>このサイトが計算した目安</b>。点数のつけ方は全部このページに書いた。',
    ],
    toc: [['tsukekata', '点数のつけ方'], ['yomikata', '読むときの注意'], ['nai', '入れていない入試'], ['faq', 'よくある質問']],
    body: `<section class="ch" id="tsukekata">${NO('01', '')}<h2>点数は、どうつけた？</h2>
<p class="lead">100点満点です。どの入試も同じ決まりで計算し、手で順位を動かしてはいません。同じ点なら、倍率の高いほうを上にしました。</p>
${T3(['見るものと満点', '点のつけ方'], [
  ['', `倍率<br>${M.bairitsu}点`, '1倍で0点、10倍以上で満点。2倍が4倍になるときと、4倍が8倍になるときで、同じだけ点が増えるようにした'],
  ['', `出願条件<br>${M.joken}点`, '評定は4.3以上で11点、4.0で9点、3.8で7点、3.5で5点、3.0で2点。英語は準1級くらいで8点、2級の上のほうで6点、2級で4点、準2級か基準なしの提出で1点。1級・IELTS 6.5くらいは11点。活動の実績が必ず要るなら3点。校長の推薦で1校から出せる人数に上限があるなら3点（校内でも選ばれるため）。足して22点を超えたら22点'],
  ['', `選考の重さ<br>${M.senko}点`, '共通テスト8点、学力・筆記の試験5点、小論文4点、面接・プレゼン・討論・実技は3点ずつ、出願時の長い課題2点。足して15点を超えたら15点'],
  ['', `大学の学力帯<br>${M.gun}点`, '東大・京大・一橋と医学科25点、旧帝大・早慶・ICUなど20点、筑波・横国・お茶の水・MARCH・関関同立など15点、ほかの国公立・成城・日本女子など10点、日東駒専・神奈川・順天堂など5点'],
])}
<p>ほかの条件でも代えられるとき、「望ましい」と書いてあるとき、一部の型だけの条件のときは、その条件の点を半分にしました。</p>
<p><mark>学力帯は、よく使われる大学群をもとにこのサイトが決めた目安</mark>です。公式の数字ではありません。これを入れない順位は、ランキングの上の「学力帯なし」で見られます。</p>
</section>

<section class="ch" id="yomikata">${NO('02', '')}<h2>読むときに、<br>気をつけること。</h2>
<ul class="pts">
<li><b>数点の差は、ほぼ同じ</b>：配点を少し変えれば入れ替わります。</li>
<li><b>人数の少ない入試は動きやすい</b>：志願20人未満の入試は外しました。一橋の経済・法と東大の経済・文・教育・医学科は、1年の志願が20人に届かないので、直近3年分を足して計算しました。それでも合格者が数人の入試は、来年の倍率が大きく変わります。</li>
<li><b>年度がそろっていない</b>：倍率は公表されている新しい結果（2026年度か2027年度）、出願条件は2027年度の要項です。</li>
<li><b>倍率の割り方がそろっていない</b>：志願者で割るか、受験者で割るかは、大学が公表した人数に合わせました。大阪大と東京外大は合格者数を出していないので、入学者数で割っています（どちらも、合格したら必ず入学する入試です）。</li>
<li><b>推薦は、出願する人がもともとしぼられている</b>：校長の推薦や評定の条件があるので、倍率が低くてもやさしいとは限りません。</li>
<li><b>活動や志望理由の深さは、点数にできない</b>：いちばん差がつくところですが、数字では比べられません。</li>
</ul>
<p>倍率の数え方の違いは → <a href="/bairitsu">総合型選抜の倍率一覧</a>。合格率の高い入試を知りたい人は → <a href="/ukariyasui">総合型選抜で受かりやすい大学は？</a></p>
</section>

<section class="ch" id="nai">${NO('03', '')}<h2>入れていない入試。</h2>
<p class="lead">ここにないからといって、やさしいわけではありません。<mark>数字か条件を確かめられない入試は、推測で点をつけずに外しました</mark>。</p>
<ul class="pts">
<li><b>併願できる私立の公募推薦</b>：近畿・京都産業・神戸学院・奈良や、名城の併願など。同じ人が何日も、いくつもの方式に出せるので、人数がのべになり、倍率を同じ物差しで比べられません。福岡と名城は、専願の入試だけを入れました。大阪歯科の推薦は、専願と併願の人数が分けて公表されていないので外しました。</li>
<li><b>人数を公表していない大学</b>：日本国際学園・静岡産業・関東学園は、志願者と合格者の人数を、大学の公式の資料で年度まで確かめられませんでした。</li>
<li><b>指定校推薦</b>：出せる高校が決まっているので入れません。→ <a href="/kokuritsu-suisen-bairitsu">国公立大学の推薦の倍率一覧</a></li>
<li><b>データが足りない大学</b>：立教・上智・法政・学習院・専修・成蹊・武蔵・東京女子・芝浦工業・千葉・大阪公立・兵庫県立・都留文科・京都女子など。学部や方式ごとの人数、または出願条件を確かめられていません。</li>
<li><b>一部の学部だけ外した大学</b>：早稲田（社会科学・スポーツ科学など）、横浜国立の総合型（教育学部以外）、駒澤、國學院、同志社の神学部など。福岡の法・医・薬、信州の医学科、北九州市立の経済などは、評定の条件を1つに決められないか、確かめられていません。一橋のソーシャル・データサイエンス学部、東大の薬学部、京大の建築・電気電子は、志願の人数が少ないため外しました。</li>
<li><b>学力テストの点だけで決まる方式</b>：東洋の基礎学力テスト型、神奈川の適性検査型、関西福祉の総合型9月期・10月期など。一般選抜に近いので分けました。</li>
<li><b>女子枠・地域枠</b>：対象が限られるため入れていません（京大の工学部は、女性枠を含む人数しか公表されていません）。</li>
</ul>
<p>数字がそろった入試から足していきます。</p>
${SHELF('あわせて読む', ['/bairitsu', '/ukariyasui', '/jittai', '/hyotei-nashi', '/eiken'])}
</section>`,
    FAQ, gift: '志望校の総合型選抜・推薦',
    src: [], note: '' });
  out['nanido.html'] = out['nanido.html'].replace('<section class="flow"', () => RANK + '\n\n<section class="flow"');
  out['nanido.html'] = out['nanido.html'].replace(/<section class="srcs"[\s\S]*?<\/section>/, SRCS([], 'それぞれの大学の募集要項・入試結果へのリンクは、大学別ページのいちばん下にあります。人数は大学が公表したもので、倍率と点数はこのサイトが計算しました（2026年12月時点）。出願の前には、必ずその年度の募集要項を確認してください。'));
  /* ---- 穴場ランキング（2026-12-31）： /anaba ----
     難易度ランキングのうち、学力帯が15点以上（難関・有名大）で、倍率が2.0倍以下（小数第2位を四捨五入）の入試だけ。
     穴場点 = 倍率・出願条件・選考の点（満点75）を100点満点に直して、裏返したもの。学力帯は足さない。手で順位は動かさない。
     nanido.txt を変えて対象が変わったら、下の WHO に1行足す（無いと止まる）。並べ替えは daigaku/anaba.js */
  {
    const WHO = {
      '関西学院大学|文学部 探究評価型': ['探究の成果を、発表したことがある人', '「探究を発表した実績」がないと出せません。ここで人がしぼられます。募集は10名ですが、2026年度は15人が合格しました。第一志望で、合格したら入学する人だけの入試です。'],
      '立命館大学|文学部 国際方式': ['英検2級くらいの英語か、ほかの外国語の資格がある人', '学域で差があります。国際文化学域は45人中35人が合格、東アジア研究学域は33人中10人でした。求められる資格も学域ごとにちがいます。'],
      '筑波大学|知識情報・図書館学類': ['評定4.0以上で、情報や本のしくみに関心がある人', '情報と図書館を一緒に学ぶ学類です。1つの高校から出せる人数に上限はありません。募集は2026年度の40名から、2027年度は32名に減りました。'],
      '立命館大学|理工学部 理工セミナー方式': ['数学・理科・英語の評定が3.0以上で、理系の講義が好きな人', 'セミナーを受けて、その内容の筆記で選ばれます。決まった科目を履修していることも条件です。1つの学科の募集は数名ずつです。'],
      '立命館大学|文学部 人文学プロポーズ方式': ['評定や英検に自信はないが、調べてきたテーマがある人', '出願の条件が軽いかわりに、自分のテーマの発表が中心です。学域で差が大きく、言語コミュニケーション学域は15人中3人の合格でした。'],
      '名古屋大学|医学部 保健学科': ['共通テストの勉強を続けながら、看護や医療の専門職をめざす人', '共通テストが6教科8科目あります。出せるのは、専攻ごとに1校2人までです。看護・放射線・検査・理学療法・作業療法の5専攻の合計の数字です。'],
      '横浜国立大学|理工学部 化学・生命系学科': ['評定4.0以上で、共通テストも受ける化学・生物好きの人', '推薦ですが、共通テストの指定科目を全部受ける必要があります。理科を2科目以上履修していることも条件です。'],
      '筑波大学|体育専門学群': ['全国大会に出るレベルの競技成績がある人', '出せる人がそもそも少ない入試です。全国大会16位以内などが目安で、小論文・面接に実技もあります。1校4人までです。'],
      '筑波大学|日本語・日本文化学類': ['評定4.3以上で、日本語や日本文化を外から見てみたい人', '募集は14名です。評定の条件を満たす人だけの中での倍率なので、数字ほどやさしくはありません。'],
      '同志社大学|法学部 法律学科 自己推薦': ['評定4.0以上と英検準1級の、両方を持っている人', '19入試の中でいちばん低い倍率です。ただし条件がそろう人が少ないだけで、出願のしやすさでは下のほうです。英検のほかにTOEIC 700やIELTS 6.0なども使えます。'],
      '筑波大学|障害科学類': ['評定4.3以上で、特別支援教育や福祉を学びたい人', '募集は11名です。小論文に英文を読む問題があります。人数が少ないので、倍率は年で動きます。'],
      '同志社大学|法学部 政治学科 自己推薦': ['評定4.0以上と英検準1級で、政治を学びたい人', '条件は法律学科と同じです。2027年度の募集は5名と少なく、志願者が数人増えるだけで倍率が変わります。'],
      '九州大学|共創学部': ['高校で1人だけの推薦枠を取れて、発表が得意な人', '1つの高校から1人しか出せません。校内で選ばれることが、最初の関門です。共通テストもあります。'],
      '横浜国立大学|理工学部 電子情報システムEP': ['評定4.0以上で、数学Ⅲと理科2科目を履修している人', '1校4人までです。女子枠は共通テストのかわりに口頭試問があります。'],
      '一橋大学|法学部': ['英検1級やIELTS 6.5などを、もう持っている人', '資格がないと出願できません。志願は年に10〜17人です。共通テストと90分の小論文もあり、受かったあとではなく出す前がいちばん難しい入試です。'],
      '一橋大学|経済学部': ['英検1級くらいの英語か、数学オリンピックなどの成績がある人', '法学部と同じく、資格で人がしぼられます。小論文は750点中300点と、いちばん重い科目です。'],
      '東京大学|法学部': ['学年の上位約5%で、共通テスト8割をめざせる人', '志願は20人だけでした。出すまでの条件も、共通テストと討論も重く、穴場点では下のほうです。'],
      '東京外国語大学|国際社会学部': ['評定4.3以上と英検準1級くらいで、本を読んで書くのが好きな人', '小論文は、大学が指定した本について書きます。地域ごとの募集で、倍率も地域でちがいます。1校2人までです。'],
      '東京外国語大学|言語文化学部': ['評定4.3以上と英検準1級くらいで、学びたい言語が決まっている人', '入学者は35人で、募集の45人に届いていません。志願者がいなかった言語もあります。1校2人までです。'],
    };
    const TXT = Object.fromEntries(fs.readFileSync(path.join(__dirname, 'nanido.txt'), 'utf8').split('\n').filter(l => l && l[0] !== '#').map(l => l.split('|')).map(l => [l.slice(0, 5).join('|'), l]));
    const MAX = M.bairitsu + M.joken + M.senko;
    const POOL = R.filter(r => r.p.gun >= 15);
    const A = POOL.filter(r => Number(r.r) <= 2).map(r => {
      const raw = TXT[[r.u, r.n, r.t, r.f, r.s].join('|')], w = WHO[r.u + '|' + r.n];
      if (!raw || !w) throw new Error('anaba: WHO か nanido.txt に行がない ' + r.u + '|' + r.n);
      const hy = raw[10], ei = raw[11], sen = raw[13];
      return { ...r, w, ana: Math.round((1 - (r.p.bairitsu + r.p.joken + r.p.senko) / MAX) * 1000) / 10, L: [M.bairitsu - r.p.bairitsu, M.joken - r.p.joken, M.senko - r.p.senko],
        no: [parseFloat(hy) < 4 && 'hy', (ei === '0' || /h$/.test(ei)) && 'ei', !/K/.test(sen) && 'kt'].filter(Boolean) };
    }).sort((x, y) => y.ana - x.ana || x.a / x.b - y.a / y.b);
    if (A.length !== Object.keys(WHO).length) throw new Error('anaba: 対象の数と WHO の数がちがう');
    const n = A.length, un = new Set(A.map(r => r.u)).size, one = A[0], low = [...A].sort((x, y) => x.a / x.b - y.a / y.b)[0], lowRk = A.indexOf(low) + 1;
    const free = A.filter(r => r.no.length === 3), BUNA = A.filter(r => r.f !== '理'), RIA = A.filter(r => r.f !== '文');
    const q1 = r => pt(Math.round(r * 10) / 10);
    const arow = (r, i) => `<li class="${i < 3 ? 'top t' + (i + 1) : i < 10 ? 'ten' : ''}" data-t="${r.ana}" data-r="${(r.a / r.b).toFixed(3)}" data-j="${q1(r.L[1])}" data-s="${q1(r.L[2])}" data-f="${{ 文: 'bun', 理: 'ri', 両: 'bun ri' }[r.f]}" data-n="${r.no.join(' ')}"><details><summary><span class="rk"><b>${i + 1}</b>位</span><span class="nm"><small>${r.u}</small><strong>${r.n.split(' ').map(w => `<i>${w}</i>`).join(' ')}</strong><em><span class="ty">${TYPE(r)}</span>倍率${r.r}倍</em></span><span class="pt"><b>${pt(r.ana)}</b>点</span><span class="why">${r.w[0]}</span></summary>
<div class="dt"><p>${r.w[1]}</p><p class="x2"><b>条件と選考</b>${r.x}</p><dl><div><dt>倍率の低さ</dt><dd>${q1(r.L[0])}<small>/${M.bairitsu}</small></dd></div><div><dt>条件の軽さ</dt><dd>${q1(r.L[1])}<small>/${M.joken}</small></dd></div><div><dt>選考の軽さ</dt><dd>${q1(r.L[2])}<small>/${M.senko}</small></dd></div></dl>
<p class="s">${r.y}年度${/[〜-]/.test(r.y) ? 'の合計' : ''} ${AB[r.kind][0]}${r.a}人→${AB[r.kind][1]}${r.b}人${r.kind === '入' ? '（大学が合格者数を出していないため、入学者数で計算）' : ''}。難易度ランキングでは${R.length}入試中${r.rank}位</p><a class="go" href="/daigaku/${r.s}">${r.u}のページを見る</a><button type="button" class="nzc-b">この順位を画像にする</button></div></details></li>`;
    const acss = css.replace('</style>', `.an .why{display:block;grid-column:2/-1;margin-top:6px;font-size:.84rem;line-height:1.7}.an .top .why{font-size:.95rem;font-weight:700}
.an .dt dl{grid-template-columns:repeat(3,auto)}.an .dt .x2{margin-top:10px;font-size:.84rem;line-height:1.75}.an .dt .x2 b{display:block;font-size:.78rem}
.an-l{margin:18px 0 0;font-size:.84rem;font-weight:700}.an-l+.ns{margin-top:8px}.an-r{margin:16px 0 0;font-size:.9rem}.an-r:empty{display:none}
</style>`).replace('.ch#ranking{', '.ch#ranking{');
    const ANA = `${acss}
<section class="ch" id="ranking"><h2>難関大なのに、<br>倍率2倍以下の入試は？</h2>
<p>点が高いほど、倍率が低く、条件と選考も軽い入試です。押すと、なぜ低いのかと点数の内訳が開きます。</p>
<div class="ns big" id="abunri" role="group" aria-label="文系・理系"><button type="button" data-f="" aria-pressed="true">すべて</button><button type="button" data-f="bun" aria-pressed="false">文系</button><button type="button" data-f="ri" aria-pressed="false">理系</button></div>
<p class="an-l">持っていない条件でしぼる</p>
<div class="ns" id="anasi" role="group" aria-label="持っていない条件でしぼる"><button type="button" data-n="hy" aria-pressed="false">評定4.0がなくても</button><button type="button" data-n="ei" aria-pressed="false">英語の資格なしでも</button><button type="button" data-n="kt" aria-pressed="false">共通テストなし</button></div>
<p class="an-l">並べかえる</p>
<div class="ns" id="asort" role="group" aria-label="並べ替え"><button type="button" data-o="t" aria-pressed="true">穴場点</button><button type="button" data-o="r" aria-pressed="false">倍率が低い</button><button type="button" data-o="j" aria-pressed="false">条件が軽い</button><button type="button" data-o="s" aria-pressed="false">選考が軽い</button></div>
<p class="an-r" id="ares" aria-live="polite"></p>
<ol class="nl an" id="alist">
${A.map(arow).join('\n')}
</ol>
<button type="button" class="iq-b" id="aiq">この順位表を引用する</button>
<p>国公立にしぼって探している人は、<a href="#kokkouritsu">国公立編（倍率1.2倍以下の入試）</a>へ。</p>
<script src="/share-card.js?v=s1" defer></script>
<script src="/inyo.js?v=i3" defer></script>
<script src="/daigaku/anaba.js?v=a1" defer></script>
</section>`;
    /* 国公立編（2026-12-31）：hub/anaba-kk.txt の入試を、上と同じ点数の決まり（hub/nanido.py）で並べる。
       難易度ランキング（nanido.txt）には足していない。足すと /nanido と /joken/gakubu-* の件数も変わるため。
       対象: 国公立・志願（受験）20人以上・倍率1.2倍以下・全国の普通科からも出せる入試 */
    const KSC = { hy: [[4.3, 11], [4, 9], [3.8, 7], [3.5, 5], [3, 2]], ei: { 0: 0, S: 1, J: 1, 2: 4, M: 6, P: 8, 1: 11 }, sen: { K: 8, G: 5, S: 4, M: 3, P: 3, D: 3, T: 3, R: 2 } };
    const KK = fs.readFileSync(path.join(__dirname, 'anaba-kk.txt'), 'utf8').split('\n').filter(l => l && l[0] !== '#').map(l => {
      const [u, n, t, s, a, b, kind, y, hy, ei, ji, sen, x, w0, w1] = l.split('|');
      if (!w1) throw new Error('anaba-kk: 列が足りない ' + l.slice(0, 40));
      const pg = fs.readFileSync(path.join(__dirname, '../daigaku/' + s + '.html'), 'utf8');
      if (!pg.includes(a + '人') && !pg.includes(a + '→')) console.warn('anaba-kk: 大学別ページに人数が見つからない ' + u + n);
      const d1 = v => Math.round(v * 10) / 10, h = KSC.hy.find(([v]) => Number(hy) >= v);
      const p = { bairitsu: d1(Math.min(38, 38 * Math.log10(a / b))), joken: Math.min(22, (h ? h[1] : 0) + KSC.ei[ei] + (ji.includes('J') ? 3 : 0) + (ji.includes('Q') ? 3 : 0)), senko: Math.min(15, [...sen].reduce((q, c) => q + KSC.sen[c], 0)) };
      if (Math.round(a / b * 10) > 12 || a < 20) throw new Error('anaba-kk: 対象の外 ' + u + n);
      return { u, n, t, s, a: +a, b: +b, kind, y, x, w: [w0, w1], r: (Math.round(a / b * 10) / 10).toFixed(1), ana: Math.round((1 - (p.bairitsu + p.joken + p.senko) / MAX) * 1000) / 10, L: [M.bairitsu - p.bairitsu, M.joken - p.joken, M.senko - p.senko] };
    }).sort((x, y) => y.ana - x.ana || x.a / x.b - y.a / y.b);
    const kn = KK.length, kun = new Set(KK.map(r => r.u)).size, k1 = KK[0], kn2 = r => `${r.u.replace('山陽小野田市立', '')} ${r.n}`;
    const krow = (r, i) => `<li class="${i < 3 ? 'top t' + (i + 1) : i < 10 ? 'ten' : ''}"><details><summary><span class="rk"><b>${i + 1}</b>位</span><span class="nm"><small>${r.u}</small><strong>${r.n.split(' ').map(w => `<i>${w}</i>`).join(' ')}</strong><em><span class="ty">${TYPE(r)}</span>倍率${r.r}倍</em></span><span class="pt"><b>${pt(r.ana)}</b>点</span><span class="why">${r.w[0]}</span></summary>
<div class="dt"><p>${r.w[1]}</p><p class="x2"><b>条件と選考</b>${r.x}</p><dl><div><dt>倍率の低さ</dt><dd>${q1(r.L[0])}<small>/${M.bairitsu}</small></dd></div><div><dt>条件の軽さ</dt><dd>${q1(r.L[1])}<small>/${M.joken}</small></dd></div><div><dt>選考の軽さ</dt><dd>${q1(r.L[2])}<small>/${M.senko}</small></dd></div></dl>
<p class="s">${r.y}年度 ${AB[r.kind][0]}${r.a}人→${AB[r.kind][1]}${r.b}人</p><a class="go" href="/daigaku/${r.s}">${r.u}のページを見る</a></div></details></li>`;
    // 1.3〜1.5倍の国立（志願60人以上・2026年度）。順位はつけない
    const KK2 = [
      ['shimane-sougou', '島根大学', '総合理工学部 へるん入試', '162→128', '1.3倍'],
      ['gifu-suisen', '岐阜大学', '工学部 推薦Ⅱ', '67→51', '1.3倍'],
      ['gunma-suisen', '群馬大学', '理工学部 電子・機械類 推薦', '77→57', '1.4倍'],
      ['obihiro-sougou', '帯広畜産大学', '畜産科学課程 B推薦', '61→43', '1.4倍'],
      ['oita-sougou', '大分大学', '経済学部 普通推薦', '64→45', '1.4倍'],
      ['gunma-suisen', '群馬大学', '理工学部 物質・環境類 推薦', '147→103', '1.4倍'],
      ['joetsu-sougou', '上越教育大学', '学校教育学部 推薦', '72→50', '1.4倍'],
      ['muroran-sougou', '室蘭工業大学', '創造工学科 推薦', '75→52', '1.4倍'],
      ['shimane-sougou', '島根大学', '生物資源科学部 へるん入試', '128→84', '1.5倍'],
      ['tottori-sougou', '鳥取大学', '農学部 生命環境農学科 推薦Ⅰ', '71→46', '1.5倍'],
    ];
    const KOKU = `<section class="ch" id="kokkouritsu">${NO('04', '')}<h2>国公立編。<br>5人に4人が受かる${kn}入試。</h2>
<p class="lead">上の順位は、名前のよく知られた大学だけのものです。全国の国公立まで広げると、<mark>志願者のほとんどが合格している入試</mark>が見つかります。</p>
<p>対象は、このサイトに大学別ページがある国公立大学の入試です。その中から、志願（受験）が20人以上、倍率が1.2倍以下で、<b>全国の普通科の人も出せる</b>ものを残しました。点数の決まりは上の順位と同じです。</p>
<ol class="nl an" id="klist">
${KK.map(krow).join('\n')}
</ol>
<h3>なぜ、こんなに低いのか</h3>
<p>難関大の穴場とは、理由がちがいます。難関大は<b>条件で人がしぼられて</b>いました。国公立編で目立つのは、<mark>志願者が、募集人員に届いていない</mark>入試です。北見工業大学の推薦は95人の募集に71人、長崎県立大学の実践経済学科は45人に36人、釧路公立大学の公募制Aは72人に38人でした。家から遠い、名前を知らない、という理由で候補に入らないまま終わる大学が、ここに並んでいます。</p>
<p>低いからといって、全員が受かる約束はありません。諏訪のように数学の筆記がある入試も、共通テストを使う入試もあります。合格したら入学する約束の入試がほとんどなので、<b>4年間その街でくらせるか</b>まで考えてから出してください。</p>
<h3>1.3〜1.5倍にも、国立がならぶ</h3>
<p>国立大学で、2026年度の志願が60人以上あった入試から、おもなものを選びました。順位はつけず、倍率の低い順に並べました。</p>
${T3(['大学', '入試', '志願→合格', '倍率'], KK2)}
<p>入れていないものもあります。県内や市内の高校だけが出せる枠、商業科や工業科の人だけの枠、志願が20人に届かない入試です。筑波・名古屋・横浜国立・一橋などは、上の順位に入っています。全国の国公立を大学ごとに比べたい人は、<a href="/kokuritsu-suisen-bairitsu">国公立大学の推薦の倍率一覧</a>へ。</p>
</section>

`;
    const AFAQ = [
      ['難関大の総合型選抜・推薦で、いちばんの穴場はどこですか？', `このランキングでは${nm(one)}（${TYPE(one)}）が1位です。2026年度は${one.a}人が志願して${one.b}人が合格し、${one.r}倍でした。ただし、探究を発表した実績が必要で、合格したら入学する人だけが出せます。だれにとっても穴場という意味ではありません。`],
      ['倍率がいちばん低いのはどこですか？', `順位に入れた${n}入試の中では、${nm(low)}の${low.r}倍（志願${low.a}人→合格${low.b}人）です。評定4.0以上と、英検準1級などの両方が必要なので、穴場点では${lowRk}位です。`],
      ['倍率が2倍以下なら、受かりやすいのですか？', 'そうとは限りません。倍率が低い入試の多くは、評定・英語の資格・実績・高校の推薦枠などで、出願する前に人がしぼられています。条件を満たす人どうしの2倍なので、準備がなければ落ちます。'],
      ['評定も英検も自信がなくて出せる入試はありますか？', `評定4.0・英語の資格・共通テストのどれもなくても出せるのは、${free.map(nm).join('、')}の${free.length}つです。そのかわり、探究の発表・セミナーの筆記・競技成績など、別のもので選ばれます。`],
      ['国公立大学で、倍率が低い推薦や総合型はどこですか？', `このサイトで人数を確かめた国公立のうち、全国の普通科から出せて、志願が20人以上あった入試では、${KK.slice(0, 3).map(r => `${kn2(r)}（${TYPE(r)}・${r.r}倍）`).join('、')}が上位です。倍率1.2倍以下は${kun}大学に${kn}入試ありました。地方の大学が多く、志願者が募集人員に届いていない入試もあります。`],
      ['来年も穴場のままですか？', 'わかりません。倍率は2026年度までの結果で、人数の少ない入試は数人の差で大きく動きます。募集人員や条件が変わる入試もあります。来年受ける人は、出願の前にその年度の募集要項を確かめてください。'],
    ];
    const OUTS = [
      ['doshisha-sougou', '同志社大学', '文学部 英文学科 推薦選抜', '31→28', '1.1倍'],
      ['ritsumei-ao', '立命館大学', '情報理工学部 ISSE方式', '22→13', '1.7倍'],
      ['ritsumei-ao', '立命館大学', '国際関係学部 グローバル・スタディーズ専攻', '55→31', '1.8倍'],
      ['kwansei-tokushoku', '関西学院大学', '文学部 学部特色入試', '42→22', '1.9倍'],
      ['kwansei-tokushoku', '関西学院大学', '経済学部 学部特色入試', '40→21', '1.9倍'],
      ['meiji-nou', '明治大学', '農学部 生命科学科 自己推薦', '23→12', '1.9倍'],
      ['meiji-nou', '明治大学', '農学部 農芸化学科 自己推薦', '24→12', '2.0倍'],
    ];
    const LINKS = SHELF('次に読むなら', ['/nanido', '/hyotei-keisan', '/eigo-shikaku', '/ukariyasui', '/kokuritsu-suisen-bairitsu', '/henko-2028']);
    PAGE4({ url: '/anaba', H: `総合型選抜・推薦の穴場ランキング｜難関大で倍率2倍以下の${n}入試と国公立編`, card: '総合型選抜・推薦の穴場ランキング', crumb: '穴場ランキング',
      desc: `難関・有名大の総合型選抜と学校推薦型選抜から、倍率2倍以下の${n}入試を順位に。倍率の低さだけでなく、出願条件と選考の軽さも点数にしました。国公立編は、倍率1.2倍以下で全国から出せる${kn}入試。なぜ低いのか、どんな人の穴場なのかを、大学が公表した人数と募集要項から1つずつ書いています。`,
      kicker: '独自調査', sub: '難関大なのに、倍率2倍以下。', theme: '#14907d', colors: ['#14907d', '#ffd36b', '#4f6bff', '#ff9a7a'], date: '2026-12-31', mext: false,
      yr: '倍率は2026年度まで、条件は2027年度', about: ['総合型選抜', '学校推薦型選抜', '倍率', '出願資格'],
      lead: `名前を聞けばだれでも知っている大学に、<b>およそ2人に1人以上が受かる入試</b>があります。難関・有名大の${POOL.length}入試のうち、倍率が2倍以下なのは${n}だけ。<mark>1位は${nm(one)}の${one.r}倍</mark>です。ただし、低いのには理由があります。`,
      sum: [
        `難関・有名大の${POOL.length}入試のうち、倍率2倍以下は<b>${un}大学の${n}入試</b>。`,
        `1位は<mark>${nm(one)}（${one.r}倍）</mark>。文系だけなら同じ、理系だけなら${nm(RIA[0])}が1位。`,
        `倍率がいちばん低いのは${nm(low)}の${low.r}倍。<b>評定4.0と英検準1級の両方が要る</b>ので、穴場点では${lowRk}位。`,
        `倍率が低い理由は、<mark>出す前に人がしぼられているから</mark>。条件を満たす人にだけ、穴場になる。`,
        `国公立まで広げると、<b>倍率1.2倍以下が${kun}大学の${kn}入試</b>。1位は${kn2(k1)}（${k1.r}倍）。→ <a href="#kokkouritsu">国公立編</a>`,
        '公式の順位ではなく、<b>このサイトが計算した目安</b>。',
      ],
      toc: [['naze', 'なぜ倍率が低いのか'], ['gakuiki', '同じ入試の中の差'], ['soto', '順位の外の2倍以下'], ['kokkouritsu', `国公立編 ${kn}入試`], ['tsukekata', '点数のつけ方と注意'], ['faq', 'よくある質問']],
      body: `<section class="ch" id="naze">${NO('01', '')}<h2>難関大なのに、<br>なぜ2倍以下？</h2>
<p class="lead">人気がないから、と片づける前に、出願の条件を見てください。${n}入試の条件を並べると、人がしぼられる理由は4つありました。</p>
<h3>1. 資格がないと、出せない</h3>
<p>同志社の法学部は評定4.0以上と英検準1級など、一橋は英検1級やIELTS 6.5など。<mark>もう持っている人には、いちばん大きい穴場</mark>です。持っていない人には、倍率の数字に出ない壁になります。→ <a href="/eigo-shikaku">英語資格の換算と出願チェック</a></p>
<h3>2. 高校から出せる人数が決まっている</h3>
<p>九州大の共創学部は1校1人、名古屋大の保健学科は専攻ごとに2人、東京外大は2人まで。大学に出す前に、校内で選ばれます。早めに担任の先生に伝えることが、最初の準備です。</p>
<h3>3. 準備に手間がかかる</h3>
<p>関西学院の探究評価型は発表の実績、立命館の人文学プロポーズ方式は自分のテーマの発表、理工セミナー方式はセミナーを受けてからの筆記。直前に思い立っても間に合いにくく、出せる人が限られます。<mark>高1・高2から動ける人に有利</mark>です。</p>
<h3>4. 共通テストの勉強もいる</h3>
<p>横浜国立・名古屋・九州・一橋・東大の推薦は、共通テストも使います。推薦の準備と両方になるので、出せる人が限られます。一般選抜でも国公立をめざす人なら、むだになりません。</p>
</section>

<section class="ch" id="gakuiki">${NO('02', '')}<h2>同じ入試でも、<br>中で差がある。</h2>
<p class="lead">順位は、学部や方式をまとめた数字です。中を分けると、<mark>穴場とそうでないところ</mark>が見えます。立命館の文学部 国際方式（2026年度）は、こうでした。</p>
${T3(['学域', '志願→合格', '倍率'], [['', '国際文化', '45→35', '1.3倍'], ['', '国際コミュニケーション', '30→22', '1.4倍'], ['', '人間研究', '13→5', '2.6倍'], ['', '東アジア研究', '33→10', '3.3倍']])}
<p>人文学プロポーズ方式も、言語コミュニケーション学域は15人中3人の合格で5.0倍でした。出す前に、<b>自分の学科・専攻だけの人数</b>を大学の入試結果で確かめてください。</p>
</section>

<section class="ch" id="soto">${NO('03', '')}<h2>順位の外にも、<br>2倍以下がある。</h2>
<p class="lead">倍率は2倍以下でも、出願条件をほかと同じ決まりで点数にできていない入試です。順位はつけず、倍率の低い順に並べました（2026年度、志願20人以上）。</p>
${T3(['大学', '入試', '志願→合格', '倍率'], OUTS)}
<p>志願が20人に届かない入試は、1人の差で倍率が大きく変わるため、この表にも入れていません。</p>
</section>

${KOKU}<section class="ch" id="tsukekata">${NO('05', '')}<h2>点数のつけ方と、<br>読むときの注意。</h2>
<p>対象は、<a href="/nanido">難易度ランキング</a>の${R.length}入試のうち、旧帝大・早慶・一橋・筑波・横浜国立・お茶の水女子・東京外大・MARCH・関関同立などと医学科の${POOL.length}入試です。その中で、倍率が2.0倍以下（小数第2位を四捨五入）のものを残しました。</p>
<p>穴場点は、難易度ランキングの倍率（${M.bairitsu}点）・出願条件（${M.joken}点）・選考の重さ（${M.senko}点）を<mark>そのまま裏返し</mark>、100点満点に直したものです。大学の学力帯は足していません。手で順位を動かしてもいません。</p>
<ul class="pts">
<li><b>数点の差は、ほぼ同じ</b>：配点を少し変えれば入れ替わります。</li>
<li><b>倍率は去年の数字</b>：人数の少ない入試は、来年2倍をこえることもあります。一橋は志願が少ないため、3年分を足しました。</li>
<li><b>割り方がそろっていない</b>：筑波と横浜国立は受験者、ほかは志願者の数で割りました。東京外大は合格者数を出していないので、入学者数で割っています。</li>
<li><b>国公立編は、年度がまざっている</b>：2027年度の結果がもう出ている大学は2027年度、ほかは2026年度の数字です。名寄市立と公立諏訪東京理科は受験者、ほかは志願者の数で割りました。</li>
<li><b>受かったら、必ず入学する入試が多い</b>：推薦は、合格したら入学する約束で出します。倍率だけで選ばず、学びたい学部かどうかを先に確かめてください。</li>
</ul>
${LINKS}
</section>`,
      FAQ: AFAQ, gift: '志望校の総合型選抜・推薦', src: [], note: '' });
    out['anaba.html'] = out['anaba.html'].replace('<section class="flow"', () => ANA + '\n\n<section class="flow"')
      .replace(/<section class="srcs"[\s\S]*?<\/section>/, SRCS([], 'それぞれの大学の募集要項・入試結果へのリンクは、大学別ページのいちばん下にあります。人数は大学が公表したもので、倍率と点数はこのサイトが計算しました（2026年12月時点）。大学の公式の順位ではありません。出願の前には、必ずその年度の募集要項を確認してください。', false));
    if (!out['anaba.html'].includes('id="alist"')) throw new Error('anaba: 順位が入っていない');
  }
  /* ---- 倍率の上がり下がりランキング（2026-12-31）： /bairitsu-ugoki ----
     hub/ugoki.txt（大学が公表した2年分の人数）から、倍率の差（今年−前年）の大きい順に並べる。0.5倍以上動いた入試だけを出す。
     理由の一言は人数から自動で決める（5%をこえて動いたかどうか）。手で順位は動かさない。切り替えとしぼりこみは daigaku/ugoki.js */
  {
    const ALL = fs.readFileSync(path.join(__dirname, 'ugoki.txt'), 'utf8').split('\n').filter(l => l && l[0] !== '#').map(l => {
      const [u, ex, n, t, f, base, y, a0, b0, a1, b1, s] = l.split('|'), old = a0 === 'R';
      const o = { u, ex, n, t, f, base, y: +y, a0: old ? null : +a0, b0: old ? null : +b0, a1: +a1, b1: +b1, s };
      o.r0 = old ? +b0 : o.a0 / o.b0; o.r1 = o.a1 / o.b1;
      o.d = o.r1 - o.r0;
      if (!u || !s || !(o.r0 > 0) || !(o.r1 > 0)) throw new Error('ugoki.txt の行がおかしい ' + l);
      return o;
    });
    const f1 = v => (Math.round(v * 10) / 10).toFixed(1), N = v => v.toLocaleString('en-US');
    const df = o => (o.d > 0 ? '＋' : '−') + f1(Math.abs(o.d));
    const mv = (a, b) => b > a * 1.05 ? 1 : b < a * .95 ? -1 : 0;
    // 理由：w = 一言、k = 数えるための種類
    const why = o => {
      const A = o.base === '受' ? '受験者' : '志願者';
      if (o.a0 === null) return { k: 'x', w: '前年は、大学が倍率だけを公表' };
      const a = mv(o.a0, o.a1), b = mv(o.b0, o.b1);
      if (o.d > 0) return a > 0 && b < 0 ? { k: 'ab', w: `${A}が増えて、合格者は減った` } : a > 0 && b > 0 ? { k: 'a', w: `${A}が、合格者より大きく増えた` } : a > 0 ? { k: 'a', w: `${A}が増えた` } : a < 0 ? { k: 'b', w: `${A}も減ったが、合格者がもっと減った` } : { k: 'b', w: '合格者が減った' };
      return a < 0 && b > 0 ? { k: 'ab', w: `${A}が減って、合格者は増えた` } : a < 0 && b < 0 ? { k: 'a', w: `${A}が、合格者より大きく減った` } : a < 0 ? { k: 'a', w: `${A}が減った` } : a > 0 ? { k: 'b', w: `${A}も増えたが、合格者がもっと増えた` } : { k: 'b', w: '合格者が増えた' };
    };
    ALL.forEach(o => { o.w = why(o); });
    const UP = ALL.filter(o => o.d >= .5).sort((x, y) => y.d - x.d), DN = ALL.filter(o => o.d <= -.5).sort((x, y) => x.d - y.d);
    const upAll = ALL.filter(o => o.d >= .05).length, dnAll = ALL.filter(o => o.d <= -.05).length, un = new Set(ALL.map(o => o.u)).size;
    const get = (u, n, ex) => ALL.find(o => o.u === u && o.n === n && (!ex || o.ex === ex)) || (() => { throw new Error('ugoki: ない ' + u + n); })();
    const full = o => `${o.u} ${o.n}`, ar = o => `${f1(o.r0)}倍→${f1(o.r1)}倍`;
    const YR = o => `20${o.y - 1}→20${o.y}年度`;
    const urow = (o, i, up) => {
      const A = o.base === '受' ? '受験' : '志願', on = up && i < 20;
      return `<li class="${i < 3 ? 'top t' + (i + 1) : i < 10 ? 'ten' : ''}"${on ? '' : ' hidden'} data-m="${up ? 'up' : 'dn'}" data-t="${o.t === '推' ? 'sui' : 'so'}" data-f="${{ 文: 'bun', 理: 'ri', 両: 'bun ri' }[o.f]}" data-d="${f1(Math.abs(o.d))}" data-a="${f1(o.r0)}" data-b="${f1(o.r1)}" data-y="${YR(o)}"><details><summary><span class="rk"><b>${i + 1}</b>位</span><span class="nm"><small>${o.u}</small><strong>${o.n.split(' ').map(w => `<i>${w}</i>`).join(' ')}</strong><em><span class="ty">${TYPE(o)}</span>${ar(o)}</em></span><span class="pt"><b>${df(o)}</b>倍</span><span class="why">${o.w.w}</span></summary>
<div class="dt"><dl><div><dt>20${o.y - 1}年度</dt><dd>${f1(o.r0)}<small>倍</small></dd><dd class="n">${o.a0 === null ? '人数は非公表' : `${A}${N(o.a0)}人→合格${N(o.b0)}人`}</dd></div><div><dt>20${o.y}年度</dt><dd>${f1(o.r1)}<small>倍</small></dd><dd class="n">${A}${N(o.a1)}人→合格${N(o.b1)}人</dd></div></dl>
<p class="s">${o.ex}。倍率は${A}者数÷合格者数${o.a0 === null ? '（前年は大学が公表した倍率）' : ''}</p><a class="go" href="/daigaku/${o.s}">${o.u}のページを見る</a><button type="button" class="nzc-b">この順位を画像にする</button></div></details></li>`;
    };
    const ucss = css.replace('</style>', `.an .why{display:block;grid-column:2/-1;margin-top:6px;font-size:.84rem;line-height:1.7}.an .top .why{font-size:.95rem;font-weight:700}
.nl.ug .dt dl{grid-template-columns:1fr 1fr;gap:14px}.ug .dt dd.n{font-family:inherit;font-weight:500;font-size:.8rem;line-height:1.6}
.an-l{margin:18px 0 0;font-size:.84rem;font-weight:700}.an-l+.ns{margin-top:8px}.an-r{margin:16px 0 0;font-size:.9rem}.an-r:empty{display:none}
</style>`);
    const RANKU = `${ucss}
<section class="ch" id="ranking"><h2>前の年から、<br>倍率がいちばん動いた入試は？</h2>
<p>前年との倍率の差が大きい順です。押すと、2年分の人数が開きます。</p>
<div class="ns big" id="umuki" role="group" aria-label="上がったか下がったか"><button type="button" data-v="up" aria-pressed="true">上がった</button><button type="button" data-v="dn" aria-pressed="false">下がった</button></div>
<p class="an-l">入試の種類</p>
<div class="ns" id="utype" role="group" aria-label="入試の種類"><button type="button" data-v="" aria-pressed="true">すべて</button><button type="button" data-v="so" aria-pressed="false">総合型選抜</button><button type="button" data-v="sui" aria-pressed="false">学校推薦型</button></div>
<p class="an-l">文系・理系</p>
<div class="ns" id="ubunri" role="group" aria-label="文系・理系"><button type="button" data-v="" aria-pressed="true">すべて</button><button type="button" data-v="bun" aria-pressed="false">文系</button><button type="button" data-v="ri" aria-pressed="false">理系</button></div>
<p class="an-r" id="ures" aria-live="polite">0.5倍以上 上がった${UP.length}入試のうち、上位20です。</p>
<ol class="nl an ug" id="ulist">
${UP.map((o, i) => urow(o, i, true)).join('\n')}
${DN.map((o, i) => urow(o, i, false)).join('\n')}
</ol>
<button type="button" class="nm-b" id="umore">21位から先も見る</button>
<button type="button" class="iq-b" id="uiq">この順位表を引用する</button>
<script src="/share-card.js?v=s1" defer></script>
<script src="/inyo.js?v=i3" defer></script>
<script src="/daigaku/ugoki.js?v=u1" defer></script>
</section>`;
    const one = UP[0], dn1 = DN[0], KU = k => UP.filter(o => o.w.k === k).length, known = UP.filter(o => o.w.k !== 'x').length;
    const RN = (a, b) => `<b>${f1(a / b)}倍</b><br>${N(a)}→${N(b)}`;
    if (UP.some(o => o.w.k !== 'x' && o.w.k !== 'a' && o.b1 >= o.b0)) throw new Error('ugoki: 合格者が減っていないのに減ったと書いている');
    const T5 = ps => T3(['大学・入試', '前の年', '次の年'], ps.map(o => [o.s, `${o.u}<br>${o.n}`, RN(o.a0, o.b0), RN(o.a1, o.b1)]));
    const DN5 = DN.slice(0, 6), dt = get('帝京大学', '理工学部 データサイエンス学科'), hou = get('中央大学', '法学部 法律学科', 'チャレンジ入試'), kgb = get('関西学院大学', '文学部'), fk = get('福岡大学', '経済学部 産業経済学科', '総合型選抜');
    const dnA = DN5.filter(o => mv(o.b0, o.b1) > 0).length;
    // 関西・名古屋の公募推薦（2026→2027年度、大学が公表した受験者数と合格者数。龍谷は総合評価型の学部合計を足した。名城は文系・理系を足した）
    const KAN = [['kindai-suisen', '近畿大学', 53955, 13397, 60722, 10900], ['kyosan-koubo', '京都産業大学（総合評価型）', 9115, 3494, 9524, 2948], ['kyosan-koubo', '京都産業大学（基礎評価型）', 9128, 1643, 9738, 1191], ['ryukoku-sougou', '龍谷大学（総合評価型）', 39981, 7421, 45506, 6052], ['setsunan-sougou', '摂南大学（前期）', 17587, 7991, 21441, 7370], ['meijo-koubo', '名城大学（併願）', 1891, 697, 2225, 768]];
    if (!KAN.every(k => k[4] / k[5] > k[2] / k[3] && k[4] > k[2])) throw new Error('ugoki: 公募推薦の文と数字が合わない');
    const kanDn = KAN.filter(k => k[5] < k[3]).length;
    const UFAQ = [
      ['前の年から倍率がいちばん上がった総合型選抜・推薦は？', `このランキングでは${full(one)}（${one.ex}）が1位です。20${one.y - 1}年度の${f1(one.r0)}倍から、20${one.y}年度は${f1(one.r1)}倍になりました。志願者は${one.a0}人から${one.a1}人、合格者は${one.b0}人から${one.b1}人です。もともと合格者が少ない入試なので、数人の差が倍率に大きく出ています。`],
      ['倍率がいちばん下がったのは？', `${full(dn1)}（${dn1.ex}）で、${f1(dn1.r0)}倍から${f1(dn1.r1)}倍です（${YR(dn1)}）。志願者が${dn1.a0}人から${dn1.a1}人に減り、合格者は${dn1.b0}人から${dn1.b1}人に増えました。`],
      ['倍率が上がった入試は、来年も高いままですか？', '決まっていません。前の年に倍率が上がると出願を避ける人が出て、次の年に戻ることがあります。反対に、募集人員が減った入試は高いままになりやすいです。来年の募集人員と、2〜3年分の倍率を一緒に見てください。'],
      ['倍率が下がった入試は、狙い目ですか？', '下がった理由によります。合格者が増えたのか、志願者が減っただけなのかで、来年の見え方が変わります。志願者が減って倍率が下がった入試は、「下がった」と知られて翌年に人が戻ることがあります。'],
      ['2027年度の倍率は、まだ出ていない大学が多いのですか？', `はい。2026年12月の時点で、2年分の人数がそろい、2027年度の結果まで出ているのは${[...new Set(ALL.filter(o => o.y === 27).map(o => o.u))].join('・')}です。ほかの大学は2025年度から2026年度への動きで比べています。どの年度かは、1つずつの行を押すと出ます。`],
    ];
    const ULINKS = SHELF('次に読むなら', ['/bairitsu', '/anaba', '/nanido', '/heigan-plan', '/ochitara', '/hyotei-keisan']);
    PAGE4({ url: '/bairitsu-ugoki', H: `総合型選抜・推薦で倍率が上がった・下がった入試ランキング｜前年比で見る${un}大学${ALL.length}入試`, card: '倍率が上がった・下がった入試ランキング', crumb: '倍率の上がり下がり',
      desc: `総合型選抜と学校推薦型選抜の倍率を前年と比べ、大きく上がった入試・下がった入試を順位に。${un}大学${ALL.length}入試の志願者数と合格者数を2年分そろえ、志願者が増えたのか、合格者が減ったのかも書きました。2027年度の関西の公募推薦の動きもまとめています。`,
      kicker: '独自調査', sub: '去年の倍率は、あてになる？', theme: '#3d2fd8', colors: ['#3d2fd8', '#ff74b2', '#4fc3ff', '#b9f3e1'], date: '2026-12-31', mext: false,
      yr: '2025〜2027年度の入試結果', about: ['総合型選抜', '学校推薦型選抜', '倍率', '志願者数'],
      lead: `去年2倍台だった入試が、今年は6倍。総合型選抜や推薦では、めずらしくありません。${un}大学の${ALL.length}入試を前の年と比べると、<b>倍率が上がったのは${upAll}、下がったのは${dnAll}</b>。<mark>いちばん上がった入試は${f1(one.r0)}倍から${f1(one.r1)}倍</mark>になりました。`,
      sum: [
        `いちばん上がったのは<mark>${full(one)}（${one.ex}）</mark>。${ar(one)}。`,
        `いちばん下がったのは<b>${full(dn1)}（${dn1.ex}）</b>。${ar(dn1)}。`,
        `0.5倍以上 上がった${UP.length}入試のうち、人数がわかる${known}入試を見ると、<b>${KU('b') + KU('ab')}入試で合格者が減っていた</b>。人気だけでは決まらない。`,
        `2027年度の<mark>近大・京産・龍谷・摂南の公募推薦は、そろって上がった</mark>。`,
        '1年の動きで、来年の倍率は決まらない。<b>2〜3年分と募集人員を一緒に見る</b>。',
      ],
      toc: [['naze', '倍率が上がった理由'], ['sagatta', '下がった入試は狙い目か'], ['kansai', '2027年度の公募推薦'], ['modoru', '上がった次の年はどうなるか'], ['kimekata', '順位の決め方と注意'], ['faq', 'よくある質問']],
      body: `<section class="ch" id="naze">${NO('01', '')}<h2>倍率が上がったのは、<br>人気が出たから？</h2>
<p class="lead">倍率は、志願者の数を合格者の数で割ったものです。だから、<mark>志願者が増えなくても、合格者が減れば上がります</mark>。0.5倍以上 上がった入試のうち、2年分の人数がわかる${known}入試を分けました。</p>
${T3(['上がった理由', '入試の数', '例'], [['', '志願者（受験者）が増えた', String(KU('a')), `帝京 データサイエンス学科 ${dt.a0}人→${dt.a1}人`], ['', '増えて、合格者も減った', String(KU('ab')), `中央 法律学科 チャレンジ入試 合格${hou.b0}人→${hou.b1}人`], ['', '合格者が減った', String(KU('b')), `福岡 経済学科 A方式推薦 合格${get('福岡大学', '経済学部 経済学科', '学校推薦（A方式）').b0}人→${get('福岡大学', '経済学部 経済学科', '学校推薦（A方式）').b1}人`]])}
<h3>志願者が増えた入試</h3>
<p>帝京大のデータサイエンス学科は、受験者が${dt.a0}人から${dt.a1}人へ、1年でおよそ${f1(dt.a1 / dt.a0)}倍になりました。合格者も${dt.b0}人から${dt.b1}人に増えていますが、追いついていません。</p>
<h3>合格者が減った入試</h3>
<p>中央大の法律学科（チャレンジ入試）は、志願者は${hou.a0}人から${hou.a1}人で、増え方は1割もありません。それでも合格者が${hou.b0}人から${hou.b1}人に減ったので、<mark>${ar(hou)}</mark>になりました。志願者の数だけを見ていると、気づけない動きです。</p>
<h3>もともと人数が少ない入試</h3>
<p>1位の福岡大 産業経済学科は、合格者が${fk.b0}人から${fk.b1}人になっただけで、倍率が2倍以上に開きました。合格者が10人前後の入試では、<b>数人の差で倍率が大きく変わります</b>。</p>
</section>

<section class="ch" id="sagatta">${NO('02', '')}<h2>下がった入試は、<br>狙い目になる？</h2>
<p class="lead">下がり方の大きい${DN5.length}入試です。このうち${dnA}つは、<mark>合格者が増えて</mark>いました。</p>
${T5(DN5)}
<p>表の人数は「志願（受験）→合格」です。合格者が増えて下がった入試は、募集の枠が広がったのか、その年だけ多めに合格を出したのかを、<b>次の年の募集人員</b>で確かめてください。志願者が減って下がった入試は、「倍率が下がった」と知られると、翌年に人が戻ることがあります。</p>
<p>2倍以下の入試だけを見たいときは、<a href="/anaba">穴場ランキング</a>にまとめています。</p>
</section>

<section class="ch" id="kansai">${NO('03', '')}<h2>2027年度の公募推薦は、<br>そろって上がった。</h2>
<p class="lead">11月に行われる関西と名古屋の公募推薦は、12月に2027年度の結果が出ています。規模が数千〜数万人と大きいので、順位とは分けました。数字を確かめた${new Set(KAN.map(k => k[0])).size}大学の${KAN.length}つの入試は、<mark>どれも受験者が増え、${kanDn}つは合格者も減りました</mark>。</p>
${T3(['大学', '2026年度', '2027年度'], KAN.map(([s, n, a, b, c, d]) => [s, n, RN(a, b), RN(c, d)]))}
<p>人数は「受験→合格」です。学科まで見ると、もっと動いています。近大のスタンダード方式（1日目）は、経営学部 商学科が7.0倍から13.0倍、法学部が6.0倍から10.1倍でした。来年受ける人は、<b>去年の倍率ではなく、2027年度の倍率</b>で併願を組んでください。</p>
</section>

<section class="ch" id="modoru">${NO('04', '')}<h2>上がった次の年は、<br>どうなる？</h2>
<p class="lead">3年分がそろう慶應義塾大 法学部のFIT入試（B方式）を見ると、<mark>上がった次の年に、少し戻って</mark>いました。</p>
${T3(['学科', '2025年度', '2026年度', '2027年度'], [['keio-hou-fit', '法律学科 B方式', '2.7倍', '4.3倍', '3.4倍'], ['keio-hou-fit', '政治学科 B方式', '2.8倍', '4.3倍', '3.7倍']])}
<p>2026年度に志願者が増え、2027年度は減りました。前の年の倍率を見て、出す人が動いた可能性があります。いつもこうなるとは限りませんが、<b>1年の数字だけで志望校を外すのは早い</b>ということです。</p>
<ul class="pts">
<li><b>2〜3年分を並べる</b>：毎年高いのか、去年だけ高かったのかがわかります。</li>
<li><b>募集人員を見る</b>：来年の募集が減っていれば、志願者が同じでも倍率は上がりやすくなります。</li>
<li><b>条件の変更を見る</b>：評定や英語の基準が変わると、出せる人の数が変わります。</li>
</ul>
</section>

<section class="ch" id="kimekata">${NO('05', '')}<h2>順位の決め方と、<br>読むときの注意。</h2>
<p>大学が公表した入試結果から、同じ入試の人数を2年分そろえられた${un}大学${ALL.length}入試を調べました。両方の年とも、志願者（受験者）が20人以上、合格者が5人以上のものだけです。<mark>倍率の差が大きい順</mark>に並べ、手で順位を動かしてはいません。</p>
<ul class="pts">
<li><b>比べた年度が2つある</b>：2027年度の結果が出ている大学は2026→2027年度、ほかは2025→2026年度です。</li>
<li><b>もとの倍率が高い入試ほど、差が大きく出る</b>：10倍が13倍になるのと、2倍が5倍になるのは、同じ「3倍の差」です。もとの倍率も一緒に見てください。</li>
<li><b>割り方は大学ごとにちがう</b>：志願者で割る大学と、受験者で割る大学があります。同じ入試の2年分は、同じ割り方でそろえました。</li>
<li><b>日本大学は、前年の人数がわからない</b>：前の年は、大学が公表した倍率をそのまま使いました。</li>
<li><b>載っていない大学がある</b>：2年分の人数を確かめられなかった入試は、推測で埋めずに外しています。</li>
</ul>
${ULINKS}
</section>`,
      FAQ: UFAQ, gift: '志望校の総合型選抜・推薦', src: [], note: '' });
    out['bairitsu-ugoki.html'] = out['bairitsu-ugoki.html'].replace('<section class="flow"', () => RANKU + '\n\n<section class="flow"')
      .replace(/<section class="srcs"[\s\S]*?<\/section>/, SRCS([], 'それぞれの大学の入試結果へのリンクは、大学別ページのいちばん下にあります。人数は大学が公表したもので、倍率と差はこのサイトが計算しました（2026年12月時点）。大学の公式の順位ではありません。出願の前には、必ずその年度の募集要項を確認してください。', false));
    out['bairitsu-ugoki.html'] = out['bairitsu-ugoki.html'].replace(/(<h1[^>]*>[\s\S]*?<\/span>)[^<]*<\/h1>/, '$1倍率が上がった・<br>下がった入試<br>ランキング</h1>');
    if (!out['bairitsu-ugoki.html'].includes('id="ulist"')) throw new Error('ugoki: 順位が入っていない');
  }
}

/* ================= 珍しい学部の特集（2026-12-24）： /gakubu/mezurashii =================
   学部は M、学科は GK に1件ずつ。絵は img/mezurashii/<id>.webp（1000×720、文字はHTMLで重ねる）。
   作り方と写真の出どころは /mnt/project-files/homepage/eyecatch/source/mezurashii/ */
{
  const DATE = '2026-12-24', URL = '/gakubu/mezurashii';
  const G = [
    ['chikyu', '地球と生きものを学ぶ学部'],
    ['mamoru', '守る、つくる、飛ばす学部'],
    ['kurashi', '暮らしと商売を学ぶ学部'],
    ['bunka', '描く学部、祈る学部'],
  ];
  // [id, グループ, 学部名（折り返しの単位）, 大学, ひとこと, 学ぶこと, 入り方[[見出し, 中身]], リンク[[文字, URL]]]
  const M = [
    ['kyoryu', 0, ['恐竜', '学部'], '福井県立大学', '恐竜博物館のとなりに、キャンパスがある。',
      '2025年度にできた、定員30人の学部です。発掘実習があり、化石をCTや3Dで調べる方法も学びます。3年次に「恐竜・古生物コース」と「地質・古環境コース」に分かれます。恐竜だけでなく、地層や昔の環境まで読む学部です。',
      [['総合型', '6名（うち2名は福井県内の人の枠）。プレゼンと面接。評定の条件は書かれていない。出願は10月上旬'], ['推薦', '6名。福井県内の現役生だけ。英・数・理・情報の平均が4.0以上']],
      [['推薦の条件と倍率', '/daigaku/fpu-suisen'], ['大学公式の案内', 'https://www.fpu.ac.jp/pamphlet/fpu_pamphlet_d/fil/daigakuannai2027.pdf']]],
    ['shigen', 0, ['国際資源', '学部'], '秋田大学', '全員が、海外の現場に約4週間行く。',
      '石油や鉱物の探し方から、開発、環境、リサイクルまでを学びます。大学は「国内で唯一体系的に学べる」と説明しています。2年次以降の専門科目はすべて英語です。資源政策コースは文系で、資源をめぐる国どうしの交渉や経済を扱います。',
      [['総合型', '15名（3コースの合計）。小論文90分と面接で、英語の質問がある。評定の条件なし、合格したら入学する約束が必要'], ['推薦', '推薦Ⅱが14名。共通テストと面接']],
      [['秋田大学の総合型・推薦', '/daigaku/akita-sougou'], ['大学公式の学部ページ', 'https://www.akita-u.ac.jp/shigen/info/faculty.html']]],
    ['kaiyo', 0, ['海洋政策', '科学部'], '神戸大学', '船の免許をめざすコースと、海の政策を考えるコースがある。',
      '海の自然科学、海の技術、海のルールづくり（ガバナンス）、航海や機関を1つの学部で学びます。練習船「海神丸」での実習があり、入試は文系でも理系でも受けられます。海の学部では、東海大学 海洋学部（静岡）も有名です。航海学専攻、水産学科、海洋生物学科などがあります。',
      [['総合型', '「志」特別選抜で15名（海洋政策科学科5・海技ライセンスコース10）。評定4.0以上。模擬講義のレポート、総合問題、プレゼン、面接'], ['東海大の推薦', '海洋学部で合計33名。評定3.5以上の現役生。小論文と面接']],
      [['東海大学の公募推薦', '/daigaku/tokai-suisen'], ['神戸大学 公式の学部ページ', 'https://www.ocean.kobe-u.ac.jp/undergrad/features/']]],
    ['suisan', 0, ['水産', '学部'], '長崎大学', '練習船を2隻もつ。海の上が教室になる。',
      '魚を増やす、守る、加工する、流通させる。海の食べもの全体を学ぶ学部です。長崎丸と鶴洋丸という練習船で、東シナ海や有明海に出て実習します。',
      [['総合型', '5名。水産や工業などの専門学科・総合学科の生徒が対象'], ['推薦', '25名。学習成績概評B以上（3.5以上）で、共通テストと面接。2026年度は72人が志願して25人合格']],
      [['大学公式の学部紹介', 'https://voc.nagasaki-u.ac.jp/fish.html']]],
    ['chikusan', 0, ['畜産', '学部'], '帯広畜産大学', '1年生は全員、馬の世話をして、馬に乗る。',
      '「全国唯一の国立農学系単科大学」です。1年前期に全員が農場へ出ます。牛の搾乳、羊の毛刈り、豚を育てて肉にし、ソーセージを作るところまで。命と食べもののつながりを、体で知るところから始まります。',
      [['総合型', '5名。共通テストと面接。数学と情報の履修条件がある'], ['推薦', '55名（畜産科学課程）。うち40名の区分は評定4.0以上。小論文と面接で、共通テストなし']],
      [['推薦の条件と倍率', '/daigaku/obihiro-sougou'], ['大学公式の実習紹介', 'https://www.obihiro.ac.jp/facility/fcasa/haa-education']]],
    ['engei', 0, ['園芸', '学部'], '千葉大学', '花の学部ではない。食べものと緑の学部。',
      '「わが国唯一の国立大学園芸学部」で、始まりは1909年です。野菜や果物の栽培、バイオ、食の経済、公園や街の緑の設計まで、「食と緑」をまるごと扱います。',
      [['総合型', '園芸5名・応用生命化学4名・緑地環境9名。研究発表会やコンテストに出た経験と、共通テストが必要'], ['もう1つの総合型', '園芸産業創発学プログラムで10名。英検などの英語のスコアが条件']],
      [['大学公式の学部ページ', 'https://www.h.chiba-u.jp/academics/faculty/f_outline/index.html']]],

    ['kikikanri', 1, ['危機管理', '学部'], '日本大学', '災害、犯罪、テロ、サイバー攻撃。起きる前と、起きたあとを考える。',
      '災害マネジメント、パブリックセキュリティ、グローバルセキュリティ、情報セキュリティの4つの領域があります。消防の訓練をする学部ではなく、法律や政策、組織の動かし方を学ぶ文系の学部です。千葉科学大学にも危機管理学部があり、「日本初の危機管理学部」として2004年にできました。航空の整備や、動物の学科もあります。',
      [['日大の総合型', '55名（探究型15・資格型10・キャリア型25・併願できるキャリア型5）。評定の条件なし。総合問題と口頭試問・面接'], ['千葉科学大の総合型', '書類とWeb面接。合格したら入学する約束が必要。2027年2月24日から3月8日まで出願できる回がある']],
      [['日大 危機管理学部のくわしい対策', '/daigaku/nihon-kikikanri'], ['千葉科学大 公式', 'http://www.cis.ac.jp/academics/crisis-management/']]],
    ['seni', 1, ['繊維', '学部'], '信州大学', '服だけではない。炭素繊維も、浄水器のフィルターも繊維。',
      '「日本で唯一の繊維学部」です。先進繊維・感性工学、機械・ロボット、化学・材料、応用生物科学の4学科があり、中身はほぼ工学と生物です。1年次は松本、2年次からは上田で学びます。',
      [['推薦Ⅰ', '60名。共通テストなし。口頭試問を含む面接。評定の数字の条件なし'], ['推薦Ⅱ', '21名。共通テストあり']],
      [['信州大学の推薦と倍率', '/daigaku/shinshu-suisen'], ['大学公式の学部ページ', 'https://www.shinshu-u.ac.jp/faculty/textiles/']]],
    ['geijutsu', 1, ['芸術工', '学部'], '九州大学', '音の設計を学ぶコースがある。',
      '環境設計、インダストリアルデザイン、未来構想デザイン、メディアデザイン、音響設計の5コースです。芸術と科学と技術をまぜて学ぶのが特徴です。音響設計コースなら、音楽、物理学、心理学、情報学から音を学びます。',
      [['総合型', '55名。いちばん多いのは音響設計の22名。共通テストのほか、コースごとの実技などがある'], ['推薦', 'インダストリアルデザイン8名、未来構想デザイン5名。未来構想は評定およそ4.0以上']],
      [['九州大学の総合型・推薦', '/daigaku/kyushu-sougou'], ['大学公式の学部ページ', 'https://www.design.kyushu-u.ac.jp/']]],
    ['koku', 1, ['航空', '学群'], '桜美林大学', 'パイロットだけではない。管制、整備管理、空港の運営も。',
      '操縦を学ぶフライト・オペレーションコース（定員40人）と、航空管制・航空機管理・空港管理の3コース（合計100人）に分かれます。パイロットのコースは、航空身体検査の基準を満たすことが必要です。',
      [['推薦', '3コースで20名（パイロットのコースはない）。評定は専願3.0以上、併願3.3以上。面接と課題図書のリポート'], ['総合型', 'ある。人数と条件は要項で確認']],
      [['桜美林大学の総合型・推薦', '/daigaku/obirin-sougou']]],

    ['fudosan', 2, ['不動産', '学部'], '明海大学', '土地と建物の、売る・貸す・つくる・値段をつける。',
      '大学は「不動産学を日本で学べる唯一の大学」と説明しています。流通、金融、開発、投資、管理を学び、宅地建物取引士や不動産鑑定士をめざします。法律、経済、建築がまざった学部です。',
      [['総合型', '分析力テスト（記述）と面接。評定の条件は書かれていない。第一志望の人が対象'], ['いまから', '最後の回は2027年2月22日から3月3日まで出願、試験は3月13日']],
      [['大学公式の学部ページ', 'https://www.meikai.ac.jp/lp/real-estate/']]],
    ['shoku', 2, ['食', 'マネジメント', '学部'], '立命館大学', '料理の学部ではない。食を、経営と文化と科学で見る。',
      'マネジメント、カルチャー、テクノロジーの3つの領域で食を学びます。食品会社の経営も、世界の食文化も、おいしさの科学も同じ学部の中にあります。',
      [['総合型', '25名。課題論文などの書類で1次、2次はプレゼン約20分と面接約10分。評定の条件なし']],
      [['立命館のAO入試', '/daigaku/ritsumei-ao'], ['大学公式の学部ページ', 'https://www.ritsumei.ac.jp/gast/feature/learn/']]],
    ['kigyo', 2, ['アントレ', 'プレナーシップ', '学部'], '武蔵野大学', '会社や事業を、自分で始める力を学ぶ。',
      'アントレプレナーシップは、起業家のように自分で課題を見つけて動く力のことです。経営学部とは別に、この名前だけで1つの学部になっています。',
      [['総合型Ⅰ期', '25名。決められた書式の課題と、グループディスカッション90分、面接20分'], ['総合型Ⅱ期', '5名。どちらも評定の条件なし、他大学と併願できる']],
      [['課題と倍率のくわしいページ', '/daigaku/musashino-keiei']]],
    ['wellbeing', 2, ['ウェル', 'ビーイング', '学部'], '武蔵野大学', '「幸せとは何か」を、学部まるごとで考える。',
      '2024年4月に、大学が「日本初」としてつくった学部です。幸せ、生きがい、福祉、健康、平和などを、いくつもの学問から考えます。国内のフィールドワーク、海外留学、企業との共同プロジェクトもあります。',
      [['総合型Ⅰ期', '10名。「世界のウェルビーイングをどう向上させたいか」を2,000字で書く'], ['総合型Ⅱ期', '5名。どちらも評定の条件なし、他大学と併願できる']],
      [['課題と倍率のくわしいページ', '/daigaku/musashino-ningen'], ['大学公式の学部ページ', 'https://www.musashino-u.ac.jp/academics/faculty/well-being/']]],

    ['manga', 3, ['マンガ', '学部'], '京都精華大学', '入試で、ネームを描く。',
      '大学は「日本で初めて、そして唯一のマンガ学部」と説明しています。マンガ、アニメーション、キャラクターデザインの3学科です。描く技術だけでなく、物語のつくり方や、作品を世に出す方法も学びます。',
      [['総合型', '体験授業を受けて、課題を提出する。ストーリーマンガは、ネームと下絵。新世代マンガは、SNS向けの4ページ'], ['推薦', '公募制。マンガを描く試験など。評定の最低ラインはなく、評定は点数に換算される']],
      [['大学公式の学部ページ', 'https://www.kyoto-seika.ac.jp/edu/manga/']]],
    ['shinto', 3, ['神道文化', '学部'], '國學院大學', '入試の注意に、「コミックのイメージだけで受けないで」とある。',
      '神道と、世界の宗教や日本の文化を学ぶ学部です。神社を継ぐ人だけの学部ではありません。要項には、マンガや小説のイメージだけで専門の本を1冊も読まずに受ける人は認められない、という趣旨の注意があります。',
      [['総合型', '公募制自己推薦（AO型）で19名。課題図書2冊から出る筆記、志望理由書、活動レポート、面接。英語検定のスコアは必要だが、級や点は問わない'], ['ほかの方式', '神道・宗教特別選考もある']],
      [['大学公式の学部ページ', 'https://www.kokugakuin.ac.jp/education/fd/shinto']]],
  ];
  const JP = n => n.join('');
  const poster = m => `<article class="mz" id="${m[0]}">
<div class="po"><img src="/img/mezurashii/${m[0]}.webp?v=1" width="1000" height="720" alt=""${m[0] === 'kyoryu' ? '' : ' loading="lazy"'} decoding="async"><h3${JP(m[2]).length > 8 ? ' class="lg"' : ''}><small>${m[3]}</small>${m[2].map(w => `<span>${w}</span>`).join('')}</h3></div>
<p class="hk">${m[4]}</p>
<p>${m[5]}</p>
<dl>${m[6].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
<p class="mzl">${m[7].map(([t, u]) => u[0] === '/' ? `<a href="${u}">${t}</a>` : `<a class="ex" href="${u}" target="_blank" rel="noopener">${t}</a>`).join('')}</p>
</article>`;
  const css = `<style>
.mzi{list-style:none;margin:20px 0 0;padding:0;display:grid;grid-template-columns:repeat(2,1fr);gap:10px}
.mzi a{position:relative;display:flex;align-items:flex-end;aspect-ratio:16/10;border-radius:14px;overflow:hidden;padding:10px 12px;color:#fff;text-decoration:none;font-family:var(--min);font-weight:800;font-size:1.02rem;line-height:1.3;text-shadow:0 1px 12px rgba(20,10,50,.5)}
.mzi img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.mzi b{position:relative;font-weight:800}.mzi b span{display:inline-block}
.mz{margin-top:44px;scroll-margin-top:16px}
.mz .po{position:relative;border-radius:22px;overflow:hidden;box-shadow:0 14px 30px -16px rgba(30,20,60,.45)}
.mz .po img{display:block;width:100%;height:auto;aspect-ratio:1/.86;object-fit:cover}
.mz h3{position:absolute;border:0;padding:0;left:20px;right:16px;bottom:18px;margin:0;color:#fff;font-family:var(--min);font-weight:800;font-size:clamp(2.5rem,12.4vw,4.6rem);line-height:1.08;letter-spacing:-.02em;text-shadow:0 2px 22px rgba(20,10,50,.42)}
.mz h3.lg{font-size:clamp(2.1rem,10.7vw,4.6rem)}
.mz h3 small{display:block;font-family:inherit;font-size:1rem;font-weight:700;letter-spacing:.02em;margin-bottom:10px}.mz h3 span{display:inline-block}
.mz .hk{font-family:var(--min);font-weight:800;font-size:1.22rem;line-height:1.6;margin-top:18px;text-wrap:balance}
.mz p{margin-top:10px}
.mz dl{margin:16px 0 0;border-top:1px solid var(--ink)}.mz dl div{padding:11px 0;border-bottom:1px solid var(--line)}
.mz dt{font-weight:700;font-size:.84rem}.mz dd{margin:2px 0 0;font-size:.95rem;line-height:1.75}
.mz .mzl{display:flex;flex-wrap:wrap;gap:6px 20px;margin-top:14px;font-size:.94rem}.mz .mzl a{padding:6px 0;font-weight:700}.mz .mzl .ex{font-weight:500}
.gk{margin-top:26px}.gk h3{font-family:var(--min);font-weight:800;font-size:1.3rem;line-height:1.5}.gk h3 small{display:block;font-size:.86rem;font-weight:700;color:var(--sub)}.gk p{margin-top:8px}
.ntb th,.ntb td{white-space:normal}
@media (min-width:760px){.mzi{grid-template-columns:repeat(4,1fr)}.mz .po img{aspect-ratio:16/9}.mz h3{left:34px;bottom:30px}.mz dl div{display:grid;grid-template-columns:9.5em 1fr;gap:12px}.mz dd{margin:0}}
</style>`;
  const T3 = (cols, rows) => TBL(cols, rows).replace('class="stk"', 'class="ntb"');
  const GK = [
    ['文化財学科', '奈良大学 文学部', '発掘された土器、仏像、古い文書、保存の技術を学びます。教材は、奈良の世界遺産や文化財そのもの。AO入試と公募推薦があり、公募推薦に評定の最低ラインはありません。', [['奈良大学のAO入試・公募推薦', '/daigaku/nara-u-sougou'], ['大学公式の学科ページ', 'https://www.nara-u.ac.jp/faculty/cultural/']]],
    ['醸造科学科', '東京農業大学 応用生物科学部', '酒、味噌、しょうゆ。微生物の力でおいしくなる食べものを科学します。総合型は評定の基準がなく、第一志望の人が対象。2026年度は40人が受けて25人合格でした。', [['東京農業大学の総合型・推薦', '/daigaku/nodai-sougou'], ['大学公式の学科ページ', 'https://www.nodai.ac.jp/academics/app/fer/']]],
    ['ワイン科学特別コース', '山梨大学 生命環境学部 地域食物科学科', 'ブドウの栽培から醸造までを学ぶ13名のコースです。コースの募集は一般選抜の前期。学科の総合型は2名で、評定3.8以上と共通テストが必要です。', [['大学公式の学科ページ', 'https://www.fp.yamanashi.ac.jp/gaiyo/32/']]],
    ['禅学科', '駒澤大学 仏教学部', '禅を学科の名前にしています。学部の自己推薦選抜は、2026年度の総合評価型で17人が受けて17人合格、特性評価型で44人が受けて40人合格でした。', [['駒澤大学の自己推薦', '/daigaku/komazawa-jiko']]],
  ];
  const FAQ = [
    ['恐竜を学べる学部は、福井県立大学だけですか？', '「恐竜」が学部の名前に入っているのは、このページで調べた範囲では福井県立大学の恐竜学部だけでした。ただし、化石や地層の研究は、理学部の地球科学や地質の学科がある大学でもできます。恐竜を研究している先生がいるかどうかで選ぶ方法もあります。'],
    ['珍しい学部は、倍率が低いのですか？', '学部によります。福井県立大学 恐竜学部の推薦は2026年度に7人が受けて6人合格（1.2倍）でしたが、立命館大学 食マネジメント学部の総合型は103人が志願して30人合格（3.4倍）でした。募集人数が少ないので、志願者が数人増えるだけで倍率が大きく変わります。'],
    ['評定平均が低くても受けられる珍しい学部はありますか？', '日本大学 危機管理学部、秋田大学 国際資源学部、武蔵野大学のアントレプレナーシップ学部とウェルビーイング学部、立命館大学 食マネジメント学部の総合型には、2027年度の要項に評定の条件がありません。反対に、神戸大学 海洋政策科学部の「志」特別選抜は4.0以上が条件です。'],
    ['珍しい学部は、就職で不利になりませんか？', '学部の名前だけでは決まりません。気になるときは、大学の公式サイトで、その学部の卒業生の就職先と、とれる資格を見てください。恐竜学部やウェルビーイング学部のように新しく、まだ卒業生が出ていない学部もあります。その場合は、何を学び、何ができるようになるかを面接で説明できるようにしておきます。'],
  ];
  PAGE4({ url: URL, H: `珍しい学部の特集｜恐竜学部・危機管理学部など${M.length}学部で学ぶことと、総合型・推薦での入り方`, card: '珍しい学部の特集', crumb: '珍しい学部の特集',
    desc: `恐竜学部、危機管理学部、繊維学部、不動産学部、マンガ学部、神道文化学部など、珍しい学部を${M.length}個集めました。何を学ぶのか、総合型選抜・学校推薦型選抜で何人とるのか、評定の条件はあるのかを、大学の公式の要項で確かめてまとめています。`,
    kicker: '学部選び', sub: 'そんな学部、あったのか。', og: '/og/share/mezurashii.jpg', theme: '#e8502f', colors: ['#ff8a5c', '#ffd08a', '#8f6bff', '#5fe0c8'], date: DATE, mext: false, parent: ['学部別の攻略法', '/gakubu/'],
    yr: '2027年度入試の公式の要項で確認（2026年12月）', about: ['大学の学部', '総合型選抜', '学校推薦型選抜'],
    lead: `恐竜を掘る学部。危機に備える学部。入試でネームを描く学部。<b>${M.length}の珍しい学部</b>を集めて、何を学ぶのかと、総合型・推薦での入り方をまとめました。`,
    sum: [], toc: [],
    body: `${css}
<section class="ch" id="ichiran"><h2>どの学部が気になる？</h2>
<ul class="mzi">
${M.map(m => `<li><a href="#${m[0]}"><img src="/img/mezurashii/${m[0]}.webp?v=1" width="1000" height="720" alt="" decoding="async"><b>${m[2].map(w => `<span>${w}</span>`).join('')}</b></a></li>`).join('\n')}
</ul></section>

${G.map(([id, t], g) => `<section class="ch" id="${id}"><h2>${t}</h2>
${M.filter(m => m[1] === g).map(poster).join('\n')}
</section>`).join('\n\n')}

<section class="ch" id="gakka"><h2>学科まで広げると？</h2>
<p class="lead">学部の名前はふつうでも、その中に珍しい学科が隠れていることがあります。</p>
${GK.map(([n, u, x, l]) => `<div class="gk"><h3><small>${u}</small>${n}</h3><p>${x}</p><p class="mzl">${l.map(([t, h]) => `<a href="${h}"${h[0] === '/' ? '' : ' target="_blank" rel="noopener"'}>${t}</a>`).join('　')}</p></div>`).join('\n')}
</section>

<section class="ch" id="bairitsu"><h2>珍しい学部は、穴場なのか？</h2>
<p class="lead">1.2倍の学部もあれば、3倍を超える学部もあります。<mark>珍しいから入りやすい、とは言えません</mark>。</p>
${T3(['学部と方式', '人数', '倍率'], [
  ['', '福井県立 恐竜<br>推薦', '7→6人', '1.2倍'],
  ['', '信州 繊維<br>推薦Ⅰ（4学科）', '113→67人', '1.7倍'],
  ['', '武蔵野 ウェルビーイング<br>総合型Ⅰ期', '65→36人', '1.8倍'],
  ['', '秋田 国際資源<br>総合型Ⅰ（3コース）', '47→20人', '2.4倍'],
  ['', '日本 危機管理<br>総合型 キャリア型', '70→28人', '2.5倍'],
  ['', '長崎 水産<br>推薦Ⅱ', '72→25人', '2.9倍'],
  ['', '武蔵野 アントレプレナーシップ<br>総合型Ⅰ期', '95→31人', '3.1倍'],
  ['', '九州 芸術工<br>総合型', '166→54人', '3.1倍'],
  ['', '立命館 食マネジメント<br>総合型', '103→30人', '3.4倍'],
])}
<p>2026年度入試の結果です。長崎・九州・立命館・武蔵野は志願者、ほかは受験者を合格者で割りました。信州と秋田、立命館は、大学が分けて発表した人数をこのサイトで足しています。武蔵野は、志願者から最後の合格者までをこのサイトで計算しました（大学別ページの倍率は、2次選考だけの数字です）。数え方が違うので、小さな差は気にしなくて大丈夫です。</p>
</section>

<section class="ch" id="tashikameru"><h2>選ぶ前に、何を確かめる？</h2>
<ul class="pts">
<li><b>時間割</b>：名前から想像した授業と、本当の授業は違うことがあります。1年次と3年次の科目を見てください。繊維学部は、服づくりより工学と生物が中心です。</li>
<li><b>キャンパスの場所</b>：珍しい学部は、本部から離れた場所にあることがあります。信州大学の繊維学部のように、2年次から別の街に移る学部もあります。</li>
<li><b>似たことを学べる、ふつうの名前の学部</b>：恐竜なら理学部の地球科学、危機管理なら法学部や政策系の学部。比べると、その学部でなければいけない理由が見つかります。</li>
<li><b>出願できる人の条件</b>：県内の人だけ、現役だけ、専門学科だけ、という枠があります。</li>
</ul>
<h3>志望理由書には、何を書く？</h3>
<p>珍しい学部では、「珍しいから」「好きだから」だけでは足りません。<mark>好きになったあとに、何を調べたか</mark>が見られます。</p>
<p>國學院大學の神道文化学部は、課題図書を2冊決めて、そこから筆記試験を出します。福井県立大学の恐竜学部は、プレゼンと面接です。どちらも、入る前に自分で学び始めた人に向いた入試です。</p>
<p>まず、その分野の入門書を1冊読んでください。次に、その学部の先生が研究していることを1つ、自分の言葉で説明してみる。書き方は → <a href="/gokui/shibou">志望理由書の極意</a></p>
</section>

<section class="ch" id="ima"><h2>今年度、いまから出せる学部はある？</h2>
<p class="lead">2026年12月24日の時点で、2027年に入ってから出願できることを要項で確かめたのは、次の2つです。</p>
${T3(['学部', '出願', '試験'], [
  ['', '明海大学<br>不動産学部<br>総合型 F日程', '2月22日〜<br>3月3日', '3月13日'],
  ['', '千葉科学大学<br>危機管理学部<br>総合型 Ⅳ期', '2月24日〜<br>3月8日', '3月15日'],
])}
<p>どちらも、合格したら入学する人が対象です。ほかの学部は、一般選抜で受けられるかを確かめてください。</p>
${SHELF('あわせて読む', ['/gakubu/hayari', '/shindan', '/shiboko', '/madamaniau', '/hyotei-nashi', '/nanido'])}
</section>`,
    FAQ, gift: '志望校の総合型選抜', src: [
      ['福井県立大学 令和9年度 総合型選抜 学生募集要項', 'https://www.fpu.ac.jp/news/q156668_d/fil/1.pdf'],
      ['福井県立大学 令和9年度 入学者選抜要項など', 'https://www.fpu.ac.jp/press-release/q156700_d/fil/1.pdf'],
      ['秋田大学 国際資源学部 総合型選抜Ⅰ 募集要項（2027年度）', 'https://www.akita-u.ac.jp/honbu/exam/pdf/2027/2027irs_sg_yoko.pdf'],
      ['神戸大学 海洋政策科学部「志」特別選抜 募集要項（2027年度）', 'https://www.office.kobe-u.ac.jp/stdnt-examinavi/wp-content/uploads/2026/06/2027kokorozashi_bosyuyoukou.pdf'],
      ['東海大学 2027年度 公募制学校推薦型選抜 入学試験要項', 'https://www.u-tokai.ac.jp/uploads/2026/06/1151bb64343875d4857d98a45c670f7f.pdf'],
      ['東海大学 海洋学部', 'https://www.u-tokai.ac.jp/ud-marine-science-and-technology/'],
      ['長崎大学 令和9年度 総合型選抜 募集要項', 'https://www.nagasaki-u.ac.jp/nyugaku/admission/selection/file/R09/2027_Sougou-Youkou.pdf'],
      ['長崎大学 令和9年度 入学者選抜の大綱', 'https://www.nagasaki-u.ac.jp/nyugaku/admission/selection/file/R09/R09taiko.pdf'],
      ['帯広畜産大学 令和9年度 学生募集要項', 'https://www.obihiro.ac.jp/wp/wp-content/uploads/2026/07/R9youkou.pdf'],
      ['千葉大学 令和9年度 入学者選抜要項', 'https://www.chiba-u.ac.jp/admissions/gakubu/R9senbatsuyoukou.pdf'],
      ['日本大学 危機管理学部 総合型選抜（2027年度）', 'https://www.nihon-u.ac.jp/assets/sogo_kikikanri_260526.pdf'],
      ['日本大学 危機管理学部', 'https://www.nihon-u.ac.jp/academics/undergraduate/f_risk_management/'],
      ['千葉科学大学 2027年度 入学試験要項', 'https://www.cis.ac.jp/ciswp/wp-content/uploads/2026/09/2027honyoko-1.pdf'],
      ['信州大学 令和9年度 学生募集要項（総合型選抜・学校推薦型選抜）', 'https://www.shinshu-u.ac.jp/ad_portal/selection/uploads/R09gakuseiboshuyoko_sougousuisen.pdf'],
      ['九州大学 芸術工学部 学部案内', 'https://www.design.kyushu-u.ac.jp/_cms_dir/wp-content/uploads/2023/08/Geiko_prospectus_2023_ja.pdf'],
      ['九州大学 令和9年度 入学者選抜概要', 'https://www.kyushu-u.ac.jp/f/66626/R9_gaiyo_2-1.pdf'],
      ['桜美林大学 2027年度 学校推薦型選抜 募集要項', 'https://www.obirin.ac.jp/admissions/undergraduate/u1ta3s000007r2pg-att/yoko_suisen.pdf'],
      ['明海大学 2027年度 入学者選抜要項', 'https://www.meikai.ac.jp/03applicant/media/admissions_guide_undergraduate_2027_fixed.pdf'],
      ['立命館大学 2027年度 AO選抜入学試験要項', 'https://admission.ritsumei.ac.jp/assets/file/2027/admission/ao/guidelines/ao-youkou27.pdf'],
      ['京都精華大学 2027年度 募集要項', 'https://www.kyoto-seika.ac.jp/pdf/2027/youkou.pdf'],
      ['國學院大學 2027年度 公募制自己推薦（AO型）入試要項', 'https://img-kokugakuin.com/wp/wp-content/uploads/2026/07/5c56f9c03bfdc27f430dd0612084a33e-2.pdf'],
      ['奈良大学 入試ガイド2027', 'https://www.nara-u.ac.jp/admission/nyushi_guide_2027.pdf'],
      ['山梨大学 令和9年度 特別選抜 募集要項', 'https://www.yamanashi.ac.jp/wp-content/uploads/2016/01/R09_tokubetsu.pdf'],
    ], note: '各大学の事実は、それぞれの大学が公開している入学試験要項・公式サイトから書いています（2026年12月24日に確認）。武蔵野大学・東京農業大学・駒澤大学などの出典は、それぞれの大学別ページにあります。「唯一」「初」は大学の説明をそのまま紹介したものです。このページは受験指導のためにまとめたもので、大学の公式の資料ではありません。出願の前には、必ずその年度の募集要項を確認してください。写真: Unsplash（色と質感を加工）。' });
  const ZM = `<link rel="stylesheet" href="/lc.css?v=4"><aside class="nz-lc zm" aria-label="無料Zoom面談"><span class="nz-lc-top"><span class="nz-lc-av" aria-hidden="true"><img src="/og/soudan-cam.webp" width="96" height="96" alt="" loading="lazy" decoding="async"><b>40<small>分</small></b></span><span><span class="nz-lc-k">無料・1対1</span><b class="nz-lc-h"><span>総合型選抜<wbr>9年目の<wbr>プロに</span><span><mark>直接相談</mark>できる。</span></b><span class="nz-lc-s">珍しい学部が気になるけれど、自分に合うか分からない。どの大学・どの方式で行くか。40分のZoomで一緒に考えます。</span></span></span><a class="nz-lc-btn cal" href="/soudan"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 2v2H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2V2h-2v2H9V2H7zM5 9h14v10H5V9z"/></svg>空いている日時を見て予約する</a></aside>`;
  const F = 'gakubu/mezurashii.html';
  // 学部紹介のページなので、冒頭は無料相談の案内にする。要点・目次の代わりに絵の一覧を最初に見せる
  out[F] = out[F].replace(LC_LINE, () => ZM).replace(/<section class="sum"[\s\S]*?<\/section>\s*<nav class="toc"[\s\S]*?<\/nav>\s*/, '');
}

/* ---------- /koubo 公募推薦とは（2026-12-23） ---------- */
{
  const NOTE_KB = '国の決まりは文部科学省の「令和９年度大学入学者選抜実施要項」、各大学の条件・日程・数字はそれぞれの大学が公開している2027年度の入学試験要項・入試結果から書いています（2026年12月10日〜23日に確認。表の大学名から、出典つきの大学別ページに進めます）。倍率・得点率はこのサイトで計算したものです。出願の前には、必ずその年度の募集要項を確認してください。';
  const FAQ = [
    ['公募推薦とは何ですか？', '学校推薦型選抜のうち、大学が決めた出願の条件を満たし、高校の校長の推薦を受ければ、どの高校からでも出願できる入試です。大学が指定した高校の生徒だけが出せる指定校推薦と違い、条件は募集要項で誰でも読めます。出願は11月1日から、合格発表は12月1日からです（2027年度入試の国の決まり）。'],
    ['公募推薦と指定校推薦の違いは？', '出せる人が違います。公募推薦は大学の条件を満たせばどの高校からでも出せますが、指定校推薦は大学が指定した高校の生徒だけで、高校の中で推薦される人に選ばれる必要があります。公募推薦は他の受験生との競争があり、近畿大学の公募推薦は2027年度に約5.6倍でした。'],
    ['公募推薦は併願できますか？', '大学によって違います。近畿・京都産業・龍谷・神戸学院・甲南の公募推薦は専願ではなく、他大学と併願できます。東海大学・上智大学・福岡大学（A方式）は第一志望や専願が条件です。名城大学は専願か併願かを選びます。'],
    ['公募推薦の倍率やボーダー（合格最低点）は？', '大学と学科で大きく違います。2027年度は近畿大学が全体で約5.6倍（経営学科は14.3倍、最低点は200点中148点）、甲南大学の教科科目型が7.15倍、京都産業大学の基礎評価型が8.2倍でした。龍谷大学の総合評価型は、文系の得点率の真ん中が72.8%でした。'],
    ['公募推薦に評定は必要ですか？', '大学によります。近畿・京都産業・摂南・甲南（教科科目型）などは評定の数字の基準がなく、試験の点で選びます。東海大学は評定3.5以上、上智大学は学科ごとの評定と英語資格が条件です。京都産業大学の総合評価型のように、評定を点数にして足す大学もあります。'],
  ];
  PAGE4({ url: '/koubo', H: '公募推薦とは？わかりやすく解説｜指定校推薦との違い、併願・評定、大学別の倍率と合格最低点（2027年度）', card: '公募推薦とは？', crumb: '公募推薦とは', date: '2026-12-23', parent: ['学校推薦型選抜とは', '/suisen'],
    desc: '公募推薦（公募制推薦）とは、大学の条件を満たし校長の推薦があれば、どの高校からでも出せる学校推薦型選抜。指定校推薦との違い、テストで選ぶ型と書類・面接で選ぶ型、併願・評定の条件、近畿・甲南・京都産業・龍谷・摂南など10大学の2027年度の倍率と合格最低点をまとめました。',
    kicker: '公募推薦', sub: '指定校との違いと、大学別の倍率・最低点', theme: '#b4235a', colors: ['#b4235a', '#ffd36b', '#4f6bff', '#bff0e0'],
    about: ['公募推薦', '学校推薦型選抜', '指定校推薦', '倍率', '合格最低点'],
    lead: '公募推薦は、<mark>大学の条件を満たして校長の推薦を受ければ、どの高校からでも出せる推薦入試</mark>です。指定校推薦との違い、大学ごとの選び方の違い、2027年度の倍率と合格最低点を、大学の公式の資料だけでまとめました。',
    sum: ['公募推薦は<b>学校推薦型選抜の「公募制」</b>。条件を満たし校長の推薦があれば、<b>どの高校からでも</b>出せる。',
      '出願は<b>11月1日から</b>、合格発表は<b>12月1日から</b>（2027年度入試の国の決まり）。',
      '関西の私立大学に多いのは<b>テストで選ぶ型</b>（近畿・京都産業・龍谷・摂南・神戸学院・甲南）。評定の基準がなく、<b>併願できる</b>大学が多い。',
      '書類・面接・小論文で選ぶ型は、<b>第一志望・専願</b>が条件のことが多い（東海・上智・福岡）。',
      '2027年度は<b>近畿5.6倍・甲南7.15倍・京都産業（基礎評価型）8.2倍</b>。人気学科は10倍を超え、合格最低点は<b>得点率7割前後</b>。'],
    toc: [['c1', '公募推薦とは？'], ['c2', '指定校推薦との違いは？'], ['c3', '何で選ぶ？併願できる？'], ['c4', '倍率は？'], ['c5', '合格最低点は？'], ['faq', 'よくある質問']],
    body: `<section class="ch" id="c1">${NO('01', '定義')}<h2>公募推薦とは？</h2>
<p class="lead">文部科学省の実施要項は、学校推薦型選抜を<mark>出身高校の校長の推薦にもとづく入試</mark>としています。そのうち、大学が条件を公開して広く募集するのが「公募制」、いわゆる公募推薦です。</p>
${TBL(['決まり', '2027年度入試（2026年に行う入試）'], [
  [null, '出願の受付', '11月1日以降'],
  [null, '合格発表', '12月1日以降'],
  [null, '書類だけで決めない', '小論文・口頭試問・実技・教科のテスト・資格や検定・共通テストなどを少なくとも1つ使う'],
  [null, '募集人員', '入学定員の5割まで（附属高校からの推薦も含む）'],
])}
<p>総合型選抜（出願9月1日以降、発表11月1日以降）より<b>2か月あと</b>の日程です。総合型の結果を見てから公募推薦に出すこともできます。→ <a href="/ryoho">総合型と推薦は、両方受けられる？</a></p>
</section>

<section class="ch" id="c2">${NO('02', '指定校との違い')}<h2>指定校推薦との、<br>違いは？</h2>
<p class="lead">違いは<mark>だれが出せるか</mark>です。公募推薦は条件さえ満たせば挑戦できますが、そのぶん<b>ほかの受験生との競争</b>があります。</p>
${TBL(['項目', '公募推薦', '指定校推薦'], [
  [null, '出願できる人', '大学の条件を満たせば、どの高校からでも', '大学が指定した高校の生徒だけ'],
  [null, '最初の関門', '出願の条件（評定・英語資格など）', '高校の中で推薦される人に選ばれる（校内選考）'],
  [null, '条件が書いてある所', '大学の募集要項（だれでも読める）', '大学から高校に届く案内'],
  [null, '競争', 'ある。近畿大学は2027年度に約5.6倍', 'まず校内選考で選ばれることが競争になる'],
])}
<p>指定校推薦との違いをもっとくわしく → <a href="/shiteiko">指定校推薦と公募推薦の違い</a></p>
</section>

<section class="ch" id="c3">${NO('03', '選び方と併願')}<h2>何で選ぶ？<br>併願できる？</h2>
<p class="lead">公募推薦は、大学によって<mark>テストの点で選ぶ型</mark>と<mark>書類・面接・小論文で選ぶ型</mark>に分かれます。前者は評定の基準がなく併願できる大学が多く、後者は第一志望・専願が条件のことが多いです。</p>
<h3>テストで選ぶ型（関西の私立大学に多い）</h3>
${TBL(['大学', '選考', '評定の基準', '併願', '試験・発表'], [
  ['kindai-suisen', '近畿大学', '2教科2科目のテスト', 'なし', 'できる', '学部により11月21・22日か12月5・6日（医は1次11月22日、2次12月6日）。発表は12月2日か16日'],
  ['kyosan-koubo', '京都産業大学', '基礎考査（英語＋国語か数学）200点。総合評価型は調査書100点を足す', 'なし（総合評価型は評定×20を加点）', 'できる', '11月21〜23日・12月4日'],
  ['ryukoku-sougou', '龍谷大学', '英語・国語など2科目200点＋調査書50点（スタンダード方式）', '評定×10を加点', 'できる', '11月23・28・29日・12月11日'],
  ['setsunan-sougou', '摂南大学', '適性検査2科目', 'なし', '要項で確認', '前期 11月19・20日'],
  ['kobegakuin-suisen', '神戸学院大学', '適性調査（90分）と志望理由書', '調査書活用型は評定×10（50点）を加点', 'できる', '11月21・22日・12月2日'],
  ['konan-koubo', '甲南大学', '教科科目型：教科のテスト（面接なし、推薦書もいらない）', 'なし', '専願ではない（ほかの学部・学科との併願は不可）', '要項で確認'],
  ['meijo-koubo', '名城大学', '基礎学力調査（面接は専願だけ）', '薬学部だけ3.5以上', '専願か併願かを選ぶ', '11月22日・12月5日'],
])}
<h3>書類・面接・小論文で選ぶ型</h3>
${TBL(['大学', '選考', '評定の基準', '併願', '試験・発表'], [
  ['tokai-suisen', '東海大学', '小論文と面接（体育学部は実技も）', '3.5以上', '第一志望・1つだけ', '11月22日・12月1日'],
  ['sophia-koubo', '上智大学', '書類・学科試問・面接', '学科ごと（英語資格・必履修科目も）', '第一志望・1学科だけ', '11月28日・12月10日'],
  ['fukuoka-suisen', '福岡大学', 'A方式：面接＋試験2科目（100点）', '学部による（人文・経済・商・理・工はなし）', '専願', '11月29日・12月9日'],
])}
<p>評定を点数にする大学の計算は → <a href="/q/chosasho-tensu">公募推薦の調査書は点数になる？</a>　自分の評定を出すなら → <a href="/hyotei-keisan">評定平均の計算機</a></p>
</section>

<section class="ch" id="c4">${NO('04', '倍率')}<h2>公募推薦の、<br>倍率は？</h2>
<p class="lead">テストで選ぶ型は受験者が多く、<mark>全体で3〜8倍、人気の学科は10倍を超えます</mark>。大学が公表している入試結果から計算しました。</p>
${TBL(['大学', '入試', '年度', '人数', '倍率'], [
  ['kindai-suisen', '近畿大学', '推薦入試（一般公募）全体', '2027', '受験60,722→10,900人', '<b>5.6倍</b>（経営学科14.3倍）'],
  ['konan-koubo', '甲南大学', '公募制推薦 教科科目型 全体', '2027', '受験5,793→810人', '<b>7.15倍</b>（経営学部13.16倍）'],
  ['kyosan-koubo', '京都産業大学', '総合評価型／基礎評価型', '2027', '受験9,524→2,948人／9,738→1,191人', '<b>3.2倍／8.2倍</b>'],
  ['setsunan-sougou', '摂南大学', '公募制推薦 前期 全体', '2027', '受験21,441→7,370人', '<b>2.9倍</b>（経営学部5.5倍）'],
  ['ryukoku-sougou', '龍谷大学', '公募推薦〔総合評価型〕スタンダード方式', '2027', '—', '<b>学科で1.44〜27.7倍</b>（経営13.18倍）'],
  ['fukuoka-suisen', '福岡大学', 'A方式推薦（地域枠を含む）全体', '2027', '受験1,854→533人', '<b>3.5倍</b>'],
  ['kobegakuin-suisen', '神戸学院大学', '公募制推薦 全体', '2027', '受験5,983→2,829人', '<b>2.1倍</b>（現代社会学科5.4倍）'],
  ['meijo-koubo', '名城大学', '公募制推薦（専願）全体／（併願）全体', '2027', '受験693→265人／2,225→768人', '<b>2.6倍／2.9倍</b>'],
])}
<p class="small">「→」の左が受験者数、右が合格者数です。倍率は受験者数÷合格者数で、大学が発表した倍率がある場合はその数字です。</p>
<p>2027年度は、近畿・龍谷・摂南で前年より倍率や得点率が上がった学科が多くありました。総合型選抜もふくめた大学ごとの倍率は → <a href="/bairitsu">総合型選抜の倍率一覧</a></p>
</section>

<section class="ch" id="c5">${NO('05', '合格最低点')}<h2>合格最低点は、<br>何割？</h2>
<p class="lead">学科ごとの合格最低点を公表している大学もあります。2027年度の文系の人気学科は、<mark>得点率7割前後</mark>が合格の目安でした。</p>
${TBL(['大学・学科', '方式（満点）', '合格最低点', '得点率'], [
  ['kindai-suisen', '近畿大学 経営学科', 'スタンダード（200点）', '148点・147点（試験日ごと）', '74%前後'],
  ['kindai-suisen', '近畿大学 法律学科', 'スタンダード（200点）', '147点・145点', '73%前後'],
  ['ryukoku-sougou', '龍谷大学 心理学科', 'スタンダード（250点）', '186点', '74.4%'],
  ['ryukoku-sougou', '龍谷大学 日本語日本文学科', 'スタンダード（250点）', '207点', '82.8%'],
  ['setsunan-sougou', '摂南大学 経営学部', '総合評価型スタンダード（275点）', '197点', '71.6%'],
  ['setsunan-sougou', '摂南大学 法学部', '総合評価型スタンダード（275点）', '181点', '65.8%'],
])}
<p>龍谷大学の文系（スタンダード方式）は、学科の得点率の真ん中が<b>72.8%</b>でした。理系は龍谷で40.4〜73.2%、摂南の理工で50%前後と、文系より低い点で合格しています。甲南大学も学科・方式ごとの合格最低点を入試情報サイトで公表しています。</p>
<p>学科ごとの全部の数字は、各大学のページにあります。→ <a href="/daigaku/kindai-suisen#saitei">近畿大学</a>　<a href="/daigaku/ryukoku-sougou#koubo">龍谷大学</a>　<a href="/daigaku/setsunan-sougou#saitei">摂南大学</a>　<a href="/daigaku/konan-koubo">甲南大学</a>　<a href="/daigaku/kyosan-koubo">京都産業大学</a></p>
${SHELF('あわせて読む', ['/suisen', '/shiteiko', '/ryoho', '/bairitsu', '/happyo'])}
</section>`,
    FAQ, gift: '近畿 経営学部 公募推薦', src: [['令和9年度 推薦入学試験結果（一般公募）（近畿大学、2026年12月16日）', 'https://kindai.jp/exam/results/'], ['2027年度 公募制推薦入学試験（教科科目型）合格者数・競争率・合格最低点（甲南大学、2026年11月20日）', 'https://ch.konan-u.ac.jp/information/category-1/2930.html'], ['2027年度 公募推薦入試統計（総合評価型・基礎評価型）（京都産業大学）', 'https://www.kyoto-su.ac.jp/admissions/exam/statistics/'], ['龍谷大学 公募推薦入試〔総合評価型〕入試結果（2027年度・2026年度）', 'https://www.ryukoku.ac.jp/admission/nyushi/data/2027/koubo/sogou.pdf'], ['摂南大学 2027年度公募制推薦入試 前期日程 入試結果', 'https://www.setsunan.ac.jp/admission/faculty/results/files/2027/2027_koubozen.pdf'], ['令和9年度 学校推薦型選抜 状況表（福岡大学）', 'https://nyushi.fukuoka-u.ac.jp/cms/wp-content/uploads/2026/12/suisen2.pdf'], ['2026年度 神戸学院大学 公募制推薦入試 結果', 'https://admission.kobegakuin.ac.jp/kobegakuin_cms/wp-content/uploads/2026%E5%B9%B4%E5%BA%A6%E5%85%AC%E5%8B%9F%E5%88%B6%E6%8E%A8%E8%96%A6%E5%85%A5%E8%A9%A6_%E7%B5%90%E6%9E%9C-1.pdf'], ['名城大学 2026年度 学校推薦型選抜 入試結果', 'https://www.meijo-u.ac.jp/admissions/examination/data/result/pdf/suisen_result_2026.pdf'], ['東海大学 2027年度 公募制学校推薦型選抜 入学試験要項', 'https://www.u-tokai.ac.jp/uploads/2026/06/1151bb64343875d4857d98a45c670f7f.pdf'], ['2027年度 上智大学 入学試験要項 推薦入学試験（公募制）', 'https://adm.sophia.ac.jp/assets/uploads/sites/2/2026/07/2027kobosuisen_application_proc.pdf']], note: NOTE_KB });
}

for (const [f, html] of Object.entries(out)) { fs.mkdirSync(path.dirname(path.join(ROOT, f)), { recursive: true }); fs.writeFileSync(path.join(ROOT, f), html); }
console.log('wrote', Object.keys(out).join(', '));
