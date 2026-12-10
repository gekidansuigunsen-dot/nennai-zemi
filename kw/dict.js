/* 「遊ぶ」タブ（もとの学部別攻略法タブ）の #gakubu-dict に「総合型選抜キーワード辞典」を描く。
   データは /kw/data.js（KG=分野、KW=言葉。つながりは言葉の番号）。言葉や分野を足すときは data.js を作り直す。
   入口はRYOさんが選んだ「C 地図が表紙」：分野タブ＋浮かぶ言葉の地図＋その分野の言葉ぜんぶ＋検索。
   言葉を押すと「言葉の地図」が全画面で開き、となりの言葉・となりの分野へたどれる。 */
(function(){
  var box=document.getElementById('gakubu-dict');if(!box||!window.KW||!window.KG)return;
  /* 分野ごとの色（粒子のグラデーション）：A B C D 下地 */
  var PAL=[['#ff6a5c','#8a5cff','#19b5a6','#ff8fb8','#5a3df0'],['#ffc94a','#ff7b3d','#24c2a0','#ffe27a','#e0582e'],['#3fd0ff','#4b6bff','#2fe0b0','#9b7bff','#1f4fd8'],['#ff9bd2','#b06bff','#ff7a9c','#7fd6ff','#8b3fd9'],
    ['#ffd24a','#ff5f6d','#3ad0a0','#ffb36b','#d9472f'],['#7fb2ff','#ff6f91','#5ce1e6','#c3a6ff','#2e3fbf'],['#e8b06b','#c0577a','#6bb3a8','#f2d4a0','#8c3b52'],['#b6f08a','#2fbf71','#3fc1d9','#f0e36b','#1f8a5b'],
    ['#ffd98a','#d98bff','#8ad0ff','#ffb0a0','#6a3fa8'],['#7ff0e0','#3aa0ff','#ff8fa8','#c0f5ff','#1789a8'],['#ffb3a0','#ffd36b','#7ad6a8','#ff8a8a','#e0644a'],['#ff7ac0','#ffd04a','#5ad0ff','#b07aff','#d9337a'],
    ['#ff8a5c','#ffcf5a','#5c8aff','#ff6aa0','#c23b2b'],['#a0b4ff','#e0a0ff','#80e0d0','#d0d8ff','#3b3f8f'],['#5cf0ff','#5c7aff','#a05cff','#5cffc0','#2338b0'],['#c0c8d8','#7f9cff','#e0b070','#a0e0ff','#33406b'],
    ['#9dff8a','#ffd34a','#4ac6ff','#ff9a6b','#2f9a3f'],['#ffd06b','#6bd0a0','#7ab0ff','#ffa07a','#3f8f6b'],['#6bf0d0','#ffc06b','#5aa8ff','#ff8ac0','#138a8a']];
  var G=KG.map(function(g,i){return {k:g[0],n:g[1],u:g[2],i:i,w:[]};});
  KW.forEach(function(w,i){G[w[2]].w.push(i);});
  var NE=0;KW.forEach(function(w){NE+=w[4].length;});NE=NE/2;
  function pal(gi){var p=PAL[gi%PAL.length];return '--gA:'+p[0]+';--gB:'+p[1]+';--gC:'+p[2]+';--gD:'+p[3]+';--gBase:'+p[4]+';--fc:'+p[4];}
  function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function stars(n){return '★★★'.slice(0,n);}
  function top(gi,n){return G[gi].w.slice(0,n);} // data.js は分野ごとに 重要度→つながりの多さ 順
  var ROWS=[[26,72],[50],[22,76],[46],[28,70],[52],[24,74],[48],[30,70],[50]];
  function rows(L,y0,dy){var pos={},k=0;for(var r=0;r<ROWS.length&&k<L.length;r++)for(var c=0;c<ROWS[r].length&&k<L.length;c++){pos[L[k]]=[ROWS[r][c]+((k*7)%5-2),y0+r*dy];k++;}return pos;}
  function lc(t){var n=t.length;return n>=10?' l3':n>=7?' l2':'';}
  function chips(gi){return G[gi].w.map(function(i){var w=KW[i];return '<button type="button" class="kd-chip'+(w[1]===3?' s3':'')+'" data-i="'+i+'">'+esc(w[0])+'</button>';}).join('');}
  function norm(s){return String(s).normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,function(c){return String.fromCharCode(c.charCodeAt(0)-96);}).replace(/[\s・＝=＆&（）()「」『』、。\-ー]/g,'');}
  var NT=KW.map(function(w){return norm(w[0]);});
  /* 記事とのつながり（/kw/cols.js）。題名・表紙・種類は catalog.js（NZ）から */
  var ART={};(window.NZ||[]).concat(window.KEXT||[]).forEach(function(a){ART[a.p]=a;});var CAT=Object.assign({daigaku:'大学別',kiso:'入試の基本'},window.NZ_CAT||{});
  var COL={};(window.KCOL||[]).forEach(function(c){if(!ART[c.p])return;c.w.forEach(function(t){(COL[t]=COL[t]||[]).push(c.p);});});
  function artCard(pth){var a=ART[pth];return '<a class="kd-col" href="'+a.p+'"><img src="/og/thumb/'+a.th+'.jpg" alt="" loading="lazy"><span><small>'+esc(CAT[a.c]||'記事')+'</small><b>'+esc(a.t)+'</b></span><i aria-hidden="true">→</i></a>';}
  function cols(t){var L=COL[t];if(!L)return '';var O={gokui:0,giho:1,column:2,jiji:3,gakubu:4,kiso:5,daigaku:6};L=L.slice().sort(function(a,b){return (O[ART[a].c]==null?9:O[ART[a].c])-(O[ART[b].c]==null?9:O[ART[b].c]);});var h='<h4>この言葉とつながる記事 <small>'+L.length+'本</small></h4>'+L.slice(0,4).map(artCard).join('');if(L.length>4)h+='<details class="kd-colm"><summary>ほかの'+(L.length-4)+'本を見る</summary>'+L.slice(4).map(artCard).join('')+'</details>';return h;}

  /* ---------- 入口（C 地図が表紙） ---------- */
  box.innerHTML='<section class="kd kd-c" aria-label="総合型選抜キーワード辞典">'+
    '<div class="kd-h"><span class="en">KEYWORD DICTIONARY</span><h2>総合型選抜<br>キーワード辞典</h2><p>小論文・面接・志望理由書で出会う言葉を、分野ごとに。押すと、となりの言葉へ、となりの分野へ広がる「言葉の地図」が開きます。</p>'+
    '<div class="kd-cnt"><span><b>'+G.length+'</b>分野</span><span><b>'+KW.length+'</b>語</span><span><b>'+NE+'</b>のつながり</span></div></div>'+
    '<div class="kd-q"><input type="search" id="kdq" placeholder="言葉をさがす（例：ナッジ、SDGs）" autocomplete="off" enterkeyhint="search" aria-label="言葉をさがす"><div class="kd-res" id="kdres" hidden></div></div>'+
    '<div class="kd-cw"><div class="kd-ctabs" role="tablist">'+G.map(function(g){return '<button type="button" role="tab" data-g="'+g.i+'">'+esc(g.n)+'<small>'+g.w.length+'</small></button>';}).join('')+'</div></div>'+
    '<div class="kd-cmap kd-st" id="kdcm"></div><button type="button" class="kd-open" id="kdopen"></button>'+
    '<div class="kd-all"><h3 id="kdah"></h3><p class="kd-allp">太字は面接・小論文でよく出る言葉（★★★）。</p><div class="kd-chips" id="kdchips"></div><button type="button" class="kd-more2" id="kdmore"></button></div>'+
    '</section>';

  /* ---------- 言葉の地図（全画面） ---------- */
  var ov=null,map,ln,info,hint,tabsM,el={},focus=null,trail=[],cg=0;
  function node(i){if(el[i])return el[i];var w=KW[i],b=document.createElement('button');b.type='button';b.className='kd-nd'+(w[1]===3?' s3':'')+lc(w[0]);
    b.innerHTML='<span class="ot"></span>'+esc(w[0]);b.onclick=function(){go(i);};map.appendChild(b);el[i]=b;return b;}
  function build(){ov=document.createElement('div');ov.className='kdm';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','言葉の地図');
    ov.innerHTML='<div class="kdm-in"><div class="kdm-top"><div class="kdm-tabs">'+G.map(function(g){return '<button type="button" data-g="'+g.i+'">'+esc(g.n)+'</button>';}).join('')+'</div><button type="button" class="kdm-x" aria-label="閉じる">×</button></div>'+
      '<div class="kdm-body"><div class="kd-st kd-map"><svg viewBox="0 0 100 100" preserveAspectRatio="none"></svg><div class="hint"></div></div><div class="kdm-info"></div></div></div>';
    document.body.appendChild(ov);map=ov.querySelector('.kd-map');ln=map.querySelector('svg');info=ov.querySelector('.kdm-info');hint=map.querySelector('.hint');tabsM=ov.querySelector('.kdm-tabs');
    ov.querySelector('.kdm-x').onclick=close;
    tabsM.onclick=function(e){var b=e.target.closest('button');if(!b)return;cg=+b.dataset.g;focus=null;trail=[];render();};
    info.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
      if(b.dataset.i)go(+b.dataset.i);else if(b.dataset.tr){trail=trail.slice(0,+b.dataset.tr);go(+b.dataset.w);}else if(b.dataset.back){cg=KW[focus][2];focus=null;trail=[];render();}});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&ov.classList.contains('on'))close();});}
  function open(gi,i){if(!ov)build();focus=null;trail=[];cg=gi==null?KW[i][2]:gi;if(i!=null){focus=i;trail=[i];}
    ov.classList.add('on');document.documentElement.classList.add('kdm-lock');render();}
  function close(){ov.classList.remove('on');document.documentElement.classList.remove('kdm-lock');}
  function posFocus(i){var pos={},nb=KW[i][4].slice(0,8),k=nb.length;pos[i]=[50,44];
    nb.forEach(function(x,j){var a=-Math.PI/2+j*2*Math.PI/k+(k%2?0:Math.PI/k);pos[x]=[50+Math.cos(a)*32,44+Math.sin(a)*30];});
    var rest=top(KW[i][2],15).filter(function(x){return !pos[x];});
    rest.forEach(function(x,j){var a=j*2*Math.PI/rest.length+.3;pos[x]=[50+Math.cos(a)*44,46+Math.sin(a)*40];});return pos;}
  function card(i){var w=KW[i],g=G[w[2]];
    var tr=trail.length>1?'<div class="kd-trail">たどった道：'+trail.map(function(x,j){return '<button type="button" data-tr="'+j+'" data-w="'+x+'">'+esc(KW[x][0])+'</button>';}).join('→')+'</div>':'';
    return tr+'<div class="tg"><span class="fb" style="'+pal(w[2])+'">'+esc(g.n)+'</span><span class="st">'+stars(w[1])+'</span></div><h3>'+esc(w[0])+'</h3><p class="d">'+esc(w[3])+'</p>'+cols(w[0])+
      '<h4>ここから、どこへ行く？</h4><div class="kd-nx">'+w[4].map(function(x){var o=KW[x];return '<button type="button" data-i="'+x+'"><b>'+esc(o[0])+'</b>'+(o[2]!==w[2]?'<i style="'+pal(o[2])+'">'+esc(G[o[2]].n)+'</i>':'')+'</button>';}).join('')+'</div>'+
      '<div class="kd-ft"><button type="button" class="kd-bk" data-back="1">'+esc(g.n)+'の言葉 '+g.w.length+'語を見る</button>'+(g.u?'<a class="kd-lk" href="'+g.u+'">学部の攻略法を読む →</a>':'')+'</div>';}
  function render(){var gi=focus!=null?KW[focus][2]:cg,P=focus!=null?posFocus(focus):rows(top(gi,15),8,8.6),nb=focus!=null?KW[focus][4].slice(0,8):[];
    map.setAttribute('style',pal(gi));info.setAttribute('style',pal(gi));
    [].forEach.call(tabsM.children,function(b){var on=+b.dataset.g===gi;b.classList.toggle('on',on);if(on)tabsM.scrollTo({left:b.offsetLeft-tabsM.offsetWidth/2+b.offsetWidth/2,behavior:'smooth'});});
    Object.keys(P).forEach(function(x){node(+x);});
    Object.keys(el).forEach(function(x){x=+x;var b=el[x],p=P[x],isN=nb.indexOf(x)>=0;
      b.classList.toggle('v',!!p);b.classList.toggle('c',x===focus);b.classList.toggle('dim',focus!=null&&x!==focus&&!isN);
      b.querySelector('.ot').textContent=isN&&KW[x][2]!==gi?G[KW[x][2]].n:'';
      if(p){b.style.left=p[0]+'%';b.style.top=p[1]+'%';}});
    ln.style.opacity=0;clearTimeout(render.t);render.t=setTimeout(function(){var s='',seen={};
      if(focus!=null)nb.forEach(function(x){var a=P[focus],c=P[x];s+='<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+c[0]+'" y2="'+c[1]+'"/>';});
      else Object.keys(P).forEach(function(x){KW[x][4].forEach(function(y){if(!P[y]||seen[y+'-'+x])return;seen[x+'-'+y]=1;s+='<line class="w" x1="'+P[x][0]+'" y1="'+P[x][1]+'" x2="'+P[y][0]+'" y2="'+P[y][1]+'"/>';});});
      ln.innerHTML=s;ln.style.opacity=1;},380);
    hint.textContent=focus!=null?'':'気になる言葉を押してみて';
    info.innerHTML=focus!=null?card(focus):'<div class="kd-empty"><b>'+esc(G[gi].n)+'の言葉 '+G[gi].w.length+'語</b>地図に浮かんでいるのは、よく出る言葉の上位15語。ほかの言葉は下の一覧から開けます。太字は★★★。</div><div class="kd-chips open">'+chips(gi)+'</div>';
    info.scrollTop=0;ov.querySelector('.kdm-body').scrollTop=0;}
  function go(i){if(i===focus)return;focus=i;if(trail[trail.length-1]!==i)trail.push(i);render();}

  /* ---------- 入口の操作 ---------- */
  var cm=document.getElementById('kdcm'),tabs=box.querySelector('.kd-ctabs'),cfc=0,allOpen=false,chipsEl=document.getElementById('kdchips'),more=document.getElementById('kdmore');
  function mini(){var g=G[cfc];cm.setAttribute('style',pal(cfc));
    [].forEach.call(tabs.children,function(b){b.classList.toggle('on',+b.dataset.g===cfc);b.setAttribute('aria-selected',+b.dataset.g===cfc);});
    var L=top(cfc,15),P=rows(L,8,9);
    cm.innerHTML=L.map(function(i,k){var w=KW[i];return '<button type="button" class="kd-nd v'+(w[1]===3?' s3':'')+lc(w[0])+'" data-i="'+i+'" style="left:'+P[i][0]+'%;top:'+P[i][1]+'%;animation-delay:-'+(k*0.7)+'s">'+esc(w[0])+'</button>';}).join('');
    document.getElementById('kdopen').textContent=g.n+'の言葉の地図を、全画面でひらく →';
    document.getElementById('kdah').innerHTML=esc(g.n)+'の言葉、ぜんぶ <small>'+g.w.length+'語</small>';
    chipsEl.innerHTML=chips(cfc);allOpen=false;chipsEl.classList.remove('open');
    requestAnimationFrame(function(){var over=chipsEl.scrollHeight>chipsEl.clientHeight+4;more.hidden=!over;more.textContent='ぜんぶ見る（'+g.w.length+'語）';});}
  box.addEventListener('click',function(e){var b=e.target.closest('button');if(!b||!box.contains(b))return;
    if(b.dataset.i!=null&&b.dataset.i!=='')open(null,+b.dataset.i);});
  document.getElementById('kdopen').onclick=function(){open(cfc);};
  tabs.onclick=function(e){var b=e.target.closest('button');if(!b)return;cfc=+b.dataset.g;mini();};
  more.onclick=function(){allOpen=!allOpen;chipsEl.classList.toggle('open',allOpen);more.textContent=allOpen?'たたむ':'ぜんぶ見る（'+G[cfc].w.length+'語）';};
  /* 検索：用語 → 言いかえ（KW[5]）→ 説明 の順に点をつける。分野名・記事も出す。0件なら近い言葉を出し、何が0件だったかを記録する。 */
  var q=document.getElementById('kdq'),res=document.getElementById('kdres'),NK=KW.map(function(w){return (w[5]||'').split(' ').map(norm);}),ND=KW.map(function(w){return norm(w[3]);}),logged={},lt;
  function bi(s){var o={};for(var i=0;i<s.length-1;i++)o[s.substr(i,2)]=1;if(s.length===1)o[s]=1;return o;}
  function near(s){var B=bi(s),n=Object.keys(B).length,sc=[];KW.forEach(function(w,i){var t=NT[i]+' '+NK[i].join(' '),h=0;for(var k in B)if(t.indexOf(k)>=0)h++;if(h)sc.push([h/n+(w[1]/30),i]);});
    sc.sort(function(x,y){return y[0]-x[0];});return sc.filter(function(x){return x[0]>=.5;}).slice(0,6).map(function(x){return x[1];});}
  function search(s){var sc=[];KW.forEach(function(w,i){var t=NT[i],v=0;
      if(t===s)v=100;else if(t.indexOf(s)===0)v=80;else if(t.indexOf(s)>=0)v=60;
      if(v<60)NK[i].forEach(function(k){if(!k)return;if(k===s)v=Math.max(v,55);else if(s.length>=2&&(k.indexOf(s)>=0||(k.length>=2&&k.length>s.length*.66&&s.indexOf(k)>=0)))v=Math.max(v,40);});
      if(!v&&s.length>=2&&ND[i].indexOf(s)>=0)v=20;
      if(v)sc.push([v+w[1],i]);});
    sc.sort(function(x,y){return y[0]-x[0];});return sc.map(function(x){return x[1];});}
  function wbtn(i){var w=KW[i];return '<button type="button" data-i="'+i+'"><span><b>'+esc(w[0])+'</b><i style="'+pal(w[2])+'">'+esc(G[w[2]].n)+'</i></span><small>'+esc(w[3])+'</small></button>';}
  function log(s,n){if(logged[s]||s.length<1)return;logged[s]=1;try{var id=Math.random().toString(36).slice(2,12)+Date.now().toString(36);
    fetch('/api/hit',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({t:'q',id:id,q:q.value.trim().slice(0,40),n:n})}).catch(function(){});}catch(e){}}
  function run(){var raw=q.value.trim(),s=norm(raw);clearTimeout(lt);if(!s){res.hidden=true;res.innerHTML='';return;}
    var L=search(s),gs=G.filter(function(g){return norm(g.n).indexOf(s)>=0||(s.length>=2&&norm(g.k).indexOf(s)>=0);}),
      AR=(window.NZ||[]).filter(function(a){return a.c!=='gakubu'&&(norm(a.t+a.h+(a.q||'')).indexOf(s)>=0);}).map(function(a){return a.p;});
    L.slice(0,6).forEach(function(i){(COL[KW[i][0]]||[]).forEach(function(p){if(AR.indexOf(p)<0)AR.push(p);});});
    var h='';
    if(gs.length)h+='<div class="kd-rg">'+gs.map(function(g){return '<button type="button" data-g="'+g.i+'" style="'+pal(g.i)+'">分野「'+esc(g.n)+'」の言葉 '+g.w.length+'語 →</button>';}).join('')+'</div>';
    var arH=AR.length?'<h5>記事 <small>'+AR.length+'本</small></h5><div class="kd-ra">'+AR.slice(0,4).map(artCard).join('')+'</div>':'';
    if(L.length){h+='<h5>言葉 <small>'+L.length+'語</small></h5>'+L.slice(0,5).map(wbtn).join('')+arH;
      if(L.length>5)h+=(arH?'<h5>ほかの言葉</h5>':'')+'<div class="kd-rmore" hidden>'+L.slice(5,40).map(wbtn).join('')+'</div><button type="button" class="kd-rm">ほかの'+(Math.min(L.length,40)-5)+'語も見る</button>';}
    else h+=arH;
    if(!L.length&&!gs.length){var nr=near(s);h='<p class="kd-r0">「'+esc(raw)+'」の言葉は、まだ辞典にありません。<br>リクエストとして記録しました。'+(nr.length?'近い言葉はこちら。':'かわりに、こんな言葉から歩いてみて。')+'</p>'+(nr.length?nr:G[0].w.slice(0,3)).map(wbtn).join('')+(AR.length?'<h5>記事</h5><div class="kd-ra">'+AR.slice(0,4).map(artCard).join('')+'</div>':'');}
    res.innerHTML=h;res.hidden=false;
    lt=setTimeout(function(){log(s,L.length);},1500);}
  q.addEventListener('input',run);
  res.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
    if(b.classList.contains('kd-rm')){b.previousElementSibling.hidden=false;b.remove();e.stopPropagation();return;}
    if(b.dataset.g){e.stopPropagation();cfc=+b.dataset.g;mini();tabs.querySelector('[data-g="'+cfc+'"]').scrollIntoView({block:'nearest',inline:'center'});cm.scrollIntoView({behavior:'smooth',block:'center'});}});
  mini();
  /* 「遊ぶ」タブの入口の1枚に、言葉を浮かべる */
  var S3=[];KW.forEach(function(w,i){if(w[1]===3&&w[0].length<=6)S3.push(i);});var d0=Math.floor(Date.now()/864e5);
  function pick(n,o){var r=[];for(var k=0;k<n;k++)r.push(S3[(d0*7+o+k*37)%S3.length]);return r;}
  var tile=document.getElementById('kdtile');
  if(tile){var c0=S3[d0%S3.length],nb=KW[c0][4].filter(function(j){return KW[j][0].length<=6;}).slice(0,4),TP=[[50,49],[30,15],[70,27],[29,79],[70,86]];
    if(nb.length<3)nb=pick(4,3);var all=[c0].concat(nb);
    tile.innerHTML='<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+all.slice(1).map(function(_,k){return '<line x1="50" y1="50" x2="'+TP[k+1][0]+'" y2="'+TP[k+1][1]+'"/>';}).join('')+'</svg>'+all.map(function(i,k){return '<i'+(k?'':' class="c"')+' style="left:'+TP[k][0]+'%;top:'+TP[k][1]+'%">'+esc(KW[i][0])+'</i>';}).join('');
    var tk=document.getElementById('kdtilek');if(window.NZ){var fs=NZ.filter(function(x){return x.c==='gakubu'&&x.p!=='/shindan';}),cv=document.querySelectorAll('#pt-fac img');if(fs.length>=3)for(var q=0;q<cv.length;q++){cv[q].src='/og/cover/'+fs[(d0+q*5)%fs.length].th+'.jpg';}}
    if(tk)tk.textContent=KW.length+'語・'+G.length+'分野';
}
  document.addEventListener('click',function(e){var b=e.target.closest('[data-scroll]');if(!b)return;var x=document.querySelector(b.getAttribute('data-scroll'));if(x)x.scrollIntoView({behavior:'smooth',block:'start'});});
  /* コラムなどから /asobu?kw=言葉 で来たら、その言葉の地図をひらく */
  var kq=(location.search.match(/[?&]kw=([^&]+)/)||[])[1];
  if(kq){try{kq=decodeURIComponent(kq.replace(/\+/g,' '));}catch(e){}var ki=-1;KW.forEach(function(w,i){if(w[0]===kq)ki=i;});if(ki>=0)open(null,ki);}
})();
