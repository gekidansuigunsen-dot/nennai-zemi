# -*- coding: utf-8 -*-
"""出願できる入試の「絞り込み」と、大学別ページの「あなたの評定で出せる？」のデータを作る。
  python3 -I hub/build-ckf.py
  daigaku/ckf.js … window.NZ_CKF = {n:[[印,学部の名前],…], k:{国公立のページ}, f:{"slug#方式名":"印 印"}, h:{"slug#方式名":"o" か "m"}}
                   評定平均の計算機（keisan.js）と、出願できる大学チェック（check.js）が使う。h は併願：o=できる、m=学科・方式で違うか要項で確認、書いていないもの=専願・第一志望
  daigaku/nd.js  … window.NZ_ND = {n:入試の数, s:{slug:[[入試の名前,順位],…]}}  大学別ページ（mine.js）が使う。順位は hub/nanido.json
大学や入試を足して daigaku/ck.js か hub/nanido.json が変わったら流し、変わったファイルの番号（ckf.js は build-keisan.js の FV、nd.js は nz_polish.py の VERS）を上げる。
学部の分け方は hub/gakubu.json（条件でさがす一覧）と同じ。大学別ページの本文に出てくる学部・学科の名前で分ける。
"""
import json, os, re
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
rd = lambda p: open(os.path.join(R, p), encoding='utf-8').read()
CAT = [  # 上から順に最初に当たった分類
    ('seiji', r'政治経済|政経学'), ('kango', r'看護'), ('shinri', r'心理'), ('yakugaku', r'^薬学|薬学部|薬学科'),
    ('eiyo', r'栄養|食物|食環境|食健康|食品'), ('hoiku', r'保育|こども|子ども|児童|幼児'), ('fukushi', r'福祉'), ('sports', r'スポーツ|体育'),
    ('kanko', r'観光|ホスピタリティ'), ('kenchiku', r'建築'), ('design', r'デザイン|芸術|美術|映画|写真|音楽|演劇|放送'),
    ('media', r'メディア|情報コミュニケーション'), ('ds', r'データサイエンス|情報|数理|INIAD'),
    ('gaikokugo', r'外国語|英語|英米|英文|言語|中国語|ドイツ語|フランス語|スペイン語|ロシア語'), ('nogaku', r'農|生命|動物|森林|生物資源|海洋|獣医'),
    ('riko', r'理工|工学|(?<![地管倫心病生文])理学(?!療法)|機械|電気|電子|物理|(?<!文)化学|数学科|数学専攻'),
    ('kokusai', r'国際|グローバル|異文化|多文化|地球社会共生|教養学部'), ('kyoiku', r'教育|教員'), ('seisaku', r'政策'), ('kankyo', r'環境'),
    ('hou', r'^法学部$|^法学科$|法律'), ('keizai', r'経済'), ('keiei', r'経営|商学|ビジネス|会計|マーケティング|^商学部$'), ('shakai', r'社会'),
    ('shingaku', r'神学'), ('bun', r'^文学部$|人文|文学科|史学|哲学|文学|文芸|歴史|地理|仏教|文化'),
]
NAME = [('bun', '文学'), ('gaikokugo', '外国語・英語'), ('kokusai', '国際'), ('hou', '法'), ('keizai', '経済'), ('keiei', '経営・商'), ('shakai', '社会'), ('seisaku', '政策'),
        ('kyoiku', '教育'), ('hoiku', '保育・こども'), ('shinri', '心理'), ('fukushi', '福祉'), ('kango', '看護'), ('yakugaku', '薬'), ('eiyo', '栄養・食物'), ('sports', 'スポーツ'),
        ('riko', '理工'), ('ds', '情報・データサイエンス'), ('kenchiku', '建築'), ('nogaku', '農・生命科学'), ('kankyo', '環境'), ('design', 'デザイン・芸術'), ('media', 'メディア'), ('kanko', '観光')]
