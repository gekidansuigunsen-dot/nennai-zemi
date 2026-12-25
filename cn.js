/* 慶應通信の「駆け込みはこちら」：出願締切までの残り日数。日本の日付で毎日変わり、締切を過ぎたら次の出願期に切り替わる。
   出願期間は公式の要項から。新しい年度の要項が出たら P に足す（[入学, 受付開始, 締切, 開始の言い方, 締切の言い方]） */
(function () {
  var P = [
    ['2027年4月入学', '2027-01-13T10:00:00+09:00', '2027-02-01T17:00:00+09:00', '2027年1月13日（水）10時', '2027年2月1日（月）17時'],
    ['2027年10月入学', '2027-07-23T10:00:00+09:00', '2027-08-10T17:00:00+09:00', '2027年7月23日（金）10時', '2027年8月10日（火）17時']
  ];
  window.NZ_KT = P; // 追尾バナー（/hot.js）もこの表を使う
  var now = Date.now(), day = function (t) { return Math.floor((t + 324e5) / 864e5); }, p = null;
  for (var i = 0; i < P.length; i++) if (now < Date.parse(P[i][2])) { p = P[i]; break; }
  document.querySelectorAll('.kd').forEach(function (k) {
    var t = k.querySelector('.kd-t'), n = k.querySelector('.kd-n'), s = k.querySelector('.kd-s');
    if (!p) { t.textContent = '次の出願期間は、大学の要項で確かめてください'; n.hidden = true; s.hidden = true; return; }
    var d = day(Date.parse(p[2])) - day(now), open = now >= Date.parse(p[1]);
    t.innerHTML = '慶應通信 ' + p[0] + '<br>出願の締切まで';
    if (d > 60) { t.innerHTML = '慶應通信 ' + p[0] + '<br>出願の期間'; n.hidden = true; s.innerHTML = '受付は' + p[3] + 'から<br>締切は' + p[4]; return; }
    if (d < 1) { t.innerHTML = '慶應通信 ' + p[0] + '<br>出願の締切'; n.className = 'kd-n now'; n.innerHTML = '<b>今日17時</b>'; }
    else n.innerHTML = '<i>あと</i><b>' + d + '</b><i>日</i>';
    n.hidden = false;
    s.innerHTML = (open ? '受付中' : '受付は' + p[3] + 'から') + '<br>締切は' + p[4];
  });
})();
