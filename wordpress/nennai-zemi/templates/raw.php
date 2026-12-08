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
	$tabs = (array) get_option('nz_tabs', array());
	$p = nz_norm(nz_request_path());
	if (isset($tabs[$p])) {
		$t = esc_attr($tabs[$p][0] . '｜年内入試攻略まるごとゼミ');
		$d = esc_attr($tabs[$p][1]);
		$u = esc_url('https://nennainyushi.com' . $p);
		$head = preg_replace('#<title>.*?</title>#s', '<title>' . $t . '</title>', $head, 1);
		$head = preg_replace('#(<meta (?:property="og:title"|name="twitter:title") content=")[^"]*#', '${1}' . $t, $head);
		$head = preg_replace('#(<meta (?:name="description"|property="og:description"|name="twitter:description") content=")[^"]*#', '${1}' . $d, $head);
		$head = preg_replace('#(<link rel="canonical" href=")[^"]*#', '${1}' . $u, $head, 1);
		$head = preg_replace('#(<meta property="og:url" content=")[^"]*#', '${1}' . $u, $head, 1);
	}
}
header('Content-Type: text/html; charset=utf-8');
echo "<!DOCTYPE html>\n<html" . ($html_attr ? ' ' . $html_attr : ' lang="ja"') . ">\n<head>\n" . $head . "\n</head>\n<body" . ($body_attr ? ' ' . $body_attr : '') . ">\n" . $body . "\n" . nz_edit_button($id) . "\n</body>\n</html>\n";
