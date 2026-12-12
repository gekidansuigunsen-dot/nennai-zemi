// 新着記事のプッシュ通知（Web Push）。本番の WordPress からは https://nennai-zemi.pages.dev/api/push/... を呼ぶ。
//   GET  /api/push/key            … 通知の公開鍵（VAPID）。はじめて呼ばれたときに作って D1 の config に保存
//   POST /api/push/sub            … 通知の受け取り登録（ブラウザが作った宛先と暗号鍵だけ。名前やメールは受け取らない）
//   POST /api/push/unsub          … 登録の取り消し
//   GET  /api/push/status  (X-Key)… 登録数と送った記録（RYOさん専用。合言葉は /stats と同じ）
//   POST /api/push/send    (X-Key)… 通知を送る。無料枠の上限（1回50件の外部通信）があるので40件ずつ。offset を進めて何度か呼ぶ
const json = (o, status = 200, extra = {}) => new Response(JSON.stringify(o), {
  status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex', ...extra }
});
const enc = s => new TextEncoder().encode(s);
const b64u = a => btoa(String.fromCharCode(...new Uint8Array(a))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - s.length % 4) % 4)), c => c.charCodeAt(0));
const cat = (...a) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; };
const SITE = 'https://nennainyushi.com';
const BATCH = 40;
// 通知を届ける会社（ブラウザごとに決まっている）。これ以外の宛先は受け付けない
const PUSH_HOSTS = /^(fcm\.googleapis\.com|android\.googleapis\.com|updates\.push\.services\.mozilla\.com|push\.services\.mozilla\.com|web\.push\.apple\.com|[a-z0-9.-]+\.notify\.windows\.com)$/;

function cors(request) {
  const o = request.headers.get('Origin') || '';
  const ok = o === SITE || /^https:\/\/([a-z0-9-]+\.)?nennai-zemi\.pages\.dev$/.test(o);
  return ok ? { 'Access-Control-Allow-Origin': o, 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-Key', 'Access-Control-Max-Age': '86400', 'Vary': 'Origin' } : { 'Vary': 'Origin' };
}

async function sha256hex(s) {
  const d = await crypto.subtle.digest('SHA-256', enc(s));
  return [...new Uint8Array(d)].map(x => x.toString(16).padStart(2, '0')).join('');
}
async function isOwner(request, env) {
  const key = request.headers.get('X-Key') || '';
  const row = await env.DB.prepare("SELECT v FROM config WHERE k = 'keyhash'").first();
  return !!(key && row && (await sha256hex(key)) === row.v);
}

async function setup(env) {
  await env.DB.batch([
    env.DB.prepare('CREATE TABLE IF NOT EXISTS push_subs (endpoint TEXT PRIMARY KEY, p256dh TEXT NOT NULL, auth TEXT NOT NULL, dev TEXT, created INTEGER, last_ok INTEGER, fails INTEGER DEFAULT 0)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS push_log (id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER, title TEXT, body TEXT, url TEXT, sent INTEGER DEFAULT 0, ok INTEGER DEFAULT 0, gone INTEGER DEFAULT 0)')
  ]);
}

async function vapid(env) {
  const pub = await env.DB.prepare("SELECT v FROM config WHERE k = 'vapid_pub'").first();
  const priv = await env.DB.prepare("SELECT v FROM config WHERE k = 'vapid_priv'").first();
  if (pub && priv) return { pub: pub.v, jwk: JSON.parse(priv.v) };
  const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  const p = b64u(await crypto.subtle.exportKey('raw', kp.publicKey));
  const jwk = await crypto.subtle.exportKey('jwk', kp.privateKey);
  // ほかの呼び出しと同時に作ったときは、先に保存されたほうを使う
  await env.DB.batch([
    env.DB.prepare("INSERT OR IGNORE INTO config (k, v) VALUES ('vapid_pub', ?)").bind(p),
    env.DB.prepare("INSERT OR IGNORE INTO config (k, v) VALUES ('vapid_priv', ?)").bind(JSON.stringify(jwk))
  ]);
  return vapid(env);
}

async function hkdf(salt, ikm, info, len) {
  const k = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, k, len * 8));
}

// RFC 8291（aes128gcm）で中身を暗号化する
async function encrypt(sub, payload) {
  const uaPub = unb64u(sub.p256dh), secret = unb64u(sub.auth);
  const as = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const asPub = new Uint8Array(await crypto.subtle.exportKey('raw', as.publicKey));
  const uaKey = await crypto.subtle.importKey('raw', uaPub, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: uaKey }, as.privateKey, 256));
  const ikm = await hkdf(secret, shared, cat(enc('WebPush: info\0'), uaPub, asPub), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, enc('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdf(salt, ikm, enc('Content-Encoding: nonce\0'), 12);
  const key = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, key, cat(payload, new Uint8Array([2]))));
  const rs = new Uint8Array([0, 0, 16, 0]); // 4096
  return cat(salt, rs, new Uint8Array([asPub.length]), asPub, ct);
}

// RFC 8292（VAPID）の署名
async function vapidHeader(endpoint, v) {
  const aud = new URL(endpoint).origin;
  const head = b64u(enc(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const body = b64u(enc(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: SITE })));
  const key = await crypto.subtle.importKey('jwk', v.jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, enc(head + '.' + body));
  return 'vapid t=' + head + '.' + body + '.' + b64u(sig) + ', k=' + v.pub;
}

