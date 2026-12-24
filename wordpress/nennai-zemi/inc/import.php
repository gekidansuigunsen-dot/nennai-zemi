<?php
/* 今のサイト（Cloudflare版）からの取り込み。管理画面の「サイトの取り込み」から2つのボタンで行う。
   1) ページ：data/pages.json の記事・遊ぶ・固定ページを投稿にする（同じURLがあれば上書き）
   2) ファイル：画像・CSS・JSなどを GitHub のリポジトリから wp-content/nz-static/ に置き、.htaccess で今と同じURLで出す */
if (!defined('ABSPATH')) exit;

add_action('admin_menu', function () {
	add_menu_page('サイトの取り込み', 'サイトの取り込み', 'manage_options', 'nz-import', 'nz_import_page', 'dashicons-download', 80);
});

/* 取り込みデータの置き場所。テーマに入っている data/ と、自動公開（inc/deploy.php）が GitHub から取ってきた
   wp-content/nz-data/ のうち、新しく置かれたほうを使う（Macでテーマを入れ直したときも、自動公開のあとも正しく動く） */
function nz_data_path($name) {
	$t = NZ_DIR . '/data/' . $name . '.json';
	$d = WP_CONTENT_DIR . '/nz-data/' . $name . '.json';
	if (is_file($d) && (!is_file($t) || filemtime($d) >= filemtime($t))) return $d;
	return $t;
}
function nz_data($name) {
	$f = nz_data_path($name);
	return is_file($f) ? json_decode(file_get_contents($f), true) : null;
}

function nz_import_page() {
	$pages = nz_data('pages');
	$static = nz_data('static');
	/* 前回の続きから再開するのは、同じ版のファイル一覧のときだけ（新しい版では最初から確かめる） */
	$done = get_option('nz_static_ref') === $static['ref'] ? (int) get_option('nz_static_done', 0) : 0;
	$nonce = wp_create_nonce('nz_import');
	?>
	<div class="wrap">
	<h1>サイトの取り込み</h1>
	<p>今のサイト（nennainyushi.com）の中身を、このWordPressに移します。何度押しても大丈夫です（同じURLのページは上書きされます）。</p>
	<h2>1. ページ</h2>
	<p>記事 <?php echo (int) count(array_filter($pages['pages'], function ($p) { return $p['type'] === 'nz_kiji'; })); ?>本、遊ぶ <?php echo (int) count(array_filter($pages['pages'], function ($p) { return $p['type'] === 'nz_asobu'; })); ?>本、固定ページ <?php echo (int) count(array_filter($pages['pages'], function ($p) { return $p['type'] === 'page'; })); ?>枚（元のリポジトリの <code><?php echo esc_html(substr($pages['ref'], 0, 7)); ?></code> 時点）</p>
	<p><button class="button button-primary" id="nz-pages">ページを取り込む</button> <span id="nz-pages-out"></span></p>
	<h2>2. 画像・CSS・JSなどのファイル</h2>
	<p><?php echo (int) count($static['files']); ?>個（<?php echo esc_html(number_format(array_sum(array_column($static['files'], 1)) / 1e6, 1)); ?>MB）。数分かかります。この画面を開いたままにしてください。</p>
	<p><button class="button button-primary" id="nz-static">ファイルを取り込む</button> <span id="nz-static-out"><?php echo $done ? '前回 ' . $done . '個まで済み' : ''; ?></span></p>
	<h2>3. 本番ドメインとつなぐ</h2>
	<p>サーバーに追加した <?php echo esc_html(NZ_HOST); ?> の置き場所を、このWordPressにつなぎます（中身は同じものが両方のドメインで出ます）。</p>
	<form method="post" action="<?php echo esc_url(admin_url('admin-post.php')); ?>"><input type="hidden" name="action" value="nz_link"><?php wp_nonce_field('nz_link'); ?>
	<select name="mode"><option value="mixed">つなぐ（中身ごとにリンク）</option><option value="link">つなぐ（フォルダごとリンク）</option><option value="test">確認用ページだけ置く</option></select>
	<button class="button">実行</button> <?php echo esc_html((string) get_option('nz_link_msg', '')); ?></form>
	<h2>4. 集計ページの合言葉</h2>
	<p>/stats を開くときの合言葉です。管理画面にログインしていれば、合言葉なしでも見られます。</p>
	<form method="post" action="<?php echo esc_url(admin_url('admin-post.php')); ?>"><input type="hidden" name="action" value="nz_key"><?php wp_nonce_field('nz_key'); ?>
	<input type="password" name="key" autocomplete="new-password"> <button class="button">保存</button> <?php echo get_option('nz_keyhash') ? '（設定済み）' : ''; ?></form>
	<?php if (function_exists('nz_deploy_admin_section')) nz_deploy_admin_section(); ?>
	</div>
	<script>
	(function(){
	  var N='<?php echo esc_js($nonce); ?>',U=ajaxurl;
	  function post(a,d){var f=new FormData();f.append('action',a);f.append('_wpnonce',N);for(var k in d)f.append(k,d[k]);return fetch(U,{method:'POST',body:f,credentials:'same-origin'}).then(function(r){return r.json();});}
	  document.getElementById('nz-pages').onclick=function(e){var b=e.target,o=document.getElementById('nz-pages-out');b.disabled=true;o.textContent='取り込み中…';
	    post('nz_import_pages',{}).then(function(r){o.textContent=r.success?r.data:'失敗：'+r.data;b.disabled=false;}).catch(function(x){o.textContent='失敗：'+x;b.disabled=false;});};
	  document.getElementById('nz-static').onclick=function(e){var b=e.target,o=document.getElementById('nz-static-out');b.disabled=true;var err=0;
	    function step(i){post('nz_import_static',{from:i}).then(function(r){if(!r.success){o.textContent='失敗：'+r.data;b.disabled=false;return;}
	      var d=r.data;err+=d.err;o.textContent=d.next+' / '+d.total+' 個'+(err?'（失敗 '+err+'個）':'');
	      if(d.next<d.total)step(d.next);else{o.textContent+=' 完了。'+(d.msg||'');b.disabled=false;}}).catch(function(x){o.textContent='途中で止まりました（'+x+'）。もう一度押すと続きから再開します。';b.disabled=false;});}
	    step(<?php echo $done && $done < count($static['files']) ? $done : 0; ?>);};
	})();
	</script>
	<?php
}

