"""全ページの <head> に、ホーム画面アプリ（PWA）用の1行を入れる（何度実行しても同じ結果）。
新しいページを足したあとに `python3 .github/scripts/pwa_head.py` を実行すれば、足りないページに入る。"""
import os, re, subprocess, sys

LINE = ('<link rel="manifest" href="/manifest.json"><link rel="apple-touch-icon" href="/img/pwa/apple-touch-icon.png">'
        '<meta name="apple-mobile-web-app-title" content="まるごとゼミ"><meta name="apple-mobile-web-app-capable" content="yes">'
        '<meta name="mobile-web-app-capable" content="yes">'
        '<script>if("serviceWorker"in navigator)addEventListener("load",function(){navigator.serviceWorker.register("/sw.js")})</script>')
OLD = LINE  # 2026-12-10 版（案内なし）
LINE = OLD + '<script src="/a2hs.js?v=3" defer></script>'
MARK = 'rel="manifest"'
SKIP = {'google18011945f0613de2.html', 'offline.html'}

root = subprocess.check_output(['git', 'rev-parse', '--show-toplevel'], text=True).strip()
files = subprocess.check_output(['git', 'ls-files', '*.html'], cwd=root, text=True).split()
n = 0
for f in files:
    if f in SKIP or f.startswith(('wordpress/', '.github/')):
        continue
    p = os.path.join(root, f)
    s = open(p, encoding='utf-8').read()
    if MARK in s:
        if LINE not in s and OLD in s:
            # 前の版の行を、今の版に置きかえる（a2hs.js の ?v= を上げたときもここ）
            s = re.sub(re.escape(OLD) + r'(<script src="/a2hs\.js\?v=[^"]*" defer></script>)?', lambda m: LINE, s, count=1)
            open(p, 'w', encoding='utf-8').write(s)
            n += 1
        continue
    if '</head>' not in s:
        continue
    s = re.sub(r'<link rel="apple-touch-icon" href="[^"]*">\n?', '', s)
    m = re.search(r'<link rel="icon"[^>]*>\n?', s)
    if m:
        end = m.end() if m.group(0).endswith('\n') else m.end()
        s = s[:end] + ('' if m.group(0).endswith('\n') else '\n') + LINE + '\n' + s[end:]
    else:
        s = s.replace('</head>', LINE + '\n</head>', 1)
    open(p, 'w', encoding='utf-8').write(s)
    n += 1
print('PWAの行を入れたページ:', n)
