// 小論文の過去問 貯蔵庫 /shoronbun-kakomon と、お題ルーレット /shoronbun-odai を作る。
//   node hub/build-shoronbun.js   何度流しても同じ結果。中身は hub/shoronbun-data.js、動きは /shoronbun.js、見た目は /shoronbun.css
// 読み込み番号（KV）は、shoronbun.js か shoronbun.css を変えたら上げる。
const fs = require('fs'), path = require('path');
const { SYS, KATA, PAST, ODAI } = require('./shoronbun-data.js');
const R = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(R, f), 'utf8');
const KV = 'sb2', MOD = '2026-12-28', MODJ = '2026年12月28日', ORG = 'https://nennainyushi.com', SITE = '年内入試攻略まるごとゼミ', DATE = '2026-12-24', DJ = '2026年12月24日';
const BASE = rd('joken/kisotsu.html');
const cut = (a, b) => { const x = BASE.indexOf(a), y = BASE.indexOf(b, x); if (x < 0 || y < 0) throw Error('部品が見つからない: ' + a); return BASE.slice(x, y + b.length); };
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const KN = Object.fromEntries(KATA.map(k => [k[0], k[1]])), SN = Object.fromEntries(SYS.map(s => [s[0], s[1]]));
for (const p of PAST) if (!KN[p.k] || !SN[p.s] || (p.x && !SN[p.x]) || !/^https:/.test(p.l) || (p.d && !fs.existsSync(path.join(R, `${p.d[0] === '/' ? p.d : 'daigaku/' + p.d}.html`)))) throw Error('データの誤り: ' + p.u + p.t);
for (const o of ODAI) if (!KN[o[1]] || !SN[o[0]] || o[5].length !== 3 || (o[1] === 'yo') !== !!o[6]) throw Error('お題の誤り: ' + o[2]);
const REAL = PAST.filter(p => !p.dup), N = REAL.length, U = new Set(REAL.map(p => p.u)).size, M = ODAI.length, G = REAL.filter(p => p.g).length;
// 同じ大学の問題は続けて並べる
const of_ = s => { const a = PAST.filter(p => p.s === s).concat(PAST.filter(p => p.x === s)), us = [...new Set(a.map(p => p.u))]; return us.flatMap(u => a.filter(p => p.u === u)); };
const yr = p => p.y || '2026年度', KEYS = SYS.map(([s, , t], i) => `<button type="button" data-s="${s}" aria-pressed="${!i}">${t}</button>`).join('');

