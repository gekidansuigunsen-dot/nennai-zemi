/* 倍率の表（table.num）の行の下に、その表の中でくらべた長さの線を引く（見た目は dgp.css の --r）。合計の行には引かない */
(function () {
  document.querySelectorAll('.dgp table.num').forEach(function (t) {
    var rows = [];
    t.querySelectorAll('tbody tr').forEach(function (tr) {
      var c = tr.lastElementChild, m = c && /^\s*([\d.]+)\s*倍/.exec(c.textContent);
      if (m && !/合計|全体|総計/.test(tr.firstElementChild.textContent)) rows.push([tr, +m[1]]);
    });
    var max = Math.max.apply(null, rows.map(function (r) { return r[1]; }));
    if (rows.length > 2 && max > 0) rows.forEach(function (r) { r[0].style.setProperty('--r', (r[1] / max).toFixed(3)); });
  });
})();
