/* 網の目のリンク。記事の「章の終わり」に、その話の続きになる別の記事へのリンクを置く。何度実行しても同じ結果になる。
     node hub/link-ami.js
   - 記事・基本ページ・一問一答など：hub/ami.txt に1本ずつ書いた行き先とひとこと
   - 学部のページ：ami.txt の @@gakubu の表から
   - 大学別のページ：出願資格・選考方法・日程・倍率の内容から。最後に、その大学がのっている /joken/ の一覧（逆引き）
   - /joken/ の一覧：学部の記事・小論文の過去問・道具へ
   新しい記事を足したら ami.txt に3〜5行足して実行する。ほかの生成スクリプトでページを作り直したあとも、もう一度実行する。
   - 本文の「→ 記事名」という文字だけの案内は、同じ形の表紙絵つきカードに変える（RYO 2026-12-24「OGPを出して」）
   見た目は /nzw.css。本番への自動公開（wp-deploy.yml）でも毎回走る。 */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const { title, GKP } = require('./link-clusters.js');
const CSS = '<link rel="stylesheet" href="/nzw.css?v=1">';
const by = {}; window.NZ.forEach(x => by[x.p] = x);
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fileOf = p => path.join(ROOT, (p.endsWith('/') ? p + 'index.html' : p + '.html').slice(1));
const clean = h => h.replace(/href="(?:https:\/\/nennainyushi\.com)?(\/[^"#?]*)[^"]*"/g, 'href="$1"');
const text = h => h.replace(/<(script|style|svg)[\s\S]*?<\/\1>/g, '').replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, '');
const OLD = /<link rel="stylesheet" href="\/nzw\.css[^>]*>\n?|<aside class="nzw(?: nzw-p)?"[\s\S]*?<\/aside>\n?/g;

