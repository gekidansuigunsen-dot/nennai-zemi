/* キーワードマップ（kw/data.js）から、検索エンジンが読める静的ページを作る。
   出力：kw/index.html（分野の一覧）と kw/<分野>.html（分野ごとの言葉と説明）。
   data.js を直したら、リポジトリの一番上で  node kw/build-pages.js  を実行し、できたHTMLも一緒にコミットする。
   sitemap.xml の /kw/ の行もこのスクリプトが書きかえる。 */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
global.window = {};
require('./data.js');
const { KG, KW } = window;
require('./cols.js');
require('../catalog.js');
const MORE = require('./more.js');
const KCOL = window.KCOL || [], NZ = window.NZ || [];
// 1語1ページのURL（/kw/t/<番号>）。番号は kw/ids.json に残し、data.js の並びが変わっても同じ言葉は同じURLのままにする
const idsPath = path.join(__dirname, 'ids.json');
const IDS = fs.existsSync(idsPath) ? JSON.parse(fs.readFileSync(idsPath, 'utf8')) : {};
let nextId = Math.max(0, ...Object.values(IDS)) + 1;
KW.forEach(w => { if (!IDS[w[0]]) IDS[w[0]] = nextId++; });
fs.writeFileSync(idsPath, JSON.stringify(IDS, null, 0).replace(/,"/g, ',\n"') + '\n');
const tUrl = i => '/kw/t/' + IDS[KW[i][0]];
const byName = {}; KW.forEach((w, i) => byName[w[0]] = i);
const artOf = {}; // 言葉 → この言葉が出てくる記事
const KEXT = window.KEXT || [];
KCOL.forEach(c => { const a = NZ.find(x => x.p === c.p) || KEXT.find(x => x.p === c.p); if (!a) return; c.w.forEach(t => { if (byName[t] != null) (artOf[byName[t]] = artOf[byName[t]] || []).push(a); }); });
// 検索に出すページ：★★★の言葉と、記事に出てくる言葉。それ以外は説明が短いので noindex（ページはあり、リンクもたどれる）
const indexable = i => KW[i][1] === 3 || !!artOf[i];

const B = 'https://nennainyushi.com';
const SITE = '年内入試攻略まるごとゼミ';
// 分野の番号 → [URLの名前, 表示名]。小さい分野はまとめる
const SLUGK = { '学び': 'manabi', '入試': 'nyushi', '社会': 'shakai', 'ビジネス': 'business', '国際': 'kokusai', '心理': 'shinri', '経済': 'keizai', '政治': 'seiji', '人文': 'jinbun', '環境': 'kankyo', '神学': 'shukyo', '医': 'iryo', '福祉': 'fukushi', '芸術': 'geijutsu', 'メディア': 'media', '哲学': 'tetsugaku', '情報': 'joho', '法': 'horitsu', '教育': 'kyoiku', '政策': 'machi', '観光': 'machi', '言語': 'gengo', '食': 'shoku', 'スポーツ': 'sports', '理工': 'riko' };
const SLUG = {}; KG.forEach((g, i) => { SLUG[i] = SLUGK[g[0]]; if (!SLUG[i]) throw new Error('分野のURL名がない: ' + g[0]); });
const NAME = { machi: 'まちづくり・観光' };
const FAC = { // 分野 → 学部ページ（KG の3列目に無いものも足す）
  shakai: ['/gakubu/shakai', '社会学部'], business: ['/gakubu/keiei', '経営学部'], kokusai: ['/gakubu/kokusai', '国際系学部'], shinri: ['/gakubu/shinri', '心理学部'],
  keizai: ['/gakubu/keizai', '経済学部'], seiji: ['/gakubu/hou', '法学部'], iryo: ['/gakubu/kango', '看護学部'], fukushi: ['/gakubu/fukushi', '社会福祉学部'],
  joho: ['/gakubu/ds', 'データサイエンス学部'], horitsu: ['/gakubu/hou', '法学部'], kyoiku: ['/gakubu/kyoiku', '教育学部'], geijutsu: ['/gakubu/design', 'デザイン学部'], machi: ['/gakubu/kenchiku', '建築学部'],
  nyushi: ['/sogo', '総合型選抜とは'], gengo: ['/gakubu/gaikokugo', '外国語学部'], shoku: ['/gakubu/eiyo', '栄養学部'], sports: ['/gakubu/sports', 'スポーツ科学部'], riko: ['/gakubu/riko', '理工学部'],
};
const ORDER = ['manabi', 'nyushi', 'shakai', 'business', 'kokusai', 'shinri', 'keizai', 'seiji', 'horitsu', 'kyoiku', 'iryo', 'fukushi', 'joho', 'media', 'kankyo', 'jinbun', 'tetsugaku', 'shukyo', 'geijutsu', 'machi', 'gengo', 'shoku', 'sports', 'riko'];

const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const groups = {};
KW.forEach((w, i) => { const s = SLUG[w[2]]; (groups[s] = groups[s] || { slug: s, name: NAME[s] || KG[w[2]][1], words: [] }).words.push(i); });
ORDER.forEach(s => groups[s].words.sort((a, b) => KW[b][1] - KW[a][1] || a - b));
const where = i => SLUG[KW[i][2]];
const anchor = i => 'w' + i;
const termHref = i => tUrl(i);
const mapHref = t => '/asobu?kw=' + encodeURIComponent(t);
const stars = n => '★'.repeat(n) + '<span class="off">' + '★'.repeat(3 - n) + '</span>';
const today = new Date().toISOString().slice(0, 10);

const CSS = `
:root{--ink:#16181d;--sub:#545a63;--paper:#f6f4ee;--card:#fff;--line:#dcd8cd;--ac:#1e4fb0;--acs:#e5ecfa}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--paper);color:var(--ink);font-family:"Noto Sans JP","Hiragino Sans",system-ui,sans-serif;line-height:1.9;font-size:16px;padding-bottom:96px}
a{color:inherit}
.kp{max-width:760px;margin:0 auto;padding:22px 18px 40px}
.crumb{font-size:12.5px;color:var(--sub);margin:0 0 18px;letter-spacing:.04em}
.crumb a{text-underline-offset:3px}
.kick{font-size:12.5px;font-weight:700;letter-spacing:.18em;color:var(--ac);margin:0}
h1{font-size:clamp(1.55rem,6.4vw,2.2rem);line-height:1.45;margin:6px 0 14px;font-weight:900;letter-spacing:.02em}
h1 small{display:block;font-size:.5em;font-weight:500;color:var(--sub);letter-spacing:.06em;margin-top:6px}
.lead{margin:0 0 18px;font-size:15.5px}
.note{font-size:13px;color:var(--sub);margin:0 0 22px}
.btns{display:flex;flex-wrap:wrap;gap:10px;margin:0 0 28px}
.btn{display:inline-flex;align-items:center;gap:6px;padding:10px 16px;border-radius:999px;background:var(--ink);color:#fff;text-decoration:none;font-size:14px;font-weight:700}
.btn.ghost{background:transparent;color:var(--ink);border:1.5px solid var(--ink)}
.toc{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 30px;padding:0;list-style:none}
.toc a{display:block;padding:6px 12px;border-radius:999px;background:var(--card);border:1px solid var(--line);font-size:13px;text-decoration:none}
.toc a b{color:var(--ac);margin-left:4px;font-weight:700}
h2{font-size:1.15rem;margin:34px 0 12px;padding-top:14px;border-top:2px solid var(--ink);letter-spacing:.04em}
h2 small{font-weight:500;color:var(--sub);font-size:.78em;margin-left:8px}
.terms{display:grid;gap:10px;margin:0;padding:0}
.t{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px 16px 12px;scroll-margin-top:16px}
.t:target{outline:3px solid var(--ac);outline-offset:2px}
.t h3{margin:0;font-size:1.06rem;line-height:1.55;display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 10px}
.t h3 .s{font-size:11.5px;color:#c7871a;letter-spacing:.08em;font-weight:500}
.t h3 .s .off{color:#ddd6c6}
.t p{margin:6px 0 0;font-size:15px;line-height:1.85}
.t .nx{margin:8px 0 0;font-size:13px;color:var(--sub);display:flex;flex-wrap:wrap;gap:4px 10px;align-items:baseline}
.t .nx a{color:var(--ac);text-underline-offset:3px}
.t .mp{display:inline-block;margin-top:6px;font-size:12.5px;color:var(--sub);text-underline-offset:3px}
.cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:0 0 10px;padding:0;list-style:none}
.cards a{display:block;height:100%;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px 14px 12px;text-decoration:none}
.cards b{display:block;font-size:1rem}
.cards .c{color:var(--ac);font-weight:700;font-size:13px}
.cards small{display:block;margin-top:4px;font-size:12.5px;line-height:1.7;color:var(--sub)}
.fac{margin:30px 0 0;padding:16px 18px;border-radius:14px;background:var(--acs)}
.fac p{margin:0 0 8px;font-size:14.5px}
.next{margin:34px 0 0;padding:0;list-style:none;display:grid;gap:8px}
.next a{display:block;padding:12px 14px;border-radius:12px;background:var(--card);border:1px solid var(--line);text-decoration:none;font-size:14.5px}
.upd{margin:28px 0 0;font-size:12.5px;color:var(--sub)}
.t h3 a{text-decoration:none}
.t h3 a:hover{text-decoration:underline;text-underline-offset:3px}
.def{margin:6px 0 18px;padding:22px 22px;border-radius:16px;background:var(--card);border:1px solid var(--line)}
.def p{margin:0;font-size:17.5px;line-height:2;font-weight:500}
.lv{margin:0 0 8px;font-size:13.5px;color:var(--sub);line-height:1.8}
.lv .s{font-size:13px;color:#c7871a;letter-spacing:.08em;margin-right:10px}
.lv .s .off{color:#ddd6c6}
.rel small{color:var(--ink);opacity:.78}
.next small{display:block;margin-top:2px;font-size:12.5px;color:var(--sub);line-height:1.7}
.btns.end{margin:34px 0 0}
@media (max-width:380px){.cards{grid-template-columns:minmax(0,1fr)}}
`;

function head({ url, title, desc, og, ld, noindex }) {
  return `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${B}${url}">${noindex ? '\n<meta name="robots" content="noindex,follow">' : ''}
<meta name="theme-color" content="#f6f4ee">
<link rel="icon" type="image/png" href="/favicon.png">
<link rel="manifest" href="/manifest.json"><link rel="apple-touch-icon" href="/img/pwa/apple-touch-icon.png"><meta name="apple-mobile-web-app-title" content="まるごとゼミ"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><script>if("serviceWorker"in navigator)addEventListener("load",function(){navigator.serviceWorker.register("/sw.js")})</script><script src="/a2hs.js?v=3" defer></script>
<meta property="og:type" content="article">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:site_name" content="${SITE}">
<meta property="og:url" content="${B}${url}">
<meta property="og:image" content="${B}/og/${og}.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="ja_JP">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${B}/og/${og}.jpg">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;500;700;900&display=swap" onload="this.onload=null;this.rel='stylesheet'"><noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;500;700;900&display=swap"></noscript>
<link rel="stylesheet" href="/nzh.css?v=6">
<style>${CSS}</style>
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body>
<header class="nzh"><div class="nzh-in"><a class="nzh-b" href="/"><b>年内入試攻略<i>まるごとゼミ</i></b><small>総合型選抜9年選手運営</small></a></div></header>
<main class="kp">
`;
}
const foot = `</main>
<aside class="nza" aria-label="執筆者"><p class="nza-k">執筆者</p><div class="nza-in"><img src="/favicon.png" alt="" width="56" height="56" loading="lazy"><div><b>総合型選抜9年選手</b><small>年内入試攻略まるごとゼミ 運営</small><p class="nza-d">執筆日 <time datetime="2026-12-08">2026年12月8日</time><span>更新日 <time datetime="2026-12-08">2026年12月8日</time></span></p><p>総合型選抜専門塾のトップ講師として8年勤務。1,000人以上の授業を行い、合格をサポートしてきた。総合型選抜がAO入試と呼ばれていた時代からの老害。</p><a href="/about">プロフィールを見る →</a></div></div></aside>
<footer class="kwf"><div class="nzf"><small>© 2026 年内入試攻略まるごとゼミ</small><a href="/about">運営者情報</a><a href="/privacy">プライバシーポリシー</a><a href="https://lin.ee/QtevyPN" target="_blank" rel="noopener">お問い合わせ</a></div></footer>
<script src="/t.js?v=app2" defer></script>
<script src="/tabbar.js?v=9kk5ui" defer></script>
</body>
</html>
`;
const PUB = { '@type': 'Organization', '@id': B + '/#org', name: SITE, url: B + '/' };
const AUTHOR = { '@type': 'Person', '@id': B + '/about#person', name: '総合型選抜9年選手', url: B + '/about' };
const crumbLd = list => ({ '@type': 'BreadcrumbList', itemListElement: list.map((x, i) => Object.assign({ '@type': 'ListItem', position: i + 1, name: x[0] }, x[1] ? { item: B + x[1] } : {})) });

// ---- 分野ごとのページ
const out = {};
ORDER.forEach((s, gi) => {
  const g = groups[s];
  const n = g.words.length;
  const top3 = g.words.slice(0, 4).map(i => KW[i][0]);
  const url = '/kw/' + s;
  const title = `${g.name}キーワード${n}語一覧｜総合型選抜・小論文・面接で使う言葉｜${SITE}`;
  const desc = `総合型選抜の小論文・面接・志望理由書で使える${g.name}の言葉${n}語を、ひと言の説明とつながる言葉で整理。${top3.join('、')}など。総合型選抜9年選手が作ったキーワードマップ。`;
  const fac = FAC[s];
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'DefinedTermSet', '@id': B + url + '#set', name: `${g.name}のキーワード`, url: B + url, inLanguage: 'ja', description: desc, author: AUTHOR, publisher: PUB, dateModified: today,
      hasDefinedTerm: g.words.map(i => ({ '@type': 'DefinedTerm', name: KW[i][0], description: KW[i][3], url: B + url + '#' + anchor(i) })) },
    crumbLd([['トップ', '/'], ['キーワードマップ', '/kw/'], [g.name]]) ] };
  let h = head({ url, title, desc, og: 'kw/' + s, ld });
  h += `<p class="crumb"><a href="/">トップ</a> ／ <a href="/kw/">キーワードマップ</a> ／ ${esc(g.name)}</p>
<p class="kick">キーワード</p>
<h1>${esc(g.name)}のキーワード${n}語<small>総合型選抜キーワードマップ</small></h1>
<p class="lead">小論文や面接で${esc(g.name)}の話題が出たときに、知っておくと話が深くなる言葉を集めました。★が多いほど、総合型選抜でよく出る大事な言葉です。気になった言葉は「つながる言葉」から、となりの言葉へたどれます。</p>
<div class="btns"><a class="btn" href="${mapHref(KW[g.words[0]][0])}">言葉の地図で遊ぶ →</a><a class="btn ghost" href="/kw/">分野の一覧へ</a></div>
<div class="terms">
`;
  g.words.forEach(i => {
    const w = KW[i];
    const rel = w[4].slice(0, 6).filter(x => KW[x]);
    h += `<section class="t" id="${anchor(i)}"><h3><a href="${tUrl(i)}">${esc(w[0])}</a><span class="s" aria-label="重要度${w[1]}">${stars(w[1])}</span></h3><p>${esc(w[3])}</p>` +
      (rel.length ? `<p class="nx"><span>つながる言葉</span>${rel.map(x => `<a href="${termHref(x)}">${esc(KW[x][0])}</a>`).join('')}</p>` : '') +
      `</section>\n`;
  });
  h += `</div>\n`;
  if (fac) h += `<div class="fac"><p>${esc(g.name)}の言葉を、志望理由書や面接でどう使うかは、学部ページでくわしく書いています。</p><a class="btn" href="${fac[0]}">${esc(fac[1])}の総合型選抜対策を読む →</a></div>\n`;
  const others = ORDER.filter(o => o !== s).slice(0, 19);
  h += `<h2>ほかの分野のキーワード</h2><ul class="toc">${others.map(o => `<li><a href="/kw/${o}">${esc(groups[o].name)}<b>${groups[o].words.length}</b></a></li>`).join('')}</ul>
<p class="upd">更新日：${today}　監修：<a href="/about">総合型選抜9年選手</a></p>
`;
  out[`kw/${s}.html`] = h + foot;
});

