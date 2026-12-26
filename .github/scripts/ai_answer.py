# -*- coding: utf-8 -*-
"""大学別ページ（/daigaku/）の表紙のすぐ下に「問いと答え」を一段入れる（AIの回答に引用されやすくする, 2026-12-21）。
使い方: python3 .github/scripts/ai_answer.py
答えは、そのページにすでに載っている事実だけで書く（新しい数字は足さない）。
<!--ans--> 〜 <!--/ans--> の間を毎回入れ替えるので、何度走らせてもよい。"""
import html, json, os, re

ROOT = os.path.join(os.path.dirname(__file__), '..', '..')

# slug: (問い, 答え（HTML）)。中身は ai_answer.txt（1行1ページ: slug|問い|答え、【】が黄色マーカー）
ANS = {}
for _line in open(os.path.join(os.path.dirname(__file__), 'ai_answer.txt'), encoding='utf-8'):
    _line = _line.strip()
    if not _line or _line.startswith('#'):
        continue
    _slug, _q, _a = _line.split('|')
    ANS[_slug] = (_q, html.escape(_a, quote=False).replace('【', '<mark>').replace('】', '</mark>'))


def jdate(d):
    y, m, dd = d.split('-')
    return f'{int(y)}年{int(m)}月{int(dd)}日'


def block(q, a, mod):
    return ('<!--ans--><section class="ans" aria-labelledby="ans-h"><h2 id="ans-h">' + html.escape(q).replace('、', '、<br>', 1) + '</h2>'
            f'<p class="a">{a}</p>'
            f'<p class="m">大学の募集要項・入試結果から（<a href="#src-h">出典</a>）｜更新 <time datetime="{mod}">{jdate(mod)}</time></p></section><!--/ans-->')


def run():
    for slug, (q, a) in ANS.items():
        p = os.path.join(ROOT, 'daigaku', slug + '.html')
        h = open(p, encoding='utf-8').read()
        h = re.sub(r'\n?<!--ans-->.*?<!--/ans-->', '', h, flags=re.S)
        mod = re.search(r'"dateModified": ?"([^"]+)"', h).group(1)
        i = h.index('<section class="st"')
        j = h.index('</section>', i) + len('</section>')
        h = h[:j] + '\n' + block(q, a, mod) + h[j:]
        # 構造化データの記事に、同じ答えを要約（abstract）として持たせる
        plain = re.sub(r'<[^>]+>', '', a)
        h = re.sub(r'("@type": "Article", "headline": "[^"]*", )("abstract": "[^"]*", )?',
                   lambda m: m.group(1) + '"abstract": ' + json.dumps(plain, ensure_ascii=False) + ', ', h, count=1)
        open(p, 'w', encoding='utf-8').write(h)
        print('ok', slug)


if __name__ == '__main__':
    run()
