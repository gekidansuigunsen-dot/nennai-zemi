// 印刷用の原稿用紙（/haifu/genkou-*.pdf と、見本の webp）を作る。形を変えるときだけ流す。Playwright の Chromium と Python（pymupdf・Pillow）が要る
//   node hub/build-genkou-pdf.js
const { chromium } = require('playwright'), path = require('path'), { execFileSync } = require('child_process');
const OUT = path.join(__dirname, '..', 'haifu');
const FOOT = '年内入試攻略まるごとゼミ　nennainyushi.com/shoronbun-genkou';
const HEAD = '<p class="h"><span>お題・大学名</span><span>名前</span><span>かかった時間　　　　分</span></p>';
const css = land => `@page{size:A4 ${land ? 'landscape' : 'portrait'};margin:0}*{box-sizing:border-box;margin:0}body{font-family:"Noto Sans CJK JP","Noto Sans JP",sans-serif;color:#555}
.pg{width:${land ? 297 : 210}mm;height:${land ? 209.5 : 296.5}mm;padding:${land ? '9mm 12mm 6mm' : '9mm 14mm 7mm'};display:flex;flex-direction:column;align-items:center;overflow:hidden}
.h{display:flex;gap:6mm;width:100%;margin-bottom:4mm;font-size:8.5pt}.h span{border-bottom:.25mm solid #888;padding-bottom:1mm;flex:1}.h span:first-child{flex:2.4}
.f{margin-top:auto;font-size:7pt;color:#777}.g{display:grid}.g i{border:.18mm solid #7d8f86}.g u{font-size:6pt;text-decoration:none;color:#666;display:flex}`;
// 横書き。マスの大きさ（mm）は、行の数がA4の縦に収まるように決める
function yoko(n) {
  const rows = n / 20, gap = rows > 30 ? 0 : rows > 20 ? .6 : 1.6, c = Math.min(258 / rows - gap, 8.6);
  let h = '';
  for (let y = 1; y <= rows; y++) h += '<i></i>'.repeat(20) + `<u style="align-items:flex-end;padding-left:1mm">${y % 5 ? '' : y * 20}</u>`;
  return { land: 0, html: `<div class="pg">${HEAD}<div class="g" style="grid-template-columns:repeat(20,${c}mm) 8mm;grid-auto-rows:${c}mm;row-gap:${gap}mm;margin-left:8mm">${h}</div><p class="f">${FOOT}</p></div>` };
}
function tate(n) {
  const cols = n / 20, gap = cols > 20 ? 0 : 3.4, c = Math.min(8, 270 / cols - gap);
  let h = '';
  for (let x = 1; x <= cols; x++) h += '<i></i>'.repeat(20) + `<u style="justify-content:center;padding-top:.6mm">${x % 5 ? '' : x * 20}</u>`;
  return { land: 1, html: `<div class="pg">${HEAD}<div class="g" style="direction:rtl;grid-auto-flow:column;grid-template-rows:repeat(20,8mm) 5mm;grid-auto-columns:${c}mm;column-gap:${gap}mm">${h}</div><p class="f">${FOOT}</p></div>` };
}
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  for (const [f, o] of [['yoko-800', yoko(800)], ['yoko-600', yoko(600)], ['yoko-400', yoko(400)], ['tate-800', tate(800)], ['tate-400', tate(400)]]) {
    await p.setContent(`<!doctype html><html lang="ja"><meta charset="utf-8"><title>小論文の原稿用紙 ${f.startsWith('y') ? '横書き' : '縦書き'} ${f.slice(5)}字</title><style>${css(o.land)}</style>${o.html}`);
    await p.pdf({ path: path.join(OUT, `genkou-${f}.pdf`), preferCSSPageSize: true, printBackground: true });
  }
  await b.close();
  execFileSync('python3', ['-c', `
import pymupdf as fitz, glob, sys
from PIL import Image
for f in glob.glob(sys.argv[1] + '/genkou-*.pdf'):
    d = fitz.open(f); assert len(d) == 1, f
    x = d[0].get_pixmap(dpi=110); im = Image.frombytes('RGB', (x.width, x.height), x.samples)
    w = 420; im.resize((w, round(im.height * w / im.width)), Image.LANCZOS).save(f[:-3] + 'webp', quality=70, method=6)
`, OUT]);
})();
