// 中国語（簡体字）の案内ページ /zh/ を作る（何度流しても同じ結果）: node hub/build-zh.js
// 中国の高校を卒業した人が、日本の総合型選抜に出願できるかをまとめる。事実は各大学の2027年度の要項と文部科学省から。
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..'), P = f => path.join(R, f);
const rd = f => fs.readFileSync(P(f), 'utf8'), wr = (f, s) => { if (!fs.existsSync(P(f)) || rd(f) !== s) fs.writeFileSync(P(f), s); };
const { T, L } = require('./kt-data.js').parts;
const ORG = 'https://nennainyushi.com', SITE = '年内入試攻略まるごとゼミ', URL_ = '/zh/', OG = 'zh-sougou', DATE = '2026-12-24';
// 共通の部品（頭・フッター・読み込み）は、公開中のページからそのまま借りる
const BASE = rd('joken/kisotsu.html');
const cut = (a, b) => { const x = BASE.indexOf(a), y = BASE.indexOf(b, x); if (x < 0 || y < 0) throw Error('部品が見つからない: ' + a); return BASE.slice(x, y + b.length); };
const ICON = cut('<meta name="theme-color"', '/a2hs.js?v=3" defer></script>');
const CSS = cut('<link rel="preconnect" href="https://fonts.googleapis.com">', '/nzh.css?v=6">');
const HEADER = cut('<header class="nzh">', '</header>'), TAIL = BASE.slice(BASE.indexOf('<nav class="sitelinks"'))
// 簡体字は Shippori Mincho・Noto Sans JP に無い字があるので、中国語の書体に替える
const FONT = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;500;700&family=Noto+Serif+SC:wght@600;700&display=swap">
<style>:root{--min:"Noto Serif SC","Songti SC",serif;--jp:"Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif}main.page{font-family:var(--jp)}main.page h1,main.page h2,main.page .lead,main.page .ld{font-family:var(--min)}main.page [lang=ja]{font-family:"Noto Sans JP",sans-serif}@media(max-width:640px){table.stk tbody th{max-width:none}}</style>`;

const title = '日本大学综合型选拔（AO入试）指南：中国高中毕业生能报考吗？【2027年度】';
const desc = '日本的综合型选拔（総合型選抜，旧称AO入试）是什么，中国高中毕业生能不能报考？根据庆应SFC、早稻田国际教养、立命馆、关西、叡启、学习院大学2027年度的官方招生简章，整理国籍、12年学历、日语能力等报考条件，以及与留学生入试的区别。';
const ja = s => `<span lang="ja">${s}</span>`, D = (p, t) => `<a href="/daigaku/${p}">${t}</a>`;

const ch = [
  ['什么是综合型选拔', '综合型选拔<br>是什么样的考试', `<p class="lead">综合型选拔（${ja('総合型選抜')}）是日本大学的一种招生方式，<mark>通过材料、面试、小论文等，综合评价考生的能力、适性和学习意愿</mark>。</p>
${L('<b>旧称是AO入试</b>：从2021年度入试起改为现在的名称。有些大学至今仍叫“AO入试”。', '<b>时间早</b>：每年9月1日起接受报名，11月1日起公布结果。一般选拔的考试从次年2月1日开始。', '<b>没有全国统一的考题</b>：看什么材料、考什么，由各大学、各学部自己决定。')}`],
  ['与留学生入试的区别', '综合型选拔和<br>留学生入试有什么不同', `<p class="lead">留学生入试是专门为外国学生设的名额。综合型选拔则是<mark>和日本考生一起竞争</mark>。</p>
${T(['', '外国人留学生入试', '综合型选拔'], [
    ['对象', '接受外国教育的学生等，条件由各大学规定', '符合报考条件的人，不限于留学生'],
    ['主要材料', '常要求日本留学考试（EJU）或日语能力考试（JLPT）成绩', '志愿理由书、成绩单、活动记录等'],
    ['竞争对手', '留学生', '以日本高中生为主'],
  ])}
<p>两种方式能不能同时报考，每所大学规定不同。例如叡启大学规定，综合型选拔（可兼报名额）和留学生选拔不能同时报名。</p>`],
  ['能不能报考', '中国的高中毕业生<br>能报考吗', `<p class="lead">按日本文部科学省的规定，<mark>在外国修完12年学校教育课程的人，具有报考大学的资格</mark>。但具体到每一项考试，还要看大学自己的条件。</p>
${T(['大学', '国籍和学历', '日语能力'], [
    [D('keio-sfc', '庆应义塾大学 SFC') + '<br>AO入试', '在外国修完12年课程（含入学前预计修完）可以报考。招生简章的报考条件里没有国籍限制', '需要有能接受大学教育的日语或英语能力。用日语提交材料、第一语言不是日语的人，提交EJU（日语）或日语能力考试1级（现N1）成绩；没有的话，提交学过日语的成绩证明等'],
    [D('kansai-ao', '关西大学') + '<br>AO入试', '住在日本国内或海外都可以报考。在外国修完12年课程的人符合条件。部分学部限制毕业时间或年龄', '需要有能听懂大学课程的日语能力，简章没有写具体分数'],
    [D('ritsumei-ao', '立命馆大学') + '<br>AO选拔', '在外国修完12年课程的人符合条件。<b>但有3种方式除外</b>：产业社会学部的小论文方式、体育健康科学部的CREA方式（教员热望型）、理工学部的理工研讨方式', '报考条件里没有统一的日语成绩要求。各学部另有英语等条件'],
    [D('eikei-sougou', '叡启大学') + '<br>综合型选拔（可兼报名额）', '在日本国外修完12年课程的人符合条件', '需要能用日语听课，但不要求提交JLPT等成绩。英语需要CEFR B1以上'],
    [D('waseda-sils-ao', '早稻田大学 国际教养学部') + '<br>AO入试（4月入学）', '简章写明报考资格与国籍无关。<b>“国内选考”面向在日本教育制度的高中就读的人</b>。中国的高中毕业生请看“国外选考”的简章', '材料用日语或英语准备。国内选考必须提交英语考试成绩'],
    ['学习院大学<br>面向外国高中毕业生的综合型选拔', '<b>只限日本国籍，或持有永住者、特别永住者在留资格的人</b>。持留学签证的中国学生不能报考', '—'],
  ])}
<p>同样叫“综合型选拔”，条件可以完全不同。<mark>报名前，先在招生简章（${ja('募集要項')}）的“${ja('出願資格')}”一栏里，确认国籍、在留资格和学历的条件。</mark></p>`],
  ['留学生入试的变化', '有的学部<br>停止了留学生入试', `<p class="lead"><mark>庆应义塾大学 综合政策学部、环境情报学部（SFC）从2027年度起，停止了外国人留学生入试</mark>。大学请原本打算报考的人，改为考虑综合型选拔（AO入试）或一般选拔。</p>
${L('早稻田大学 政治经济学部从2028年度的外国学生入试起，JLPT成绩只认可N1（或旧1级）。也可以提交EJU的“日语”成绩。', '早稻田大学的其他多数学部，2027年度仍有外国学生入试，报名时间是2026年6月。教育学部有一部分学科和专业不招生。')}
<p>想考的大学还有没有留学生入试，每年都要在官方网站上确认一次。</p>`],
  ['需要的材料', '从中国报考时<br>要提前准备什么', `<p class="lead">最花时间的是<mark>高中开的证明和它的翻译</mark>。</p>
${L('<b>毕业证明和高中成绩单</b>：庆应SFC、关西、立命馆都要求，不是日语或英语的证明，要附上日语或英语译文。', '<b>翻译的公证或证明</b>：庆应SFC要求由毕业的高中或大使馆等公共机构证明译文与原件一致。立命馆还认可翻译公司的证明，但日语学校的不行。', '<b>志愿理由书</b>：为什么选这所大学、入学后想研究什么，要写得具体。', '<b>语言成绩</b>：EJU、JLPT、TOEFL、IELTS等。先查清哪一种有效、有没有有效期。')}
<p>在留资格（签证）的手续和报考条件是两回事，请向大学的国际部门或招生办公室确认。</p>`],
];
const faq = [
  ['综合型选拔和AO入试是一回事吗？', '基本上是。从2021年度入试起，AO入试改名为“综合型选拔”（総合型選抜）。庆应SFC、早稻田国际教养学部、关西大学等，考试名称里仍然使用“AO入试”。'],
  ['不会日语，可以报考综合型选拔吗？', '大多数大学用日语授课，需要能听懂课程的日语。例外是有英语项目的学部。庆应SFC接受日语或英语能力，但只会英语的人，学校建议9月入学。'],
  ['没有EJU成绩可以报考吗？', '有的大学可以。例如叡启大学的综合型选拔不要求提交日语能力考试等成绩。庆应SFC在没有EJU或JLPT成绩时，可以提交学过日语的成绩证明等。是否需要，以各大学当年的招生简章为准。'],
  ['在日本的高中读书的中国籍学生呢？', '日本的高中毕业（含预计毕业）的人，学历条件和日本学生相同。有的考试对国籍或在留资格另有规定，请在招生简章里确认。'],
];
const src = [
  ['https://www.mext.go.jp/a_menu/koutou/shikaku/07111314.htm', '大学入学資格について（文部科学省）'],
  ['https://www.keio.ac.jp/files/91dad17f3e88ef4a0706cfa0fd02c03eefe8010dac2cda39c8e8c1bb02f46ac6', '慶應義塾大学 総合政策学部・環境情報学部 2026夏秋AO 募集要項（PDF）'],
  ['https://www.keio.ac.jp/ja/admissions/docs/20250606_international-students_pmei_2027.pdf', '慶應義塾大学 2027年度以降の外国人留学生対象入学試験の募集停止について（PDF）'],
  ['https://files.microcms-assets.io/assets/76cac1d7ce9f4ad08d453f8f074f8419/fcd3babc75834fe6b81391e7523f62e5/2027_ao_yoko.pdf', '関西大学 2027年度 AO入試 入学試験要項（PDF）'],
  ['https://admission.ritsumei.ac.jp/assets/file/2027/admission/ao/guidelines/ao-youkou27.pdf', '立命館大学 2027年度 AO選抜 入学試験要項（PDF）'],
  ['https://admissions.eikei.ac.jp/info/international/', '叡啓大学 総合型選抜（併願枠）・留学生選抜'],
  ['https://www.waseda.jp/fire/sils/assets/uploads/2026/06/2027_SILS_ApplicationGuide_Domestic.pdf', '早稲田大学 国際教養学部 2027年度 AO入学試験要項（国内選考、PDF）'],
  ['https://www.waseda.jp/inst/admission/assets/uploads/2026/02/01_2027_gaikokugakusei_nyushiyoukou.pdf', '早稲田大学 2027年度 外国学生のための学部入学試験要項（PDF）'],
  ['https://www.waseda.jp/inst/admission/assets/uploads/2025/04/23cb4813390de4b10dd24d137f3a33fc.pdf', '早稲田大学 政治経済学部 2028年度以降の変更（PDF）'],
  ['https://www.univ.gakushuin.ac.jp/admissions/docs/2027_overseas_guide.pdf', '学習院大学 2027年度 総合型選抜（外国高等学校出身者及び帰国生徒）要項（PDF）'],
];
const strip = h => h.replace(/<[^>]+>/g, '');
const answer = '<mark>有的能，有的不能，由每所大学的条件决定。</mark>在外国修完12年学校教育的人，具有报考日本大学的资格。庆应义塾大学SFC、关西大学、立命馆大学（部分方式除外）的综合型选拔接受这一学历；学习院大学面向外国高中毕业生的综合型选拔，则只限日本国籍或持有永住资格的人。';
const PERSON = { '@type': 'Person', '@id': ORG + '/about#person', name: '総合型選抜9年選手', url: ORG + '/about' };
const ld = { '@context': 'https://schema.org', '@graph': [
  { '@type': 'Article', '@id': `${ORG}${URL_}#article`, headline: title, description: desc, abstract: strip(answer), url: ORG + URL_, mainEntityOfPage: ORG + URL_, inLanguage: 'zh-Hans', image: `${ORG}/og/share/${OG}.jpg`, datePublished: DATE, dateModified: DATE, author: PERSON, publisher: { '@type': 'Organization', '@id': ORG + '/#org', name: SITE, url: ORG + '/' } },
  { '@type': 'FAQPage', '@id': `${ORG}${URL_}#faq`, inLanguage: 'zh-Hans', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: '首页', item: ORG + '/' }, { '@type': 'ListItem', position: 2, name: '综合型选拔指南（中文）' }] },
] };
fs.mkdirSync(P('zh'), { recursive: true });
wr('zh/index.html', `<!DOCTYPE html>
<html lang="zh-Hans">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}｜${SITE}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${ORG}${URL_}">
${ICON}
<meta property="og:type" content="article">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:site_name" content="${SITE}">
<meta property="og:url" content="${ORG}${URL_}">
<meta property="og:image" content="${ORG}/og/share/${OG}.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="zh_CN">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${ORG}/og/share/${OG}.jpg">
${CSS}
${FONT}
<script>window.__nzx=1</script><!-- 日本語の「5枚でめくる要点」（nzx.js）は出さない -->
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body style="--c1:#4f6bff;--c2:#ffd36b;--c3:#ff7aa8;--c4:#8ff0d4">
${HEADER.replace('<header ', '<header lang="ja" ')}
<main class="page">
<nav class="crumb" aria-label="当前位置"><a href="/">首页</a><span>/</span>综合型选拔指南（中文）</nav>

<section class="st" aria-labelledby="h">
  <img class="st-cv" src="/og/hero/${OG}.webp" width="760" height="399" alt="" fetchpriority="high" decoding="async">
  <p class="k">写给中国的考生</p>
  <h1 id="h">日本大学的<br>综合型选拔<br>（AO入试）指南</h1>
  <span class="yr">根据各大学2027年度招生简章整理（2026年12月）</span>
  <p class="ld">同样叫综合型选拔，<mark>有的大学接受中国的高中毕业生，有的只限日本国籍或永住者</mark>。</p>
</section>

<section class="ans" aria-labelledby="ans-h"><h2 id="ans-h">中国高中毕业生，能报考综合型选拔吗？</h2><p class="a">${answer}</p><p class="m"><a href="#src-h">出处</a>｜更新 <time datetime="${DATE}">2026年12月24日</time></p></section>

<nav class="toc" aria-label="目录"><p class="kk">目录</p><ol>
${ch.map(([t], k) => `<li><a href="#c${k + 1}"><i>0${k + 1}</i><span>${t}</span></a></li>`).join('\n')}
<li><a href="#faq"><i>Q</i><span>常见问题</span></a></li>
</ol></nav>

${ch.map(([, h, b], k) => `<section class="ch" id="c${k + 1}"><p class="no"><b>0${k + 1}</b></p><h2>${h}</h2>\n${b}\n</section>`).join('\n\n')}

<section class="ch" id="faq"><p class="no"><b>Q</b></p><h2>常见问题</h2><div class="faq">${faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>

<section class="srcs" aria-labelledby="src-h"><h2 id="src-h">出处</h2><ul lang="ja">
${src.map(([u, t]) => `<li><a href="${u}" target="_blank" rel="noopener">${t}</a></li>`).join('\n')}
</ul>
<p>以上条件根据2027年度入试（2026年实施）的资料整理。本页不是大学的官方资料，报名前请务必确认当年的招生简章。</p></section>
<aside class="nzp" aria-label="日语页面"><p class="nzp-k">更详细的内容（日语页面）</p><a class="nzp-p" href="/sogo" lang="ja"><b>総合型選抜とは</b><small>仕組み・日程・学校推薦型との違い</small></a><ul lang="ja"><li><a href="/bairitsu">総合型選抜の倍率一覧</a></li><li><a href="/eigo-shikaku">英語資格の換算と出願チェック</a></li><li><a href="/kikokusei">帰国生入試と総合型選抜</a></li><li><a href="/gokui/shibou">志望理由書の極意</a></li></ul></aside>
</main>
<footer lang="ja">中国語の案内<br>監修｜総合型選抜9年選手${TAIL}`);
let sm = rd('sitemap.xml').replace(/  <url><loc>[^<]*\/zh\/<\/loc>.*?<\/url>\n/g, '');
wr('sitemap.xml', sm.replace('</urlset>', `  <url><loc>${ORG}${URL_}</loc><lastmod>${DATE}</lastmod></url>\n</urlset>`));
