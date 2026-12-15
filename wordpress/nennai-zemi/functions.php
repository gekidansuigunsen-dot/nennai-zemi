<?php
/* 年内入試攻略まるごとゼミ テーマ */
if (!defined('ABSPATH')) exit;

define('NZ_DIR', __DIR__);
define('NZ_STATIC_DIR', WP_CONTENT_DIR . '/nz-static');
define('NZ_LINE', 'https://lin.ee/QtevyPN');
define('NZ_HOST', 'nennainyushi.com');

/* 本番ドメイン（Cloudflare 経由）で開かれたときは、そのドメインのURLで動かす。
   確認用の初期ドメイン（ss907831.stars.ne.jp）でもそのまま動くので、切り替えの前後どちらでも壊れない。 */
function nz_req_host() { return strtolower(preg_replace('/:\d+$/', '', isset($_SERVER['HTTP_HOST']) ? $_SERVER['HTTP_HOST'] : '')); }
if (!empty($_SERVER['HTTP_CF_CONNECTING_IP'])) {
	if (isset($_SERVER['HTTP_X_FORWARDED_PROTO']) && $_SERVER['HTTP_X_FORWARDED_PROTO'] === 'https') $_SERVER['HTTPS'] = 'on';
}
if (nz_req_host() === 'www.' . NZ_HOST) {
	header('Location: https://' . NZ_HOST . (isset($_SERVER['REQUEST_URI']) ? $_SERVER['REQUEST_URI'] : '/'), true, 301);
	exit;
}
if (nz_req_host() === NZ_HOST) {
	$nz_main = function () { return 'https://' . NZ_HOST; };
	add_filter('pre_option_home', $nz_main);
	add_filter('pre_option_siteurl', $nz_main);
}

/* 表のページのキャッシュ：Cloudflare の入口に10分置き、ブラウザには毎回確かめさせる。
   ログイン中（編集ボタンが出る）は置かない。 */
function nz_page_cache_headers() {
	if (headers_sent()) return;
	if (is_user_logged_in() || is_preview()) { header('Cache-Control: private, no-store'); return; }
	header('Cache-Control: public, max-age=0, s-maxage=600, must-revalidate');
}

/* 確認用の初期ドメインで表のページを開いたら本番へ（検索で同じページが2つ並ばないように）。
   管理画面・ログイン中のプレビューはそのまま使える */
add_action('template_redirect', function () {
	if (substr(nz_req_host(), -12) !== '.stars.ne.jp' || is_user_logged_in() || is_preview()) return;
	wp_redirect('https://' . NZ_HOST . (isset($_SERVER['REQUEST_URI']) ? $_SERVER['REQUEST_URI'] : '/'), 301);
	exit;
}, 0);

require NZ_DIR . '/inc/types.php';
require NZ_DIR . '/inc/router.php';
require NZ_DIR . '/inc/api.php';
require NZ_DIR . '/inc/import.php';
require NZ_DIR . '/inc/deploy.php';

add_action('after_setup_theme', function () {
	add_theme_support('title-tag');
	add_theme_support('post-thumbnails');
	add_theme_support('editor-styles');
	add_theme_support('responsive-embeds');
	add_image_size('nz-cover', 960, 504, true);
	add_editor_style('assets/editor.css');
});

/* サイトの見た目を崩さないよう、表側では管理バーと絵文字スクリプトを出さない */
add_filter('show_admin_bar', '__return_false');
remove_action('wp_head', 'print_emoji_detection_script', 7);
remove_action('wp_print_styles', 'print_emoji_styles');

/* WordPress標準のフィード（/feed/ など）は使わないので 404 にする */
foreach (array('do_feed', 'do_feed_rdf', 'do_feed_rss', 'do_feed_rss2', 'do_feed_atom', 'do_feed_rss2_comments', 'do_feed_atom_comments') as $nz_f) {
	add_action($nz_f, function () { status_header(404); nocache_headers(); exit; }, 1);
}
remove_action('wp_head', 'feed_links', 2);
remove_action('wp_head', 'feed_links_extra', 3);

/* テーマを有効にしたとき：URLの形、計測の表 */
add_action('after_switch_theme', function () {
	if (!get_option('permalink_structure')) update_option('permalink_structure', '/%postname%/');
	nz_register_types();
	nz_api_install();
	flush_rewrite_rules();
});