// ---- 一覧ページ
{
  const url = '/kw/';
  const N = KW.length;
  const title = `総合型選抜キーワードマップ｜小論文・面接・志望理由書で使える${N}語｜${SITE}`;
  const desc = `総合型選抜・学校推薦型選抜の小論文、面接、志望理由書で使える言葉${N}語を、社会学・経済学・心理学・国際・教育など${ORDER.length}の分野に分けて、ひと言の説明つきで整理したキーワードマップ。`;
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'CollectionPage', '@id': B + url, name: '総合型選抜キーワードマップ', url: B + url, inLanguage: 'ja', description: desc, author: AUTHOR, publisher: PUB, dateModified: today,
      hasPart: ORDER.map(s => ({ '@type': 'DefinedTermSet', name: groups[s].name + 'のキーワード', url: B + '/kw/' + s })) },
    crumbLd([['トップ', '/'], ['キーワードマップ']]) ] };
  let h = head({ url, title, desc, og: 'kw/index', ld });
  h += `<p class="crumb"><a href="/">トップ</a> ／ キーワードマップ</p>
<p class="kick">総合型選抜キーワードマップ</p>
<h1>総合型選抜キーワードマップ<small>小論文・面接・志望理由書で使える${N}語</small></h1>
<p class="lead">小論文のテーマ、面接で聞かれる時事、志望理由書で書きたい学問の話。そこで使える言葉を、${ORDER.length}の分野に分けて${N}語集めました。どれも、ひと言で言える短い説明つきです。</p>
<p class="note">言葉を知っているだけでは合格しません。大事なのは、その言葉で自分の経験や問いを説明できることです。まず★★★の言葉から、自分の体験とつなげて読んでみてください。</p>
<div class="btns"><a class="btn" href="/asobu">言葉の地図・4択で遊ぶ →</a><a class="btn ghost" href="/shindan">学部診断をする</a></div>
<h2>分野から探す<small>${ORDER.length}分野・${N}語</small></h2>
<ul class="cards">
${ORDER.map(s => { const g = groups[s]; return `<li><a href="/kw/${s}"><b>${esc(g.name)}</b><span class="c">${g.words.length}語</span><small>${g.words.slice(0, 3).map(i => esc(KW[i][0])).join('・')} など</small></a></li>`; }).join('\n')}
</ul>
<h2>まず押さえたい★★★の言葉</h2>
<ul class="toc">
${ORDER.map(s => groups[s].words.filter(i => KW[i][1] === 3).slice(0, 3)).flat().map(i => `<li><a href="${tUrl(i)}">${esc(KW[i][0])}</a></li>`).join('')}
</ul>
<ul class="next">
<li><a href="/gokui/shibou">言葉を志望理由書でどう使うか → 志望理由書の極意</a></li>
<li><a href="/jiji/">面接・小論文に出る時事 → ゼロから時事</a></li>
<li><a href="/giho/logic">考えを組み立てる → ロジカルシンキング</a></li>
</ul>
<p class="upd">更新日：${today}　監修：<a href="/about">総合型選抜9年選手</a></p>
`;
  out['kw/index.html'] = h + foot;
}


