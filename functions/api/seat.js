// /kou2（高2生の募集）の「残りの席」。本番の WordPress からは https://nennai-zemi.pages.dev/api/seat を呼ぶ（/api/push と同じ形）。
//   GET  /api/seat          … { cap: 定員, done: 入塾済み, at: 最終更新(ms), wk: この7日間に増えた入塾数 }
//   POST /api/seat (X-Key)  … { done: 数 } で入塾済みを変える。RYOさん専用（合言葉は /stats と同じ）。/stats/seat/ から使う。
// 人を見分ける情報は受け取らない・残さない。数は RYOさんが入れたものだけで、時間で勝手に減ったりはしない。
const SITE = 'https://nennainyushi.com';
const DEF = { cap: 25, done: 4, at: Date.UTC(2026, 11, 22, 3, 0, 0) };

function cors(request) {
  const o = request.headers.get('Origin') || '';
  const ok = o === SITE || /^https:\/\/([a-z0-9-]+\.)?nennai-zemi\.pages\.dev$/.test(o) || /^http:\/\/localhost(:\d+)?$/.test(o);
  return ok ? { 'Access-Control-Allow-Origin': o, 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-Key', 'Access-Control-Max-Age': '86400', 'Vary': 'Origin' } : { 'Vary': 'Origin' };
}
const json = (request, o, status = 200) => new Response(JSON.stringify(o), {
  status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex', ...cors(request) }
});

async function sha256hex(s) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map(x => x.toString(16).padStart(2, '0')).join('');
}
async function isOwner(request, env) {
  const key = request.headers.get('X-Key') || '';
  const row = await env.DB.prepare("SELECT v FROM config WHERE k = 'keyhash'").first();
  return !!(key && row && (await sha256hex(key)) === row.v);
}
async function setup(env) {
  await env.DB.batch([
    env.DB.prepare('CREATE TABLE IF NOT EXISTS seat (k TEXT PRIMARY KEY, cap INTEGER, done INTEGER, at INTEGER)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS seat_log (id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER, done INTEGER)'),
    env.DB.prepare("INSERT OR IGNORE INTO seat (k, cap, done, at) VALUES ('kou2', ?, ?, ?)").bind(DEF.cap, DEF.done, DEF.at)
  ]);
}
async function read(env) {
  let row;
  try { row = await env.DB.prepare("SELECT cap, done, at FROM seat WHERE k = 'kou2'").first(); }
  catch (e) { await setup(env); row = await env.DB.prepare("SELECT cap, done, at FROM seat WHERE k = 'kou2'").first(); }
  if (!row) { await setup(env); row = { ...DEF }; }
  // この7日間に増えた数 = いま − 7日前の時点の数（記録がなければ 0）
  let wk = 0;
  try {
    const old = await env.DB.prepare('SELECT done FROM seat_log WHERE at <= ? ORDER BY at DESC LIMIT 1').bind(Date.now() - 7 * 864e5).first();
    const any = await env.DB.prepare('SELECT COUNT(*) AS n FROM seat_log').first();
    if (any && any.n) wk = Math.max(0, row.done - (old ? old.done : DEF.done));
  } catch (e) {}
  return { cap: row.cap, done: row.done, at: row.at, wk };
}

export async function onRequestOptions({ request }) {
  return new Response(null, { status: 204, headers: cors(request) });
}

export async function onRequestGet({ request, env }) {
  try { return json(request, await read(env)); }
  catch (e) { return json(request, { error: 'unavailable' }, 503); }
}

export async function onRequestPost({ request, env }) {
  if (!(await isOwner(request, env))) return json(request, { error: 'forbidden' }, 403);
  let b;
  try { b = JSON.parse((await request.text()).slice(0, 500)); } catch { return json(request, { error: 'bad' }, 400); }
  const cur = await read(env);
  const done = Math.round(Number(b && b.done));
  if (!Number.isFinite(done) || done < 0 || done > cur.cap) return json(request, { error: 'range', cap: cur.cap }, 400);
  const now = Date.now();
  await env.DB.batch([
    env.DB.prepare("UPDATE seat SET done = ?, at = ? WHERE k = 'kou2'").bind(done, now),
    env.DB.prepare('INSERT INTO seat_log (at, done) VALUES (?, ?)').bind(now, done)
  ]);
  return json(request, await read(env));
}
