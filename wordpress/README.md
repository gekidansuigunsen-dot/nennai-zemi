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
