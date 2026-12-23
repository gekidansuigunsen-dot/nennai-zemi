"""記事・大学別ページの見た目を、サイトの型にそろえる（何度実行しても同じ結果）。2026-12-17 UI合格の直し。

新しいページを足したら `python3 .github/scripts/nz_polish.py` を実行する（pwa_head.py と同じ扱い）。
本番への自動公開（.github/workflows/wp-deploy.yml）でも毎回走るので、忘れても本番では直る。

やること（daigaku.css を読むページ＝大学別・/joken/・基本ページなど）
  1. 表紙（<section class="st">）の頭に、そのページの表紙絵を入れる。
     og:image の /og/share/X.jpg から、軽い /og/hero/X.webp（幅760）を作って <img class="st-cv"> で入れる。
  2. 題名（.st h1）と章の見出し（.ch h2）に、言葉の切れ目の <wbr> を入れる（「総合／型選抜」のような折れを防ぐ）。
  3. 英語の小ラベル（SUMMARY・CONTENTS・章番号の横の WHAT IT IS など）を消す。
全ページ
  4. 共通のCSS・JSの読み込み番号（?v=）を、いまの版にそろえる（古い番号のページが混ざらないように）。
"""
import os, re, subprocess, sys

# いまの読み込み番号。共通ファイルを変えたら、ここを上げて実行する
VERS = {
    '/daigaku/daigaku.css': 'd12',
    '/daigaku/fav.js': 'fv6',
    '/tabbar.js': '9kk6pr',
    '/nzh.css': '6',
    '/kw/colink.js': '9',
    '/next.js': 'c74pz',
}
SKIP_DIRS = ('wordpress/', '.github/', 'lab/', 'node_modules/')

root = subprocess.check_output(['git', 'rev-parse', '--show-toplevel'], text=True).strip()

try:
    from PIL import Image
except Exception:  # 自動公開の環境に Pillow がなくても、ほかの直しは続ける
    Image = None
try:
    import budoux
    PARSER = budoux.load_default_japanese_parser()
except Exception:
    PARSER = None

ENG = r'[A-Z](?:[A-Z0-9 .,;:·?!\'’/\-]|&amp;)*'


def hero_img(s, page=''):
    """og:image から表紙絵の webp を用意して、<img> の文字列を返す（用意できなければ None）"""
    m = re.search(r'property="og:image" content="https?://[^"/]+/og/(share|cover)/([^"/]+)\.jpg"', s)
    if not m:
        return None
    if m.group(1) == 'cover' and os.path.splitext(os.path.basename(page))[0] != m.group(2):
        return None  # 別のページの表紙を借りている（一覧ページなど）ときは入れない
    name = m.group(2) if m.group(1) == 'share' else 'cover-' + m.group(2)
    src = os.path.join(root, 'og', m.group(1), m.group(2) + '.jpg')
    dst = os.path.join(root, 'og/hero', name + '.webp')
    if not os.path.exists(dst):
        if Image is None or not os.path.exists(src):
            return None
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        im = Image.open(src).convert('RGB')
        im = im.resize((760, round(760 * im.height / im.width)), Image.LANCZOS)
        im.save(dst, 'WEBP', quality=78, method=6)
    return ('<img class="st-cv" src="/og/hero/%s.webp" width="760" height="399" alt="" '
            'fetchpriority="high" decoding="async">' % name)


def wbr(html):
    """タグの外の文字だけ、BudouX の切れ目に <wbr> を入れる"""
    if PARSER is None or '<wbr>' in html:
        return html
    out = []
    for part in re.split(r'(<[^>]+>)', html):
        if part.startswith('<') or not part.strip():
            out.append(part)
        else:
            out.append('<wbr>'.join(PARSER.parse(part)))
    return ''.join(out)


def polish_article(s, page=''):
    # 1 表紙絵
    if 'class="st-cv"' not in s:
        m = re.search(r'<section class="st"[^>]*>', s)
        if m:
            img = hero_img(s, page)
            if img:
                s = s[:m.end()] + '\n  ' + img + s[m.end():]
    # 2 題名と章の見出しの切れ目
    s = re.sub(r'(<section class="st"[^>]*>.*?<h1[^>]*>)(.*?)(</h1>)',
               lambda m: m.group(1) + wbr(m.group(2)) + m.group(3), s, count=1, flags=re.S)
    s = re.sub(r'(<section class="ch"[^>]*>\s*<p class="no">.*?</p>\s*<h2[^>]*>)(.*?)(</h2>)',
               lambda m: m.group(1) + wbr(m.group(2)) + m.group(3), s, flags=re.S)
    # 3 英語の小ラベル（目次だけは日本語の「目次」に）
    s = re.sub(r'(<nav class="toc"[^>]*>)<p class="kk">CONTENTS</p>', r'\1<p class="kk">目次</p>', s)
    s = re.sub(r'(<nav class="toc"[^>]*>)\s*<ol>', r'\1<p class="kk">目次</p><ol>', s)
    s = re.sub(r'<p class="kk">' + ENG + r'</p>', '', s)
    s = re.sub(r'(<p class="no"><b>[^<]*</b>)\s*[0-9]*\s*' + ENG + r'\s*(</p>)', r'\1\2', s)
    return s


def bump(s):
    for path, v in VERS.items():
        s = re.sub(r'(["\']' + re.escape(path) + r'\?v=)[0-9A-Za-z_-]+', r'\g<1>' + v, s)
    return s


def main():
    files = subprocess.check_output(['git', 'ls-files', '*.html'], cwd=root, text=True).split()
    n = 0
    for f in files:
        if f.startswith(SKIP_DIRS):
            continue
        p = os.path.join(root, f)
        s0 = s = open(p, encoding='utf-8').read()
        if '/daigaku/daigaku.css' in s:
            s = polish_article(s, f)
        s = bump(s)
        if s != s0:
            open(p, 'w', encoding='utf-8').write(s)
            n += 1
    print('nz_polish: %d ページを直しました' % n)


if __name__ == '__main__':
    main()
