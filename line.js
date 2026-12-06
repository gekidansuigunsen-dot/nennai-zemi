/* LINE受け取りボタン（緑のボタン）を、ふわっと浮かせて、ときどき小さく揺らし、光を走らせる */
(function () {
  if (window.__nzLine) return; window.__nzLine = 1;
  var css = '@keyframes nzLnFloat{0%,100%{translate:0 0;box-shadow:0 10px 22px -12px rgba(6,150,70,.55)}50%{translate:0 -6px;box-shadow:0 20px 30px -14px rgba(6,150,70,.42)}}'
    + '@keyframes nzLnNudge{0%,78%,100%{rotate:0deg}81%{rotate:-2deg}84%{rotate:1.8deg}87%{rotate:-1.2deg}90%{rotate:.6deg}93%{rotate:0deg}}'
    + '@keyframes nzLnShine{0%,62%{background-position:160% 0}86%,100%{background-position:-60% 0}}'
    + '.nz-ln{animation:nzLnFloat 3.2s ease-in-out infinite,nzLnNudge 5.6s ease-in-out 1.2s infinite,nzLnShine 5.6s ease-in-out 1.2s infinite;'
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
