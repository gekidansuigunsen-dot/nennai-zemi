<?php
/* 見つからないページなど。サイトのページはすべて raw.php / article.php で出すので、ここに来るもの
   （WordPress標準のサンプルページ、カテゴリー一覧など）は検索に載らないよう 404 にする */
if (!defined('ABSPATH')) exit;
status_header(404);
nocache_headers();
?><!DOCTYPE html>
<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>ページが見つかりません｜年内入試攻略まるごとゼミ</title><meta name="robots" content="noindex">
<link rel="icon" type="image/png" href="/favicon.png">
<link href="https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@500;900&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/nzh.css">
<style>body{margin:0;background:#f7f2e9;color:#1e1c18;font-family:"Zen Kaku Gothic New",sans-serif}.nf{max-width:560px;margin:0 auto;padding:80px 24px 140px}.nf h1{font-size:28px;font-weight:900;line-height:1.5}.nf a{color:#d9482a}</style>
</head><body>
<header class="nzh"><div class="nzh-in"><a class="nzh-b" href="/"><b>年内入試攻略<i>まるごとゼミ</i></b><small>総合型選抜9年選手運営</small></a></div></header>
<main class="nf"><h1>このページは見つかりませんでした。</h1><p>URLが変わったか、記事がなくなった可能性があります。</p><p><a href="/">トップへ戻る →</a>　<a href="/kiji">記事の一覧 →</a></p></main>
<script src="/tabbar.js?v=2" defer></script>
</body></html>
