<?php
/* 自動公開：GitHub Actions（.github/workflows/wp-deploy.yml）から呼ばれて、取り込みを自分で実行する入口。
   MacのChromeで管理画面を開かなくても、main に入った記事が本番に出る。

   POST /nz-deploy（または /wp-json/nz/v1/deploy）  ヘッダー X-NZ-Key: <合言葉>  本文 JSON {"step": ..., "ref": ...}
     status   … 今の状態（テーマのコードの指紋、最後に公開した版）
     prepare  … GitHub の wp-deploy ブランチの先頭（ref）から取り込みデータを取ってきて確かめる。消えるページを数える
     theme    … テーマのコードを、その ref の wordpress/dist/nennai-zemi.zip で入れ直す
     static   … 画像・CSS・JSなどを from 番目から置く（「ファイルを取り込む」と同じ）
     pages    … ページを取り込む（「ページを取り込む」と同じ）。消えるページがあれば allow_delete がない限り止める

   守っていること
   - 合言葉は管理画面で作り、ハッシュだけを保存する。間違いが続いたら1時間しめ出す。
   - 受けつける ref は、GitHub の wp-deploy ブランチの「今の先頭」だけ（合言葉が漏れても、リポジトリにないものは入らない）。
   - データが壊れている・ページ数が急に減った・ファイルの取得に失敗した、のどれでも、ページの差し替えまで進まない。
   - 取り込み以外のこと（記事の編集、ユーザー、設定）はできない。 */
if (!defined('ABSPATH')) exit;

define('NZ_REPO', 'gekidansuigunsen-dot/nennai-zemi');
define('NZ_DEPLOY_BRANCH', 'wp-deploy');
define('NZ_DEPLOY_DIR', WP_CONTENT_DIR . '/nz-deploy');

add_action('rest_api_init', function () {
	register_rest_route('nz/v1', '/deploy', array(
		'methods' => 'POST',
		'callback' => 'nz_deploy_handle',
		'permission_callback' => 'nz_deploy_auth',
	));
});

/* 同じ入口を /nz-deploy でも受ける。スターサーバーの「国外IPアクセス制限」は /wp-json/ を海外から閉じていて、
   GitHub Actions（海外）からは届かないため。守りは下の合言葉と、間違いが続いたときのしめ出し */