const page = ({ url, name, T, D, FAQ, img, body, main, last }) => {
  const IMG = `${ORG}/og/share/${img}.jpg`;
  const ld = { '@context': 'https://schema.org', '@graph': [
    { ...main, '@id': `${ORG}${url}#main`, name, description: D, url: ORG + url, inLanguage: 'ja', isAccessibleForFree: true, image: IMG, datePublished: DATE, dateModified: MOD,
      author: { '@type': 'Person', '@id': ORG + '/about#person', name: '総合型選抜9年選手', url: ORG + '/about' }, publisher: { '@type': 'Organization', '@id': ORG + '/#org', name: SITE, url: ORG + '/' } },
    { '@type': 'FAQPage', '@id': `${ORG}${url}#faq`, mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    { '@type': 'BreadcrumbList', itemListElement: [['トップ', '/'], ['総合型選抜とは', '/sogo'], [name, url]].map(([n, u], k) => ({ '@type': 'ListItem', position: k + 1, name: n, item: ORG + u })) },
  ] };
  fs.writeFileSync(path.join(R, url.slice(1) + '.html'), `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${T}</title>
<meta name="description" content="${esc(D)}">
<link rel="canonical" href="${ORG}${url}">
${cut('<meta name="theme-color"', '/a2hs.js?v=3" defer></script>')}
<meta property="og:type" content="article">
<meta property="og:title" content="${T}">
<meta property="og:description" content="${esc(D)}">
<meta property="og:site_name" content="${SITE}">
<meta property="og:url" content="${ORG}${url}">
<meta property="og:image" content="${IMG}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="ja_JP">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${IMG}">
${cut('<link rel="preconnect" href="https://fonts.googleapis.com">', '/nzh.css?v=6">')}
<link rel="stylesheet" href="/shoronbun.css?v=${KV}">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body style="--c1:#ff7a59;--c2:#ffd36b;--c3:#ff6fa3;--c4:#7a8bff">
${cut('<header class="nzh">', '</header>')}
<main class="page">
<nav class="crumb" aria-label="パンくずリスト"><a href="/">トップ</a><span>/</span><a href="/sogo">総合型選抜とは</a><span>/</span>${name}</nav>
${body}
<section class="ch" id="faq"><p class="no"><b>Q</b></p><h2>よくある質問</h2><div class="faq">
${FAQ.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('\n')}
</div></section>

${cut('<link rel="stylesheet" href="/gift7.css', '</section>')}
${last}
${cut('<aside class="nza"', '</aside>').replace(/<time datetime="[^"]*">[^<]*<\/time>/g, `<time datetime="${MOD}">${MODJ}</time>`)}
</main>
<footer>${name}<br>監修｜総合型選抜9年選手${BASE.slice(BASE.indexOf('<nav class="sitelinks"')).replace('<script src="/t.js', `<script src="/shoronbun.js?v=${KV}" defer></script>\n<script src="/t.js`)}`);
  console.log(url, 'OK');
};
const LC = cut('<link rel="stylesheet" href="/lc.css', '</aside>');

// ---- 貯蔵庫
const row = p => `<article class="sb-r" data-k="${p.k}" data-g="${p.g ? 1 : 0}"><p class="u"><b>${p.u}</b>${p.f}</p><h3>${p.t}</h3><p class="q">${p.q}</p><p class="m"><b>${KN[p.k]}</b>　${[yr(p), p.m, p.j ? p.j + '分' : '', p.n || ''].filter(Boolean).join('・')}</p><p class="l"><a href="${esc(p.l)}" target="_blank" rel="noopener">${p.i === 2 ? '大学のページでテーマを見る' : p.i ? '大学の資料（出題意図・解答例）' : '大学のPDFで設問を読む'}</a>${p.d ? `<a href="${p.d[0] === '/' ? p.d : '/daigaku/' + p.d}">${p.d[0] === '/' ? '慶應の小論文を学部別に' : 'この大学の入試'}</a>` : ''}</p></article>`;
const cnt = KATA.map(k => [...k, REAL.filter(p => p.k === k[0]).length]).sort((a, b) => b[3] - a[3]);
page({
  url: '/shoronbun-kakomon', name: '小論文の過去問 貯蔵庫', img: 'shoronbun-kakomon-2', main: { '@type': 'CollectionPage' },
  T: `小論文の過去問 学部別${N}問｜テーマ一覧と字数・公式の問題へのリンク｜${SITE}`,
  D: `総合型選抜・学校推薦型選抜・一般選抜の小論文で実際に出たテーマを、${U}大学${N}問、15の学部系統に分けて集めました。何を問われたか、字数と時間、大学が公開している過去問へのリンクつき。法・経済・看護・教育・心理・福祉・理工・芸術など。`,
  FAQ: [
    ['設問や課題文の原文は、読めますか？', '各問の「大学のPDFで設問を読む」から、大学の公式サイトで読めます。設問と課題文は大学や著者の著作物なので、このページにはテーマと問われ方をまとめた文だけを載せています。課題文は、大学側でも伏せられていることがあります。'],
    ['志望校の過去問がありません。どうすればいいですか？', 'まず大学の入試サイトで「過去問題」や「出題意図」を探してください。見つからなければ、オープンキャンパスや入試課で見られるか聞くのが早道です。それでもない場合は、同じ学部系統のほかの大学の問題で練習できます。'],
    ['小論文の過去問は、何年分解けばいいですか？', '志望校で公開されている分は、全部読んでおきたいところです。同じ学部では、テーマが変わっても問い方と字数が似ていることがよくあります。'],
    ['一般選抜の小論文も入っていますか？', `入っています。${N}問のうち${G}問が一般選抜で、国公立大学の後期日程と、慶應義塾大学が中心です。画面の「一般選抜」を押すと、それだけに絞れます。総合型選抜や学校推薦型選抜を受ける人にも、同じ学部のよい練習になります。`],
  ],
  body: `
<section class="sb" id="sb" data-p="kakomon" aria-labelledby="h">
  <h1 id="h">小論文の過去問 貯蔵庫</h1>
  <p class="sb-l">総合型も、推薦も、一般選抜も。実際に出たもの。</p>
  <div class="sb-a"><output class="sb-n" aria-live="polite"><span id="sb-n">${of_('hou').length}</span><small>問</small></output><p class="sb-w"><b id="sb-g">${SN.hou}</b><span id="sb-y">下に出しています</span></p></div>
  <div class="sb-q"><div class="sb-b" role="group" aria-label="入試の種類"><button type="button" data-g="" aria-pressed="true">すべて</button><button type="button" data-g="0" aria-pressed="false">総合型・推薦</button><button type="button" data-g="1" aria-pressed="false">一般選抜</button></div>
  <div class="sb-k" role="group" aria-label="学部系統">${KEYS}</div></div>
</section>
<p class="small" style="margin-top:12px">大学が公式サイトで公開している${U}大学${N}問です。設問の原文は載せず、テーマと問われ方をまとめて、大学の過去問へリンクしています。</p>
<div class="sb-kt" role="group" aria-label="型でしぼる">${KATA.map(k => `<button type="button" data-k="${k[0]}" aria-pressed="false"><span>${k[1]}</span></button>`).join('')}</div>
${SYS.map(([s, n]) => `<section class="sb-s" id="s-${s}" data-s="${s}" data-n="${n}"><h2>${n}の小論文</h2>
${of_(s).map(row).join('\n')}
<a class="sb-x" href="/shoronbun-odai#${s}">${n}の練習お題をまわす</a></section>`).join('\n')}

${LC}

<section class="ch" id="c1"><p class="no"><b>01</b></p><h2>${N}問を並べると、<br>型は6つ。</h2>
<p class="lead">防犯カメラも、培養肉も、ランドセルも。テーマはばらばらですが、<mark>問われ方は6つに分けられます。</mark></p>
<div class="tw"><table><thead><tr><th>型</th><th class="n">数</th><th>何を書くか</th></tr></thead><tbody>
${cnt.map(k => `<tr><th style="min-width:7.6em">${k[1]}</th><td class="n"><b>${k[3]}</b></td><td>${k[2]}</td></tr>`).join('')}</tbody></table></div>
<p class="small">型の分け方は、このサイトで決めたものです。2つの型にまたがる問題は、中心になっているほうに入れています。</p>
<h3>使い方は、先に同じ型を3問</h3><p>志望校の過去問を1問読んで、型を確かめます。次に、ほかの大学から同じ型の問題を探して書いてみる。志望校の過去問を使い切らずに練習できます。</p>
<p>公開されている過去問が足りないときは → <a href="/shoronbun-odai">小論文お題ルーレット</a>　組み立て方は → <a href="/shoronbun">小論文の書き方</a>　マス目の決まりは → <a href="/shoronbun-genkou">原稿用紙の使い方</a></p>
</section>
`,
  last: `<section class="srcs" aria-labelledby="src-h"><h2 id="src-h">出典</h2>
<p>それぞれの大学の公式サイトで公開されている過去問題、出題意図、解答例から作りました（${MODJ}までに確認）。各問のリンクが出典です。大学がページを移すと開けなくなることがあります。時間と字数は、資料か募集要項に書かれていたものだけを載せています。試験の形式は年度で変わるので、出願の前には必ずその年度の募集要項を確認してください。このページは受験指導のためにまとめたもので、大学の公式の資料ではありません。</p></section>`,
});

// ---- ルーレット
const f = ODAI.find(o => o[0] === 'hou');
const past = Object.fromEntries(SYS.map(([s]) => [s, of_(s).filter((p, i, a) => a.slice(0, i).filter(q => q.k === p.k).length < 3).map(p => [KN[p.k], p.u, p.f, p.t, [yr(p), p.m, p.n || ''].filter(Boolean).join('・')])]));
page({
  url: '/shoronbun-odai', name: '小論文お題ルーレット', img: 'shoronbun-odai', main: { '@type': 'WebApplication', applicationCategory: 'EducationalApplication', operatingSystem: 'All', offers: { '@type': 'Offer', price: '0', priceCurrency: 'JPY' } },
  T: `小論文のテーマ・お題${M}題｜学部を選んで回す練習問題ルーレット｜${SITE}`,
  D: `学部を選んで回すと、小論文の練習お題が1つ出る無料の道具です。総合型選抜・学校推薦型選抜・一般選抜の過去問${N}問の型をもとに作った${M}題。書く前の手がかり3つと、時間をはかる時計つき。看護・教育・経済・法・心理・福祉・理工など15の学部系統。`,
  FAQ: [
    ['このお題は、実際に出た入試問題ですか？', `いいえ。大学の過去問${N}問の型をもとに、このサイトで作った練習用のお題です。実際に出た問題は「小論文の過去問 貯蔵庫」にまとめています。`],
    ['1つのお題に、どのくらい時間をかければいいですか？', '本番の時間に合わせるのが基本です。60分で800字なら、最初の15分は書かずに考えて、最後の5分は読み返しに残すと、途中で話がそれにくくなります。'],
    ['書いた小論文は、だれに見てもらえばいいですか？', '国語の先生か、志望する学部に近い教科の先生に頼むのがおすすめです。「わからないところに線を引いてください」と頼むと、点数だけのときより直しやすくなります。'],
    ['手がかりは、見てから書いてもいいですか？', '最初の数回は見てかまいません。慣れてきたら、まず自分で問いを3つ出してから開いて、見落としていたものを確かめてください。'],
  ],
  body: `
<section class="sb o" id="sb" data-p="odai" aria-labelledby="h">
  <h1 id="h">小論文お題ルーレット</h1>
  <p class="sb-l">学部を選んで、まわす。出たお題で1本書く。</p>
  <div class="sb-v" aria-live="polite"><div class="g">${SN.hou}　${KN[f[1]]}</div><div class="sb-o">${f[2]}</div><div class="sb-m">${f[3]}分 ／ ${f[4]}字以内がめやす</div></div>
  <div class="sb-f"><button type="button" class="sb-go" id="sb-go">まわす</button></div>
  <div class="sb-q">
    <div class="sb-t" id="sb-t" hidden><b>課題文</b><div></div></div>
    <div class="sb-b"><button type="button" id="sb-th" aria-pressed="false">手がかり</button><button type="button" id="sb-tt" aria-pressed="false">時間をはかる</button><button type="button" id="sb-tc">コピー</button></div>
    <p class="sb-c" id="sb-c" aria-live="polite"></p>
    <ol class="sb-h" id="sb-h" hidden></ol>
    <div class="sb-k" role="group" aria-label="学部系統">${KEYS}</div>
  </div>
</section>
<p class="small" style="margin-top:12px">お題はどれも、過去問の型をもとにこのサイトで作った練習用です。実際の入試問題ではありません。</p>

<section class="sb-s" aria-labelledby="sb-ph"><h2 id="sb-ph"><span id="sb-pn">${SN.hou}</span>で、<br>実際に出た問題。</h2><div id="sb-pl"></div>
<a class="sb-x g" id="sb-pa" href="/shoronbun-kakomon#hou">過去問の貯蔵庫で、もっと見る</a></section>

${LC}

<section class="ch" id="c1"><p class="no"><b>01</b></p><h2>お題が出たら、<br>書く前の15分。</h2>
<p class="lead">すぐに書き始めると、たいてい真ん中で止まります。<mark>先に考える時間を取る</mark>だけで変わります。</p>
<ol class="pts"><li>お題の言葉を1つ選んで、自分の言葉で言いかえる</li><li>反対の立場の人なら何と言うかを、1行で書く</li><li>自分が見たこと、したことから、使える例を1つ決める</li><li>最後の1文を先に書いて、そこへ向かって並べる</li></ol>
<p>段落の組み立てと800字の例文は → <a href="/shoronbun">小論文の書き方</a></p>
</section>

<section class="ch"><p class="no"><b>02</b></p><h2>お題の一覧<br>${M}題</h2>
<p>まわさずに選びたい人はこちらから。「要約して意見」の課題文は、上のルーレットで出たときに読めます。</p>
${SYS.map(([s, n]) => `<details class="sb-d" data-s="${s}" data-n="${n}"><summary>${n}</summary><ol>${ODAI.filter(o => o[0] === s).map(o => `<li data-k="${o[1]}" data-kn="${KN[o[1]]}" data-m="${o[3]}" data-z="${o[4]}"><b>${o[2]}</b><small>${KN[o[1]]}・${o[3]}分・${o[4]}字</small>${o[6] ? `<q>${o[6]}</q>` : ''}<ul>${o[5].map(x => `<li>${x}</li>`).join('')}</ul></li>`).join('')}</ol></details>`).join('\n')}
</section>
<script type="application/json" id="sb-past">${JSON.stringify(past).replace(/</g, '\\u003c')}</script>
`,
  last: `<section class="srcs" aria-labelledby="src-h"><h2 id="src-h">このページについて</h2>
<p>お題と課題文と手がかりは、大学が公開している過去問の問われ方をもとに、このサイトで書いたものです。もとにした過去問は <a href="/shoronbun-kakomon">小論文の過去問 貯蔵庫</a> にリンクつきでまとめています。</p></section>`,
});
console.log(U, '大学', N, '問', M, '題');
