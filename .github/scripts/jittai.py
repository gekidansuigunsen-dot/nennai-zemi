#!/usr/bin/env python3
"""年内入試の実態調査（/jittai）の数字を数えて hub/jittai.json に書く。
  python3 .github/scripts/jittai.py
出どころ（どれも大学別ページで公式の要項・入試結果から確かめた値）:
  hub/joken.json   評定・英語・併願      hub/senko.json   選考方法・共通テスト
  bairitsu.html    大学全体の倍率        hub/jittai-nenhi.json   前の年と比べられる入試（公式の入試結果と照合済み）
数えるのは大学の数。1つの大学に学部別のページがいくつあっても1と数える。読み取れなかった大学は分母にも入れない。"""
import collections, html, json, os, re, statistics
from decimal import Decimal, ROUND_HALF_UP

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
J = lambda p: json.load(open(os.path.join(ROOT, p), encoding='utf-8'))
SKIP = {'kamiyama-kosen', 'keio-tsushin'}  # 高専と通信教育課程は大学の数に入れない
short = lambda u: re.split(r'[ 　]', u)[0]

jk, sen = J('hub/joken.json'), J('hub/senko.json')
rows = [r for r in jk['rows'] if r['s'] not in SKIP]
univ, yomi, page = {}, {}, {}
for x in jk['univ']:
    if x['s'] in SKIP: continue
    u = short(x['u'])
    univ[u] = x['k'] != 'shi'
    yomi.setdefault(u, x['y'])
    page.setdefault(u, []).append(x['s'])
s2u = {s: u for u, v in page.items() for s in v}

# 値の書き方から自動で読めないが、ページ本文で確かめられるもの
HYOTEI_NONE = {'juntendo-sougou', 'fukuoka-suisen', 'daito-sougou', 'fukushima-sougou'}   # 一部の学部・方式は評定の基準なし
KYOTSU_NONE = {'hiroshima-sougou': 'Ⅰ型', 'gunma-suisen': '情報・理工など', 'hyokyo-suisen': '総合型選抜', 'tmu-suisen': '多くの学科', 'saitama-sougou': '総合型の生体制御・情報工など'}

def out(hits, known):
    """hits = {大学: ページ}。リンク先はその条件を確かめたページ"""
    known = set(known) | set(hits)
    c = lambda us, p: sum(1 for u in us if univ[u] == p)
    return {'n': len(hits), 'of': len(known), 'pub': [c(hits, True), c(known, True)], 'pri': [c(hits, False), c(known, False)],
            'list': [[hits[u], u] for u in sorted(hits, key=lambda u: yomi[u])]}

def first(rs):
    d = {}
    for r in rs: d.setdefault(s2u[r['s']], r['s'])
    return d

R = {}
# 1 評定
h = [r for r in rows if r.get('h') and r['h'][2]]
none = first(r for r in h if r['h'][2] == 'none')
for s in HYOTEI_NONE: none.setdefault(s2u[s], s)
R['hyotei'] = out(none, {s2u[r['s']] for r in h})
low = {}
for r in h:
    if r['h'][2] == 'num': low.setdefault(s2u[r['s']], []).append(r['h'][3])
band = lambda v: 0 if v < 3.5 else 1 if v < 3.8 else 2 if v < 4 else 3
R['hyotei_low'] = {k: [sum(1 for u, v in low.items() if univ[u] == p and band(min(v)) == b) for b in range(4)] for k, p in (('pub', True), ('pri', False))}
# 2 共通テストなしで受けられる国公立
ks = {}
for s, ms in sen.items():
    if s in s2u and any(m['items']['共テ']['state'] == 'なし' for m in ms): ks.setdefault(s2u[s], s)
for s in KYOTSU_NONE: ks.setdefault(s2u[s], s)
R['kyotsu'] = out({u: s for u, s in ks.items() if univ[u]}, {u for u in univ if univ[u]})
# 3 併願
g = [r for r in rows if r.get('g') and r['g'][2]]
R['heigan'] = out(first(r for r in g if r['g'][2] in ('yes', 'part')), {s2u[r['s']] for r in g})
# 4 英検
R['eiken2'] = out(first(r for r in rows if r.get('e') and r['e'][2] == '2kyu'), [])
R['eiken1'] = out(first(r for r in rows if r.get('e') and r['e'][2] == 'jun1' and re.search(r'準1級|2304|B2', r['e'][0])), [])
# 5 選考
st = lambda m, k: m['items'][k]['state']
S = [(s, m) for s, ms in sen.items() if s in s2u for m in ms]
pick = lambda f: {s2u[s]: s for s, m in reversed(S) if f(m)}
full = {s2u[s] for s, m in S if m['full']}
R['mensetsu'] = out(pick(lambda m: st(m, '面接') in ('ある', '一部')), {s2u[s] for s, m in S if st(m, '面接') != '確認'})
R['mensetsu_dake'] = out(pick(lambda m: st(m, '面接') == 'ある' and all(st(m, k) == 'なし' for k in ('小論文', '学力', '共テ', '討論', '実技', '課題'))), full)
R['shoron_nashi'] = out(pick(lambda m: st(m, '小論文') == 'なし' and st(m, '課題') == 'なし'), full)