add_action('init', function () {
	$path = parse_url(isset($_SERVER['REQUEST_URI']) ? $_SERVER['REQUEST_URI'] : '', PHP_URL_PATH);
	if (rtrim((string) $path, '/') !== '/nz-deploy') return;
	nocache_headers();
	header('X-Robots-Tag: noindex');
	if ($_SERVER['REQUEST_METHOD'] !== 'POST') { status_header(405); exit; }
	/* この入口は init の優先度0で動くので、記事の種類（nz_kiji_cat など）がまだ登録されていない。
	   登録前に wp_set_object_terms を呼ぶと黙って失敗し、新しい記事が種類なし（＝教養の扉あつかい）になるので、先に登録する */
	if (!taxonomy_exists('nz_kiji_cat') && function_exists('nz_register_types')) nz_register_types();
	$req = new WP_REST_Request('POST', '/nz/v1/deploy');
	$req->set_header('content-type', 'application/json');
	$req->set_header('x-nz-key', isset($_SERVER['HTTP_X_NZ_KEY']) ? (string) $_SERVER['HTTP_X_NZ_KEY'] : '');
	$req->set_body((string) file_get_contents('php://input'));
	$ok = nz_deploy_auth($req);
	if (is_wp_error($ok)) {
		$d = $ok->get_error_data();
		$res = new WP_REST_Response(array('code' => $ok->get_error_code(), 'message' => $ok->get_error_message()), isset($d['status']) ? $d['status'] : 403);
	} else {
		$res = nz_deploy_handle($req);
	}
	status_header($res->get_status());
	header('Content-Type: application/json; charset=utf-8');
	echo wp_json_encode($res->get_data(), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
	exit;
}, 0);

function nz_deploy_auth(WP_REST_Request $req) {
	$hash = (string) get_option('nz_deploy_keyhash', '');
	if ($hash === '') return new WP_Error('nz_off', '自動公開の合言葉がまだ作られていません', array('status' => 403));
	$fails = (int) get_transient('nz_deploy_fails');
	if ($fails >= 10) return new WP_Error('nz_locked', '合言葉の間違いが続いたので、1時間止めています', array('status' => 429));
	$key = (string) $req->get_header('x-nz-key');
	if ($key !== '' && hash_equals($hash, hash('sha256', $key))) return true;
	set_transient('nz_deploy_fails', $fails + 1, HOUR_IN_SECONDS);
	return new WP_Error('nz_auth', '合言葉が違います', array('status' => 403));
}

function nz_deploy_err($msg, $status = 400, $extra = array()) {
	return new WP_REST_Response(array('ok' => false, 'error' => $msg) + $extra, $status);
}
function nz_deploy_ok($data) {
	$r = new WP_REST_Response(array('ok' => true) + $data, 200);
	$r->header('Cache-Control', 'no-store');
	return $r;
}

function nz_deploy_handle(WP_REST_Request $req) {
	@set_time_limit(120);
	nocache_headers();
	/* 「重大なエラー」で止まったとき、GitHub の記録に本当の理由を残す（合言葉を通った呼び出しにだけ返る。サーバーのフォルダ名は出さない） */
	add_filter('wp_php_error_message', function ($message, $error) {
		$why = strtok((string) $error['message'], "\n") . '（' . basename((string) $error['file']) . ':' . (int) $error['line'] . '）';
		return str_replace(array(ABSPATH, dirname(untrailingslashit(ABSPATH)) . '/'), '', $why);
	}, 10, 2);
	$step = (string) $req->get_param('step');
	$ref = strtolower((string) $req->get_param('ref'));
	if ($step === 'status') return nz_deploy_ok(nz_deploy_status());
	if (!preg_match('/^[0-9a-f]{40}$/', $ref)) return nz_deploy_err('ref がコミットの形ではありません');

	if ($step === 'prepare') return nz_deploy_prepare($ref);

	/* ここから先は、prepare を通った同じ ref だけ */
	if (get_option('nz_deploy_prepared') !== $ref) return nz_deploy_err('先に prepare してください', 409);
	$dir = NZ_DEPLOY_DIR . '/incoming';
	if ($step === 'theme') return nz_deploy_theme($ref, (string) $req->get_param('code'), (bool) $req->get_param('force'));
	if ($step === 'static') {
		$st = json_decode((string) @file_get_contents($dir . '/static.json'), true);
		if (!is_array($st)) return nz_deploy_err('static.json が読めません', 500);
		return nz_deploy_ok(nz_import_static_chunk($st, max(0, (int) $req->get_param('from'))));
	}
	if ($step === 'pages') {
		$plan = get_option('nz_deploy_plan', array());
		if (!empty($plan['gone']) && !$req->get_param('allow_delete')) {
			return nz_deploy_err('消えるページがあるので止めました', 409, array('gone' => $plan['gone']));
		}
		$st = get_option('nz_static_ref');
		$sj = json_decode((string) @file_get_contents($dir . '/static.json'), true);
		if (!$sj || $st !== $sj['ref'] || (int) get_option('nz_static_done') < count($sj['files'])) {
			return nz_deploy_err('ファイルの取り込みが終わっていないので、ページは差し替えません', 409);
		}
		$data = json_decode((string) @file_get_contents($dir . '/pages.json'), true);
		if (!is_array($data) || empty($data['pages'])) return nz_deploy_err('pages.json が読めません', 500);
		$msg = nz_import_pages($data);
		$res = isset($GLOBALS['nz_import_result']) ? $GLOBALS['nz_import_result'] : array();
		/* 管理画面の「サイトの取り込み」とサイトマップも、この版のデータを使うように */
		wp_mkdir_p(WP_CONTENT_DIR . '/nz-data');
		foreach (array('pages', 'static', 'sitemap-extra') as $n) {
			if (is_file("$dir/$n.json")) copy("$dir/$n.json", WP_CONTENT_DIR . "/nz-data/$n.json");
		}
		update_option('nz_deploy_ref', $ref, false);
		update_option('nz_deploy_at', time(), false);
		delete_option('nz_deploy_prepared');
		return nz_deploy_ok(array('msg' => $msg) + $res);
	}
	return nz_deploy_err('step が違います');
}

/* テーマのコードの指紋（data/ を除く全ファイル）。GitHub Actions 側も同じ計算をして比べる */
function nz_theme_code_hash($dir = null) {
	$dir = $dir ? $dir : NZ_DIR;
	$base = strlen(wp_normalize_path($dir)) + 1;
	$list = array();
	$it = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($dir, FilesystemIterator::SKIP_DOTS));
	foreach ($it as $f) {
		if (!$f->isFile()) continue;
		$rel = substr(wp_normalize_path($f->getPathname()), $base);
		if (strpos($rel, 'data/') === 0) continue;
		$list[$rel] = sha1_file($f->getPathname());
	}
	ksort($list, SORT_STRING);
	$s = '';
	foreach ($list as $rel => $h) $s .= $rel . "\0" . $h . "\n";
	return sha1($s);
}

