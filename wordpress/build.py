#!/usr/bin/env python3
"""今の静的サイト（このリポジトリ）から、WordPressテーマの取り込みデータを作る。

  python3 wordpress/build.py

出力:
  wordpress/nennai-zemi/data/pages.json   … WordPressの投稿にするページ（記事・遊ぶ・固定ページ）
  wordpress/nennai-zemi/data/static.json  … そのまま置くファイル（画像・CSS・JSなど）の一覧
mainに新しいページが入ったら、もう一度実行してテーマを入れ直し、管理画面の「取り込み」を押す。
"""
import hashlib, json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'wordpress', 'nennai-zemi', 'data')

def read(p):
    with open(os.path.join(ROOT, p), encoding='utf-8') as f:
        return f.read()

def js_obj(s):
    """catalog.js / home.js の JS リテラルを JSON に寄せて読む（このサイトの書き方に限る）。"""
    s = re.sub(r"(?<=[{,])\s*([A-Za-z_][A-Za-z0-9_]*)\s*:", r' "\1":', s)
    out, i, q = [], 0, None
    while i < len(s):
        ch = s[i]
        if q:
            if ch == '\\':
                out.append(s[i:i+2]); i += 2; continue
            if ch == q:
                out.append('"'); q = None
            elif ch == '"' and q == "'":
                out.append('\\"')
            else:
                out.append(ch)
        elif ch in "'\"":
            q = ch; out.append('"')
        else:
            out.append(ch)
        i += 1
    t = ''.join(out)
    t = re.sub(r',\s*([\]}])', r'\1', t)
    return json.loads(t)

# 1) 一覧（catalog.js の NZ）と、トップの特集カード（home.js の F）
cat = read('catalog.js')
nz = js_obj(re.search(r'window\.NZ = (\[.*?\n\]);', cat, re.S).group(1))
home = read('home.js')
F = js_obj(re.search(r'var F=(\{.*?\n  \});', home, re.S).group(1))

KIJI = {'gokui', 'giho', 'jiji', 'column', 'tebiki'}
def path_to_file(p):
    p = p.split('?')[0]
    if p == '/':
        return 'index.html'
    if p.endswith('/'):
        return p.strip('/') + '/index.html'
    for cand in (p.strip('/') + '.html', p.strip('/') + '/index.html'):
        if os.path.exists(os.path.join(ROOT, cand)):
            return cand
    return None

def split_html(html):
    m = re.search(r'<html([^>]*)>', html, re.I)
    html_attr = m.group(1) if m else ' lang="ja"'
    head = re.search(r'<head[^>]*>(.*?)</head>', html, re.S | re.I).group(1)
    b = re.search(r'<body([^>]*)>(.*)</body>', html, re.S | re.I)
    return html_attr.strip(), head.strip('\n'), b.group(1).strip(), b.group(2).strip('\n')

def meta(head, prop):
    m = re.search(r'<meta (?:name|property)="%s" content="([^"]*)"' % re.escape(prop), head)
    return m.group(1) if m else ''

LASTMOD = dict(re.findall(r'<loc>https://nennainyushi\.com([^<]*)</loc><lastmod>([^<]*)</lastmod>', read('sitemap.xml')))
pages, used = [], set()
for i, x in enumerate(nz):
    f = path_to_file(x['p'])
    if not f:
        print('見つからない:', x['p'], file=sys.stderr); continue
    ha, head, ba, body = split_html(read(f))
    ft = F.get(x['p'])
    pages.append({
        'type': 'nz_kiji' if x['c'] in KIJI else 'nz_asobu',
        'term': x['c'] if x['p'] != '/shindan' else 'shindan',
        'path': x['p'], 'file': f, 'title': x['t'], 'excerpt': x.get('h', ''),
        'm': x.get('m', ''), 'th': x.get('th', ''), 'q': x.get('q', ''), 'tg': x.get('tg', ''),
        'order': i,
        'feed': ({'cover': ft[0], 'head': ft[1], 'new': ft[2], 'order': list(F).index(x['p'])} if ft else None),
        'html_attr': ha, 'body_attr': ba, 'head': head, 'body': body, 'lastmod': LASTMOD.get(x['p'], ''),
    })
    used.add(f)

