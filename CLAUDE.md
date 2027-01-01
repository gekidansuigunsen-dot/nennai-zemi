# 引き継ぎ資料：「年内入試攻略まるごとゼミ」の記事づくり

> 記事を書く Claude 向けの引き継ぎです。**2026年12月10日（日本時間）時点**のリポジトリと本番の作りに合わせて書き直しました。前の版（11月28日）は静的サイト時代のもので、いまは**半分以上が違います**。前の版の手順では動きません。
> 依頼主は **RYO さん**（サイトの運営者）。やりとりは**日本語**で。

---

## 0. 最初に読むこと（ここだけは必ず）

1. サイトは **https://nennainyushi.com** 。年内入試（総合型選抜・学校推薦型選抜）の受験生と保護者向けのポータルです。旧アドレス nennai-zemi.pages.dev は 301 で転送されるだけです。
2. **本番は WordPress です（2026-12-09 から）。** レンタルサーバー（スターサーバー）の WordPress が表示していて、前段に Cloudflare（DNS とキャッシュ）がいます。
3. **GitHub の main に push しても、本番には出ません。** 記事の元になる HTML は今もリポジトリ `gekidansuigunsen-dot/nennai-zemi` にあり、main に入ったものを、別の担当（プロジェクトの「サイトをWordPressに移す」スレッド）が WordPress に取り込んではじめて公開されます。取り込みには RYO さんの Mac の Chrome でのログイン操作が要るので、**あなたは本番に直接出せません**。
4. だから、あなたのゴールは「**公開できる状態のブランチ（または PR）とプレビューURL**を RYO さんに渡すこと」です。main に直接 push しないでください。WordPress の管理画面にもログインしようとしないでください（パスワードは RYO さんだけが持っています）。
5. 名乗りは必ず「**総合型選抜9年選手**」。「9年選手」だけは不可です。
6. RYO さんは iPhone の Claude アプリで確認します。**スマホ幅（390px）で横にはみ出さない**こと、文字がくっきり読めることを毎回確かめてください。

### あなたが使える道は3つ（自分がどれかを最初に確かめる）

| あなたの環境 | やること |
|---|---|
| **A. リポジトリを触れる**（Claude Code など） | 第5章の手順で、ブランチに記事ページを作り、PR を出し、プレビューURL を RYO さんに渡す。いちばん速い道。 |
| **B. リポジトリを触れない**（ふつうのチャット） | 第6章の形式で**原稿（Markdown）**を作って RYO さんに渡す。サイトへの組み込みはプロジェクト側の Claude がやります。 |
| **C. RYO さんが自分で WordPress に書く** | 管理画面の「記事 → 記事を書く」。第7章。デザインは共通のひな形になります。 |

迷ったら **A か B**。いまのサイトの記事は1本ずつデザインを作り込んでいるので、C のひな形は見た目が簡素になります。

---

## 1. サイトの概要

| 項目 | 内容 |
|---|---|
| サイト名 | 総合型選抜9年選手運営の「年内入試攻略まるごとゼミ」 |
| URL | https://nennainyushi.com |
| 読者 | 年内入試を受ける高校生（主に高2〜高3）と保護者 |
| リード文（RYO さん作・原文のまま） | 「年内入試（総合型選抜・公募推薦など）に関するアレやコレ、ここに全部あります。年内入試のポータルサイトです。ここが攻略の近道です。」 |
| 本番 | WordPress（スターサーバー）＋ Cloudflare。自作テーマが、リポジトリの HTML をそのまま出す |
| 元のファイル | GitHub 公開リポジトリ https://github.com/gekidansuigunsen-dot/nennai-zemi （main）。**公開リポジトリなので秘密の値は絶対に書かない** |
| プレビュー | ブランチに push すると Cloudflare Pages が `https://<ブランチ名の/を-にしたもの>.nennai-zemi.pages.dev` を作る（例：`claude/abc` → `https://claude-abc.nennai-zemi.pages.dev`）。これが RYO さんに見せる確認用URL |
| URL の形 | `.html` を省いた形（`column/juku.html` → `/column/juku`） |

### 運営者（RYO さん）のプロフィール

