# -*- coding: utf-8 -*-
"""大学別ページ（/daigaku/）の表紙に、倍率・評定・日程の3行（早見）を入れる。検索で来た人が最初の1画面で見られるように（2026-12-23）。
使い方: python3 .github/scripts/hayami.py   （何度でも可。<!--hy-->〜<!--/hy--> を入れ替える）
  倍率 = .github/scripts/hayami.txt ／ 評定 = そのページの「出願資格」のタイル ／ 日程 = hub/nittei.txt
あわせて「3分でわかる要点」の4つ目からと、スマホの目次をたたむ（中身はHTMLに残る。CSSだけで開く）。
新しい大学別ページを足したら: hayami.txt に1行（倍率があるとき）→ senko.py などのあとに実行。"""
import html, os, re, sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
NEN = '2027年度'  # hub/nittei.txt の年度


def read(p):
    return open(os.path.join(ROOT, p), encoding='utf-8').read()


def text(s):
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', s))).strip()


def ratios():
    out = {}
    for l in read('.github/scripts/hayami.txt').splitlines():
        if l.strip() and not l.startswith('#'):
            p = l.strip().split('|')
            out[p[0]] = p[1:]
    return out


def nittei():
    data, same, cur = {}, {}, None
    for l in read('hub/nittei.txt').splitlines():
        l = l.strip()
        if not l or l.startswith('#'):
            continue
        if l[0] == '@':
            a = l[1:].split()
            cur = a[0]
            if len(a) > 1:
                same[cur] = a[1].lstrip('*')
            else:
                data[cur] = []
        else:
            c = [x.strip() for x in l.split('|')]
            data[cur].append((c[0], c[1:]))
    for k, v in same.items():
        data[k] = data[v]
    return data


def day(v):
    if v.startswith('-'):
        return '〜' + v[1:]
    v = v.replace('-', '〜')
    if ',' in v:
        a = v.split(',')
        m = a[0].split('/')[0]
        return a[0] + ''.join('・' + (x.split('/')[1] if x.split('/')[0] == m else x) for x in a[1:])
    return '・'.join(v.split('~')) + 'のどれか' if '~' in v else v


def dates(ev):
    """出願 → 試験（最初の1つ）→ 最終の発表"""
    got = {}
    for x in ev:
        m = re.match(r'([出一再試発手])([\d/,~-]+)', x)
        k, v = m.group(1), m.group(2)
        if k == '発' or k not in got:
            got[k] = v
    return [(n, day(got[k])) for k, n in (('出', '出願'), ('試', '試験'), ('発', '発表')) if k in got]


def hyotei(h):
    """[(方式名, 値)]"""
    m = re.search(r'<!--el-->.*?<!--/el-->', h, re.S)
    out, g = [], ''
    for x in re.finditer(r'<p class="el-g">(.*?)</p>|<li class="[^"]*">(.*?)</li>', m.group(0), re.S):
        if x.group(1) is not None:
            g = text(x.group(1))
        elif '評定' in text(re.search(r'<p class="el-k">.*?</p>', x.group(2), re.S).group(0)):
            v = text(re.search(r'<p class="el-v">(.*?)</p>', x.group(2), re.S).group(1))
            out.append((g, {'なし': '条件なし', '記載なし': '要項に記載なし'}.get(v, v)))
    return out


def alt(h):
    """最初の評定のタイルのひとことが「または〜」なら、それ（かっこの中は省く）"""
    m = re.search(r'<i class="vh">[^<]*</i></p><p class="el-v">[^<]*</p><p class="el-n">(または[^<（]*)', next((x for x in re.findall(r'<li class="[^"]*">.*?</li>', h, re.S) if '>評定平均<' in x), ''))
    return text(m.group(1)) if m else ''


def exc(h):
    """評定が「なし」のタイルのひとことに、一部だけの条件が書いてあれば、その一文"""
    for x in re.findall(r'<li class="[^"]*">.*?</li>', h, re.S):
        m = re.search(r'<p class="el-v">なし</p><p class="el-n">(例外は[^<。]*|[^<。]*だけ[^<。]*\d\.\d[^<。]*)', x)
        if '>評定平均<' in x and m:
            return text(m.group(1))
    return ''


def toc_id(h, words):
    toc = re.search(r'<nav class="toc".*?</nav>', h, re.S).group(0)
    for w in words:
        for i, t in re.findall(r'<a href="#([^"]+)"[^>]*>.*?<span>(.*?)</span>', toc, re.S):
            if w in text(t):
                return i


def big(v):
    """値の数字だけ大きく"""
    return re.sub(r'([\d./〜・]*\d)', r'<b>\1</b>', html.escape(v))


