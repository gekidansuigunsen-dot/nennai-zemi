<?php
/* URL：今のサイトと同じURL（/giho/logic など）で記事を出す */
if (!defined('ABSPATH')) exit;

/* トップのタブのURL（どれもトップのページを出す） */
function nz_tab_paths() {
	$t = get_option('nz_tabs');
	return $t ? array_keys($t) : array('/kiji', '/asobu', '/tokuten', '/shindan-annai');
}

/* URL → 投稿ID の表 */
function nz_pathmap() {
	$map = get_transient('nz_pathmap');
	if (is_array($map)) return $map;
	global $wpdb;
	$rows = $wpdb->get_results("SELECT m.post_id, m.meta_value FROM {$wpdb->postmeta} m JOIN {$wpdb->posts} p ON p.ID = m.post_id WHERE m.meta_key = 'nz_path' AND p.post_status = 'publish' AND p.post_type IN ('nz_kiji','nz_asobu','page')");
	$map = array();
	foreach ($rows as $r) $map[nz_norm($r->meta_value)] = (int) $r->post_id;
	set_transient('nz_pathmap', $map, DAY_IN_SECONDS);
	return $map;
}
function nz_norm($p) {
	$p = '/' . ltrim((string) $p, '/');
	return $p === '/' ? '/' : rtrim($p, '/');
}

/* いま開かれているURL（WordPressがサブフォルダにあっても、その下からの道のり） */
function nz_request_path() {
	$uri = isset($_SERVER['REQUEST_URI']) ? $_SERVER['REQUEST_URI'] : '/';
	$path = rawurldecode((string) parse_url($uri, PHP_URL_PATH));
	$base = rtrim((string) parse_url(home_url('/'), PHP_URL_PATH), '/');
	if ($base !== '' && strpos($path, $base) === 0) $path = substr($path, strlen($base));
	return $path === '' ? '/' : $path;
}

/* 厳選して消した「教養の扉」の記事 → 近い内容のページ（functions/_middleware.js の GONE と同じ表） */
function nz_gone_paths() {
	return array(
		'/column/shippaigaku' => '/gakubu/keiei',
		'/column/shikei' => '/gakubu/hou',
		'/column/kaigo' => '/jiji/jinko',
		'/column/bukatsu' => '/column/atarashii',
		'/column/anrakushi' => '/gakubu/kango',
		'/column/taisei' => '/gakubu/yakugaku',
		'/column/kodokushi' => '/jiji/jinko',
		'/column/soukan' => '/giho/logic',
		'/column/tasuketsu' => '/jiji/senkyo',
		'/column/doseikon' => '/jiji/gender',
		'/column/kanko-kogai' => '/gakubu/kanko',
		'/column/genome' => '/column/doubutsu',
		'/column/honyaku' => '/gakubu/gaikokugo',
		'/column/washoku' => '/gakubu/eiyo',
		'/column/heikin' => '/gakubu/ds',
		'/column/ai-chosakuken' => '/jiji/ai',
		'/column/minamata' => '/gakubu/kankyo',
		'/column/kunshuron' => '/gakubu/seiji',
		'/column/hogen' => '/gakubu/bun',
		'/column/kankei-jinko' => '/gakubu/seisaku',
		'/column/cool-japan' => '/gakubu/kokusai',
		'/column/okane' => '/gakubu/keizai',
		'/column/food-loss' => '/gakubu/nogaku',
		'/column/doping' => '/gakubu/sports',
	);
}