- 表示名：**総合型選抜9年選手**（必ずこの表記）
- 経歴：総合型選抜専門塾のトップ講師として8年勤務
- 実績：1,000人以上の授業を行い、合格をサポート
- 専門：年内入試全般
- ひとこと（原文どおり）：「総合型選抜がAO入試と呼ばれていた時代からの老害。」
- 「9年選手」と「8年勤務」の並び、アイコンの画像は RYO さん確認済み。指摘し直さないでください。
- 「**合格率100%**」と書くときは、必ず「**27年度入試・担当5名**」という条件を小さく添える（RYO さんの言葉：「2022年から毎年全員第一志望に合格させてます」）。

### リンク

| 用途 | URL |
|---|---|
| 公式LINE（無料の「攻略の手引き」受け取り・お問い合わせ） | https://lin.ee/QtevyPN |
| 40分無料Zoom相談の予約ページ | https://nennainyushi.com/soudan （サイト内リンクは `/soudan`） |
| 攻略の手引きの説明 | `/tebiki` 、手引きの本棚 `/hondana/` |
| 運営者情報 / プライバシーポリシー | `/about` / `/privacy` |
| note | https://note.com/sougougataao |
| X | https://x.com/ningentoha0724 |
| Threads | https://www.threads.com/@sougougatao |

### 記事から誘導する先（決まりごと）

- **対策系の記事**（志望理由書・面接・小論文・評定・考える技術・教養の扉・時事など）→ **無料特典「攻略の手引き」（LINE）**
- **学部・大学紹介系のページ** → **40分無料Zoom相談（`/soudan`）**

---

## 2. サイトの形（いまの地図）

### トップ（アプリ型・下に浮かぶタブ）

タブはそれぞれ普通の URL を持っています。

| タブ | URL | 中身 |
|---|---|---|
| ホーム | `/` | 目的から読む・今日の言葉・学部・志望校・新着などの横の棚、目玉タイル4枚（診断・辞典・教養の扉・学部別） |
| 記事 | `/kiji` （絞り込み `/kiji?c=gokui` `giho` `jiji` `column` など） | 大きなアイキャッチの1列フィード、「新着記事」の棚、大学別の棚 |
| 遊ぶ | `/asobu` | 学部別の攻略法・キーワード辞典・学部診断の入口（旧名「学部別攻略法」） |
| 無料特典 | `/tokuten` | 豪華3つの特典、LINE |
| 診断 | `/shindan-annai` | 診断の入口（診断そのものは `/shindan`） |

PC（幅1024px以上）ではタブが左に出ます。タブバーは全ページに `tabbar.js` で出ます。

### 記事の分類と置き場所

| 分類（記事タブのチップ） | `c` の値 | フォルダ | 例 |
|---|---|---|---|
| 極意 | `gokui` | `gokui/` | `/gokui/shibou` 志望理由書の極意 |
| 考具（思考の武器庫） | `giho` | `giho/` | `/giho/logic` `/giho/hyotei` `/giho/dokusho` `/giho/interview` `/giho/presentation` `/giho/kincho` |
| 時事 | `jiji` | `jiji/` | 入口 `/jiji/`、`/jiji/ai` `/jiji/sensou` `/jiji/kiko` `/jiji/gender` `/jiji/jinko` `/jiji/kodomo` |
| **教養の扉**（旧名「コラム」。**URL とスラッグは `column` のまま**） | `column` | `column/` | `/column/juku` `/column/hiphop` `/column/kodo` `/column/atarashii` `/column/oya` `/column/ai` `/column/libertarian` ほか、`/calendar` |
| 学部別（遊ぶタブ） | `gakubu` | `gakubu/` | `/gakubu/keizai` ほか26学部、一覧 `/gakubu/` |
| 大学別 | — | `daigaku/` | `/daigaku/keio-hou-fit` ほか約30本。**専用の生成スクリプトで作る**（プロジェクト側）。あなたは原稿で渡す |
| 柱のページ（SEO） | — | ルート | `/sogo` 総合型選抜とは、`/suisen` 学校推薦型選抜とは、`/shiteiko` 指定校推薦と公募推薦の違い |
| キーワード辞典 | — | `kw/` | 1007語・25分野。1語1ページ `/kw/t/<番号>`、分野ページ `/kw/<分野>` |

### まだ無いもの（書く候補）