function nz_deploy_status() {
	$code = nz_theme_code_hash();
	return array(
		'code' => $code,
		/* 最後に自動公開（または合言葉づくり）のときに入っていたテーマのコード。今と違えば、だれかが手で入れ直した */
		'baseline' => (string) get_option('nz_deploy_code', ''),
		'deployed' => (string) get_option('nz_deploy_ref', ''),
		'deployed_at' => (int) get_option('nz_deploy_at', 0),
		'static_ref' => (string) get_option('nz_static_ref', ''),
		'wp' => get_bloginfo('version'),
		'php' => PHP_VERSION,
	);
}

/* GitHub の wp-deploy ブランチの今の先頭（API の回数制限がない git の入口で見る） */
function nz_deploy_branch_head() {
	$r = wp_remote_get('https://github.com/' . NZ_REPO . '.git/info/refs?service=git-upload-pack', array('timeout' => 20, 'headers' => array('User-Agent' => 'git/2.0')));
	if (is_wp_error($r) || wp_remote_retrieve_response_code($r) !== 200) return null;
	if (!preg_match('#([0-9a-f]{40}) refs/heads/' . preg_quote(NZ_DEPLOY_BRANCH, '#') . '\b#', wp_remote_retrieve_body($r), $m)) return null;
	return $m[1];
}

function nz_deploy_raw($ref, $path) {
	$r = wp_remote_get('https://raw.githubusercontent.com/' . NZ_REPO . '/' . $ref . '/' . $path, array('timeout' => 60));
	if (is_wp_error($r) || wp_remote_retrieve_response_code($r) !== 200) return null;
	return wp_remote_retrieve_body($r);
}

