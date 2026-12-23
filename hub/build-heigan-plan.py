# -*- coding: utf-8 -*-
"""併願プランメーカー（/heigan-plan）のデータを作る。  python3 hub/build-heigan-plan.py
hub/heigan.txt（専願・併願）を hub/nittei.txt の入試の名前と突き合わせて daigaku/hp.js を書く。
大学別ページを足して nittei.txt に行を足したら、heigan.txt にも1行足して、これを流す（足りなければ止まる）。
"""
import importlib.util, json, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CODE = '専一約二禁併違？除'
sys.dont_write_bytecode = True
spec = importlib.util.spec_from_file_location('bn', os.path.join(ROOT, 'hub/build-nittei.py'))
bn = importlib.util.module_from_spec(spec)
spec.loader.exec_module(bn)


def main():
    days = bn.parse()
    rule, cur, bad = {}, None, []
    for n, line in enumerate(bn.read('hub/heigan.txt').splitlines(), 1):
        line = line.strip()
        if not line or line.startswith('#'):
            continue
        c = [x.strip() for x in line.split('|')]
        if line.startswith('@'):
            cur, code = c[0][1:].split()
            if cur in rule:
                bad.append('%d行目 2回目の @%s' % (n, cur))
            rule[cur] = {'*': [code, c[1] if len(c) > 1 else '']}
        else:
            code = c[1]
            rule[cur][c[0]] = [code, c[2] if len(c) > 2 else '']
            if cur in days and c[0] not in [r[0] for r in days[cur]]:
                bad.append('%d行目 %s に「%s」という入試がない' % (n, cur, c[0]))
        if code not in CODE:
            bad.append('%d行目 記号が読めない: %s' % (n, code))
    bad += ['heigan.txt にない: ' + s for s in days if s not in rule]
    bad += ['nittei.txt にない: ' + s for s in rule if s not in days]
    if bad:
        print('\n'.join(bad))
        sys.exit(1)
    J = {x['s']: (x['r'], x['k']) for x in json.loads(bn.read('hub/joken.json'))['rows']}
    out, cnt = {}, {}
    for s, rows in days.items():
        d = rule[s]['*']
        if d[0] == '除':
            continue
        rs = [rule[s].get(name, d) for name, _ in rows]
        for r in rs:
            cnt[r[0]] = cnt.get(r[0], 0) + 1
        reg, kind = J.get(s, ('', 'shi'))
        out[s] = {'d': d if d[1] else d[:1], 'r': [r if r[1] else r[:1] for r in rs], 'a': reg, 'k': 0 if kind == 'shi' else 1}
    js = '// 併願プランメーカーのデータ（hub/build-heigan-plan.py が hub/heigan.txt から生成。手で直さない）\nwindow.NZ_HP=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n'
    open(os.path.join(ROOT, 'daigaku/hp.js'), 'w', encoding='utf-8').write(js)
    print('大学別ページ %d・入試 %d' % (len(out), sum(cnt.values())), cnt, 'hp.js %dKB' % (len(js.encode()) // 1024))


if __name__ == '__main__':
    main()