- **小論文の極意・面接の極意**：RYO さんが「まだ」と**保留中**。頼まれるまで作らない。
- 時事の新しい号、考具の新しい技法、教養の扉の新しいテーマ：**テーマは RYO さんに確認してから**。勝手に大量に作らない。
- 大学別・学部別の追加：プロジェクト側で進行中のものがあるので、作る前に RYO さんに確認。

---

## 3. 文章のトーンと書き方

新しく書くときは、**同じ分類の既存ページを1本読んで声を合わせる**のがいちばん確実です。

### 共通のルール

- 読み手は高校生。むずかしい言葉は、その場で言い換える。
- **一文を短く**。言い切る。「〜と言われています」でぼかさない。
- 見出しは「〇〇を、やめる。」「〇〇は『××』じゃない。」のように、**よくある思い込みをひっくり返す形**がこのサイトの型。
- 冒頭はありがちな失敗や身近な場面から入る。最後は短くまとめ、読者への問いかけで終わる。
- **事実には出典**（大学の公式資料、文部科学省、論文、報道）。ページの最後に出典一覧をリンク付きで。
- 日付が関わる話は「2026年12月10日時点」のように**時点を書く**。
- 大学が公表していない数字や指導上の目安は、**事実と分けて書く**。
- 嘘・脚色・誇張した合格実績は書かない。合格者の名前は伏せる。
- 「AIが書いたような文章」は嫌われる。要素を並べただけの箇条書き、「〜しましょう！」の連発、「いかがでしたか」などは避ける。
- RYO さんの考え方の芯：型に流し込まず、嘘をつかず、**あなたという素材の味で勝負する**。大学ごとに理由は違う（マッチング入試）。書く＝考える。AIは「面接官役」に使う。

### 分類ごとの声

| 分類 | 文体 | 特徴 |
|---|---|---|
| 極意（`gokui/`） | です・ます | RYO さん本人の語り。素材は **RYO さんの note**。強い比喩（「機内食みたいな志望理由書」）、手を動かす仕掛け（チェックリスト・宿題・AIへのプロンプト例）。最後に「この章のもとになったnote」 |
| 考具（`giho/`） | です・ます | 技法を①〜⑦の番号で並べる。大学の学習ガイドや研究を根拠に。最後にチェックリストと出典 |
| 時事（`jiji/`） | 短い言い切り、図解中心 | 「〇〇編」。ニュースを6本前後、①〜⑥で図解し、最後に面接・小論文で使える問い。入口 `/jiji/` の一覧にも足す |
| 教養の扉（`column/`） | です・ます | 学問や社会の入門を、高校生が面接・小論文で使える教養として。表紙に資料や問いを置く（例 `/column/libertarian` `/column/kodo`）。読了時間「約18分」級の読み物も多い |
| 学部別（`gakubu/`） | 「君」と呼びかける | 「〇〇学は『××』じゃない。」＋架空の受験生と面接官の会話から入る8章前後。読んでおきたい本、志望理由書への変え方、面接で聞かれる問い。最後に「ほかの学部も読む」 |

---

## 4. デザインで守ること

- **トップや共通部品のデザインは承認済み。作り直さない。** 記事ページは「背景に墨流し（色の流れる模様）＋その上に一回り小さな紙面」という共通の形（`sheet.css`）。紙面の中は記事ごとに個性があってよい。
- **読む記事のページは、背景の墨流しを止めている**（RYO さん：読むときに思考が邪魔されるため）。`script.js` が URL を見て自動で止めるので、`/gokui/` `/giho/` `/jiji/<記事>` `/column/` `/gakubu/<学部>` `/daigaku/` の下に置けば止まります。**記事の中に動く背景や流れるグラデーションを足さない**（表紙の色の塊も `animation:none`）。
- **地味・プレーンは却下**。でも「AIが作ったっぽい」見た目（影つきカードの格子、アイコンの羅列、数字を飾った帯・バー、グラデーション文字、NEWバッジ）も却下。お金を払ってデザイン会社に頼んだような仕上がりが目標。RYO さんに好評だったのは「大きな明朝の見出し＋黄色いマーカー」「粒子入りのグラデーション」「余白を大切に、詰め込みすぎない」。
- 説明文とボタンだけの案内枠は「さもしい」と言われた。**中身が最初から見えている**形にする。
- **特定の大学を連想させる配色を避ける**（紺＋赤＋黄は慶應に見える、など）。
- 暗い背景に光る点や黒い穴は「ホラーっぽい」。
- **追従する（sticky）ヘッダーは使わない**（iPhone の Claude アプリで題名が隠れる）。`html` や `body` に `overflow:hidden` をつけない。
- 縦書きは `writing-mode` を使わず、1文字ずつ縦に積む（iPhone で幅が狂うため）。
- グリッジ（色ずれ）は写真だけ。文字には絶対にかけない。
- カードの題名は**平易な説明の題**（例：「志望理由書の極意」「評定平均をザクザク稼ぐ方法」「経済学部って何するところ？」）。キャッチは表紙画像の中だけ。
- 表紙（アイキャッチ）：1200×630、**白い文字**＋粒子入りのメッシュグラデーション＋白黒に加工した写真1枚（Unsplash など出典を控える）。

