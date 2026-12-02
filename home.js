/* トップページ：いま読まれている記事（直近7日の実数で並べ替え）と、前回の続きから読む */
(function () {
  // 記事の一覧（パス → 表示名・ジャンルと分数・サムネイル）
  var C = {
    '/gokui/shibou': ['志望理由書の極意', '出願書類・約7分', 'gokui-shibou'],
    '/giho/kincho': ['面接前の緊張をほぐす、科学的な方法', '面接・約8分', 'giho-kincho'],
    '/giho/dokusho': ['科学的な読書の仕方', '考具・約11分', 'giho-dokusho'],
    '/giho/interview': ['インタビューの技法', '探究・約7分', 'giho-interview'],
    '/giho/presentation': ['プレゼンの技法', '面接・約6分', 'giho-presentation'],
    '/giho/fukugan': ['知的複眼思考法', '考具・約17分', 'giho-fukugan'],
    '/giho/hyotei': ['評定平均をザクザク稼ぐ方法', '評定・約13分', 'giho-hyotei'],
    '/jiji/': ['AIのニュースが止まらない。2026年11月の6本', '時事・約11分', 'jiji'],
    '/jiji/sensou': ['戦争は「遠い国の話」じゃない', '時事・約16分', 'jiji-sensou'],
    '/column/beikoku-ao': ['米国AO指導に学ぶこと', 'コラム・約12分', 'column-beikoku-ao'],
    '/shindan': ['あなたにぴったり学部診断', '学部選び・16問', 'shindan'],
    '/tebiki': ['攻略の手引きとは', '無料特典', 'hondana'],
    '/hondana/': ['攻略の手引き 本棚', '無料特典・14冊', 'hondana'],
    '/keizai': ['経済学部の総合型選抜対策', '学部・約10分', 'keizai'],
    '/keiei': ['経営学部の総合型選抜対策', '学部・約11分', 'keiei'],
    '/hou': ['法学部 法学科の総合型選抜対策', '学部・約10分', 'hou'],
    '/shakai': ['社会学部の総合型選抜対策', '学部・約11分', 'shakai'],
    '/shinri': ['心理学部の総合型選抜対策', '学部・約11分', 'shinri'],
    '/kyoiku': ['教育学部の総合型選抜対策', '学部・約11分', 'kyoiku'],
    '/kokusai': ['国際系学部の総合型選抜対策', '学部・約11分', 'kokusai'],
    '/fukushi': ['社会福祉学部の総合型選抜対策', '学部・約11分', 'fukushi'],
    '/ds': ['データサイエンス学部の総合型選抜対策', '学部・約11分', 'ds'],
    '/kenchiku': ['建築学部の総合型選抜対策', '学部・約12分', 'kenchiku'],
    '/kango': ['看護学部の総合型選抜対策', '学部・約12分', 'kango']
  };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // いま読まれている記事：HTMLに書いた並びを、直近7日の実数で入れ替える（失敗したらそのまま）
  var ol = document.getElementById('rank');
  if (ol && window.fetch) {
    fetch('/api/popular', { headers: { Accept: 'application/json' } }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      if (!d || !d.paths) return;
      var list = d.paths.filter(function (p) { return C[p]; }).slice(0, 5);
      if (list.length < 3) return;
      ol.innerHTML = list.map(function (p, i) {
        var c = C[p];
        return '<li><a href="' + esc(p) + '"><span class="no">' + (i + 1) + '</span><img src="/og/thumb/' + c[2] + '.jpg" alt="" width="480" height="252" loading="lazy"><span class="tx"><b>' + esc(c[0]) + '</b><span class="m">' + esc(c[1]) + '</span></span></a></li>';
      }).join('');
    }).catch(function () {});
  }

  // 前回の続きから読む（記事ページで next.js が覚えた、最後に読んでいた記事）
  var box = document.getElementById('cont');
  if (box) {
    try {
      var L = JSON.parse(localStorage.getItem('nz_last') || 'null');
      if (L && L.p && C[L.p] && Date.now() - L.ts < 30 * 86400000 && L.d >= 10 && L.d < 90) {
        var c = C[L.p];
        box.innerHTML = '<p class="hh">前回の続きから読む</p><a href="' + esc(L.p) + '"><b>' + esc(c[0]) + '</b><span>' + esc(c[1]) + '・' + L.d + '%まで読みました</span><span class="bar"><i style="width:' + L.d + '%"></i></span><i aria-hidden="true">→</i></a>';
        box.classList.add('on');
      }
    } catch (e) {}
  }
})();
