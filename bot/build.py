#!/usr/bin/env python3
"""サイトに質問する（チャットボット）の索引を作る。
サイト内のページを見出しごとの段落に分け、bot/data.js に書き出す。
答えはここにある本文をそのまま引用するだけなので、サイトに載っていないことは答えない。
使い方: リポジトリの一番上で  python3 bot/build.py  （ページを足したら毎回。?v= も上げる）"""
import glob, json, os, re, hashlib
from bs4 import BeautifulSoup

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SKIP = re.compile(r'^(kw/|lab/|stats/|kekka/|offline|google|dark/|bot/)')
DROP_SEC = re.compile(r'^(出典|参考|目次|あわせて読む|次に読むなら|この(記事|コラム)とつながる|関連|シェア)')
DROP_CLS = re.compile(r'(^|\s)(nza|nzf|lc|lc-|tabbar|nz-tabbar|next|nz-next|crumb|bc|toc|share|gift|tebiki-cta|kwcol|colink|progress|topbar)(\s|$)')
BLOCK = ['p', 'li', 'dd', 'td', 'th', 'figcaption', 'blockquote', 'summary', 'dt']
HEAD = ['h1', 'h2', 'h3']

def clean(t):
    return re.sub(r'\s+', ' ', t).strip()

def page(path):
    rel = os.path.relpath(path, ROOT)
    if SKIP.match(rel):
        return None
    s = BeautifulSoup(open(path, encoding='utf-8').read(), 'html.parser')
    if s.find('meta', attrs={'name': 'robots', 'content': re.compile('noindex')}):
        return None
    can = s.find('link', rel='canonical')
    url = re.sub(r'^https?://[^/]+', '', can['href']) if can and can.get('href') else '/' + rel.replace('index.html', '').replace('.html', '')
    title = clean((s.title.string or '') if s.title else '')
    title = re.split(r'[｜|]', title)[0].strip()
    title = re.sub(r'^【[^】]*】', '', title).strip()
    desc = s.find('meta', attrs={'name': 'description'})
    desc = clean(desc['content']) if desc and desc.get('content') else ''
    root = s.find('main') or s.body
    if root is None:
        return None
    for x in root.find_all(['script', 'style', 'svg', 'nav', 'footer', 'noscript', 'form', 'button', 'aside']):
        x.decompose()
    for x in root.find_all(class_=True):
        if x.decomposed if hasattr(x, 'decomposed') else False:
            continue
        c = ' '.join(x.get('class') or [])
        if DROP_CLS.search(c):
            x.decompose()
    secs, cur, buf = [], '', []
    def flush():
        if buf and not DROP_SEC.match(cur):
            txt = clean(' '.join(buf))
            if len(txt) >= 12:
                secs.append([cur, txt[:240]])
    seen = set()
    for el in root.find_all(HEAD + BLOCK):
        if el.name in HEAD:
            flush(); buf = []
            cur = clean(el.get_text(' '))[:60]
            continue
        if el.find_parent(BLOCK) is not None:  # 入れ子の重複を避ける
            continue
        t = clean(el.get_text(' '))
        if len(t) < 4 or t in seen:
            continue
        seen.add(t); buf.append(t)
    flush()
    if not title:
        return None
    return {'u': url, 't': title, 'd': desc, 's': secs, 'th': thumb(s, url)}

def thumb(s, url):
    """サムネイル（/og/thumb/<名前>.jpg）。OGP画像と同じ名前か、URLから決める（next.js と同じ決め方）"""
    names = []
    og = s.find('meta', attrs={'property': 'og:image'})
    if og and og.get('content'):
        names.append(os.path.splitext(os.path.basename(og['content'].split('?')[0]))[0])
    m = re.match(r'^/(column|daigaku|jiji|giho)/([a-z0-9-]+)$', url)
    if m: names.append(m.group(1) + '-' + m.group(2))
    m = re.match(r'^/gakubu/([a-z0-9-]+)$', url)
    if m: names.append(m.group(1))
    names.append(url.strip('/').replace('/', '-'))
    for n in names:
        if n and os.path.exists(os.path.join(ROOT, 'og', 'thumb', n + '.jpg')):
            return n
    return ''

def main():
    files = sorted(glob.glob(os.path.join(ROOT, '**', '*.html'), recursive=True))
    out = []
    for f in files:
        p = page(f)
        if p and (p['s'] or p['d']):
            out.append([p['u'], p['t'], p['d'], p['s'], p['th']])
    js = ('/* サイトに質問する の索引（bot/build.py が生成。手で直さない） */\n'
          'window.NZ_BOT=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
    open(os.path.join(ROOT, 'bot', 'data.js'), 'w', encoding='utf-8').write(js)
    h = hashlib.sha1(js.encode()).hexdigest()[:7]
    cj = os.path.join(ROOT, 'bot', 'chat.js')
    if os.path.exists(cj):  # chat.js が読む索引の番号を合わせる
        c = open(cj, encoding='utf-8').read()
        open(cj, 'w', encoding='utf-8').write(re.sub(r"var DV='[0-9a-f]*'", "var DV='" + h + "'", c))
    print(len(out), 'pages', sum(len(p[3]) for p in out), 'sections', len(js.encode()) // 1024, 'KB',
          'hash', hashlib.sha1(js.encode()).hexdigest()[:7])

main()