add_filter('do_parse_request', function ($do, $wp) {
	if (is_admin()) return $do;
	$path = nz_request_path();
	if (preg_match('#^/(wp-|xmlrpc|feed|\?)#', $path)) return $do;
	if (!empty($_GET['p']) || !empty($_GET['page_id']) || !empty($_GET['preview']) || !empty($_GET['rest_route'])) return $do;

	/* 生成するファイルと、受け口 */
	if ($path === '/catalog.js') { nz_catalog_js(); exit; }
	if ($path === '/sitemap.xml') { nz_sitemap(); exit; }
	/* 切り替えの途中でブラウザに残った古いエラーページを消す（開くとこのサイトのキャッシュを消してトップへ戻る） */
	if ($path === '/refresh') {
		header('Clear-Site-Data: "cache"');
		header('Cache-Control: no-store');
		header('X-Robots-Tag: noindex');
		header('Content-Type: text/html; charset=utf-8');
		echo '<!DOCTYPE html><meta charset="utf-8"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="1;url=/"><p style="font-family:sans-serif;padding:40px">読み込み直しています…</p>';
		exit;
	}
	if (preg_match('#^/api/(hit|note|popular|stats)$#', $path, $m)) { nz_api($m[1]); exit; }
	if (preg_match('#^/og/(cover|thumb|share)/wp-(\d+)\.jpg$#', $path, $m)) { nz_cover_image((int) $m[2], $m[1]); exit; }

	$map = nz_pathmap();
	$key = nz_norm($path);

	/* 消した記事のURLは近い内容のページへ（同じURLの記事がまた公開されたら、そちらを出す） */
	$gone = nz_gone_paths();
	$gk = preg_replace('#\.html$#', '', $key);
	if (isset($gone[$gk]) && !isset($map[$gk])) { wp_redirect(home_url($gone[$gk]), 301); exit; }

	/* 古い形（.html・/index）のURLは、今の形へ */
	if (preg_match('#^(.*?)(/index)?\.html$#', $path, $m) || preg_match('#^(.*)/index$#', $path, $m)) {
		$to = $m[1] === '' ? '/' : $m[1] . (isset($m[2]) && $m[2] ? '/' : '');
		if (isset($map[nz_norm($to)])) { wp_redirect(home_url(nz_post_path($map[nz_norm($to)])), 301); exit; }
	}
	/* 学部ページの旧URL（/hou など）は /gakubu/hou へ */
	if (preg_match('#^/([a-z]+)(?:\.html|/)?$#', $path, $m) && in_array($m[1], (array) get_option('nz_fac_old', array()), true)) {
		wp_redirect(home_url('/gakubu/' . $m[1]), 301); exit;
	}
	if (in_array($key, nz_tab_paths(), true)) {
		if ($path !== $key) { wp_redirect(home_url($key), 301); exit; }
		$key = '/';
	}

	if (!isset($map[$key])) return $do;
	/* 末尾の「/」は、そのページのURLの形にそろえる（/gakubu → /gakubu/、/kiji/ → /kiji） */
	$own = get_post_meta($map[$key], 'nz_path', true);
	if ($own && $key !== '/' && $path !== $own && rtrim($path, '/') === rtrim($own, '/')) { wp_redirect(home_url($own), 301); exit; }
	$GLOBALS['nz_routed'] = $map[$key];
	return $do;
}, 10, 2);

/* 振り分け先が決まっていれば、WordPressの読み取り結果をその投稿に差し替える */
add_filter('request', function ($qv) {
	if (empty($GLOBALS['nz_routed'])) return $qv;
	$post = get_post($GLOBALS['nz_routed']);
	if (!$post) return $qv;
	return $post->post_type === 'page'
		? array('page_id' => $post->ID)
		: array('p' => $post->ID, 'post_type' => $post->post_type);
});

/* 振り分けたページは、WordPressに勝手にURLを直させない */
add_filter('redirect_canonical', function ($to) { return empty($GLOBALS['nz_routed']) ? $to : false; });

function nz_post_path($post) {
	$post = get_post($post);
	if (!$post) return '/';
	$p = get_post_meta($post->ID, 'nz_path', true);
	if ($p) return $p;
	if ($post->post_type === 'page') return null;
	return nz_default_path($post);
}

/* 管理画面の「表示」「パーマリンク」も、同じURLに */
add_filter('post_type_link', function ($link, $post) {
	if (!in_array($post->post_type, array('nz_kiji', 'nz_asobu'), true) || $post->post_status !== 'publish') return $link;
	return home_url(nz_post_path($post));
}, 10, 2);
add_filter('page_link', function ($link, $id) {
	$p = get_post_meta($id, 'nz_path', true);
	return $p && get_post_status($id) === 'publish' ? home_url($p) : $link;
}, 10, 2);

/* どのひな形で出すか */
add_filter('template_include', function ($tpl) {
	if (!is_singular()) return $tpl;
	$post = get_queried_object();
	if (!$post) return $tpl;
	if (get_post_meta($post->ID, 'nz_raw', true) === '1') return NZ_DIR . '/templates/raw.php';
	if (in_array($post->post_type, array('nz_kiji', 'nz_asobu'), true)) return NZ_DIR . '/templates/article.php';
	return $tpl;
});

