# -*- coding: utf-8 -*-
"""大学別ページ（/daigaku/）に「選考方法」のタイルを入れる（RYO 2026-12-22）。
使い方: python3 .github/scripts/senko.py
中身は senko.txt（1行=1方式）。ページの本文に書かれていることだけを入れ、読み取れないものは「要項で確認」にする。
見た目は出願資格のタイル（daigaku.css の .el）をそのまま使う。目次のすぐ上に入れ、目次にも1行足す。
<!--sen--> 〜 <!--/sen--> の間を毎回入れ替えるので、何度走らせてもよい。
同じ中身を hub/senko.json にも書き出す（一覧ページ用。state: ある / 一部 / なし / 確認）。"""
import html, json, os, re, sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')

# 種類: (表示名, 絵)
KIND = {
    '書類': ('書類', '<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"/>'),
    '課題': ('課題・レポート', '<path d="M4 20l1-4L16 5l3 3L8 19zM13 8l3 3M13 20h7"/>'),
    '小論文': ('小論文', '<path d="M5 4h14v16H5zM9 4v16M14 4v16M5 12h14"/>'),
    '面接': ('面接', '<circle cx="7.5" cy="8" r="2.5"/><circle cx="16.5" cy="8" r="2.5"/><path d="M3 19v-2a4 4 0 0 1 4-4h1a3 3 0 0 1 3 3v3M13 19v-3a3 3 0 0 1 3-3h1a4 4 0 0 1 4 4v2"/>'),
    'プレゼン': ('プレゼン', '<path d="M4 4h16M5 4v11h14V4M12 15v5M9 20h6M9 11l2-2 2 1 2-3"/>'),
    '討論': ('討論', '<path d="M4 5h11v8H9l-3 3v-3H4zM18 9h2v8h-2v3l-3-3h-4"/>'),
    '学力': ('学力試験', '<path d="M5 3h14v18H5zM8 8l1.5 1.5L12 7M8 15l1.5 1.5L12 14M14 8h2M14 15h2"/>'),
    '共テ': ('共通テスト', '<path d="M3 9l9-4 9 4-9 4zM7 11v5c3 2 7 2 10 0v-5M21 9v5"/>'),
    '実技': ('実技', '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>'),
}
# ないこと・わからないことを、はっきり書く種類（受験生が先に知りたいもの）
MAIN = ['小論文', '面接', '学力', '共テ']


def load():
    out = {}
    for n, line in enumerate(open(os.path.join(ROOT, '.github', 'scripts', 'senko.txt'), encoding='utf-8'), 1):
        line = line.strip()
        if not line or line.startswith('#'):
            continue
        slug, name, full, *cells = line.split('|')
        if full not in ('完', '未'):
            sys.exit(f'senko.txt {n}行目: 3つめは 完 か 未')
        items, none = {}, []
        for c in cells:
            if c.startswith('無='):
                none += c[2:].split('・')
                continue
            m = re.match(r'(△?)([^=]+)=([^;]+)(?:;(.+))?$', c)
            if not m or m[2] not in KIND or m[2] in items:
                sys.exit(f'senko.txt {n}行目: 読めない「{c}」')
            items[m[2]] = {'state': '一部' if m[1] else 'ある', 'value': m[3], 'note': m[4] or ''}
        if set(none) - set(KIND) or set(none) & set(items):
            sys.exit(f'senko.txt {n}行目: 無= の種類がおかしい')
        for k in KIND:
            if k not in items:
                items[k] = {'state': 'なし' if full == '完' or k in none else '確認'}
        out.setdefault(slug, []).append({'name': name, 'full': full == '完', 'items': {k: items[k] for k in KIND}})
    return out


def tile(cls, key, label, value, note='', part=False):
    wide = ' w' if len(value) > (11 if cls == 'rq' else 9) or len(note) > 46 else ''
    icon = KIND[key][1] if key else '<circle cx="12" cy="12" r="8"/><path d="M8 12h8"/>'
    if cls == 'ck':
        icon = '<circle cx="12" cy="12" r="8"/><path d="M12 8v5M12 16v.1"/>'
    return (f'<li class="{cls}{wide}"><p class="el-k"><svg viewBox="0 0 24 24" aria-hidden="true">{icon}</svg>{label}'
            + ('<i>一部</i>' if part else '') + f'</p><p class="el-v">{html.escape(value, quote=False)}</p>'
            + (f'<p class="el-n">{html.escape(note, quote=False)}</p>' if note else '') + '</li>')


def block(groups):
    out = []
    for g in groups:
        it = g['items']
        have = [k for k in KIND if it[k]['state'] in ('ある', '一部')]
        tiles = [tile('rq', k, KIND[k][0], it[k]['value'], it[k]['note'], it[k]['state'] == '一部') for k in have]
        # 出願時に小論文の課題を出す方式では「当日の小論文」がない、と書き分ける
        no = ['当日の小論文' if k == '小論文' and '課題' in have else KIND[k][0] for k in MAIN if it[k]['state'] == 'なし']
        ck = [KIND[k][0] for k in MAIN if it[k]['state'] == '確認']
        if no:
            tiles.append(tile('no', '', 'ない試験', '、'.join(no)))
        if ck:
            tiles.append(tile('ck', '', '要項で確認', '、'.join(ck) if have or no else '選考の内容'))
        out.append((f'<p class="el-g">{html.escape(g["name"], quote=False)}</p>' if g['name'] else '') + f'<ul class="el-t">{"".join(tiles)}</ul>')
    return ('<!--sen--><section class="el" id="senko" aria-labelledby="sen-h"><h2 id="sen-h">選考方法</h2>'
            '<p class="el-l">何で選ばれるかを、このページの内容から整理しました。「一部」は学部・学科によって違うものです。'
            '<span class="lg"><b class="rq">ある</b><b class="no">ない</b><b class="ck">要項で確認</b></span></p>'
            + ''.join(out) + '<p class="el-f">時間・字数・配点は変わることがあります。出願の前に、その年度の募集要項で必ず確かめてください。</p></section><!--/sen-->')


TOC = '<li><a href="#senko"><i>＊</i><span>選考方法</span></a></li>'
TOC_EL = '<li><a href="#elig"><i>＊</i><span>出願資格</span></a></li>'


def run():
    data = load()
    d = os.path.join(ROOT, 'daigaku')
    pages = sorted(f[:-5] for f in os.listdir(d) if f.endswith('.html'))
    for slug in sorted(set(data) - set(pages)):
        print('ページがない:', slug)
    for slug in pages:
        p = os.path.join(d, slug + '.html')
        old = open(p, encoding='utf-8').read()
        h = re.sub(r'<!--sen-->.*?<!--/sen-->\n?', '', old, flags=re.S).replace(TOC, '')
        if slug in data:
            if h.count('<nav class="toc"') != 1 or h.count(TOC_EL) != 1:
                sys.exit(f'{slug}: 目次の形が違う')
            h = h.replace('<nav class="toc"', block(data[slug]) + '\n<nav class="toc"').replace(TOC_EL, TOC_EL + TOC)
        else:
            print('senko.txt に行がない:', slug)
        if h != old:
            open(p, 'w', encoding='utf-8').write(h)
    json.dump({s: data[s] for s in sorted(data) if s in pages}, open(os.path.join(ROOT, 'hub', 'senko.json'), 'w', encoding='utf-8'),
              ensure_ascii=False, indent=1)
    print('ok', len(set(data) & set(pages)), 'ページ')


if __name__ == '__main__':
    run()
