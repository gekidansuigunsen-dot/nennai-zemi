/* 読んだ数の見える化（RYO 2026-12-12「頼む」）。5つの段階のうち4つ（はじめて・学部選び・攻略・教養の扉）に、
   この端末で読んだ記事の数を出す。読んだ記事は next.js が localStorage の nz_seen（パスの配列）に入れている。ここは読むだけ。
   1本も読んでいない人には何も出さない。 */
(function () {
  var N = window.NZ || [], seen;
  try { seen = JSON.parse(localStorage.getItem('nz_seen') || '[]'); } catch (e) { seen = []; }
  if (!Array.isArray(seen) || !seen.length || !N.length) return;
  var SH = ['/sogo', '/suisen', '/shiteiko', '/calendar', '/bairitsu', '/hyotei-nashi', '/heigan', '/eiken', '/ryoho', '/jisseki-nashi', '/ochitara'];
  function ps(f) { return N.filter(f).map(function (x) { return x.p; }); }
  var S = {
    shiru: SH.concat(ps(function (x) { return x.c === 'jiji'; })),
    erabu: ps(function (x) { return x.c === 'gakubu'; }),
    kaku: ['/gokui/shibou', '/gokui/presentation'].concat(ps(function (x) { return x.c === 'giho' && SH.indexOf(x.p) < 0; })),
    fukameru: ps(function (x) { return x.c === 'column' && x.p !== '/calendar'; })
  };
  var st = document.createElement('style');
  st.textContent = '.st-rd{max-width:15em;margin:16px auto 0;font-size:.74rem;font-weight:700;letter-spacing:.1em;color:#fff;text-align:center}' +
    '.st-rd b{font-family:var(--f-min,serif);font-size:1.25rem;font-weight:600;letter-spacing:.02em;margin:0 2px}' +
    '.st-rd i{display:block;height:3px;margin:7px 0 0;border-radius:3px;background:rgba(255,255,255,.28);overflow:hidden}' +
    '.st-rd i span{display:block;height:100%;border-radius:3px;background:#fff}';
  document.head.appendChild(st);
  var total = 0;
  Object.keys(S).forEach(function (k) {
    var L = S[k].filter(function (p, i, a) { return a.indexOf(p) === i; }), n = L.filter(function (p) { return seen.indexOf(p) >= 0; }).length;
    total += n;
    S[k] = [n, L.length];
  });
  if (!total) return;
  function html(k) {
    var n = S[k][0], m = S[k][1];
    return (n >= m ? m + '本、<b>ぜんぶ</b>読んだ' : '読んだ記事<b>' + n + '</b> / ' + m + '本') + '<i><span style="width:' + Math.round(n / m * 100) + '%"></span></i>';
  }
  var HOME = { shiru: 'st-shiru', erabu: 'st-erabu', kaku: 'st-kaku', fukameru: 'st-fukameru' };
  var PANE = { shiru: 'shiru', erabu: 'gakubu', kaku: 'kaku', fukameru: 'fukameru' };
  Object.keys(S).forEach(function (k) {
    var a = document.querySelector('#' + HOME[k] + ' .t-s'), b = document.querySelector('.pane[data-tab="' + PANE[k] + '"] .st-hd .t-s');
    [a, b].forEach(function (t) { if (!t) return; var p = document.createElement('p'); p.className = 'st-rd'; p.innerHTML = html(k); t.parentNode.insertBefore(p, t.nextSibling); });
  });
})();