// ---- 1語1ページ
const LV = { 3: '総合型選抜の小論文・面接で、とくによく出る言葉です。自分の言葉で説明できるようにしておきましょう。', 2: '知っていると、小論文や面接の話に深みが出る言葉です。', 1: 'この分野をもっと深く学びたい人向けの言葉です。' };
fs.mkdirSync(path.join(ROOT, 'kw', 't'), { recursive: true });
for (const f of fs.readdirSync(path.join(ROOT, 'kw', 't'))) if (f.endsWith('.html')) fs.unlinkSync(path.join(ROOT, 'kw', 't', f));
KW.forEach((w, i) => {
  const s = where(i), g = groups[s], url = tUrl(i), fac = FAC[s];
  const rel = w[4].filter(x => KW[x]).slice(0, 8);
  const same = g.words.filter(x => x !== i && rel.indexOf(x) < 0 && KW[x][1] === 3).slice(0, 8);
  const arts = artOf[i] || [];
  const title = `${w[0]}とは？意味をひと言で｜総合型選抜キーワードマップ（${g.name}）｜${SITE}`;
  const desc = `${w[0]}とは、${w[3]}${rel.length ? 'つながる言葉は' + rel.slice(0, 3).map(x => KW[x][0]).join('、') + 'など。' : ''}総合型選抜の小論文・面接で使える言葉を、総合型選抜9年選手が整理したキーワードマップです。`;
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'DefinedTerm', '@id': B + url + '#term', name: w[0], description: w[3], url: B + url, inLanguage: 'ja',
      inDefinedTermSet: { '@type': 'DefinedTermSet', name: g.name + 'のキーワード', url: B + '/kw/' + s } },
    crumbLd([['トップ', '/'], ['キーワードマップ', '/kw/'], [g.name, '/kw/' + s], [w[0]]]) ] };
  let h = head({ url, title, desc, og: 'kw/' + s, ld, noindex: !indexable(i) });
  h += `<p class="crumb"><a href="/">トップ</a> ／ <a href="/kw/">キーワードマップ</a> ／ <a href="/kw/${s}">${esc(g.name)}</a> ／ ${esc(w[0])}</p>
<p class="kick">${esc(g.name)}のキーワード</p>
<h1>${esc(w[0])}とは<small>総合型選抜キーワードマップ</small></h1>
<div class="def"><p>${esc(w[3])}</p></div>
<p class="lv"><span class="s" aria-label="重要度${w[1]}">${stars(w[1])}</span>${LV[w[1]]}</p>
`;
  const mo = MORE[w[0]];
  if (mo) h += `<h2>${esc(w[0])}を、もう少しくわしく</h2>
${mo.p.map(x => `<p>${esc(x)}</p>`).join('\n')}
<p class="note">出典：${mo.src.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${esc(t)}</a>`).join('、')}</p>
`;
  if (rel.length) h += `<h2>つながる言葉<small>${rel.length}語</small></h2>