/* 新しく書いた記事の表紙（/og/thumb/wp-123.jpg など）を、アイキャッチ画像へ */
function nz_cover_image($id, $kind) {
	$tid = get_post_thumbnail_id($id);
	$url = $tid ? wp_get_attachment_image_url($tid, $kind === 'share' ? 'large' : 'nz-cover') : '';
	if (!$url) $url = home_url('/og.jpg');
	header('Cache-Control: public, max-age=3600');
	wp_redirect($url, 302);
}

/* ---------- /catalog.js：トップや「次に読む」が使う一覧を、投稿から作る ---------- */
function nz_catalog_data() {
	$cached = get_transient('nz_catalog');
	if (is_array($cached)) return $cached;
	$posts = get_posts(array('post_type' => array('nz_kiji', 'nz_asobu'), 'post_status' => 'publish', 'numberposts' => -1, 'orderby' => 'date', 'order' => 'DESC'));
	$fresh = array(); $old = array();
	foreach ($posts as $p) {
		$o = get_post_meta($p->ID, 'nz_order', true);
		if ($o === '') $fresh[] = $p; else $old[(int) $o * 1000 + $p->ID % 1000] = $p;
	}
	ksort($old);
	$list = array_merge($fresh, array_values($old));
	$nz = array(); $feed_new = array(); $feed_old = array();
	foreach ($list as $p) {
		$path = nz_post_path($p);
		$c = nz_cat($p);
		if ($c === 'daigaku') continue; /* 大学別は記事タブの「大学別」の棚に別で並ぶ */
		if ($c === 'shindan') $c = 'gakubu';
		$th = get_post_meta($p->ID, 'nz_th', true);
		if (!$th) $th = 'wp-' . $p->ID;
		$x = array('p' => $path, 't' => get_the_title($p), 'h' => $p->post_excerpt, 'm' => (string) get_post_meta($p->ID, 'nz_m', true), 'c' => $c, 'th' => $th);
		$q = get_post_meta($p->ID, 'nz_q', true); if ($q) $x['q'] = $q;
		$tg = get_post_meta($p->ID, 'nz_tg', true); if ($tg) $x['tg'] = $tg;
		$nz[] = $x;
		/* トップの特集カード（取り込んだ記事は今の並び、新しく書いた記事は先頭に） */
		$feed = get_post_meta($p->ID, 'nz_feed', true);
		$feed = $feed ? json_decode($feed, true) : null;
		$head = get_post_meta($p->ID, 'nz_card', true);
		$new = get_post_meta($p->ID, 'nz_new', true);
		if ($feed) {
			$feed_old[(int) $feed['order']] = array($path, array($feed['cover'], $head ? $head : $feed['head'], $new === '' ? (int) $feed['new'] : (int) $new));
		} elseif (get_post_meta($p->ID, 'nz_order', true) === '') {
			if ($p->post_type === 'nz_asobu' && $c !== 'gakubu') continue;
			$feed_new[] = array($path, array('wp-' . $p->ID, $head ? $head : get_the_title($p), $new === '0' ? 0 : 1));
		}
	}
	ksort($feed_old);
	$F = array();
	foreach (array_merge($feed_new, array_values($feed_old)) as $f) $F[$f[0]] = $f[1];
	$out = array('NZ' => $nz, 'F' => $F);
	set_transient('nz_catalog', $out, HOUR_IN_SECONDS);
	return $out;
}

function nz_catalog_js() {
	$d = nz_catalog_data();
	$src = (string) get_option('nz_catalog_src', '');
	$flags = JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG;
	$nz = 'window.NZ = ' . wp_json_encode($d['NZ'], $flags) . ';';
	if ($src && preg_match('/window\.NZ = \[.*?\n\];/s', $src)) {
		$js = preg_replace_callback('/window\.NZ = \[.*?\n\];/s', function () use ($nz) { return $nz; }, $src, 1);
	} else {
		$js = $nz . "\nwindow.NZ_CAT = " . wp_json_encode(array('gokui' => '極意', 'giho' => '考具', 'jiji' => '時事', 'column' => '教養の扉', 'gakubu' => '学部', 'tebiki' => '手引き'), $flags) . ";\nwindow.NZ_TG = " . wp_json_encode(nz_tags(), $flags) . ";\nwindow.NZ_LINE = '" . NZ_LINE . "';\nwindow.NZ_SEEN = (function () { try { return JSON.parse(localStorage.getItem('nz_seen') || '[]'); } catch (e) { return []; } })();";
	}
	$js .= "\nwindow.NZ_F = " . wp_json_encode((object) $d['F'], $flags) . ';';
	header('Content-Type: application/javascript; charset=utf-8');
	header('Cache-Control: public, max-age=300');
	echo "/* サイトの中身の一覧（WordPressの「記事」「遊ぶ」から作っています） */\n" . $js . "\n";
}