# 記事タブの「大学別」（index.html の #dgl の並び）。/daigaku/ は記事（種類：大学別）、柱のページは固定ページ
idx = read('index.html')
dgm = re.search(r'<div id="dgl" hidden>(.*?)</div>', idx, re.S)
DGL = re.findall(r'<a class="fi" href="([^"]+)"><img src="([^"]+)"[^>]*><span class="hl">(.*?)</span><span class="mt">(.*?)</span></a>', dgm.group(1)) if dgm else []
dg_fixed = []
for i, (p, img, hl, mt) in enumerate(DGL):
    f = path_to_file(p)
    if not f or f in used:
        continue
    ha, head, ba, body = split_html(read(f))
    title = re.sub(r'<[^>]+>', '', hl)
    is_dai = p.startswith('/daigaku/')
    pages.append({'type': 'nz_kiji' if is_dai else 'page', 'term': 'daigaku' if is_dai else '', 'path': p, 'file': f,
                  'title': title, 'excerpt': meta(head, 'description'), 'm': '', 'th': '', 'q': '', 'tg': '', 'order': 1000 + i,
                  'feed': None, 'dg': {'img': img, 'hl': hl, 'mt': mt, 'order': i},
                  'html_attr': ha, 'body_attr': ba, 'head': head, 'body': body, 'lastmod': LASTMOD.get(p, '')})
    used.add(f)

# 固定ページ（記事・遊ぶ以外で、管理画面から直せるようにするもの）
FIXED = [('/', 'ホーム'), ('/about', '運営者情報'), ('/privacy', 'プライバシーポリシー'),
         ('/jiji/', '時事解説のまとめ'), ('/tebiki', '攻略の手引き'), ('/soudan', '無料Zoom相談')]
for p, name in FIXED:
    f = path_to_file(p)
    if not f or f in used:
        continue
    ha, head, ba, body = split_html(read(f))
    pages.append({'type': 'page', 'term': '', 'path': p, 'file': f, 'title': name,
                  'excerpt': meta(head, 'description'), 'html_attr': ha, 'body_attr': ba,
                  'head': head, 'body': body, 'lastmod': LASTMOD.get(p, '')})
    used.add(f)

# 2) そのまま置くファイル
files = subprocess.check_output(['git', 'ls-files'], cwd=ROOT, text=True).split('\n')
SKIP_DIR = ('functions/', 'wordpress/', '.github/')
SKIP = {'_routes.json', 'wrangler.toml', 'catalog.js', 'sitemap.xml', '.gitignore', 'README.md', 'CLAUDE.md'}
static = []
for f in files:
    if not f or f in used or f in SKIP or f.startswith(SKIP_DIR):
        continue
    _b = open(os.path.join(ROOT, f), 'rb').read()
    static.append([f, len(_b), hashlib.sha1(_b).hexdigest()[:12]])

# トップのタブのURLの題名・説明と、学部ページの旧URL（functions/_middleware.js から）
mw = read('functions/_middleware.js')
tabs = js_obj(re.search(r'const TABS = (\{.*?\n\});', mw, re.S).group(1)) if 'const TABS' in mw else {}
fac = re.findall(r"'([a-z]+)'", re.search(r'const FAC = new Set\(\[(.*?)\]\)', mw).group(1)) if 'const FAC' in mw else []

ref = subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=ROOT, text=True).strip()
os.makedirs(OUT, exist_ok=True)
with open(os.path.join(OUT, 'pages.json'), 'w', encoding='utf-8') as fo:
    json.dump({'ref': ref, 'catalog': cat, 'tabs': tabs, 'fac': fac, 'pages': pages}, fo, ensure_ascii=False)
# サイトマップのうち、ページとして取り込まない分（タブのURL、辞典の静的ページ /kw/ など）
_have = {pg['path'] for pg in pages}
_extra = [[p or '/', m] for p, m in re.findall(r'<loc>https://nennainyushi\.com([^<]*)</loc><lastmod>([^<]*)</lastmod>', read('sitemap.xml')) if (p or '/') not in _have]
with open(os.path.join(OUT, 'sitemap-extra.json'), 'w', encoding='utf-8') as fo:
    json.dump(_extra, fo, ensure_ascii=False)
with open(os.path.join(OUT, 'static.json'), 'w', encoding='utf-8') as fo:
    json.dump({'ref': ref, 'repo': 'gekidansuigunsen-dot/nennai-zemi', 'files': static}, fo, ensure_ascii=False)
print('ページ', len(pages), '／ファイル', len(static), '（%.1fMB）' % (sum(x[1] for x in static) / 1e6), '／', ref[:7])
