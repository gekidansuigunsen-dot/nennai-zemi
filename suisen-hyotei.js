/* /kokuritsu-suisen-hyotei の「自分の評定でしぼる」。評定の基準が高い学部の行をかくす。
   数値の基準がない学部（0）と、教科だけの条件の学部（s）は、いつも残す。JSが動かないときは全部の行が並ぶ。 */
(function () {
  var k = document.getElementById('sh-k'), n = document.getElementById('sh-n'); if (!k) return;
  var secs = [].slice.call(document.querySelectorAll('.ch[data-sh]'));
  function draw(max) {
    var hit = 0;
    secs.forEach(function (s) {
      [].forEach.call(s.querySelectorAll('tbody tr'), function (tr) {
        var v = parseFloat(tr.getAttribute('data-v'));
        tr.hidden = !!max && v > max; if (!tr.hidden) hit++;
      });
    });
    n.textContent = max ? '全体の評定' + max.toFixed(1) + 'で条件に届くのは' + hit + '件です。教科ごとの条件や英語の資格は、表の中で確かめてください。' : '全部で' + hit + '件を並べています。';
  }
  k.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    [].forEach.call(k.children, function (x) { x.setAttribute('aria-pressed', x === b); });
    draw(parseFloat(b.getAttribute('data-v')) || 0);
  });
  draw(0);
})();
