/* /madamaniau と /joken/mada-* の締切順の表。締切を過ぎた入試は表の下の「もう締め切られた入試」へ移し、受付中の入試には残りの日数を出す。はじめは12件だけ見せる。
   日付は日本時間で数える。JSが動かないときは、全部の行がそのまま並ぶ。 */
(function () {
  var tb = document.querySelector('#md-t tbody'); if (!tb) return;
  var FIRST = 12, kind = '', reg = '', all = false, more = document.getElementById('md-m'), box = document.getElementById('md-x'), DAY = 864e5;
  var today = Date.parse(new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10));
  var cn = document.getElementById('md-n'), rows = [].slice.call(tb.children), live = [], gone = [];
  rows.forEach(function (tr) {
    var a = Date.parse(tr.getAttribute('data-a')), e = Date.parse(tr.getAttribute('data-e')), c = tr.querySelector('td[data-l="出願"]');
    if (e < today) { gone.push(tr); tr.className = 'off'; return; }
    live.push(tr);
    var n = Math.round((e - today) / DAY), m = document.createElement('em');
    m.textContent = !a ? '締切まであと' + n + '日' : a <= today ? '受付中・' + (n ? 'あと' + n + '日' : '今日まで') : '受付まであと' + Math.round((a - today) / DAY) + '日';
    c.appendChild(m);
  });
  if (gone.length) {
    var gb = box.querySelector('tbody'); gone.forEach(function (tr) { gb.appendChild(tr); });
    box.hidden = false; box.querySelector('summary').textContent = 'もう締め切られた入試（' + gone.length + '件）';
  }
  function draw() {
    var on = live.filter(function (tr) { return (!kind || tr.getAttribute('data-k') === kind) && (!reg || (' ' + tr.getAttribute('data-r') + ' ').indexOf(' ' + reg + ' ') >= 0); });
    if (cn) { cn.hidden = !reg && !kind; cn.textContent = on.length ? 'いま出せる入試は' + on.length + '件です。' : 'この条件で、いま出せる入試は見つかりません。'; }
    live.forEach(function (tr) { var i = on.indexOf(tr); tr.hidden = i < 0 || (!all && i >= FIRST); });
    more.hidden = all || on.length <= FIRST; more.textContent = 'あと' + (on.length - FIRST) + '件を見る';
  }
  function pick(id, f) {
    var g = document.getElementById(id); if (g) g.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      [].forEach.call(g.children, function (x) { x.setAttribute('aria-pressed', x === b); });
      f(b); draw();
    });
  }
  pick('md-k', function (b) { kind = b.getAttribute('data-k'); });
  pick('md-r', function (b) { reg = b.getAttribute('data-r'); });
  more.addEventListener('click', function () { all = true; draw(); });
  draw();
})();