add_action('admin_post_nz_key', function () {
	if (!current_user_can('manage_options') || !check_admin_referer('nz_key')) wp_die('no');
	$k = isset($_POST['key']) ? (string) wp_unslash($_POST['key']) : '';
	if ($k !== '') update_option('nz_keyhash', hash('sha256', $k), false);
	/* 前のサイト（Cloudflare）の合言葉をそのまま使うため、ハッシュ値を直接入れることもできる */
	$h = isset($_POST['keyhash']) ? strtolower(trim((string) wp_unslash($_POST['keyhash']))) : '';
	if (preg_match('/^[0-9a-f]{64}$/', $h)) update_option('nz_keyhash', $h, false);
	wp_safe_redirect(admin_url('admin.php?page=nz-import'));
	exit;
});

add_action('admin_post_nz_link', function () {
	if (!current_user_can('manage_options') || !check_admin_referer('nz_link')) wp_die('no');
	update_option('nz_link_msg', nz_link_domain(isset($_POST['mode']) ? sanitize_key($_POST['mode']) : 'mixed'), false);
	wp_safe_redirect(admin_url('admin.php?page=nz-import'));
	exit;
});

/* 本番ドメインの公開フォルダ（/home/<id>/nennainyushi.com/public_html）を、このWordPressのフォルダへのリンクに置きかえる */
function nz_link_domain($mode = 'mixed') {
	$wp = untrailingslashit(wp_normalize_path(realpath(ABSPATH)));
	$root = dirname(dirname($wp)) . '/' . NZ_HOST . '/public_html';
	if (!is_dir(dirname($root))) return '見つかりません：' . dirname($root);
	/* 今あるものを片づける（リンクなら外す、フォルダなら名前を変えて残す） */
	if (is_link($root)) @unlink($root);
	elseif (is_dir($root) && !@rename($root, $root . '_old_' . date('YmdHis'))) return '元のフォルダを動かせませんでした：' . $root;
	if ($mode === 'link') return @symlink($wp, $root) ? 'フォルダごとつなぎました' : 'リンクを作れませんでした';
	if (!@mkdir($root, 0755)) return 'フォルダを作れませんでした：' . $root;
	file_put_contents($root . '/nzok.html', 'nzok ' . $mode);
	if ($mode === 'test') return '確認用ページを置きました（/nzok.html）';
	$n = 0; $bad = array();
	foreach (scandir($wp) as $f) {
		if ($f === '.' || $f === '..') continue;
		if (@symlink($wp . '/' . $f, $root . '/' . $f)) $n++; else $bad[] = $f;
	}
	return '中身ごとにつなぎました（' . $n . '件' . ($bad ? '、失敗：' . implode(' ', $bad) : '') . '）';
}

