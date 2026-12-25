# -*- coding: utf-8 -*-
"""志望校の出願カレンダー（/nittei）を作る。
  python3 hub/build-nittei.py          … hub/nittei.txt を確かめて daigaku/nt.js と nittei.html の一覧を作り直す
  python3 hub/build-nittei.py --check  … 確かめるだけ
確かめること: 日付がどれも大学別ページの本文にあるか／出願→試験→発表の順になっているか／大学別ページの書き忘れがないか
"""
import html, json, os, re, sys
from datetime import date
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KIND = '出一再試発手'
WD = '月火水木金土日'


def read(p):
    return open(os.path.join(ROOT, p), encoding='utf-8').read()


def md(t):
    m, d = map(int, t.split('/'))
    return date(2027 if m <= 5 else 2026, m, d)


def parse():
    data, cur, same = {}, None, {}
    for n, line in enumerate(read('hub/nittei.txt').splitlines(), 1):
        line = line.strip()
        if not line or line.startswith('#'):
            continue
        if line.startswith('@'):
            a = line[1:].split()
            cur = a[0]
            if len(a) > 1:
                same[cur] = a[1].lstrip('*')
            else:
                data[cur] = []
            continue
        c = [x.strip() for x in line.split('|')]
        ev = []
        for x in c[1:]:
            m = re.fullmatch(r'([%s])([\d/,~-]+)(!?)(?:（(.+)）)?' % KIND, x)
            assert m, '%d行目が読めません: %s' % (n, x)
            k, v, sure, note = m.group(1), m.group(2), m.group(3), m.group(4) or ''
            if v.startswith('-'):
                ds, typ = [v[1:]], 'e'      # 締切だけ
            elif '-' in v:
                ds, typ = v.split('-'), 'r'  # 期間
            elif '~' in v:
                ds, typ = v.split('~'), 'o'  # どれか1日
            else:
                ds, typ = v.split(','), 'd'
            ev.append([k, typ, [md(d) for d in ds], note, sure])
        data[cur].append([c[0], ev])
    for k, v in same.items():
        data[k] = data[v]
    return data


def page_dates(slug):
    """大学別ページの本文に出てくる日付（「9月1日〜10日」「10月17・18日」「14日・15日」も読む）"""
    s = html.unescape(re.sub(r'<[^>]+>', ' ', read('daigaku/%s.html' % slug)))
    s = re.sub(r'（[月火水木金土日](?:・祝)?）', '', s)
    s = re.sub(r'\s+', ' ', s)
    out = set()
    for m in re.finditer(r'(\d{1,2})月((?:\d{1,2}日?(?:\s*(?:\d{1,2}:\d\d|\d{1,2}時)?\s*(?:[〜・、か]|または|に[^。]{0,24}、)\s*(?=\d{1,2}(?:日|・)))?)+)', s):
        for d in re.findall(r'(\d{1,2})(?!\d|:|時)', m.group(2)):
            out.add((int(m.group(1)), int(d)))
    return out


def check(data, L):
    bad = 0
    for x in L:
        if x['s'] not in data:
            print('日程がない:', x['s']); bad += 1
    for slug, rows in data.items():
        have = page_dates(slug)
        parent = slug.split('-')[0] + '-sougou'   # 学部のページに書いていない日付は、大学全体のページで確かめる
        if parent in data and parent != slug:
            have |= page_dates(parent)
        for name, ev in rows:
            last = None
            for k, typ, ds, note, sure in ev:
                for d in ds:
                    if not sure and (d.month, d.day) not in have:
                        print('ページに見当たらない:', slug, name, k, d); bad += 1
                if ds != sorted(ds) or (last and k != '再' and ds[0] < last):
                    print('順番がおかしい:', slug, name, k, ds); bad += 1
                last = ds[0]
    return bad


WDJ = lambda d: '（%s）' % WD[d.weekday()]


def day(d, w=False):
    return '%d月%d日%s' % (d.month, d.day, WDJ(d) if w else '')


def when(e):
    k, typ, ds, note, _ = e
    if typ == 'e':
        return day(ds[0]) + 'まで'
    return {'r': '〜', 'o': 'か', 'd': '・'}[typ].join(day(d) for d in ds) + ('（%s）' % note if note else '')


def slim(L, data):
    """nt.js：u=大学・p=学部（同じ大学のページが複数あるとき）・r=[[入試名,[[種類,型,[8月1日からの日数],ひとこと]]]]"""
    cnt = {}
    for x in L:
        cnt[x['u']] = cnt.get(x['u'], 0) + 1
    out = []
    for x in L:
        p = ''
        if cnt[x['u']] > 1 and not re.match(r'総合型|学校推薦型|自由選抜|自己推薦入学者', x['m']):
            p = re.split(r'[ の（]| AO', x['m'])[0]
            p = {'keio-sfc': 'SFC', 'nichigei': '芸術学部（日藝）', 'keio-tsushin': '通信教育課程', 'rikkyo-gendai': '社会学部 現代文化学科', 'toyo-rikei': '理系学部'}.get(x['s'], p)
        rows = [[n, [[k, t, [(d - date(2026, 8, 1)).days for d in ds]] + ([note] if note else []) for k, t, ds, note, _ in ev]] for n, ev in data[x['s']]]
        out.append({'s': x['s'], 'u': x['u'], 'p': p, 'm': x['m'], 'y': x['y'], 'k': x['k'], 'r': rows})
    return out