TOK = re.compile(r'[一-龥ァ-ヶーＡ-Ｚ]{1,14}(?:学部|学科|学類|学群|学環|専攻)')
NEG = re.compile(r'^(?:って|の指定校|は募集な|（募集な|以外|を除|除く|は除|はなし|では実施し|は実施し|は対象外|は募集し)')
JUNK = re.compile(r'^(?:[一-龥ァ-ヶー]*?大学(?!校)|[一-龥ァ-ヶー]*?型(?=[一-龥]{2,}学[部科])|募集人員|若干名)')
SKIP = re.compile(r'^(?:複数|各|全|他|同|本学|当該|志望|希望|学部|学科)')
HAND = {  # 名前だけでは分からないものを手で決める
    'keio-sfc': 'seisaku kankyo ds', 'kokugakuin-kanko': 'kanko', 'nihon-kikikanri': 'seisaku', 'uec-suisen': 'riko ds', 'kit-suisen': 'riko ds kenchiku design nogaku',
    'toyo-rikei': 'riko ds nogaku eiyo kenchiku kankyo', 'hosei-career': 'kyoiku', 'hosei-riko': 'riko ds', 'hosei-joho': 'ds media', 'hosei-gis': 'kokusai', 'hosei-keiei': 'keiei', 'musashino-ningen': 'shinri fukushi',
    'aoyama-community': 'shakai', 'gakugei-suisen': 'kyoiku', 'obirin-sougou': 'kokusai keiei design fukushi kyoiku',
    'isct-sougou': 'riko ds kenchiku nogaku', 'kit-sougou': 'riko ds kenchiku design nogaku', 'musashi-media': 'media', 'meigaku-fukushi': 'fukushi'}

HANDM = {  # 1つのページの中で、入試ごとに学部が違うもの（ページ#方式）
    'meigaku-sougou#英文・国際経営': 'bun gaikokugo keiei', 'meigaku-sougou#社会福祉・政治': 'hou fukushi', 'meigaku-sougou#心理・消費情報環境法': 'shinri hou',
    'meigaku-sougou#国際B・グローバル法': 'hou kokusai', 'meigaku-sougou#芸術・社会・国際A': 'bun design shakai kokusai',
    'okayama-sougou#総合型選抜': 'bun hou keizai kyoiku riko kango yakugaku',
    'kanazawa-sougou#総合型選抜Ⅰ（経済・国際）': 'keizai kokusai', 'kanazawa-sougou#総合型選抜Ⅱ': 'bun hou kanko kyoiku riko ds nogaku design sports',
    'kansai-koubo#理系3学部': 'riko kenchiku nogaku', 'seinan-sougou#商学部以外': 'gaikokugo kokusai hou keizai hoiku shinri fukushi',
    'saitama-sougou#総合型 経済': 'keizai', 'saitama-sougou#総合型 生体制御・情報工': 'riko nogaku ds', 'saitama-sougou#学校推薦型選抜': 'bun kokusai kyoiku riko'}


def cat(t):
    c = next((s for s, rx in CAT if re.search(rx, t)), None)
    return {'seiji': ['keizai', 'hou']}.get(c, [c] if c and c != 'shingaku' else [])  # 政治経済学部は経済と法のどちらでも出す


def cats(text):
    out, text = [], re.sub(r'\d+(?=学部)', '', text)  # 「理工3学部」
    for m in TOK.finditer(text):
        t = JUNK.sub('', m.group()); t = t if len(t) >= 3 else m.group()
        if '副専攻' in t or '系学部' in t or '文理' in t or SKIP.match(t) or NEG.match(text[m.end():m.end() + 8]):
            continue
        out += [(c, t) for c in cat(t)]
    return out


def body(slug):
    h = rd('daigaku/%s.html' % slug)
    b = h[h.find('<body'):].split('<!--dgf')[0]
    b = re.sub(r'<script.*?</script>|<style.*?</style>|<nav.*?</nav>', '', b, flags=re.S)
    b = re.sub(r'<div class="nzp.*', '', b, flags=re.S).replace('<wbr>', '')
    return re.sub(r'<[^>]+>', ' ', b)


def js(p, name, note, d):
    open(os.path.join(R, p), 'w', encoding='utf-8').write('// %s（hub/build-ckf.py が生成。手で直さない）\nwindow.%s=%s;\n' % (note, name, json.dumps(d, ensure_ascii=False, separators=(',', ':'))))


