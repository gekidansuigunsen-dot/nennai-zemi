/* 押した手ごたえ（2026-12-23）。ボタンに厚みをつけ、触れた瞬間に沈めて、指を離すと戻す。選ぶボタンと文字だけのボタンは黄色くなる。
   iPhoneの Safari は :active がほとんど見えないので、押した印（.nz-dn）を自分でつけて、短く触れても0.13秒は残す。
   - NZ_K1 主なボタン：厚み5px。押すと沈む
   - NZ_K2 選ぶボタン・小さいボタン：厚み3px。押すと沈んで黄色になる
   - それ以外の押せるもの：小さいものは黄色、カードのように大きいものは少し縮む
   評定平均の計算機（.hk・.hr-e）は自分の動きを持っているので触らない。色や形は各ページのまま。 */
(function () {
  if (window.__nzPress) return; window.__nzPress = 1;
  var GREEN = '.ln,.bigbtn.ln,.nz-lc .nz-lc-btn:not(.cal),.btn.line,.cta .line';
  var DARK = '.bigbtn:not(.ln),.nz-lc .nz-lc-btn.cal,.btn:not(.line):not(.ghost)';
  var LIGHT = '.fv-b,.go,.ss-start,.ss-cal,.btn.ghost,.mo span';
  var K2 = '.opt,.ss-opts button,.nt-qk button,.sj-f button,.nz-t-more button,.dgf-ch button,.dgf-gr button,.dgf-more,.hr-m,.ck-ev button,.ck-hv button,.ck-more';
  var is = function (s) { return ':is(' + s + ')'; };
  var K1 = is([GREEN, DARK, LIGHT].join(','));
  var css = K1 + '{box-shadow:0 5px 0 var(--nz-e),0 14px 22px -12px rgba(20,23,31,.4);transition:translate .16s cubic-bezier(.3,1.7,.5,1),box-shadow .16s,background-color .16s,filter .16s}'
    + is(GREEN) + '{--nz-e:#04923e}' + is(DARK) + '{--nz-e:#767b86}' + is(LIGHT) + '{--nz-e:#14171d}'
    + is(K2) + '{box-shadow:0 3px 0 rgba(20,23,31,.5);transition:translate .14s cubic-bezier(.3,1.7,.5,1),box-shadow .14s,background-color .14s,color .14s}'
    + '.dgf-ch,.dgf-gr,.nt-qk{padding-bottom:4px}.fv-n{margin-top:13px!important}'
    + 'html ' + K1 + '.nz-dn,html .mo.nz-dn span{translate:0 5px!important;box-shadow:0 0 0 var(--nz-e)!important;animation:none!important;transition-duration:.04s!important}'
    + 'html ' + is(GREEN + ',' + DARK) + '.nz-dn{filter:brightness(.93)}'
    + 'html ' + is(LIGHT) + '.nz-dn,html .mo.nz-dn span{background-color:#ffe14d!important;color:#14171d!important}'
    + 'html ' + is(K2) + '.nz-dn{translate:0 3px!important;box-shadow:0 0 0 rgba(20,23,31,.5)!important;background-color:#ffe14d!important;color:#14171d!important;transition-duration:.04s!important}'
    + '.nz-dt{background-color:rgba(255,225,77,.6)!important;border-radius:8px}'
    + '.nz-dc{scale:.975!important;transition:scale .08s!important}'
    + '@media (prefers-reduced-motion:reduce){' + K1 + ',' + is(K2) + '{transition:none}.nz-dc{scale:1!important;opacity:.8}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var on = null, cls = '', t0 = 0, wait = 0, x0 = 0, y0 = 0;
  function kind(el) {
    if (el.matches(K1 + ',' + is(K2) + ',.mo')) return 'nz-dn';
    var r = el.getBoundingClientRect();
    return r.height > 84 ? 'nz-dc' : 'nz-dt';
  }
  function press() { clearTimeout(wait); wait = 0; if (on && !t0) { cls = kind(on); on.classList.add(cls); t0 = Date.now(); } }
  function lift(now) {
    clearTimeout(wait); wait = 0;
    var el = on, c = cls, t = t0; on = null; t0 = 0;
    if (el && t) setTimeout(function () { el.classList.remove(c); }, now ? 0 : Math.max(0, 130 - (Date.now() - t)));
  }
  document.addEventListener('pointerdown', function (e) {
    if (e.button || !e.target.closest) return;
    lift(true);
    var el = e.target.closest('a[href],button,summary,label.mo,[role=button],[role=tab]');
    if (!el || el.disabled || el.closest('.hk,.hr-e')) return;
    on = el; x0 = e.clientX; y0 = e.clientY;
    // 主なボタン・選ぶボタンはすぐ沈める。文字やカードは、画面を送るために触れただけで光らないよう少し待つ
    if (kind(el) === 'nz-dn') press(); else wait = setTimeout(press, 70);
  }, { passive: true });
  document.addEventListener('pointermove', function (e) { if (on && Math.abs(e.clientX - x0) + Math.abs(e.clientY - y0) > 12) lift(true); }, { passive: true });
  document.addEventListener('pointerup', function () { press(); lift(); }, { passive: true });
  document.addEventListener('pointercancel', function () { lift(true); }, { passive: true });
  window.addEventListener('pagehide', function () { lift(true); });
})();
