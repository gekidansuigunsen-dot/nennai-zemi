# -*- coding: utf-8 -*-
"""大学別ページ（/daigaku/）の表紙のすぐ下に「問いと答え」を一段入れる（AIの回答に引用されやすくする, 2026-12-21）。
使い方: python3 .github/scripts/ai_answer.py
答えは、そのページにすでに載っている事実だけで書く（新しい数字は足さない）。
<!--ans--> 〜 <!--/ans--> の間を毎回入れ替えるので、何度走らせてもよい。"""
import html, json, os, re

ROOT = os.path.join(os.path.dirname(__file__), '..', '..')

# slug: (問い, 答え（HTML）)
ANS = {
 'toyo-sougou': ('東洋大学の総合型選抜は、どんな入試？',
  '東洋大学の総合型選抜は、<mark>併願できる<b>基礎学力テスト型</b>と、専願の<b>AO型推薦・自己推薦</b>の2系統</mark>です。'
  '基礎学力テスト型は国語・数学・英語のテストに調査書等30点と400字の小論文20点が加わり、要項に評定平均の条件はありません。'
  'AO型推薦・自己推薦は、書類・課題・面接などで学科ごとに選びます。'
  '2026年度の倍率は基礎学力テスト型4.3倍、AO型推薦3.0倍、自己推薦2.4倍。基礎学力テスト型は2027年度入試（2026年11月29日実施）が最後です。'),
 'keio-hou-fit': ('慶應義塾大学法学部のFIT入試は、何が変わる？',
  '2028年度入試（2027年実施）から、<mark>A方式とB方式がひとつの「新FIT入試（仮称）」</mark>になります。'
  '出願には<b>評定3.7以上</b>と、外国語学習を含む活動への取り組みの証明が必要です。'
  '第2次選考は模擬講義・論述試験、総合考査、口頭試問の3つすべてを受けます。'
  '直近3年の倍率はA方式5〜6倍、B方式3〜4倍前後。2028年度の募集要項は2027年6月上旬ごろ公開予定です。'),
 'kobe-suisen': ('神戸大学の学校推薦型選抜は、どんな入試？',
  '学部ごとに別の募集要項で行う、<mark>共通テストを課す推薦入試</mark>です。'
  '確認できた4つ（経営、グローバル文化、システム情報 女子枠、作業療法）は、どれも<b>評定4.0以上</b>で、校長の推薦が必要な専願です。'
  '出願は11月、最終合格発表は2月10日。2026年度の倍率は学校推薦型選抜全体で4.1倍（503人出願・124人合格）です。'),
}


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
        mod = re.search(r'"dateModified": "([^"]+)"', h).group(1)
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