// ---- 小さなHTMLの木（開始と終わりの位置だけを持つ） ----
const VOID = new Set('area base br col embed hr img input link meta param source track wbr'.split(' '));
function parse(s) {
  const root = { tag: '#root', cls: '', id: '', s: 0, e: s.length, kids: [], up: null };
  let cur = root, m;
  const re = /<!--[\s\S]*?-->|<(script|style|svg|template)\b[^>]*>[\s\S]*?<\/\1\s*>|<(\/?)([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>/g;
  while ((m = re.exec(s))) {
    if (m[0].startsWith('<!--')) continue;
    const at = k => ((m[4] || m[0]).match(new RegExp('\\b' + k + '="([^"]*)"')) || [])[1] || '';
    if (m[1]) { cur.kids.push({ tag: m[1], cls: '', id: '', s: m.index, e: re.lastIndex, kids: [], up: cur }); continue; }
    const t = m[3].toLowerCase();
    if (m[2]) {
      let n = cur; while (n && n.tag !== t) n = n.up;
      if (!n) continue;
      while (cur !== n) { cur.e = cur.ce = m.index; cur = cur.up; }
      n.ce = m.index; n.e = re.lastIndex; cur = n.up;
    } else {
      const n = { tag: t, cls: at('class'), id: at('id'), s: m.index, e: re.lastIndex, kids: [], up: cur };
      cur.kids.push(n);
      if (!VOID.has(t) && !/\/$/.test(m[4])) cur = n;
    }
  }
  return root;
}
const walk = (n, f) => { f(n); n.kids.forEach(k => walk(k, f)); };
const inside = (n, tags) => { for (let p = n.up; p; p = p.up) if (tags.includes(p.tag)) return true; return false; };
const has = (a, b) => a.s <= b.s && b.e <= a.e;

// 章の一覧：見出し(h2)ごとに、章の終わりの差し込み位置と、章のHTMLの範囲
function chapters(s) {
  const root = parse(s), hs = [];
  walk(root, n => { if (n.tag === 'h2' && !inside(n, ['nav', 'aside', 'footer'])) hs.push(n); });
  return hs.map(h => {
    let top = h;
    while (top.up && !['#root', 'html', 'body', 'main'].includes(top.up.tag) && !hs.some(o => o !== h && has(top.up, o))) top = top.up;
    let last = top;
    // 見出しだけの箱や、見出しと段落が平らに並ぶページは、次の見出しの手前まで章が続く
    if (text(s.slice(top.s, top.e)).length - text(s.slice(h.s, h.e)).length < 200) {
      const sib = top.up.kids;
      for (let i = sib.indexOf(top) + 1; i < sib.length; i++) {
        const k = sib[i];
        if (hs.some(o => has(k, o)) || ['nav', 'footer', 'aside', 'h1'].includes(k.tag) || /\b(nz|gift|cn|srcs)/.test(k.cls)) break;
        if (['script', 'style', 'svg', 'link', 'br', 'hr'].includes(k.tag)) continue;
        last = k;
      }
    }
    const into = ['section', 'article'].includes(last.tag) || (last === top && last !== h && last.tag === 'div');
    // 中身が余白つきの箱（.body など）に入っているページは、その箱の中に置く
    let b = last;
    if (into) for (;;) { const k = b.kids.filter(x => !['script', 'style', 'svg', 'link'].includes(x.tag)).pop(); if (k && k.tag === 'div' && k.ce && /\b(body|wrap|inner|in)\b/.test(k.cls)) b = k; else break; }
    return { h: text(s.slice(h.s, h.e)), id: top.id, s: top.s, e: last.e, boxed: b !== last, at: into && b.ce ? b.ce : last.e };
  });
}

const h1 = p => {
  const m = fs.readFileSync(fileOf(p), 'utf8').match(/<h1[^>]*>([\s\S]*?)<\/h1>/);
  return m ? m[1].replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim() : p;
};
const TT = {};
const name = p => {
  return TT[p] || (TT[p] = title(p) !== p ? title(p) : h1(p));
};
// 表紙絵：catalog.js の絵、なければそのページの OGP画像（og:image）と同じ名前の小さい絵
const TB = {};
const thumbName = p => {
  if (p in TB) return TB[p];
  const c = [by[p] && by[p].th];
  const m = fs.existsSync(fileOf(p)) && fs.readFileSync(fileOf(p), 'utf8').match(/property="og:image" content="https?:\/\/[^"/]+\/((?:og\/)?[^"]+)\.jpg/);
  if (m) c.push(m[1].replace(/^og\/(share|cover|thumb)\//, '').replace(/^og\//, '').replace(/\//g, '-'));
  c.push(p.split('/').pop());
  return TB[p] = c.find(x => x && fs.existsSync(path.join(ROOT, 'og/thumb', x + '.jpg'))) || (noThumb.add(p + ' ' + (m ? m[1] : '')), '');
};
const noThumb = new Set();
const thumb = p => thumbName(p) ? `<img src="/og/thumb/${thumbName(p)}.jpg" alt="" width="480" height="252" loading="lazy" decoding="async">` : '';
const card = (u, lead, t) => `<a href="${u}">${thumb(u.split('#')[0])}<small>${esc(lead || '')}</small><b>${esc(t || name(u.split('#')[0]))}</b><i aria-hidden="true">→</i></a>`.replace('<small></small>', '');

// 本文の「…は → <a>記事名</a>」を、表紙絵つきのカードに変える。文の途中のリンクはそのまま
let turned = 0;
const A1 = '<a href="(?:https://nennainyushi\\.com)?/(?!/)[^"]*"[^>]*>(?:(?!</a>)[\\s\\S])*?</a>';
const GRP = new RegExp('→\\s*(' + A1 + '(?:[\\s・、／]*' + A1 + ')*)', 'g');
function arrows(s) {
  return s.replace(/<(p|li)\b([^>]*)>((?:(?!<\/?(?:p|li|ul|ol|table|div|section|dl)\b)[\s\S])*?)<\/\1>/g, (all, tag, attr, h) => {
    // id のある段落は、道具のプログラムが中身を書きかえる場所なので触らない
    if (!h.includes('→') || /\bclass="(?:l|crumb|nz)|\bid=/.test(attr)) return all;
    let rest = '', i = 0, m; const cards = [];
    GRP.lastIndex = 0;
    while ((m = GRP.exec(h))) {
      const after = h.slice(GRP.lastIndex), before = h.slice(i, m.index);
      if (after && !/^(?:\s|　|。|<br|<small|<\/)/.test(after)) return all;          // 文の途中
      const cut = Math.max(before.lastIndexOf('。') + 1, before.lastIndexOf('　') + 1, (before.match(/^[\s\S]*<br\s*\/?>/) || [''])[0].length, (before.match(/^[\s\S]*<\/b>/) || [''])[0].length);
      const lead = before.slice(cut).replace(/<[^>]*>/g, '').trim();
      if ((before.slice(cut).match(/<\/?(?!wbr|br)[a-z]/g) || []).length % 2) return all;  // 強調の途中では切らない
      if (lead.length > 60) return all;
      rest += before.slice(0, cut);
      [...m[1].matchAll(/<a href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)].forEach((x, k) => cards.push([x[1].replace('https://nennainyushi.com', ''), k ? '' : lead, x[2].replace(/<[^>]*>/g, '').trim()]));
      i = GRP.lastIndex; const p = h.slice(i).match(/^(?:。|\s|　|・|<br\s*\/?>)+/); if (p) i += p[0].length;
      GRP.lastIndex = i;
    }
    if (!cards.length) return all;
    rest += h.slice(i);
    if (/→/.test(rest) || cards.some(c => !fs.existsSync(fileOf(c[0].split(/[?#]/)[0])))) return all;
    const plain = text(rest);
    if (tag === 'li' && !plain) return all;
    turned += cards.length;
    const box = `<aside class="nzw nzw-t" aria-label="つながる記事">${cards.map(c => card(...c)).join('')}</aside>`;
    return tag === 'li' ? `<li${attr}>${rest}${box}</li>` : (plain ? `<p${attr}>${rest}</p>` : '') + box;
  });
}

const PAD = ['/calendar', '/jiji/jinko', '/jiji/kodomo', '/jiji/kiko']; // 章の箱に左右の余白がないページ
const missing = [];
// 1ページに差し込む。adds = [{at, links:[[行き先, ひとこと]], head, pic}]
function write(p, s, adds) {
  const pos = {};
  for (const a of adds) {
    const links = a.links.filter(l => fs.existsSync(fileOf(l[0].split('#')[0])));
    a.links.filter(l => !links.includes(l)).forEach(l => missing.push(p + ' → ' + l[0]));
    if (!links.length) continue;
    const html = `<aside class="nzw${PAD.includes(p) && !a.c.boxed ? ' nzw-p' : ''}" aria-label="${esc(a.head || 'つながる記事')}">` + (a.head ? `<p>${esc(a.head)}</p>` : '') + links.map(([u, lead]) => card(u, lead)).join('') + '</aside>\n';
    pos[a.at] = (pos[a.at] || '') + html;
  }
  const at = Object.keys(pos).map(Number).sort((a, b) => a - b);
  let out = '', i = 0;
  at.forEach(x => { out += s.slice(i, x) + pos[x]; i = x; });
  out += s.slice(i);
  const k = out.indexOf('<aside class="nzw');
  return k < 0 ? out : out.slice(0, k) + CSS + '\n' + out.slice(k);
}
let n = 0, links = 0;
function page(p, make) {
  const f = fileOf(p);
  if (!fs.existsSync(f)) { missing.push(p); return; }
  const was = fs.readFileSync(f, 'utf8');
  let s = arrows(was.replace(OLD, ''));
  // 前に変えたカードも、題名と表紙絵をいまのものにそろえる
  s = s.replace(/(<aside class="nzw nzw-t"[^>]*>)([\s\S]*?)<\/aside>/g, (a, open, h) => open + [...h.matchAll(/<a href="([^"]*)">([\s\S]*?)<\/a>/g)].map(m => {
    const g = t => ((m[2].match(new RegExp('<' + t + '>([\\s\\S]*?)</' + t + '>')) || [])[1] || '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
    return card(m[1], g('small'), g('b'));
  }).join('') + '</aside>');
  const ch = chapters(s);
  const adds = make(ch, s) || [];
  // 同じ章の本文にもうあるリンク、ページの中で重なるリンクは置かない
  const used = new Set([p]);
  for (const a of adds) {
    const body = clean(s.slice(a.c.s, a.c.e));
    a.at = a.c.at;
    a.links = a.links.filter(([u]) => { const b = u.split('#')[0]; if (used.has(b) || body.includes(`href="${b}"`)) return false; used.add(b); return true; });
    links += a.links.length;
  }
  const now = write(p, s, adds);
  if (now !== was) fs.writeFileSync(f, now);
  if (adds.length) n++;
}

// ---- ami.txt ----
const PAGES = {}, FAC = {};
let cur = null, fac = false;
for (const l of fs.readFileSync(path.join(__dirname, 'ami.txt'), 'utf8').split('\n')) {
  if (!l.trim() || /^# /.test(l)) continue;
  if (l === '@@gakubu') { fac = true; continue; }
  if (l[0] === '@') { fac = false; cur = PAGES[l.slice(1).trim()] = []; continue; }
  const c = l.split('｜');
  if (fac) FAC[c[0]] = { sho: c[1], a: [c[2], c[3]], b: [c[4], c[5]] };
  else cur.push(c);
}
for (const [p, rows] of Object.entries(PAGES)) page(p, ch => rows.map(([k, u, lead]) => {
  const c = /^#\d+$/.test(k) ? ch[+k.slice(1)] : ch.find(x => x.h.startsWith(k));
  if (!c) { missing.push(p + ' の章「' + k + '」'); return null; }
  return { c, links: [[u, lead]] };
}).filter(Boolean));

// ---- 学部のページ ----
const gk = {}; GKP.forEach(x => gk[x[0].replace('/joken/gakubu-', '')] = x);
const ex = u => fs.existsSync(fileOf(u));
for (const [x, d] of Object.entries(FAC)) page('/gakubu/' + x, ch => {
  const c = t => ch.find(y => y.id === t);
  const out = [[c('c4'), [d.a]], [c('c5'), [d.b]], [c('c6'), [['/giho/ronbun', '本を読んだら、その分野の先生の論文を1本探す']]]];
  const uni = [];
  if (gk[x]) uni.push([gk[x][0], `${gk[x][2]}の出願条件を並べた`]);
  out.push([c('c7'), uni.length ? uni : [['/joken/', '評定・英検・地域から、出せる大学を探す']]]);
  out.push([c('c8'), [x === 'kango' ? ['/shoronbun-kango', '看護の小論文で出るテーマと、400字の例文'] : ['/shoronbun-kakomon#' + d.sho, '近い分野の小論文で、実際に出た問題']]]);
  return out.filter(o => o[0]).map(([c, links]) => ({ c, links }));
});

// ---- /joken/ の一覧と、どの大学がどの一覧にのっているか ----
// 転送だけの hyotei-35・40 と、検索に出さない学部×地域のページへは案内しない
const JO = fs.readdirSync(path.join(ROOT, 'joken')).filter(f => f.endsWith('.html') && f !== 'index.html' && !/^hyotei-(35|40)\.|^gakubu-.*-(kanto|kansai)\./.test(f)).map(f => '/joken/' + f.slice(0, -5)).sort();
const lists = {}, holds = {};
const hold = u => { if (!holds[u]) { const s = clean(fs.readFileSync(fileOf(u), 'utf8').replace(OLD, '').replace(/<aside class="nzp"[\s\S]*?<\/aside>|<nav class="oth"[\s\S]*?<\/nav>/g, '')); holds[u] = new Set([...s.matchAll(/href="(\/daigaku\/[^"]+)"/g)].map(m => m[1])); } return holds[u]; };
JO.forEach(u => hold(u).forEach(d => (lists[d] = lists[d] || []).push(u)));
const JX = {
  '/joken/hyotei-30': [['/hyotei-keisan', '自分の評定がどの基準に届いているか、計算する'], ['/q/hyotei-tarinai', '0.1足りないときは、どうなる？'], ['/giho/hyotei', 'あと0.5上げると、出せる大学はもっと増える'], ['/jisseki-nashi', '評定も活動も自信がない人へ'], ['/nanido', '出せる大学の中で、難しいのはどれ？'], ['/houshiki-shindan', '自分に合う受け方を、14の質問で知る']],
  '/joken/eiken-2kyu': [['/q/cefr-b1-eiken', '「B1以上」と書かれていたら、2級でいい？'], ['/eigo-shikaku', '英検以外のスコアでも出せるか、換算する'], ['/q/eiken-itsumade', 'いまから取って、出願に間に合う？']],
  '/joken/eiken-jun1': [['/eigo-shikaku', 'TOEFLやIELTSなら、何点にあたる？'], ['/q/sils-ielts-toefl', '早稲田の国際教養は、何点あれば安心？'], ['/kikokusei', '海外で学んだ人は、帰国生入試も']],
  '/joken/heigan-kanto': [['/heigan-plan', '志望校を選んで、併願の組み合わせを出す'], ['/heigan', '「専願」と「第一志望」のちがい'], ['/nittei', '試験日が重なっていないか、並べて見る']],
  '/joken/heigan-kansai': [['/heigan-plan', '志望校を選んで、併願の組み合わせを出す'], ['/koubo', '関西で多い公募推薦を、先に知っておく'], ['/nittei', '試験日が重なっていないか、並べて見る']],
  '/joken/mada-1gatsu': [['/shutsugan', '出願でそろえる書類を、先に確かめる'], ['/kyotsu-suisen', '共通テストのあとに出す推薦のしくみ'], ['/happyo', '1月に出すと、発表はいつ？']],
  '/joken/mada-2gatsu': [['/shutsugan', '出願でそろえる書類を、先に確かめる'], ['/heigan', '一般選抜と並べて受けるなら、専願かを確かめる'], ['/ochitara', '前の入試の結果が出たあとの、組み立て方']],
  '/joken/mada-3gatsu': [['/ochitara', 'ここまでの入試を、どう立て直すか'], ['/joken/kisotsu', '来年もう一度なら、卒業後に出せる入試'], ['/gokui/shibou', '短い時間で書く、志望理由書']],
  '/joken/mada-heigan': [['/heigan-plan', '日程が重ならないか、並べて見る'], ['/heigan', '専願と併願のちがいを、先に整理する'], ['/ryoho', '総合型と推薦は、両方受けられる？']],
  '/joken/kisotsu': [['/madamaniau', '年明けに出せる入試を、締切の順に'], ['/ochitara', '落ちたあと、次にやること'], ['/shakaijin', '年齢によっては、社会人入試も使える']],
  '/joken/kokkoritsu': [['/kokuritsu-suisen-bairitsu', '国公立の推薦の倍率を、まとめて見る'], ['/kyotsu-suisen', '共通テストは要る？ 要らない？'], ['/q/kokkoritsu-hyotei', '評定は、どのくらい必要？']],
  '/joken/kyotsu-nashi': [['/kyotsu-suisen', 'なしで落ちても、ありの推薦がある'], ['/shoronbun-kakomon', '小論文で決まる入試が多い。過去問を見る'], ['/q/kokkoritsu-hyotei', '評定は、どのくらい必要？']],
  '/joken/mensetsu-dake': [['/giho/kincho', '面接で緊張しすぎないための、科学的な方法'], ['/gokui/shibou', '面接で聞かれるのは、志望理由書に書いたこと'], ['/giho/logic', '聞かれたことに、最初の一文で答える'], ['/radio-backnumber#ep2', '面接で見られている3つの姿勢を、音声か動画で']],
  '/joken/shoronbun-nashi': [['/gokui/shibou', '小論文がない入試ほど、志望理由書で決まる'], ['/gokui/presentation', '発表がある入試なら、スライドの作り方も'], ['/houshiki-shindan', '自分に合う選考の形を、診断する']],
  '/joken/joshidai': [['/shindan', '学部がまだ決まっていないなら、3分の診断'], ['/jiji/gender', '女子大の面接でも話題になりやすい、ジェンダーのいま'], ['/nittei', '志望校の日程を、1枚に並べる']],
};
const REG = ['/joken/kanto', '/joken/kansai', '/joken/chubu', '/joken/chiho'];
REG.forEach((u, i) => JX[u] = [['/nanido', 'この中で難しいのは、どの入試？'], ['/nittei', '気になる大学の日程を、1枚に並べる'], [['/shiboko', '候補が多いときの、しぼりこみ方'], ['/shindan', '学部がまだなら、先に3分の診断'], ['/heigan-plan', '候補を選んで、併願の組み合わせを出す'], ['/opencampus', '遠い大学は、行けないときの調べ方も']][i]]);
const beforeFaq = ch => { const i = ch.findIndex(c => c.id === 'faq'); return ch[i > 0 ? i - 1 : ch.length - 1]; };
for (const u of JO) page(u, (ch, s) => {
  // 同じ一覧の別の棚（「出願までにやること」など）にもうあるリンクは重ねない
  const all = clean(s.replace(/<aside class="nzp"[\s\S]*?<\/aside>/g, ''));
  let l = JX[u] && JX[u].filter(x => !all.includes(`href="${x[0]}"`));
  const m = u.match(/^\/joken\/gakubu-([a-z]+)$/);
  if (m && FAC[m[1]]) {
    const d = FAC[m[1]];
    l = [['/gakubu/' + m[1], '志望理由を書く前に、この学部で学ぶことを見る'], d.a, m[1] === 'kango' ? ['/shoronbun-kango', '看護の小論文で出るテーマと、400字の例文'] : ['/shoronbun-kakomon#' + d.sho, '近い分野の小論文で、実際に出た問題']];
  }
  if (!l) { missing.push(u + '（行き先の表 JX にない）'); return []; }
  return [{ c: beforeFaq(ch), links: l }];
});
page('/joken/', ch => [{ c: beforeFaq(ch), links: [['/hyotei-keisan', '先に、自分の評定を計算しておく'], ['/eigo-shikaku', '持っている英語のスコアで、出せる入試を調べる'], ['/ukariyasui', '条件のゆるさと、受かりやすさは別もの']] }]);

// ---- 大学別のページ ----
const SEN = JSON.parse(fs.readFileSync(path.join(__dirname, 'senko.json'), 'utf8'));
const hash = t => [...t].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const rot = (a, k) => a.length ? a.slice(k % a.length).concat(a.slice(0, k % a.length)) : a;
const only = (s, id) => { const m = s.match(new RegExp('<section class="el" id="' + id + '"[\\s\\S]*?</section>')); return m ? m[0] : ''; };
for (const f of fs.readdirSync(path.join(ROOT, 'daigaku')).filter(f => f.endsWith('.html')).sort()) {
  const key = f.slice(0, -5), p = '/daigaku/' + key;
  if (['keio-tsushin', 'kamiyama-kosen'].includes(key)) {
    page(p, ch => [{ c: beforeFaq(ch), links: key === 'keio-tsushin'
      ? [['/keio-tsushin/shibou', '3つの設問に、何を書くか'], ['/keio-tsushin/shohyo', '書評の本は、どう選ぶ？'], ['/keio-tsushin/ochiru', '落ちやすい、5つの書き方']]
      : [['/column/atarashii', '高校の選び方も、ひとつではなくなった'], ['/gakubu/riko', '技術を学んだ先の、大学の学部'], ['/giho/interview', '課外の活動に、人に話を聞く技術を']] }]);
    continue;
  }
  page(p, (ch, s) => {
    const out = [], my = lists[p] || [], el = only(s, 'elig'), h = hash(key);
    const li = [...el.matchAll(/<li class="(rq|no|ck)[^"]*">([\s\S]*?)<\/li>/g)].map(m => [m[1], text(m[2])]);
    const st = (c, re) => li.some(x => x[0] === c && re.test(x[1]));
    const can = li.some(x => /併願/.test(x[1]) && /併願できる/.test(x[1]));
    const L = [];
    if (st('rq', /^評定平均/)) L.push(['/hyotei-keisan', '自分の評定が届いているか、計算する']);
    else if (st('no', /^評定平均/)) L.push(['/hyotei-nashi', '評定の条件がない入試を、ほかにも見る']);
    if (st('rq', /^英語資格/)) L.push(['/eigo-shikaku', '持っている英語のスコアで足りるか、調べる']);
    else if (st('rq', /^評定平均/)) L.push(['/q/hyotei-tarinai', '0.1足りないときは、どうなる？']);
    if (L.length < 2) L.push(can ? ['/heigan-plan', 'ほかの大学と、どう組み合わせる？'] : ['/heigan', '「専願」と「第一志望」は、どうちがう？']);
    const ce = ch.find(c => c.id === 'elig'); if (ce) out.push({ c: ce, links: L });

    const on = k => (SEN[key] || []).some(x => x.items && x.items[k] && x.items[k].state === 'ある');
    const fld = my.filter(u => /^\/joken\/gakubu-[a-z]+$/.test(u)).map(u => u.slice(14)).filter(x => FAC[x]);
    const S = [];
    if (on('小論文')) S.push(/^keio-/.test(key) ? ['/keio-shoronbun', '慶應の一般選抜では、どんな小論文が出ている？'] : hold('/shoronbun-kakomon').has(p) ? ['/shoronbun-kakomon', 'この大学で出た小論文の問題ものっている']
      : fld.length === 1 && fld[0] === 'kango' ? ['/shoronbun-kango', '看護の小論文で出るテーマと、400字の例文']
      : h % 2 ? ['/shoronbun', '組み立てと字数の配分を、800字の例文で見る']
      : ['/shoronbun-kakomon' + (fld.length === 1 ? '#' + FAC[fld[0]].sho : ''), '近い分野の小論文を、実際の問題で見る']);
    if (on('プレゼン')) S.push(['/gokui/presentation', '発表のスライドは、1枚に1つのことだけ']);
    if (on('討論')) S.push(['/giho/gd', '討論で評価される人は、何をしているか']);
    if (on('面接')) S.push(['/giho/kincho', '面接の緊張を、味方につける方法']);
    if (on('書類') && S.length < 2) S.push(['/column/kaibou', '書類で落ちた1通を、7か所に分けて見る']);
    if (on('課題') && S.length < 2) S.push(['/giho/logic', '課題のレポートを、筋の通った文章にする']);
    const cs = ch.find(c => c.id === 'senko'); if (cs && S.length) out.push({ c: cs, links: S.slice(0, 2) });

    const toc = {}; [...s.matchAll(/<a href="#([\w-]+)"[^>]*>([\s\S]*?)<\/a>/g)].forEach(m => { if (!toc[m[1]]) toc[m[1]] = text(m[2]); });
    const byToc = re => ch.find(c => c.id && !['elig', 'senko', 'faq'].includes(c.id) && re.test(toc[c.id] || ''));
    const cb = byToc(/倍率/), cd = byToc(/日程/), co = byToc(/落ちたら/), cp = byToc(/準備の進め方|準備計画/) || beforeFaq(ch);
    if (cd) out.push({ c: cd, links: [['/nittei', 'この大学の日程を、ほかの志望校と1枚に並べる']] });
    if (cb && (s.slice(cb.s, cb.e).match(/<aside class="nzw/g) || []).length + (s.slice(cb.s, cb.e).match(/"nzw nzw-t"[\s\S]*?<\/aside>/g) || []).join('').split('<a ').length - 1 < 3) out.push({ c: cb, links: [hold('/nanido').has(p) ? ['/nanido', '条件や選考の重さも足すと、難易度は何位？'] : hold('/bairitsu').has(p) ? ['/bairitsu', 'この倍率は高い？ ほかの大学と並べて見る'] : ['/q/bairitsu-dorekurai', 'この倍率だと、何人に1人が受かる？']] });
    if (co) out.push({ c: co, links: [['/madamaniau', '年明けに出せる入試を、締切の順に見る']] });

    // 学部の記事（学部が1つにしぼれるページ）
    const G = [];
    if (fld.length === 1) G.push(['/gakubu/' + fld[0], 'この学部で何を学ぶのか、志望理由書に何を書くか'], h % 2 ? FAC[fld[0]].a : FAC[fld[0]].b);
    if (G.length) out.push({ c: cp, links: G });
    // この大学がのっている一覧
    const nat = my.filter(u => /^\/joken\/gakubu-[a-z]+$/.test(u));
    const wide = rot(nat, h).slice(0, 2);
    const spe = rot(my.filter(u => JX[u] && !REG.includes(u)), h).slice(0, 2);
    const T = wide.concat(spe, my.filter(u => REG.includes(u))).slice(0, 3).map(u => [u, '']);
    if (T.length) out.push({ c: cp, links: T, head: 'この大学がのっている一覧' });
    return out;
  });
}
// 行き先の表にないページも、本文の「→ 記事名」だけはカードにする
const done = new Set([...Object.keys(PAGES), '/joken/', ...JO]);
for (const d of ['', 'q', 'gakubu', 'column', 'giho', 'gokui', 'jiji', 'keio-tsushin']) for (const f of fs.readdirSync(path.join(ROOT, d)).filter(f => f.endsWith('.html'))) {
  const p = '/' + (d ? d + '/' : '') + (f === 'index.html' ? '' : f.slice(0, -5));
  if (!done.has(p) && !(d === 'gakubu' && FAC[f.slice(0, -5)]) && p !== '/' && !/^\/google|^\/offline/.test(p)) page(p, () => []);
}
console.log('ami', n, 'pages', links, 'links', turned, 'turned');
if (noThumb.size) console.log('表紙絵なし:\n  ' + [...noThumb].join('\n  '));
if (missing.length) console.log('見つからない:\n  ' + [...new Set(missing)].join('\n  '));