<p class="note">「${esc(w[0])}」を説明するときは、つながる言葉と比べたり、組み合わせたりすると、話に筋が通ります。</p>
<ul class="cards rel">
${rel.map(x => `<li><a href="${tUrl(x)}"><b>${esc(KW[x][0])}</b><small>${esc(KW[x][3])}</small></a></li>`).join('\n')}
</ul>
`;
  if (arts.length) h += `<h2>この言葉が出てくる記事</h2>
<ul class="next">
${arts.map(a => `<li><a href="${a.p}">${esc(a.t)}${a.h ? `<small>${esc(a.h)}</small>` : ''}</a></li>`).join('\n')}
</ul>
`;
  if (fac) h += `<div class="fac"><p>「${esc(w[0])}」のような${esc(g.name)}の言葉を、志望理由書や面接でどう使うかは、学部ページでくわしく書いています。</p><a class="btn" href="${fac[0]}">${esc(fac[1])}の総合型選抜対策を読む →</a></div>
`;
  if (same.length) h += `<h2>${esc(g.name)}でよく出るほかの言葉</h2>
<ul class="toc">${same.map(x => `<li><a href="${tUrl(x)}">${esc(KW[x][0])}</a></li>`).join('')}</ul>
`;
  h += `<div class="btns end"><a class="btn" href="${mapHref(w[0])}">言葉の地図でつながりを見る →</a><a class="btn ghost" href="/kw/${s}">${esc(g.name)}の言葉をすべて見る</a></div>
<p class="upd">更新日：${today}　監修：<a href="/about">総合型選抜9年選手</a></p>
`;
  out[`kw/t/${IDS[w[0]]}.html`] = h + foot;
});

for (const [f, html] of Object.entries(out)) fs.writeFileSync(path.join(ROOT, f), html);

// ---- sitemap.xml の /kw/ の行を入れかえる
const smPath = path.join(ROOT, 'sitemap.xml');
let sm = fs.readFileSync(smPath, 'utf8').split('\n').filter(l => !l.includes(B + '/kw/')).join('\n');
const rows = ['/kw/', ...ORDER.map(s => '/kw/' + s), ...KW.map((w, i) => i).filter(indexable).map(tUrl)].map(u => `  <url><loc>${B}${u}</loc><lastmod>${today}</lastmod></url>`).join('\n');
sm = sm.replace('</urlset>', rows + '\n</urlset>');
fs.writeFileSync(smPath, sm);
console.log('wrote', Object.keys(out).length, 'pages;', KW.length, 'words');
