// 高校の先生が配れるプリント（A4・白黒コピー向け）を作る。  NODE_PATH=$(npm root -g) node hub/build-haifu.js
// 要るもの: playwright、python3 の segno（QR）と pypdf（両面用に2枚をつなぐ）。pip install segno pypdf
// 出るもの: /haifu/nennai-calendar.pdf・/haifu/katsudo-sheet.pdf・/haifu/nennai-set.pdf（表と裏）
// 年度が変わったら: VER と「きまり」の日付（文部科学省の実施要項）を直して流す。置き場のページは hub/build-sensei.js
const { chromium } = require('playwright'), { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path');
const OUT = path.join(__dirname, '..', 'haifu') + '/', ORG = 'nennainyushi.com', VER = '2026年12月版';
const qr = p => execFileSync('python3', ['-c', `import segno,sys;print(segno.make('https://${ORG}${p}',error='m',micro=False).svg_inline(border=0,omitsize=True))`], { encoding: 'utf8' });

const CSS = `@page{size:A4;margin:0}*{margin:0;padding:0;box-sizing:border-box}
body{font:400 8.4pt/1.5 'BIZ UDPGothic',sans-serif;color:#111;-webkit-print-color-adjust:exact;letter-spacing:0}
.p{position:relative;width:210mm;height:297mm;padding:11mm 12mm 10mm;display:flex;flex-direction:column;overflow:hidden}
.m,h1,h2,h3{font-family:'Shippori Mincho',serif}
header{display:flex;justify-content:space-between;align-items:flex-end;gap:8mm}
h1{font-weight:800;font-size:23pt;line-height:1.2;letter-spacing:.03em;white-space:nowrap}h1 span{background:linear-gradient(#ffe45c,#ffe45c) 0 92%/100% 32% no-repeat}
.s{font-size:9pt;margin-top:1.5mm}
.nm{flex:none;width:66mm;font-size:8pt;border-bottom:.3mm solid #111;padding-bottom:1mm;display:flex;gap:7mm}.nm b{font-weight:400}
h2{font-weight:800;font-size:11.5pt;line-height:1.4;letter-spacing:.03em}h2 small{font:400 8pt 'BIZ UDPGothic';margin-left:3mm;letter-spacing:0}
.box{display:inline-block;flex:none;width:2.9mm;height:2.9mm;border:.25mm solid #111;border-radius:.4mm}
footer{margin-top:auto;padding-top:2.4mm;border-top:.3mm solid #111;display:flex;gap:4mm;align-items:center}
footer svg{flex:none;width:17mm;height:17mm;display:block}footer .t{flex:1;font-size:6.9pt;line-height:1.55}
footer .q{flex:none;width:55mm;font-size:7.6pt;line-height:1.5}footer .q b{display:block;font-family:'Shippori Mincho';font-weight:800;font-size:9.6pt}`;
const foot = (p, b, d, t) => `<footer>${qr(p)}<p class="q"><b>${b}</b>${d}<br>${ORG}${p}</p><p class="t">${t}<br>作成：年内入試攻略まるごとゼミ（総合型選抜9年選手 運営）　${VER}　印刷・コピー・配布は自由です。</p></footer>`;
const NM = '<p class="nm"><b>　　年　　組　　番</b><b>名前</b></p>';

// ---- 1. カレンダー ----
const MO = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 1, 2, 3];
const DO = [
  ['自分の材料を、1枚に書き出す', '部活・委員会・探究・校外の活動を全部書く', '2学期までの評定平均を計算する'],
  ['気になる学部を3つ調べる', '何を学ぶ所か、自分の言葉で一文にする', '気になったニュースを毎日1つメモする'],
  ['「問い」の種を1つ決める', '「なぜ〜なのか？」の形で一文にする', '英語の資格を使うなら、受ける回を決める'],
  ['前の年度の募集要項を読む', '出願の条件と選考の中身を表にする', 'オープンキャンパスか模擬授業に1つ行く'],
  ['先生に「年内で受けたい」と言う', '候補を5〜8校にしぼり、日程と併願の可否を調べる', '受け方と費用を、保護者と話す'],
  ['志望理由の骨組みを400字で書く', '活動を「日付・したこと・気づき」で記録する', '1学期の成績まで気を抜かない'],
  ['志望理由書の第1稿を書く', '先生に読んでもらい、聞かれた所に印をつける', '夏のオープンキャンパスを予約する'],
  ['今年度の募集要項を読む', '前の年度から変わった所に印をつける', '校内選考の申込み時期を先生に確かめる'],
  ['第3稿まで直して、声に出す', '面接・小論文の練習を始める', '調査書・推薦書を頼む日を先生と決める'],
  ['締切の3日前に、出す', '「必着」か「消印有効」かを確かめる', '共通テストを受けるなら、出願の期間も確かめる'],
  ['面接・小論文の本番', '出した書類の写しを読み返す', '会場までの道と持ち物を確かめる'],
  ['発表を待ちながら、次の出願', '合格なら、入学手続きの締切を書き出す', '一般選抜の勉強は止めない'],
  ['結果で、道を分ける', '合格：入学手続きと入学前の課題を確かめる', 'まだの人：共通テストと一般選抜の準備'],
  ['共通テスト', '受験票と会場を確かめる', '合格した人は、入学前の課題を進める'],
  ['一般選抜の山場', '試験日・発表日・入学金の締切を表に並べる', '合格した人は、通学や一人暮らしの準備'],
  ['入学する大学を決める', '入学を辞退する大学には、3月31日までに伝える', '集めた材料は、大学でも使うので取っておく'],
];
const mon = i => `<li><p class="mo m"><b>${MO[i]}</b>月</p><div><h3>${DO[i][0]}</h3><p><i class="box"></i>${DO[i][1]}</p><p><i class="box"></i>${DO[i][2]}</p></div></li>`;
const sec = (t, d, a, b) => `<section><h2>${t}<small>${d}</small></h2><ul>${MO.map((_, i) => i).slice(a, b).map(mon).join('')}</ul></section>`;
const bar = (a, b, c, t) => `<span class="b ${c}" style="left:${a / 16 * 100}%;width:${(b - a) / 16 * 100}%">${t}</span>`;
const cal = `<div class="p cal"><header><div><h1><span>年内入試カレンダー</span></h1><p class="s">総合型選抜・学校推薦型選抜の、高2の冬からの16か月</p></div>${NM}</header>
<div class="tl"><div class="r hd"><p></p><div><b style="left:0;width:25%">高2</b><b style="left:25%;width:75%">高3</b></div></div>
<div class="r ms"><p></p><div>${MO.map(m => `<i>${m}</i>`).join('')}</div></div>
<div class="r"><p>やること<small>目安</small></p><div>${bar(0, 6, 'l', '材料を集める・志望校をしぼる')}${bar(6, 9, 'l', '書く・話す練習')}</div></div>
<div class="r"><p>総合型選抜<small>きまり</small></p><div>${bar(9, 11, 'o', '9/1〜 出願')}${bar(11, 14, 'k', '11/1〜 合格発表')}</div></div>
<div class="r"><p>学校推薦型選抜<small>きまり</small></p><div>${bar(9.9, 11, 'e', '11/1〜')}${bar(11, 12, 'o', '出願')}${bar(12, 14.6, 'k', '12/1〜 合格発表')}</div></div>
<div class="r"><p>一般選抜<small>参考</small></p><div>${bar(12.35, 13.95, 'o n', '1月 共通テスト')}${bar(14, 15.8, 'k n', '2/1〜3/25 試験')}</div></div></div>
<p class="nt">「きまり」は、文部科学省の令和9年度（2027年4月入学）の実施要項で「この日より前には行わない」とされている日。実際の日程は大学ごとに違います。</p>
<div class="g"><div>${sec('冬', '材料を集める', 0, 3)}${sec('春', '志望校をしぼる', 3, 6)}${sec('夏', '書類を書き切る', 6, 9)}</div><div>${sec('秋', '出願と本番', 9, 12)}${sec('冬', '結果と、その先', 12, 16)}
<div class="sc"><h2>学校の締切<small>先生に聞いて書く</small></h2><p>校内選考の申込み<b>月　　日</b></p><p>調査書・推薦書のお願い<b>月　　日</b></p></div></div></div>
<h2 class="sb">志望校の日程<small>募集要項を見て書く</small></h2>
<table><thead><tr><th style="width:34%">志望校（大学・学部・入試の名前）</th><th>出願</th><th>試験</th><th>合格発表</th><th>入学手続きの締切</th><th style="width:15%">ほかの大学との併願</th></tr></thead><tbody>${'<tr><td></td><td class="d">/　〜　/</td><td class="d">/</td><td class="d">/</td><td class="d">/</td><td class="d y">できる・できない</td></tr>'.repeat(3)}</tbody></table>
${foot('/nittei', '志望校の日程を並べる', '大学を選ぶと、出願・試験・発表の日が1枚に並びます。', '出典：文部科学省「令和9年度大学入学者選抜実施要項」。令和10年度（2028年4月入学）の要項は2027年に出ます。出願の前に、必ずその年度の募集要項を確かめてください。月ごとの「やること」は目安です。')}</div>`;
const CAL = `.tl{margin-top:4mm}.r{display:grid;grid-template-columns:31mm 1fr;height:5.6mm;align-items:center}.r>p{font-family:'Shippori Mincho';font-weight:700;font-size:8.4pt;white-space:nowrap}.r small{font:400 6.4pt 'BIZ UDPGothic';margin-left:1.2mm}
.r>div{position:relative;height:100%;background:repeating-linear-gradient(90deg,#bbb 0 .15mm,transparent .15mm 6.25%)}.hd{height:4.6mm}.hd>div,.ms>div{background:none}.hd b{position:absolute;text-align:center;font:700 8pt/4.6mm 'Shippori Mincho';border-left:.3mm solid #111}
.ms>div{display:grid;grid-template-columns:repeat(16,1fr);align-items:center;border-block:.3mm solid #111}.ms i{font:700 9pt/1 'Shippori Mincho';text-align:center}
.b{position:absolute;top:.7mm;height:4.2mm;font-size:7pt;line-height:4.2mm;text-align:center;white-space:nowrap;overflow:hidden}.b.l{background:#e4e4e4;border-right:.4mm solid #fff}.b.o{background:#fff;border:.25mm solid #111;line-height:3.7mm}.b.k{background:#222;color:#fff}.b.n{font-size:6pt;letter-spacing:-.02em}
.nt{font-size:6.8pt;margin-top:1.2mm}
.g{display:grid;grid-template-columns:1fr 1fr;gap:7mm;margin-top:2.6mm}.g section+section{margin-top:1.6mm}.g h2{border-bottom:.3mm solid #111}
.g ul{list-style:none}.g li{display:grid;grid-template-columns:12mm 1fr;padding:1.05mm 0 1mm;border-bottom:.15mm solid #aaa}.g li:last-child{border:0}.mo{font-size:7.5pt;white-space:nowrap}.mo b{font-size:15pt;line-height:1;font-weight:800}
h3{font-size:9.4pt;font-weight:800;line-height:1.35}.g li div p{display:flex;gap:1.5mm;align-items:center;font-size:7.7pt;line-height:1.5;white-space:nowrap}
.b.e{text-align:right;padding-right:1.2mm}.g{align-items:stretch}.g>div{display:flex;flex-direction:column}.sc{margin-top:auto;border:.3mm solid #111;padding:1.8mm 3mm 2.4mm}.sc h2{border:0!important}.sc p{display:flex;justify-content:space-between;align-items:baseline;font-size:8pt;margin-top:1.8mm}.sc b{font-weight:400;border-bottom:.2mm solid #111;width:34mm;text-align:right}.sb{margin:2.4mm 0 1mm}
table{width:100%;border-collapse:collapse;table-layout:fixed;margin-bottom:2.4mm}th{font:700 7.4pt 'BIZ UDPGothic';background:#eee;padding:.7mm 1mm}th,td{border:.2mm solid #111}td{height:7.6mm}.d{text-align:center;color:#555;font-size:8pt}.y{font-size:7pt;color:#111}`;

