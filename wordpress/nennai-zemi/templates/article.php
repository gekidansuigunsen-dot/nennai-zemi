<?php
/* 管理画面で新しく書いた「記事」「遊ぶ」のページ */
if (!defined('ABSPATH')) exit;
the_post();
$post = get_post();
$id = $post->ID;
$c = nz_cat($post);
$shelf = nz_cat_name($c);
$path = nz_post_path($post);
$url = home_url($path);
$title = get_the_title();
$seo = $title . '｜年内入試攻略まるごとゼミ';
$desc = $post->post_excerpt ? $post->post_excerpt : wp_trim_words(wp_strip_all_tags($post->post_content), 60, '…');
$img_id = get_post_thumbnail_id($id);
$og = $img_id ? wp_get_attachment_image_url($img_id, 'large') : home_url('/og.jpg');
$m = get_post_meta($id, 'nz_m', true);
$q = get_post_meta($id, 'nz_q', true);
$is_asobu = $post->post_type === 'nz_asobu';
$date = get_the_date('Y年n月j日');
$mod = get_the_modified_date('c');
$css_ver = filemtime(NZ_DIR . '/assets/article.css');
$ld = array(
	'@context' => 'https://schema.org', '@type' => 'Article', 'headline' => $title, 'description' => $desc,
	'image' => $og, 'datePublished' => get_the_date('c'), 'dateModified' => $mod, 'mainEntityOfPage' => $url,
	'author' => array('@type' => 'Person', 'name' => '総合型選抜9年選手', 'url' => home_url('/about')),
	'publisher' => array('@type' => 'Organization', 'name' => '年内入試攻略まるごとゼミ', 'logo' => array('@type' => 'ImageObject', 'url' => home_url('/favicon.png'))),
);
nz_page_cache_headers();
?><!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title><?php echo esc_html($seo); ?></title>
<meta name="description" content="<?php echo esc_attr($desc); ?>">
<link rel="canonical" href="<?php echo esc_url($url); ?>">
<meta name="theme-color" content="#121413">
<link rel="icon" type="image/png" href="/favicon.png">
<meta property="og:type" content="article">
<meta property="og:title" content="<?php echo esc_attr($seo); ?>">
<meta property="og:description" content="<?php echo esc_attr($desc); ?>">
<meta property="og:site_name" content="年内入試攻略まるごとゼミ">
<meta property="og:url" content="<?php echo esc_url($url); ?>">
<meta property="og:image" content="<?php echo esc_url($og); ?>">
<meta property="og:locale" content="ja_JP">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="<?php echo esc_url($og); ?>">
<script type="application/ld+json"><?php echo wp_json_encode($ld, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG); ?></script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@500;700;900&family=Zen+Old+Mincho:wght@900&family=Fraunces:opsz,wght@9..144,600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="<?php echo esc_url(get_template_directory_uri() . '/assets/article.css?v=' . $css_ver); ?>">
<link rel="stylesheet" href="/sheet.css?v=2">
<link rel="stylesheet" href="/next.css">
<link rel="stylesheet" href="/nzh.css">
</head>
<body>
<header class="nzh"><div class="nzh-in"><a class="nzh-b" href="/"><b>年内入試攻略<i>まるごとゼミ</i></b><small>総合型選抜9年選手運営</small></a></div></header>
<canvas id="sumi" aria-hidden="true"></canvas><div class="grain" aria-hidden="true"></div>
<div class="bar" id="bar"></div>
<div class="page" id="top">
<header class="cover mesh m-cover" data-mesh>
  <?php if ($shelf) : ?><p class="shelf"><?php echo esc_html($shelf); ?></p><?php endif; ?>
  <h1><?php echo esc_html($title); ?></h1>
  <?php if ($q) : ?><p class="copy"><?php echo esc_html($q); ?></p><?php endif; ?>
  <p class="meta"><?php echo esc_html(trim(($m ? $m . 'で読める　' : '') . $date . '時点')); ?></p>
  <?php if ($img_id) : ?><figure class="photo"><?php echo wp_get_attachment_image($img_id, 'large', false, array('loading' => 'eager', 'decoding' => 'async')); ?></figure><?php endif; ?>
</header>
<p class="lead-cta" style="margin-top:22px"><?php if ($is_asobu) : ?>この学部を受けるか迷っている人へ。<a href="<?php echo NZ_LINE; ?>" target="_blank" rel="noopener">40分の無料Zoom相談 →</a><?php else : ?>志望校に合わせた「攻略の手引き」を無料でお作りしています。<a href="<?php echo NZ_LINE; ?>" target="_blank" rel="noopener">LINEで受け取る →</a><?php endif; ?></p>
<main>
<section class="sec wpc">
<?php the_content(); ?>
</section>
</main>

<section class="cta">
<?php if ($is_asobu) : ?>
  <p>志望学部のこと、受け方のこと。プロに直接相談できる40分の無料Zoom相談をしています。</p>
  <a class="btn line" href="<?php echo NZ_LINE; ?>" target="_blank" rel="noopener">LINEで相談を申し込む →</a>
<?php else : ?>
  <p>志望校・志望学部・受験方式に合わせた「攻略の手引き」を、ひとりずつ無料でお作りしています。</p>
  <a class="btn line" href="<?php echo NZ_LINE; ?>" target="_blank" rel="noopener">LINEで受け取る →</a>
<?php endif; ?>
</section>

<div class="nza"><img src="/favicon.png" alt="" width="44" height="44"><div><small>執筆者</small><b>総合型選抜9年選手</b></div></div>

<footer class="end"><b>年内入試攻略まるごとゼミ</b>総合型選抜9年選手運営<br><a href="#top">↑ 最初にもどる</a>
<nav class="sitelinks" aria-label="サイト内リンク"><a href="/">トップ</a><a href="/kiji">記事</a><a href="/asobu">遊ぶ</a><a href="/tebiki">攻略の手引き</a></nav>
<div class="nzf">© <?php echo esc_html(gmdate('Y')); ?> 年内入試攻略まるごとゼミ<a href="/about">運営者情報</a><a href="/privacy">プライバシーポリシー</a><a href="<?php echo NZ_LINE; ?>" target="_blank" rel="noopener">お問い合わせ（LINE）</a></div>
</footer>
</div>
<script>
(function(){
  var bar=document.getElementById('bar');
  function onScroll(){var h=document.documentElement;var max=h.scrollHeight-h.clientHeight;bar.style.width=(max>0?(h.scrollTop||document.body.scrollTop)/max*100:0)+'%';}
  addEventListener('scroll',onScroll,{passive:true});onScroll();
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){var ms=[].slice.call(document.querySelectorAll('[data-mesh]'));var tick=false;
    function flow(){tick=false;var vh=innerHeight;ms.forEach(function(m){var r=m.getBoundingClientRect();if(r.bottom<-50||r.top>vh+50)return;var p=((r.top+r.height/2)-vh/2)/(vh+r.height);m.style.setProperty('--p',(p*2).toFixed(3));});}
    addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(flow)}},{passive:true});flow();}
})();
</script>
<script src="/script.js?v=2"></script>
<script src="/t.js" defer></script>
<script src="/next.js?v=c6" defer></script>
<script src="/tabbar.js?v=2" defer></script>
<script src="/kw/data.js?v=3" defer></script><script src="/kw/inline.js?v=3" defer></script>
<?php echo nz_edit_button($id); ?>
</body>
</html>
