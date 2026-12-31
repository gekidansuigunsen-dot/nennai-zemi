/* トピッククラスターの内部リンク。各記事の執筆者欄の前に「このテーマをまとめて読む」を入れ、
   パンくず（構造化データ）の親を柱のページにする。何度実行しても同じ結果になる。
     node hub/link-clusters.js
   記事を足したら、下の CL のどれかに入れて実行する。 */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
global.window = {};
require('../catalog.js');
const by = {}; window.NZ.forEach(x => by[x.p] = x);
const B = 'https://nennainyushi.com';
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const PIL = {
  sogo: ['/sogo', '総合型選抜とは', '仕組み・日程・学校推薦型との違いと、テーマ別の記事'],
  suisen: ['/suisen', '学校推薦型選抜とは', '公募制・指定校制、総合型との違い、国公立の推薦'],
  shibou: ['/gokui/shibou', '志望理由書の極意', '志望理由書のまとめ'],
  gakubu: ['/gakubu/', '学部別の総合型選抜対策', '学部ごとに、志望理由書と面接で何を語るか'],
  jiji: ['/jiji/', '時事のまとめ', 'なんのための時事か。語り方の3つの作法'],
};
const NAME = { '/kw/': '総合型選抜キーワードマップ', '/jiji/': '時事のまとめ', '/sogo': '総合型選抜とは', '/gakubu/': '学部別の対策' };
for (const f of fs.readdirSync(path.join(ROOT, 'daigaku')).filter(f => f.endsWith('.html'))) {
  const h1 = (fs.readFileSync(path.join(ROOT, 'daigaku', f), 'utf8').match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || '';
  NAME['/daigaku/' + f.replace(/\.html$/, '')] = h1.replace(/<span class="t">[\s\S]*?<\/span>/, '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}
NAME['/hondana/'] = '攻略の手引き 本棚';
NAME['/shiteiko'] = '指定校推薦と公募推薦の違い';
NAME['/shoronbun'] = '小論文の書き方';
NAME['/shoronbun-genkou'] = '小論文の原稿用紙の使い方';
NAME['/shoronbun-kango'] = '看護の小論文';
NAME['/keio-shoronbun'] = '慶應の小論文';
NAME['/shoronbun-kakomon'] = '小論文の過去問 貯蔵庫';
NAME['/shoronbun-odai'] = '小論文お題ルーレット';
NAME['/hyotei-keisan'] = '評定平均の計算機';
NAME['/eigo-shikaku'] = '英語資格の換算と出願チェック';
NAME['/hyotei-nashi'] = '評定がなくても受けられる総合型選抜';
NAME['/heigan'] = '併願できる総合型選抜';
NAME['/eiken'] = '総合型選抜の英検の基準一覧';
NAME['/ryoho'] = '総合型と推薦は、両方受けられる？';
NAME['/jisseki-sheet'] = '活動実績の棚卸しシート';
NAME['/jisseki-nashi'] = '活動実績がない人の総合型選抜';
NAME['/kou2-jisseki'] = '高2からの実績づくり（保護者の方へ）';
NAME['/bairitsu'] = '総合型選抜の倍率一覧';
NAME['/ochitara'] = '総合型選抜に落ちたら、次にやること';
NAME['/nittei'] = '志望校の出願カレンダー';
NAME['/heigan-plan'] = '併願プランメーカー';
NAME['/madamaniau'] = '総合型選抜・推薦は、まだ間に合う？';
NAME['/nanido'] = '総合型選抜・推薦の難易度ランキング';
NAME['/anaba'] = '総合型選抜・推薦の穴場ランキング';
NAME['/bairitsu-ugoki'] = '倍率が上がった・下がった入試ランキング';
NAME['/jittai'] = '年内入試の実態調査 2027';
NAME['/henko-2028'] = '2028年度入試の変更点まとめ';
NAME['/toyo-2028'] = '東洋大の基礎学力テスト型は2028年度から廃止';
NAME['/kobe-shi-2028'] = '神戸大学の「志」特別選抜は終了、新しい総合型選抜へ';
NAME['/happyo'] = '総合型選抜・推薦の合格発表はいつ？';
NAME['/kokuritsu-suisen-bairitsu'] = '国公立大学の推薦の倍率一覧';
NAME['/kokuritsu-suisen-hyotei'] = '国公立の推薦の評定を、学部別に一覧で';
NAME['/joken/mada-1gatsu'] = '1月に出願できる総合型選抜・推薦';
NAME['/joken/mada-2gatsu'] = '2月に出願できる総合型選抜・推薦';
NAME['/joken/mada-3gatsu'] = '3月に出願できる総合型選抜';
NAME['/joken/mada-heigan'] = 'まだ間に合う、併願できる総合型選抜';
NAME['/koubo'] = '公募推薦とは？';
NAME['/tsushinsei'] = '通信制高校からの総合型選抜';
NAME['/kosotsu-nintei'] = '高卒認定で受ける総合型選抜';
NAME['/kikokusei'] = '帰国生入試と総合型選抜';
NAME['/hennyu'] = '大学編入の出願資格';
// 対象者別ページ（hub/build-kt.js が作る）へのリンクを、近いページの「まとめて読む」の先頭に足す
const TS = ['/tsushinsei', '/kosotsu-nintei', '/kikokusei', '/hennyu'];
const EXTRA = { '/joken/kisotsu': TS, '/shakaijin': TS, '/hyotei-nashi': TS, '/henko-2028': ['/kikokusei'], '/eiken': ['/kikokusei'], '/koubo': ['/tsushinsei', '/kosotsu-nintei'], '/shiteiko': ['/tsushinsei'] };
NAME['/merit-demerit'] = '総合型選抜のメリット・デメリット';
NAME['/katsudo-hokokusho'] = '活動報告書とは？書き方と、志望理由書との違い';
NAME['/entry-sheet'] = 'エントリーシートとは？出願との違い';
NAME['/shutsugan'] = '出願の準備と、試験当日の流れ';
NAME['/shiboko'] = '総合型選抜の志望校の決め方';
NAME['/opencampus'] = 'オープンキャンパスの活かし方';
NAME['/admission-policy'] = 'アドミッション・ポリシーとは？';
NAME['/sports-suisen'] = 'スポーツ推薦とは？';
NAME['/joken/'] = '条件でさがす総合型選抜';
NAME['/joken/chiho'] = '北海道・東北・中国・四国・九州の総合型選抜 大学一覧';
NAME['/joken/chubu'] = '東海・中部の総合型選抜 大学一覧';
NAME['/joken/eiken-2kyu'] = '英検2級で出せる総合型選抜';
NAME['/joken/heigan-kansai'] = '併願できる総合型選抜（関西）';
NAME['/joken/heigan-kanto'] = '併願できる総合型選抜（関東）';
NAME['/joken/hyotei-30'] = '評定3.0・3.5・4.0で出せる総合型選抜';
NAME['/joken/kansai'] = '関西の総合型選抜 大学一覧';
NAME['/joken/kanto'] = '関東の総合型選抜 大学一覧';
NAME['/joken/eiken-jun1'] = '英検準1級で出せる総合型選抜';
NAME['/joken/kisotsu'] = '浪人（既卒）でも出せる総合型選抜';
NAME['/joken/kyotsu-nashi'] = '共通テストなしの国公立 総合型・推薦';
NAME['/joken/joshidai'] = '女子大の総合型選抜 一覧';
NAME['/joken/mensetsu-dake'] = '当日の試験が面接だけの総合型選抜';
NAME['/joken/shoronbun-nashi'] = '小論文なしの総合型選抜';
NAME['/joken/kokkoritsu'] = '国公立大学の総合型選抜・推薦 一覧';
NAME['/ukariyasui'] = '総合型選抜で受かりやすい大学は？';
NAME['/kyotsu-suisen'] = '共通テストありの推薦、なしの推薦';
// 学部でさがす（build-hubs.js が書く hub/gakubu-pages.json）
const GKP = fs.existsSync(path.join(__dirname, 'gakubu-pages.json')) ? JSON.parse(fs.readFileSync(path.join(__dirname, 'gakubu-pages.json'), 'utf8')) : [];
for (const [u, t] of GKP) NAME[u] = t;
const title = p => NAME[p] || (by[p] && by[p].t) || p;

// 題名の表は hub/link-ami.js（章の終わりのリンク）も使う。読み込まれただけのときは、ここで終わる
module.exports = { title, GKP };
if (require.main !== module) return;

// クラスター：柱、記事、パンくずの親（[名前, URL]）
const CL = [
  { pil: 'shibou', label: '志望理由書', pages: ['/giho/syllabus', '/giho/ronbun', '/column/kaibou', '/column/gutai-chusho', '/column/ai'], crumb: ['志望理由書の極意', '/gokui/shibou'] },
  { pil: 'sogo', label: '総合型選抜の準備', pages: ['/calendar', '/nittei', '/heigan-plan', '/giho/hyotei', '/hyotei-keisan', '/eigo-shikaku', '/joken/', '/hyotei-nashi', '/heigan', '/eiken', '/ryoho', '/jisseki-nashi', '/jisseki-sheet', '/kou2-jisseki', '/shakaijin', '/bairitsu', '/nanido', '/anaba', '/bairitsu-ugoki', '/jittai', '/ukariyasui', '/ochitara', '/madamaniau', '/merit-demerit', '/katsudo-hokokusho', '/entry-sheet', '/happyo', '/henko-2028', '/toyo-2028', '/kobe-shi-2028', '/shiboko', '/shutsugan', '/opencampus', '/admission-policy', '/sports-suisen', '/column/oya', '/column/juku', '/column/beikoku-ao'], crumb: ['総合型選抜とは', '/sogo'] },
  { pil: 'sogo', label: '面接・話す力', pages: ['/column/shisei', '/gokui/presentation', '/giho/gd', '/giho/kincho', '/giho/presentation', '/giho/interview'] },
  { pil: 'sogo', label: '小論文・考える力', pages: ['/shoronbun', '/shoronbun-genkou', '/shoronbun-kango', '/keio-shoronbun', '/shoronbun-kakomon', '/shoronbun-odai', '/giho/benkyo', '/giho/logic', '/giho/dokusho', '/giho/fukugan'] },
  { pil: 'sogo', label: '教養の扉', pages: ['/column/toi', '/column/sabetsu', '/column/fashion', '/column/kenchikuka', '/column/singularity', '/column/handotai', '/column/doubutsu', '/column/seiyo', '/column/kpop', '/column/sumaho', '/column/sf', '/column/shigoto', '/column/art', '/column/russia', '/jiji/senkyo', '/column/hattatsu', '/column/libertarian', '/column/hiphop', '/column/kodo', '/column/atarashii'], crumb: ['教養の扉', '/kiji?c=column'] },
  { pil: 'jiji', label: '時事', pages: ['/jiji/ai', '/jiji/kodomo', '/jiji/jinko', '/jiji/gender', '/jiji/kiko', '/jiji/sensou'], more: ['/kw/'] },
  { pil: 'gakubu', label: '学部別の対策', pages: window.NZ.filter(x => x.c === 'gakubu' && x.p.startsWith('/gakubu/')).map(x => x.p), crumb: ['学部別の対策', '/gakubu/'], few: true, more: ['/shindan', '/kw/'] },
  { pil: 'sogo', label: '大学別の対策', pages: fs.readdirSync(path.join(ROOT, 'daigaku')).filter(f => f.endsWith('.html') && !f.endsWith('-suisen.html')).map(f => '/daigaku/' + f.replace(/\.html$/, '')), more: ['/hondana/'], nosib: true },
  { pil: 'sogo', label: '条件でさがす総合型選抜', pages: ['/joken/chiho', '/joken/chubu', '/joken/eiken-2kyu', '/joken/heigan-kansai', '/joken/heigan-kanto', '/joken/hyotei-30', '/joken/kansai', '/joken/kanto', '/joken/kokkoritsu', '/joken/eiken-jun1', '/joken/kisotsu', '/joken/kyotsu-nashi', '/joken/joshidai', '/joken/mensetsu-dake', '/joken/shoronbun-nashi', ...GKP.map(x => x[0])], crumb: ['条件でさがす総合型選抜', '/joken/'], nosib: true, more: ['/joken/', '/hyotei-nashi', '/eiken', '/heigan'] },
  { pil: 'sogo', label: 'まだ間に合う入試', pages: ['/joken/mada-1gatsu', '/joken/mada-2gatsu', '/joken/mada-3gatsu', '/joken/mada-heigan'], crumb: ['まだ間に合う総合型・推薦', '/madamaniau'], more: ['/madamaniau', '/happyo', '/ochitara', '/heigan', '/koubo', '/shutsugan'] },
  { pil: 'suisen', label: '学校推薦型選抜の準備', pages: ['/kyotsu-suisen', '/shiteiko', '/koubo', '/kokuritsu-suisen-bairitsu', '/kokuritsu-suisen-hyotei'], crumb: ['学校推薦型選抜とは', '/suisen'] },
  { pil: 'suisen', label: '国公立大学の学校推薦型選抜', pages: fs.readdirSync(path.join(ROOT, 'daigaku')).filter(f => f.endsWith('-suisen.html')).map(f => '/daigaku/' + f.replace(/\.html$/, '')), more: ['/shiteiko', '/kyotsu-suisen', '/hondana/'], nosib: true },
  // 柱どうし：志望理由書の極意と時事のまとめは、総合型選抜とはにつなぐ
  { pil: 'sogo', label: '総合型選抜の全体', pages: ['/gokui/shibou'], crumb: ['総合型選抜とは', '/sogo'], kids: ['/column/kaibou', '/column/gutai-chusho', '/column/ai'] },
  { pil: 'sogo', label: '総合型選抜の全体', pages: ['/jiji/'], kids: ['/kw/'] },
];

// スマホでもPCでも先頭の6本しか見えない（nzh.css）。どのページでも同じ6本にならないように、
// 近い話の記事を4本、残りはページごとにずらして2本、先頭に出す（2026-12-24 RYO「網の目構造で」）
const NEAR = [
  ['/giho/hyotei', '/hyotei-keisan', '/hyotei-nashi', '/eiken', '/eigo-shikaku', '/joken/', '/ukariyasui'],
  ['/jisseki-nashi', '/jisseki-sheet', '/katsudo-hokokusho', '/entry-sheet', '/kou2-jisseki', '/sports-suisen'],
  ['/calendar', '/nittei', '/heigan-plan', '/heigan', '/ryoho', '/madamaniau', '/shutsugan', '/happyo'],
  ['/bairitsu', '/nanido', '/anaba', '/bairitsu-ugoki', '/jittai', '/ukariyasui', '/ochitara', '/merit-demerit'],
  ['/shiboko', '/opencampus', '/admission-policy', '/shakaijin', '/merit-demerit'],
  ['/henko-2028', '/toyo-2028', '/kobe-shi-2028', '/calendar', '/happyo'],
  ['/kou2-jisseki', '/column/oya', '/column/juku', '/column/beikoku-ao'],
  ['/column/fashion', '/column/kenchikuka', '/column/art', '/column/seiyo', '/column/sf', '/column/hiphop', '/column/kpop'],
  ['/column/singularity', '/column/shigoto', '/column/handotai', '/column/libertarian', '/column/sumaho'],
  ['/column/doubutsu', '/column/russia', '/jiji/senkyo', '/column/kodo'],
  ['/column/toi', '/column/sabetsu', '/column/hattatsu', '/column/atarashii', '/column/sumaho', '/column/kodo'],
];
function nearFirst(p, sib, pages) {
  const from = (a, i) => a.slice(i + 1).concat(a.slice(0, i));
  const g = NEAR.find(x => x.includes(p));
  const near = g ? from(g, g.indexOf(p)).filter(x => sib.includes(x)).slice(0, 4) : [];
  const rest = from(pages, pages.indexOf(p)).filter(x => sib.includes(x) && !near.includes(x));
  const step = Math.max(1, Math.floor(rest.length / 3));
  const far = near.length ? [rest[step], rest[step * 2]].filter(Boolean) : [];
  const top = near.concat(far);
  return top.concat(rest.filter(x => !top.includes(x)));
}

const fileOf = p => { const f = p.endsWith('/') ? p + 'index.html' : p + '.html'; return path.join(ROOT, f.slice(1)); };
let n = 0;
for (const c of CL) {
  const [pu, pt, ph] = PIL[c.pil];
  for (const p of c.pages) {
    const f = fileOf(p);
    if (!fs.existsSync(f)) { console.warn('no file', p); continue; }
    let s = fs.readFileSync(f, 'utf8');
    // 兄弟（同じクラスターのほかの記事）。学部は多いので数を絞る
    let sib = c.kids || c.pages.filter(x => x !== p);
    if (c.few) { const i = c.pages.indexOf(p); sib = [1, 2, 3].map(k => c.pages[(i + k) % c.pages.length]).filter(x => x !== p); }
    else if (!c.kids) sib = nearFirst(p, sib, c.pages);
    if (c.nosib) sib = [];  // 大学別：ほかの大学はページ下の大学名タイルで出すので、文字の一覧は出さない（RYO 2026-12-11）
    if (c.pil === 'gakubu') { const g = GKP.find(x => '/gakubu/' + x[3] === p); if (g) sib = [g[0]].concat(sib); }
    sib = sib.concat(c.more || []);
    sib = (EXTRA[p] || []).concat(sib);
    const box = `<aside class="nzp" aria-label="このテーマをまとめて読む"><p class="nzp-k">${esc(c.label)}をまとめて読む</p><a class="nzp-p" href="${pu}"><b>${esc(pt)}</b><small>${esc(ph)}</small></a><ul>${sib.map(x => `<li><a href="${x}">${esc(title(x))}</a></li>`).join('')}</ul></aside>\n`;
    s = s.replace(/<aside class="nzp"[\s\S]*?<\/aside>\n?/, '');
    if (!s.includes('<aside class="nza"')) { console.warn('no author box', p); continue; }
    s = s.replace('<aside class="nza"', box + '<aside class="nza"');
    // パンくず（構造化データ）の2番目を柱に
    if (c.crumb) {
      s = s.replace(/("BreadcrumbList",\s*"itemListElement":\s*\[)([\s\S]*?)(\]\s*\})/, (all, a, items, z) => {
        let arr; try { arr = JSON.parse('[' + items + ']'); } catch (e) { return all; }
        const top = arr[0], last = arr[arr.length - 1];
        const mid = { '@type': 'ListItem', position: 2, name: c.crumb[0], item: B + c.crumb[1] };
        const out = [top, mid, Object.assign({}, last, { position: 3 })].map(x => Object.assign({ '@type': 'ListItem' }, x));
        return a + out.map(x => JSON.stringify(x).replace(/","/g, '", "').replace(/":/g, '": ')).join(', ') + z;
      });
    }
    fs.writeFileSync(f, s); n++;
  }
}
console.log('linked', n, 'pages');