/* ログインしているときだけ、左下に「編集」 */
function nz_edit_button($id) {
	if (!current_user_can('edit_post', $id)) return '';
	return '<a href="' . esc_url(get_edit_post_link($id)) . '" style="position:fixed;left:12px;bottom:96px;z-index:9999;background:#1e1c18;color:#fff;font:700 13px/1 sans-serif;padding:10px 14px;border-radius:99px;text-decoration:none;box-shadow:0 4px 14px rgba(0,0,0,.25)">✎ 編集</a>';
}

/* /sitemap.xml：公開中の記事・遊ぶ・固定ページ */
add_filter('wp_sitemaps_enabled', '__return_false');
function nz_sitemap() {
	$map = nz_pathmap();
	ksort($map);
	header('Content-Type: application/xml; charset=utf-8');
	echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n" . '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . "\n";
	foreach ($map as $path => $id) {
		$p = get_post($id);
		if (!$p || get_post_meta($id, 'nz_noindex', true) === '1') continue;
		$imp = (int) get_post_meta($id, 'nz_imported', true);
		$lm = get_post_meta($id, 'nz_lastmod', true);
		if (!$lm || strtotime($p->post_modified_gmt . ' UTC') > $imp + 120) $lm = get_post_modified_time('Y-m-d', false, $p);
		echo '  <url><loc>' . esc_url(home_url(get_post_meta($id, 'nz_path', true))) . '</loc><lastmod>' . esc_html($lm) . "</lastmod></url>\n";
	}
	/* タブのURLと辞典の静的ページ（/kw/ など）。ページとして持たない分を足す */
	$extra = @json_decode((string) @file_get_contents(nz_data_path('sitemap-extra')), true);
	foreach ((array) $extra as $e) {
		if (!is_array($e) || isset($map[$e[0]])) continue;
		echo '  <url><loc>' . esc_url(home_url($e[0])) . '</loc><lastmod>' . esc_html($e[1]) . "</lastmod></url>\n";
	}
	echo "</urlset>\n";
}

/* 記事タブの「大学別」の棚（トップの #dgl）。取り込んだ並びのあとに、新しく書いた大学別の記事を足す */
function nz_dgl_html() {
	$posts = get_posts(array('post_type' => array('nz_kiji', 'page'), 'post_status' => 'publish', 'numberposts' => -1, 'orderby' => 'date', 'order' => 'DESC'));
	$fixed = array(); $fresh = array(); $old = array();
	foreach ($posts as $p) {
		$dg = get_post_meta($p->ID, 'nz_dg', true);
		$dg = $dg ? json_decode($dg, true) : null;
		if (!$dg && !($p->post_type === 'nz_kiji' && nz_cat($p) === 'daigaku')) continue;
		$path = nz_post_path($p);
		if (!$dg) {
			$mt = '大学別・' . wp_trim_words($p->post_excerpt, 30, '…');
			$fresh[] = array('/og/thumb/wp-' . $p->ID . '.jpg', esc_html(get_the_title($p)), esc_html($mt), $path);
		} elseif ($p->post_type === 'page' && (int) $dg['order'] < 2) {
			$fixed[(int) $dg['order']] = array($dg['img'], $dg['hl'], $dg['mt'], $path);
		} else {
			$old[(int) $dg['order']] = array($dg['img'], $dg['hl'], $dg['mt'], $path);
		}
	}
	ksort($fixed); ksort($old);
	$h = '';
	foreach (array_merge(array_values($fixed), $fresh, array_values($old)) as $x) {
		$h .= '<a class="fi" href="' . esc_attr($x[3]) . '"><img src="' . esc_attr($x[0]) . '" alt="" width="640" height="336" loading="lazy"><span class="hl">' . $x[1] . '</span><span class="mt">' . $x[2] . '</span></a>';
	}
	return $h;
}