/* 1) ページ */
add_action('wp_ajax_nz_import_pages', function () {
	if (!current_user_can('manage_options') || !check_ajax_referer('nz_import', '_wpnonce', false)) wp_send_json_error('権限がありません');
	@set_time_limit(120);
	$r = nz_import_pages();
	wp_send_json_success($r);
});

function nz_import_pages($data = null) {
	if ($data === null) $data = nz_data('pages');
	kses_remove_filters();
	global $wpdb;
	/* 取り込みでは変更履歴（リビジョン）を作らない。元の版は GitHub に残っている。
	   履歴を作ると、保存のたびにそのページの過去の履歴が全部メモリに読みこまれ、公開を重ねるほど増えて、
	   最後はメモリ不足で止まる（2026-12-24）。管理画面で人が編集したときの履歴は、今までどおり残る */
	remove_action('post_updated', 'wp_save_post_revision', 10);
	remove_action('wp_after_insert_post', 'wp_save_post_revision_on_insert', 9);
	$made = 0; $upd = 0; $new = array(); $n = 0;
	foreach ($data['pages'] as $p) {
		/* 書きこんだページの控えをためない（ページ数が増えても、使うメモリが増えないように） */
		if (++$n % 20 === 0) wp_cache_flush_runtime();
		$id = (int) $wpdb->get_var($wpdb->prepare("SELECT m.post_id FROM {$wpdb->postmeta} m JOIN {$wpdb->posts} p ON p.ID = m.post_id WHERE m.meta_key = 'nz_path' AND m.meta_value = %s AND p.post_type = %s AND p.post_status NOT IN ('trash','auto-draft') LIMIT 1", $p['path'], $p['type']));
		$slug = trim(preg_replace('#[^a-z0-9]+#', '-', strtolower($p['path'])), '-');
		$arr = array(
			'post_type' => $p['type'], 'post_status' => 'publish', 'post_title' => $p['title'], 'post_excerpt' => $p['excerpt'],
			'post_name' => $slug === '' ? 'home' : $slug,
			'post_content' => "<!-- wp:html -->\n" . $p['body'] . "\n<!-- /wp:html -->",
			'comment_status' => 'closed', 'ping_status' => 'closed',
		);
		if ($id) { $arr['ID'] = $id; $upd++; } else { $made++; $new[] = $p['path']; }
		$id = wp_insert_post(wp_slash($arr), true);
		if (is_wp_error($id)) continue;
		$meta = array(
			'nz_path' => $p['path'], 'nz_raw' => '1', 'nz_head' => $p['head'], 'nz_html_attr' => $p['html_attr'], 'nz_body_attr' => $p['body_attr'],
			'nz_src' => $p['file'], 'nz_lastmod' => $p['lastmod'] ?? '', 'nz_imported' => (string) time(),
		);
		$meta['nz_dg'] = !empty($p['dg']) ? wp_json_encode($p['dg'], JSON_UNESCAPED_UNICODE) : '';
		if ($p['type'] !== 'page') {
			$meta += array('nz_m' => $p['m'], 'nz_th' => $p['th'], 'nz_q' => $p['q'], 'nz_tg' => $p['tg'], 'nz_order' => (string) $p['order'],
				'nz_feed' => $p['feed'] ? wp_json_encode($p['feed'], JSON_UNESCAPED_UNICODE) : '');
			if (!get_post_meta($id, 'nz_new', true) && $p['feed']) $meta['nz_new'] = (string) (int) $p['feed']['new'];
			wp_set_object_terms($id, $p['term'], $p['type'] === 'nz_kiji' ? 'nz_kiji_cat' : 'nz_asobu_cat');
		}
		foreach ($meta as $k => $v) update_post_meta($id, $k, wp_slash($v));
		if ($p['path'] === '/') {
			update_option('show_on_front', 'page');
			update_option('page_on_front', $id);
		}
	}
	/* 前に取り込んだページで、今のサイトからなくなった（URLが変わった）ものはゴミ箱へ */
	$paths = array_column($data['pages'], 'path');
	$old = get_posts(array('post_type' => array('nz_kiji', 'nz_asobu', 'page'), 'post_status' => 'any', 'numberposts' => -1, 'meta_key' => 'nz_src', 'fields' => 'ids'));
	$gone = 0;
	foreach ($old as $oid) {
		if (get_post_meta($oid, 'nz_raw', true) === '1' && !in_array(get_post_meta($oid, 'nz_path', true), $paths, true)) { wp_trash_post($oid); $gone++; }
	}
	$shadow = nz_unshadow_pages($paths);
	update_option('nz_catalog_src', $data['catalog'], false);
	update_option('nz_tabs', isset($data['tabs']) ? $data['tabs'] : array());
	update_option('nz_fac_old', isset($data['fac']) ? $data['fac'] : array());
	delete_transient('nz_pathmap');
	delete_transient('nz_catalog');
	$GLOBALS['nz_import_result'] = array('made' => $made, 'updated' => $upd, 'trashed' => $gone, 'new' => $new, 'unshadowed' => $shadow);
	$revs = (int) $wpdb->get_var("SELECT COUNT(*) FROM {$wpdb->posts} WHERE post_type = 'revision'");
	return sprintf('完了。新しく %d 本、上書き %d 本、なくなったページ %d 本はゴミ箱へ。', $made, $upd, $gone)
		. ($shadow ? sprintf(' 記事を隠していた古いファイル %d 個を退避。', count($shadow)) : '')
		. sprintf('（メモリ 最大 %dMB／上限 %s、たまっている変更履歴 %d 件）', memory_get_peak_usage(true) / 1048576, ini_get('memory_limit'), $revs);
}