// ---- 2. 棚卸しシート（質問は /jisseki-sheet と同じ） ----
const PICK = [['学校で', '探究の時間 授業の発表 部活動 生徒会 学校行事 係・委員'], ['学校の外で', 'ボランティア 大会・賞 留学・海外 模擬講義 地域の活動 アルバイト'], ['ひとりで、家で', '読書・独学 習い事 ものづくり 発信・創作 家のこと 資格・検定']];
const Q = [['気になったこと', 'はじめる前の疑問や予想'], ['自分がしたこと', 'チームの成果と分けて'], ['わかったこと', 'うまくいかなかったことも'], ['次に知りたいこと', '大学で学びたいことの入口']];
const ka = `<div class="p ka"><header><div><h1><span>活動実績の棚卸しシート</span></h1><p class="s">志望理由書と活動報告書の材料を集めます。賞がなくても大丈夫です。</p></div>${NM}</header>
<h2 class="st"><em>1</em>したことがあるものに、印をつける</h2>
<div class="pk">${PICK.map(([g, k]) => `<p><b class="m">${g}</b>${k.split(' ').map(x => `<span><i class="box"></i>${x}</span>`).join('')}</p>`).join('')}</div>
<h2 class="st"><em>2</em>印から3つ選んで、くわしく書く<small>単語だけでもかまいません。あとから足せます。</small></h2>
<table class="w"><thead><tr><th>何をした・いつ</th>${Q.map(([a, b]) => `<th>${a}<small>${b}</small></th>`).join('')}</tr></thead><tbody>
<tr class="ex"><td><b>例</b>地元の観光地に人が増えない理由を調べた<br>高2の5月〜11月</td><td>桜の時期だけ混んで、ほかの月は静かなのはなぜか</td><td>市の観光客数を月ごとの表にして、商店街の人5人に話を聞いた</td><td>駅からのバスが1時間に1本しかない。最初は「宣伝が足りない」と思っていたが、違った</td><td>交通が変わると、町を歩く人はどう変わるのか</td></tr>
${'<tr><td class="f"><span>高　の　月〜高　の　月</span></td><td></td><td></td><td></td><td></td></tr>'.repeat(3)}</tbody></table>
<div class="two"><div><h2 class="st"><em>3</em>資格・検定</h2><table class="c"><thead><tr><th style="width:46%">名前</th><th>級・スコア</th><th>取った年月</th></tr></thead><tbody>${'<tr><td></td><td></td><td></td></tr>'.repeat(3)}</tbody></table></div>
<div><h2 class="st"><em>4</em>いちばん人に話したい活動は？</h2><div class="fr"><p>その活動から、大学で学びたいことを一文で</p></div></div></div>
<p class="nt">写真・賞状・原稿・記録ノートは、出願まで取っておきます。<b>活動報告書の欄と字数は、大学ごとに違います。</b>最後は志望校の様式に合わせて書き直してください。</p>
${foot('/jisseki-sheet', 'スマホで書くならこちら', '質問に答えると材料が並びます。内容は自分の端末にだけ残ります。', '出典：文部科学省「令和9年度大学入学者選抜実施要項」の活動報告書の参考様式をもとに、項目を作りました。記入例はこのサイトで作ったものです。')}</div>`;
const KA = `.st{display:flex;align-items:center;margin-top:4mm}.st em{flex:none;font:800 9pt/5mm 'Shippori Mincho';width:5mm;height:5mm;border-radius:50%;background:#222;color:#fff;text-align:center;margin-right:2mm}
.pk{margin-top:1.6mm;border-top:.3mm solid #111}.pk p{display:grid;grid-template-columns:26mm repeat(6,1fr);align-items:center;height:7.2mm;border-bottom:.15mm solid #aaa}.pk b{font-weight:700;font-size:8.8pt}.pk span{display:flex;gap:1.4mm;align-items:center;font-size:8pt;white-space:nowrap}
table{width:100%;border-collapse:collapse;table-layout:fixed;margin-top:1.8mm}th,td{border:.2mm solid #111}th{background:#eee;font:800 9pt/1.4 'Shippori Mincho';padding:.8mm}th small{display:block;font:400 6.6pt/1.4 'BIZ UDPGothic'}
.w td{height:37.6mm;vertical-align:top;padding:1.4mm}.ex td{height:auto;font-size:7.5pt;line-height:1.55;background:#f6f6f6}.ex b{display:block;font-weight:700}.f{position:relative}.f span{position:absolute;left:1.4mm;bottom:1.2mm;font-size:7.2pt;color:#444;white-space:nowrap}
.two{display:grid;grid-template-columns:1fr 1fr;gap:7mm}.c th{font:700 7.4pt 'BIZ UDPGothic'}.c td{height:7.4mm}.fr{margin-top:1.8mm;border:.2mm solid #111;height:27mm;padding:1.2mm 1.6mm;font-size:7pt;color:#444}
.nt{font-size:7.6pt;margin:2.6mm 0 2mm}`;

