/* /joken/hyotei-30 と /joken/gakubu-* の「しぼる」ボタン。
   ボタンの組（.ns[data-jk]）は、同じ章の表の行（tr の data-v＝評定の基準、data-r＝地域と条件の言葉）をしぼる。組が2つあれば両方に合う行だけ残す。
   長い表は data-first の件数だけ見せて「あとN件を見る」で開く。JSが動かないときは全部の行が並ぶ。 */
(function () {
  [].forEach.call(document.querySelectorAll('table[data-first]'), function (t) {
    var ch = t.closest('.ch'), rows = [].slice.call(t.tBodies[0].rows), FIRST = +t.getAttribute('data-first'), all = false;
    var groups = [].slice.call(ch.querySelectorAll('.ns[data-jk]')), n = ch.querySelector('.jk-n'), more = document.createElement('button');
    more.type = 'button'; more.className = 'jk-m'; (t.closest('.tw') || t).insertAdjacentElement('afterend', more);
    function on(tr) {
      return groups.every(function (g) {
        var b = g.querySelector('[aria-pressed=true]'), q = b ? b.getAttribute('data-q') : '';
        if (!q) return true;
        if (g.getAttribute('data-jk') === 'v') return parseFloat(tr.getAttribute('data-v')) <= parseFloat(q);
        return (' ' + tr.getAttribute('data-r') + ' ').indexOf(' ' + q + ' ') >= 0;
      });
    }
    function draw() {
      var hit = rows.filter(on);
      rows.forEach(function (tr) { var i = hit.indexOf(tr); tr.hidden = i < 0 || (!all && i >= FIRST); });
      more.hidden = all || hit.length <= FIRST; more.textContent = 'あと' + (hit.length - FIRST) + '件を見る';
      if (n) n.textContent = hit.length ? n.getAttribute('data-t').replace('N', hit.length) : 'この組み合わせに合うものは、この一覧にはありません。';
    }
    function press(g, b) { [].forEach.call(g.children, function (x) { x.setAttribute('aria-pressed', x === b); }); all = false; draw(); }
    groups.forEach(function (g) {
      g.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) press(g, b); });
      /* /joken/hyotei-30#h35 のように開いたときは、その評定を選んだ形で表を見せる */
      var h = location.hash.match(/^#h(\d)(\d)$/), b = h && g.getAttribute('data-jk') === 'v' && g.querySelector('[data-q="' + h[1] + '.' + h[2] + '"]');
      if (b) { press(g, b); setTimeout(function () { ch.scrollIntoView(); }, 0); }
    });
    more.addEventListener('click', function () { all = true; draw(); });
    draw();
  });
})();
