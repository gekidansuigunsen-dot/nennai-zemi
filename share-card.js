/* 結果を1枚の画像にして、保存・共有する（評定平均の計算機 /hyotei-keisan と 難易度ランキング /nanido）。
   NZ_CARD({ c:[4色], k:上の小さい文字, big:大きい文字, unit:大きい文字の横, t:[題名の行], s:[説明の行], note:下の注意, url:'nennainyushi.com/…', name:ファイル名, text:共有の文 })
   画像はこの端末の中で描く。どこにも送らない。共有できないブラウザ（アプリの中など）では、画像の長押しで保存できる。 */
(function () {
  var W = 1080, H = 1350, MIN = '"Shippori Mincho","Hiragino Mincho ProN",serif', JP = '"Noto Sans JP","Hiragino Sans",sans-serif';
  var css = '.nzc{position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:20px;background:rgba(246,244,239,.86);-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);color:#14171d}' +
    '.nzc img{display:block;max-width:min(78vw,400px);max-height:62vh;max-height:62svh;width:auto;height:auto;border-radius:20px;box-shadow:0 24px 50px -24px rgba(40,20,60,.6);-webkit-touch-callout:default}' +
    '.nzc p{margin:0;font-size:.8rem;line-height:1.7;text-align:center}.nzc div{width:min(100%,360px);display:grid;gap:14px}' +
    '.nzc button{width:100%;min-height:52px;padding:0 18px;border:0;border-radius:999px;font:inherit;font-weight:700;font-size:.96rem;cursor:pointer;background:#14171d;color:#fff;box-shadow:0 5px 0 #767b86;touch-action:manipulation;-webkit-tap-highlight-color:transparent}' +
    '.nzc button.x{background:#fff;color:#14171d;box-shadow:0 0 0 1px #14171d,0 5px 0 #14171d}.nzc button:active{translate:0 5px;box-shadow:none}' +
    '.nzc-b{display:block;width:100%;margin:16px 0 5px;min-height:50px;padding:0 18px;border:1px solid #14171d;border-radius:999px;background:#fff;color:#14171d;font:inherit;font-weight:700;font-size:.92rem;text-shadow:none;cursor:pointer;box-shadow:0 5px 0 #14171d;touch-action:manipulation;-webkit-tap-highlight-color:transparent}' +
    '.nzc-b:active{translate:0 5px;box-shadow:none;background:#ffe14d}.nzc-b[hidden]{display:none}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function blob(x, cx, cy, r, c) { var g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, c); g.addColorStop(1, c + '00'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
  function grain(x) { // 粒子：細かい白黒の点をうすく重ねる（サイトの表紙と同じ手ざわり）
    var n = 270, c = document.createElement('canvas'), y = c.getContext('2d'); c.width = c.height = n;
    var d = y.createImageData(n, n); for (var i = 0; i < d.data.length; i += 4) { var v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 60; }
    y.putImageData(d, 0, 0); x.save(); x.globalCompositeOperation = 'soft-light'; x.fillStyle = x.createPattern(c, 'repeat'); x.fillRect(0, 0, W, H); x.restore();
  }
  function fit(x, t, w, size, font, max) { x.font = font.replace('$', size); while (x.measureText(t).width > max && size > 24) { size -= 2; x.font = font.replace('$', size); } return size; }
  function draw(o) {
    var c = document.createElement('canvas'), x = c.getContext('2d'); c.width = W; c.height = H;
    x.fillStyle = o.c[0]; x.fillRect(0, 0, W, H);
    blob(x, 60, 40, 900, o.c[1]); blob(x, W, 260, 800, o.c[2]); blob(x, 560, H, 860, o.c[3]); grain(x);
    x.fillStyle = '#fff'; x.textBaseline = 'alphabetic'; x.shadowColor = 'rgba(20,10,50,.28)'; x.shadowBlur = 26;
    var L = 84, R = W - 84, y;
    x.font = '700 40px ' + JP; x.fillText(o.k, L, 138);
    var bs = fit(x, o.big, 0, o.bs || 470, '800 $px ' + MIN, o.unit ? 700 : R - L), bw = x.measureText(o.big).width;
    x.fillText(o.big, L - bs * .04, 590);
    if (o.unit) { x.font = '800 104px ' + MIN; x.fillText(o.unit, L + bw + 18, 590); }
    y = 740;
    o.t.forEach(function (t) { var s = fit(x, t, 0, 84, '800 $px ' + MIN, R - L); x.fillText(t, L, y); y += s * 1.36; });
    y += 4; o.s.forEach(function (t) { var s = fit(x, t, 0, 40, '700 $px ' + JP, R - L); x.fillText(t, L, y); y += s * 1.65; });
    x.shadowBlur = 0; x.fillRect(L, H - 196, R - L, 2);
    fit(x, o.note, 0, 27, '500 $px ' + JP, R - L); x.fillText(o.note, L, H - 144);
    x.font = '700 34px ' + JP; x.fillText('年内入試攻略まるごとゼミ', L, H - 80);
    x.font = '500 29px ' + JP; x.textAlign = 'right'; x.fillText(o.url, R, H - 80);
    return c;
  }
  function fonts(o) {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    var a = o.k + o.big + (o.unit || '') + o.t.join('') + o.s.join('') + o.note + o.url + '年内入試攻略まるごとゼミ';
    var all = Promise.all([['800', MIN], ['700', JP], ['500', JP]].map(function (f) { return document.fonts.load(f[0] + ' 40px ' + f[1], a); }));
    return Promise.race([all, new Promise(function (r) { setTimeout(r, 2500); })]).catch(function () {}); // 書体が来なくても止めない
  }
  window.NZ_CARD = function (o, from) {
    if (document.querySelector('.nzc')) return;
    var box = document.createElement('div'); box.className = 'nzc'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', '結果の画像'); box.setAttribute('data-clarity-mask', 'true');
    box.innerHTML = '<p>画像を作っています…</p>'; document.body.appendChild(box);
    var url = '';
    function close() { box.remove(); document.removeEventListener('keydown', esc); if (url) URL.revokeObjectURL(url); if (from) from.focus({ preventScroll: true }); }
    function esc(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', esc);
    box.addEventListener('click', function (e) { if (e.target === box) close(); });
    fonts(o).then(function () {
      draw(o).toBlob(function (b) {
        if (!b || !box.isConnected) return close();
        var f = null, can = false; url = URL.createObjectURL(b);
        try { f = new File([b], o.name + '.png', { type: 'image/png' }); can = !!(navigator.canShare && navigator.canShare({ files: [f] })); } catch (e) {}
        box.innerHTML = '<img alt=""><div><button type="button" class="s"></button><button type="button" class="x">閉じる</button></div><p>画像の長押しでも保存できます。</p>';
        var im = box.querySelector('img'), s = box.querySelector('.s'); im.src = url; im.alt = o.k + ' ' + o.big + (o.unit || '') + ' ' + o.t.join('');
        s.textContent = can ? '画像を保存・共有する' : '画像を保存する';
        s.addEventListener('click', function () {
          if (can) { navigator.share({ files: [f], text: o.text }).catch(function () {}); return; }
          var a = document.createElement('a'); a.href = url; a.download = o.name + '.png'; document.body.appendChild(a); a.click(); a.remove();
        });
        box.querySelector('.x').addEventListener('click', close); s.focus({ preventScroll: true });
      }, 'image/png');
    });
  };
})();
