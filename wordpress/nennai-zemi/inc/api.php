<?php
/* アクセス計測と、トップの「note」「いま読まれている記事」の受け口（Cloudflare版の functions/api を移したもの）。
   Cookieなし・IPや端末情報は保存しない。 */
if (!defined('ABSPATH')) exit;

function nz_api_install() {
	global $wpdb;
	require_once ABSPATH . 'wp-admin/includes/upgrade.php';
	$c = $wpdb->get_charset_collate();
	dbDelta("CREATE TABLE {$wpdb->prefix}nz_views (
  id varchar(40) NOT NULL,
  ts bigint NOT NULL,
  last bigint NOT NULL,
  day char(10) NOT NULL,
  path varchar(200) NOT NULL,
  sid varchar(40) NOT NULL,
  ref varchar(100) NOT NULL DEFAULT '',
  dev char(1) NOT NULL DEFAULT 'd',
  sec int NOT NULL DEFAULT 0,
  depth int NOT NULL DEFAULT 0,
  title varchar(120) NOT NULL DEFAULT '',
  md char(1) NOT NULL DEFAULT '',
  en tinyint NOT NULL DEFAULT 0,
  rv tinyint NOT NULL DEFAULT 0,
  PRIMARY KEY  (id),
  KEY day (day),
  KEY sid (sid),
  KEY last (last),
  KEY md (md)
) $c;");
	dbDelta("CREATE TABLE {$wpdb->prefix}nz_clicks (
  n bigint NOT NULL AUTO_INCREMENT,
  ts bigint NOT NULL,
  day char(10) NOT NULL,
  sid varchar(40) NOT NULL,
  path varchar(200) NOT NULL,
  kind varchar(10) NOT NULL,
  target varchar(250) NOT NULL DEFAULT '',
  PRIMARY KEY  (n),
  KEY day (day)
) $c;");
	dbDelta("CREATE TABLE {$wpdb->prefix}nz_kwq (
  n bigint NOT NULL AUTO_INCREMENT,
  ts bigint NOT NULL,
  day char(10) NOT NULL,
  q varchar(40) NOT NULL,
  hits int NOT NULL DEFAULT 0,
  PRIMARY KEY  (n),
  KEY day (day)
) $c;");
	update_option('nz_api_v', '3');
}
add_action('init', function () { if (get_option('nz_api_v') !== '3') nz_api_install(); });