/* 記事として取り込んだURLと同じ名前の .html が nz-static に残っていると、.htaccess がそちらを先に出してしまい、
   記事を何度取り込んでも本番が古いまま止まる（2026-12-13、大学別15本がファイル扱い→記事扱いに変わったときに起きた）。
   そういうファイルは消さずに nz-static-shadowed/ へ移す（戻すときはそこから移し戻す） */
function nz_unshadow_pages($paths) {
	$moved = array();
	$bak = WP_CONTENT_DIR . '/nz-static-shadowed';
	foreach ($paths as $path) {
		$rel = trim((string) $path, '/');
		if ($rel === '' || strpos($rel, '..') !== false) continue;
		foreach (array($rel . '.html', $rel . '/index.html') as $f) {
			$src = NZ_STATIC_DIR . '/' . $f;
			if (!is_file($src)) continue;
			$dst = $bak . '/' . $f;
			wp_mkdir_p(dirname($dst));
			if (is_file($dst)) $dst .= '.' . time();
			if (@rename($src, $dst)) $moved[] = $f;
		}
	}
	return $moved;
}

/* 2) ファイル */
add_action('wp_ajax_nz_import_static', function () {
	if (!current_user_can('manage_options') || !check_ajax_referer('nz_import', '_wpnonce', false)) wp_send_json_error('権限がありません');
	@set_time_limit(90);
	wp_send_json_success(nz_import_static_chunk(nz_data('static'), max(0, (int) ($_POST['from'] ?? 0))));
});

