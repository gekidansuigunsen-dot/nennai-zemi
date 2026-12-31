// /kou2 の「残りの席」。数字は RYOさんが /stats/seat/ で入れた実際の入塾数だけを使う（勝手に減る数字は作らない）。
// API が読めないときは、HTML に書いてある数字のまま出す。
(function () {
  var API = location.hostname === 'nennainyushi.com' ? 'https://nennai-zemi.pages.dev/api/seat' : '/api/seat';
  var END = Date.UTC(2027, 1, 28, 15, 0, 0); // 2027-02-28 24:00 JST
  var S = { cap: 25, done: 4, at: 0, wk: 0 };
  var boxes = [].slice.call(document.querySelectorAll('[data-seat]'));
  if (!boxes.length) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function jst(ms) { var d = new Date(ms + 9 * 3600e3); return { m: d.getUTCMonth() + 1, d: d.getUTCDate(), h: d.getUTCHours(), i: d.getUTCMinutes() }; }
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function q(b, s) { return b.querySelector(s); }

  function level(r) { return r <= 0 ? 0 : r <= 5 ? 3 : r <= 15 ? 2 : 1; }
  function text(b, r) {
    var lv = level(r);
    b.className = 'seat lv' + lv;
    q(b, '[data-lv]').textContent = lv === 0 ? '締め切りました' : lv === 3 ? '残りわずか' : '受付中';
    var m;
    if (lv === 0) m = '定員の25名に達したため、募集を締め切りました。';
    else if (lv === 3) m = 'のこり' + r + '席です。次の入塾で締め切りになるかもしれません。';
    else if (lv === 2) m = '席が埋まりはじめています。入塾金0円は、席がなくなった時点で終わります。';
    else m = '授業は全コマ、総合型選抜9年選手ひとりで教えるため、25名で締め切ります。';
    if (lv && S.wk > 0) m = 'この7日間で' + S.wk + '名が入塾しました。' + m;
    q(b, '[data-m]').textContent = m;
  }
  function paint(b, r, d) {
    q(b, '[data-r]').textContent = r;
    q(b, '[data-r2]').textContent = r;
    q(b, '[data-d]').textContent = d;
    [].forEach.call(b.querySelectorAll('.dots i'), function (e, i) { e.classList.toggle('on', i < d); });
  }
  function stamp(b) {
    if (!S.at) return;
    var t = jst(S.at);
    q(b, '[data-u]').textContent = '最終更新 ' + t.m + '月' + t.d + '日 ' + p2(t.h) + ':' + p2(t.i) + '。入塾が決まるたびに更新します。';
  }
  // 定員から、いまの残りまで数字が下りて止まる（見えたときに1回だけ）
  function play(b) {
    if (b._played) return; b._played = true;
    var r = Math.max(0, S.cap - S.done);
    if (reduce || S.done <= 0) { paint(b, r, S.done); text(b, r); return; }
    var d = 0, n = q(b, '[data-r]'); b._anim = true;
    paint(b, S.cap, 0);
    (function step() {
      d++; paint(b, S.cap - d, d);
      n.classList.remove('tick'); void n.offsetWidth; n.classList.add('tick');
      if (d < S.done) setTimeout(step, d > S.done - 3 ? 180 : 70); else { b._anim = false; r = Math.max(0, S.cap - S.done); paint(b, r, S.done); text(b, r); }
    })();
  }
  function all() {
    var r = Math.max(0, S.cap - S.done);
    boxes.forEach(function (b) { stamp(b); if (b._played !== false && !b._anim) { paint(b, r, S.done); text(b, r); } });
  }

  function clock() {
    var ms = END - Date.now(), t;
    if (ms <= 0) t = '受付を終了しました';
    else {
      var s = Math.floor(ms / 1000), dd = Math.floor(s / 86400), hh = Math.floor(s % 86400 / 3600), mm = Math.floor(s % 3600 / 60), ss = s % 60;
      t = 'あと' + dd + '日 ' + p2(hh) + '時間' + p2(mm) + '分' + p2(ss) + '秒';
    }
    boxes.forEach(function (b) { q(b, '[data-cd]').textContent = t; });
  }
  clock(); setInterval(clock, 1000);

  boxes.forEach(function (b) { stamp(b); paint(b, S.cap - S.done, S.done); text(b, S.cap - S.done); });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { play(e.target); io.unobserve(e.target); } }); }, { threshold: .5 });
    boxes.forEach(function (b) { b._played = false; io.observe(b); });
  } else boxes.forEach(function (b) { b._played = true; });

  function load() {
    fetch(API, { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j || typeof j.done !== 'number') return;
      var changed = j.done !== S.done || j.cap !== S.cap;
      S.cap = j.cap || 25; S.done = Math.min(S.cap, Math.max(0, j.done)); S.at = j.at || S.at; S.wk = j.wk || 0;
      boxes.forEach(function (b) { if (changed && !b._played) paint(b, S.cap - S.done, S.done); });
      all();
    }).catch(function () {});
  }
  load();
  // 開いたままのときも、入塾が決まればすぐ反映する
  setInterval(function () { if (!document.hidden) load(); }, 60000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) load(); });
})();