(async () => {
  const b = await chromium.launch(), g = await b.newPage();
  for (const [n, title, body, css] of [['nennai-calendar', '年内入試カレンダー', cal, CAL], ['katsudo-sheet', '活動実績の棚卸しシート', ka, KA]]) {
    await g.setContent(`<!DOCTYPE html><html lang="ja"><meta charset="utf-8"><title>${title}｜年内入試攻略まるごとゼミ</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Shippori+Mincho:wght@700;800&family=BIZ+UDPGothic:wght@400;700&display=swap"><style>${CSS}${css}</style>${body}</html>`, { waitUntil: 'networkidle' });
    await g.evaluate(() => document.fonts.ready);
    const over = await g.evaluate(() => { const p = document.querySelector('.p'), out = []; if (p.scrollHeight > p.clientHeight + 1) out.push('縦 ' + (p.scrollHeight - p.clientHeight)); document.querySelectorAll('.p *').forEach(e => { if (!e.closest('svg') && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline') out.push(e.className + ':' + e.textContent.slice(0, 20)); }); const f = document.querySelector('footer'); out.push('footerの上のすき間px ' + Math.round(f.getBoundingClientRect().top - f.previousElementSibling.getBoundingClientRect().bottom)); return out; });
    console.log(n, over.join(' / '));
    await g.pdf({ path: OUT + n + '.pdf', format: 'A4', printBackground: true, preferCSSPageSize: true });
  }
  await b.close();
  execFileSync('python3', ['-c', `from pypdf import PdfWriter,PdfReader
O='${OUT}'
def w(src,dst,t):
    p=PdfWriter()
    for s in src:
        r=PdfReader(O+s+'.pdf');assert len(r.pages)==1,s
        p.append(r)
    p.add_metadata({'/Title':t,'/Author':'年内入試攻略まるごとゼミ（総合型選抜9年選手 運営）'});p.compress_identical_objects();p.write(O+dst+'.pdf')
w(['nennai-calendar','katsudo-sheet'],'nennai-set','年内入試カレンダー・活動実績の棚卸しシート（両面）')
w(['nennai-calendar'],'nennai-calendar','年内入試カレンダー')
w(['katsudo-sheet'],'katsudo-sheet','活動実績の棚卸しシート')`]);
})();
