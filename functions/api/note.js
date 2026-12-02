// 記事タブの「note」用。運営者のnoteのRSSから、新しい順に記事の題名・リンク・サムネイルを返す。
const FEED = 'https://note.com/sougougataao/rss';

function pick(s, re) { const m = s.match(re); return m ? m[1].trim() : ''; }
function unesc(s) {
  return s.replace(/^<!\[CDATA\[|\]\]>$/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&amp;/g, '&').trim();
}

export function parse(xml) {
  const out = [];
  const items = xml.match(/<item\b[\s\S]*?<\/item>/g) || [];
  for (const it of items) {
    const t = unesc(pick(it, /<title>([\s\S]*?)<\/title>/));
    const l = unesc(pick(it, /<link>([\s\S]*?)<\/link>/));
    let th = unesc(pick(it, /<media:thumbnail[^>]*>([\s\S]*?)<\/media:thumbnail>/));
    if (!th) th = pick(it, /<media:thumbnail[^>]*url="([^"]+)"/);
    if (!th) th = pick(it, /<enclosure[^>]*url="([^"]+)"/);
    const d = pick(it, /<pubDate>([\s\S]*?)<\/pubDate>/);
    if (!t || !/^https:\/\/note\.com\//.test(l)) continue;
    out.push({ t, l, th: /^https:\/\//.test(th) ? th : '', d: d ? new Date(d).toISOString().slice(0, 10) : '' });
    if (out.length >= 30) break;
  }
  return out;
}

export async function onRequestGet() {
  let items = [];
  try {
    const r = await fetch(FEED, { cf: { cacheTtl: 3600, cacheEverything: true }, headers: { 'User-Agent': 'Mozilla/5.0 (compatible; nennai-zemi)' } });
    if (r.ok) items = parse(await r.text());
  } catch (e) { /* 取れなければ空で返す */ }
  return new Response(JSON.stringify({ items }), {
    headers: { 'Content-Type': 'application/json', 'Cache-Control': items.length ? 'public, max-age=3600' : 'no-store', 'X-Robots-Tag': 'noindex' }
  });
}
