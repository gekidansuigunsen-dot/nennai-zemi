/* 学部選びタブの診断カード：/shindan 開始画面と同じデモ（質問と採点は shindan.html からの写し） */
(function(){
  var svg=document.getElementById('radar');if(!svg)return;
  var F={keizai:1,keiei:1,hou:1,shakai:1,shinri:1,kyoiku:1,kokusai:1,fukushi:1,ds:1,kenchiku:1,bun:1,gaigo:1,seiji:1,sousei:1,media:1,kanko:1,kankyo:1,kango:1,hoiku:1,yakugaku:1,eiyo:1,sports:1,geijutsu:1,riko:1,nou:1};
  var SH={keizai:'経済',keiei:'経営',hou:'法',shakai:'社会',shinri:'心理',kyoiku:'教育',kokusai:'国際',fukushi:'福祉',ds:'データ',kenchiku:'建築',bun:'文',gaigo:'外国語',seiji:'政治',sousei:'総合政策',media:'メディア',kanko:'観光',kankyo:'環境',kango:'看護',eiyo:'栄養',sports:'スポーツ',geijutsu:'芸術',riko:'理工',nou:'農',yakugaku:'薬',hoiku:'保育'};
  var Q=[
['ニュースで、つい手が止まるのは？',[['物価が上がった、円安が進んだ',{keizai:2,ds:1}],['新しいお店やサービスが、急に流行っている',{keiei:2,media:1}],['事件の裁判。「なぜやったのか」も気になる',{hou:2,shinri:1}],['海外の選挙や戦争',{kokusai:2,seiji:2}]]],
['文化祭のクラス企画。気づくとあなたがやっているのは？',[['予算と売上の計算、値段決め',{keiei:2,keizai:1}],['教室のレイアウトと、お客さんの動き方を考える',{kenchiku:2,geijutsu:1}],['もめている二人の話を聞いて、なだめる',{shinri:2,fukushi:1,hoiku:1}],['ポスターやSNSで、宣伝を仕掛ける',{media:2,geijutsu:2}],['来てくれた小さい子の遊び相手をする',{hoiku:2,kyoiku:1}]]],
['「なんで？」と思ったら、まずどうする？',[['数字やデータを探す',{ds:2,keizai:1}],['いろんな人に聞いてまわる',{shakai:2,media:1}],['本や昔の資料をさかのぼる',{bun:2,hou:1}],['実験して、自分で確かめる',{riko:2,yakugaku:2}],['外に出て、自然や生き物をじっくり観察する',{kankyo:2,nou:1}]]],
['いちばん長く話を聞いていられる大人は？',[['ゼロから会社を大きくした人',{keiei:2}],['海外で働いている人',{kokusai:2,gaigo:1}],['子どもに教えている先生',{kyoiku:2,hoiku:1}],['病院で働く看護師',{kango:2,fukushi:1}],['野菜や魚を育てている人',{nou:2,kankyo:1}]]],
['ゲームで好きな遊び方は？',[['効率を計算して、最短ルートを探す',{ds:2,riko:1}],['街や拠点を、細部までつくり込む',{kenchiku:2,sousei:1}],['初心者の友だちに教えながら、一緒に進める',{kyoiku:2,shinri:1,hoiku:1}],['ストーリーと、登場人物の気持ちにハマる',{bun:2,shinri:1}]]],
['「それはおかしい」と腹が立つのは？',[['ルールを破った人が、得をしている',{hou:2,seiji:1}],['生まれた家や地域で、チャンスが違う',{shakai:2,kyoiku:1}],['困っている人が「助けて」と言えない',{fukushi:2,shinri:1}],['自然が、人の都合で壊されていく',{kankyo:2,nou:1}],['小さな子が、大人の都合で振り回されている',{hoiku:2,fukushi:1}]]],
['海外旅行で、いちばんしたいことは？',[['現地の人と、現地のことばで話す',{gaigo:2,kokusai:1}],['街並みや建物を見て歩く',{kenchiku:2,kanko:1}],['市場や屋台で、名物を食べ歩く',{eiyo:2,kanko:1}],['人気の観光地が、なぜ人を呼べるのか見る',{kanko:2,keizai:1}]]],
['グループワークで、自然とつく役は？',[['進行役。時間内に結論を出させる',{sousei:2,keiei:1}],['説明役。わかっていない人に教える',{kyoiku:2}],['つっこみ役。あえて反対意見を言う',{hou:2,seiji:1}],['置いていかれた人に、声をかける役',{fukushi:2,kango:1}],['盛り上げ役。声を出して、チームをひとつにする',{sports:2,kanko:1}]]],
['本屋で、つい手に取る棚は？',[['ビジネス書',{keiei:2}],['小説・詩・古典',{bun:2}],['社会問題のルポ',{shakai:2,seiji:1}],['宇宙・生き物・科学の本',{riko:2,nou:2,yakugaku:1}],['心理学・人間関係の本',{shinri:2}]]],
['10年後、どう言われたい？',[['「あの人の話は、筋が通っている」',{hou:2,ds:1}],['「あの人のおかげで、変われた」',{kyoiku:2,kango:1}],['「あの人は、世界を相手にしている」',{kokusai:2,gaigo:1}],['「あの人がつくったものは、残る」',{kenchiku:2,geijutsu:2}],['「あの人の薬で、命が助かった」',{yakugaku:2,kango:1}]]],
['いちばん苦にならない授業は？',[['数学・情報',{ds:2,riko:1}],['英語',{gaigo:2,kokusai:1}],['国語・歴史',{bun:2}],['公民・政治経済',{seiji:2,keizai:1}],['体育',{sports:2}]]],
['もし1億円もらったら？',[['投資して、増やす方法を考える',{keizai:2,ds:1}],['自分の店や会社をつくる',{keiei:2}],['困っている人の居場所をつくる',{fukushi:2,sousei:1}],['世界中を見て回る',{kokusai:2,kanko:1}],['牧場や畑を買って、おいしい食べ物をつくる',{nou:2,eiyo:1}]]],
['休みの日に、気づくとやっているのは？',[['体を動かす。部活や筋トレ',{sports:2}],['料理やお菓子づくり',{eiyo:2}],['絵・音楽・動画をつくる',{geijutsu:2,media:1}],['植物や生き物の世話',{nou:2,kankyo:1}],['行ったことのない場所への旅行の計画',{kanko:2,gaigo:1}]]],
['あなたの地元の困りごとで、いちばん気になるのは？',[['人が減って、お店がどんどん閉まる',{sousei:2,kanko:1,keizai:1}],['お年寄りが、病院に通うのも大変',{kango:2,fukushi:1}],['川や海が、ゴミで汚れている',{kankyo:2}],['子どもが安心していられる場所がない',{hoiku:2,kyoiku:1,shakai:1}],['お祭りや地元のチームで、町が盛り上がってほしい',{sports:2,sousei:1,kanko:1}]]],
['SNSで、いちばん気になるのは？',[['同じ話でも、バズる投稿とバズらない投稿がある',{media:2,ds:1}],['デマや炎上が、あっという間に広がる',{media:2,shinri:1}],['健康法やダイエット情報、本当に正しい？',{eiyo:2,sports:1}],['「よく効く」と話題の薬やサプリ、本当に効く？',{yakugaku:2,eiyo:1}],['政治家の発言が、切り取られて広まる',{seiji:2,media:1}]]],
['時間を忘れて夢中になれるのは？',[['ことばの意味の違いや、翻訳を考える',{gaigo:2,bun:1}],['人の体のしくみを知る',{kango:2,sports:1,eiyo:1,yakugaku:1}],['機械やプログラムを、思いどおりに動かす',{riko:2,ds:1}],['地図を見て、街の10年後を想像する',{sousei:2,kenchiku:1}],['絵や写真の構図を、あれこれ考える',{geijutsu:2}]]]
];
  var MAX={};Q.forEach(function(q){var b={};q[1].forEach(function(o){for(var k in o[1])b[k]=Math.max(b[k]||0,o[1][k]);});for(var k in b)MAX[k]=(MAX[k]||0)+b[k];});
    var K=Object.keys(F),N=K.length,R=118,NS='http://www.w3.org/2000/svg';
    function ang(i){return -Math.PI/2+i*2*Math.PI/N;}
    function el(t,a){var e=document.createElementNS(NS,t);for(var k in a)e.setAttribute(k,a[k]);svg.appendChild(e);return e;}
    [.25,.5,.75,1].forEach(function(f){var pts=K.map(function(_,i){return (Math.cos(ang(i))*R*f).toFixed(1)+','+(Math.sin(ang(i))*R*f).toFixed(1);}).join(' ');el('polygon',{points:pts,fill:'none',stroke:'rgba(255,255,255,'+(f==1?.5:.22)+')','stroke-width':f==1?1.2:.8});});
    K.forEach(function(_,i){el('line',{x1:0,y1:0,x2:(Math.cos(ang(i))*R).toFixed(1),y2:(Math.sin(ang(i))*R).toFixed(1),stroke:'rgba(255,255,255,.16)','stroke-width':.8});});
    var scan=el('path',{d:'M0 0 L0 -'+R+' A'+R+' '+R+' 0 0 1 '+(Math.sin(.6)*R).toFixed(1)+' '+(-Math.cos(.6)*R).toFixed(1)+' Z',fill:'rgba(255,255,255,.28)',opacity:0});
    var poly=el('polygon',{points:'',fill:'rgba(255,95,143,.42)',stroke:'#fff','stroke-width':2,'stroke-linejoin':'round'});
    var dot=el('circle',{r:6,fill:'#ff5f8f',stroke:'#fff','stroke-width':2,opacity:0});
    var labs=K.map(function(k,i){var r=R+16,x=Math.cos(ang(i))*r,y=Math.sin(ang(i))*r;var t=el('text',{x:x.toFixed(1),y:(y+4).toFixed(1),'text-anchor':Math.abs(x)<8?'middle':(x>0?'start':'end')});t.textContent=SH[k]||k;return t;});
    var cur=K.map(function(){return 0;}),tgt=cur.slice(),raf=0;
    function draw(){var done=true;cur=cur.map(function(v,i){var d=tgt[i]-v;if(Math.abs(d)>.002)done=false;return v+d*.18;});
      poly.setAttribute('points',cur.map(function(v,i){var r=R*(.05+.95*v);return (Math.cos(ang(i))*r).toFixed(1)+','+(Math.sin(ang(i))*r).toFixed(1);}).join(' '));
      raf=done?0:requestAnimationFrame(draw);}
    function setT(v){tgt=v;if(!raf)raf=requestAnimationFrame(draw);}
    var $=function(id){return document.getElementById(id);},qa=document.querySelector('.sdx .demo .qa'),timer=0,live=true,vis=true;
    function later(f,ms){timer=setTimeout(function(){if(!document.body.contains(svg)){live=false;return;}if(!vis){var w=setInterval(function(){if(vis){clearInterval(w);f();}},400);return;}f();},ms);}
    function scores(a){var s={};K.forEach(function(k){s[k]=0;});a.forEach(function(x,qi){var w=Q[qi][1][x][1];for(var k in w)s[k]+=w[k];});
      var v=K.map(function(k){return MAX[k]?s[k]/Math.sqrt(MAX[k]):0;}),m=Math.max.apply(null,v)||1;return v.map(function(x){return x/m;});}
    function run(){
      var goal=K[Math.floor(Math.random()*N)],picks=[];
      Q.forEach(function(q){var best=-1,bw=0;q[1].forEach(function(o,i){var w=o[1][goal]||0;if(w>bw){bw=w;best=i;}});picks.push(best>=0&&Math.random()<.8?best:Math.floor(Math.random()*q[1].length));});
      labs.forEach(function(t){t.classList.remove('hi');});dot.setAttribute('opacity',0);$('dres').classList.remove('on');
      $('dst').textContent='回答中';$('dst').classList.remove('scan');setT(K.map(function(){return 0;}));
      var i=0;
      (function step(){
        if(i>=Q.length){return finish(picks);}
        qa.classList.add('out');
        later(function(){
          $('dq').textContent=Q[i][0];$('da').textContent=Q[i][1][picks[i]][0];$('dqn').textContent='Q'+(i<9?'0':'')+(i+1);
          $('dpb').style.width=((i+1)/Q.length*100)+'%';qa.classList.remove('out');
          setT(scores(picks.slice(0,i+1)));i++;later(step,i<4?1300:620);
        },220);
      })();
    }
    function finish(picks){
      $('dst').textContent='診断中…';$('dst').classList.add('scan');
      scan.setAttribute('opacity',1);var t0=performance.now();
      (function spin(t){var a=((t-t0)/1800)*360;scan.setAttribute('transform','rotate('+a.toFixed(1)+')');if(t-t0<1800&&live)requestAnimationFrame(spin);else scan.setAttribute('opacity',0);})(t0);
      later(function(){
        var v=scores(picks),top=0;v.forEach(function(x,i){if(x>v[top])top=i;});
        var r=R*(.05+.95*v[top]);dot.setAttribute('cx',(Math.cos(ang(top))*r).toFixed(1));dot.setAttribute('cy',(Math.sin(ang(top))*r).toFixed(1));dot.setAttribute('opacity',1);
        labs[top].classList.add('hi');$('dst').textContent='結果';$('dimg').src='/og/shindan/s/'+K[top]+'.jpg?v=2';
        later(function(){$('dres').classList.add('on');later(run,3600);},700);
      },1900);
    }
    if('IntersectionObserver' in window)new IntersectionObserver(function(es){vis=es[0].isIntersecting;}).observe(svg);
    if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches){var p=Q.map(function(q){return 0;});cur=scores(p);tgt=cur;draw();return;}
    run();
})();
