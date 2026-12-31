/* 倍率の上がり下がりランキング /bairitsu-ugoki の切り替え・しぼりこみ。並びはHTMLの順（差の大きい順）のまま、順位だけ数え直す */
(function () {
  var list = document.getElementById('ulist'); if (!list) return;
  var rows = [].slice.call(list.children), muki = 'up', typ = '', fld = '', all = false, TOP = 20;
  var res = document.getElementById('ures'), more = document.getElementById('umore');
  function at(li, k) { return li.getAttribute('data-' + k); }
  function hit() { return rows.filter(function (li) { return at(li, 'm') === muki && (!typ || at(li, 't') === typ) && (!fld || at(li, 'f').split(' ').indexOf(fld) >= 0); }); }
  function word() { return muki === 'up' ? '上がった' : '下がった'; }
  function cond() { return [typ === 'so' ? '総合型選抜' : typ ? '学校推薦型' : '', fld === 'bun' ? '文系' : fld ? '理系' : ''].filter(Boolean).join('・'); }
  function draw() {
    var on = hit(), n = all ? on.length : Math.min(TOP, on.length), c = cond();
    rows.forEach(function (li) { li.hidden = true; });
    on.forEach(function (li, i) {
      li.querySelector('.rk b').textContent = i + 1;
      li.className = i < 3 ? 'top t' + (i + 1) : i < 10 ? 'ten' : '';
      li.hidden = i >= n;
    });
    more.hidden = n >= on.length;
    res.textContent = !on.length ? 'この組み合わせに当てはまる入試はありません。条件を1つ外してみてください。' : (c ? c + 'で、' : '') + '0.5倍以上 ' + word() + on.length + '入試' + (n < on.length ? 'のうち、上位' + n + 'です。' : 'です。');
  }
  function group(id, set) {
    var box = document.getElementById(id);
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      [].forEach.call(box.children, function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      set(b.getAttribute('data-v')); all = false; draw();
    });
  }
  group('umuki', function (v) { muki = v; });
  group('utype', function (v) { typ = v; });
  group('ubunri', function (v) { fld = v; });
  more.addEventListener('click', function () { all = true; draw(); });

  function T(li, q) { return li.querySelector(q).textContent.replace(/\s+/g, ' ').trim(); }
  // 順位を1枚の画像にする（share-card.js）
  var COL = [['#d8345f', '#f08a2c', '#c22f6d', '#8a2fc4'], ['#5138c4', '#2f7fd8', '#7a4be0', '#b0398f'], ['#157a86', '#23906f', '#2f8fd0', '#4a49c9']];
  list.addEventListener('click', function (e) {
    var b = e.target.closest('.nzc-b'); if (!b || !window.NZ_CARD) return;
    var li = b.closest('li'), rk = T(li, '.rk b'), nm = T(li, '.nm strong'), u = T(li, '.nm small'), ty = T(li, '.ty'), c = cond(), H = '倍率が' + word() + '入試ランキング', ws = nm.split(' ');
    var t = nm.length > 14 && ws.length > 1 ? [ws.slice(0, Math.ceil(ws.length / 2)).join(' '), ws.slice(Math.ceil(ws.length / 2)).join(' ')] : [nm], ar = at(li, 'a') + '倍→' + at(li, 'b') + '倍';
    window.NZ_CARD({ c: COL[+rk <= 3 ? rk - 1 : 2], k: H, big: rk, unit: '位', t: [u].concat(t), s: [ty + '・' + ar, at(li, 'y')].concat(c ? 'しぼりこみ：' + c : []),
      note: '大学が公表した人数から、このサイトが計算した順位です。', url: 'nennainyushi.com/bairitsu-ugoki', name: 'ugoki-' + rk,
      text: u + ' ' + nm + '（' + ty + '）は、' + H + (c ? '（' + c + '）' : '') + 'で' + rk + '位。' + ar + '（' + at(li, 'y') + '）。 https://nennainyushi.com/bairitsu-ugoki' }, b);
  });
  // いまのしぼりこみのまま、上から10件を引用できる表にする（inyo.js）
  document.getElementById('uiq').addEventListener('click', function () {
    var on = hit(), c = cond(); if (!window.NZ_INYO || !on.length) return;
    window.NZ_INYO({
      title: '総合型選抜・推薦で倍率が' + word() + '入試' + (c ? '（' + c + '）' : '') + (on.length > 10 ? ' 上位10' : ''), rank: 1,
      cols: ['順位', '大学・入試', '種類', '年度', '倍率'],
      rows: on.slice(0, 10).map(function (li, i) { return [(i + 1) + '位', T(li, '.nm small') + ' ' + T(li, '.nm strong'), T(li, '.ty'), at(li, 'y'), at(li, 'a') + '倍→' + at(li, 'b') + '倍']; }),
      note: '大学が公表した志願者数・合格者数の2年分から、このサイトが倍率の差を計算した順位。大学の公式の順位ではありません。', hash: 'ranking'
    }, this);
  });
})();