function nz_deploy_prepare($ref) {
	/* 同時に2つ走らないことは、GitHub Actions 側の concurrency で守る */
	$head = nz_deploy_branch_head();
	if (!$head) return nz_deploy_err('GitHub のブランチを確かめられませんでした', 502);
	if ($head !== $ref) return nz_deploy_err('ref が wp-deploy ブランチの先頭ではありません', 409, array('head' => $head));

	$got = array(); $data = array();
	foreach (array('pages', 'static', 'sitemap-extra') as $n) {
		$b = nz_deploy_raw($ref, 'wordpress/nennai-zemi/data/' . $n . '.json');
		$j = $b === null ? null : json_decode($b, true);
		if (!is_array($j)) return nz_deploy_err($n . '.json を取ってこられないか、壊れています', 502);
		$got[$n] = $b;
		$data[$n] = $j;
	}
	if (empty($data['pages']['pages']) || empty($data['static']['files']) || $data['static']['repo'] !== NZ_REPO) return nz_deploy_err('データの中身が足りません', 422);

	/* 今あるページと比べる：消えるもの、新しく増えるもの */
	$paths = array_column($data['pages']['pages'], 'path');
	$old = get_posts(array('post_type' => array('nz_kiji', 'nz_asobu', 'page'), 'post_status' => 'any', 'numberposts' => -1, 'meta_key' => 'nz_raw', 'meta_value' => '1', 'fields' => 'ids'));
	$have = array();
	foreach ($old as $oid) { if (get_post_status($oid) !== 'trash') $have[] = (string) get_post_meta($oid, 'nz_path', true); }
	$gone = array_values(array_diff($have, $paths));
	$new = array_values(array_diff($paths, $have));
	if (count($have) > 10 && count($paths) < count($have) * 0.8) return nz_deploy_err('ページ数が急に減っています（' . count($have) . ' → ' . count($paths) . '）。止めました', 422);

	$dir = NZ_DEPLOY_DIR . '/incoming';
	wp_mkdir_p($dir);
	@file_put_contents(NZ_DEPLOY_DIR . '/.htaccess', "Require all denied\nDeny from all\n");
	@file_put_contents(NZ_DEPLOY_DIR . '/index.php', "<?php // silence\n");
	foreach ($got as $n => $b) {
		if (@file_put_contents("$dir/$n.json", $b) === false) return nz_deploy_err('データを保存できませんでした', 500);
	}
	update_option('nz_deploy_prepared', $ref, false);
	update_option('nz_deploy_plan', array('gone' => $gone, 'new' => $new), false);
	$st = $data['static'];
	$done = get_option('nz_static_ref') === $st['ref'] ? (int) get_option('nz_static_done', 0) : 0;
	return nz_deploy_ok(array('pages' => count($paths), 'files' => count($st['files']), 'static_ref' => $st['ref'], 'static_done' => $done, 'gone' => $gone, 'new' => $new));
}

/* テーマを入れ直す。だれかが手で入れたテーマ（指紋が前回と違う）は、force がない限り上書きしない */
function nz_deploy_theme($ref, $expect, $force) {
	$cur = nz_theme_code_hash();
	if ($expect && $cur === $expect) {
		/* 管理画面から同じコードを入れた場合も、これを次の比べる基準にする */
		update_option('nz_deploy_code', $cur, false);
		return nz_deploy_ok(array('msg' => '同じコードなので入れ直しません', 'code' => $cur, 'skipped' => true));
	}
	$base = (string) get_option('nz_deploy_code', '');
	if (!$force && $base !== $cur) {
		return nz_deploy_err('本番のテーマが手で入れ直されています。上書きせずに止めました', 409, array('code' => $cur, 'baseline' => $base));
	}
	require_once ABSPATH . 'wp-admin/includes/file.php';
	require_once ABSPATH . 'wp-admin/includes/misc.php';
	require_once ABSPATH . 'wp-admin/includes/theme.php';
	require_once ABSPATH . 'wp-admin/includes/class-wp-upgrader.php';
	if (!WP_Filesystem()) return nz_deploy_err('サーバーのファイルに書きこめません（FS_METHOD）', 500);
	$zip = wp_tempnam('nennai-zemi.zip');
	$body = nz_deploy_raw($ref, 'wordpress/dist/nennai-zemi.zip');
	if ($body === null || strlen($body) < 1000) { @unlink($zip); return nz_deploy_err('テーマのzipを取ってこられませんでした', 502); }
	file_put_contents($zip, $body);
	$up = new Theme_Upgrader(new Automatic_Upgrader_Skin());
	$ok = $up->install($zip, array('overwrite_package' => true, 'clear_update_cache' => true));
	@unlink($zip);
	if (!$ok || is_wp_error($ok)) {
		return nz_deploy_err('テーマを入れられませんでした：' . (is_wp_error($ok) ? $ok->get_error_message() : implode(' / ', (array) $up->skin->get_upgrade_messages())), 500);
	}
	clearstatcache();
	$now = nz_theme_code_hash(get_theme_root() . '/nennai-zemi');
	update_option('nz_deploy_code', $now, false);
	if ($expect && $now !== $expect) return nz_deploy_err('入れたテーマの指紋が合いません', 500, array('code' => $now, 'expect' => $expect));
	return nz_deploy_ok(array('msg' => 'テーマを入れ直しました', 'code' => $now));
}