def table(U, data):
    """大学別の日程一覧（出願が始まる月ごと）。学部のページの日程が大学全体のページと同じなら省く"""
    key = lambda ev: tuple((e[0], tuple(e[2])) for e in ev if e[0] in '出発') + tuple(tuple(e[2]) for e in ev if e[0] == '試')[-1:]
    par, G = {}, {}
    for u in U:
        if not u['p']:
            par.setdefault(u['u'], set()).update(key(ev) for _, ev in data[u['s']])
    for u in U:
        for n, ev in data[u['s']]:
            if u['p'] and key(ev) in par.get(u['u'], ()):
                continue
            a = [e for e in ev if e[0] == '出']
            g = (a[0][2][0].year, a[0][2][0].month) if a else (9999, 0)
            if a and a[0][2][0] == date(2026, 9, 7) and a[0][1] == 'e':
                g = (2026, 9)
            G.setdefault(g, []).append((a[0][2][0] if a else date.max, u, n, ev))
    h, tot = '', 0
    for g in sorted(G):
        R = sorted(G[g], key=lambda r: r[0])
        tot += len(R)
        t = '%s%d月に出願が始まる入試' % ('2027年' if g[0] == 2027 else '', g[1]) if g[1] else '出願の日は要項で確認する入試'
        h += '<details><summary>%s<small>%d件</small></summary><ul>' % (t, len(R))
        for _, u, n, ev in R:
            bits = ''
            for k, lab in (('出', '出願'), ('試', '試験'), ('発', '発表')):
                es = [e for e in ev if e[0] == k]
                if es:
                    bits += '<i>%s</i>%s' % (lab, '、'.join(when(e) for e in es))
            h += '<li><a href="/daigaku/%s">%s</a><small>%s</small><span>%s</span></li>' % (u['s'], html.escape(u['u'] + (' ' + u['p'] if u['p'] else '')), html.escape(n), bits)
        h += '</ul></details>'
    return h, tot


def peaks(U, data):
    """試験の日が重なる大学の数（その日だけに試験がある入試）"""
    X = {}
    for u in U:
        for _, ev in data[u['s']]:
            for e in ev:
                if e[0] == '試' and e[1] == 'd':
                    for d in e[2]:
                        X.setdefault(d, []).append(u['u']) if u['u'] not in X.get(d, []) else None
    T = sorted(X.items(), key=lambda x: (-len(x[1]), x[0]))[:5]
    h = '<div class="tw"><table><thead><tr><th>試験の日</th><th>学校の数</th><th>おもな大学</th></tr></thead><tbody>'
    for d, us in T:
        h += '<tr><th>%s</th><td class="n"><b>%d</b>校</td><td>%s など</td></tr>' % (day(d, True), len(us), '、'.join(re.sub(r'大学(（.*）)?$', '', x) for x in us[:6]))
    return h + '</tbody></table></div>', T


def fill(s, name, body):
    a, b = '<!--nt:%s-->' % name, '<!--/nt:%s-->' % name
    i, j = s.index(a) + len(a), s.index(b)
    return s[:i] + body + s[j:]


def main():
    L = json.loads(re.search(r'window\.NZ_DG=(\[.*\]);?\s*$', read('daigaku/list.js'), re.S).group(1))
    data = parse()
    bad = check(data, L)
    n = sum(len(v) for v in data.values())
    print('大学別ページ %d・入試 %d・気になる点 %d' % (len(data), n, bad))
    if '--check' in sys.argv or bad:
        sys.exit(1 if bad else 0)
    U = slim(L, data)
    js = '// 志望校の出願カレンダーのデータ（hub/build-nittei.py が hub/nittei.txt から生成。手で直さない）\nwindow.NZ_NT=' + json.dumps({'u': U}, ensure_ascii=False, separators=(',', ':')) + ';\n'
    open(os.path.join(ROOT, 'daigaku/nt.js'), 'w', encoding='utf-8').write(js)
    # 追尾バナー（/hot.js）の表：まだ締切が来ていない出願だけ、締切の早い順
    hot = {}
    for slug, rows in sorted(data.items()):
        r = sorted([n, e[2][-1].isoformat()] for n, ev in rows for e in ev if e[0] == '出' and e[2][-1] >= date.today())
        if r and slug != 'keio-tsushin':
            hot[slug] = sorted(r, key=lambda x: x[1])
    h = read('hot.js')
    h2 = re.sub(r'/\*nt\*/.*?/\*/nt\*/', lambda m: '/*nt*/' + json.dumps(hot, ensure_ascii=False, separators=(',', ':')) + '/*/nt*/', h)
    if h2 != h:
        open(os.path.join(ROOT, 'hot.js'), 'w', encoding='utf-8').write(h2)
        print('hot.js の日程が変わりました。tabbar.js の hot.js?v= と、nz_polish.py の tabbar.js の番号を上げてください')
    s = read('nittei.html')
    t, tot = table(U, data)
    pk, T = peaks(U, data)
    s = fill(fill(s, 'list', t), 'peak', pk)
    s = fill(s, 'count', '%d校・%d' % (len({u['u'] for u in U if u['r']}), tot))
    s = fill(s, 'top', '%s' % day(T[0][0], True))
    open(os.path.join(ROOT, 'nittei.html'), 'w', encoding='utf-8').write(s)
    print('一覧 %d件' % tot, [(str(d), len(x)) for d, x in T], 'nt.js %dKB' % (len(js.encode()) // 1024))


if __name__ == '__main__':
    main()
