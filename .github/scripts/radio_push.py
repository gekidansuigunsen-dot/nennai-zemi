#!/usr/bin/env python3
"""ラジオの新しい回が本番の /radio に出ていたら、通知を受け取る人に知らせる（公開の最後に毎回呼ぶ）。

新しい回かどうかと文面は、受け口（functions/api/push の radio）が本番のページの構造化データ
（PodcastEpisode の episodeNumber・name・timeRequired）を読んで決める。同じ回は一度しか送らない。
1回に送るのは40人までなので、終わるまでくり返し呼ぶ。
"""
import json, sys, time, urllib.error, urllib.request

API = 'https://nennai-zemi.pages.dev/api/push/radio'


def call():
    req = urllib.request.Request(API, data=b'', method='POST', headers={'User-Agent': 'nennai-zemi-deploy/1 (GitHub Actions)'})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.load(r)


def main():
    sent = ok = errors = 0
    for _ in range(500):
        try:
            d = call()
        except (urllib.error.URLError, TimeoutError, ValueError) as e:
            errors += 1
            if errors >= 4:
                sys.exit('::error::ラジオの通知を送れませんでした（%d人まで送信）：%s' % (sent, e))
            time.sleep(15)
            continue
        sent += d['sent']
        ok += d.get('ok', 0)
        if d['done']:
            break
    n = d['latest']['n']
    print('ラジオ第%d回の通知を %d人に送りました（届いた %d）' % (n, sent, ok) if sent else '新しい回はありません（最新は第%d回）' % n)


if __name__ == '__main__':
    main()
