<?php
/* 今のサイトから取り込んだページ：取り込んだときのHTMLを、そのまま出す */
if (!defined('ABSPATH')) exit;
$post = get_queried_object();
$id = $post->ID;
$html_attr = get_post_meta($id, 'nz_html_attr', true);
$body_attr = get_post_meta($id, 'nz_body_attr', true);
$head = get_post_meta($id, 'nz_head', true);
$body = preg_replace('/^\s*<!-- wp:html -->\s*|\s*<!-- \/wp:html -->\s*$/', '', $post->post_content);
/* トップのタブのURL（/kiji など）は、タブごとの題名にする */
if ($id === (int) get_option('page_on_front')) {
	$tabs = array('/kiji' => '記事', '/asobu' => '遊ぶ', '/tokuten' => '無料特典', '/shindan-annai' => '診断');
	$p = nz_norm(nz_request_path());
	if (isset($tabs[$p])) {
		$t = $tabs[$p] . '｜年内入試攻略まるごとゼミ';
		$head = preg_replace('#<title>.*?</title>#s', '<title>' . esc_html($t) . '</title>', $head, 1);
		$head = preg_replace('#<link rel="canonical" href="[^"]*">#', '<link rel="canonical" href="' . esc_url(home_url($p)) . '">', $head, 1);
	}
}
header('Content-Type: text/html; charset=utf-8');
echo "<!DOCTYPE html>\n<html" . ($html_attr ? ' ' . $html_attr : ' lang="ja"') . ">\n<head>\n" . $head . "\n</head>\n<body" . ($body_attr ? ' ' . $body_attr : '') . ">\n" . $body . "\n" . nz_edit_button($id) . "\n</body>\n</html>\n";
