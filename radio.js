/* ラジオのプレーヤー：再生の速さと、目次の時間から再生。/radio と /radio-backnumber で共通 */
(function(){
  // 第1回はバックナンバーのページへ移した。前のリンク（/radio#ep1）で来た人を送る
  if(/^\/radio(\.html)?$/.test(location.pathname)&&location.hash&&/^#ep\d+$/.test(location.hash)&&!document.getElementById(location.hash.slice(1)))location.replace('/radio-backnumber'+location.hash);
  var all=[];
  [].slice.call(document.querySelectorAll('.rd-e')).forEach(function(e){
    var a=e.querySelector('audio'),b=[].slice.call(e.querySelectorAll('.rd-toc button')),r=[].slice.call(e.querySelectorAll('.rd-sp button'));
    all.push(a);
    e.querySelector('.rd-sp').hidden=false;
    function go(t){function f(){a.currentTime=t;a.play();}if(a.readyState>0)f();else{a.addEventListener('loadedmetadata',f,{once:true});a.preload='metadata';a.load();}}
    b.forEach(function(x){x.onclick=function(){go(+x.dataset.t);};});
    r.forEach(function(x){x.onclick=function(){a.defaultPlaybackRate=a.playbackRate=+x.dataset.r;r.forEach(function(y){y.setAttribute('aria-pressed',y===x);});};});
    a.addEventListener('play',function(){all.forEach(function(o){if(o!==a)o.pause();});});
    a.addEventListener('timeupdate',function(){var c=null;b.forEach(function(x){if(a.currentTime>=+x.dataset.t-.3)c=x;});b.forEach(function(x){if(x===c)x.setAttribute('aria-current','true');else x.removeAttribute('aria-current');});});
  });
})();