---

## 5. 記事ページの作り方（A：リポジトリを触れる場合）

### 5-1. 流れ（全体）

1. **main から新しいブランチ**を切る（例：`claude/column-xxx`）。**main に直接 push しない。**
2. いちばん近い既存ページを**複製して中身を差し替える**（教養の扉なら `column/juku.html` か `column/libertarian.html`、考具なら `giho/logic.html`、時事なら `jiji/kodomo.html`、学部なら `gakubu/keizai.html`）。
3. 5-2 の「必ず入れるもの」と 5-3 の「一覧への登録」をすべてやる。
4. 390px 幅で確認（5-5）。
5. push して、**プレビューURL**（`https://<ブランチ名の/を->.nennai-zemi.pages.dev/<パス>`。ブランチ名が長いと28文字で切られるので、正確なURLは GitHub のコミットに付く Cloudflare Pages のチェックで確かめる）を開いて確かめる。クラウドの作業環境からは pages.dev が開けないことがあるので、そのときはリポジトリの直下で `python3 -m http.server 8000` を起動し `http://localhost:8000/column/xxx.html` で確認し、プレビューURLは RYO さんに開いてもらう。
6. GitHub に PR を出す（main 向け）。
7. RYO さんにプレビューURLと PR を渡し、最後に一文で「**〇〇を本番に公開してよいですか**」と聞く。
   - RYO さんは「おけ」「公開で」「本番で」と短く答えます。**「公開」「本番で」は公開のOK**。「反映して」は中身へのOKの意味のこともあるので、公開してよいかはっきりしなければ聞き直す。
8. OK が出たら、RYO さんに「**プロジェクトの方で、main へのマージと WordPress への取り込みをお願いします**」と伝えてもらう（プロジェクトのチャットに PR のリンクを貼ってもらえば通じます）。マージと取り込みはプロジェクト側の仕事です。

> 注意：**main に入っただけでは本番に出ません。** 「main に入れたのにサイトに出ない」はこれが原因です。また、取り込みはプロジェクト側が main の最新からまとめて行うので、main を勝手に書き換えると他の作業とぶつかります。

### 5-2. 1ページに必ず入れるもの

**`<head>`**

- `<title>`：**検索される言葉を先に**。`記事名｜（補足：〇〇系の面接・小論文に など）｜年内入試攻略まるごとゼミ`
  - 例：`テック・リバタリアンってなに？｜政府はいらない、と言っていた人たち（法・政治・経済系の面接・小論文に）｜年内入試攻略まるごとゼミ`
  - 学部：`〇〇学部の総合型選抜対策｜志望理由書と面接で何を語るか｜年内入試攻略まるごとゼミ`
  - タイトルの先頭は記事名に（アクセス集計の名前に使われる）。
- `<meta name="description">`：一文〜二文の要約。
- `<link rel="canonical" href="https://nennainyushi.com/（このページのURL）">` ← **必ず nennainyushi.com**（pages.dev は書かない）
- `<link rel="icon" type="image/png" href="/favicon.png">`
- OGP 一式（画像はこの記事専用の `og/share/<表紙名>.jpg`）：
  ```html
  <meta property="og:type" content="article">
  <meta property="og:title" content="（titleと同じ）">
  <meta property="og:description" content="（descriptionと同じ）">
  <meta property="og:site_name" content="年内入試攻略まるごとゼミ">
  <meta property="og:url" content="https://nennainyushi.com/（このページのURL）">
  <meta property="og:image" content="https://nennainyushi.com/og/share/<表紙名>.jpg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="（記事名）｜年内入試攻略まるごとゼミ">
  <meta property="og:locale" content="ja_JP">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="https://nennainyushi.com/og/share/<表紙名>.jpg">
  ```