async function pushOne(sub, payload, v) {
  const res = await fetch(sub.endpoint, {
    method: 'POST',
    headers: { 'Authorization': await vapidHeader(sub.endpoint, v), 'TTL': '86400', 'Urgency': 'normal',
      'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream' },
    body: await encrypt(sub, payload)
  });
  return res.status;
}

export async function onRequest(ctx) {
  const { request, env, params } = ctx;
  const h = cors(request);
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });
  const route = (params.path || []).join('/');
  try {
    await setup(env);
    if (route === 'key' && request.method === 'GET') {
      const v = await vapid(env);
      return json({ key: v.pub }, 200, h);
    }
    if (route === 'sub' && request.method === 'POST') {
      const b = await request.json().catch(() => ({}));
      const ep = String(b.endpoint || ''), k = b.keys || {};
      let host = '';
      try { const u = new URL(ep); if (u.protocol === 'https:') host = u.hostname; } catch (e) {}
      if (!PUSH_HOSTS.test(host) || ep.length > 1000 || !/^[A-Za-z0-9_-]{80,100}$/.test(k.p256dh || '') || !/^[A-Za-z0-9_-]{16,30}$/.test(k.auth || ''))
        return json({ error: 'bad' }, 400, h);
      const dev = /web\.push\.apple\.com/.test(host) ? 'iphone' : /Android/.test(request.headers.get('User-Agent') || '') ? 'android' : 'pc';
      await env.DB.prepare('INSERT INTO push_subs (endpoint, p256dh, auth, dev, created, fails) VALUES (?, ?, ?, ?, ?, 0) ON CONFLICT(endpoint) DO UPDATE SET p256dh = excluded.p256dh, auth = excluded.auth, fails = 0')
        .bind(ep, k.p256dh, k.auth, dev, Date.now()).run();
      return json({ ok: true }, 200, h);
    }
    if (route === 'unsub' && request.method === 'POST') {
      const b = await request.json().catch(() => ({}));
      await env.DB.prepare('DELETE FROM push_subs WHERE endpoint = ?').bind(String(b.endpoint || '')).run();
      return json({ ok: true }, 200, h);
    }
    if (route === 'status' && request.method === 'GET') {
      if (!(await isOwner(request, env))) return json({ error: 'forbidden' }, 403, h);
      const n = await env.DB.prepare('SELECT dev, COUNT(*) AS n FROM push_subs GROUP BY dev').all();
      const log = await env.DB.prepare('SELECT id, at, title, body, url, sent, ok, gone FROM push_log ORDER BY id DESC LIMIT 20').all();
      return json({ subs: n.results, log: log.results }, 200, h);
    }
    if (route === 'send' && request.method === 'POST') {
      if (!(await isOwner(request, env))) return json({ error: 'forbidden' }, 403, h);
      const b = await request.json().catch(() => ({}));
      const title = String(b.title || '').slice(0, 60).trim(), body = String(b.body || '').slice(0, 140).trim();
      const url = String(b.url || '');
      if (!title || !url.startsWith(SITE + '/')) return json({ error: 'bad' }, 400, h);
      let id = +b.id || 0;
      const offset = Math.max(0, +b.offset || 0);
      if (!id) {
        const r = await env.DB.prepare('INSERT INTO push_log (at, title, body, url) VALUES (?, ?, ?, ?)').bind(Date.now(), title, body, url).run();
        id = r.meta.last_row_id;
      }
      const v = await vapid(env);
      const total = (await env.DB.prepare('SELECT COUNT(*) AS n FROM push_subs').first()).n;
      const rows = (await env.DB.prepare('SELECT endpoint, p256dh, auth, fails FROM push_subs ORDER BY created, endpoint LIMIT ? OFFSET ?').bind(BATCH, offset).all()).results;
      const payload = enc(JSON.stringify({ title, body, url, tag: 'nz-' + id }));
      let ok = 0, gone = 0;
      const now = Date.now(), upd = [];
      await Promise.all(rows.map(async s => {
        let st = 0;
        try { st = await pushOne(s, payload, v); } catch (e) { st = 0; }
        if (st >= 200 && st < 300) { ok++; upd.push(env.DB.prepare('UPDATE push_subs SET last_ok = ?, fails = 0 WHERE endpoint = ?').bind(now, s.endpoint)); }
        else if (st === 404 || st === 410 || (s.fails || 0) >= 4) { gone++; upd.push(env.DB.prepare('DELETE FROM push_subs WHERE endpoint = ?').bind(s.endpoint)); }
        else upd.push(env.DB.prepare('UPDATE push_subs SET fails = fails + 1 WHERE endpoint = ?').bind(s.endpoint));
      }));
      upd.push(env.DB.prepare('UPDATE push_log SET sent = sent + ?, ok = ok + ?, gone = gone + ? WHERE id = ?').bind(rows.length, ok, gone, id));
      await env.DB.batch(upd);
      // 消した登録の分だけ、次の offset は手前にずれる
      const next = offset + rows.length - gone;
      return json({ id, ok, gone, sent: rows.length, total, next, done: rows.length < BATCH }, 200, h);
    }
    return json({ error: 'not found' }, 404, h);
  } catch (e) {
    const msg = String(e && e.message || e);
    return json({ error: /limit/i.test(msg) ? 'limit' : 'db' }, 503, h);
  }
}
