// 1) 旧アドレス（nennai-zemi.pages.dev）と www 付きから、正式ドメイン nennainyushi.com へ 301 で転送する。
//    ブランチのプレビュー（xxx.nennai-zemi.pages.dev）は転送しない。
// 2) 学部ページの旧URL（/hou など）を /gakubu/hou へ 301 で転送する。
// 3) トップの各タブ（/kiji /asobu /tokuten /shindan-annai）は、トップの index.html を
//    タブごとのタイトル・説明・canonical に書きかえて返す（中身はトップと同じアプリ）。
const CANONICAL = 'nennainyushi.com';
const FROM = new Set(['nennai-zemi.pages.dev', 'www.nennainyushi.com']);
const SITE = '年内入試攻略まるごとゼミ';
const FAC = new Set(['hou', 'keizai', 'keiei', 'shakai', 'shinri', 'kyoiku', 'kokusai', 'fukushi', 'ds', 'design', 'hoiku', 'kango', 'kenchiku', 'yakugaku']);
// 厳選して消した「教養の扉」の記事 → 近い内容のページ（本番の WordPress はテーマの inc/router.php にも同じ表がある）
const GONE = {
  '/column/shippaigaku': '/gakubu/keiei',
  '/column/shikei': '/gakubu/hou',
  '/column/kaigo': '/jiji/jinko',
  '/column/bukatsu': '/column/atarashii',
  '/column/anrakushi': '/gakubu/kango',
  '/column/taisei': '/gakubu/yakugaku',
  '/column/kodokushi': '/jiji/jinko',
  '/column/soukan': '/giho/logic',
  '/column/tasuketsu': '/jiji/senkyo',
  '/column/doseikon': '/jiji/gender',
  '/column/kanko-kogai': '/gakubu/kanko',
  '/column/genome': '/column/doubutsu',
  '/column/honyaku': '/gakubu/gaikokugo',
  '/column/washoku': '/gakubu/eiyo',
  '/column/heikin': '/gakubu/ds',
  '/column/ai-chosakuken': '/jiji/ai',
  '/column/minamata': '/gakubu/kankyo',
  '/column/kunshuron': '/gakubu/seiji',
  '/column/hogen': '/gakubu/bun',
  '/column/kankei-jinko': '/gakubu/seisaku',
  '/column/cool-japan': '/gakubu/kokusai',
  '/column/okane': '/gakubu/keizai',
  '/column/food-loss': '/gakubu/nogaku',
  '/column/doping': '/gakubu/sports',
};
const TABS = {
  '/shiru': ['はじめて（総合型選抜のしくみ・日程・倍率・時事）', '総合型選抜・学校推薦型選抜のしくみ、年内入試の日程、倍率、出願の条件、面接で聞かれる時事。受験生がまず知っておくことをまとめました。'],
  '/erabu': ['学部選び（学部診断・〇〇学部って何するところ？・大学をさがす）', '16問の学部診断、26学部の総合型選抜の攻略法、100を超える大学の出願資格。志望学部と志望校を選ぶための入口です。'],
  '/kaku': ['攻略（志望理由書・面接・考具）', '志望理由書の極意、面接・グループディスカッション・ロジカルシンキング・読書法。書類と面接で伝えるための技術です。'],
  '/fukameru': ['教養の扉（読み物・キーワードマップ）', '教養の扉の読み物と、1007語の総合型選抜キーワードマップ。面接の「その先」で効いてくる考える力を深めます。', '/og/kyoyo-tobira.jpg'],
  '/kiji': ['記事一覧（志望理由書・小論文・面接・時事・教養の扉）', '志望理由書の極意、思考の武器庫（ロジカルシンキング・評定平均・読書法）、時事解説、教養の扉まで。総合型選抜・学校推薦型選抜の対策記事の一覧です。'],
  '/asobu': ['学部選び（学部診断・〇〇学部って何するところ？・大学をさがす）', '16問の学部診断、26学部の総合型選抜の攻略法、100を超える大学の出願資格。志望学部と志望校を選ぶための入口です。'],
  '/tokuten': ['7つの無料特典・相談（攻略の手引き・要約の極意・Zoom相談）', 'LINEで受け取れる7つの無料特典。志望校に合わせた「攻略の手引き」、小論文「要約の極意」、志望理由書ワークシート、出願スケジュール帳、穴場学部リスト、学問の入口キーワード集、40分の無料Zoom相談。', '/og/tokuten.jpg?v=1'],
  '/shindan-annai': ['診断（学部診断）', '16問で、あなたにぴったりの学部がわかる学部診断。総合型選抜の志望学部選びに。']
};

