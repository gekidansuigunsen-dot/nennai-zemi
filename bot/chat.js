/* サイトに質問する（チャットボット。AIは使わない・費用ゼロ）
   - 右下の「質問」ボタン、またはメニューの「サイトに質問する」（data-chat のついたリンク）で開く
   - 答えは、このサイトに載っている本文（bot/data.js）・キーワード辞典（kw/data.js）・大学別の出願資格（daigaku/list.js）から探して、
     本文をそのまま引用し、出典のページへのリンクを添えるだけ。載っていないことは「見つからない」と言い、LINE・Zoom相談へ案内する
   - 質問の文は、どこにも送らず記録もしない（この端末の中だけで探す）
   - 索引は開いたときに初めて読み込む。索引を作り直したら python3 bot/build.py（DV が自動で変わる） */
(function () {
  if (window.__nzChat) return; window.__nzChat = 1;
  if (/^\/(stats|offline|lab)/.test(location.pathname)) return;
  var DV='d63c02f';
  var LINE = 'https://lin.ee/QtevyPN';
  var MIN = '"Shippori Mincho","Hiragino Mincho ProN","Yu Mincho",serif';
  var GO = '"Zen Kaku Gothic New","Hiragino Sans","Noto Sans JP",sans-serif';

  var css = ''
    /* 入口：下のタブと同じすりガラスの白。スマホは下タブの右上、PCは右下 */
    + '.nzq-b{position:fixed;right:12px;bottom:calc(86px + env(safe-area-inset-bottom,0px));z-index:45;width:56px;height:56px;border-radius:50%;border:1px solid rgba(255,255,255,.9);'
    + 'background:rgba(255,255,255,.78);-webkit-backdrop-filter:blur(20px) saturate(1.6);backdrop-filter:blur(20px) saturate(1.6);box-shadow:0 10px 30px -8px rgba(20,40,80,.35),inset 0 1px 0 rgba(255,255,255,.9);'
    + 'display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;padding:0;color:#2a2f3a;font:700 10px/1.2 ' + GO + ';cursor:pointer;-webkit-tap-highlight-color:transparent;transition:opacity .25s ease,transform .25s ease}'
    + '.nzq-b svg{width:24px;height:24px;stroke:currentColor;fill:none;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}'
    + '.nzq-b.off{opacity:0;transform:scale(.8);pointer-events:none}'
    + '@media (min-width:1024px){.nzq-b{right:24px;bottom:24px;width:64px;height:64px;font-size:10.5px}}'
    /* 質問の紙：下から上がる、すりガラスの白 */
    + '.nzq{position:fixed;inset:0;z-index:80;display:flex;align-items:flex-end;justify-content:center}'
    + '.nzq[hidden]{display:none}'
    + '.nzq-bg{position:absolute;inset:0;background:rgba(20,23,31,.18);-webkit-backdrop-filter:blur(2px);backdrop-filter:blur(2px);opacity:0;transition:opacity .3s ease}'
    + '.nzq.on .nzq-bg{opacity:1}'
    + '.nzq-p{position:relative;box-sizing:border-box;width:min(100%,560px);height:min(88vh,760px);height:min(88dvh,760px);margin:0 auto;display:flex;flex-direction:column;'
    + 'border-radius:22px 22px 0 0;background:rgba(255,255,255,.9);-webkit-backdrop-filter:blur(24px) saturate(1.5);backdrop-filter:blur(24px) saturate(1.5);'
    + 'border:1px solid rgba(255,255,255,.95);box-shadow:0 -10px 40px -10px rgba(20,40,80,.35);color:#14171f;font-family:' + GO + ';'
    + 'transform:translateY(100%);transition:transform .38s cubic-bezier(.2,.9,.2,1)}'
    + '.nzq.on .nzq-p{transform:none}'
    + '@media (min-width:1024px){.nzq{align-items:center}.nzq-p{border-radius:22px;height:min(84vh,760px)}}'
    + '.nzq-h{display:flex;align-items:flex-start;gap:10px;padding:20px 20px 14px;border-bottom:1px solid rgba(20,23,31,.1)}'
    + '.nzq-h small{display:block;font-size:11px;letter-spacing:.14em;color:#6b7280}'
    + '.nzq-h b{display:block;margin-top:2px;font:600 19px/1.45 ' + MIN + ';letter-spacing:.04em}'
    + '.nzq-x{margin-left:auto;flex:none;width:36px;height:36px;border-radius:50%;border:0;background:rgba(20,23,31,.06);color:#14171f;cursor:pointer;display:flex;align-items:center;justify-content:center}'
    + '.nzq-x svg{width:18px;height:18px;stroke:currentColor;stroke-width:2;fill:none;stroke-linecap:round}'
    + '.nzq-l{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:18px 20px 8px}'
    + '.nzq-m{margin:0 0 18px;font:600 15px/1.9 ' + MIN + ';letter-spacing:.02em}'
    + '.nzq-m p{margin:0 0 6px}'
    + '.nzq-m mark,.nzq-c mark{background:linear-gradient(transparent 60%,#ffe14a 60%,#ffe14a 92%,transparent 92%);color:inherit}'
    + '.nzq-u{margin:0 0 16px auto;max-width:82%;width:fit-content;padding:9px 15px;border-radius:18px 18px 4px 18px;background:rgba(20,23,31,.07);font-size:15px;line-height:1.7;word-break:break-word}'
    + '.nzq-ch{display:flex;flex-wrap:wrap;gap:8px;margin:2px 0 20px}'
    + '.nzq-ch button{font-family:' + GO + ';font-size:13.5px;font-weight:700;padding:8px 14px;border-radius:999px;border:1px solid rgba(20,23,31,.18);background:#fff;color:#14171f;cursor:pointer;line-height:1.4;text-align:left}'
    /* 答えのカード：サイトの「次に読むなら」と同じ、サムネ＋小さな補足＋明朝の題名＋短い説明 */
    + '.nzq-c{display:block;margin:0 0 12px;padding:14px;border-radius:16px;background:#fff;border:1px solid rgba(20,23,31,.08);box-shadow:0 6px 20px -12px rgba(20,40,80,.35);color:#14171f;text-decoration:none}'
    + '.nzq-c .th{display:block;width:100%;aspect-ratio:1200/630;object-fit:cover;border-radius:10px;margin:0 0 10px;background:#eef0f4}'
    + '.nzq-c small{display:block;font-size:11.5px;color:#6b7280;letter-spacing:.06em;line-height:1.5}'
    + '.nzq,.nzq *{box-sizing:border-box}.nzq-c b,.nzq-r a{border-width:0 0 1px}.nzq-c b{border:0;padding:0;background:none}'
    + '.nzq-c b{display:block;margin:3px 0 6px;font:600 16px/1.55 ' + MIN + '}'
    + '.nzq-c q{display:block;quotes:none;font-size:13.5px;line-height:1.85;color:#2a2f3a;padding-left:10px;border-left:2px solid rgba(20,23,31,.14)}'
    + '.nzq-c .go{display:block;margin-top:10px;font-size:12.5px;font-weight:700;color:#14171f}'
    + '.nzq-c .el{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 2px}'
    + '.nzq-c .el span{font-size:12px;line-height:1.5;padding:4px 9px;border-radius:8px;background:rgba(20,23,31,.05)}'
    + '.nzq-c .el span.on{background:rgba(91,61,240,.09)}'
    + '.nzq-c .el span i{font-style:normal;color:#6b7280;margin-right:5px}'
    + '.nzq-s{margin:4px 0 8px;font-size:12px;color:#6b7280;letter-spacing:.06em}'
    + '.nzq-r{display:flex;flex-direction:column;gap:0;margin:0 0 14px;border-top:1px solid rgba(20,23,31,.1)}'
    + '.nzq-r a{display:block;padding:10px 0;border-bottom:1px solid rgba(20,23,31,.1);font:600 14.5px/1.6 ' + MIN + ';color:#14171f;text-decoration:none}'
    + '.nzq-r a small{display:block;font:400 11.5px/1.5 ' + GO + ';color:#6b7280}'
    + '.nzq-k{margin:8px 0 22px;padding:12px 0 0;border-top:1px dashed rgba(20,23,31,.16);font:400 12.5px/1.8 ' + GO + ';color:#2a2f3a}'
    + '.nzq-k .bt{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:10px}'
    + '.nzq-k a{display:inline-flex;align-items:center;height:40px;margin:0;padding:0 16px;font:700 13px/1 ' + GO + ';letter-spacing:.02em;white-space:nowrap;border-radius:999px;text-decoration:none;border:1.5px solid #14171f;color:#14171f;background:#fff;box-shadow:none}'
    + '.nzq-k a.ln{background:#06c755;border-color:#06c755;color:#fff}'
    + '.nzq-f{display:flex;gap:8px;padding:10px 14px calc(12px + env(safe-area-inset-bottom,0px));border-top:1px solid rgba(20,23,31,.1)}'
    + '.nzq-f input{flex:1;min-width:0;font:16px/1.4 ' + GO + ';padding:11px 16px;border-radius:999px;border:1px solid rgba(20,23,31,.18);background:#fff;color:#14171f;outline:none;-webkit-appearance:none}'
    + '.nzq-f input:focus{border-color:#14171f}'
    + '.nzq-f button{flex:none;width:46px;height:46px;border-radius:50%;border:0;background:#14171f;color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center}'
    + '.nzq-f button svg{width:20px;height:20px;stroke:currentColor;stroke-width:2.2;fill:none;stroke-linecap:round;stroke-linejoin:round}'
    + '.nzq-w{font-size:13px;color:#6b7280}'
    + 'html.nzq-lock,html.nzq-lock body{overflow:hidden}'
    + '@media (prefers-reduced-motion:reduce){.nzq-p,.nzq-bg,.nzq-b{transition:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- 入口と紙 ---------- */
  var btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'nzq-b'; btn.setAttribute('aria-label', 'サイトに質問する');
  btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H11l-4.5 4v-4h0A2.5 2.5 0 0 1 4 13.5z"/><path d="M10 8.2a2 2 0 1 1 2.6 1.9c-.4.1-.6.5-.6.9v.4M12 13.2h.01"/></svg>質問';
  var box = document.createElement('div');
  box.className = 'nzq'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'サイトに質問する');
  box.innerHTML = '<div class="nzq-bg" data-qclose></div><div class="nzq-p">'
    + '<div class="nzq-h"><div><small>サイトに質問する</small><b>年内入試のこと、<br>なんでも聞いてください。</b></div>'
    + '<button type="button" class="nzq-x" data-qclose aria-label="閉じる"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>'
    + '<div class="nzq-l" aria-live="polite"></div>'
    + '<form class="nzq-f"><input type="text" enterkeyhint="send" autocomplete="off" placeholder="例：評定が低くても受けられる？" aria-label="質問を入力"><button type="submit" aria-label="送る"><svg viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6"/></svg></button></form>'
    + '</div>';
  function mount() { document.body.appendChild(btn); document.body.appendChild(box); }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
  var list = box.querySelector('.nzq-l'), form = box.querySelector('form'), inp = form.querySelector('input');

  var started = false, lastFocus = null;
  function open(q) {
    lastFocus = document.activeElement;
    box.hidden = false; document.documentElement.classList.add('nzq-lock');
    requestAnimationFrame(function () { box.classList.add('on'); });
    if (!started) { started = true; hello(); }
    load();
    if (q) ask(q);
  }
  function close() {
    if (box.hidden) return;
    box.classList.remove('on'); document.documentElement.classList.remove('nzq-lock');
    setTimeout(function () { if (!box.classList.contains('on')) box.hidden = true; }, 320);
    if (lastFocus && lastFocus.focus) try { lastFocus.focus(); } catch (e) {}
  }
  btn.addEventListener('click', function () { open(); });
  box.addEventListener('click', function (e) {
    if (e.target.closest('[data-qclose]')) { close(); return; }
    var c = e.target.closest('[data-q]'); if (c) { ask(c.getAttribute('data-q')); return; }
  });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-chat]'); if (!a) return;
    e.preventDefault(); open(a.getAttribute('data-chat') || '');
  });
  addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  form.addEventListener('submit', function (e) { e.preventDefault(); var q = inp.value.trim(); if (!q) return; inp.value = ''; inp.blur(); ask(q); });
  if (/[?&]chat=1/.test(location.search)) setTimeout(function () { open(); }, 400);

  /* ほかの案内（メニュー・辞典の紙・ホーム画面に追加）が出ているあいだは、入口を引っこめる */
  setInterval(function () {
    var busy = !box.hidden || document.documentElement.classList.contains('mnu-lock')
      || document.querySelector('.nz-a2.on,#kwi-sheet.on');
    btn.classList.toggle('off', !!busy);
  }, 500);

  /* ---------- 会話 ---------- */
  var CHIPS = ['総合型選抜ってなに？', '評定が低くても受けられる？', '英検がないと出せない？', 'ほかの大学と併願できる？', '志望理由書が書けない', '活動実績がない', '何学部が向いているかわからない', '落ちたらどうする？'];
  function add(html, cls) { var d = document.createElement('div'); d.className = cls || 'nzq-m'; d.innerHTML = html; list.appendChild(d); return d; }
  function hello() {
    add('<p>答えは、このサイトに載っている記事と、大学の公式資料で確かめた内容の中から探します。大学名を入れると、出願資格も出せます。</p>');
    add(CHIPS.map(function (c) { return '<button type="button" data-q="' + esc(c) + '">' + esc(c) + '</button>'; }).join(''), 'nzq-ch');
  }
  function scrollTo(el) { setTimeout(function () { list.scrollTop = Math.max(0, el.offsetTop - list.offsetTop - 8); }, 30); }

  var ready = false, waiting = [];
  function ask(q) {
    var u = add(esc(q), 'nzq-u');
    if (!ready) { var w = add('サイトの中を探しています…', 'nzq-m nzq-w'); waiting.push([q, w]); scrollTo(u); return; }
    var out = answer(q); var d = add(out); scrollTo(u);
  }

  /* ---------- 索引の読み込み ---------- */
  var loading = false;
  function ver(path, dflt) {
    var s = document.querySelector('script[src^="' + path + '"]');
    var m = s && s.getAttribute('src').match(/\?v=([^&]+)/);
    return m ? m[1] : dflt;
  }
  function script(src, ok) { var s = document.createElement('script'); s.src = src; s.async = true; s.onload = ok; s.onerror = ok; document.head.appendChild(s); }
  function load() {
    if (loading) return; loading = true;
    var need = [['/bot/data.js?v=' + DV, 'NZ_BOT'], ['/kw/data.js?v=' + ver('/kw/data.js', '4'), 'KW'], ['/daigaku/list.js?v=' + ver('/daigaku/list.js', '2831368'), 'NZ_DG']];
    var n = 0;
    need.forEach(function (x) { if (window[x[1]]) { done(); } else script(x[0], done); });
    function done() {
      if (++n < need.length) return;
      prep(); ready = true;
      waiting.forEach(function (w) { w[1].outerHTML = '<div class="nzq-m">' + answer(w[0]) + '</div>'; });
      waiting = [];
      var last = list.querySelector('.nzq-u:last-of-type'); if (last) scrollTo(last);
    }
  }

  /* ---------- 探し方（文字の2字ずつの重なりで近さを測る） ---------- */
  var STOP = /(ってなんですか|ってなに|ってなん|って何|とはなに|とは何|とは|ですか|ますか|でしょうか|おしえて|教えて|ください|について|知りたい|しりたい|どうすれば|どうしたら|いいですか|いいの|ありますか|のこと|ってこと)/g;
  function norm(s) { return String(s || '').normalize('NFKC').toLowerCase().replace(/[\s、。・，．,.!?！？「」『』（）()【】\[\]〈〉《》:：;；"'“”‘’…〜~\-ー—―]/g, function (c) { return c === 'ー' ? c : ''; }); }
  function grams(s) { var g = {}; for (var i = 0; i < s.length - 1; i++) g[s.substr(i, 2)] = 1; if (s.length === 1) g[s] = 1; return g; }
  var SEC = [], DF = {}, N = 0, PAGE = {}, UNI = [], KEY = {};
  /* よくある質問の言葉 → いちばん詳しいページ（そのページの答えを少し上に出すだけ。本文は各ページから引用） */
  var PIN = [
    [/評定|内申|成績/, '/hyotei-nashi'], [/評定(を|の)?(上げ|あげ)/, '/giho/hyotei'], [/英検|英語(の)?資格|toeic|teap|ielts|gtec/, '/eiken'], [/併願|専願/, '/heigan'],
    [/両方|推薦と総合|総合と推薦/, '/ryoho'], [/志望理由/, '/gokui/shibou'], [/実績|活動/, '/jisseki-nashi'], [/落ち|不合格|ダメだった/, '/ochitara'],
    [/倍率|受かりやす/, '/bairitsu'], [/何学部|学部.*(向い|迷|わから|決まら|選)|向いて.*学部/, '/shindan'], [/いつ|時期|スケジュール|何月|カレンダー|間に合/, '/calendar'],
    [/総合型選抜(って|とは)|aoって|ao入試(って|とは)|総合型(って|とは)/, '/sogo'], [/推薦(って|とは)|公募|指定校/, '/suisen'], [/指定校/, '/shiteiko'],
    [/面接/, '/giho/interview'], [/緊張/, '/giho/kincho'], [/プレゼン/, '/giho/presentation'], [/小論文|論理|ロジカル/, '/giho/logic'], [/読書|本を読/, '/giho/dokusho'],
    [/保護者|親が|親は|親として|母|父/, '/column/oya'], [/塾/, '/column/juku'], [/時事|ニュース/, '/jiji/'], [/相談|zoom|ズーム/, '/soudan'], [/手引き|特典|line|ライン/, '/tebiki']
  ];
  function prep() {
    var B = window.NZ_BOT || [];
    B.forEach(function (p) {
      PAGE[p[0]] = p;
      /* ページの呼び名（「経済学部の総合型選抜対策」→「経済学部」）。質問にそのまま入っていたら、そのページを上に */
      var k = norm(p[1].replace(/の(総合型選抜対策|総合型選抜|攻略法|攻略|書き方|上げ方|極意)$/, ''));
      if (k.length >= 3 && k.length <= 12) KEY[p[0]] = k;
      var secs = p[3].length ? p[3] : [['', p[2]]];
      secs.forEach(function (s, i) {
        var head = norm(p[1] + ' ' + s[0]), body = norm(s[1] + (i === 0 ? ' ' + p[2] : ''));
        var gh = grams(head), gb = grams(body), all = {};
        for (var k in gh) all[k] = 1; for (k in gb) all[k] = 1;
        for (k in all) DF[k] = (DF[k] || 0) + 1;
        SEC.push({ p: p, h: s[0], t: s[1], gh: gh, gb: gb, n: body.length, tx: head + body });
      });
    });
    N = SEC.length;
    /* 大学の呼び名（正式名・「大学」を除いた名前・略称・よみ） */
    (window.NZ_DG || []).forEach(function (d) {
      var al = [d.u, d.u.replace(/大学$|高等専門学校$/, '')].concat(String(d.k || '').split(/\s+/)).concat([d.y]);
      al.forEach(function (a) { a = norm(a); if (a.length >= 2 && !/^[a-z]{1,3}$/.test(a)) UNI.push([a, d]); });
    });
  }
  function idf(g) { return Math.log((N + 1) / ((DF[g] || 0) + 1)); }

  /* 質問の中の「ことば」（漢字・カタカナ・英数字のかたまり）が、その段落にそのまま出てくる割合。答えてよいかはこれで決める */
  function words(qn) { return (qn.match(/[\u4e00-\u9fff々〆]+|[\u30a1-\u30faー]{2,}|[a-z0-9]{2,}/g) || []); }
  function wcov(tx, ws) {
    var all = 0, hit = 0;
    ws.forEach(function (w) {
      all += w.length;
      if (tx.indexOf(w) >= 0) { hit += w.length; return; }
      if (w.length >= 3 && /[\u4e00-\u9fff]/.test(w)) { /* 長い漢字のかたまりは、2字ずつ見て半分だけ数える */
        var n = 0, m = 0; for (var i = 0; i < w.length - 1; i++) { m++; if (tx.indexOf(w.substr(i, 2)) >= 0) n++; }
        hit += w.length * 0.5 * n / m;
      }
    });
    return all ? hit / all : 0;
  }
  function search(qn, only, raw) {
    /* サイトに一度も出てこない文字の並びも分母に入れる（「ラーメンの作り方」が「作り方」だけで当たらないように） */
    var all = Object.keys(grams(qn)), qg = all.filter(function (g) { return DF[g]; });
    var tot = 0; all.forEach(function (g) { tot += idf(g); });
    if (!qg.length || !tot) return [];
    var pins = {}; PIN.forEach(function (x) { if (x[0].test(raw || qn)) pins[x[1]] = 1; });
    var ws = words(qn);
    var res = [];
    for (var i = 0; i < N; i++) {
      var s = SEC[i]; if (only && !only[s.p[0]]) continue;
      var sc = 0, hit = 0;
      for (var j = 0; j < qg.length; j++) {
        var g = qg[j], w = idf(g);
        if (s.gh[g]) { sc += w * 1.5; hit += w; } else if (s.gb[g]) { sc += w; hit += w; }
      }
      if (!hit) continue;
      var cov = ws.length ? wcov(s.tx, ws) : hit / tot;
      var key = KEY[s.p[0]], kb = key && qn.indexOf(key) >= 0 ? 0.25 + key.length * 0.03 : 0;
      var score = sc / tot + (pins[s.p[0]] ? 0.45 : 0) + kb - Math.min(0.15, s.n / 6000);
      res.push({ s: s, sc: score, cov: cov, qg: qg, pin: !!pins[s.p[0]] });
    }
    res.sort(function (a, b) { return b.sc - a.sc; });
    /* よくある質問の言葉に当たったら、そのページをいちばん上に（本文が短いページでも出す） */
    var pl = Object.keys(pins).filter(function (u) { return PAGE[u] && (!only || only[u]); });
    if (pl.length) {
      var pr = null;
      for (var k = 0; k < res.length; k++) if (pins[res[k].s.p[0]]) { pr = res.splice(k, 1)[0]; break; }
      if (!pr) { var P = PAGE[pl[0]], s0 = P[3][0] || ['', P[2]]; pr = { s: { p: P, h: s0[0], t: P[2] || s0[1] }, sc: 1, cov: 1, qg: qg, pin: true }; }
      pr.pin = true; pr.cov = Math.max(pr.cov, 0.6); res.unshift(pr);
    }
    return res;
  }

  /* 引用：質問の言葉がいちばん集まっているあたりを、前後ごと切り出して印をつける */
  function quote(t, qg, len) {
    len = len || 120;
    if (t.length <= len) return mark(t, qg);
    var best = 0, bi = 0, nt = t.normalize('NFKC').toLowerCase();
    for (var i = 0; i < t.length - 1; i += 4) {
      var c = 0, w = nt.substr(i, len);
      qg.forEach(function (g) { if (w.indexOf(g) >= 0) c += idf(g); });
      if (c > best) { best = c; bi = i; }
    }
    var st = Math.max(0, bi - 10); var a = t.lastIndexOf('。', bi); if (a >= 0 && bi - a < 60) st = a + 1;
    var s = t.substr(st, len);
    return (st > 0 ? '…' : '') + mark(s, qg) + (st + len < t.length ? '…' : '');
  }
  function mark(s, qg) {
    var on = new Array(s.length).fill(false), ns = s.normalize('NFKC').toLowerCase();
    if (ns.length !== s.length) ns = s.toLowerCase();
    qg.forEach(function (g) { if (g.length < 2 || idf(g) < 2.2) return; var i = ns.indexOf(g); while (i >= 0) { on[i] = on[i + 1] = true; i = ns.indexOf(g, i + 1); } });
    var out = '', inM = false;
    for (var i = 0; i < s.length; i++) {
      if (on[i] && !inM) { out += '<mark>'; inM = true; } else if (!on[i] && inM) { out += '</mark>'; inM = false; }
      out += esc(s[i]);
    }
    return out + (inM ? '</mark>' : '');
  }

  function card(p, head, body, qg) {
    var th = p[4] ? '<img class="th" src="/og/thumb/' + p[4] + '.jpg" alt="" loading="lazy" width="480" height="252" onerror="this.remove()">' : '';
    return '<a class="nzq-c" href="' + esc(p[0]) + '">' + th + '<small>' + esc(p[1]) + '</small>'
      + (head && head.indexOf(p[1]) < 0 ? '<b>' + esc(head) + '</b>' : '<b>' + esc(p[1]) + '</b>')
      + '<q>' + quote(body, qg) + '</q><span class="go">このページで読む →</span></a>';
  }
  function uniCard(d, qg) {
    var e = d.e || ['', []], p = PAGE['/daigaku/' + d.s];
    var th = p && p[4] ? '<img class="th" src="/og/thumb/' + p[4] + '.jpg" alt="" loading="lazy" width="480" height="252" onerror="this.remove()">' : '';
    return '<a class="nzq-c" href="/daigaku/' + esc(d.s) + '">' + th + '<small>大学別の攻略法' + (e[0] ? '・' + esc(e[0]) + 'の場合' : '') + '</small><b>' + esc(d.u) + '　' + esc(d.m) + '</b>'
      + '<span class="el">' + (e[1] || []).map(function (x) { return '<span class="' + (x[2] === 'on' ? 'on' : '') + '"><i>' + esc(x[0]) + '</i>' + esc(x[1]) + '</span>'; }).join('') + '</span>'
      + '<span class="go">出願資格と対策を見る →</span></a>';
  }
  function kwCard(w) {
    var g = (window.KG || [])[w[2]];
    return '<a class="nzq-c" href="/asobu?kw=' + encodeURIComponent(w[0]) + '"><small>キーワード辞典' + (g ? '・' + esc(g[1]) : '') + '</small><b>' + esc(w[0]) + '</b><q>' + esc(w[3]) + '</q><span class="go">辞典の地図でひらく →</span></a>';
  }
  function kicker(kind) {
    var z = '<a href="/soudan">40分無料Zoom相談</a>', l = '<a class="ln" href="' + LINE + '" target="_blank" rel="noopener">LINEで聞く（無料）</a>';
    return '<div class="nzq-k">あなたの志望校・成績に合わせた答えは、総合型選抜9年選手に直接どうぞ。<span class="bt">' + (kind === 'zoom' ? z + l : l + z) + '</span></div>';
  }

  function findUni(qn) {
    var hits = [];
    UNI.forEach(function (x) { var i = qn.indexOf(x[0]); if (i >= 0) hits.push({ a: i, b: i + x[0].length, d: x[1] }); });
    /* 「関西学院」と「関西」のように、長い名前の中の短い名前は捨てる */
    hits = hits.filter(function (h) { return !hits.some(function (o) { return o !== h && o.d.u !== h.d.u && o.a <= h.a && o.b >= h.b && (o.b - o.a) > (h.b - h.a); }); });
    var seen = {}, out = [];
    hits.forEach(function (h) { if (!seen[h.d.s]) { seen[h.d.s] = 1; out.push(h); } });
    return out;
  }
  function findKw(qn) {
    var KW = window.KW || [], best = null;
    for (var i = 0; i < KW.length; i++) {
      var t = norm(KW[i][0]); if (t.length < 2) continue;
      if (qn.indexOf(t) >= 0 && (!best || t.length > best[1])) best = [KW[i], t.length];
    }
    return best;
  }

  function answer(q) {
    var qn = norm(q).replace(STOP, '');
    if (!qn) return '<p>もう少しくわしく書いてみてください。たとえば「評定が3.2でも出せる大学は？」のように。</p>';
    var html = '', kind = 'line';
    var unis = findUni(qn);
    var rest = qn; unis.forEach(function (h) { rest = rest.split(qn.slice(h.a, h.b)).join(''); });
    rest = rest.replace(/大学/g, '');
    var kw = findKw(qn);
    if (unis.length) {
      kind = 'zoom';
      html += '<p>' + (unis.length > 1 ? 'サイトにある、該当する大学のページです。' : 'この大学のページがあります。大学の要項で確かめた出願資格です。') + '</p>';
      html += unis.slice(0, 6).map(function (h) { return uniCard(h.d); }).join('');
      if (unis.length === 1 && rest.replace(/[のはがをにでと]/g, '').length >= 2) {
        var only = {}; only['/daigaku/' + unis[0].d.s] = 1;
        var r0 = search(rest, only)[0];
        if (r0 && r0.cov >= 0.4) html += '<p class="nzq-s">ページの中の、質問に近いところ</p>' + card(r0.s.p, r0.s.h, r0.s.t, r0.qg);
      }
      if (unis.length > 6) html += '<p class="nzq-s">ほかに' + (unis.length - 6) + '校あります。大学名をもう少しくわしく入れてください。</p>';
      return html + kicker(kind);
    }
    var res = search(qn, null, norm(q));
    var top = res[0];
    /* 「〇〇とは」のように、ほぼ言葉だけの質問は辞典を先に */
    var kwFirst = kw && kw[1] >= Math.max(2, qn.length * 0.6) && !(top && top.pin && top.cov >= 0.3);
    if (kwFirst) {
      html += '<p>キーワード辞典に載っている説明です。</p>' + kwCard(kw[0]);
      if (top && top.cov >= 0.6) html += '<p class="nzq-s">この言葉が出てくる記事</p>' + card(top.s.p, top.s.h, top.s.t, top.qg);
      return html + kicker(kind);
    }
    if (!top || (top.cov < 0.45 && !(top.pin && top.cov >= 0.2))) {
      html += '<p>ごめんなさい。このサイトの中には、<mark>はっきりした答えが見つかりませんでした</mark>。まちがった答えを出さないよう、ここで止めておきます。</p>';
      var rel = top && top.cov >= 0.3 ? pages(res, 3, null) : '';
      if (rel) html += '<p class="nzq-s">関係がありそうなページ</p><div class="nzq-r">' + rel + '</div>';
      if (kw) html += kwCard(kw[0]);
      html += '<p>言葉を変えて聞き直すか、総合型選抜9年選手に直接聞いてください。</p>';
      return html + kicker(kind);
    }
    if (/^\/(daigaku|gakubu)\//.test(top.s.p[0]) || top.s.p[0] === '/sfc') kind = 'zoom';
    html += '<p>このサイトの中で、いちばん近い答えはここです。</p>' + card(top.s.p, top.s.h, top.s.t, top.qg);
    var more = pages(res, 3, top.s.p[0]);
    if (more) html += '<p class="nzq-s">あわせて読むなら</p><div class="nzq-r">' + more + '</div>';
    if (kw && !kwFirst && kw[1] >= 3) html += kwCard(kw[0]);
    return html + kicker(kind);
  }
  function pages(res, n, skip) {
    var seen = {}, out = [], best = res[0] ? res[0].sc : 0;
    if (skip) seen[skip] = 1;
    for (var i = 0; i < res.length && out.length < n; i++) {
      var p = res[i].s.p; if (seen[p[0]]) continue; seen[p[0]] = 1;
      if (res[i].cov < 0.35 || res[i].sc < best * 0.55) break;
      out.push('<a href="' + esc(p[0]) + '"><small>' + esc(res[i].s.h && res[i].s.h.indexOf(p[1]) < 0 ? res[i].s.h : '') + '</small>' + esc(p[1]) + '</a>');
    }
    return out.join('');
  }
})();
