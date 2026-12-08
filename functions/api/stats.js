// RYOさん専用の集計。合言葉（鍵）がないと何も返さない。
async function sha256(s) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map(x => x.toString(16).padStart(2, '0')).join('');
}
function jstDay(ms) {
  return new Date(ms + 9 * 3600 * 1000).toISOString().slice(0, 10);
}
const json = (o, status = 200) => new Response(JSON.stringify(o), {
  status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' }
});

export async function onRequestGet(ctx) {
  try { return await handle(ctx); }
  catch (e) {
    const msg = String(e && e.message || e);
    return json({ error: /limit/i.test(msg) ? 'limit' : 'db' }, 503);
  }
}

async function handle({ request, env, waitUntil }) {
  const key = request.headers.get('X-Key') || '';
  const row = await env.DB.prepare("SELECT v FROM config WHERE k = 'keyhash'").first();
  if (!key || !row || (await sha256(key)) !== row.v) return json({ error: 'forbidden' }, 403);

  const url = new URL(request.url);
  const days = Math.max(0, Math.min(365, parseInt(url.searchParams.get('days') || '7', 10) || 0));
  // 同じ期間の集計は2分間使い回す（データベースの読み取り回数を抑えるため）
  const cache = caches.default;
  const ck = new Request('https://stats-cache.internal/v1?days=' + days);
  const hit = await cache.match(ck);
  if (hit) return json(await hit.json());

  const now = Date.now();
  const since = days === 0 ? '0000-00-00' : jstDay(now - (days - 1) * 86400000);
  const chartSince = jstDay(now - 29 * 86400000);
  const db = env.DB;

  const [tot, daily, pages, refs, devs, live, stay, titles, goals, goalPages, navs, depth, tabs] = await db.batch([
    db.prepare("SELECT COUNT(*) pv, COUNT(DISTINCT sid) visits, COALESCE(SUM(sec),0) tsec, SUM(CASE WHEN sec > 0 THEN 1 ELSE 0 END) nsec FROM views WHERE day >= ?").bind(since),
    db.prepare("SELECT day, COUNT(*) pv, COUNT(DISTINCT sid) visits, COALESCE(SUM(sec),0) tsec FROM views WHERE day >= ? GROUP BY day ORDER BY day").bind(chartSince),
    db.prepare("SELECT g AS path, COUNT(*) pv, COUNT(DISTINCT sid) visits, COALESCE(AVG(NULLIF(sec,0)),0) avgsec, AVG(NULLIF(depth,0)) depth, SUM(depth >= 90) d90, SUM(depth > 0) dn FROM (SELECT *, CASE WHEN path GLOB '*[^A-Za-z0-9/_.-]*' THEN '(broken)' WHEN path IN ('/hou','/keizai','/keiei','/shakai','/shinri','/kyoiku','/kokusai','/fukushi','/ds','/design','/hoiku','/kango','/kenchiku','/yakugaku') THEN '/gakubu' || path ELSE path END g FROM views WHERE day >= ?) t GROUP BY g ORDER BY pv DESC LIMIT 60").bind(since),
    db.prepare("SELECT ref, COUNT(DISTINCT sid) visits FROM views WHERE day >= ? AND ref != '' GROUP BY ref ORDER BY visits DESC LIMIT 15").bind(since),
    db.prepare("SELECT dev, COUNT(DISTINCT sid) visits FROM views WHERE day >= ? GROUP BY dev").bind(since),
    db.prepare("SELECT COUNT(DISTINCT sid) n FROM views WHERE last > ?").bind(now - 5 * 60000),
    db.prepare("SELECT b, COUNT(*) n FROM (SELECT CASE WHEN t < 10 THEN 0 WHEN t < 60 THEN 1 WHEN t < 180 THEN 2 WHEN t < 600 THEN 3 ELSE 4 END b FROM (SELECT sid, SUM(sec) t FROM views WHERE day >= ? GROUP BY sid)) GROUP BY b").bind(since),
    db.prepare("SELECT path, title, MAX(ts) t FROM views WHERE title != '' GROUP BY path"),
    db.prepare("SELECT kind, COUNT(*) n, COUNT(DISTINCT sid) visits FROM clicks WHERE day >= ? GROUP BY kind").bind(since),
    db.prepare("SELECT path, CASE WHEN path = '/' THEN target ELSE '' END spot, SUM(kind = 'line') line, SUM(kind = 'zoom') zoom FROM clicks WHERE day >= ? AND kind IN ('line','zoom') GROUP BY path, spot ORDER BY COUNT(*) DESC LIMIT 30").bind(since),
    db.prepare("SELECT kind, path, target, COUNT(*) n FROM clicks WHERE day >= ? AND kind IN ('next','mid','pop','guide','rank','feed','fac','tabbar') GROUP BY kind, path, target ORDER BY n DESC LIMIT 120").bind(since),
    db.prepare("SELECT COUNT(*) visits, COALESCE(AVG(c),0) avgpages, COALESCE(SUM(c >= 2),0) multi FROM (SELECT sid, COUNT(*) c FROM views WHERE day >= ? GROUP BY sid)").bind(since),
    db.prepare("SELECT target, COUNT(*) n, COUNT(DISTINCT sid) visits FROM clicks WHERE day >= ? AND kind = 'tab' GROUP BY target").bind(since),
  ]);
  const titleOf = {};
  titles.results.forEach(r => { titleOf[r.path] = r.title; });
  pages.results.forEach(p => { p.title = titleOf[p.path] || ''; });

  // キーワード辞典で検索された言葉（表は最初の検索のときに作られるので、まだないこともある）
  let kw = { zero: [], top: [] };
  try {
    const [z, t] = await db.batch([
      db.prepare("SELECT q, COUNT(*) c FROM kwq WHERE day >= ? AND n = 0 GROUP BY q ORDER BY c DESC LIMIT 40").bind(since),
      db.prepare("SELECT q, COUNT(*) c, MAX(n) hits FROM kwq WHERE day >= ? GROUP BY q ORDER BY c DESC LIMIT 30").bind(since),
    ]);
    kw = { zero: z.results, top: t.results };
  } catch (e) { /* まだ検索がない */ }
  const out = {
    days, since, today: jstDay(now),
    totals: tot.results[0],
    daily: daily.results,
    pages: pages.results,
    refs: refs.results,
    devices: devs.results,
    live: live.results[0].n,
    stay: stay.results,
    titles: titleOf,
    goals: goals.results,
    goalPages: goalPages.results,
    navs: navs.results,
    depth: depth.results[0],
    tabs: tabs.results,
    kw: kw,
  };
  waitUntil(cache.put(ck, new Response(JSON.stringify(out), { headers: { 'Cache-Control': 'max-age=120' } })));
  return json(out);
}
