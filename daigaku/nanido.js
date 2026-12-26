/* 難易度ランキング /nanido の並べ替え・絞り込み・大学さがし。順位は並べ替えた値から数え直す（同じ値なら倍率の高いほうが上） */
(function () {
  var list = document.getElementById('nlist'); if (!list) return;
  var FIRST = 30, rows = [].slice.call(list.children), order = 't', kind = '', typ = '', fld = '', q = '';
  var more = document.getElementById('nmore'), inp = document.getElementById('nqi'), clr = document.getElementById('nqx'), res = document.getElementById('nqr');
  var UN = window.NZ_NU || []; // [大学名, 大学別ページ, 読みと略称]
  function num(li, k) { return parseFloat(li.getAttribute('data-' + k)) || 0; }
  function val(li) { return Math.round((order === 'n' ? num(li, 't') - num(li, 'g') : num(li, order)) * 1000) / 1000; }
  function pool() { return rows.filter(function (li) { return (!kind || li.getAttribute('data-k') === kind) && (!typ || li.getAttribute('data-y') === typ) && (!fld || li.getAttribute('data-f').split(' ').indexOf(fld) >= 0); }); }
  function tier(i) { return i < 3 ? 'top t' + (i + 1) : i < 10 ? 'ten' : i >= FIRST ? 'more' : ''; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  // かな・全角・旧字のちがいをそろえる
  function norm(s) {
    s = String(s).toLowerCase(); if (s.normalize) s = s.normalize('NFKC');
    return s.replace(/[\u30a1-\u30f6]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 96); }).replace(/國/g, '国').replace(/學/g, '学').replace(/[應応]/g, '応').replace(/[\s・（）()]/g, '');
  }
  function core(s) { return norm(s).replace(/(大学|大)$/, ''); }
  function univ(li) { return li.querySelector('.nm small').textContent.replace(/（.*）$/, ''); }
  // 大学名・読み・略称で当てる。どの大学にも当たらないときは、学部・学科・方式の名前でさがす
  function find() {
    var n = norm(q), c = core(q) || n;
    // 「日大」「東大」のように略称がぴったり合えば、その大学だけ（「東」で始まるほかの大学を混ぜない）
    var us = UN.filter(function (u) { return norm(u[0]) === n || u[2].split(' ').some(function (w) { return norm(w) === n; }); });
    if (!us.length) us = UN.filter(function (u) {
      if (norm(u[0]).indexOf(n) === 0 || (c.length > 1 && core(u[0]).indexOf(c) === 0)) return true;
      return c.length > 1 && (norm(u[0]).indexOf(c) >= 0 || u[2].split(' ').some(function (w) { w = norm(w); return w.indexOf(n) === 0 || w.indexOf(c) === 0; }));
    });
    var names = us.map(function (u) { return u[0]; });
    var hit = names.length ? rows.filter(function (li) { return names.indexOf(univ(li)) >= 0; }) : [];
    // 「栄養」「福祉」のように、大学名の途中にも学部・学科の名前にもある言葉は、ほかの大学の学科も一緒に出す
    var head = us.some(function (u) { return core(u[0]).indexOf(c) === 0 || u[2].split(' ').some(function (w) { return norm(w).indexOf(n) === 0; }); });
    if (!head) {
      var all = rows.filter(function (li) { return norm(li.querySelector('.nm').textContent).indexOf(n) >= 0; });
      if (!names.length || all.some(function (li) { return hit.indexOf(li) < 0; })) { hit = all; us = []; }
    }
    return { us: us, hit: hit };
  }
  // 右の数字：並べ替えたものの値を出す。上の3つは大きなカード、10位までは大きい行。さがしているときは、どれも同じ大きさの行で順位を見せる
  function draw() {
    var f = q ? find() : null;
    var on = pool();
    on.sort(function (a, b) { return val(b) - val(a) || num(b, 'r') - num(a, 'r'); });
    on.forEach(function (li, i) {
      var v = val(li);
      li.querySelector('.rk b').textContent = i + 1;
      li.querySelector('.pt').innerHTML = '<b>' + (order === 'r' ? v.toFixed(1) : String(Math.round(v * 10) / 10)) + '</b>' + (order === 'r' ? '倍' : '点');
      li.className = f ? '' : tier(i);
      list.appendChild(li);
    });
    rows.forEach(function (li) { li.hidden = on.indexOf(li) < 0 || !!(f && f.hit.indexOf(li) < 0); });
    list.classList.toggle('fd', !!f);
    more.hidden = !!f || list.classList.contains('all') || on.length <= FIRST;
    clr.hidden = !q; res.innerHTML = !on.length ? 'この組み合わせに当てはまる入試は、まだ入っていません。' : f ? say(f, on.filter(function (li) { return !li.hidden; }), on.length) : '';
  }
  function say(f, show, all) {
    var out = f.us.filter(function (u) { return !rows.some(function (li) { return univ(li) === u[0]; }); });
    var h = '';
    if (show.length) h = (f.us.length === 1 ? esc(f.us[0][0]) : '「' + esc(q) + '」') + 'は<b>' + show.length + '</b>件。いちばん上は' + all + '件中<b>' + show[0].querySelector('.rk b').textContent + '</b>位です。';
    else if (f.hit.length) h = 'この絞り込みの中にはありません。「すべて」「総合型＋推薦」「国公立＋私立」に戻すと出ます。';
    if (out.length && out.length <= 4) h += (h ? '<br>' : '') + out.map(function (u) { return '<a href="/daigaku/' + u[1] + '">' + esc(u[0]) + '</a>'; }).join('・') + 'は、このランキングに入っていません。人数と出願条件を公式の資料で確かめられた入試だけを並べています。条件や日程は大学のページで見られます。';
    return h || '「' + esc(q) + '」は見つかりませんでした。大学の正式な名前か、ひらがなでも試してください。';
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
  group('nbunri', 'data-f', function (v) { fld = v; });
  group('ntype', 'data-y', function (v) { typ = v; });
  group('nkind', 'data-k', function (v) { kind = v; });
  more.addEventListener('click', function () { list.classList.add('all'); more.hidden = true; });
  inp.addEventListener('input', function () { q = inp.value.trim(); draw(); });
  inp.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.isComposing) inp.blur(); });
  clr.addEventListener('click', function () { inp.value = q = ''; draw(); inp.focus(); });

  // 大学別ページからは /nanido?q=大学名 で来る
  var m = location.search.match(/[?&]q=([^&]{1,120})/);
  if (m) { try { inp.value = q = decodeURIComponent(m[1]).trim(); draw(); setTimeout(function () { document.getElementById('ranking').scrollIntoView(); }, 200); } catch (e) { q = ''; } }

  // 順位を1枚の画像にする（share-card.js）
  var BY = { t: '', n: '・学力帯なし', r: '・倍率順', j: '・出願条件順', s: '・選考順' };
  var COL = [['#d8345f', '#f08a2c', '#c22f6d', '#8a2fc4'], ['#5138c4', '#2f7fd8', '#7a4be0', '#b0398f'], ['#157a86', '#23906f', '#2f8fd0', '#4a49c9']];
  list.addEventListener('click', function (e) {
    var b = e.target.closest('.nzc-b'); if (!b || !window.NZ_CARD) return;
    var li = b.closest('li'), rk = li.querySelector('.rk b').textContent, pt = li.querySelector('.pt').textContent, nm = li.querySelector('.nm strong').textContent.trim(), u = li.querySelector('.nm small').textContent;
    var on = pool().length, ty = li.querySelector('.ty').textContent, H = (typ === 'sou' ? '総合型選抜' : typ === 'sui' ? '学校推薦型選抜' : '総合型・推薦') + 'の難易度ランキング';
    // 長い名前は、切れ目（空き）で2行に分ける
    var ws = nm.split(' '), t = nm.length > 14 && ws.length > 1 ? [ws.slice(0, Math.ceil(ws.length / 2)).join(' '), ws.slice(Math.ceil(ws.length / 2)).join(' ')] : [nm];
    window.NZ_CARD({ c: COL[+rk <= 3 ? rk - 1 : 1], k: H + BY[order] + (fld || kind ? '（' + [fld === 'bun' ? '文系' : fld ? '理系' : '', kind === 'pub' ? '国公立' : kind ? '私立' : ''].filter(Boolean).join('・') + '）' : ''), big: rk, unit: '位', t: [u].concat(t),
      s: [on + '件中 ' + pt + (order === 'r' ? '' : '　' + ty + '・' + li.querySelector('.nm em').textContent.replace(ty, ''))], note: '公式の数字ではなく、倍率・出願条件・選考・学力帯から計算した目安です。', url: 'nennainyushi.com/nanido', name: 'nanido-' + rk,
      text: u + ' ' + nm + '（' + ty + '）は、' + H + (fld === 'bun' ? '（文系）' : fld ? '（理系）' : '') + BY[order] + 'で' + rk + '位。 https://nennainyushi.com/nanido' }, b);
  });

  // いまの絞り込みと並べ方のまま、上から10件を引用できる表にする（inyo.js）
  document.getElementById('niq').addEventListener('click', function () {
    if (!window.NZ_INYO) return;
    var on = rows.filter(function (li) { return !li.hidden; }).sort(function (a, b) { return +a.querySelector('.rk b').textContent - +b.querySelector('.rk b').textContent; });
    if (!on.length) return;
    var f = [fld === 'bun' ? '文系' : fld ? '理系' : '', kind === 'pub' ? '国公立' : kind ? '私立' : '', { t: '', n: '学力帯なし', r: '倍率順', j: '出願条件順', s: '選考順' }[order], q ? '「' + q + '」' : ''].filter(Boolean).join('・');
    var last = { t: '点数', n: '点数', r: '', j: '条件の点', s: '選考の点' }[order];
    window.NZ_INYO({
      title: (typ === 'sou' ? '総合型選抜' : typ === 'sui' ? '学校推薦型選抜' : '総合型・推薦') + 'の難易度ランキング' + (f ? '（' + f + '）' : '') + (on.length > 10 ? (f ? '' : ' ') + '上位10' : ''), rank: 1,
      cols: ['順位', '大学・入試', '種類', '倍率'].concat(last || []),
      rows: on.slice(0, 10).map(function (li) {
        return [li.querySelector('.rk b').textContent + '位', univ(li) + ' ' + li.querySelector('.nm strong').textContent.replace(/\s+/g, ' ').trim(), li.querySelector('.ty').textContent, num(li, 'r').toFixed(1) + '倍'].concat(last ? li.querySelector('.pt').textContent : []);
      }),
      note: '順位は' + pool().length + '入試の中のもの。' + (order === 'r' ? '倍率は、大学が公表した人数からこのサイトが計算しました。' : '大学の公式の数字ではなく、' + { t: '倍率・出願条件・選考・学力帯', n: '倍率・出願条件・選考', j: '出願条件', s: '選考の重さ' }[order] + 'をこのサイトが点数にした目安です。'), hash: 'ranking'
    }, this);
  });
})();