# 6 倍率：大学全体（または全学部の合計）の数字がある入試だけ
r1 = lambda a, b: float((Decimal(a) / Decimal(b)).quantize(Decimal('0.1'), ROUND_HALF_UP))
WHOLE = re.compile(r'全体|合計|の計|全12学部|総合選抜型入試|基礎学力テスト型入試$|AO型推薦入試／|TypeⅠ／|Ⅰ期（面接型）／|英語外部試験利用|（前期）／')
DROP = re.compile(r'指定校|一次試験|第1次選考|3学科の合計')
t = re.findall(r'<table class="stk">.*?</table>', open(os.path.join(ROOT, 'bairitsu.html'), encoding='utf-8').read(), re.S)[0]
slug_of = lambda tr: re.search(r'/daigaku/([\w-]+)', tr).group(1)
B = []
for tr in re.findall(r'<tr>.*?</tr>', t, re.S)[1:]:
    c = [html.unescape(re.sub('<[^>]+>', '', x)) for x in re.findall(r'<t[hd][^>]*>(.*?)</t[hd]>', tr, re.S)]
    if not WHOLE.search(c[1]) or DROP.search(c[1]) or '学部' in c[0] and slug_of(tr) != 'kokugakuin-kanko': continue
    slug = slug_of(tr)
    ns = re.findall(r'([\d,]+)→(?:合格)?([\d,]+)人?', c[3])
    vs = re.findall(r'(\d+\.\d+)倍', re.sub(r'（[^）]*倍[^）]*）', '', c[4]))
    names = c[1].split('／') if len(ns) > 1 else [c[1]]
    # 人数が出ていない行・募集人員に対する倍率だけの行は、同じ物差しで比べられないので数えない
    if not ns or '募集人員に対する' in c[4]: continue
    if len(ns) == 1 and len(vs) > 1 and '全体' in c[1].split('／')[0]: names, vs = c[1].split('／')[:1], vs[:1]
    vs = [str(r1(v, '1')) for v in vs]   # 小数2けたで発表している大学がある
    assert len(ns) == len(vs) == len(names), c
    for (a, p), v, nm in zip(ns, vs, names):
        if '共同獣医' in nm: continue   # 1学科だけの数字
        a, p = int(a.replace(',', '')), int(p.replace(',', ''))
        assert r1(a, p) == float(v), (c, r1(a, p))
        B.append({'s': slug, 'u': short(c[0]), 'n': re.sub(r'（(大学)?全体）', '', nm), 'y': int(c[2]), 'a': a, 'p': p, 'v': float(v), 'pub': univ[s2u[slug]]})
V = sorted(b['v'] for b in B)
med = lambda f: float(Decimal(str(statistics.median(b['v'] for b in B if f(b)))).quantize(Decimal('0.1'), ROUND_HALF_UP))
R['bairitsu'] = {'n': len(B), 'univ': len({b['u'] for b in B}), 'med': med(lambda b: True), 'pub': med(lambda b: b['pub']), 'pri': med(lambda b: not b['pub']),
                 'npub': sum(b['pub'] for b in B), 'npri': sum(not b['pub'] for b in B),
                 'bands': [sum(v < 2 for v in V), sum(2 <= v < 3 for v in V), sum(3 <= v < 4 for v in V), sum(v >= 4 for v in V)],
                 'a': sum(b['a'] for b in B), 'p': sum(b['p'] for b in B), 'rows': sorted(B, key=lambda b: (yomi[s2u[b['s']]], b['n']))}
# 7 前の年と比べて
N = J('hub/jittai-nenhi.json')
for o in N: assert r1(o['a'], o['p']) == o['r'], o
up, dn = [o for o in N if o['r'] > o['q']], [o for o in N if o['r'] < o['q']]
R['nenhi'] = {'n': len(N), 'up': len(up), 'down': len(dn), 'same': len(N) - len(up) - len(dn),
              'by': [[u, sum(o['u'] == u for o in N), sum(o['u'] == u for o in up), sum(o['u'] == u for o in dn)] for u in sorted({o['u'] for o in N}, key=lambda u: yomi[u])],
              'tup': sorted(up, key=lambda o: (-o['r'] / o['q'], -o['a']))[:10], 'tdn': sorted(dn, key=lambda o: (o['r'] / o['q'], -o['a']))[:10]}
R['all'] = {'univ': len(univ), 'pub': sum(univ.values()), 'pri': sum(not v for v in univ.values()), 'pages': sum(len(v) for v in page.values()), 'method': len(S)}
json.dump(R, open(os.path.join(ROOT, 'hub/jittai.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
for k, v in R.items(): print(k, {a: b for a, b in v.items() if a not in ('list', 'rows', 'tup', 'tdn')} if isinstance(v, dict) else v)
print([(b['u'], b['n'], b['v']) for b in B])
print([u for u in univ if univ[u] and u not in {x[1] for x in R['kyotsu']['list']}])
