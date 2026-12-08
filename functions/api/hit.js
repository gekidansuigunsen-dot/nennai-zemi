// アクセス計測の受け口。Cookie なし・IP や端末情報は保存しない。
// キーワード辞典で検索された言葉（とヒット数）も保存する。
// 保存するのは「ページ（URLと見出し）」「来た元のサイト名」「スマホかPCか」「表示していた秒数」「案内リンクやLINEボタンを押したこと」と、
// タブを閉じると消えるランダムな番号だけ。
const ID = /^[a-z0-9]{8,40}$/;
const MAX_SEC = 3600;

function jstDay(ms) {
  return new Date(ms + 9 * 3600 * 1000).toISOString().slice(0, 10);
}

function cleanPath(p) {
  p = String(p || '/').split(/[?#]/)[0].slice(0, 200);
  if (!p.startsWith('/')) p = '/' + p;
  p = p.replace(/\/index(\.html)?$/, '/').replace(/\.html$/, '');
  return p || '/';
}

export async function onRequestPost({ request, env }) {
  const ok = new Response(null, { status: 204 });
  const origin = request.headers.get('Origin');
  if (origin && new URL(origin).host !== new URL(request.url).host) return ok;
  let b;
  try { b = JSON.parse((await request.text()).slice(0, 2000)); } catch { return ok; }
  if (!b || !ID.test(String(b.id))) return ok;
  const now = Date.now();
  try {
    if (b.t === 'v') {
      if (!ID.test(String(b.sid))) return ok;
      const ref = String(b.r || '').toLowerCase().replace(/[^a-z0-9.\-]/g, '').slice(0, 100);
      const dev = b.d === 'm' ? 'm' : 'd';
      const title = String(b.ti || '').replace(/\s+/g, ' ').trim().slice(0, 120);
      await env.DB.prepare(
        'INSERT OR IGNORE INTO views (id, ts, last, day, path, sid, ref, dev, sec, title) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?)'
      ).bind(b.id, now, now, jstDay(now), cleanPath(b.p), b.sid, ref, dev, title).run();
    } else if (b.t === 'c') {
      if (!ID.test(String(b.sid))) return ok;
      const kind = ['line', 'zoom', 'next', 'mid', 'pop', 'guide', 'rank', 'feed', 'fac', 'tabbar', 'tab'].includes(b.k) ? b.k : '';
      if (!kind) return ok;
      const target = String(b.g || '').slice(0, 200);
      await env.DB.prepare(
        'INSERT INTO clicks (ts, day, sid, path, kind, target) VALUES (?, ?, ?, ?, ?, ?)'
      ).bind(now, jstDay(now), b.sid, cleanPath(b.p), kind, target.startsWith('/') ? cleanPath(target.split('#')[0]) + (target.includes('#') ? '#' + target.split('#')[1].slice(0, 40) : '') : target).run();
    } else if (b.t === 'q') {
      // キーワード辞典で検索された言葉と、出てきた言葉の数（0件の言葉を、あとで辞典に足すため）
      const q = String(b.q || '').replace(/\s+/g, ' ').trim().slice(0, 40);
      const n = Math.max(0, Math.min(999, Math.round(Number(b.n) || 0)));
      if (!q) return ok;
      const ins = () => env.DB.prepare('INSERT INTO kwq (ts, day, q, n) VALUES (?, ?, ?, ?)').bind(now, jstDay(now), q, n).run();
      try { await ins(); }
      catch (e) {
        if (!/no such table/i.test(String(e && e.message || e))) throw e;
        await env.DB.prepare('CREATE TABLE IF NOT EXISTS kwq (ts INTEGER, day TEXT, q TEXT, n INTEGER)').run();
        await ins();
      }
    } else if (b.t === 's') {
      const sec = Math.max(0, Math.min(MAX_SEC, Math.round(Number(b.s) || 0)));
      await env.DB.prepare(
        'UPDATE views SET sec = MAX(sec, ?), last = ? WHERE id = ? AND ts > ?'
      ).bind(sec, now, b.id, now - 6 * 3600 * 1000).run();
      const dp = Math.max(0, Math.min(100, Math.round(Number(b.dp) || 0)));
      if (dp) {
        try {
          await env.DB.prepare('UPDATE views SET depth = MAX(depth, ?) WHERE id = ? AND ts > ?')
            .bind(dp, b.id, now - 6 * 3600 * 1000).run();
        } catch (e) { /* depth 列がまだないときも滞在時間の記録は止めない */ }
      }
    }
  } catch (e) { /* 計測の失敗でサイトは止めない */ }
  return ok;
}
