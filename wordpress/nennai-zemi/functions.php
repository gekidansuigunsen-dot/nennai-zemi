<?php
/* 年内入試攻略まるごとゼミ テーマ */
if (!defined('ABSPATH')) exit;

define('NZ_DIR', __DIR__);
define('NZ_STATIC_DIR', WP_CONTENT_DIR . '/nz-static');
define('NZ_LINE', 'https://lin.ee/QtevyPN');

require NZ_DIR . '/inc/types.php';
require NZ_DIR . '/inc/router.php';
require NZ_DIR . '/inc/api.php';
require NZ_DIR . '/inc/import.php';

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

/* テーマを有効にしたとき：URLの形、計測の表 */
add_action('after_switch_theme', function () {
	if (!get_option('permalink_structure')) update_option('permalink_structure', '/%postname%/');
	nz_register_types();
	nz_api_install();
	flush_rewrite_rules();
});
