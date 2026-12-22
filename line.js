/* LINE受け取りボタン（緑のボタン）を、ふわっと浮かせて、ときどきぷるんと弾ませ、光を走らせる */
(function () {
  if (window.__nzLine) return; window.__nzLine = 1;
  var css = '@keyframes nzLnFloat{0%,100%{translate:0 0;box-shadow:0 5px 0 #04923e,0 14px 22px -10px rgba(6,150,70,.5)}50%{translate:0 -6px;box-shadow:0 5px 0 #04923e,0 24px 30px -12px rgba(6,150,70,.38)}}'
    + '@keyframes nzLnJelly{0%,52%,100%{scale:1 1}56%{scale:1.07 .86}61%{scale:.95 1.12}66%{scale:1.05 .92}71%{scale:.97 1.06}76%{scale:1.02 .97}82%{scale:.99 1.015}88%{scale:1 1}}'
    + '@keyframes nzLnShine{0%,62%{background-position:160% 0}86%,100%{background-position:-60% 0}}'
    + '.nz-ln{animation:nzLnFloat 3.4s ease-in-out infinite,nzLnJelly 3.4s cubic-bezier(.45,0,.55,1) 1.6s infinite,nzLnShine 6.8s ease-in-out .6s infinite;'
    + 'background-image:linear-gradient(105deg,transparent 36%,rgba(255,255,255,.55) 50%,transparent 64%)!important;background-size:250% 100%!important;background-repeat:no-repeat!important;background-position:160% 0}'
    + '.nz-ln:hover,.nz-ln:active{animation-play-state:paused}'
    + '@media (prefers-reduced-motion:reduce){.nz-ln{animation:none;background-image:none!important}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  function green(el) {
    var m = getComputedStyle(el).backgroundColor.match(/\d+/g);
    return m && +m[0] < 60 && +m[1] > 150 && +m[2] < 130 && (m[3] === undefined || +m[3] > 0);
  }
  function mark() {
    [].forEach.call(document.querySelectorAll('a[href*="lin.ee"],a[data-line]'), function (a) {
      if (!a.classList.contains('nz-ln') && green(a)) a.classList.add('nz-ln');
    });
  }
  var t;
  function later() { clearTimeout(t); t = setTimeout(mark, 120); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mark); else mark();
  window.addEventListener('load', mark);
  new MutationObserver(later).observe(document.documentElement, { childList: true, subtree: true });
})();
