/* トップページ：タブの切り替え・ランキング・記事のフィード */
(function(){
  var by={};NZ.forEach(function(x){by[x.p]=x;});
  // 特集カード用：表紙（記事の冒頭の画面）・タイトル・新着
  var F={
    '/design':['design','学部別「デザイン学部って何するところ？」',1],
    '/hoiku':['hoiku','学部別「こども・保育学部って何するところ？」',1],
    '/yakugaku':['yakugaku','学部別「薬学部って何するところ？」',1],
    '/jiji/kodomo':['jiji-kodomo2','時事解説「子どもの貧困編」',1],
    '/jiji/jinko':['jiji-jinko2','時事解説「人口減少・少子化編」',1],
    '/jiji/kiko':['jiji-kiko','時事解説「気候の今をデータで知ろう」',1],
    '/calendar':['calendar','年内入試カレンダー',1],
    '/jiji/gender':['jiji-gender','時事解説「ジェンダー・多様性」',1],
    '/gokui/shibou':['gokui-shibou','志望理由書の極意',0],
    '/column/ai':['column-ai','総合型に生成AIは、どこまで使っていいのか。',1],
    '/giho/logic':['giho-logic','ロジカルシンキング',1],
    '/giho/hyotei':['giho-hyotei','評定平均をザクザク稼ぐ方法',1],
    '/jiji/sensou':['jiji-sensou','時事解説「今世界で起きてる戦争を知ろう」',1],
    '/giho/kincho':['giho-kincho','科学的な面接の緊張のほぐし方',0],
    '/giho/dokusho':['giho-dokusho','科学的な読書の仕方教えます',0],
    '/column/kaibou':['column-kaibou','落ちた志望理由書を、解剖する。',1],
    '/column/oya':['column-oya','保護者向け「親の赤ペンを、やめる。」',1],
    '/column/gutai-chusho':['column-gutai-chusho','『具体⇄抽象トレーニング』の読み方',1],
    '/column/beikoku-ao':['column-beikoku-ao','コラム「日本の10年先を行くアメリカのAO指導」',1],
    '/giho/fukugan':['giho-fukugan','『知的複眼思考法』の読み方',1],
    '/jiji/ai':['jiji','時事解説「AIについて詳しくなろう」',0],
    '/giho/interview':['giho-interview','インタビューの技法',0],
    '/giho/presentation':['giho-presentation','プレゼンの技法',0]
  };
  var POP=['/gokui/shibou','/keizai','/giho/dokusho','/jiji/ai','/giho/hyotei'];
  var FAC=NZ.filter(function(x){return x.c==='gakubu'&&x.p!=='/shindan';});
  var seen=NZ_SEEN||[];
  [].forEach.call(document.querySelectorAll('[data-line]'),function(a){a.href=NZ_LINE;a.target='_blank';a.rel='noopener';});
  function cover(p){return F[p]?'/og/cover/'+F[p][0]+'.jpg':(by[p].c==='gakubu'?'/og/cover/'+by[p].th+'.jpg':'/og/thumb/'+by[p].th+'.jpg');}
  function head(p){if(F[p])return F[p][1];var it=by[p];return it.c==='gakubu'?'<span class="wb">'+it.t.split(' ')[0]+'って</span><span class="wb">何するところ？</span>':it.t;}
  function meta(p){var it=by[p],r=POP.indexOf(p);return '<span class="mt">'+(r>=0?'<b>いま'+(r+1)+'位</b>・':'')+NZ_CAT[it.c]+'・'+it.m+(seen.indexOf(p)>=0?'<span class="rd">読んだ</span>':'')+'</span>';}
  function item(p,small,i){var nw=F[p]&&F[p][2]?'<span class="nw">NEW</span>':'';
    var img='<img src="'+cover(p)+'" alt="" width="960" height="504" loading="'+(i<2?'eager':'lazy')+'">';
    return small?'<a class="fi sm" href="'+p+'">'+img+'<span><span class="hl">'+nw+head(p)+'</span>'+meta(p)+'</span></a>'
                :'<a class="fi" href="'+p+'">'+img+'<span class="hl">'+nw+head(p)+'</span>'+meta(p)+'</a>';}

  // ホーム：人気1位を大きく、続いて新着、人気の残り
  var NEWS=Object.keys(F).filter(function(p){return F[p][2];});
  function rank(list){document.getElementById('rank').innerHTML=list.slice(0,5).map(function(p,i){return '<a href="'+p+'"><span class="n">'+(i+1)+'</span><img src="'+cover(p)+'" alt="" width="960" height="504" loading="'+(i<2?'eager':'lazy')+'"><span><b>'+head(p)+'</b><small>'+NZ_CAT[by[p].c]+'・'+by[p].m+(seen.indexOf(p)>=0?'・読んだ':'')+'</small></span></a>';}).join('');}
  rank(POP);
  // 直近7日の実数で並べ替え（取れなければ上の並びのまま）
  if(window.fetch)fetch('/api/popular').then(function(r){return r.ok?r.json():null;}).then(function(d){if(!d||!d.paths)return;var l=d.paths.filter(function(p){return by[p]&&p!=='/shindan'&&p!=='/hondana/';});if(l.length>=5){POP=l.slice(0,5);rank(POP);}}).catch(function(){});
  try{var L=JSON.parse(localStorage.getItem('nz_last')||'null');
    if(L&&by[L.p]&&L.d>=10&&L.d<90){var c=document.getElementById('cont');c.innerHTML='<h2>前回の続きから<small>'+L.d+'%まで読みました</small></h2>'+item(L.p,true,9);c.hidden=false;}}catch(e){}

  // 記事：上の「ゼロから時事」の棚（見出しで /jiji/、表紙カードを横に並べる。新しい時事はここの先頭に足す）
  var JJ=[['/jiji/kodomo','2026/12/07'],['/jiji/gender','2026/12/06'],['/jiji/jinko','2026/12/06'],['/jiji/kiko','2026/12/03'],['/jiji/sensou','2026/11/29'],['/jiji/ai','2026/11/26']];
  var jrow=document.getElementById('jrow');
  if(jrow)jrow.innerHTML=JJ.filter(function(j){return by[j[0]];}).map(function(j){var p=j[0];return '<a class="js-c" href="'+p+'"><img src="'+cover(p)+'" alt="" width="960" height="504" loading="lazy"><b>'+head(p).replace(/^時事解説「(.*)」$/,'$1')+'</b><small>'+by[p].m+'・'+j[1]+(seen.indexOf(p)>=0?'・読んだ':'')+'</small></a>';}).join('')+'<a class="js-c js-more" href="/jiji/"><span>時事解説を<br>すべて見る</span></a>';
  // 記事：1列の大きな表紙のフィード＋絞り込み
  // 近日公開の予告（押せないカード）
  var SOON=[['gokui','小論文の極意','段落の組み立て方、時間内に書き切る練習、学部ごとの頻出テーマ'],['gokui','面接の極意','想定質問と答えの軸、深掘り質問への返し方、オンライン面接の注意点']];
  var C=[['all','すべて'],['gokui','極意'],['giho','考具'],['jiji','時事'],['column','コラム'],['note','note']],cur='all';
  var chips=document.getElementById('chips'),feed=document.getElementById('feed');
  chips.innerHTML=C.map(function(c){return '<button data-c="'+c[0]+'">'+c[1]+'</button>';}).join('');
  function render(){[].forEach.call(chips.children,function(b){b.classList.toggle('on',b.getAttribute('data-c')===cur);});
    var jb=document.getElementById('jb');if(jb){jb.hidden=true;if(jb.parentNode)jb.parentNode.removeChild(jb);}window.NZ_JB=window.NZ_JB||jb;
    if(cur==='note'){renderNote();return;}
    var LIST=cur==='all'?['/gokui/shibou'].concat(Object.keys(F).filter(function(p){return p!=='/gokui/shibou'&&by[p].c!=='jiji';})):Object.keys(F).filter(function(p){return by[p].c===cur;});
    feed.innerHTML=(cur==='jiji'?'<a class="js-top" href="/jiji/">時事解説のまとめページへ<span>なんのための時事か・語り方の3つの作法 →</span></a>':'')+LIST.map(function(p,i){return item(p,false,i);}).join('')+SOON.filter(function(x){return cur==='all'||x[0]===cur;}).map(function(x){return '<div class="fi soon" aria-disabled="true"><span class="sc"><i>COMING SOON</i><b>'+x[1]+'</b></span><span class="hl"><span class="nw sn">近日公開</span>'+x[1]+'</span><span class="mt">'+NZ_CAT[x[0]]+'・'+x[2]+'</span></div>';}).join('');
    var J=window.NZ_JB;if(J&&cur==='all'){var cs=feed.querySelectorAll('.fi');var at=cs[3]||null;feed.insertBefore(J,at);J.hidden=false;}}
  // note：運営者のnoteの記事（/api/note がRSSから返す。押すとnoteが開く）
  var NOTE=null,NOTE_URL='https://note.com/sougougataao';
  function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function renderNote(){
    if(NOTE===null){feed.innerHTML='<p class="lead2p" style="padding:20px 0">noteの記事を読み込んでいます…</p>';
      fetch('/api/note').then(function(r){return r.ok?r.json():{items:[]};}).catch(function(){return {items:[]};}).then(function(d){NOTE=d.items||[];if(cur==='note')renderNote();});return;}
    var h=NOTE.map(function(n,i){return '<a class="fi" href="'+esc(n.l)+'" target="_blank" rel="noopener">'+(n.th?'<img src="'+esc(n.th)+'" alt="" width="1280" height="670" loading="'+(i<2?'eager':'lazy')+'" referrerpolicy="no-referrer">':'')+'<span class="hl">'+esc(n.t)+'</span><span class="mt">note'+(n.d?'・'+n.d.replace(/-/g,'.'):'')+'・noteで読む ↗</span></a>';}).join('');
    feed.innerHTML=(h||'<p class="lead2p" style="padding:16px 0 0">いまnoteの記事を読み込めませんでした。下のボタンから、noteで直接読めます。</p>')+'<a class="bigbtn" href="'+NOTE_URL+'" target="_blank" rel="noopener" style="margin:16px 0">noteをすべて見る ↗</a>';}
  chips.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;cur=b.getAttribute('data-c');render();scrollTo(0,0);});
  render();

  // 学部
  var fh=FAC.map(function(f){return '<a href="'+f.p+'"><img src="/og/cover/'+f.th+'.jpg" alt="" width="960" height="504" loading="lazy"><b>'+f.t+'</b><small>'+f.m+(seen.indexOf(f.p)>=0?'・読んだ':'')+'</small></a>';}).join('');
  // 準備中の学部（押せないカード。表紙をぼかして見せる。公開したら NZ に足して、ここから外す）
  var FSOON=[['bun','文学部'],['gaikokugo','外国語学部'],['seiji','政治学科・政治経済学部'],['seisaku','総合政策・地域系学部'],['media','メディア・情報コミュニケーション学部'],['kanko','観光学部'],['kankyo','環境学部'],['eiyo','栄養・食物系学部'],['sports','スポーツ科学部'],['riko','理工学部'],['nogaku','農学・生命科学部']];
  var fs=FSOON.map(function(f,i){return '<div class="fsoon" aria-disabled="true" style="--d:'+(i*0.7).toFixed(1)+'s"><span class="fv"><img src="/og/cover/soon/'+f[0]+'.jpg" alt="" width="960" height="504" loading="lazy"><span class="fveil" aria-hidden="true"><i>COMING SOON</i><em>準備中</em></span></span><b>'+f[1]+'</b><small><span class="fsn">近日公開</span></small></div>';}).join('')
    +'<a class="fsoon-end" href="/shindan"><i>NEXT</i><b>あなたの学部は、どれ？</b><span>準備中の学部も含めて、25の学部系統から診断できます</span><u>学部診断へ →</u></a>';
  // 学部タブ：各カードに「読む」ボタン。最初の FOLD 枚だけ見せて、残りは折りたたむ（下に辞典を置くため）
  var FOLD=8,GO='<span class="fgo">読む<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg></span>';
  var fg=FAC.map(function(f){var r=seen.indexOf(f.p)>=0;return '<a href="'+f.p+'"><img src="/og/cover/'+f.th+'.jpg" alt="" width="960" height="504" loading="lazy"><b>'+f.t+'</b><small>'+f.m+(r?'・読んだ':'')+'</small>'+GO+'</a>';}).join('');
  var fac=document.getElementById('fac');fac.innerHTML=fg+fs;fac.classList.add('fold');document.getElementById('fac2').innerHTML=fh;
  var rest=FAC.slice(FOLD),fb=document.getElementById('ffold');
  if(fb){var lab='<span class="ff-th">'+rest.slice(0,3).map(function(f){return '<img src="/og/cover/'+f.th+'.jpg" alt="" width="960" height="504" loading="lazy">';}).join('')+'</span><span class="ff-t"><b>あと'+rest.length+'学部を見る</b><small>'+rest.map(function(f){return f.t.split(' ')[0].replace(/学部$/,'');}).slice(0,3).join('・')+' など＋準備中'+FSOON.length+'学部</small></span><span class="ff-a" aria-hidden="true">▼</span>';
    fb.innerHTML=lab;fb.setAttribute('aria-expanded','false');
    fb.addEventListener('click',function(){var open=fac.classList.toggle('fold')===false;fb.setAttribute('aria-expanded',open?'true':'false');fb.classList.toggle('open',open);
      fb.innerHTML=open?'<span class="ff-t">学部の一覧をたたむ</span><span class="ff-a" aria-hidden="true">▲</span>':lab;
      if(!open){var t=fac.getBoundingClientRect().top+scrollY-90;scrollTo({top:t,behavior:'smooth'});}});}
  // 公開数の見せ方（プレビュー用に3案。?v=a 新着 / ?v=b 切り替え / ?v=c 見出し）
  var fl=document.getElementById('facn'),all=FAC.length+FSOON.length,V=(location.search.match(/[?&]v=([abc])/)||[])[1]||'a';
  var FNEW=['/design','/hoiku','/yakugaku'].map(function(p){return by[p];}).filter(Boolean);
  var ARW='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg>';
  if(fl){fl.className='facn v'+V;
    if(V==='a'){fl.innerHTML='<span class="fn-h"><b>新しく読めるようになった学部</b><small>公開中 '+FAC.length+'学部・準備中 '+FSOON.length+'学部</small></span><span class="fn-row">'+FNEW.map(function(f){return '<a href="'+f.p+'"><span class="fn-c"><img src="/og/cover/'+f.th+'.jpg" alt="" width="960" height="504"><i>NEW</i></span><b>'+f.t+'</b><u>読む'+ARW+'</u></a>';}).join('')+'</span>';}
    else if(V==='b'){fl.innerHTML='<span class="fn-seg" role="tablist">'+[['all','すべて',all],['open','読める',FAC.length],['soon','準備中',FSOON.length]].map(function(c,k){return '<button type="button" data-f="'+c[0]+'"'+(k===1?' class="on"':'')+'>'+c[1]+'<em>'+c[2]+'</em></button>';}).join('')+'</span>';
      var setF=function(m){[].forEach.call(fl.querySelectorAll('button'),function(b){b.classList.toggle('on',b.getAttribute('data-f')===m);});fac.setAttribute('data-f',m);if(m!=='all'){fac.classList.remove('fold');if(fb)fb.hidden=true;}else{fac.classList.add('fold');if(fb){fb.hidden=false;fb.classList.remove('open');fb.innerHTML=lab;}}};
      fl.addEventListener('click',function(e){var b=e.target.closest('button');if(b)setF(b.getAttribute('data-f'));});setF('open');}
    else{var nw=FNEW[0];fl.innerHTML='<span class="fn-big"><em>'+FAC.length+'</em>学部、<br>公開中。</span><span class="fn-sub">ぼかしてある'+FSOON.length+'学部も、準備しています。</span>'+(nw?'<a class="fn-new" href="'+nw.p+'"><i>NEW</i>最新：'+nw.t+ARW+'</a>':'');}}

  // タブの切り替え（#で覚えるので、戻るボタンで前のタブへ）
  var tabs=['home','read','gakubu','tokuten','shindan'];
  var AL={top:'home',profile:'home',gokui:'read',jiji:'read',news:'read',soudan:'tokuten'};
  function go(t,push){var o=t,chip={gokui:'gokui',jiji:'jiji'}[t];if(AL[t])t=AL[t];if(tabs.indexOf(t)<0)t='home';if(chip&&cur!==chip){cur=chip;render();}var title='';
    [].forEach.call(document.querySelectorAll('.pane'),function(p){var on=p.getAttribute('data-tab')===t;p.classList.toggle('on',on);if(on)title=p.getAttribute('data-title');});
    [].forEach.call(document.querySelectorAll('.tabbar button'),function(b){var on=b.getAttribute('data-tab')===t;b.classList.toggle('on',on);b.setAttribute('aria-current',on?'page':'false');});
    document.getElementById('tbt').textContent=title;document.body.classList.toggle('on-home',t==='home');
    if(push)history.pushState(null,'','#'+(o==='profile'?o:t));scrollTo(0,0);
    if(o==='profile'){var pf=document.getElementById('profile');if(pf)setTimeout(function(){pf.scrollIntoView({behavior:'smooth',block:'start'});},60);}}
  document.getElementById('tabbar').addEventListener('click',function(e){var b=e.target.closest('button');if(b)go(b.getAttribute('data-tab'),true);});
  document.addEventListener('click',function(e){var a=e.target.closest('[data-tab-link]');if(!a)return;e.preventDefault();go(a.getAttribute('data-tab-link'),true);});
  // 特典の一覧から、同じタブの中の説明へ（タブは切り替えない）
  document.addEventListener('click',function(e){var a=e.target.closest('.tk-list a');if(!a)return;e.preventDefault();var x=document.querySelector(a.getAttribute('href'));if(x)x.scrollIntoView({behavior:'smooth',block:'start'});});
  addEventListener('popstate',function(){go(location.hash.slice(1),false);});
  go(location.hash.slice(1),false);
})();