- Google Fonts は**表示を止めない読み込み方**（preload ＋ onload ＋ noscript）。既存ページの行をそのまま使う。
- CSS の順番：記事専用の CSS（`column/<名前>.css` など）→ `/sheet.css` → `/next.css` → `/nzh.css` → `/lc.css`（導線カード用）。
- **構造化データ（JSON-LD）**：`@graph` に `Article`（headline・description・image・datePublished・dateModified・author＝総合型選抜9年選手 /about・publisher＝年内入試攻略まるごとゼミ・mainEntityOfPage）と `BreadcrumbList`（トップ → 分類 → この記事）。`column/libertarian.html` の30行目をひな形に。よくある質問の章があれば `FAQPage` も足す（`/soudan` や `jiji/ai.html` に例あり）。

**`<body>`**（上から順に）

1. サイト名の帯：`<header class="nzh">…</header>`（既存ページからコピー）
2. 背景：`<canvas id="sumi" aria-hidden="true"></canvas><div class="grain" aria-hidden="true"></div>`
3. 本文全体を `<div class="page" id="top"> … </div>` で包む。章は `<section id="…">` で区切る（区切りごとに背景の色が切り替わる）。区切りの id に `gokui` `gakubu` `tokuten` `jiji` `profile` `soudan` は使わない。
4. 表紙（記事名・時点・読了時間）と、リード文。
5. **リード文の前後に導線カード**（`aside.nz-lc`）：
   - 対策系の記事 → 無料特典カード（手引きの表紙3冊＋「LINEで受け取る（無料）」）。`column/juku.html` 51行目をそのままコピー。
   - 学部・大学紹介系 → Zoom面談カード（`aside.nz-lc.zm`、「空いている日時を見て予約する」→ `/soudan`）。`gakubu/hou.html` からコピーし、説明の一文だけその学部に合わせる。
6. 本文の章。
7. 記事の終わりのまとめと、LINE（または Zoom 相談）への案内。
8. 「次に読むなら」：`<nav class="nz-next">` に既存の記事カードを**2〜3本、手で選んで**書く（`column/juku.html` からコピー）。`next.js` がこの3本を記事の途中にも差し込みます。
9. 「このテーマをまとめて読む」（`aside.nzp`）：手で書かず、5-3 の `hub/link-clusters.js` を実行すると入ります。
10. **執筆者欄** `<aside class="nza">`：「総合型選抜9年選手」、執筆日・更新日、プロフィール文、`/about` へのリンク（`column/juku.html` からコピーして日付だけ変える）。
11. フッター `<footer class="end">` の中に、共通の行 `<div class="nzf">`（© 2026 年内入試攻略まるごとゼミ ／ 運営者情報 ／ プライバシーポリシー ／ お問い合わせ）。
12. `</body>` の直前のスクリプト（**番号は、いちばん新しい既存ページと同じにそろえる**）：
    ```html
    <script src="/next.js?v=…" defer></script>
    <script src="/tabbar.js?v=…" defer></script>
    <script src="/kw/data.js?v=…" defer></script><script src="/kw/cols.js?v=…" defer></script><script src="/kw/colink.js?v=…" defer></script><script src="/kw/inline.js?v=…" defer></script>
    <script src="/script.js?v=…"></script>
    <script src="/t.js" defer></script>
    ```
    - `script.js` 背景、`t.js` アクセス集計（忘れると集計に出ない）、`next.js` 途中の「あわせて読む」、`tabbar.js` 下のタブ、`kw/*` 本文中の辞典の言葉を押せるようにする＆「この記事とつながる言葉」。
    - いまの番号は `grep -h 'next.js?v=\|tabbar.js?v=\|script.js?v=\|kw/data.js?v=' column/*.html | sort | uniq -c` で確かめる。

**画像**

- 記事の写真・図は `<分類>/img/<記事名>/xxx.jpg` に置く（例：`column/img/libertarian/`）。JPEG で1枚あたりなるべく150KB以内。`loading="lazy"` と width/height をつける。写真の出典（Unsplash など）は記事内に表記。
- 表紙は3サイズ：`og/share/<表紙名>.jpg`（1200×630、シェア用）、`og/cover/<表紙名>.jpg`（960×504、トップのカード）、`og/thumb/<表紙名>.jpg`（480×252、小さいサムネ）。