class SetAttr {
  constructor(attr, value) { this.attr = attr; this.value = value; }
  element(el) { if (this.value != null) el.setAttribute(this.attr, this.value); }
}
class SetText {
  constructor(value) { this.value = value; }
  element(el) { el.setInnerContent(this.value); }
}

export async function onRequest(context) {
  const url = new URL(context.request.url);
  // Search Console の所有権確認ファイルは旧アドレスでもそのまま返す
  // 新着記事の通知（/api/push/）と志望校の組み合わせ（/api/heigan）の受け口は、本番の WordPress から旧アドレスで呼ぶので転送しない
  if (FROM.has(url.hostname) && !url.pathname.startsWith('/google18011945f0613de2') && !url.pathname.startsWith('/api/push/') && url.pathname !== '/api/heigan') {
    url.hostname = CANONICAL;
    url.protocol = 'https:';
    url.port = '';
    return Response.redirect(url.toString(), 301);
  }
  const path = url.pathname;
  // 消した記事は近い内容のページへ
  const g = GONE[path.replace(/(\.html|\/)$/, '')];
  if (g) {
    url.pathname = g;
    return Response.redirect(url.toString(), 301);
  }
  // 学部ページの旧URL
  const m = path.match(/^\/([a-z]+)(?:\.html|\/)?$/);
  if (m && FAC.has(m[1])) {
    url.pathname = '/gakubu/' + m[1];
    return Response.redirect(url.toString(), 301);
  }
  // /gakubu/ は学部別の対策の柱のページ（gakubu/index.html）。末尾のスラッシュなしは付きへそろえる
  if (path === '/gakubu' || path === '/gakubu/index.html') {
    url.pathname = '/gakubu/';
    return Response.redirect(url.toString(), 301);
  }
  // トップの各タブ
  const tp = path.replace(/\/$/, '');
  if (TABS[tp]) {
    if (path !== tp) { url.pathname = tp; return Response.redirect(url.toString(), 301); }
    const res = await context.env.ASSETS.fetch(new URL('/', url));
    const [name, desc, img] = TABS[tp];
    const title = name + '｜' + SITE;
    const href = 'https://' + CANONICAL + tp;
    return new HTMLRewriter()
      .on('title', new SetText(title))
      .on('meta[property="og:title"]', new SetAttr('content', title))
      .on('meta[name="twitter:title"]', new SetAttr('content', title))
      .on('meta[name="description"]', new SetAttr('content', desc))
      .on('meta[property="og:description"]', new SetAttr('content', desc))
      .on('meta[name="twitter:description"]', new SetAttr('content', desc))
      .on('link[rel="canonical"]', new SetAttr('href', href))
      .on('meta[property="og:url"]', new SetAttr('content', href))
      // タブ専用のカード画像（3つ目があるタブだけ。/tokuten /fukameru）
      .on('meta[property="og:image"]', new SetAttr('content', img ? 'https://' + CANONICAL + img : null))
      .on('meta[name="twitter:image"]', new SetAttr('content', img ? 'https://' + CANONICAL + img : null))
      .on('meta[property="og:image:alt"]', new SetAttr('content', img ? name : null))
      .transform(res);
  }
  return context.next();
}
