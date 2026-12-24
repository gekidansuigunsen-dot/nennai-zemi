// 高校の先生が配れるプリントの置き場 /sensei を作る。  node hub/build-sensei.js   何度流しても同じ結果
// プリントのPDFは hub/build-haifu.js。PDFを作り直したら、このページの版（VER）と見本の画像（haifu/*.webp）も新しくする
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(R, f), 'utf8');
const ORG = 'https://nennainyushi.com', SITE = '年内入試攻略まるごとゼミ', DATE = '2026-12-24', DJ = '2026年12月24日', VER = '2026年12月版', V = '1';
const url = '/sensei', name = '進路指導で配れるプリント', IMG = `${ORG}/og/share/sensei.jpg`;
const T = `進路指導で配れるプリント（PDF・無料）｜年内入試カレンダーと活動実績シート 高校の先生へ｜${SITE}`;
const D = '高校の先生が、そのまま印刷して配れるA4のプリントです。総合型選抜・学校推薦型選抜の年内入試カレンダーと、活動実績の棚卸しシートの2枚。無料・登録なしで、印刷もコピーも、学校のサイトやクラスの連絡への掲載も自由です。';
const BASE = rd('joken/hyotei-35.html');
const cut = (a, b) => { const x = BASE.indexOf(a), y = BASE.indexOf(b, x); if (x < 0 || y < 0) throw Error('部品が見つからない: ' + a); return BASE.slice(x, y + b.length); };
const kb = f => Math.round(fs.statSync(path.join(R, f)).size / 1024) + 'KB';
const FAQ = [
  ['使う前に、連絡や申込みは必要ですか？', 'いりません。登録もなく、PDFを開いてそのまま印刷できます。'],
  ['プリントに、塾の宣伝は入っていますか？', '入れていません。載せているのは、下の段のサイト名・アドレス・QRコードだけです。QRコードの先は無料で使える道具のページですが、サイトの中には、LINEで受け取る無料特典と、無料のZoom相談の案内があります。'],
  ['白黒で印刷しても読めますか？', '白黒のコピーを前提に作りました。色は題名の黄色い線だけで、白黒ではうすい灰色になります。'],
  ['学校の予定を書き足して配ってもいいですか？', 'はい。カレンダーには、校内選考の申込みと、調査書・推薦書のお願いの締切を書く欄があります。印刷したものに書き込んでからコピーしてください。'],
  ['来年度の日程にも使えますか？', 'カレンダーの「きまり」の日付は、令和9年度（2027年4月入学）の実施要項によります。令和10年度の要項は2027年に出るので、確かめたうえでこのページのPDFを新しくします。配る前に、プリントの下にある「〇年〇月版」を見てください。'],
];
const SHARE = `総合型選抜・学校推薦型選抜の準備に使えるプリント（A4・2枚）です。「年内入試カレンダー」で高2の冬からの予定を、「活動実績の棚卸しシート」で志望理由書の材料を整理できます。\n${ORG}${url}`;
const ld = { '@context': 'https://schema.org', '@graph': [
  { '@type': 'WebPage', '@id': `${ORG}${url}#main`, name: T, description: D, url: ORG + url, inLanguage: 'ja', isAccessibleForFree: true, primaryImageOfPage: IMG, datePublished: DATE, dateModified: DATE, audience: { '@type': 'EducationalAudience', educationalRole: 'teacher' },
    author: { '@type': 'Person', '@id': ORG + '/about#person', name: '総合型選抜9年選手', url: ORG + '/about' }, publisher: { '@type': 'Organization', '@id': ORG + '/#org', name: SITE, url: ORG + '/' },
    hasPart: [['年内入試カレンダー', 'nennai-calendar'], ['活動実績の棚卸しシート', 'katsudo-sheet']].map(([n, f]) => ({ '@type': 'LearningResource', name: n, learningResourceType: 'プリント', encodingFormat: 'application/pdf', url: `${ORG}/haifu/${f}.pdf`, inLanguage: 'ja', isAccessibleForFree: true })) },
  { '@type': 'FAQPage', '@id': `${ORG}${url}#faq`, mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  { '@type': 'BreadcrumbList', itemListElement: [['トップ', '/'], [name, url]].map(([n, u], k) => ({ '@type': 'ListItem', position: k + 1, name: n, item: ORG + u })) },
] };
const sheet = (f, n, d, li) => `<article class="hf">
  <a class="im" href="/haifu/${f}.pdf" target="_blank" rel="noopener"><img src="/haifu/${f}.webp?v=${V}" width="900" height="1273" alt="${n}の見本" loading="lazy" decoding="async"></a>
  <div><h3>${n}</h3><p>${d}</p><ul>${li.map(x => `<li>${x}</li>`).join('')}</ul>
  <a class="hb" href="/haifu/${f}.pdf" target="_blank" rel="noopener">PDFを開く<small>A4・1枚　${kb(`haifu/${f}.pdf`)}</small></a></div>
</article>`;
const CSS = `<style>
.hf{display:grid;gap:20px;margin-top:26px;padding:18px 18px 22px;border-radius:24px;background:#fff;box-shadow:0 0 0 1px rgba(40,50,60,.07),0 22px 40px -28px rgba(30,40,60,.5)}
.hf .im{display:block;border-radius:6px;overflow:hidden;box-shadow:0 0 0 1px rgba(0,0,0,.12),0 18px 30px -20px rgba(0,0,0,.45)}.hf img{display:block;width:100%;height:auto}
.ch .hf h3{margin:0;padding:0;border:0;font-size:1.3rem}.hf p{margin-top:8px;line-height:1.85}.hf ul{list-style:none;margin:12px 0 0;padding:0;border-top:1px solid var(--line)}.hf li{padding:8px 0;border-bottom:1px solid var(--line);font-size:.92rem;line-height:1.7}
.hb{display:flex;align-items:baseline;justify-content:center;flex-wrap:wrap;gap:2px 12px;margin-top:18px;padding:16px 14px;border-radius:18px;background:linear-gradient(150deg,var(--c1),var(--c2));color:#fff;font-family:var(--min);font-weight:700;font-size:1.12rem;text-decoration:none;box-shadow:0 14px 24px -14px rgba(20,40,60,.8)}.hb small{font:500 .8rem/1.6 "Noto Sans JP",sans-serif}
.hs{white-space:pre-wrap;overflow-wrap:anywhere;margin-top:16px;padding:16px 18px;border-radius:16px;background:#fff;border:1px solid var(--line);font-size:.94rem;line-height:1.9}
.hc{display:block;width:100%;min-height:54px;margin-top:12px;border:1px solid var(--ink);border-radius:18px;background:#fff;color:var(--ink);font:700 1rem var(--min);cursor:pointer}
@media(min-width:760px){.hf{grid-template-columns:5fr 6fr;gap:30px;padding:26px;align-items:center}}
</style>`;
fs.writeFileSync(path.join(R, 'sensei.html'), `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${T}</title>
<meta name="description" content="${D}">
<link rel="canonical" href="${ORG}${url}">
${cut('<meta name="theme-color"', '/a2hs.js?v=3" defer></script>')}
<meta property="og:type" content="article">
<meta property="og:title" content="${T}">
<meta property="og:description" content="${D}">
<meta property="og:site_name" content="${SITE}">
<meta property="og:url" content="${ORG}${url}">
<meta property="og:image" content="${IMG}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="ja_JP">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${IMG}">
${cut('<link rel="preconnect" href="https://fonts.googleapis.com">', '/nzh.css?v=6">')}
<script type="application/ld+json">${JSON.stringify(ld)}</script>
${CSS}
</head>
<body style="--c1:#1f6f78;--c2:#2f5f9a;--c3:#5a8f4e;--c4:#c08a2a">
${cut('<header class="nzh">', '</header>')}
<main class="page">
<nav class="crumb" aria-label="パンくずリスト"><a href="/">トップ</a><span>/</span>${name}</nav>

<section class="st" aria-labelledby="h">
  <p class="k">高校の先生へ</p>
  <h1 id="h">進路指導で配れるプリント</h1>
  <span class="yr">A4・2枚　PDF　無料（${VER}）</span>
  <p class="ld">総合型選抜・学校推薦型選抜を考えている生徒に、<b>そのまま印刷して渡せるプリント</b>です。登録も連絡もいりません。印刷・コピーのほか、学校のサイトやクラスの連絡に載せるのも自由です。</p>
</section>

<section class="ch" id="print"><p class="no"><b>01</b></p><h2>プリントは2種類</h2>
<p class="lead">1枚ずつでも、<mark>表と裏に刷って1枚</mark>にしても使えます。白黒のコピーで読めるように作りました。</p>
<a class="hb" href="/haifu/nennai-set.pdf" target="_blank" rel="noopener">2枚まとめてPDFを開く<small>両面印刷用　${kb('haifu/nennai-set.pdf')}</small></a>
${sheet('nennai-calendar', '年内入試カレンダー', '高2の12月から高3の3月まで、月ごとにやることを並べました。', ['総合型・学校推薦型の出願と発表の、国のきまりの日付', '校内選考と調査書の、学校の締切を書く欄', '志望校3つの日程を書く表'])}
${sheet('katsudo-sheet', '活動実績の棚卸しシート', '志望理由書や活動報告書に書く材料を、18種類の活動から思い出して書き出します。', ['したことに印をつけ、3つ選んでくわしく書く', '賞がなくても書ける、4つの問いと記入例', '資格・検定を書く表'])}
</section>

<section class="ch" id="use"><p class="no"><b>02</b></p><h2>いつ配ると使いやすい？</h2>
<div class="tw"><table><thead><tr><th>時期</th><th>使う場面の例</th></tr></thead><tbody>
<tr><th style="min-width:7em">高2の冬</th><td>冬休みの前に2枚とも配る。棚卸しシートは休み中に書いて、3学期の面談に持ってきてもらう。</td></tr>
<tr><th>高3の4月</th><td>進路希望の調査といっしょにカレンダーを配る。校内選考の日程が決まっていれば、書き込んでから刷る。</td></tr>
<tr><th>高3の6〜7月</th><td>志望理由書を書き始める生徒に、棚卸しシートをもう1枚渡す。</td></tr></tbody></table></div>
</section>

<section class="ch" id="rule"><p class="no"><b>03</b></p><h2>配りかたの約束</h2>
<div class="tw"><table><thead><tr><th>していいこと</th><th>お願いしたいこと</th></tr></thead><tbody>
<tr><td>印刷・コピーして、生徒や保護者に配る</td><td>売らない</td></tr>
<tr><td>学校のサイトや進路だよりに載せる</td><td>下の段のサイト名と出典は消さない</td></tr>
<tr><td>Google Classroomなど、クラスの連絡で配る</td><td>書いてある日付や説明は書きかえない（学校の予定を書き足すのは自由）</td></tr></tbody></table></div>
<p>学校のサイトに載せるときは、PDFを置き直すより<b>このページへのリンク</b>がおすすめです。年度が変わってPDFを新しくしても、リンクはそのまま使えます。</p>
<h3>そのまま貼れる紹介文</h3>
<p class="hs" id="hs">${SHARE}</p>
<button type="button" class="hc" id="hc">紹介文をコピー</button>
</section>

<section class="ch" id="web"><p class="no"><b>04</b></p><h2>スマホで使える道具</h2>
<p class="lead">プリントのQRコードは、同じことを画面でできる道具につながっています。どちらも無料で、登録はいりません。</p>
<p>大学を選ぶと日程が1枚に並ぶ → <a href="/nittei">志望校の出願カレンダー</a></p>
<p>質問に答えて材料を書き出す → <a href="/jisseki-sheet">活動実績の棚卸しシート</a></p>
<p>月ごとの説明をくわしく読む → <a href="/calendar">年内入試カレンダー</a></p>
</section>

<section class="ch" id="faq"><p class="no"><b>Q</b></p><h2>先生からの質問に</h2><div class="faq">
${FAQ.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('\n')}
</div></section>

<section class="srcs" aria-labelledby="src-h"><h2 id="src-h">出典</h2><ul>
<li><a href="https://www.mext.go.jp/content/20260529-mxt_daigakuc02--000010813_1.pdf" target="_blank" rel="noopener">令和９年度大学入学者選抜実施要項（文部科学省、2026年5月27日）</a></li></ul>
<p>カレンダーの「きまり」の日付と、棚卸しシートの項目のもとになった活動報告書の参考様式は、この実施要項によります。月ごとの「やること」は、総合型選抜9年選手の指導の経験からの目安です。誤りに気づかれたときは、<a href="/about">運営者情報</a>の連絡先から教えてください。</p></section>
${cut('<aside class="nza"', '</aside>').replace(/<time datetime="[^"]*">[^<]*<\/time>/g, `<time datetime="${DATE}">${DJ}</time>`)}
</main>
<script>(function(){var b=document.getElementById('hc'),t=document.getElementById('hs');b.onclick=function(){var ok=function(){b.textContent='コピーしました';setTimeout(function(){b.textContent='紹介文をコピー'},2000)},ng=function(){var r=document.createRange();r.selectNodeContents(t);var s=getSelection();s.removeAllRanges();s.addRange(r);try{if(document.execCommand('copy'))return ok()}catch(e){}b.textContent='上の文を長押しでコピーしてください'};navigator.clipboard?navigator.clipboard.writeText(t.textContent).then(ok,ng):ng()}})()</script>
<footer>${name}<br>監修｜総合型選抜9年選手${BASE.slice(BASE.indexOf('<nav class="sitelinks"'))}`);
console.log(url, 'OK');