### 5-3. 一覧への登録（ここを忘れると、ページはあってもサイトのどこにも出ない）

| ファイル | やること |
|---|---|
| `catalog.js` | `window.NZ` に1行。`{ p: '/column/xxx', t: '題名', h: 'カードの説明', m: '約10分', c: 'column', th: '<表紙名>', q: '表紙のひとこと', tg: 'kangaeru,kaku' }`。`tg` はテーマ（`catalog.js` の `NZ_TG` から選ぶ） |
| `home.js` | `F` に `'/column/xxx':['<表紙名>','カードの見出し',1]`（1＝新着の印）。**`NW`（新着記事の棚）の先頭**に `['/column/xxx','YYYY/MM/DD']`（日付は公開する日） |
| `index.html` | 教養の扉の新作なら、ホームの「いちばん新しい扉を開く」のリンク先（`#hcol` の横の `a.b1`）と `home.js` の `hcol` の3本を新作に。時事の新号は `/jiji/index.html` の一覧の先頭にも |
| `sitemap.xml` | `<url><loc>https://nennainyushi.com/column/xxx</loc><lastmod>YYYY-MM-DD</lastmod></url>` を1行 |
| `kw/cols.js` | `KCOL` に `{p:'/column/xxx',w:['辞典の言葉', …]}`。言葉は `kw/data.js` にある表記と同じもの。**記事を足したら、つながる言葉も足す**決まり |
| `hub/link-clusters.js` | 冒頭の `CL` のどれかのテーマに記事を入れて、`node hub/build-hubs.js && node hub/link-clusters.js` を実行（柱ページとの相互リンクとパンくずが入る） |
| `stats/index.html` | `NAMES` に `'/column/xxx':'短い表示名'`（任意） |

**読み込み番号（`?v=`）のルール — いちばん大事**

`catalog.js` `home.js` などの共通 JS/CSS を変えたら、**それを読み込んでいるすべての場所の `?v=` を1つ上げる**。ブラウザやキャッシュが古いファイルを持ち続け、トップが空になる事故が実際に起きました。

- `catalog.js` を変えた → `index.html` の `catalog.js?v=` と、`next.js` の中の `catalog.js?v=` を上げる。
- `next.js` を変えた（`catalog.js` の番号を上げた場合も含む）→ **全ページ**の `next.js?v=` を上げる（`grep -rl 'next.js?v=' --include=*.html .` で一括置換）。
- `home.js` を変えた → `index.html` の `home.js?v=` を上げる。
- 同じ時間に他の作業も main に入るので、**PR を出す直前に main を取り込み直し**、番号が main より新しいことを確かめる。

### 5-4. 年内入試カレンダーの固定

`/calendar`（年内入試カレンダー）は記事タブの「教養の扉」では先頭、「すべて」では志望理由書の極意のすぐ下（2番目）に**常に固定**です（`home.js` の `PIN`）。新しい記事を足しても、この位置は動かさない。

### 5-5. 公開前の確認

- 390px 幅で開いて、横スクロールが出ないか、文字がくっきり読めるか（Playwright で `page.setViewportSize({width:390,height:844})` して `document.documentElement.scrollWidth <= 390` を確かめるのが確実）。
- PC 幅（1280px）でも崩れていないか。
- トップの「記事」タブ（`/kiji`）と「新着記事」の棚にカードが出るか（プレビューURLで）。
- 記事の終わりに「次に読むなら」「このテーマをまとめて読む」「執筆者」「共通フッター」があるか。
- `<title>`・canonical・og:url が `https://nennainyushi.com/…` か。
- LINE はリンクのプレビューを長くキャッシュするので、シェア画像が古いまま見えることがある（仕様）。

---

## 6. 原稿で渡す場合（B：リポジトリを触れない場合）

次の形の Markdown を RYO さんに渡してください。プロジェクト側の Claude がページに組み立てます。

