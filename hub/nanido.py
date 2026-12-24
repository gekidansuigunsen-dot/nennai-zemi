#!/usr/bin/env python3
"""総合型選抜・学校推薦型選抜の難易度ランキング（/nanido）の点数を計算して hub/nanido.json に書く。
  python3 hub/nanido.py
元データは hub/nanido.txt。志願と合格の人数が、その大学別ページの本文にあるかも確かめる（無ければ止まる）。
配点を変えるときは下の表だけを直す。ページの「点数のつけ方」は hub/build-hubs.js がこの JSON から作る。"""
import html, json, math, os, re, sys
from decimal import Decimal, ROUND_HALF_UP

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
MIN_APPLY = 20  # 志願（受験）がこれより少ない入試は、1人の差で倍率が大きく動くので入れない
BAIRITSU_MAX, BAIRITSU_CAP = 38, 10  # 10倍で満点。対数なので 2倍→4倍 と 4倍→8倍 で増える点が同じ
HYOTEI = [(4.3, 11), (4.0, 9), (3.8, 7), (3.5, 5), (3.0, 2)]
EIGO = {'0': 0, 'S': 1, 'J': 1, '2': 4, 'M': 6, 'P': 8, '1': 11}
JISSEKI = {'-': 0, 'J': 3, 'Jh': 1.5}
GENTEI = 3  # Q：校長の推薦で、1校から出せる人数に上限がある（出す前に校内で選ばれる）
JOKEN_MAX = 22
SENKO = {'K': 8, 'G': 5, 'S': 4, 'M': 3, 'P': 3, 'D': 3, 'T': 3, 'R': 2}
SENKO_MAX = 15
GUN = {'A': 25, 'B': 20, 'C': 15, 'D': 10, 'E': 5, 'F': 0}
# 大学別ページには無いが、大学の公式の入試結果で確かめた人数（同志社大学「2026年度 自己推薦入学試験 志願者・受験者・合格者数」、東京大学「学校推薦型選抜 志願者数・合格者数の推移」）
OFFICIAL = {('doshisha-sougou', 32, 29), ('doshisha-sougou', 20, 16)} | {('todai-suisen', a, b) for a, b in
            [(17, 9), (24, 7), (17, 7), (20, 7), (18, 5), (16, 7), (16, 2), (10, 2)]}

def half(code):
    return (code[:-1], 0.5) if code.endswith('h') else (code, 1)

def hyotei(code):
    c, k = half(code)
    return next((p for v, p in HYOTEI if float(c) >= v), 0) * k

def eigo(code):
    c, k = half(code)
    return EIGO[c] * k

def bairitsu(a, b):
    return str((Decimal(a) / Decimal(b)).quantize(Decimal('0.1'), ROUND_HALF_UP))

def page_text(slug):
    s = open(os.path.join(ROOT, 'daigaku', slug + '.html'), encoding='utf-8').read()
    s = html.unescape(re.sub(r'<[^>]+>', ' ', re.sub(r'<(script|style)[\s\S]*?</\1>', '', s)))
    return re.sub(r'\s+', ' ', s.replace(',', ''))

rows, errors, texts, seen = [], [], {}, set()
for n, line in enumerate(open(os.path.join(ROOT, 'hub/nanido.txt'), encoding='utf-8'), 1):
    line = line.strip()
    if not line or line.startswith('#'): continue
    f = line.split('|')
    if len(f) != 15: sys.exit(f'nanido.txt {n}行目: 項目が15個ではない: {line}')
    univ, name, sk, bunri, slug, gun, a, b, kind, year, h, e, j, s, note = f
    if bunri not in ('文', '理', '両') or sk not in ('総', '推') or kind not in ('志', '受', '入'): sys.exit(f'nanido.txt {n}行目: 区分が違う: {line}')
    years = list(zip([int(x) for x in a.split('+')], [int(x) for x in b.split('+')], strict=True))  # 3年分を足した入試は「9+12+10」
    a, b = sum(x for x, _ in years), sum(y for _, y in years)
    if (univ, name, sk) in seen: errors.append(f'{n}: 同じ入試が2つある {univ} {name}')
    seen.add((univ, name, sk))
    if a < MIN_APPLY: errors.append(f'{n}: 志願が{MIN_APPLY}人未満 {univ} {name}')
    t = texts.setdefault(slug, page_text(slug))
    # 「志願→合格」の並び（間に一次合格の人数があってもよい）。無ければ、志願と合格がすぐ近くに書かれているか
    split = slug == 'seijo-sougou' and re.search(rf'(?<!\d){a}→', t) and re.search(rf'→{b}(?!\d)', t)  # 一次と二次で表が分かれている
    for x, y in years:
        pair = rf'(?<!\d){x} ?人? ?→( ?\d+ ?人? ?→)* ?{y}(?!\d)'
        near = rf'(?<!\d){x}(?!\d)[^。]{{1,30}}?(?<![\d.]){y}(?![\d.])'
        if (slug, x, y) not in OFFICIAL and not re.search(pair, t) and not split:
            m = re.search(near, t)
            if m: print('近くの数字で確認:', univ, name, '|', m[0])
            else: errors.append(f'{n}: 人数がページに無い {univ} {name} {x}→{y}')
    joken = min(JOKEN_MAX, hyotei(h) + eigo(e) + JISSEKI[j.replace('Q', '') or '-'] + ('Q' in j) * GENTEI)
    pt = {'bairitsu': min(BAIRITSU_MAX, BAIRITSU_MAX * math.log10(a / b) / math.log10(BAIRITSU_CAP)),
          'joken': joken, 'senko': min(SENKO_MAX, sum(SENKO[c] for c in s)), 'gun': GUN[gun]}
    rows.append({'u': univ, 'n': name, 't': sk, 'f': bunri, 's': slug, 'a': a, 'b': b, 'kind': kind, 'y': year.replace('-', '〜'), 'r': bairitsu(a, b), 'x': note,
                 'p': {k: round(v, 1) for k, v in pt.items()}, 'total': round(sum(pt.values()), 1)})
if errors: sys.exit('\n'.join(errors))
rows.sort(key=lambda r: (-r['total'], -r['a'] / r['b'], r['u'], r['n']))
for i, r in enumerate(rows): r['rank'] = i + 1  # 同じ点なら倍率の高いほうを上に
out = {'n': len(rows), 'sou': sum(r['t'] == '総' for r in rows), 'sui': sum(r['t'] == '推' for r in rows), 'univ': len({r['u'] for r in rows}), 'min': MIN_APPLY,
       'max': {'bairitsu': BAIRITSU_MAX, 'joken': JOKEN_MAX, 'senko': SENKO_MAX, 'gun': max(GUN.values())}, 'rows': rows}
rows_json = ',\n'.join(json.dumps(r, ensure_ascii=False, separators=(',', ':')) for r in rows)
head = json.dumps({k: v for k, v in out.items() if k != 'rows'}, ensure_ascii=False)
open(os.path.join(ROOT, 'hub/nanido.json'), 'w', encoding='utf-8').write(head[:-1] + ', "rows": [\n' + rows_json + '\n]}\n')
print(out['n'], '入試', out['univ'], '大学')
