// 志望校の登録で「一緒に選ばれた大学の組み合わせ」を数える。「大学をさがす」の併願しやすい順に混ぜる。
// 本番の WordPress からは https://nennai-zemi.pages.dev/api/heigan を呼ぶ（/api/push と同じ形）。
//   POST /api/heigan … 大学を志望校に足したときに、新しくできた組み合わせ（大学ページの名前の2つ組）だけを受け取り、組み合わせごとの数を1足す。
//                      端末や人を見分ける情報は受け取らない・残さない。
//   GET  /api/heigan … 「組み合わせ → 数」。2回以上選ばれた組み合わせだけを返す。
const SITE = 'https://nennainyushi.com';
const SL = /^[a-z0-9-]{2,40}$/;

function cors(request) {
  const o = request.headers.get('Origin') || '';
  const ok = o === SITE || /^https:\/\/([a-z0-9-]+\.)?nennai-zemi\.pages\.dev$/.test(o);
  return ok ? { 'Access-Control-Allow-Origin': o, 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400', 'Vary': 'Origin' } : { 'Vary': 'Origin' };
}
function jstDay(ms) { return new Date(ms + 9 * 3600 * 1000).toISOString().slice(0, 10); }

export async function onRequestOptions({ request }) {
  return new Response(null, { status: 204, headers: cors(request) });
}

export async function onRequestPost({ request, env }) {
  const res = new Response(null, { status: 204, headers: cors(request) });
  const o = request.headers.get('Origin');
  if (o && o !== SITE && new URL(o).host !== new URL(request.url).host) return res;
  let b;
  try { b = JSON.parse((await request.text()).slice(0, 2000)); } catch { return res; }
  const pr = [...new Set((b && Array.isArray(b.s) ? b.s : []).map(String))].slice(0, 11)
    .map(k => k.split('|')).filter(x => x.length === 2 && SL.test(x[0]) && SL.test(x[1]) && x[0] < x[1]);
  if (!pr.length) return res;
  const day = jstDay(Date.now());
  const put = () => env.DB.batch(pr.map(x => env.DB.prepare(
    'INSERT INTO favpair (a, b, n, day) VALUES (?, ?, 1, ?) ON CONFLICT(a, b) DO UPDATE SET n = n + 1, day = excluded.day'
  ).bind(x[0], x[1], day)));
  try {
    try { await put(); }
    catch (e) {
      if (!/no such table/i.test(String(e && e.message || e))) throw e;
      await env.DB.prepare('CREATE TABLE IF NOT EXISTS favpair (a TEXT, b TEXT, n INTEGER, day TEXT, PRIMARY KEY (a, b))').run();
      await put();
    }
  } catch (e) { /* 数えられなくてもサイトは止めない */ }
  return res;
}

export async function onRequestGet({ request, env, waitUntil }) {
  const hd = { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=3600', 'X-Robots-Tag': 'noindex', ...cors(request) };
  const cache = caches.default;
  const ck = new Request('https://heigan-cache.internal/v1');
  const hit = await cache.match(ck);
  if (hit) return new Response(await hit.text(), { headers: hd });
  const p = {};
  try {
    const r = await env.DB.prepare('SELECT a, b, n FROM favpair WHERE n >= 2 ORDER BY n DESC LIMIT 5000').all();
    for (const x of r.results) p[x.a + '|' + x.b] = x.n;
  } catch (e) { /* まだ表がない・失敗したときは空で返し、条件だけで並べる */ }
  const body = JSON.stringify({ p });
  waitUntil(cache.put(ck, new Response(body, { headers: { 'Cache-Control': 'max-age=3600' } })));
  return new Response(body, { headers: hd });
}