function nz_jst_day($ms) { return gmdate('Y-m-d', (int) floor($ms / 1000) + 9 * 3600); }
function nz_now_ms() { return (int) floor(microtime(true) * 1000); }
function nz_clean_path($p) {
	$p = substr(preg_split('/[?#]/', (string) $p)[0], 0, 200);
	if ($p === '' || $p[0] !== '/') $p = '/' . $p;
	$p = preg_replace('#/index(\.html)?$#', '/', $p);
	$p = preg_replace('#\.html$#', '', $p);
	return $p ? $p : '/';
}
function nz_json($o, $status = 200, $cache = 'no-store') {
	status_header($status);
	header('Content-Type: application/json; charset=utf-8');
	header('Cache-Control: ' . $cache);
	header('X-Robots-Tag: noindex');
	echo wp_json_encode($o, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
}

function nz_api($name) {
	if ($name === 'hit') return nz_api_hit();
	if ($name === 'note') return nz_api_note();
	if ($name === 'popular') return nz_api_popular();
	if ($name === 'stats') return nz_api_stats();
}

function nz_api_hit() {
	status_header(204);
	if ($_SERVER['REQUEST_METHOD'] !== 'POST') return;
	$origin = isset($_SERVER['HTTP_ORIGIN']) ? parse_url($_SERVER['HTTP_ORIGIN'], PHP_URL_HOST) : '';
	if ($origin && $origin !== parse_url(home_url(), PHP_URL_HOST)) return;
	$b = json_decode(substr((string) file_get_contents('php://input'), 0, 2000), true);
	$ID = '/^[a-z0-9]{8,40}$/';
	if (!is_array($b) || !preg_match($ID, (string) ($b['id'] ?? ''))) return;
	global $wpdb;
	$V = $wpdb->prefix . 'nz_views'; $C = $wpdb->prefix . 'nz_clicks'; $Q = $wpdb->prefix . 'nz_kwq';
	$now = nz_now_ms(); $day = nz_jst_day($now);
	$t = $b['t'] ?? '';
	if ($t === 'v') {
		if (!preg_match($ID, (string) ($b['sid'] ?? ''))) return;
		$ref = substr(preg_replace('/[^a-z0-9.\-]/', '', strtolower((string) ($b['r'] ?? ''))), 0, 100);
		$dev = ($b['d'] ?? '') === 'm' ? 'm' : 'd';
		$title = mb_substr(trim(preg_replace('/\s+/u', ' ', (string) ($b['ti'] ?? ''))), 0, 120);
		// md: ホーム画面のアプリから開いた 'a'、アプリで初めて開いた 'A'。en: 訪問の最初のページ。rv: この端末で前にも来たことがある
		$md = in_array(($b['m'] ?? ''), array('a', 'A'), true) ? $b['m'] : '';
		$en = !empty($b['e']) ? 1 : 0; $rv = !empty($b['b']) ? 1 : 0;
		$wpdb->query($wpdb->prepare("INSERT IGNORE INTO $V (id, ts, last, day, path, sid, ref, dev, sec, title, md, en, rv) VALUES (%s, %d, %d, %s, %s, %s, %s, %s, 0, %s, %s, %d, %d)", $b['id'], $now, $now, $day, nz_clean_path($b['p'] ?? '/'), $b['sid'], $ref, $dev, $title, $md, $en, $rv));
	} elseif ($t === 'c') {
		if (!preg_match($ID, (string) ($b['sid'] ?? ''))) return;
		$kind = (string) ($b['k'] ?? '');
		if (!in_array($kind, array('line', 'zoom', 'next', 'mid', 'pop', 'guide', 'rank', 'feed', 'fac', 'tabbar', 'tab', 'inst'), true)) return;
		$target = substr((string) ($b['g'] ?? ''), 0, 200);
		if ($target !== '' && $target[0] === '/') {
			$parts = explode('#', $target, 2);
			$target = nz_clean_path($parts[0]) . (isset($parts[1]) ? '#' . substr($parts[1], 0, 40) : '');
		}
		$wpdb->insert($C, array('ts' => $now, 'day' => $day, 'sid' => $b['sid'], 'path' => nz_clean_path($b['p'] ?? '/'), 'kind' => $kind, 'target' => $target));
	} elseif ($t === 'q') {
		$q = mb_substr(trim(preg_replace('/\s+/u', ' ', (string) ($b['q'] ?? ''))), 0, 40);
		$n = max(0, min(999, (int) round((float) ($b['n'] ?? 0))));
		if ($q !== '') $wpdb->insert($Q, array('ts' => $now, 'day' => $day, 'q' => $q, 'hits' => $n));
	} elseif ($t === 's') {
		$sec = max(0, min(3600, (int) round((float) ($b['s'] ?? 0))));
		$dp = max(0, min(100, (int) round((float) ($b['dp'] ?? 0))));
		$wpdb->query($wpdb->prepare("UPDATE $V SET sec = GREATEST(sec, %d), depth = GREATEST(depth, %d), last = %d WHERE id = %s AND ts > %d", $sec, $dp, $now, $b['id'], $now - 6 * 3600 * 1000));
	}
}

/* 記事タブの「note」：運営者のnoteのRSSから */
function nz_api_note() {
	$items = get_transient('nz_note');
	if (!is_array($items)) {
		$items = array();
		$r = wp_remote_get('https://note.com/sougougataao/rss', array('timeout' => 8, 'user-agent' => 'Mozilla/5.0 (compatible; nennai-zemi)'));
		if (!is_wp_error($r) && wp_remote_retrieve_response_code($r) === 200) {
			$xml = wp_remote_retrieve_body($r);
			$pick = function ($s, $re) { return preg_match($re, $s, $m) ? trim($m[1]) : ''; };
			$un = function ($s) { return trim(html_entity_decode(preg_replace('/^<!\[CDATA\[|\]\]>$/', '', $s), ENT_QUOTES | ENT_HTML5, 'UTF-8')); };
			preg_match_all('/<item\b[\s\S]*?<\/item>/', $xml, $mm);
			foreach ($mm[0] as $it) {
				$t = $un($pick($it, '/<title>([\s\S]*?)<\/title>/'));
				$l = $un($pick($it, '/<link>([\s\S]*?)<\/link>/'));
				$th = $un($pick($it, '/<media:thumbnail[^>]*>([\s\S]*?)<\/media:thumbnail>/'));
				if (!$th) $th = $pick($it, '/<media:thumbnail[^>]*url="([^"]+)"/');
				if (!$th) $th = $pick($it, '/<enclosure[^>]*url="([^"]+)"/');
				$d = $pick($it, '/<pubDate>([\s\S]*?)<\/pubDate>/');
				if (!$t || !preg_match('#^https://note\.com/#', $l)) continue;
				$items[] = array('t' => $t, 'l' => $l, 'th' => preg_match('#^https://#', $th) ? $th : '', 'd' => $d ? gmdate('Y-m-d', strtotime($d)) : '');
				if (count($items) >= 30) break;
			}
		}
		set_transient('nz_note', $items, $items ? HOUR_IN_SECONDS : 5 * MINUTE_IN_SECONDS);
	}
	nz_json(array('items' => $items), 200, $items ? 'public, max-age=3600' : 'no-store');
}

/* トップの「いま読まれている記事」：直近7日に読まれた順（回数は返さない） */
function nz_api_popular() {
	$paths = get_transient('nz_popular');
	if (!is_array($paths)) {
		global $wpdb;
		$since = nz_jst_day(nz_now_ms() - 6 * 86400000);
		$paths = $wpdb->get_col($wpdb->prepare("SELECT path FROM {$wpdb->prefix}nz_views WHERE day >= %s AND path NOT IN ('/', '/about', '/privacy') AND path NOT LIKE '/stats%%' AND path NOT LIKE '/kekka/%%' AND path REGEXP '^[A-Za-z0-9/_.-]+$' GROUP BY path ORDER BY COUNT(DISTINCT sid) DESC LIMIT 12", $since));
		if (!$paths) $paths = array();
		set_transient('nz_popular', $paths, 30 * MINUTE_IN_SECONDS);
	}
	nz_json(array('paths' => $paths), 200, 'public, max-age=1800');
}

/* RYOさん専用の集計（/stats）。合言葉か、管理画面にログインしていること */
function nz_api_stats() {
	$key = isset($_SERVER['HTTP_X_KEY']) ? (string) $_SERVER['HTTP_X_KEY'] : '';
	$hash = (string) get_option('nz_keyhash', '');
	$ok = current_user_can('manage_options') || ($key !== '' && $hash !== '' && hash_equals($hash, hash('sha256', $key)));
	if (!$ok) return nz_json(array('error' => 'forbidden'), 403);
	global $wpdb;
	$V = $wpdb->prefix . 'nz_views'; $C = $wpdb->prefix . 'nz_clicks'; $Q = $wpdb->prefix . 'nz_kwq';
	if (!empty($_GET['live'])) return nz_api_live();
	if (isset($_GET['ref'])) return nz_api_ref();
	$days = max(0, min(365, (int) ($_GET['days'] ?? 7)));
	$ck = 'nz_stats_' . $days;
	$hit = get_transient($ck);
	if (is_array($hit)) return nz_json($hit);
	$now = nz_now_ms();
	$since = $days === 0 ? '0000-00-00' : nz_jst_day($now - ($days - 1) * 86400000);
	$chart = nz_jst_day($now - 29 * 86400000);
	$g = function ($sql, ...$a) use ($wpdb) { return $wpdb->get_results($a ? $wpdb->prepare($sql, ...$a) : $sql, ARRAY_A); };
	$num = function ($rows) { foreach ($rows as &$r) foreach ($r as $k => $v) if (is_numeric($v) && !in_array($k, array('path', 'day', 'ref', 'target', 'q', 'title', 'spot', 'kind', 'dev'), true)) $r[$k] = $v + 0; return $rows; };
	$tot = $num($g("SELECT COUNT(*) pv, COUNT(DISTINCT sid) visits, COALESCE(SUM(sec),0) tsec, SUM(CASE WHEN sec > 0 THEN 1 ELSE 0 END) nsec FROM $V WHERE day >= %s", $since));
	// ページごとに、いちばん新しい題名。表を1回読むだけで済ませる（ページごとに表を読み直すと、記録が増えるほど何秒もかかる）
	$titles = $g("SELECT path, SUBSTRING(MAX(CONCAT(LPAD(ts, 15, '0'), title)), 16) title FROM $V WHERE title != '' GROUP BY path");
	$titleOf = array();
	foreach ($titles as $r) $titleOf[$r['path']] = $r['title'];
	$pages = $num($g("SELECT g AS path, COUNT(*) pv, COUNT(DISTINCT sid) visits, COALESCE(AVG(NULLIF(sec,0)),0) avgsec, AVG(NULLIF(depth,0)) depth, SUM(depth >= 90) d90, SUM(depth > 0) dn FROM (SELECT *, CASE WHEN path REGEXP '^[A-Za-z0-9/_.-]+$' THEN path ELSE '(broken)' END g FROM $V WHERE day >= %s) t GROUP BY g ORDER BY pv DESC LIMIT 60", $since));
	foreach ($pages as &$p) $p['title'] = $titleOf[$p['path']] ?? '';
	unset($p);
	$out = array(
		'days' => $days, 'since' => $since, 'today' => nz_jst_day($now),
		'totals' => $tot[0],
		'daily' => $num($g("SELECT day, COUNT(*) pv, COUNT(DISTINCT sid) visits, COALESCE(SUM(sec),0) tsec FROM $V WHERE day >= %s GROUP BY day ORDER BY day", $chart)),
		'pages' => $pages,
		'refs' => $num($g("SELECT ref, COUNT(DISTINCT sid) visits FROM $V WHERE day >= %s AND ref != '' GROUP BY ref ORDER BY visits DESC LIMIT 15", $since)),
		'devices' => $num($g("SELECT dev, COUNT(DISTINCT sid) visits FROM $V WHERE day >= %s GROUP BY dev", $since)),
		'live' => (int) $wpdb->get_var($wpdb->prepare("SELECT COUNT(DISTINCT sid) FROM $V WHERE last > %d", $now - 5 * 60000)),
		'stay' => $num($g("SELECT b, COUNT(*) n FROM (SELECT CASE WHEN t < 10 THEN 0 WHEN t < 60 THEN 1 WHEN t < 180 THEN 2 WHEN t < 600 THEN 3 ELSE 4 END b FROM (SELECT sid, SUM(sec) t FROM $V WHERE day >= %s GROUP BY sid) s) x GROUP BY b", $since)),
		'titles' => (object) $titleOf,
		'goals' => $num($g("SELECT kind, COUNT(*) n, COUNT(DISTINCT sid) visits FROM $C WHERE day >= %s GROUP BY kind", $since)),
		'goalPages' => $num($g("SELECT path, CASE WHEN path = '/' THEN target ELSE '' END spot, SUM(kind = 'line') line, SUM(kind = 'zoom') zoom FROM $C WHERE day >= %s AND kind IN ('line','zoom') GROUP BY path, spot ORDER BY COUNT(*) DESC LIMIT 30", $since)),
		'navs' => $num($g("SELECT kind, path, target, COUNT(*) n FROM $C WHERE day >= %s AND kind IN ('next','mid','pop','guide','rank','feed','fac','tabbar') GROUP BY kind, path, target ORDER BY n DESC LIMIT 120", $since)),
		'depth' => $num($g("SELECT COUNT(*) visits, COALESCE(AVG(c),0) avgpages, COALESCE(SUM(c >= 2),0) multi FROM (SELECT sid, COUNT(*) c FROM $V WHERE day >= %s GROUP BY sid) s", $since))[0],
		// ホーム画面のアプリ・ブクマなど直接の再訪（12月12日から記録）
		'app' => $num($g("SELECT COUNT(DISTINCT CASE WHEN md IN ('a','A') THEN sid END) appvisits, COALESCE(SUM(md = 'A'),0) appnew, COALESCE(SUM(en = 1),0) entries, COALESCE(SUM(en = 1 AND md = '' AND ref = '' AND rv = 1),0) direct, COALESCE(SUM(en = 1 AND rv = 1),0) back, MIN(CASE WHEN en = 1 THEN day END) since FROM $V WHERE day >= %s", $since))[0]
			+ array('inst' => (int) $wpdb->get_var($wpdb->prepare("SELECT COUNT(*) FROM $C WHERE day >= %s AND kind = 'inst'", $since)),
				'appall' => (int) $wpdb->get_var("SELECT COUNT(*) FROM $V WHERE md = 'A'")),
		'tabs' => $num($g("SELECT target, COUNT(*) n, COUNT(DISTINCT sid) visits FROM $C WHERE day >= %s AND kind = 'tab' GROUP BY target", $since)),
		'kw' => array(
			'zero' => $num($g("SELECT q, COUNT(*) c FROM $Q WHERE day >= %s AND hits = 0 GROUP BY q ORDER BY c DESC LIMIT 40", $since)),
			'top' => $num($g("SELECT q, COUNT(*) c, MAX(hits) hits FROM $Q WHERE day >= %s GROUP BY q ORDER BY c DESC LIMIT 30", $since)),
		),
	);
	set_transient($ck, $out, 120);
	nz_json($out);
}

/* 「いま見ている人」の中身：5分以内に動きがあった訪問ごとに、たどったページ（新しい順に最大100訪問）。
   total は上限なしの人数で、一覧に出し切れない分は画面で「ほか○人」と出す。
   直近5分の訪問だけを絞って読む（last と sid の索引を使う）。訪問の番号（sid）は外に出さない。 */
function nz_api_live() {
	global $wpdb;
	$V = $wpdb->prefix . 'nz_views'; $C = $wpdb->prefix . 'nz_clicks';
	$hit = get_transient('nz_stats_live');
	if (is_array($hit)) return nz_json($hit);
	$now = nz_now_ms();
	$sids = $wpdb->get_col($wpdb->prepare("SELECT sid FROM $V WHERE last > %d GROUP BY sid ORDER BY MAX(last) DESC LIMIT 100", $now - 5 * 60000));
	$total = count($sids) < 100 ? count($sids) : (int) $wpdb->get_var($wpdb->prepare("SELECT COUNT(DISTINCT sid) FROM $V WHERE last > %d", $now - 5 * 60000));
	$visits = array();
	if ($sids) {
		$in = implode(',', array_fill(0, count($sids), '%s'));
		$rows = $wpdb->get_results($wpdb->prepare("SELECT sid, ts, last, path, ref, dev, sec, title FROM $V WHERE sid IN ($in) AND ts > %d ORDER BY ts", array_merge($sids, array($now - 6 * 3600000))), ARRAY_A);
		$cl = $wpdb->get_results($wpdb->prepare("SELECT sid, kind, target, ts FROM $C WHERE sid IN ($in) AND day >= %s AND kind IN ('line','zoom','tab') ORDER BY ts", array_merge($sids, array(nz_jst_day($now - 86400000)))), ARRAY_A);
		$by = array();
		foreach ($sids as $i => $s) $by[$s] = array('ref' => '', 'dev' => 'd', 'start' => 0, 'last' => 0, 'now' => -1, 'pages' => array(), 'tabs' => array(), 'line' => 0, 'zoom' => 0);
		foreach ($rows as $r) {
			$v = &$by[$r['sid']];
			if (!$v['pages']) { $v['ref'] = $r['ref']; $v['start'] = (int) $r['ts']; }
			$v['dev'] = $r['dev'];
			$v['pages'][] = array('path' => $r['path'], 'title' => $r['title'], 'sec' => (int) $r['sec'], 'ts' => (int) $r['ts']);
			if ((int) $r['last'] >= $v['last']) { $v['last'] = (int) $r['last']; $v['now'] = count($v['pages']) - 1; }
			unset($v);
		}
		foreach ($cl as $c) {
			if (!isset($by[$c['sid']])) continue;
			if ($c['kind'] === 'tab') $by[$c['sid']]['tabs'][] = array('tab' => substr($c['target'], 0, 20), 'ts' => (int) $c['ts']);
			else $by[$c['sid']][$c['kind']]++;
		}
		foreach ($sids as $s) {
			$v = $by[$s];
			if (!$v['pages']) continue;
			$v['pages'] = array_slice($v['pages'], -30, null, true);
			$v['now'] = max(0, $v['now'] - (count($by[$s]['pages']) - count($v['pages'])));
			$v['pages'] = array_values($v['pages']);
			$v['tabs'] = array_slice($v['tabs'], -30);
			$visits[] = $v;
		}
	}
	$out = array('now' => $now, 'total' => $total, 'visits' => $visits);
	set_transient('nz_stats_live', $out, 15);
	nz_json($out);
}

/* 「どこから来たか」の行を押したときの中身：その来た元から来た訪問が見たページ（人数順）と、
   訪問ごとにたどったページ（新しい順に最大30訪問）。訪問の番号（sid）は外に出さない。 */
function nz_api_ref() {
	global $wpdb;
	$V = $wpdb->prefix . 'nz_views'; $C = $wpdb->prefix . 'nz_clicks';
	$ref = substr(preg_replace('/[^a-z0-9.\-]/', '', strtolower((string) $_GET['ref'])), 0, 100);
	$days = max(0, min(365, (int) ($_GET['days'] ?? 7)));
	if ($ref === '') return nz_json(array('error' => 'ref'), 400);
	$ck = 'nz_sref_' . $days . '_' . md5($ref);
	$hit = get_transient($ck);
	if (is_array($hit)) return nz_json($hit);
	$now = nz_now_ms();
	$since = $days === 0 ? '0000-00-00' : nz_jst_day($now - ($days - 1) * 86400000);
	// この来た元から来た訪問（新しい順）
	$all = $wpdb->get_col($wpdb->prepare("SELECT sid FROM $V WHERE day >= %s AND ref = %s GROUP BY sid ORDER BY MAX(ts) DESC LIMIT 2000", $since, $ref));
	$pages = array(); $visits = array();
	if ($all) {
		$in = implode(',', array_fill(0, count($all), '%s'));
		$pages = $wpdb->get_results($wpdb->prepare("SELECT CASE WHEN path REGEXP '^[A-Za-z0-9/_.-]+$' THEN path ELSE '(broken)' END path, COUNT(DISTINCT sid) visits, COUNT(*) pv FROM $V WHERE day >= %s AND sid IN ($in) GROUP BY 1 ORDER BY visits DESC, pv DESC LIMIT 30", array_merge(array($since), $all)), ARRAY_A);
		foreach ($pages as &$p) { $p['visits'] = (int) $p['visits']; $p['pv'] = (int) $p['pv']; }
		unset($p);
		$sids = array_slice($all, 0, 30);
		$in = implode(',', array_fill(0, count($sids), '%s'));
		$rows = $wpdb->get_results($wpdb->prepare("SELECT sid, ts, last, path, ref, dev, sec, title FROM $V WHERE sid IN ($in) AND day >= %s ORDER BY ts", array_merge($sids, array($since))), ARRAY_A);
		$cl = $wpdb->get_results($wpdb->prepare("SELECT sid, kind, target, ts FROM $C WHERE sid IN ($in) AND day >= %s AND kind IN ('line','zoom','tab') ORDER BY ts", array_merge($sids, array($since))), ARRAY_A);
		$by = array();
		foreach ($sids as $s) $by[$s] = array('dev' => 'd', 'start' => 0, 'last' => 0, 'pages' => array(), 'tabs' => array(), 'line' => 0, 'zoom' => 0);
		foreach ($rows as $r) {
			$v = &$by[$r['sid']];
			if (!$v['pages']) $v['start'] = (int) $r['ts'];
			$v['dev'] = $r['dev'];
			$v['pages'][] = array('path' => $r['path'], 'title' => $r['title'], 'sec' => (int) $r['sec'], 'ts' => (int) $r['ts']);
			$v['last'] = max($v['last'], (int) $r['last']);
			unset($v);
		}
		foreach ($cl as $c) {
			if (!isset($by[$c['sid']])) continue;
			if ($c['kind'] === 'tab') $by[$c['sid']]['tabs'][] = array('tab' => substr($c['target'], 0, 20), 'ts' => (int) $c['ts']);
			else $by[$c['sid']][$c['kind']]++;
		}
		foreach ($sids as $s) {
			$v = $by[$s];
			if (!$v['pages']) continue;
			$v['sec'] = array_sum(array_map(function ($p) { return $p['sec']; }, $v['pages']));
			$v['pages'] = array_slice($v['pages'], 0, 30);
			$v['tabs'] = array_slice($v['tabs'], 0, 30);
			$visits[] = $v;
		}
	}
	$out = array('ref' => $ref, 'days' => $days, 'total' => count($all), 'pages' => $pages, 'visits' => $visits);
	set_transient($ck, $out, 120);
	nz_json($out);
}
