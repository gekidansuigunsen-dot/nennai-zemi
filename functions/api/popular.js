// トップの「いま読まれている記事」用。直近7日に読まれたページの順番だけを返す（回数や個人の情報は返さない）。
function jstDay(ms) {
  return new Date(ms + 9 * 3600 * 1000).toISOString().slice(0, 10);
}

export async function onRequestGet({ env }) {
  const since = jstDay(Date.now() - 6 * 86400000);
  let paths = [];
  try {
    const r = await env.DB.prepare(
      "SELECT path, COUNT(DISTINCT sid) v FROM views WHERE day >= ? AND path NOT IN ('/', '/about', '/privacy') AND path NOT LIKE '/stats%' AND path NOT LIKE '/kekka/%' AND path NOT GLOB '*[^A-Za-z0-9/_.-]*' GROUP BY path ORDER BY v DESC LIMIT 12"
    ).bind(since).all();
    paths = r.results.map(x => x.path);
  } catch (e) { /* 失敗したら空で返し、ページ側はHTMLの並びのまま */ }
  return new Response(JSON.stringify({ paths }), {
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=1800', 'X-Robots-Tag': 'noindex' }
  });
}
