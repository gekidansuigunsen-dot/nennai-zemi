/* トップページ：タブの切り替え・ランキング・記事のフィード */
(function(){
  var by={};NZ.forEach(function(x){by[x.p]=x;});
  // 特集カード用：表紙（記事の冒頭の画面）・タイトル・新着
  var F={
    '/column/shisei':['column-shisei','面接は、答えじゃなく姿勢を見ている。',1],
    '/column/toi':['column-toi','答えが安くなった時代、問いを立てる人が受かる。',1],
    '/column/sabetsu':['column-sabetsu','あなたが知らない間にしている差別',1],
    '/column/fashion':['column-fashion','ファッションってなに？　シャネルからシーインまで',1],
    '/column/singularity':['column-singularity2','シンギュラリティはもう来ているのか？',1],
    '/column/doubutsu':['column-doubutsu','動物を食べていいのか？　動物倫理学の入門',1],
    '/column/kenchikuka':['column-kenchikuka2','日本の建築家　18組と62の建築を、地図つきで',1],
    '/column/seiyo':['column-seiyo','西洋美術の歴史　古代ギリシャから印象派まで',1],
    '/column/kpop':['column-kpop','K-POPは、なぜ世界で売れたのか',1],
    '/column/handotai':['column-handotai','半導体ってなに？',1],
    '/column/russia':['column-russia2','ロシアは悪者なのか？',1],
    '/column/sumaho':['column-sumaho3','スマホは危険なのか？',1],
    '/column/sf':['column-sf','SF入門　まず読みたい小説と、観たい映像',1],
    '/column/shigoto':['column-shigoto','AIに仕事を奪われるのは、だれか',1],
    '/column/art':['column-art','現代アートってなに？',1],
    '/column/hattatsu':['column-hattatsu2','発達障害ってなに？',1],
    '/column/libertarian':['column-libertarian3','テック・リバタリアンってなに？',1],
    '/column/hiphop':['column-hiphop','教養の扉「教養としての、ヒップホップ」',1],
    '/column/kodo':['column-kodo3','行動経済学入門「黒真珠の値段は、だれが決めた？」',1],
    '/column/atarashii':['column-atarashii','新しい教育',1],
    '/gakubu/gaikokugo':['gaikokugo','学部別「外国語学部って何するところ？」',1],
    '/gakubu/seiji':['seiji','学部別「政治経済学部って何するところ？」',1],
    '/gakubu/seisaku':['seisaku','学部別「総合政策学部って何するところ？」',1],
    '/gakubu/media':['media','学部別「メディア学部って何するところ？」',1],
    '/gakubu/kankyo':['kankyo','学部別「環境学部って何するところ？」',1],
    '/gakubu/eiyo':['eiyo','学部別「栄養学部って何するところ？」',1],
    '/gakubu/sports':['sports','学部別「スポーツ科学部って何するところ？」',1],
    '/gakubu/riko':['riko','学部別「理工学部って何するところ？」',1],
    '/gakubu/nogaku':['nogaku','学部別「農学部って何するところ？」',1],
    '/gakubu/bun':['bun','学部別「文学部って何するところ？」',1],
    '/gakubu/kanko':['kanko','学部別「観光学部って何するところ？」',1],
    '/gakubu/design':['design','学部別「デザイン学部って何するところ？」',1],
    '/gakubu/hoiku':['hoiku','学部別「こども・保育学部って何するところ？」',1],
    '/gakubu/yakugaku':['yakugaku','学部別「薬学部って何するところ？」',1],
    '/gakubu/mezurashii':['mezurashii','珍しい学部の特集',1],
    '/gakubu/hayari':['hayari','流行りの学部まとめ',1],
    '/gakubu/shingaku':['shingaku','学部別「神学部って何するところ？」',1],
    '/jiji/senkyo':['column-senkyo','1票の重さは、住所で変わる',1],
    '/jiji/kodomo':['jiji-kodomo3','時事解説「子どもの貧困編」',1],
    '/jiji/jinko':['jiji-jinko2','時事解説「人口減少・少子化編」',1],
    '/jiji/kiko':['jiji-kiko','時事解説「気候の今をデータで知ろう」',1],
    '/calendar':['calendar4','年内入試カレンダー',1],
    '/jiji/gender':['jiji-gender','時事解説「ジェンダー・多様性」',1],
    '/gokui/shibou':['gokui-shibou','志望理由書の極意',0],
    '/gokui/presentation':['gokui-presentation','プレゼンの極意',1],
    '/column/ai':['column-ai','総合型に生成AIは、どこまで使っていいのか。',1],
    '/hyotei-keisan':['keisan','評定平均の計算機',1],
    '/eigo-shikaku':['eigo-shikaku','英語資格の換算と出願チェック',1],
    '/jisseki-sheet':['jisseki-sheet','活動実績の棚卸しシート',1],'/shoronbun':['shoronbun','小論文の書き方',1],'/shoronbun-genkou':['shoronbun-genkou','小論文の原稿用紙の使い方',1],'/shoronbun-kango':['shoronbun-kango','看護の小論文',1],'/keio-shoronbun':['keio-shoronbun','慶應の小論文',1],'/shoronbun-kakomon':['shoronbun-kakomon-2','小論文の過去問 貯蔵庫',1],'/shoronbun-odai':['shoronbun-odai','小論文お題ルーレット',1],
    '/anaba':['anaba','総合型選抜・推薦の穴場ランキング',1],
    '/bairitsu-ugoki':['bairitsu-ugoki','倍率が上がった・下がった入試ランキング',1],
    '/nanido':['nanido','総合型選抜・推薦の難易度ランキング',1],
    '/jittai':['jittai','年内入試の実態調査 2027',1],
    '/henko-2028':['henko-2028','2028年度入試の変更点まとめ',1],
    '/toyo-2028':['toyo-2028','東洋大の基礎学力テスト型は2028年度から廃止',1],
    '/kobe-shi-2028':['kobe-shi-2028','神戸大学の「志」特別選抜は終了、新しい総合型選抜へ',1],
    '/happyo':['happyo','総合型選抜・推薦の合格発表はいつ？',1],
    '/kokuritsu-suisen-hyotei':['kokuritsu-suisen-hyotei','国公立の推薦の評定を、学部別に一覧で',1],
    '/kokuritsu-suisen-bairitsu':['kokuritsu-suisen-bairitsu','国公立大学の推薦の倍率一覧',1],
    '/koubo':['koubo','公募推薦とは？',1],
    '/tsushinsei':['ts-tsushin','通信制高校からの総合型選抜',1],
    '/kosotsu-nintei':['ts-nintei','高卒認定で受ける総合型選抜',1],
    '/kikokusei':['ts-kikoku','帰国生入試と総合型選抜',1],
    '/hennyu':['ts-hennyu','大学編入の出願資格',1],
    '/merit-demerit':['merit-demerit','総合型選抜のメリット・デメリット',1],
    '/katsudo-hokokusho':['katsudo-hokokusho','活動報告書とは？書き方と、志望理由書との違い',1],
    '/entry-sheet':['entry-sheet','エントリーシートとは？出願との違い',1],
    '/nittei':['nittei','志望校の出願カレンダー',1],
    '/heigan-plan':['heigan-plan','併願プランメーカー',1],
    '/madamaniau':['madamaniau','総合型選抜・推薦は、まだ間に合う？',1],
    '/ochitara':['ochitara','総合型選抜に落ちたら、次にやること',1],
    '/shutsugan':['shutsugan','出願の準備と、試験当日の流れ',1],
    '/shiboko':['shiboko','総合型選抜の志望校の決め方',1],
    '/opencampus':['opencampus','オープンキャンパスの活かし方',1],
    '/admission-policy':['admission-policy','アドミッション・ポリシーとは？',1],
    '/sports-suisen':['sports-suisen','スポーツ推薦とは？',1],
    '/joken/':['joken','条件でさがす総合型選抜',1],
    '/ukariyasui':['ukariyasui','総合型選抜で受かりやすい大学は？',1],
    '/kyotsu-suisen':['kyotsu-suisen','共通テストありの推薦、なしの推薦',1],
    '/bairitsu':['bairitsu','総合型選抜の倍率一覧',1],
    '/jisseki-nashi':['jisseki-nashi','活動実績がない人の総合型選抜',1],
    '/kou2-jisseki':['kou2-jisseki','高2からの実績づくり（保護者の方へ）',1],
    '/ryoho':['ryoho','総合型と推薦は、両方受けられる？',1],
    '/eiken':['eiken','総合型選抜の英検の基準一覧',1],
    '/shakaijin':['shakaijin','社会人入試とは',1],
    '/heigan':['heigan','併願できる総合型選抜',1],
    '/hyotei-nashi':['hyotei-nashi','評定がなくても受けられる総合型選抜',1],
    '/giho/syllabus':['giho-syllabus','シラバスの読み方',1],'/giho/ronbun':['giho-ronbun','志望先の教授の論文を、5分で見つける方法',1],'/giho/benkyo':['giho-benkyo2','科学的に効果がある勉強法',1],'/giho/gd':['giho-gd','グループディスカッションの立ち回り方',1],
    '/giho/logic':['giho-logic','ロジカルシンキング',1],
    '/giho/hyotei':['giho-hyotei','評定平均をザクザク稼ぐ方法',1],
    '/jiji/sensou':['jiji-sensou','時事解説「今世界で起きてる戦争を知ろう」',1],
    '/giho/kincho':['giho-kincho','科学的な面接の緊張のほぐし方',0],
    '/giho/dokusho':['giho-dokusho','科学的な読書の仕方教えます',0],
    '/column/kaibou':['column-kaibou','落ちた志望理由書を、解剖する。',1],
    '/column/juku':['column-juku','総合型選抜の塾は、行くべき？',1],
    '/column/oya':['column-oya','保護者向け「親の赤ペンを、やめる。」',1],
    '/column/gutai-chusho':['column-gutai-chusho','『具体⇄抽象トレーニング』の読み方',1],
    '/column/beikoku-ao':['column-beikoku-ao','日本の10年先を行くアメリカのAO指導',1],
    '/giho/fukugan':['giho-fukugan','『知的複眼思考法』の読み方',1],
    '/jiji/ai':['jiji-ai','時事解説「AIについて詳しくなろう」',0],
    '/giho/interview':['giho-interview','インタビューの技法',0],
    '/giho/presentation':['giho-presentation','プレゼンの技法',0]
  };
  // 記事を足して公開した直後は、この表と catalog.js の片方だけ新しいことがある。一覧にまだない記事は飛ばす（ここで止まるとトップ全体が動かなくなる）
  Object.keys(F).forEach(function(p){if(!by[p])delete F[p];});
  var POP=['/gokui/shibou','/gakubu/keizai','/giho/dokusho','/jiji/ai','/giho/hyotei'];
  // 人気ランキングにだけ出すページ（条件でさがす一覧 /joken/…）。catalog.js に足すと記事の一覧にも並ぶので、ここだけで持つ
  var JK={"hyotei-30":"評定3.0・3.5・4.0で出せる総合型選抜","eiken-2kyu":"英検2級で出せる総合型選抜","eiken-jun1":"英検準1級で出せる総合型選抜","heigan-kanto":"併願できる総合型選抜（関東）","heigan-kansai":"併願できる総合型選抜（関西）","kisotsu":"浪人（既卒）でも出せる総合型選抜","kokkoritsu":"国公立大学の総合型選抜・推薦 一覧","kyotsu-nashi":"共通テストなしの国公立 総合型・推薦","mensetsu-dake":"当日の試験が面接だけの総合型選抜","shoronbun-nashi":"小論文なしの総合型選抜","kanto":"関東の総合型選抜 大学一覧","kansai":"関西の総合型選抜 大学一覧","chubu":"東海・中部の総合型選抜 大学一覧","chiho":"北海道・東北・中国・四国・九州の総合型選抜","joshidai":"女子大の総合型選抜 一覧","gakubu-kango":"看護学部の総合型選抜がある大学","gakubu-shinri":"心理学部の総合型選抜がある大学","gakubu-kyoiku":"教育学部の総合型選抜がある大学","gakubu-hou":"法学部の総合型選抜がある大学","gakubu-keizai":"経済学部の総合型選抜がある大学","gakubu-keiei":"経営学部・商学部の総合型選抜がある大学","gakubu-bun":"文学部の総合型選抜がある大学","gakubu-kokusai":"国際系の学部の総合型選抜がある大学","gakubu-gaikokugo":"外国語・英語系の学部の総合型選抜がある大学","gakubu-shakai":"社会学部の総合型選抜がある大学","gakubu-fukushi":"福祉系の学部の総合型選抜がある大学","gakubu-media":"メディア系の学部の総合型選抜がある大学","gakubu-ds":"情報・データサイエンス系の学部の総合型選抜がある大学","gakubu-riko":"理工・工学系の学部の総合型選抜がある大学","gakubu-kenchiku":"建築系の学部・学科の総合型選抜がある大学","gakubu-nogaku":"農学・生命科学系の学部の総合型選抜がある大学","gakubu-yakugaku":"薬学部の総合型選抜がある大学","gakubu-eiyo":"栄養・食物系の学部の総合型選抜がある大学","gakubu-sports":"スポーツ系の学部の総合型選抜がある大学","gakubu-design":"デザイン・芸術系の学部の総合型選抜がある大学","gakubu-kankyo":"環境系の学部の総合型選抜がある大学","gakubu-seisaku":"総合政策・政策系の学部の総合型選抜がある大学"};
  function pg(p){var k=(p.match(/^\/joken\/([\w-]+)$/)||[])[1];return by[p]||(k&&JK[k]?{t:JK[k],m:'一覧',c:'giho',th:'joken-'+k}:null);}
  var FAC=NZ.filter(function(x){return x.c==='gakubu'&&x.p!=='/shindan'&&x.p!=='/gakubu/hayari'&&x.p!=='/gakubu/mezurashii';});
  var seen=Array.isArray(window.NZ_SEEN)?NZ_SEEN:[];
  [].forEach.call(document.querySelectorAll('[data-line]'),function(a){a.href=NZ_LINE;a.target='_blank';a.rel='noopener';});
  function cover(p){var it=pg(p);return F[p]?'/og/cover/'+F[p][0]+'.jpg':'/og/'+(it.c==='gakubu'?'cover/':'thumb/')+it.th+'.jpg';}
  function head(p){if(F[p])return F[p][1];var it=pg(p);return it.c==='gakubu'?'<span class="wb">'+it.t.split(' ')[0]+'って</span><span class="wb">何するところ？</span>':it.t;}
  function meta(p){var it=by[p],r=POP.indexOf(p);return '<span class="mt">'+(r>=0?'<b>いま'+(r+1)+'位</b>・':'')+NZ_CAT[it.c]+'・'+it.m+(seen.indexOf(p)>=0?'<span class="rd">読んだ</span>':'')+'</span>';}
  // 新着：赤いNEWバッジはやめ、いちばん新しい3本（公開から5日以内）だけ小さく「新着」（日付は下の NW の棚と同じ）
  function isNew(p){if(typeof NW==='undefined'||!NW)return false;for(var k=0;k<3&&k<NW.length;k++)if(NW[k][0]===p){return (Date.now()-new Date(NW[k][1]).getTime())<5*864e5;}return false;}
  function item(p,small,i){var nw=isNew(p)?'<span class="nw2">新着</span>':'';
    var img='<img src="'+cover(p)+'" alt="" width="960" height="504" loading="'+(i<2&&/^\/kiji/.test(location.pathname)?'eager':'lazy')+'">';
    return small?'<a class="fi sm" href="'+p+'">'+img+'<span><span class="hl">'+nw+head(p)+'</span>'+meta(p)+'</span></a>'
                :'<a class="fi" href="'+p+'">'+img+'<span class="hl">'+nw+head(p)+'</span>'+(by[p]&&by[p].h&&!/^\/kiji/.test(location.pathname)?'<span class="ds">'+by[p].h+'</span>':'')+meta(p)+'</a>';}

  // ホーム：人気1位を大きく、続いて新着、人気の残り
  var NEWS=Object.keys(F).filter(function(p){return F[p][2];});
  function rank(list){var h=rkHtml(list);document.getElementById('rank').innerHTML=rkHtml(list.slice(0,3));var pr=document.getElementById('pprk');if(pr)pr.innerHTML=h;}
  function rkHtml(list){return list.filter(pg).slice(0,5).map(function(p,i){return '<a href="'+p+'"><span class="n">'+(i+1)+'</span><img src="'+cover(p)+'" alt="" width="960" height="504" loading="lazy"><span><b>'+head(p)+'</b><small>'+NZ_CAT[pg(p).c]+'・'+pg(p).m+(seen.indexOf(p)>=0?'・読んだ':'')+'</small></span></a>';}).join('');}
  rank(POP);
  // 直近7日の実数で並べ替え（取れなければ上の並びのまま、5本に足りなければ上の並びで埋める）
  if(window.fetch)fetch('/api/popular').then(function(r){return r.ok?r.json():null;}).then(function(d){if(!d||!d.paths)return;var l=d.paths.filter(function(p){return pg(p)&&p!=='/shindan'&&p!=='/hondana/';});if(l.length){POP=l.concat(POP.filter(function(p){return l.indexOf(p)<0;})).slice(0,5);rank(POP);if((PPB&&PPB.parentNode&&cur==='all')||cur==='column')render();fillFukameru();}}).catch(function(){});
  try{var L=JSON.parse(localStorage.getItem('nz_last')||'null');
    if(L&&by[L.p]&&L.d>=10&&L.d<90){var c=document.getElementById('cont');c.innerHTML='<h2>前回の続きから<small>'+L.d+'%まで読みました</small></h2>'+item(L.p,true,9);c.hidden=false;}}catch(e){}

  // 記事：上の「ゼロから時事」の棚（見出しで /jiji/、表紙カードを横に並べる。新しい時事はここの先頭に足す）
  var JJ=[['/jiji/kodomo','2026/12/07'],['/jiji/gender','2026/12/06'],['/jiji/jinko','2026/12/06'],['/jiji/kiko','2026/12/03'],['/jiji/sensou','2026/11/29'],['/jiji/ai','2026/11/26']];
  var jrow=document.getElementById('jrow');
  if(jrow)jrow.innerHTML=JJ.filter(function(j){return by[j[0]];}).map(function(j){var p=j[0];return '<a class="nt-c" href="'+p+'"><img src="'+cover(p)+'" alt="" width="960" height="504" loading="lazy"><b>'+head(p).replace(/^時事解説「(.*)」$/,'$1')+'</b><small>'+by[p].m+'・'+j[1]+(seen.indexOf(p)>=0?'・読んだ':'')+'</small></a>';}).join('')+'<a class="nt-c nt-more" href="/jiji/"><span>時事解説を<br>すべて見る</span></a>';
  // 記事：「新着記事」の棚（トップのカタログ catalog.js に載った日＝公開日。新しい記事はここの先頭に足す）
  var NW=[['/bairitsu-ugoki','2026/12/31'],['/anaba','2026/12/31'],['/column/shisei','2026/12/30'],['/radio','2026/12/30'],['/shoronbun','2026/12/28'],['/shoronbun-genkou','2026/12/28'],['/shoronbun-kango','2026/12/28'],['/keio-shoronbun','2026/12/28'],['/column/toi','2026/12/28'],['/column/sabetsu','2026/12/27'],['/kokuritsu-suisen-hyotei','2026/12/25'],['/column/fashion','2026/12/24'],['/gakubu/mezurashii','2026/12/24'],['/nanido','2026/12/24'],['/tsushinsei','2026/12/24'],['/kosotsu-nintei','2026/12/24'],['/kikokusei','2026/12/24'],['/hennyu','2026/12/24'],['/eigo-shikaku','2026/12/24'],['/jisseki-sheet','2026/12/24'],['/heigan-plan','2026/12/24'],['/shoronbun-kakomon','2026/12/24'],['/shoronbun-odai','2026/12/24'],['/koubo','2026/12/23'],['/gokui/presentation','2026/12/24'],['/hyotei-keisan','2026/12/23'],['/nittei','2026/12/23'],['/shakaijin','2026/12/23'],['/jittai','2026/12/23'],['/henko-2028','2026/12/22'],['/toyo-2028','2026/12/22'],['/kobe-shi-2028','2026/12/22'],['/giho/syllabus','2026/12/22'],['/column/kenchikuka','2026/12/22'],['/kou2-jisseki','2026/12/21'],['/giho/ronbun','2026/12/20'],['/gakubu/hayari','2026/12/20'],['/giho/benkyo','2026/12/17'],['/happyo','2026/12/17'],['/kokuritsu-suisen-bairitsu','2026/12/17'],['/joken/','2026/12/17'],['/merit-demerit','2026/12/17'],['/katsudo-hokokusho','2026/12/17'],['/entry-sheet','2026/12/17'],['/madamaniau','2026/12/17'],['/column/singularity','2026/12/16'],['/shutsugan','2026/12/16'],['/shiboko','2026/12/16'],['/opencampus','2026/12/16'],['/admission-policy','2026/12/16'],['/sports-suisen','2026/12/16'],['/ukariyasui','2026/12/15'],['/kyotsu-suisen','2026/12/15'],['/column/handotai','2026/12/13'],['/column/doubutsu','2026/12/13'],['/column/seiyo','2026/12/12'],['/column/kpop','2026/12/12'],['/ochitara','2026/12/11'],['/bairitsu','2026/12/11'],['/jisseki-nashi','2026/12/11'],['/ryoho','2026/12/11'],['/eiken','2026/12/11'],['/heigan','2026/12/11'],['/hyotei-nashi','2026/12/11'],['/giho/gd','2026/12/11'],['/column/sumaho','2026/12/11'],['/column/sf','2026/12/10'],['/column/shigoto','2026/12/10'],['/column/art','2026/12/10'],['/column/russia','2026/12/10'],['/jiji/senkyo','2026/12/10'],['/column/hattatsu','2026/12/10'],['/column/libertarian','2026/12/10'],['/gakubu/shingaku','2026/12/10'],['/column/hiphop','2026/12/09'],['/column/juku','2026/12/09'],['/gakubu/gaikokugo','2026/12/09'],['/gakubu/seiji','2026/12/09'],['/gakubu/seisaku','2026/12/09'],['/gakubu/media','2026/12/09'],['/gakubu/kankyo','2026/12/09'],['/gakubu/eiyo','2026/12/09'],['/gakubu/sports','2026/12/09'],['/gakubu/riko','2026/12/09'],['/gakubu/nogaku','2026/12/09'],['/gakubu/bun','2026/12/09'],['/gakubu/kanko','2026/12/09'],['/gakubu/design','2026/12/08'],['/gakubu/hoiku','2026/12/07'],['/gakubu/yakugaku','2026/12/07'],['/jiji/kodomo','2026/12/07'],['/jiji/gender','2026/12/06'],['/jiji/jinko','2026/12/06'],['/column/ai','2026/12/06']];
  var nrow=document.getElementById('nrow');
  if(nrow)nrow.innerHTML=NW.filter(function(j){return by[j[0]];}).map(function(j){var p=j[0];return '<a class="js-c" href="'+p+'"><img src="'+cover(p)+'" alt="" width="960" height="504" loading="lazy"><b>'+head(p)+'</b><small>'+NZ_CAT[by[p].c]+'・'+j[1]+(seen.indexOf(p)>=0?'・読んだ':'')+'</small></a>';}).join('');
  // 教養の扉の「新着」の棚：NW から教養の扉の記事だけを新しい順に8本。人気ランキングに出ている記事は出さない（一覧には残る）
  function newCols(){return NW.map(function(j){return j[0];}).filter(function(p){return by[p]&&by[p].c==='column'&&p!=='/calendar'&&POP.indexOf(p)<0;}).slice(0,8);}
  function newColShelf(ps,id){var d={};NW.forEach(function(j){d[j[0]]=j[1];});
    return '<section class="js-shelf kn-shelf" aria-labelledby="'+id+'"><div class="js-hd"><span><b id="'+id+'">新着</b><small>教養の扉の新しい記事を、公開した順に</small></span></div><div class="js-row">'+
      ps.map(function(p){return '<a class="js-c" href="'+p+'"><img src="'+cover(p)+'" alt="" width="960" height="504" loading="lazy"><b>'+head(p)+'</b><small>'+d[p]+(seen.indexOf(p)>=0?'・読んだ':'')+'</small></a>';}).join('')+'</div></section>';}
  // ホーム（2026-12-09 周遊の作り直し）：目的から読む・今日の言葉・学部・志望校・新着を、中身が見える横の棚で
  var DG={};[].forEach.call(document.querySelectorAll('#dgl a'),function(a){var im=a.querySelector('img'),hl=a.querySelector('.hl');var mt=a.querySelector('.mt');DG[a.getAttribute('href')]=[im?im.getAttribute('src'):'',hl?hl.textContent:'',mt?mt.textContent.replace(/^まずはここから・/,''):'大学別'];});
  function hc(p,sub){var img,t,m;
    if(by[p]){img=cover(p);t=p==='/shindan'?by[p].t:head(p);m=sub||(NZ_CAT[by[p].c]+'・'+by[p].m);}
    else if(DG[p]){img=DG[p][0];t=DG[p][1];m=sub||DG[p][2];}else return '';
    return '<a class="hs-c" href="'+p+'"><img src="'+img+'" alt="" width="960" height="504" loading="lazy"><b>'+t+'</b><small>'+m+(seen.indexOf(p)>=0?'・読んだ':'')+'</small></a>';}
  // 01 診断：1問目をその場で（押すと /shindan?q1=番号 で2問目から続く。問いは shindan.html の Q[0] と同じ）
  var HQ1=['ニュースで、つい手が止まるのは？',['物価が上がった、円安が進んだ','新しいお店やサービスが、急に流行っている','事件の裁判。「なぜやったのか」も気になる','海外の選挙や戦争']];
  var hq=document.getElementById('hq1');
  if(hq){hq.textContent=HQ1[0];document.getElementById('hq1o').innerHTML=HQ1[1].map(function(o,i){return '<li><a href="/shindan?q1='+i+'"><span class="k">'+'abcd'[i]+'</span><span>'+o+'</span></a></li>';}).join('');}
  // 教養の扉・学部別のタイル：表紙を「物」として扇に重ねる
  function fan(ps){return ps.filter(function(p){return by[p];}).map(function(p,i){return '<a href="'+p+'" style="--i:'+i+'"><img src="'+cover(p)+'" alt="'+by[p].t+'" width="960" height="504" loading="lazy"></a>';}).join('');}
  var hcol=document.getElementById('hcol');if(hcol)hcol.innerHTML=fan(['/column/shisei','/column/toi','/column/sabetsu']);
  var hfac=document.getElementById('hfac');if(hfac)hfac.innerHTML=fan(['/gakubu/hou','/gakubu/keizai','/gakubu/shinri']);
  var hfn=document.getElementById('hfacn');if(hfn)hfn.innerHTML=FAC.map(function(x){return '<a href="'+x.p+'">'+x.t.split(' ')[0].replace(/学部$/,'')+'</a>';}).join('')+'<a class="all" href="/gakubu/">すべて →</a>';
  // 「いま読まれている記事」の見出しの横：サイトの記事の総数（2026-12-10 RYO）。手で書かず、記事を足すと自動で増える。
  // 数えるもの＝catalog.js の記事（極意・考具・時事・教養の扉・学部。診断と手引きの本棚は除く）＋大学別・入試の基本のページ（index.html の #dgl。学部一覧の入口は除く）
  var hcnt=document.getElementById('hcnt');
  if(hcnt){var cp={};NZ.forEach(function(x){if(x.c!=='tebiki'&&x.p!=='/shindan')cp[x.p]=1;});Object.keys(DG).forEach(function(p){if(p!=='/gakubu/')cp[p]=1;});
    var cn=Object.keys(cp).length;
    // 表現は RYO が B案＋「続々更新中」に決定（2026-12-11）
    hcnt.innerHTML='<i><b>'+cn+'</b>記事</i><span>ぜんぶ無料。</span><span class="up">続々更新中</span>';hcnt.hidden=false;}
  // 見た目の案（?look=b で紙面の案）
  if(/[?&]look=b/.test(location.search))document.body.classList.add('look-b');
  var hdai=document.getElementById('hdai');
  if(hdai)hdai.innerHTML=Object.keys(DG).filter(function(p){return /^\/(daigaku|sfc)/.test(p);}).map(function(p){return hc(p,DG[p][2].replace(/^大学別・/,''));}).join('');
  // 今日の言葉：辞典（重要度3の言葉）から日替わりで1語。「もう1語」で引き直せる
  var hw=document.getElementById('hwb'),hwi=-1,hwT=0;
  function hwDraw(i){var w=KW[i],g=(window.KG&&KG[w[2]])?KG[w[2]][1]:'';hwi=i;
    var rel=(w[4]||[]).slice(0,4).filter(function(j){return KW[j];}).map(function(j){return '<a href="/kw/t/'+(j+1)+'">'+KW[j][0]+'</a>';}).join('');
    hw.innerHTML='<a class="hw-w" href="/kw/t/'+(i+1)+'"><span class="hw-g">'+g+'</span><b><mark>'+w[0]+'</mark></b><span class="hw-d">'+w[3]+'</span></a>'+
      (rel?'<p class="hw-r"><span>つながる言葉</span>'+rel+'</p>':'')+'<div class="hw-b"><button type="button" id="hwn">もう1語</button><a href="/fukameru" data-tab-link="jiten">1007語のマップへ　→</a></div>';
    document.getElementById('hwn').addEventListener('click',function(){var c=[];KW.forEach(function(x,j){if(x[1]===3&&j!==hwi)c.push(j);});hwDraw(c[Math.floor(Math.random()*c.length)]);});}
  function hwInit(){if(!window.KW||!KW.length)return false;var c=[];KW.forEach(function(x,j){if(x[1]===3)c.push(j);});
    var d=Math.floor((Date.now()+9*36e5)/864e5),dt=new Date(d*864e5);document.getElementById('hwd').textContent=(dt.getUTCMonth()+1)+'月'+dt.getUTCDate()+'日の1語・総合型選抜キーワードマップより';
    hwDraw(c[d%c.length]);return true;}
  if(hw){var hwStart=function(){loadKw();if(hwT)return;hwT=setInterval(function(){if(hwInit()){clearInterval(hwT);}},200);};
    if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){if(es.some(function(e){return e.isIntersecting;})){io.disconnect();hwStart();}},{rootMargin:'600px 0px'});io.observe(hw);}else setTimeout(hwStart,0);}
  // 記事：1列の大きな表紙のフィード＋絞り込み
  // 近日公開の予告（押せないカード）
  var SOON=[['gokui','小論文の極意','段落の組み立て方、時間内に書き切る練習、学部ごとの頻出テーマ'],['gokui','面接の極意','想定質問と答えの軸、深掘り質問への返し方、オンライン面接の注意点']];
  var C=[['all','すべて'],['gokui','極意'],['giho','考具'],['jiji','時事'],['column','教養の扉'],['daigaku','大学別']],cur='all';
  var chips=document.getElementById('chips'),feed=document.getElementById('feed');
  chips.innerHTML=C.map(function(c){return '<button data-c="'+c[0]+'">'+c[1]+'</button>';}).join('');
  function render(){[].forEach.call(chips.children,function(b){b.classList.toggle('on',b.getAttribute('data-c')===cur);});
    var ctr=function(){var on=chips.querySelector('.on');if(on&&chips.scrollWidth>chips.clientWidth)chips.scrollLeft=Math.max(0,on.offsetLeft-(chips.clientWidth-on.offsetWidth)/2);};ctr();setTimeout(ctr,60);
    var jb=document.getElementById('jb');if(jb){jb.hidden=true;if(jb.parentNode)jb.parentNode.removeChild(jb);}window.NZ_JB=window.NZ_JB||jb;
    var nb=document.getElementById('nb');if(nb){nb.hidden=true;if(nb.parentNode)nb.parentNode.removeChild(nb);}window.NZ_NB=window.NZ_NB||nb;
    if(cur==='note'){renderNote();return;}
    // 大学別：柱のページ2つと /daigaku/ の各ページ（中身は index.html の #dgl。entry.py が書く）
    if(cur==='daigaku'){var dl=document.getElementById('dgl');feed.innerHTML=dl?dl.innerHTML:'';return;}
    // 先頭に固定する記事（すべて・各カテゴリの一覧で、この順で上に出る）
    var PIN=['/gokui/shibou','/calendar'],ok=function(p){return cur==='all'?by[p].c!=='jiji':by[p].c===cur;};var LIST=PIN.filter(function(p){return by[p]&&F[p]&&ok(p);}).concat(Object.keys(F).filter(function(p){return PIN.indexOf(p)<0&&ok(p);}))
    // 「すべて」では、上の人気ランキングに出ている記事を一覧から外す（固定の記事も。2026-12-10 RYO「ランキングとかぶってるので」）
    if(cur==='all')LIST=LIST.filter(function(p){return POP.indexOf(p)<0;});
    // 「教養の扉」では、新着の棚に出した記事を下の一覧から外す（棚は固定のカレンダーのすぐ下）
    var KN=cur==='column'?newCols():[];LIST=LIST.filter(function(p){return KN.indexOf(p)<0;});
    feed.innerHTML=(cur==='jiji'?'<a class="js-top" href="/jiji/">時事解説のまとめページへ<span>なんのための時事か・語り方の3つの作法 →</span></a>':'')+LIST.map(function(p,i){return item(p,false,i);}).join('')+SOON.filter(function(x){return cur==='all'||x[0]===cur;}).map(function(x){return '<div class="fi soon" aria-disabled="true"><span class="sc"><i>COMING SOON</i><b>'+x[1]+'</b></span><span class="hl"><span class="nw sn">近日公開</span>'+x[1]+'</span><span class="mt">'+NZ_CAT[x[0]]+'・'+x[2]+'</span></div>';}).join('');
    if(KN.length){var k1=feed.querySelector('.fi');if(k1)k1.insertAdjacentHTML('afterend',newColShelf(KN,'knsh'));}
    var J=window.NZ_JB;if(J&&cur==='all'){var cs=feed.querySelectorAll('.fi');var at=cs[3]||null;feed.insertBefore(J,at);J.hidden=false;}
    // 新着記事の棚は、時事の棚からさらに記事3本あと（7本目の前）。最初の画面と時事の棚の位置は変えない
    var N=window.NZ_NB;if(N&&cur==='all'){var cs2=feed.querySelectorAll('.fi');var at2=cs2[6]||null;feed.insertBefore(N,at2);N.hidden=false;}
    // note：チップではなく、一覧のいちばん下の黒い棚（最初の画面は自サイトの記事を優先。2026-12-10 RYOの指示で先頭から移動）
    if(cur==='all'){noteShelf();colShelf();popShelf();}}
  // 記事タブのいちばん上：自サイトの「人気・特集記事」（ホームの「いま読まれている記事」と同じ順。2026-12-10 RYOの指示で最優先に）
  var PPB=null;
  function popShelf(){
    if(!PPB){PPB=document.createElement('section');PPB.className='pp-sec';PPB.setAttribute('aria-labelledby','ppsh');
      PPB.innerHTML='<h2 id="ppsh"><mark>人気ランキング</mark><small>いま、いちばん読まれている記事 TOP5</small></h2><div class="rk2" id="pprk">'+rkHtml(POP)+'</div>';}
    feed.insertBefore(PPB,feed.firstChild);}
  // 教養の扉：記事タブのいちばん上に、ホームの教養の扉タイルと同じ色の面で横に並べる（2026-12-10 RYOの指示）
  var CLB=null;
  function colShelf(){
    if(!CLB){var ps=NW.map(function(j){return j[0];}).filter(function(p){return by[p]&&by[p].c==='column';});
      NZ.forEach(function(x){if(x.c==='column'&&ps.indexOf(x.p)<0)ps.push(x.p);});
      CLB=document.createElement('section');CLB.className='tile c3 cl-shelf';CLB.setAttribute('aria-labelledby','clsh');
      CLB.innerHTML='<a class="cl-hd" href="/kiji?c=column" data-tab-link="column"><p class="t-k">教養の扉</p><h2 id="clsh">受験の外側から、<br>考える力を。</h2><p class="t-s">面接の「その先」で効いてくる読み物。</p></a>'+
        '<div class="nt-row">'+ps.slice(0,8).map(function(p,i){return '<a class="nt-c" href="'+p+'"><img src="'+cover(p)+'" alt="" width="960" height="504" loading="'+(i<2?'eager':'lazy')+'"><b>'+esc(by[p].t)+'</b><small>'+esc(by[p].m||'')+(seen.indexOf(p)>=0?'・読んだ':'')+'</small></a>';}).join('')+
        '<a class="nt-c nt-more" href="/kiji?c=column" data-tab-link="column"><span>教養の扉を<br>すべて見る</span></a></div>';}
    feed.insertBefore(CLB,feed.firstChild);}
  // note：運営者のnoteの記事（/api/note がRSSから返す。押すとnoteが開く）
  var NOTE=null,NOTE_URL='https://note.com/sougougataao';
  function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function renderNote(){
    if(NOTE===null){feed.innerHTML='<p class="lead2p" style="padding:20px 0">noteの記事を読み込んでいます…</p>';
      fetch('/api/note').then(function(r){return r.ok?r.json():{items:[]};}).catch(function(){return {items:[]};}).then(function(d){NOTE=d.items||[];if(cur==='note')renderNote();});return;}
    var h=NOTE.map(function(n,i){return '<a class="fi" href="'+esc(n.l)+'" target="_blank" rel="noopener">'+(n.th?'<img src="'+esc(n.th)+'" alt="" width="1280" height="670" loading="'+(i<2?'eager':'lazy')+'" referrerpolicy="no-referrer">':'')+'<span class="hl">'+esc(n.t)+'</span><span class="mt">note'+(n.d?'・'+n.d.replace(/-/g,'.'):'')+'・noteで読む ↗</span></a>';}).join('');
    feed.innerHTML=(h||'<p class="lead2p" style="padding:16px 0 0">いまnoteの記事を読み込めませんでした。下のボタンから、noteで直接読めます。</p>')+'<a class="bigbtn" href="'+NOTE_URL+'" target="_blank" rel="noopener" style="margin:16px 0">noteをすべて見る ↗</a>';}
  var NTB=null;
  function noteShelf(){
    if(!NTB){NTB=document.createElement('section');NTB.className='nt-shelf';NTB.setAttribute('aria-labelledby','ntsh');
      NTB.innerHTML='<a class="nt-hd" href="'+NOTE_URL+'" target="_blank" rel="noopener"><span class="nt-lg" id="ntsh">note</span><span class="nt-tx"><b>運営者のnote</b><small>志望理由書・面接・総合型選抜のこと、ここでも書いています</small></span><span class="nt-go">フォロー ↗</span></a><div class="nt-row" id="ntrow"><span class="nt-ld">noteの新着を読み込んでいます…</span></div>';}
    feed.appendChild(NTB);
    if(NOTE===null){if(!noteShelf.f){noteShelf.f=1;fetch('/api/note').then(function(r){return r.ok?r.json():{items:[]};}).catch(function(){return {items:[]};}).then(function(d){NOTE=d.items||[];fillNote();});}}else fillNote();}
  function fillNote(){var row=NTB&&NTB.querySelector('#ntrow');if(!row)return;
    if(!NOTE.length){row.innerHTML='<a class="nt-c nt-more" href="'+NOTE_URL+'" target="_blank" rel="noopener"><span>noteで<br>記事を読む ↗</span></a>';return;}
    row.innerHTML=NOTE.slice(0,8).map(function(n){return '<a class="nt-c" href="'+esc(n.l)+'" target="_blank" rel="noopener">'+(n.th?'<img src="'+esc(n.th)+'" alt="" width="1280" height="670" loading="lazy" referrerpolicy="no-referrer">':'<span class="nt-ph">note</span>')+'<b>'+esc(n.t)+'</b><small>'+(n.d?n.d.replace(/-/g,'.')+'・':'')+'noteで読む ↗</small></a>';}).join('')+'<a class="nt-c nt-more" href="'+NOTE_URL+'" target="_blank" rel="noopener"><span>noteを<br>すべて見る ↗</span></a>';}
  chips.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;cur=b.getAttribute('data-c');render();scrollTo(0,0);});
  render();

  // 学部
  var fh=FAC.map(function(f){return '<a href="'+f.p+'"><img src="/og/cover/'+f.th+'.jpg" alt="" width="960" height="504" loading="lazy"><b>'+f.t+'</b><small>'+f.m+(seen.indexOf(f.p)>=0?'・読んだ':'')+'</small></a>';}).join('');
  // 準備中の学部（押せないカード。表紙をぼかして見せる。公開したら NZ に足して、ここから外す）
  var FSOON=[];
  var fs=FSOON.map(function(f,i){return '<div class="fsoon" aria-disabled="true" style="--d:'+(i*0.7).toFixed(1)+'s"><span class="fv"><img src="/og/cover/soon/'+f[0]+'.jpg" alt="" width="960" height="504" loading="lazy"><span class="fveil" aria-hidden="true"><i>COMING SOON</i><em>準備中</em></span></span><b>'+f[1]+'</b><small><span class="fsn">近日公開</span></small></div>';}).join('')
    +'<a class="fsoon-end" href="/shindan"><i>NEXT</i><b>あなたの学部は、どれ？</b><span>16問で、25の学部系統から向いている学部がわかります</span><u>学部診断へ →</u></a>';
  // 学部タブ：最初の FOLD 枚だけ見せて、残りは折りたたむ（下に辞典を置くため）
  var FOLD=8;
  // 学部診断をした人には、その人の1〜3位の学部を先頭に（shindan.html が nz_shindan に覚える。2026-12-11 RYO「全部やって」）
  var SD=[];try{SD=JSON.parse(localStorage.getItem('nz_shindan')||'[]')||[];}catch(e){}
  var FA=FAC.slice();if(SD.length){FA.sort(function(a,b){var x=SD.indexOf(a.p),y=SD.indexOf(b.p);return (x<0?99:x)-(y<0?99:y);});}
  var fg=FA.map(function(f){var r=seen.indexOf(f.p)>=0,sd=SD.indexOf(f.p);return '<a href="'+f.p+'"><img src="/og/cover/'+f.th+'.jpg" alt="" width="960" height="504" loading="lazy"><b>'+f.t+'</b><small>'+(sd>=0?'診断'+(sd+1)+'位・':'')+f.m+(r?'・読んだ':'')+'</small></a>';}).join('');
  var fac=document.getElementById('fac');fac.innerHTML=fg+fs;fac.classList.add('fold');document.getElementById('fac2').innerHTML=fh;
  var rest=FA.slice(FOLD),fb=document.getElementById('ffold');
  if(fb){var lab='<span class="ff-th">'+rest.slice(0,3).map(function(f){return '<img src="/og/cover/'+f.th+'.jpg" alt="" width="960" height="504" loading="lazy">';}).join('')+'</span><span class="ff-t"><b>あと'+rest.length+'学部を見る</b><small>'+rest.map(function(f){return f.t.split(' ')[0].replace(/学部$/,'');}).slice(0,3).join('・')+' など'+(FSOON.length?'＋準備中'+FSOON.length+'学部':'')+'</small></span><span class="ff-a" aria-hidden="true">▼</span>';
    fb.innerHTML=lab;fb.setAttribute('aria-expanded','false');
    fb.addEventListener('click',function(){var open=fac.classList.toggle('fold')===false;fb.setAttribute('aria-expanded',open?'true':'false');fb.classList.toggle('open',open);
      fb.innerHTML=open?'<span class="ff-t">学部の一覧をたたむ</span><span class="ff-a" aria-hidden="true">▲</span>':lab;
      if(!open){var t=fac.getBoundingClientRect().top+scrollY-90;scrollTo({top:t,behavior:'smooth'});}});}
  // 公開数：大きな明朝の見出し「14学部、公開中。」＋最新の学部への1行（FNEW の先頭。学部を公開したら先頭に足す）
  var fl=document.getElementById('facn'),FNEW=['/gakubu/shingaku','/gakubu/gaikokugo','/gakubu/seiji','/gakubu/seisaku','/gakubu/media','/gakubu/kankyo','/gakubu/eiyo','/gakubu/sports','/gakubu/riko','/gakubu/nogaku','/gakubu/bun','/gakubu/kanko','/gakubu/design','/gakubu/hoiku','/gakubu/yakugaku'].map(function(p){return by[p];}).filter(Boolean);
  var ARW='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg>';
  if(fl){var nw=FNEW[0];fl.className='facn vc';fl.innerHTML='<span class="fn-big">学部ごとのページ<br><small style="font-size:.55em">いま'+FAC.length+'学部</small></span>'+(FSOON.length?'<span class="fn-sub">ぼかしてある'+FSOON.length+'学部も、準備しています。</span>':'<span class="fn-sub">学部診断の25タイプ、すべてそろいました。</span>')+(nw?'<a class="fn-new" href="'+nw.p+'">最新：'+nw.t+ARW+'</a>':'');}


  // 段階のタブ（知る・書く・話す・深める）：中身の一覧。知るは入試の基本のページ（#dgl）と catalog の記事から
  var fillFukameru=function(){};
  (function(){
    var SH=['/sogo','/suisen','/shiteiko','/koubo','/tsushinsei','/kosotsu-nintei','/kikokusei','/hennyu','/calendar','/nittei','/heigan-plan','/shiboko','/shutsugan','/opencampus','/admission-policy','/sports-suisen','/joken/','/bairitsu','/nanido','/anaba','/bairitsu-ugoki','/jittai','/ukariyasui','/kyotsu-suisen','/hyotei-keisan','/eigo-shikaku','/eigo-shikaku','/hyotei-nashi','/heigan','/eiken','/ryoho','/jisseki-nashi','/kou2-jisseki','/ochitara','/madamaniau','/merit-demerit','/katsudo-hokokusho','/entry-sheet','/happyo','/kokuritsu-suisen-hyotei','/kokuritsu-suisen-bairitsu','/henko-2028','/toyo-2028','/kobe-shi-2028'];
    function fill(id,ps){var el=document.getElementById(id);if(!el)return;el.classList.add('rh');el.innerHTML=ps.map(function(p,i){if(by[p])return item(p,i%7!==0,i);var d=DG[p];if(!d)return '';var im='<img src="'+d[0]+'" alt="" width="960" height="504" loading="lazy">',tx='<span class="hl">'+d[1]+'</span><span class="mt">'+d[2]+'</span>';return i%7!==0?'<a class="fi sm" href="'+p+'">'+im+'<span>'+tx+'</span></a>':'<a class="fi" href="'+p+'">'+im+tx+'</a>';}).join('');}
    fill('sf-shiru',SH);
    fill('sf-kaku',['/gokui/shibou','/gokui/presentation'].concat(NZ.filter(function(x){return x.c==='giho'&&SH.indexOf(x.p)<0;}).map(function(x){return x.p;})));
    // 教養の扉のタブ：一覧の上に新着の棚。棚に出した記事は一覧から外す（ランキングが届いたら描き直す）
    fillFukameru=function(){var el=document.getElementById('sf-fukameru');if(!el)return;var ps=newCols(),o=el.previousElementSibling;if(o)o.parentNode.removeChild(o);
      if(ps.length)el.insertAdjacentHTML('beforebegin',newColShelf(ps,'knsh2'));
      fill('sf-fukameru',NZ.filter(function(x){return x.c==='column'&&x.p!=='/calendar'&&ps.indexOf(x.p)<0;}).map(function(x){return x.p;}));};
    fillFukameru();
  })();
  // タブの切り替え（タブごとに普通のURL：/kiji /asobu /tokuten /shindan-annai。戻るボタンで前のタブへ）
  var SCR='';
  var tabs=['home','shiru','gakubu','kaku','fukameru','tokuten','read','shindan'];
  var PATH={home:'/',shiru:'/shiru',gakubu:'/erabu',kaku:'/kaku',fukameru:'/fukameru',read:'/kiji',tokuten:'/tokuten',shindan:'/shindan-annai'};
  var AL={top:'home',profile:'home',gokui:'read',jiji:'read',news:'read',soudan:'tokuten',asobu:'gakubu',erabu:'gakubu',jiten:'fukameru',kiji:'read',giho:'read',column:'read',daigaku:'read','shindan-annai':'shindan'};
  // キーワードマップ（143KB）は「教養の扉」タブを開いたとき（またはページを読み終えて少したってから）に読む
  var kwL=false;function loadKw(){if(kwL)return;kwL=true;['/kw/data.js?v=4','/kw/cols.js?v=62ss','/kw/dict.js?v=17'].forEach(function(u){var e=document.createElement('script');e.src=u;e.async=false;document.body.appendChild(e);});}
  addEventListener('load',function(){setTimeout(loadKw,4000);});
  function go(t,push){var o=t,chip={gokui:'gokui',jiji:'jiji',giho:'giho',column:'column',daigaku:'daigaku'}[t];if(AL[t])t=AL[t];if(tabs.indexOf(t)<0)t='home';if(chip&&cur!==chip){cur=chip;render();}var title='';
    [].forEach.call(document.querySelectorAll('.pane'),function(p){var on=p.getAttribute('data-tab')===t;p.classList.toggle('on',on);if(on)title=p.getAttribute('data-title');});
    [].forEach.call(document.querySelectorAll('.tabbar button'),function(b){var on=b.getAttribute('data-tab')===t;b.classList.toggle('on',on);b.setAttribute('aria-current',on?'page':'false');});
    document.getElementById('tbt').textContent=title;if(t==='fukameru')loadKw();document.body.classList.toggle('on-home',t==='home');
    var u=o==='profile'?'/#profile':PATH[t]+(chip?'?c='+chip:'');
    if(push)history.pushState(null,'',u);else if(push===0)history.replaceState(null,'',u+(t==='gakubu'||t==='fukameru'?location.search:''));
    document.title=TT[t]?TT[t]+'｜年内入試攻略まるごとゼミ':HT;var cl=document.querySelector('link[rel=canonical]');if(cl)cl.href='https://nennainyushi.com'+PATH[t];
    scrollTo(0,0);if(SCR){var sx=SCR;SCR='';var sn=0;setTimeout(function f(){var x=document.querySelector(sx);if(x&&x.offsetHeight){x.scrollIntoView({behavior:'smooth',block:'start'});return;}if(++sn<40)setTimeout(f,100);},80);}
    if(o==='profile'){var pf=document.getElementById('profile');if(pf)setTimeout(function(){pf.scrollIntoView({behavior:'smooth',block:'start'});},60);}}
  // タブごとのページ名（functions/_middleware.js の TABS と同じにする）
  var TT={shiru:'はじめて（総合型選抜のしくみ・日程・倍率・時事）',gakubu:'学部選び（学部診断・〇〇学部って何するところ？・大学をさがす）',kaku:'攻略（志望理由書・面接・考具）',fukameru:'教養の扉（読み物・キーワードマップ）',read:'記事一覧（志望理由書・小論文・面接・時事・教養の扉）',tokuten:'7つの無料特典・相談（攻略の手引き・要約の極意・Zoom相談）',shindan:'診断（学部診断）'};
  var HT='年内入試攻略まるごとゼミ｜総合型選抜・学校推薦型選抜の対策を総合型選抜9年選手が解説';
  // 今のURLからタブを決める（古い /#gakubu などのリンクは、新しいURLに書きかえる）
  function fromUrl(first){var h=location.hash.slice(1),seg=location.pathname.replace(/\/+$/,'').split('/').pop()||'home',c=(location.search.match(/[?&]c=(gokui|giho|jiji|column|daigaku)/)||[])[1];
    if(seg==='index.html'||seg==='index')seg='home';
    if(h&&(tabs.indexOf(h)>=0||AL[h])){go(h,first?0:false);return;}
    if(/[?&]kw=/.test(location.search)&&(seg==='asobu'||seg==='erabu'||seg==='home'))seg='fukameru';go(c||seg,false);}
  document.getElementById('tabbar').addEventListener('click',function(e){var b=e.target.closest('button');if(b)go(b.getAttribute('data-tab'),true);});
  document.addEventListener('click',function(e){var a=e.target.closest('[data-tab-link]');if(!a)return;e.preventDefault();var h=(a.getAttribute('href')||'').split('#')[1];if(h)SCR='#'+h;go(a.getAttribute('data-tab-link'),true);});
  // 段階の入口カードの中の小さな一覧：/erabu#dgw のような同じページ内のタブへのリンクも、タブを切り替えて目当ての場所へ
  document.addEventListener('click',function(e){var a=e.target.closest('.st-ls a');if(!a)return;var m=(a.getAttribute('href')||'').match(/^\/(shiru|erabu|kaku|fukameru|tokuten)(?:#(.+))?$/);if(!m)return;e.preventDefault();if(m[2])SCR='#'+m[2];go(m[1],true);});
  // 特典の一覧から、同じタブの中の説明へ（タブは切り替えない）
  document.addEventListener('click',function(e){var a=e.target.closest('.tk-list a');if(!a||a.getAttribute('href').charAt(0)!=='#')return;e.preventDefault();var x=document.querySelector(a.getAttribute('href'));if(x)x.scrollIntoView({behavior:'smooth',block:'start'});});
  addEventListener('popstate',function(){fromUrl(false);});
  fromUrl(true);
})();

// 右上のメニュー（ハンバーガー）。開くと すりガラスの白い紙が上から降りてくる
(function(){
  var b=document.getElementById('mbtn'),m=document.getElementById('mnu');if(!b||!m)return;
  function open(){m.hidden=false;requestAnimationFrame(function(){m.classList.add('on');});b.setAttribute('aria-expanded','true');document.documentElement.classList.add('mnu-lock');}
  function close(){if(m.hidden)return;m.classList.remove('on');b.setAttribute('aria-expanded','false');document.documentElement.classList.remove('mnu-lock');setTimeout(function(){if(!m.classList.contains('on'))m.hidden=true;},220);}
  // 通知を受け取れる環境（iPhoneはホーム画面のアプリだけ）にだけ、受け取りの入口を出す。案内を閉じた人や、登録が抜けた人の入れ直しにも使う
  var ln=m.querySelector('.mnu-ln');
  if(ln&&'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window)
    ln.insertAdjacentHTML('beforebegin','<p class="mnu-k">お知らせ</p><a class="mnu-i" href="/?a2hs=push"><b>通知を受け取る</b><small>ラジオの新しい回と、選んだ新着記事のお知らせ</small></a>');
  b.addEventListener('click',open);
  m.addEventListener('click',function(e){
    if(e.target.closest('[data-mclose]')){close();return;}
    var a=e.target.closest('a');if(!a)return;close();
    var to=a.getAttribute('data-mto');if(!to)return;
    // タブを切り替えたあと、目当ての場所まですべらせる（辞典は読み込みを少し待つ）
    var n=0;setTimeout(function f(){var x=document.querySelector(to);if(x&&x.offsetHeight){x.scrollIntoView({behavior:"smooth",block:"start"});return;}if(++n<40)setTimeout(f,100);},80);
  });
  addEventListener('keydown',function(e){if(e.key==='Escape')close();});
  addEventListener('popstate',close);
})();
