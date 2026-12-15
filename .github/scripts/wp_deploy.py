#!/usr/bin/env python3
"""本番 WordPress (nennainyushi.com) に、wp-deploy ブランチの先頭を取りこませて、開けるか確かめる。

  NZ_DEPLOY_KEY=... python3 .github/scripts/wp_deploy.py <ref> [--allow-delete] [--force-theme] [--check PATH ...]

WordPress 側の入口はテーマの inc/deploy.php。手順は prepare → (theme) → static → pages → 確認。
どこかで失敗したら、その先には進まない（ページの差し替えは最後）。
"""
import hashlib, json, os, sys, time, urllib.error, urllib.request

SITES = ['https://nennainyushi.com']
THEME = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'wordpress', 'nennai-zemi')
UA = 'nennai-zemi-deploy/1 (GitHub Actions)'


def log(*a):
    print(*a, flush=True)


def summary(md):
    p = os.environ.get('GITHUB_STEP_SUMMARY')
    if p:
        with open(p, 'a', encoding='utf-8') as f:
            f.write(md + '\n')


def fail(msg, extra=None):
    log('::error::' + msg)
    summary('### 止まりました\n\n' + msg + ('\n\n```\n' + json.dumps(extra, ensure_ascii=False, indent=1) + '\n```' if extra else ''))
    sys.exit(1)


def code_hash(d):
    """inc/deploy.php の nz_theme_code_hash と同じ計算"""
    items = []
    for root, _, files in os.walk(d):
        for f in files:
            full = os.path.join(root, f)
            rel = os.path.relpath(full, d).replace(os.sep, '/')
            if rel.startswith('data/'):
                continue
            with open(full, 'rb') as fh:
                items.append((rel, hashlib.sha1(fh.read()).hexdigest()))
    items.sort(key=lambda x: x[0].encode())
    return hashlib.sha1(''.join(r + '\0' + h + '\n' for r, h in items).encode()).hexdigest()


class Site:
    def __init__(self, key):
        self.key = key
        self.base = None

    def call(self, body, base=None, timeout=110):
        req = urllib.request.Request((base or self.base) + '/nz-deploy', data=json.dumps(body).encode(), method='POST',
                                     headers={'Content-Type': 'application/json', 'X-NZ-Key': self.key, 'User-Agent': UA})
        try:
            with urllib.request.urlopen(req, timeout=timeout) as r:
                raw = r.read()
                code = r.status
        except urllib.error.HTTPError as e:
            raw, code = e.read(), e.code
        try:
            j = json.loads(raw)
        except Exception:
            return code, {'ok': False, 'error': '返事がJSONではありません（%d）: %s' % (code, raw[:200].decode('utf-8', 'replace'))}
        if not isinstance(j, dict):
            j = {'ok': False, 'error': str(j)}
        if 'ok' not in j:  # WordPress の標準のエラー（権限など）
            j = {'ok': False, 'error': j.get('message', str(j)), 'code': j.get('code')}
        return code, j

    def pick(self):
        errs = []
        for b in SITES:
            try:
                code, j = self.call({'step': 'status'}, base=b, timeout=40)
            except Exception as e:
                errs.append('%s: %s' % (b, e)); continue
            if j.get('ok'):
                self.base = b
                return j
            errs.append('%s: %s' % (b, j.get('error')))
            if code in (403, 429) and j.get('code') in ('nz_auth', 'nz_locked', 'nz_off'):
                break  # 合言葉の問題は、もう一方で試しても同じ
        fail('WordPress の入口に届きませんでした。\n\n- ' + '\n- '.join(errs))


def fetch(url, timeout=40):
    req = urllib.request.Request(url, headers={'User-Agent': UA, 'Cache-Control': 'no-cache'})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.status, r.read()
    except urllib.error.HTTPError as e:
        return e.code, e.read()
    except Exception as e:
        return 0, str(e).encode()


