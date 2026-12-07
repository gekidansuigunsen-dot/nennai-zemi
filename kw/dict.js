/* 学部別攻略法タブの #gakubu-dict に「総合型選抜キーワード辞典」を描く。
   データは /kw/data.js（KF=学部、KW2=言葉、KE=言葉どうしのつながり）。学部や言葉を足すときは data.js だけを直す。
   入口はRYOさんが選んだ「C 地図が表紙」（?kd=a 言葉カードの棚 / ?kd=b 学部の特集表紙 も残してある）。言葉を押すと「言葉の地図」が全画面で開く。 */
(function(){
  var box=document.getElementById('gakubu-dict');if(!box||!window.KW2)return;
  var V=(location.search.match(/kd=([abc])/)||[])[1]||'c';
  var by={};KW2.forEach(function(w){by[w.t]=w;});
  var N={};KE.forEach(function(e){(N[e[0]]=N[e[0]]||[]).push([e[1],e[2]]);(N[e[1]]=N[e[1]]||[]).push([e[0],e[2]]);});
  var FK=Object.keys(KF);
  var PH={keizai:'keizai',shakai:'shakai',shinri:'shinri',kokusai:'kokusai'};
  function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function stars(n){return '★★★'.slice(0,n);}
  function words(f){return KW2.filter(function(w){return w.f===f;}).sort(function(a,b){return b.s-a.s;});}
  function fs(t){var n=t.length;return n<=4?'1.6rem':n<=6?'1.22rem':n<=9?'1rem':'.86rem';}
  var day=Math.floor(Date.now()/864e5);

  /* ---------- 入口 ---------- */
  var H='';
  var head='<div class="kd-h"><span class="en">KEYWORD DICTIONARY</span><h2>総合型選抜<br>キーワード辞典</h2><p>小論文・面接・志望理由書で出会う言葉を、学部ごとに。押すと、となりの言葉へ、となりの学部へ広がる「言葉の地図」が開きます。</p><div class="kd-cnt"><b>'+FK.length+'</b>学部　<b>'+KW2.length+'</b>語　<b>'+KE.length+'</b>のつながり</div></div>';
  if(V==='a'){
    H=head+FK.map(function(f){var L=words(f);return '<div class="kd-shelf"><button type="button" class="kd-sh" data-f="'+f+'"><span><b>'+KF[f][0]+'の言葉</b><small>'+L.length+'語・地図で見る</small></span><i aria-hidden="true">→</i></button><div class="kd-row">'+
      L.map(function(w,i){return '<button type="button" class="kd-wc" data-f="'+f+'" data-t="'+esc(w.t)+'" style="--i:'+i+'"><span class="st">'+stars(w.s)+'</span><b style="font-size:'+fs(w.t)+'">'+esc(w.t)+'</b><small>'+esc(w.d)+'</small><em>'+(N[w.t]||[]).length+'語とつながる</em></button>';}).join('')+
      '<button type="button" class="kd-wc kd-more" data-f="'+f+'"><span>'+KF[f][0]+'の<br>言葉の地図を<br>ひらく</span></button></div></div>';}).join('');
  }else if(V==='b'){
    var pick=KW2.filter(function(w){return w.s===3&&(N[w.t]||[]).length>=3;});var tw=pick[day%pick.length];
    H=head+'<div class="kd-covers">'+FK.map(function(f){var L=words(f);return '<button type="button" class="kd-cv" data-f="'+f+'"><img src="/kw/img/'+f+'.jpg" alt="" loading="lazy"><span class="ov"><small>KEYWORDS</small><b>'+KF[f][0]+'の<br>キーワード <em>'+L.length+'</em></b><span class="ws">'+L.slice(0,3).map(function(w){return '<i>'+esc(w.t)+'</i>';}).join('')+'</span></span></button>';}).join('')+'</div>'+
      '<div class="kd-today" data-f="'+tw.f+'"><small>きょうの1語</small><b>'+esc(tw.t)+'</b><p>'+esc(tw.d)+'</p><div class="kd-tl">'+(N[tw.t]||[]).map(function(x){return '<button type="button" data-t="'+esc(x[0])+'"><small>'+esc(x[1])+'</small>'+esc(x[0])+'</button>';}).join('')+'</div><button type="button" class="kd-go" data-t="'+esc(tw.t)+'">この言葉から地図をひらく →</button></div>';
  }else{
    H=head+'<div class="kd-c"><div class="kd-ctabs">'+FK.map(function(f){return '<button type="button" data-f="'+f+'">'+KF[f][0]+'</button>';}).join('')+'</div><div class="kd-cmap kd-st" id="kdcm"></div><button type="button" class="kd-open" id="kdopen">この学部の言葉の地図を、全画面でひらく →</button></div>'+
      '<div class="kd-top3"><h3>よく出る言葉</h3><ol id="kdtop"></ol></div>';
  }
  box.innerHTML='<section class="kd kd-'+V+'" aria-label="総合型選抜キーワード辞典">'+H+'</section>';

  /* ---------- 言葉の地図（全画面） ---------- */
  var ov=null,map,ln,info,hint,el={},focus=null,trail=[],cf='keizai';
  function build(){ov=document.createElement('div');ov.className='kdm';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');
    ov.innerHTML='<div class="kdm-in"><div class="kdm-top"><div class="kdm-tabs">'+FK.map(function(f){return '<button type="button" data-f="'+f+'">'+KF[f][0]+'</button>';}).join('')+'</div><button type="button" class="kdm-x" aria-label="閉じる">×</button></div>'+
      '<div class="kdm-body"><div class="kd-st kd-map"><svg viewBox="0 0 100 100" preserveAspectRatio="none"></svg><div class="hint"></div></div><div class="kdm-info"></div></div></div>';
    document.body.appendChild(ov);map=ov.querySelector('.kd-map');ln=map.querySelector('svg');info=ov.querySelector('.kdm-info');hint=map.querySelector('.hint');
    KW2.forEach(function(w){var b=document.createElement('button');b.type='button';b.className='kd-nd'+(w.s===3?' s3':'');b.innerHTML='<span class="ot"></span><span class="lb"></span>'+esc(w.t);b.onclick=function(){go(w.t);};map.appendChild(b);el[w.t]=b;});
    ov.querySelector('.kdm-x').onclick=close;
    ov.querySelector('.kdm-tabs').onclick=function(e){var b=e.target.closest('button');if(!b)return;cf=b.dataset.f;focus=null;trail=[];render();};
    ov.addEventListener('click',function(e){if(e.target===ov)close();});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&ov.classList.contains('on'))close();});}
  function open(f,t){if(!ov)build();cf=f||(t&&by[t].f)||'keizai';focus=null;trail=[];ov.classList.add('on');document.documentElement.classList.add('kdm-lock');
    if(t){focus=t;trail=[t];}render();}
  function close(){ov.classList.remove('on');document.documentElement.classList.remove('kdm-lock');}
  function posAll(){var L=words(cf),pos={},X=[[24,74],[50],[22,77],[48],[25,73],[52],[22,76],[47],[26,74],[50]],k=0;
    for(var r=0;r<X.length&&k<L.length;r++)for(var c=0;c<X[r].length&&k<L.length;c++){pos[L[k].t]=[X[r][c]+((k*7)%5-2),7+r*8.6];k++;}return pos;}
  function posFocus(t){var pos={},nb=N[t]||[],k=nb.length;pos[t]=[50,42];
    nb.forEach(function(x,i){var a=-Math.PI/2+i*2*Math.PI/k+(k%2?0:Math.PI/k);pos[x[0]]=[50+Math.cos(a)*33,42+Math.sin(a)*27];});
    var rest=KW2.filter(function(w){return w.f===by[t].f&&!pos[w.t];});
    rest.forEach(function(w,i){var a=i*2*Math.PI/rest.length+.3;pos[w.t]=[50+Math.cos(a)*44,42+Math.sin(a)*36];});return pos;}
  function card(t){var w=by[t],nb=N[t]||[];
    var tr=trail.length>1?'<div class="kd-trail">たどった道：'+trail.map(function(x,i){return '<button type="button" data-i="'+i+'">'+esc(x)+'</button>';}).join('→')+'</div>':'';
    return tr+'<div class="tg">'+KF[w.f][0]+'の言葉<span class="st">'+stars(w.s)+'</span></div><h3>'+esc(w.t)+'</h3><p class="d">'+esc(w.d)+'</p>'+
      '<h4>ここから、どこへ行く？</h4><div class="kd-nx">'+nb.map(function(x){var o=by[x[0]];return '<button type="button" data-t="'+esc(o.t)+'" data-f="'+o.f+'"><small>'+esc(x[1])+'</small><b>'+esc(o.t)+'</b>'+(o.f!==w.f?'<i>'+KF[o.f][0]+'の言葉</i>':'')+'</button>';}).join('')+'</div>'+
      '<a class="kd-lk" href="'+KF[w.f][1]+'">'+KF[w.f][0]+'の攻略法を読む →</a>';}
  function render(){var f=focus?by[focus].f:cf;map.setAttribute('data-f',f);
    [].forEach.call(ov.querySelectorAll('.kdm-tabs button'),function(b){b.classList.toggle('on',b.dataset.f===f);});
    var P=focus?posFocus(focus):posAll(),nb=focus?(N[focus]||[]).map(function(x){return x[0];}):[];
    KW2.forEach(function(w){var b=el[w.t],p=P[w.t],isN=nb.indexOf(w.t)>=0;
      b.classList.toggle('v',!!p);b.classList.toggle('c',w.t===focus);b.classList.toggle('dim',!!focus&&w.t!==focus&&!isN);
      b.querySelector('.lb').textContent=isN?(N[focus].filter(function(x){return x[0]===w.t;})[0]||[])[1]:'';
      b.querySelector('.ot').textContent=isN&&w.f!==f?KF[w.f][0]+'の言葉':'';
      if(p){b.style.left=p[0]+'%';b.style.top=p[1]+'%';}});
    ln.style.opacity=0;setTimeout(function(){var s='';KE.forEach(function(e){var a=P[e[0]],c=P[e[1]];if(!a||!c)return;var on=focus&&(e[0]===focus||e[1]===focus);if(focus&&!on)return;s+='<line class="'+(on?'':'w')+'" x1="'+a[0]+'" y1="'+a[1]+'" x2="'+c[0]+'" y2="'+c[1]+'"/>';});ln.innerHTML=s;ln.style.opacity=1;},380);
    hint.textContent=focus?'':'気になる言葉を押してみて';
    info.setAttribute('data-f',f);
    info.innerHTML=focus?card(focus):'<div class="kd-empty"><b>'+KF[cf][0]+'の言葉 '+words(cf).length+'</b>大きい言葉ほど、面接や小論文でよく出る言葉（★★★）。線でつながった言葉は、いっしょに知ると理解が深まる組み合わせです。</div>';
    info.scrollTop=0;
    [].forEach.call(info.querySelectorAll('.kd-nx button'),function(b){b.onclick=function(){go(b.dataset.t);};});
    [].forEach.call(info.querySelectorAll('.kd-trail button'),function(b){b.onclick=function(){trail=trail.slice(0,+b.dataset.i);go(b.textContent);};});}
  function go(t){if(t===focus)return;focus=t;if(trail[trail.length-1]!==t)trail.push(t);render();}

  /* ---------- 入口の操作 ---------- */
  box.addEventListener('click',function(e){var b=e.target.closest('button');if(!b||!box.contains(b))return;
    if(b.dataset.t)open(null,b.dataset.t);else if(b.dataset.f&&!b.closest('.kd-ctabs'))open(b.dataset.f);});
  if(V==='c'){ // 地図そのものが表紙（入口でも言葉が浮かんでいる）
    var cm=document.getElementById('kdcm'),tabs=box.querySelector('.kd-ctabs'),cfc='keizai';
    function mini(){cm.setAttribute('data-f',cfc);[].forEach.call(tabs.children,function(b){b.classList.toggle('on',b.dataset.f===cfc);});
      var L=words(cfc),X=[[26,72],[50],[22,76],[46],[28,70],[52],[24,74],[48],[30,70],[50]],k=0,h='';
      for(var r=0;r<X.length&&k<L.length;r++)for(var c=0;c<X[r].length&&k<L.length;c++){var w=L[k];h+='<button type="button" class="kd-nd v'+(w.s===3?' s3':'')+'" data-t="'+esc(w.t)+'" style="left:'+(X[r][c]+((k*7)%5-2))+'%;top:'+(8+r*9)+'%;animation-delay:-'+(k*0.7)+'s">'+esc(w.t)+'</button>';k++;}
      cm.innerHTML=h;
      document.getElementById('kdtop').innerHTML=L.slice(0,3).map(function(w,i){return '<li><button type="button" data-t="'+esc(w.t)+'"><span class="n">'+(i+1)+'</span><span><b>'+esc(w.t)+'</b><small>'+esc(w.d)+'</small></span></button></li>';}).join('');}
    document.getElementById('kdopen').onclick=function(e){e.stopPropagation();open(cfc);};
    tabs.onclick=function(e){var b=e.target.closest('button');if(!b)return;e.stopPropagation();cfc=b.dataset.f;mini();};
    mini();}
})();
