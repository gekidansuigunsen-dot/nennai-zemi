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
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const jp = d => { const [y, m, dd] = d.split('-').map(Number); return `${y}年${m}月${dd}日`; };

// 記事ごとの表紙（トップと同じ決まり）
const cover = p => by[p] ? (by[p].c === 'gakubu' ? '/og/cover/' : '/og/thumb/') + by[p].th + '.jpg' : '';
// 柱の外にあるページ（catalog.js に載っていないもの）
const EXTRA = {
  '/jiji/': { t: '時事のまとめ', h: 'なんのための時事か。語り方の3つの作法と、テーマ別の解説。', img: '/og/cover/jiji-hub.jpg' },
  '/kw/': { t: '総合型選抜キーワード辞典', h: '小論文・面接・志望理由書で使える895語を、20の分野に。', img: '/og/kw/index.jpg' },
  '/gakubu/': { t: '学部別の総合型選抜対策', h: '学部ごとに、志望理由書と面接で何を語るか。', img: '/og/cover/hou.jpg' },
};
// 大学別のページ（daigaku/*.html）は自動で拾う：題名は h1、ひと言は .yr、表紙は手引きの表紙
const DAIGAKU = fs.readdirSync(path.join(ROOT, 'daigaku')).filter(f => f.endsWith('.html')).sort().map(f => {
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
<link rel="stylesheet" href="/daigaku/daigaku.css?v=d5">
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
<script src="/tabbar.js?v=3" defer></script>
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
      hasPart: ['/gokui/shibou', '/gakubu/', '/jiji/', '/kw/', '/calendar', ...DAIGAKU].map(p => ({ '@type': 'WebPage', url: B + p })) },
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
<p class="small">「公募推薦」「指定校推薦」は、学校推薦型選抜の中の種類です。年内入試は、この2つの入試をまとめた呼び方です。</p>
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
${card('/calendar')}${card('/giho/hyotei')}${card('/column/oya')}${card('/column/juku')}${card('/column/beikoku-ao')}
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

for (const [f, html] of Object.entries(out)) fs.writeFileSync(path.join(ROOT, f), html);
console.log('wrote', Object.keys(out).join(', '));