def main():
    args = sys.argv[1:]
    ref = args[0]
    allow_delete = '--allow-delete' in args
    force_theme = '--force-theme' in args
    checks = []
    if '--check' in args:
        checks = [a for a in args[args.index('--check') + 1:] if not a.startswith('--')]
    key = os.environ.get('NZ_DEPLOY_KEY', '')
    if not key:
        log('::warning::NZ_DEPLOY_KEY が未設定なので、WordPress への公開は飛ばしました')
        summary('NZ_DEPLOY_KEY が未設定なので、WordPress への公開は飛ばしました。')
        return

    s = Site(key)
    st = s.pick()
    log('入口:', s.base, '／本番のテーマ', st['code'][:10], '／前回の公開', st.get('deployed', '')[:7])

    # 1) データを取ってこさせて、消えるページを数える
    code, p = s.call({'step': 'prepare', 'ref': ref})
    if not p.get('ok'):
        fail('準備で止まりました：' + p.get('error', ''), p)
    log('ページ %d 本、ファイル %d 個（%d 個まで済み）。新しいページ %s、消えるページ %s' % (p['pages'], p['files'], p['static_done'], p['new'], p['gone']))
    if p['gone'] and not allow_delete:
        fail('main から消えたページがあるので、本番からは消さずに止めました：' + '、'.join(p['gone']) +
             '\n\n消してよければ、Actions の「WordPressに公開」を allow_delete にチェックを入れて手で実行してください。', p)

    # 2) テーマのコード
    want = code_hash(THEME)
    if st['code'] == want:
        s.call({'step': 'theme', 'ref': ref, 'code': want})  # 同じコード：入れ直さず、比べる基準だけそろえる
        log('テーマ: 同じコードなので入れ直しません')
    else:
        code, t = s.call({'step': 'theme', 'ref': ref, 'code': want, 'force': force_theme}, timeout=110)
        if not t.get('ok'):
            fail('テーマの入れ直しで止まりました：' + t.get('error', '') +
                 ('\n\nだれかが管理画面からテーマを入れ直したようです。中身を確かめて、上書きしてよければ force_theme で実行してください。' if code == 409 else ''), t)
        log('テーマ:', t.get('msg'))
        # 新しいテーマのコードで入口が生きているか
        code, st2 = s.call({'step': 'status'}, timeout=40)
        if not st2.get('ok'):
            fail('テーマを入れ直したあと、WordPress が返事をしません。すぐに確かめてください：' + st2.get('error', ''))
        code, p = s.call({'step': 'prepare', 'ref': ref})
        if not p.get('ok'):
            fail('テーマを入れ直したあとの準備で止まりました：' + p.get('error', ''), p)

    # 3) ファイル
    i, total, bad = p['static_done'], p['files'], []
    if i >= total:
        i = 0  # 同じ版でも、最後に .htaccess を書かせるため最初から確かめる（同じファイルは取りに行かない）
    t0 = time.time()
    while True:
        code, r = s.call({'step': 'static', 'ref': ref, 'from': i})
        if not r.get('ok'):
            fail('ファイルの取りこみで止まりました（%d / %d）：%s' % (i, total, r.get('error', '')), r)
        bad += r.get('bad', [])
        i = r['next']
        log('  ファイル %d / %d' % (i, total))
        if i >= total:
            log('  ', r.get('msg', ''))
            break
        if time.time() - t0 > 25 * 60:
            fail('ファイルの取りこみが25分で終わりませんでした（%d / %d）' % (i, total))
    if bad:
        fail('GitHub から取ってこられなかったファイルがあるので、ページは差し替えていません：' + '、'.join(bad[:20]))

    # 4) ページ
    code, r = s.call({'step': 'pages', 'ref': ref, 'allow_delete': allow_delete})
    if not r.get('ok'):
        fail('ページの取りこみで止まりました：' + r.get('error', ''), r)
    log('ページ:', r.get('msg'))

    # 5) 本番で開けるか（Cloudflare の古い控えを避けるため、確認用の ? をつける）
    paths = ['/', '/catalog.js', '/sitemap.xml'] + list(dict.fromkeys((r.get('new') or []) + checks))
    tag = 'nzcheck=%d' % time.time()
    bad = []
    _, sm = fetch('https://nennainyushi.com/sitemap.xml?' + tag)
    sm = sm.decode('utf-8', 'replace')
    for path in paths[:40]:
        ok = False
        for _ in range(4):
            code, body = fetch('https://nennainyushi.com' + path + ('&' if '?' in path else '?') + tag)
            if code == 200:
                ok = True; break
            time.sleep(15)
        line = '%s %s' % ('OK ' if ok else 'NG ', path)
        if ok and path in (r.get('new') or []) and ('https://nennainyushi.com' + path + '</loc>') not in sm:
            line += '（サイトマップにまだ出ていません）'
        log(line)
        if not ok:
            bad.append('%s（%s）' % (path, code))
    md = ['### WordPress に公開しました', '', '- 版: `%s`' % ref[:7], '- ' + r.get('msg', '')]
    if r.get('new'):
        md.append('- 新しいページ: ' + '、'.join('https://nennainyushi.com' + x for x in r['new']))
    summary('\n'.join(md))
    if bad:
        fail('取りこみは終わりましたが、本番で開けないページがあります：' + '、'.join(bad))
    log('完了')


if __name__ == '__main__':
    main()
