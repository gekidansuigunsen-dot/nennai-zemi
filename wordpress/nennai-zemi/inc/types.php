<?php
/* 管理画面の「記事」と「遊ぶ」：投稿の種類・分類・記事ごとの設定欄 */
if (!defined('ABSPATH')) exit;

/* 分類（スラッグは今のサイトの c の値と同じにする） */
function nz_terms() {
	return array(
		'nz_kiji_cat'  => array('gokui' => '極意', 'giho' => '考具', 'jiji' => '時事', 'column' => '教養の扉', 'tebiki' => '手引き', 'daigaku' => '大学別'),
		'nz_asobu_cat' => array('gakubu' => '学部', 'shindan' => '診断'),
	);
}

/* テーマ（記事の終わりの「テーマでつながる」に使う。catalog.js の NZ_TG と同じ） */
function nz_tags() {
	return array(
		'kodomo' => '子ども・家族・福祉', 'kokoro' => '心・学び・教育', 'keizai' => 'お金・仕事・経済', 'sekai' => '国際・戦争と平和',
		'seido' => '法律・政治・制度', 'kankyo' => '環境・まち・暮らし', 'tayou' => 'ジェンダー・多様性', 'ai' => 'AI・データ・テクノロジー',
		'kaku' => '志望理由書・書く力', 'kangaeru' => '考える力', 'hanasu' => '面接・話す力', 'junbi' => '入試の準備・計画',
	);
}

function nz_register_types() {
	$common = array(
		'public' => true, 'show_in_rest' => true, 'has_archive' => false, 'rewrite' => false, 'query_var' => false,
		'supports' => array('title', 'editor', 'excerpt', 'thumbnail', 'revisions'),
	);
	register_post_type('nz_kiji', $common + array(
		'labels' => array(
			'name' => '記事', 'singular_name' => '記事', 'menu_name' => '記事', 'add_new' => '記事を書く', 'add_new_item' => '新しい記事を書く',
			'edit_item' => '記事を編集', 'all_items' => '記事の一覧', 'search_items' => '記事を探す', 'not_found' => '記事はまだありません',
		),
		'description' => '「記事」タブに並ぶもの（極意・考具・時事・教養の扉・手引き・大学別）',
		'menu_position' => 4, 'menu_icon' => 'dashicons-media-document',
	));
	register_post_type('nz_asobu', $common + array(
		'labels' => array(
			'name' => '遊ぶ', 'singular_name' => '遊ぶ', 'menu_name' => '遊ぶ', 'add_new' => '追加する', 'add_new_item' => '「遊ぶ」に追加する',
			'edit_item' => '「遊ぶ」を編集', 'all_items' => '「遊ぶ」の一覧', 'search_items' => '探す', 'not_found' => 'まだありません',
		),
		'description' => '「遊ぶ」タブに並ぶもの（学部別の攻略法・診断）',
		'menu_position' => 5, 'menu_icon' => 'dashicons-games',
	));
	$tx = array('hierarchical' => true, 'show_in_rest' => true, 'show_admin_column' => true, 'rewrite' => false, 'query_var' => false, 'public' => false, 'show_ui' => true);
	register_taxonomy('nz_kiji_cat', 'nz_kiji', $tx + array('labels' => array('name' => '記事の種類', 'singular_name' => '記事の種類', 'menu_name' => '種類')));
	register_taxonomy('nz_asobu_cat', 'nz_asobu', $tx + array('labels' => array('name' => '遊ぶの種類', 'singular_name' => '遊ぶの種類', 'menu_name' => '種類')));
}
add_action('init', 'nz_register_types');

/* 種類（極意・考具…）をはじめから用意しておく */
add_action('init', function () {
	if (get_option('nz_terms_v') === '3') return;
	foreach (nz_terms() as $tax => $list) {
		foreach ($list as $slug => $name) {
			$t = get_term_by('slug', $slug, $tax);
			if (!$t) wp_insert_term($name, $tax, array('slug' => $slug));
			elseif ($t->name !== $name) wp_update_term($t->term_id, $tax, array('name' => $name)); /* 名前を変えたとき（コラム→教養の扉）に合わせる */
		}
	}
	update_option('nz_terms_v', '3');
}, 20);

/* 記事の種類（スラッグ）。遊ぶの「診断」は、トップの一覧では今まで通り gakubu として扱う */
function nz_cat($post) {
	$post = get_post($post);
	$tax = $post->post_type === 'nz_kiji' ? 'nz_kiji_cat' : 'nz_asobu_cat';
	$t = get_the_terms($post, $tax);
	$slug = ($t && !is_wp_error($t)) ? $t[0]->slug : ($post->post_type === 'nz_kiji' ? 'column' : 'gakubu');
	return $slug;
}
function nz_cat_name($slug) {
	$all = nz_terms();
	$m = $all['nz_kiji_cat'] + $all['nz_asobu_cat'];
	return isset($m[$slug]) ? $m[$slug] : '';
}

/* 新しく書いた記事のURL（あとから設定欄で変えられる） */
function nz_default_path($post) {
	$post = get_post($post);
	$slug = urldecode($post->post_name);
	if ($slug === '' || preg_match('/[^a-z0-9\-]/', $slug)) $slug = 'p' . $post->ID;
	$c = nz_cat($post);
	if ($post->post_type === 'nz_asobu') return ($c === 'gakubu' ? '/gakubu/' : '/asobu/') . $slug;
	return '/' . $c . '/' . $slug;
}

/* ---------- 記事ごとの設定欄 ---------- */
add_action('add_meta_boxes', function () {
	foreach (array('nz_kiji', 'nz_asobu') as $pt) {
		add_meta_box('nz_meta', 'サイトでの見え方', 'nz_meta_box', $pt, 'side', 'high');
	}
	add_meta_box('nz_meta', 'サイトでの見え方', 'nz_meta_box', 'page', 'side', 'high');
});