/* 管理画面「サイトの取り込み」の下に出す、合言葉づくり */
add_action('admin_post_nz_deploy_key', function () {
	if (!current_user_can('manage_options') || !check_admin_referer('nz_deploy_key')) wp_die('no');
	$key = wp_generate_password(48, false, false);
	update_option('nz_deploy_keyhash', hash('sha256', $key), false);
	update_option('nz_deploy_code', nz_theme_code_hash(), false);
	delete_transient('nz_deploy_fails');
	/* 作った合言葉は、この直後の1回だけ画面に出す（保存はハッシュだけ） */
	set_transient('nz_deploy_newkey_' . get_current_user_id(), $key, 10 * MINUTE_IN_SECONDS);
	wp_safe_redirect(admin_url('admin.php?page=nz-import#nz-deploy'));
	exit;
});

add_action('admin_post_nz_deploy_off', function () {
	if (!current_user_can('manage_options') || !check_admin_referer('nz_deploy_off')) wp_die('no');
	delete_option('nz_deploy_keyhash');
	wp_safe_redirect(admin_url('admin.php?page=nz-import#nz-deploy'));
	exit;
});

function nz_deploy_admin_section() {
	$uid = get_current_user_id();
	$key = get_transient('nz_deploy_newkey_' . $uid);
	if ($key) delete_transient('nz_deploy_newkey_' . $uid);
	$on = (bool) get_option('nz_deploy_keyhash');
	$at = (int) get_option('nz_deploy_at', 0);
	?>
	<h2 id="nz-deploy">5. 自動公開（GitHub から）</h2>
	<p>main に記事が入ると、GitHub が自動でこの「取り込み」を実行します。そのための合言葉です。
	<?php echo $on ? '<strong>設定済み</strong>' : '<strong>まだです</strong>'; ?>
	<?php if ($at) echo '／最後の自動公開：' . esc_html(wp_date('Y-m-d H:i', $at)) . '（' . esc_html(substr((string) get_option('nz_deploy_ref'), 0, 7)) . '）'; ?></p>
	<?php if ($key) : ?>
	<div style="background:#fff;border:2px solid #2271b1;padding:12px 16px;max-width:640px">
	<p><strong>新しい合言葉です。この画面でしか見られません。</strong>下の文字列をコピーして、GitHub の Secrets に <code>NZ_DEPLOY_KEY</code> という名前で貼ってください。</p>
	<p><input type="text" readonly value="<?php echo esc_attr($key); ?>" style="width:100%;font-family:monospace" onclick="this.select()" id="nz-newkey">
	<button type="button" class="button button-primary" onclick="var i=document.getElementById('nz-newkey');i.select();navigator.clipboard&&navigator.clipboard.writeText(i.value);this.textContent='コピーしました'">コピー</button></p>
	<p><a href="https://github.com/<?php echo esc_attr(NZ_REPO); ?>/settings/secrets/actions/new" target="_blank" rel="noopener">GitHub の Secrets を開く</a></p>
	</div>
	<?php endif; ?>
	<form method="post" action="<?php echo esc_url(admin_url('admin-post.php')); ?>" style="display:inline"><input type="hidden" name="action" value="nz_deploy_key"><?php wp_nonce_field('nz_deploy_key'); ?>
	<button class="button"><?php echo $on ? '合言葉を作り直す' : '合言葉を作る'; ?></button></form>
	<?php if ($on) : ?>
	<form method="post" action="<?php echo esc_url(admin_url('admin-post.php')); ?>" style="display:inline"><input type="hidden" name="action" value="nz_deploy_off"><?php wp_nonce_field('nz_deploy_off'); ?>
	<button class="button">自動公開を止める</button></form>
	<?php endif;
}