```markdown
# 原稿：（記事名）

- 分類：極意 / 考具 / 時事 / 教養の扉 / 学部別 / 大学別 のどれか
- URL案：/column/xxx（半角英小文字とハイフン）
- 検索用タイトル：（記事名）｜（補足）｜年内入試攻略まるごとゼミ
- カードの題名：（平易な説明の題）
- カードの説明（1〜2文）：
- 表紙のひとこと（キャッチ）：
- 表紙に入れる文字（白い文字・2〜3行）と、写真の案：
- 読了時間：約◯分
- 時点：2026年◯月◯日時点
- 導線：無料特典（LINE）／ Zoom相談 のどちら
- つながる辞典の言葉（3〜8語）：
- 次に読むなら（サイト内の既存記事2〜3本）：

## リード文
## 1章 見出し
本文…
（図解にしたいところは【図：何をどう見せるか】と書く）
## まとめ
## 出典
- 名前（発行元, 年）URL
```

---

## 7. WordPress の管理画面で書く場合（C：RYO さん自身が書くとき）

- 管理画面のメニューは「**記事**」（記事タブに並ぶもの：極意・考具・時事・教養の扉・手引き・大学別）と「**遊ぶ**」（学部別・診断）に分かれています。
- 「記事 → 記事を書く」で、題名と本文を書き、右の「**種類**」で分類を選び、「**サイトでの見え方**」に URL（例 `/column/abc`、空なら自動）、読む時間、表紙のひとこと、トップのカードの見出し、新着の印、テーマを入れます。カードの説明文は「抜粋」、表紙の写真は「アイキャッチ画像」。
- 公開すると、共通のひな形（評定平均の記事に近い見た目）で出て、トップの一覧・新着・サイトマップにも自動で載ります。導線カード・執筆者欄・フッターもひな形に入っています。
- 反映はキャッシュの関係で**最大10分ほど**遅れます。
- **注意**：リポジトリから取り込んだページ（既存の記事）は、管理画面で直しても、次にプロジェクト側がリポジトリから取り込み直すと**上書きされます**。既存記事の手直しは、リポジトリ側でやるか、直したことをプロジェクトに伝えてください。

---

## 8. RYO さんとの仕事の進め方

- **日本語**で、結論から、短く。
- RYO さんは「やっておいて」が基本。できることは先にやって、**見る・押すだけのリンク**を渡す。
- 確認は **iPhone の Claude アプリ**。生の HTML/CSS ファイルは開けないことがあるので、**プレビューURL**で見せる。
- 好みは見た目で判断される。「細かい修正より、大きく変える」方が好まれる。大きく変えるときは案を並べて見せる（上書きしない）。
- RYO さんが書いた文言（リード文、プロフィールのひとこと）は**原文のまま**使う。
- 公開はすぐ全員に見えるので、**本番に出す前に必ず一声**。

---

## 9. 参考：既存ページのどこを読めば早いか

| 作りたいもの | まず読むページ（本番） | ファイル |
|---|---|---|
| 教養の扉 | https://nennainyushi.com/column/juku 、 https://nennainyushi.com/column/kodo | `column/juku.html` `column/kodo.html` |
| 極意 | https://nennainyushi.com/gokui/shibou | `gokui/shibou.html` + `gokui/shibou.css` |
| 考具 | https://nennainyushi.com/giho/logic | `giho/logic.html` |
| 時事 | https://nennainyushi.com/jiji/ | `jiji/index.html` `jiji/kodomo.html` |
| 学部 | https://nennainyushi.com/gakubu/keizai | `gakubu/keizai.html` |
| 大学別 | https://nennainyushi.com/daigaku/keio-hou-fit | （生成物。原稿で渡す） |
| 手引き（サイトの売り） | https://nennainyushi.com/tebiki | `tebiki.html` |
| RYO さんの考え方 | https://note.com/sougougataao | — |

---

## 10. やってはいけないこと（まとめ）

- main に直接 push する／本番に出たと思い込む（main ≠ 本番）
- WordPress の管理画面やサーバー、Cloudflare の設定を触る
- `wordpress/` フォルダや `claude/project-thread-86ajnv` ブランチ（WordPress 取り込み用）を触る
- 共通 JS/CSS を変えて `?v=` を上げ忘れる
- 「9年選手」だけの表記、条件なしの「合格率100%」
- canonical・OGP に nennai-zemi.pages.dev を書く
- 記事に動く背景を足す、sticky ヘッダー、文字へのグリッジ
- 小論文・面接の極意を頼まれずに作る
- 秘密の値（パスワード・合言葉・APIキー）をリポジトリに書く（公開リポジトリです）
