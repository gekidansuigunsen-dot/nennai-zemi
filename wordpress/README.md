# WordPress版（ロリポップ）

`nennai-zemi/` は WordPress のテーマ。管理画面で「記事」と「遊ぶ」を別々に追加・更新できる。
取り込んだページ（今のサイトの43ページ）は、今のHTMLをそのまま出すので見た目は変わらない。
新しく管理画面で書いた記事は `templates/article.php` のひな形（評定平均の記事の見た目）で出る。

## 入れ方
1. `python3 wordpress/build.py` で `nennai-zemi/data/` を作り直す（mainに新しいページが入ったら毎回）
2. `nennai-zemi/` をzipにして、WordPressの「外観 → テーマ → 新規追加 → テーマのアップロード」から入れて有効化
3. 管理画面の「サイトの取り込み」で「ページを取り込む」→「ファイルを取り込む」
   （ファイルは GitHub の公開リポジトリの同じコミットから wp-content/nz-static/ に置き、.htaccess で今と同じURLで出す）
4. 「設定 → パーマリンク」で一度「変更を保存」（WordPress側の .htaccess を書かせる）

## 仕組み
- URLは投稿ごとの `nz_path`（/giho/logic など）。`inc/router.php` が URL → 投稿 を引く。
- `/catalog.js` は投稿から作る（トップ・次に読む・辞典が使う一覧 NZ と、トップの特集カード NZ_F）。
- `/api/hit` `/api/popular` `/api/note` `/api/stats` は `inc/api.php`（Cloudflare版の functions/api を移したもの、表は wp_nz_views など）。
- 新しい記事の表紙は `/og/cover/wp-<ID>.jpg` → アイキャッチ画像へ転送。

## 自動公開（MacなしでOK、2026-12 から）
- main に push されると `.github/workflows/wp-deploy.yml`（Actions「WordPressに公開」）が動く。
  `wp-deploy` ブランチに main を取りこみ、`build.py` と zip を作り直して push し、WordPress の入口
  `POST /nz-deploy`（`inc/deploy.php`。スターサーバーの国外IP制限で /wp-json/ は海外から届かないため）を呼ぶ。順番は prepare → theme（コードが変わったときだけ）→ static → pages → 本番URLの確認。
- 合言葉は管理画面「サイトの取り込み」の 5. で作り、GitHub の Secrets `NZ_DEPLOY_KEY` に貼る。WordPress 側はハッシュだけ持つ。
- 入口が受けつけるのは `wp-deploy` ブランチの今の先頭だけ。消えるページがあれば止まる（Actions を手で実行し allow_delete にチェックで進む）。
- 本番のテーマが手で入れ直されていたら、テーマは上書きせずに止まる（force_theme で上書き）。
- テーマ（wordpress/）を変えたら、そのブランチ名を Actions の手動実行の theme_branch に入れる。
- 取り込みデータは `wp-content/nz-data/` に置かれ、テーマの `data/` より新しければそちらを使う。