function nz_meta_box($post) {
	wp_nonce_field('nz_meta', 'nz_meta_nonce');
	$g = function ($k) use ($post) { return get_post_meta($post->ID, $k, true); };
	$path = $g('nz_path');
	$raw = $g('nz_raw') === '1';
	echo '<style>.nzm label{display:block;font-weight:600;margin:10px 0 3px}.nzm input[type=text]{width:100%}.nzm .d{color:#757575;font-size:12px;margin:2px 0 0}.nzm .tg label{display:inline-block;font-weight:400;margin:2px 8px 2px 0}</style><div class="nzm">';
	echo '<label for="nz_path">ページのURL</label><input type="text" id="nz_path" name="nz_path" value="' . esc_attr($path) . '" placeholder="空なら自動で決まります">';
	echo '<p class="d">例：/column/abc 。公開したあとに変えると、前のURLは見られなくなります。</p>';
	if ($post->post_type !== 'page') {
		echo '<label for="nz_m">読む時間</label><input type="text" id="nz_m" name="nz_m" value="' . esc_attr($g('nz_m')) . '" placeholder="約10分">';
		echo '<label for="nz_q">表紙のひとこと</label><input type="text" id="nz_q" name="nz_q" value="' . esc_attr($g('nz_q')) . '" placeholder="例：論理は「つなぎ方」で決まる。">';
		echo '<label for="nz_card">トップのカードの見出し</label><input type="text" id="nz_card" name="nz_card" value="' . esc_attr($g('nz_card')) . '" placeholder="空ならタイトルと同じ">';
		$new = $g('nz_new');
		echo '<label><input type="checkbox" name="nz_new" value="1"' . checked($new === '1' || ($new === '' && !$raw), true, false) . '> トップで「新着」の印をつける</label>';
		echo '<label>テーマ（「次に読むなら」でつながる）</label><div class="tg">';
		$cur = array_filter(explode(',', (string) $g('nz_tg')));
		foreach (nz_tags() as $k => $v) {
			echo '<label><input type="checkbox" name="nz_tg[]" value="' . esc_attr($k) . '"' . checked(in_array($k, $cur, true), true, false) . '> ' . esc_html($v) . '</label>';
		}
		echo '</div>';
		echo '<p class="d">カードの説明文は「抜粋」、表紙の写真は「アイキャッチ画像」に入れます。</p>';
	}
	if ($raw) {
		echo '<p class="d" style="margin-top:12px;padding:8px;background:#fff8e5">このページは今のサイトから取り込んだ、作り込んだデザインのページです。本文は「カスタムHTML」のまま直してください。</p>';
	}
	echo '</div>';
}

add_action('save_post', function ($id, $post) {
	if (!isset($_POST['nz_meta_nonce']) || !wp_verify_nonce($_POST['nz_meta_nonce'], 'nz_meta')) return;
	if (defined('DOING_AUTOSAVE') && DOING_AUTOSAVE) return;
	if (!current_user_can('edit_post', $id)) return;
	$path = isset($_POST['nz_path']) ? trim(wp_unslash($_POST['nz_path'])) : '';
	if ($path !== '') {
		$path = '/' . ltrim(preg_replace('#[^A-Za-z0-9/_\-.]#', '', $path), '/');
		update_post_meta($id, 'nz_path', $path);
	}
	foreach (array('nz_m', 'nz_q', 'nz_card') as $k) {
		if (isset($_POST[$k])) update_post_meta($id, $k, sanitize_text_field(wp_unslash($_POST[$k])));
	}
	if ($post->post_type !== 'page') {
		update_post_meta($id, 'nz_new', isset($_POST['nz_new']) ? '1' : '0');
		$tg = isset($_POST['nz_tg']) ? array_intersect((array) $_POST['nz_tg'], array_keys(nz_tags())) : array();
		update_post_meta($id, 'nz_tg', implode(',', $tg));
	}
}, 10, 2);

/* URLが空なら、公開のときに決める */
add_action('save_post', function ($id, $post) {
	if (wp_is_post_revision($id) || !in_array($post->post_type, array('nz_kiji', 'nz_asobu', 'page'), true)) return;
	if ($post->post_status === 'auto-draft') return;
	if (!get_post_meta($id, 'nz_path', true) && $post->post_type !== 'page') {
		update_post_meta($id, 'nz_path', nz_default_path($post));
	}
	delete_transient('nz_pathmap');
	delete_transient('nz_catalog');
}, 20, 2);
foreach (array('deleted_post', 'trashed_post', 'untrashed_post', 'transition_post_status') as $h) {
	add_action($h, function () { delete_transient('nz_pathmap'); delete_transient('nz_catalog'); });
}

/* 一覧にURLの列 */
foreach (array('nz_kiji', 'nz_asobu') as $pt) {
	add_filter("manage_{$pt}_posts_columns", function ($c) {
		$n = array();
		foreach ($c as $k => $v) { $n[$k] = $v; if ($k === 'title') $n['nz_path'] = 'URL'; }
		return $n;
	});
	add_action("manage_{$pt}_posts_custom_column", function ($col, $id) {
		if ($col === 'nz_path') echo '<code>' . esc_html(get_post_meta($id, 'nz_path', true)) . '</code>';
	}, 10, 2);
}

/* ダッシュボードのメニューを、記事・遊ぶ中心に並べる（標準の「投稿」は使わないので隠す） */
add_action('admin_menu', function () {
	remove_menu_page('edit.php');
	remove_menu_page('edit-comments.php');
});
