/* 難易度ランキング /nanido の並べ替えと絞り込み。順位は並べ替えた値から数え直す（同じ値なら倍率の高いほうが上） */
(function () {
  var list = document.getElementById('nlist'); if (!list) return;
  var FIRST = 30, rows = [].slice.call(list.children), order = 't', kind = '';
  var more = document.getElementById('nmore');
  function num(li, k) { return parseFloat(li.getAttribute('data-' + k)) || 0; }
  function val(li) { return Math.round((order === 'n' ? num(li, 't') - num(li, 'g') : num(li, order)) * 1000) / 1000; }
  function tier(i) { return i < 3 ? 'top t' + (i + 1) : i < 10 ? 'ten' : i >= FIRST ? 'more' : ''; }
  // 右の数字：並べ替えたものの値を出す。上の3つは大きなカード、10位までは大きい行
  function draw() {
    var on = rows.filter(function (li) { return !kind || li.getAttribute('data-k') === kind; });
    on.sort(function (a, b) { return val(b) - val(a) || num(b, 'r') - num(a, 'r'); });
    rows.forEach(function (li) { li.hidden = on.indexOf(li) < 0; });
    on.forEach(function (li, i) {
      var v = val(li);
      li.querySelector('.rk b').textContent = i + 1;
      li.querySelector('.pt').innerHTML = '<b>' + (order === 'r' ? v.toFixed(1) : String(Math.round(v * 10) / 10)) + '</b>' + (order === 'r' ? '倍' : '点');
      li.className = tier(i);
      list.appendChild(li);
    });
    more.hidden = list.classList.contains('all') || on.length <= FIRST;
  }
  function group(id, attr, set) {
    var box = document.getElementById(id);
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      [].forEach.call(box.children, function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      set(b.getAttribute(attr)); draw();
    });
  }
  group('nsort', 'data-o', function (v) { order = v; });
  group('nkind', 'data-k', function (v) { kind = v; });
  more.addEventListener('click', function () { list.classList.add('all'); more.hidden = true; });
})();