/* ファイルを from 番目から、15秒か6MBぶん置く。最後まで行ったら .htaccess を書く */
function nz_import_static_chunk($st, $i) {
	$files = $st['files'];
	$total = count($files);
	$t0 = microtime(true); $bytes = 0; $err = 0; $bad = array();
	while ($i < $total && microtime(true) - $t0 < 15 && $bytes < 6e6) {
		$f = $files[$i][0]; $size = (int) $files[$i][1]; $sum = isset($files[$i][2]) ? $files[$i][2] : '';
		$dest = NZ_STATIC_DIR . '/' . $f;
		$same = is_file($dest) && filesize($dest) === $size && (!$sum || substr(sha1_file($dest), 0, 12) === $sum);
		if (!$same) {
			$body = nz_fetch_static($st, $f);
			if ($body === null) { $err++; $bad[] = $f; }
			else {
				wp_mkdir_p(dirname($dest));
				file_put_contents($dest, $body);
				$bytes += strlen($body);
			}
		}
		$i++;
	}
	update_option('nz_static_done', $i, false);
	update_option('nz_static_ref', $st['ref'], false);
	$msg = '';
	if ($i >= $total) {
		nz_patch_static();
		$msg = nz_write_htaccess();
	}
	return array('next' => $i, 'total' => $total, 'err' => $err, 'bad' => $bad, 'msg' => $msg);
}

function nz_fetch_static($st, $f) {
	/* 試験用：wp-config.php に NZ_STATIC_SRC（リポジトリのフォルダ）があれば、そこから写す */
	if (defined('NZ_STATIC_SRC')) {
		$src = NZ_STATIC_SRC . '/' . $f;
		return is_file($src) ? file_get_contents($src) : null;
	}
	$url = 'https://raw.githubusercontent.com/' . $st['repo'] . '/' . $st['ref'] . '/' . implode('/', array_map('rawurlencode', explode('/', $f)));
	$r = wp_remote_get($url, array('timeout' => 20));
	if (is_wp_error($r) || wp_remote_retrieve_response_code($r) !== 200) return null;
	return wp_remote_retrieve_body($r);
}

/* トップの特集カードを、WordPressの記事から作った一覧（/catalog.js の NZ_F）で出すように */
function nz_patch_static() {
	$f = NZ_STATIC_DIR . '/home.js';
	if (!is_file($f)) return;
	$s = file_get_contents($f);
	if (strpos($s, 'window.NZ_F||') === false) {
		$s = preg_replace('/var F=\{/', 'var F=window.NZ_F||{', $s, 1);
		file_put_contents($f, $s);
	}
}

/* 置いたファイルを、今と同じURL（/og/... /kw/... /kekka/hou など）で出す設定 */
function nz_write_htaccess() {
	$ht = ABSPATH . '.htaccess';
	$dir = NZ_STATIC_DIR;
	$rel = ltrim(str_replace(wp_normalize_path(ABSPATH), '', wp_normalize_path($dir)), '/');
	$block = array(
		'# BEGIN nennai-zemi',
		'<IfModule mod_rewrite.c>',
		'RewriteEngine On',
		'RewriteRule ^wp-content/nz-static/ - [L]',
		'RewriteCond %{REQUEST_URI} !^/wp-',
		'RewriteCond ' . $dir . '/$1 -f',
		'RewriteRule ^(.+)$ ' . $rel . '/$1 [L]',
		'RewriteCond %{REQUEST_URI} !^/wp-',
		'RewriteCond ' . $dir . '/$1.html -f',
		'RewriteRule ^(.+?)/?$ ' . $rel . '/$1.html [L]',
		'RewriteCond %{REQUEST_URI} !^/wp-',
		'RewriteCond ' . $dir . '/$1index.html -f',
		'RewriteRule ^(.+/)$ ' . $rel . '/$1index.html [L]',
		'RewriteCond %{REQUEST_URI} !^/wp-',
		'RewriteCond ' . $dir . '/$1/index.html -f',
		'RewriteRule ^(.+[^/])$ %{REQUEST_URI}/ [R=301,L]',
		'</IfModule>',
		'<IfModule mod_expires.c>',
		'ExpiresActive On',
		'ExpiresByType image/jpeg "access plus 30 days"',
		'ExpiresByType image/png "access plus 30 days"',
		'ExpiresByType image/webp "access plus 30 days"',
		'</IfModule>',
		'# END nennai-zemi',
	);
	$cur = is_file($ht) ? file_get_contents($ht) : '';
	$cur = preg_replace('/# BEGIN nennai-zemi.*?# END nennai-zemi\s*/s', '', $cur);
	/* WordPressの設定より前に置く（先に「ファイルがあればそれを出す」を判定するため） */
	$ok = @file_put_contents($ht, implode("\n", $block) . "\n\n" . $cur);
	return $ok ? '.htaccess を書きました。' : '.htaccess を書けませんでした（権限）。';
}