def row(href, name, small, main, sub):
    return ('<li><a href="%s"><span class="l">%s%s</span><span class="v">%s</span>%s</a></li>'
            % (href, name, '<small>%s</small>' % small if small else '', main, '<span class="s">%s</span>' % sub if sub else ''))


def block(slug, h, R, N):
    e, rows = html.escape, []
    r = R.get(slug)
    if r:
        i = toc_id(h, ['倍率', '選考結果', '入試結果'])
        if not i:
            m = [a for a, b in re.findall(r'<section class="ch" id="([^"]+)">(.*?)</section>', h, re.S) if r[0] + '倍' in text(b).replace(' ', '')]
            i = m[0] if m else 'faq'
        rows.append(row('#' + i, '倍率', r[1] + '年度', '<b>%s</b>倍 <i>%s</i>' % (e(r[0]), e(r[2])),
                        '%s %s倍' % (e(r[4]), e(r[3])) if len(r) > 4 else ''))
    hy = hyotei(h)
    if hy:
        g, v = hy[0]
        diff = [x for x in hy[1:] if x[1] != v]
        groups = len(re.findall('class="el-g"', re.search(r'<!--el-->.*?<!--/el-->', h, re.S).group(0)))
        name = '' if groups < 2 else 'どの方式も' if not diff and len(hy) == groups else g
        ex = '' if diff else exc(h)
        if ex and name:
            name = 'ほとんどの方式'
        if len(v) > 24:
            v = v.split('（')[0]
        rows.append(row('#elig', '評定', '', big(v) + (' <i>%s</i>' % e(name) if name else ''),
                        '%s %s' % (e(diff[0][0]), e(diff[0][1])) + (' ほか' if len(diff) > 1 else '') if diff else e(ex or alt(h))))
    n = N.get(slug)
    if n:
        # 出願の日があって、いちばん早く始まる方式を先に
        name, ev = n[0]
        d = dates(ev)
        i = toc_id(h, ['日程', 'いつ', 'スケジュール'])
        rows.append(row('#' + i if i else '/nittei', '日程', NEN, ' '.join('<span class="d"><i>%s</i><b>%s</b></span>' % x for x in d),
                        (e(re.sub(r'（この年度で終了）', '', name)) + (' ／ほか%d方式' % (len(n) - 1) if len(n) > 1 else '')) if len(n) > 1 else ''))
    if len(rows) < 2:  # 1行だけなら出さない（表紙は前のまま）
        return ''
    return '<!--hy--><ul class="hy" aria-label="倍率・評定・日程の早見">' + ''.join(rows) + '</ul><!--/hy-->'


def fold(h):
    """要点の4つ目から・目次をたたむスイッチ（CSSの :has で開く）"""
    h = re.sub(r'<label class="mo[^"]*">.*?</label>', '', h, flags=re.S)
    m = re.search(r'<section class="sum".*?</section>', h, re.S)
    if m:
        n = len(re.findall(r'<li>', m.group(0)))
        if n > 4:
            h = h[:m.end() - 10] + '<label class="mo"><input type="checkbox"><span>残り%dつの要点を見る</span></label>' % (n - 3) + h[m.end() - 10:]
    m = re.search(r'<nav class="toc".*?</nav>', h, re.S)
    n = len(re.findall(r'<li>', m.group(0)))
    i = m.start() + m.group(0).index('<ol')
    return h[:i] + '<label class="mo mo-t"><input type="checkbox"><span>目次をひらく（%d項目）</span></label>' % n + h[i:]


def run():
    R, N, bad = ratios(), nittei(), 0
    for f in sorted(os.listdir(os.path.join(ROOT, 'daigaku'))):
        if not f.endswith('.html'):
            continue
        slug, p = f[:-5], os.path.join(ROOT, 'daigaku', f)
        h0 = open(p, encoding='utf-8').read()
        h = re.sub(r'<!--hy-->.*?<!--/hy-->', '', h0, flags=re.S)
        r, t = R.get(slug), text(h).replace(' ', '')
        for v in ([r[0]] + ([r[3]] if len(r) > 4 else [])) if r else []:
            if v + '倍' not in t:
                print('倍率がページにない:', slug, v); bad += 1
        b = block(slug, h, R, N)
        i = re.search(r'<section class="st".*?<span class="yr">.*?</span>', h, re.S).end()
        h = fold(h[:i] + b + h[i:])
        if h != h0:
            open(p, 'w', encoding='utf-8').write(h)
        if '-v' in sys.argv:
            print(slug, '|', ' || '.join(text(x) for x in re.findall(r'<li>(.*?)</li>', b)))
    for s in R:
        if not os.path.exists(os.path.join(ROOT, 'daigaku', s + '.html')):
            print('ページがない:', s); bad += 1
    return bad


if __name__ == '__main__':
    sys.exit(1 if run() else 0)
