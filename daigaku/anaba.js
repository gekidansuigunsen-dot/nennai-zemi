/* 穴場ランキング /anaba の並べ替え・しぼりこみ。順位は、出ている入試の中で数え直す（同じ値なら倍率の低いほうが上） */
(function () {
  var list = document.getElementById('alist'); if (!list) return;
  var rows = [].slice.call(list.children), order = 't', fld = '', no = [];
  var res = document.getElementById('ares'), NAME = { hy: '評定4.0がなくても', ei: '英語の資格なしでも', kt: '共通テストなし' };
  function num(li, k) { return parseFloat(li.getAttribute('data-' + k)) || 0; }
  function has(li, k, v) { return li.getAttribute('data-' + k).split(' ').indexOf(v) >= 0; }
  function show() {
    return rows.filter(function (li) { return (!fld || has(li, 'f', fld)) && no.every(function (x) { return has(li, 'n', x); }); })
      .sort(function (a, b) { return (order === 'r' ? 0 : num(b, order) - num(a, order)) || num(a, 'r') - num(b, 'r'); });
  }
  function draw() {
    var on = show();
    on.forEach(function (li, i) {
      li.querySelector('.rk b').textContent = i + 1;
      li.querySelector('.pt').innerHTML = '<b>' + (order === 'r' ? num(li, 'r').toFixed(1) : num(li, order)) + '</b>' + (order === 'r' ? '倍' : '点');
      li.className = i < 3 ? 'top t' + (i + 1) : i < 10 ? 'ten' : '';
      list.appendChild(li);
    });
    rows.forEach(function (li) { li.hidden = on.indexOf(li) < 0; });
    res.textContent = !on.length ? 'この組み合わせに当てはまる入試はありません。条件を1つ外してみてください。' : fld || no.length ? rows.length + '入試のうち、' + on.length + 'つが当てはまります。' : '';
  }
  function group(id, attr, set) {
    var box = document.getElementById(id);
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      [].forEach.call(box.children, function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      set(b.getAttribute(attr)); draw();
    });
  }
  group('abunri', 'data-f', function (v) { fld = v; });
  group('asort', 'data-o', function (v) { order = v; });
  // 持っていない条件は、いくつでも重ねて選べる
  document.getElementById('anasi').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var v = b.getAttribute('data-n'), i = no.indexOf(v);
    if (i < 0) no.push(v); else no.splice(i, 1);
    b.setAttribute('aria-pressed', i < 0 ? 'true' : 'false'); draw();
  });

  function cond() { return [fld === 'bun' ? '文系' : fld ? '理系' : ''].concat(no.map(function (x) { return NAME[x]; }), { t: '', r: '倍率の低い順', j: '条件の軽い順', s: '選考の軽い順' }[order]).filter(Boolean).join('・'); }
  // 順位を1枚の画像にする（share-card.js）
  var COL = [['#d8345f', '#f08a2c', '#c22f6d', '#8a2fc4'], ['#5138c4', '#2f7fd8', '#7a4be0', '#b0398f'], ['#157a86', '#23906f', '#2f8fd0', '#4a49c9']];
  list.addEventListener('click', function (e) {
    var b = e.target.closest('.nzc-b'); if (!b || !window.NZ_CARD) return;
    var li = b.closest('li'), rk = li.querySelector('.rk b').textContent, nm = li.querySelector('.nm strong').textContent.trim(), u = li.querySelector('.nm small').textContent, ty = li.querySelector('.ty').textContent;
    var c = cond(), H = '難関大の穴場ランキング', ws = nm.split(' ');
    var t = nm.length > 14 && ws.length > 1 ? [ws.slice(0, Math.ceil(ws.length / 2)).join(' '), ws.slice(Math.ceil(ws.length / 2)).join(' ')] : [nm];
    window.NZ_CARD({ c: COL[+rk <= 3 ? rk - 1 : 2], k: H, big: rk, unit: '位', t: [u].concat(t), s: [ty + '・倍率' + num(li, 'r').toFixed(1) + '倍'].concat(c ? 'しぼりこみ：' + c : []),
      note: '公式の数字ではなく、倍率・出願条件・選考から計算した目安です。', url: 'nennainyushi.com/anaba', name: 'anaba-' + rk,
      text: u + ' ' + nm + '（' + ty + '）は、' + H + (c ? '（' + c + '）' : '') + 'で' + rk + '位。倍率' + num(li, 'r').toFixed(1) + '倍。 https://nennainyushi.com/anaba' }, b);
  });
  // いまのしぼりこみのまま、上から10件を引用できる表にする（inyo.js）
  document.getElementById('aiq').addEventListener('click', function () {
    var on = show(), c = cond(); if (!window.NZ_INYO || !on.length) return;
    window.NZ_INYO({
      title: '総合型選抜・推薦の穴場ランキング' + (c ? '（' + c + '）' : '') + (on.length > 10 ? ' 上位10' : ''), rank: 1,
      cols: ['順位', '大学・入試', '種類', '倍率', '穴場点'],
      rows: on.slice(0, 10).map(function (li, i) { return [(i + 1) + '位', li.querySelector('.nm small').textContent + ' ' + li.querySelector('.nm strong').textContent.replace(/\s+/g, ' ').trim(), li.querySelector('.ty').textContent, num(li, 'r').toFixed(1) + '倍', String(num(li, 't'))]; }),
      note: '難関・有名大で倍率2倍以下の' + rows.length + '入試の中の順位。大学の公式の数字ではなく、倍率・出願条件・選考をこのサイトが点数にした目安です。', hash: 'ranking'
    }, this);
  });
})();
