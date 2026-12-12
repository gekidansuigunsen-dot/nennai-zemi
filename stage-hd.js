/* 段階のタブの見出しパネル：見た目の案（試作）。?hd=a|b|c で切り替え、?hd=0 で元に戻す */
(function(){
  var q=(location.search.match(/[?&]hd=([abc0])/)||[])[1];
  try{if(q)localStorage.nz_hd=q;else q=localStorage.nz_hd;}catch(e){}
  if(!q||q==='0')return;
  document.documentElement.classList.add('hd-'+q);
  var PG={shiru:'st-shiru',gakubu:'st-erabu',kaku:'st-kaku',fukameru:'st-fukameru'};
  var ST=[['shiru','はじめて','/shiru'],['gakubu','学部選び','/erabu'],['kaku','攻略','/kaku'],['fukameru','教養の扉','/fukameru'],['tokuten','無料特典・相談','/tokuten']];
  function items(t){
    var fd=document.querySelector('.pane[data-tab="'+t+'"] .fd');if(!fd)return [];
    var seen={};
    return [].filter.call(fd.querySelectorAll('a[href]'),function(a){var h=a.getAttribute('href');if(!a.querySelector('img')||seen[h]||h.charAt(0)==='#')return false;seen[h]=1;return true;}).map(function(a){
      var n=a.querySelector('.hl')||a.querySelector('b'),tx=(n?n.textContent:a.textContent).replace(/^NEW/,'').trim();
      return {h:a.getAttribute('href'),i:a.querySelector('img').getAttribute('src'),t:tx};});
  }
  var esc=function(s){return s.replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});};
  function build(t){
    var hd=document.querySelector('.pane[data-tab="'+t+'"] .st-hd');if(!hd||hd.getAttribute('data-hd'))return true;
    var it=items(t);if(q!=='c'&&it.length<3)return false;
    var tx=document.createElement('div');tx.className='hd-tx';while(hd.firstChild)tx.appendChild(hd.firstChild);hd.appendChild(tx);
    var no=(tx.querySelector('.t-k i')||{}).textContent||'';
    if(q==='a'){
      hd.insertAdjacentHTML('beforeend','<div class="hd-ls"><p class="hd-lk">この中に</p>'+it.slice(0,4).map(function(x,k){return '<a href="'+x.h+'"><img src="'+x.i+'" alt="" loading="lazy"><span><i>'+('0'+(k+1)).slice(-2)+'</i>'+esc(x.t)+'</span></a>';}).join('')+'</div>');
    }else if(q==='b'){
      hd.insertAdjacentHTML('beforeend','<div class="hd-fan">'+it.slice(0,3).map(function(x,k){return '<a class="f'+k+'" href="'+x.h+'" aria-label="'+esc(x.t)+'"><img src="'+x.i+'" alt="" loading="lazy"></a>';}).join('')+'</div>');
    }else{
      tx.insertAdjacentHTML('afterbegin','<span class="hd-no" aria-hidden="true">'+no+'</span>');
      var pg=document.querySelector('#'+PG[t]+' svg.pg');
      if(pg){var c=pg.cloneNode(true);c.classList.add('hd-pg');hd.appendChild(c);}
      hd.insertAdjacentHTML('beforeend','<nav class="hd-road" aria-label="5つの段階">'+ST.map(function(s,k){return '<a href="'+s[2]+'" data-tab-link="'+s[0]+'"'+(s[0]===t?' class="on" aria-current="page"':'')+'><i>'+('0'+(k+1))+'</i><span>'+s[1]+'</span></a>';}).join('')+'</nav>');
    }
    hd.setAttribute('data-hd',q);return true;
  }
  var n=0;
  (function run(){var done=true;for(var t in PG){if(!build(t))done=false;}if(!done&&++n<60)setTimeout(run,150);})();
})();
