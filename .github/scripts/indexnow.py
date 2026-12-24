#!/usr/bin/env python3
"""変わったページを IndexNow で検索エンジン（Bing など）に知らせる。Google は IndexNow を使っていない。

  python3 .github/scripts/indexnow.py <前の版> <新しい版>   … 2つの版のあいだで変わった・消えたページだけ
  python3 .github/scripts/indexnow.py --all                 … サイトマップの全ページ

鍵のファイル（リポジトリ直下の <32文字>.txt）が新しい版で初めて入ったときは、全ページを送る。
鍵は公開してよいもの（サイトの持ち主だと確かめるために、だれでも読める場所に置く決まり）。
送れなくても公開は止めない（呼ぶ側で continue-on-error）。
"""
import glob, json, os, re, subprocess, sys, time, urllib.error, urllib.request

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
HOST = 'nennainyushi.com'
SITE = 'https://' + HOST
API = 'https://api.indexnow.org/indexnow'
UA = 'nennai-zemi-deploy/1 (GitHub Actions)'


def key():
    for p in glob.glob(os.path.join(ROOT, '*.txt')):
        name = os.path.basename(p)[:-4]
        if re.fullmatch(r'[0-9a-f]{32}', name) and open(p, encoding='utf-8').read().strip() == name:
            return name
    sys.exit('鍵のファイルがありません')


def sitemap():
    return re.findall(r'<loc>([^<]+)</loc>', open(os.path.join(ROOT, 'sitemap.xml'), encoding='utf-8').read())


def url_of(f):
    if f == 'index.html':
        return SITE + '/'
    if f.endswith('/index.html'):
        return SITE + '/' + f[:-len('index.html')]
    return SITE + '/' + f[:-len('.html')]


def changed(old, new, k):
    out = subprocess.check_output(['git', 'diff', '--name-status', '--no-renames', old, new, '--', '*.html', k + '.txt', ':!wordpress'],
                                  cwd=ROOT, text=True)
    rows = [l.split('\t') for l in out.splitlines()]
    listed = sitemap()
    if ['A', k + '.txt'] in rows:
        return listed
    known = set(listed)
    # サイトマップにないページ（noindex など）は送らない。消えたページは、消えたことを知らせるために送る
    before = set(re.findall(r'<loc>([^<]+)</loc>', subprocess.check_output(['git', 'show', old + ':sitemap.xml'], cwd=ROOT, text=True)))
    return [u for s, f in rows if f.endswith('.html') for u in [url_of(f)] if u in (before if s == 'D' else known)]


def main():
    k = key()
    urls = sitemap() if sys.argv[1:] == ['--all'] else changed(sys.argv[1], sys.argv[2], k)
    urls = list(dict.fromkeys(urls))
    if not urls:
        print('知らせるページはありません')
        return
    # 鍵が本番で読めることを確かめてから送る
    for i in range(5):
        try:
            req = urllib.request.Request(f'{SITE}/{k}.txt?t={int(time.time())}', headers={'User-Agent': UA})
            if urllib.request.urlopen(req, timeout=30).read().decode().strip() == k:
                break
        except Exception as e:
            print('鍵がまだ読めません:', e)
        time.sleep(15)
    else:
        sys.exit('本番で鍵のファイルが読めないので、送りませんでした')
    body = json.dumps({'host': HOST, 'key': k, 'keyLocation': f'{SITE}/{k}.txt', 'urlList': urls[:10000]}).encode()
    req = urllib.request.Request(API, data=body, method='POST', headers={'Content-Type': 'application/json; charset=utf-8', 'User-Agent': UA})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            print(f'IndexNow: {len(urls)}ページを知らせました（{r.status}）')
    except urllib.error.HTTPError as e:
        sys.exit(f'IndexNow が受け取りませんでした（{e.code}）: {e.read()[:300].decode("utf-8", "replace")}')


if __name__ == '__main__':
    main()