CK = json.JSONDecoder().raw_decode(re.search(r'window\.NZ_CK=(\[.*)', rd('daigaku/ck.js'), re.S).group(1))[0]
L = {d['s']: d for d in json.loads(re.search(r'window\.NZ_DG=(\[.*\]);?\s*$', rd('daigaku/list.js'), re.S).group(1))}
GK = {}  # 学部のページは hub/gakubu.json（目で確かめたもの）を使う
for c, rows in json.loads(rd('hub/gakubu.json')).items():
    for r in rows:
        GK.setdefault(r['s'], set()).update(cat('政経学') if c == 'seiji' else [c])
KIND = {r['s']: r['k'] for r in json.loads(rd('hub/joken.json'))['rows']}
page, fac = {}, {}
for s in sorted({d['s'] for d in CK}):
    t = {c for c, _ in cats(L[s]['m'])}
    fac[s] = bool(t) or bool(re.search(r'[一-龥ァ-ヶー]{2,}学部', L[s]['m'])) and '学部ごと' not in L[s]['m']
    # 大学全体のページは、本文の学部・学科ぜんぶ
    page[s] = set(HAND[s].split()) if s in HAND else t | GK.get(s, set()) if fac[s] else {c for c, _ in cats(body(s))}
f = {}
for d in CK:
    m = {c for c, _ in cats(d['m'])}
    if m and (not fac[d['s']] or re.search(r'学科', d['m'])):
        c = m | ({x for x, _ in cats(L[d['s']]['m'])} if fac[d['s']] else set())  # 方式の名前に学部・学科があれば、それだけ（学部のページは、その学部も）
    else:
        c = m | page[d['s']]
    c = set(HANDM[d['s'] + '#' + d['m']].split()) if d['s'] + '#' + d['m'] in HANDM else c
    if not fac[d['s']]:             # 学部のページが別にある大学は、そちらだけを出す（同じ入試が2つ並ばないように）
        c = {x for x in c if not any(L[o]['u'] == d['u'] and fac[o] and x in page[o] for o in page)}
    f[d['s'] + '#' + d['m']] = ' '.join(k for k, _ in NAME if k in c)
# 併願できるか：その入試の出願資格のタイルを先に見て、はっきりしないものは併願プランメーカーの hub/heigan.txt で補う
HG, cur = {}, None
for l in rd('hub/heigan.txt').splitlines():
    if l.startswith('@'):
        cur = l[1:].split()[0]
        HG[cur] = [l.split()[1]]
    elif cur and '|' in l and not l.startswith('#'):
        HG[cur].append(l.split('|')[1].strip())


def heigan(d):
    v = next((z[1] for z in (d.get('z') or []) if z and z[0] == '併願'), '')
    if re.match(r'(?:全方式で)?併願できる$|専願制?ではない|他大学との併願は妨げない', v):
        return 'o'
    if re.match(r'専願$|なし（(?:専願|第一志望)）|第一志望|入学確約|(?:合格したら)?入学を確約', v):
        return 'x'
    if v in ('要項で確認', '禁止はされていない'):
        return 'm'
    c = {{'併': 'o', '専': 'x', '一': 'x', '約': 'x', '禁': 'x'}.get(k, 'm') for k in HG.get(d['s'], ['？'])}
    return c.pop() if len(c) == 1 else 'm'


hei = {d['s'] + '#' + d['m']: heigan(d) for d in CK}
miss = [d['s'] for d in CK if d['s'] not in KIND]
assert not miss, '国公立か私立か分からないページ: %s' % miss
js('daigaku/ckf.js', 'NZ_CKF', '出願できる入試の絞り込み（学部・国公立と私立・併願）', {'n': NAME, 'k': {s: 1 for s in sorted(page) if KIND[s] != 'shi'}, 'f': f, 'h': {k: v for k, v in hei.items() if v != 'x'}})
N = json.loads(rd('hub/nanido.json'))
nd = {}
for r in N['rows']:
    nd.setdefault(r['s'], []).append([r['n'] + ('（推薦）' if r['t'] == '推' else ''), r['rank']])
js('daigaku/nd.js', 'NZ_ND', '難易度ランキングの順位（大学別ページ用）', {'n': N['n'], 's': nd})
print('ckf.js %d入試（学部なし %s）' % (len(f), [k for k, v in f.items() if not v]), '/ nd.js %dページ' % len(nd))
for k, n in NAME:
    print(n, sum(k in v.split() for v in f.values()), end='  ')
print()
print('併願', {k: list(hei.values()).count(k) for k in 'omx'})
