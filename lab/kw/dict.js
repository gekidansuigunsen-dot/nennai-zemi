/* 学部別攻略法タブの #gakubu-dict に「総合型選抜キーワード辞典」を描く（試作・ブランチのみ）
   データは /lab/kw/kw2-data.js（KF・KW2・KE）。RYOさんが選んだ D=言葉の地図。E（たどる）は ?kw=e で比べられるよう残している */
(function(){
  var box=document.getElementById('gakubu-dict');if(!box||!window.KW2)return;
  var COL={'１':'新しい教育','２':'EUの光と影'};
  var EX={keizai:'トレードオフ・行動経済学・ジニ係数',shakai:'文化資本・自己責任論・世間',shinri:'確証バイアス・傍観者効果',kokusai:'グローバル・サウス・フェアトレード'};
  var by={};KW2.forEach(function(w){by[w.t]=w;});
  var N={};KE.forEach(function(e){(N[e[0]]=N[e[0]]||[]).push([e[1],e[2]]);(N[e[1]]=N[e[1]]||[]).push([e[0],e[2]]);});
  var mode=/kw=e/.test(location.search)?'e':'d',f='keizai',focus=null,trail=[],path=[];
  function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function stars(n){return '★★★'.slice(0,n);}

  box.innerHTML='<section class="kd" aria-labelledby="kdh">'+
    '<div class="kd-st kd-hd" id="kdhd" data-f="keizai"><span class="en">KEYWORD DICTIONARY</span><h2 id="kdh"><small>総合型選抜</small>キーワード辞典</h2>'+
    '<p>小論文・面接・志望理由書で出会う言葉を、学部ごとに。1語押すと、となりの言葉へ、となりの学部へ広がっていきます。</p>'+
    '<div class="kd-fac" id="kdfac">'+Object.keys(KF).map(function(k){return '<button type="button" data-f="'+k+'"><b>'+KF[k][0]+'</b><small>'+EX[k]+'…</small></button>';}).join('')+'</div>'+
    '<p class="kd-soon">ほかの学部の言葉も、順に増やしていきます。</p></div>'+
    '<div class="kd-body" id="kdb"></div>'+
    '<p class="kd-note">試作：4学部×15語。説明は用語集シートの文言そのまま。言葉どうしのつながりと短い見出しは仮のものです。</p></section>';
  var hd=document.getElementById('kdhd'),fac=document.getElementById('kdfac'),body=document.getElementById('kdb');

  function card(t,opt){var w=by[t],nb=N[t]||[];opt=opt||{};
    return '<div class="kd-card'+(opt.past?' past':'')+'" data-f="'+w.f+'"'+(opt.i!=null?' data-i="'+opt.i+'"':'')+'>'+
      (opt.trail||'')+(opt.via?'<span class="via">'+esc(opt.via)+'</span>':'')+
      '<div class="tg">'+KF[w.f][0]+'の言葉<span class="st">'+stars(w.s)+'</span></div><h3>'+esc(w.t)+'</h3>'+
      '<div class="kd-ryo"><img src="/favicon.png" alt="" width="32" height="32"><p>'+esc(w.d)+'</p></div>'+
      '<h4>ここから、どこへ行く？</h4><div class="kd-nx">'+nb.map(function(x){var o=by[x[0]];return '<button type="button" data-t="'+esc(o.t)+'" data-v="'+esc(x[1])+'" data-f="'+o.f+'" class="'+(opt.pk===o.t?'pk':'')+'"><small>'+esc(x[1])+'</small><b>'+esc(o.t)+'</b>'+(o.f!==w.f?'<i>'+KF[o.f][0]+'の言葉</i>':'')+'</button>';}).join('')+'</div>'+
      (w.c&&COL[w.c]?'<a class="kd-lk" href="#" onclick="return false">コラム「'+COL[w.c]+'」を読む →</a><br>':'')+
      '<a class="kd-lk" href="'+KF[w.f][1]+'">'+KF[w.f][0]+'の攻略法を読む →</a></div>';}
  function head(){var cur=mode==='d'&&focus?by[focus].f:f;hd.setAttribute('data-f',cur);
    [].forEach.call(fac.children,function(b){b.classList.toggle('on',b.dataset.f===cur);});
}

  /* ---------- D 言葉の地図 ---------- */
  var el={},map,ln,hint;
  function buildD(){body.className='kd-body d';
    body.innerHTML='<div class="kd-st kd-map" id="kdmap"><svg id="kdln" viewBox="0 0 100 100" preserveAspectRatio="none"></svg><div class="hint" id="kdhint"></div></div><div id="kdinfo"></div>';
    map=document.getElementById('kdmap');ln=document.getElementById('kdln');hint=document.getElementById('kdhint');el={};
    KW2.forEach(function(w){var b=document.createElement('button');b.type='button';b.className='kd-nd'+(w.s===3?' s3':'');b.innerHTML='<span class="ot"></span><span class="lb"></span>'+esc(w.t);b.onclick=function(){goD(w.t);};map.appendChild(b);el[w.t]=b;});
    renderD();}
  function posAll(){var L=KW2.filter(function(w){return w.f===f;}),pos={},X=[[24,74],[50],[22,77],[48],[25,73],[52],[22,76],[47],[26,74],[50]],k=0;
    for(var r=0;r<X.length&&k<L.length;r++)for(var c=0;c<X[r].length&&k<L.length;c++){pos[L[k].t]=[X[r][c]+((k*7)%5-2),7+r*8.6];k++;}return pos;}
  function posFocus(t){var pos={},nb=N[t]||[],k=nb.length;pos[t]=[50,42];
    nb.forEach(function(x,i){var a=-Math.PI/2+i*2*Math.PI/k+(k%2?0:Math.PI/k);pos[x[0]]=[50+Math.cos(a)*33,42+Math.sin(a)*27];});
    var rest=KW2.filter(function(w){return w.f===by[t].f&&!pos[w.t];});
    rest.forEach(function(w,i){var a=i*2*Math.PI/rest.length+.3;pos[w.t]=[50+Math.cos(a)*44,42+Math.sin(a)*36];});return pos;}
  function renderD(){head();var cf=focus?by[focus].f:f;map.setAttribute('data-f',cf);
    var P=focus?posFocus(focus):posAll(),nb=focus?(N[focus]||[]).map(function(x){return x[0];}):[];
    KW2.forEach(function(w){var b=el[w.t],p=P[w.t],isN=nb.indexOf(w.t)>=0;
      b.classList.toggle('v',!!p);b.classList.toggle('c',w.t===focus);b.classList.toggle('dim',!!focus&&w.t!==focus&&!isN);
      b.querySelector('.lb').textContent=isN?(N[focus].filter(function(x){return x[0]===w.t;})[0]||[])[1]:'';
      b.querySelector('.ot').textContent=isN&&w.f!==cf?KF[w.f][0]+'の言葉':'';
      if(p){b.style.left=p[0]+'%';b.style.top=p[1]+'%';}});
    ln.style.opacity=0;setTimeout(function(){var s='';KE.forEach(function(e){var a=P[e[0]],c=P[e[1]];if(!a||!c)return;var on=focus&&(e[0]===focus||e[1]===focus);if(focus&&!on)return;s+='<line class="'+(on?'':'w')+'" x1="'+a[0]+'" y1="'+a[1]+'" x2="'+c[0]+'" y2="'+c[1]+'"/>';});ln.innerHTML=s;ln.style.opacity=1;},380);
    hint.classList.toggle('on',!!focus);hint.innerHTML=focus?'<small>9年選手のひとこと</small>'+esc(by[focus].d):'気になる言葉を押してみて';
    var info=document.getElementById('kdinfo');
    if(!focus){info.innerHTML='<div class="kd-card kd-empty"><b>'+KF[f][0]+'の言葉 '+KW2.filter(function(w){return w.f===f;}).length+'</b>大きい言葉ほど、面接や小論文でよく出る言葉です（★★★）。線でつながった言葉は、いっしょに知ると理解が深まる組み合わせ。まずは気になる1語から。</div>';return;}
    var tr=trail.length>1?'<div class="kd-trail">たどった道：'+trail.map(function(t,i){return '<button type="button" data-i="'+i+'">'+esc(t)+'</button>';}).join('→')+'</div>':'';
    info.innerHTML=card(focus,{trail:tr});
    [].forEach.call(info.querySelectorAll('.kd-nx button'),function(b){b.onclick=function(){goD(b.dataset.t);};});
    [].forEach.call(info.querySelectorAll('.kd-trail button'),function(b){b.onclick=function(){trail=trail.slice(0,+b.dataset.i);goD(b.textContent);};});}
  function goD(t){if(t===focus)return;focus=t;if(trail[trail.length-1]!==t)trail.push(t);renderD();
    if(innerWidth<1024){var y=map.getBoundingClientRect().top+scrollY-70;if(Math.abs(scrollY-y)>40)scrollTo({top:y,behavior:'smooth'});}}

  /* ---------- E 言葉をたどる ---------- */
  function buildE(){body.className='kd-body e';body.innerHTML='<div class="kd-st kd-cloud" id="kdcloud"></div><div><div class="kd-chain" id="kdchain"></div><div id="kdsum"></div></div>';
    document.getElementById('kdcloud').onclick=function(e){var b=e.target.closest('button');if(!b)return;path=[[b.dataset.t,'']];renderE(true);};
    document.getElementById('kdchain').onclick=function(e){var b=e.target.closest('.kd-nx button');if(!b)return;var i=+b.closest('.kd-card').dataset.i;path=path.slice(0,i+1);path.push([b.dataset.t,b.dataset.v]);renderE(true);};
    renderE();}
  function renderE(scroll){head();var cl=document.getElementById('kdcloud');cl.setAttribute('data-f',f);
    var seen={};path.forEach(function(p){seen[p[0]]=1;});
    cl.innerHTML=KW2.filter(function(w){return w.f===f;}).sort(function(a,b){return b.s-a.s;}).map(function(w){return '<button type="button" class="s'+w.s+(seen[w.t]?' dn':'')+'" data-t="'+esc(w.t)+'">'+esc(w.t)+'</button>';}).join('');
    document.getElementById('kdchain').innerHTML=path.map(function(p,i){return card(p[0],{via:p[1],i:i,past:!!path[i+1],pk:path[i+1]&&path[i+1][0]});}).join('');
    var fs=[];path.forEach(function(p){var g=by[p[0]].f;if(fs.indexOf(g)<0)fs.push(g);});
    var sum=document.getElementById('kdsum');
    sum.innerHTML=path.length>=3?'<div class="kd-st kd-sum" data-f="'+by[path[path.length-1][0]].f+'"><h3><b class="n">'+path.length+'</b>語たどって、<b class="n">'+fs.length+'</b>つの学部をまたぎました。</h3>'+fs.map(function(g,i){return '<a class="'+(i?'o':'')+'" href="'+KF[g][1]+'">'+KF[g][0]+'の攻略法へ →</a>';}).join('')+'<a class="o" href="/shindan">学部診断で確かめる →</a></div><button type="button" class="kd-reset" id="kdrs">はじめからたどり直す</button>':(path.length?'<button type="button" class="kd-reset" id="kdrs">はじめからたどり直す</button>':'');
    var rs=document.getElementById('kdrs');if(rs)rs.onclick=function(){path=[];renderE();};
    if(scroll){var last=document.getElementById('kdchain').lastElementChild;if(last){var y=last.getBoundingClientRect().top+scrollY-80;scrollTo({top:y,behavior:'smooth'});}}}

  fac.onclick=function(e){var b=e.target.closest('button');if(!b)return;f=b.dataset.f;focus=null;trail=[];if(mode==='d')renderD();else renderE();};
  if(mode==='d')buildD();else buildE();
})();
