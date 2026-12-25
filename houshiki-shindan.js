/* 受験方式タイプ診断（/houshiki-shindan）。
   12問で6タイプの相性を出し、最後の2問（評定・学年）は「出願の条件」として結果に反映する。
   採点: 選んだ答えの点をタイプごとに足し、そのタイプが取りうる最高点の平方根で割って比べる（学部診断と同じ）。
   タイプ: T 総合型・探究 / H 総合型・発信 / K 公募推薦 / N 国公立の推薦 / S 指定校推薦 / I 一般選抜 */
(function(){
  var LINE='https://lin.ee/QtevyPN';
  var F={
    T:{w:'総合型選抜',n:'総合型選抜 探究タイプ',s:'総合型・探究',c:'問いを、どこまでも掘る人',p:'tokuten',
      d:'気になったことを、テストに出なくても調べてしまう。あなたは、「なぜ？」が次の「なぜ？」を呼ぶ人です。志望理由書や課題レポートをじっくり読み、面接でその中身を深く聞く総合型選抜は、この力がそのまま評価につながる入試です。',
      g:'「なぜ？」と何度聞かれても、話が浅くならないところ。調べた量が、書類にも面接にも厚みとして出ます。',
      b:'調べることが楽しくて、書き始めるのが遅れがちです。書類は何度も書き直す前提で、締切の1か月以上前に最初の1本を書き上げてください。',
      a:'「探究が好きです」だけでは、まだ趣味です。その問いを、<em>なぜ大学で、なぜその大学で</em>続けたいのか。そこまで言えて、やっと入口です。',
      t:['いま気になっている問いを1つ選び、「わかったこと」と「まだわからないこと」をノート1ページに書く。','志望する学部の先生を1人探し、その人の研究と自分の問いが重なる所を1行で書く。','志望校の要項を開き、課題レポートや小論文があるかを確かめる。'],
      l:[['/sogo','sogo','総合型選抜とは','仕組み・日程・学校推薦型との違い'],['/gokui/shibou','gokui-shibou','志望理由書の極意','「機内食みたいな志望理由書」をやめる'],['/giho/ronbun','giho-ronbun','志望先の教授の論文を、5分で見つける方法','読む1本と、3行メモまで']]},
    H:{w:'総合型選抜',n:'総合型選抜 発信タイプ',s:'総合型・発信',c:'動いて、話して、伝える人',p:'jiji',
      d:'考えるより先に人に話し、やってみて、その場で形にしていく。あなたは、相手がいると力が出る人です。面接に加えて、プレゼンやグループディスカッションを行う総合型選抜は、紙の点数には出にくいこの力を見てもらえる入試です。',
      g:'初対面の面接官の前でも、自分の言葉で話せるところ。活動の場面を具体的に語れるので、印象に残ります。',
      b:'話せてしまう分、書類が薄くなりがちです。多くの総合型選抜は、最初に書類で見られます。話す前に、書いて残す練習をしてください。',
      a:'話がうまい人ほど、中身の薄さがばれます。「何をやったか」ではなく、<em>「それで、何を考えたか」</em>を話してください。',
      t:['いちばん頑張った活動を1つ選び、「なぜ始めたか・何に困ったか・何が変わったか」を3行で書く。','その話を家族か友だちに1分で話し、わかりにくかった所を聞く。','志望校の要項を開き、プレゼンやグループディスカッションがあるかを確かめる。'],
      l:[['/sogo','sogo','総合型選抜とは','仕組み・日程・学校推薦型との違い'],['/katsudo-hokokusho','katsudo-hokokusho','活動報告書とは？書き方と、志望理由書との違い','やったことを、書類に残す'],['/giho/presentation','giho-presentation','プレゼンの技法','結論は最初と最後に']]},
    K:{w:'公募推薦',n:'公募推薦タイプ',s:'公募推薦',c:'土台を固めて、もう一歩踏み込む人',p:'gokui',
      d:'授業も提出物もきちんとこなし、そのうえで小論文や面接の準備にも手を抜かない。あなたは、決まった型を自分のものにするのがうまい人です。公募推薦は、大学の条件を満たして校長の推薦がもらえれば、どの高校からでも出願できます。日々の成績と、当日の試験の両方で勝負する入試です。',
      g:'評定という土台があるところ。そこに小論文か面接の強さが加わると、安定して戦えます。私立には、ほかの大学と併願できる公募推薦もあります。',
      b:'「条件を満たしたから大丈夫」と安心することです。評定は出願の入口で、合否は小論文・面接・基礎学力の試験などで決まる大学が多くあります。',
      a:'評定が足りている人は、同じ会場に何人もいます。<em>差がつくのは、小論文と面接</em>です。評定の貯金で受かるつもりなら、いますぐ考え直してください。',
      t:['志望校の公募推薦の要項を開き、評定の条件と、試験の中身（小論文・面接・学科）を書き出す。','専願か、ほかの大学と併願できるかを確かめる。','担任か進路の先生に「公募推薦を考えています」と伝え、校内の締切を聞く。'],
      l:[['/suisen','suisen','学校推薦型選抜とは','公募制と指定校制の違い、日程と選考'],['/heigan','heigan','併願できる総合型選抜','併願できる公募推薦も、一覧で'],['/giho/logic','giho-logic','ロジカルシンキング','小論文と面接で使う7つの技法']]},
    N:{w:'公募推薦',n:'国公立推薦タイプ',s:'国公立推薦',c:'評定も学力も、両方そろえる人',p:'gakubu',
      d:'定期テストも模試も、どちらも捨てない。あなたは、長い距離を同じペースで走れる人です。国公立大学の学校推薦型選抜は、評定の基準が高めで、共通テストを使う入試もあります。校長の推薦、評定、学力がそろう人に、もう1回チャンスが増える入試です。',
      g:'推薦の準備と一般選抜の勉強が、別々にならないところ。共通テストの勉強は、推薦でも一般選抜でも生きます。',
      b:'出願が、1つの大学・学部に限られることです。合格したら入学する約束なので、「受かりそうだから」ではなく「行きたいから」で選んでください。',
      a:'評定が高い人しか出てこない入試です。つまり、<em>評定では差がつきません。</em>「なぜこの大学で、なぜこの学部か」を、ほかの受験生より深く言えるようにしてください。',
      t:['志望する国公立大学の推薦に、共通テストがあるかを確かめる。','1つの高校から推薦できる人数の上限を、要項で確かめる。','進路の先生に、校内選考の時期と決め方を聞く。'],
      l:[['/joken/kokkoritsu','joken-kokkoritsu','国公立大学の総合型選抜・推薦 一覧','評定の基準と、共通テストの有無'],['/kyotsu-suisen','kyotsu-suisen','共通テストありの推薦、なしの推薦','合格発表の時期も一覧で'],['/kokuritsu-suisen-bairitsu','kokuritsu-suisen-bairitsu','国公立大学の推薦の倍率一覧','公式の入試結果から計算']]},
    S:{w:'指定校推薦',n:'指定校推薦タイプ',s:'指定校推薦',c:'毎日の信頼を、積み上げる人',p:'soudan',
      d:'一発勝負より、毎日の積み重ね。あなたは、提出物も授業も行事もおろそかにせず、先生から「任せられる」と思われている人です。指定校推薦は、大学が指定した高校に枠を出し、高校がその枠に生徒を選んで送り出す入試です。3年間の信頼が、そのまま力になります。',
      g:'通知表と、ふだんの生活がそのまま武器になるところ。最初の関門は高校の中の校内選考なので、日々の積み重ねがいちばん効きます。',
      b:'行きたい大学の枠が、自分の高校に来ているとは限らないことです。校内選考で選ばれないこともあるので、次の手を先に決めておいてください。',
      a:'「受かりやすいから」で学部を選ぶと、入ってからの4年間が苦しくなります。<em>枠から選ぶのではなく、行きたい所に枠があるか。</em>順番を間違えないでください。',
      t:['進路の先生に、指定校の一覧を見られる時期と、校内選考の決め方を聞く。','いまの評定平均を計算し、次の定期テストで上げられる科目を1つ決める。','行きたい大学の枠がなかったときの次の手（公募推薦か総合型選抜か一般選抜）を1つ決める。'],
      l:[['/shiteiko','shiteiko','指定校推薦と公募推薦の違い','出願できる人・校内選考・面接・日程'],['/giho/hyotei','giho-hyotei','評定平均をザクザク稼ぐ方法','3つの観点で、今日から積み上げる'],['/suisen','suisen','学校推薦型選抜とは','校内で選ばれて、大学で選ばれる']]},
    I:{w:'一般選抜',n:'一般選抜タイプ',s:'一般選抜',c:'当日の一点を、取りにいく人',p:'top',
      d:'正解がある問題を、時間内に解ききる。あなたは、点数という、はっきりした物差しで力を出せる人です。一般選抜は学力試験が中心で、何校でも併願できます。志望校を最後まで上に向けておける入試です。',
      g:'やった分が点数で見えるところ。評定や活動の実績に左右されにくく、3月まで挑戦を続けられます。',
      b:'年内に決まっていく友だちを見て、あせりやすいことです。年内入試も使うなら、勉強の時間を削りすぎないものを1つだけ選んでください。',
      a:'「年内入試は自分に関係ない」と決めるのは、まだ早いです。<em>点が取れる人は、学科試験や共通テストを使う年内入試でも強い。</em>捨てる前に、志望校の要項を1回だけ見てください。',
      t:['志望校の一般選抜の科目と配点を書き出し、いちばん点を伸ばせる科目を1つ決める。','同じ大学に、学科試験や共通テストを使う総合型選抜・推薦がないかを確かめる。','赤本か過去問を1年分だけ解き、いまの差を数字で書く。'],
      l:[['/merit-demerit','merit-demerit','総合型選抜のメリット・デメリット','一般選抜とくらべて、良いところと気をつけるところ'],['/giho/benkyo','giho-benkyo2','科学的に効果がある勉強法','確かめられた7つの技法'],['/kyotsu-suisen','kyotsu-suisen','共通テストありの推薦、なしの推薦','学力を生かせる推薦を探す']]}
  };
  var K=['T','H','K','N','I','S'];
  /* 4つの入試でまとめた言い方 */
  var W={'総合型選抜':['T','H','/sogo','書類と面接に時間をかける。自分の意志で出願できる'],'公募推薦':['K','N','/suisen','条件を満たせば、どの高校からでも。校長の推薦が必要'],'指定校推薦':['S','S','/shiteiko','大学が指定した高校の枠。校内選考が最初の関門'],'一般選抜':['I','I','/merit-demerit','学力試験が中心。何校でも併願できる']};
  /* 1位と2位の組み合わせ：どう並べて受けるか */
  var MIX={
    TH:'どちらも総合型選抜です。課題レポートや小論文で見る入試と、プレゼンや討論で見る入試のうち、自分の話がいちばん深くなるほうを本命にしてください。2校以上に出すなら、専願（合格したら入学する約束）を1つだけにします。',
    TK:'総合型選抜を本命にして、結果を見てから公募推薦に出す順番が組めます。総合型の合格発表は11月1日から、推薦の出願も11月1日からです。総合型で書いた志望理由書は、公募推薦の面接でもそのまま土台になります。',
    TN:'総合型選抜で自分の問いを磨き、国公立の推薦につなげる形です。共通テストを使う推薦には、年明けの1月に出願するものもあります。総合型が専願なら、合格した時点で終わりになる点だけ注意してください。',
    TI:'総合型選抜を受けながら、一般選抜の勉強を止めない形です。書類の準備は夏に集中させ、秋からは勉強に時間を戻します。落ちたときに慌てないための、いちばん現実的な組み方です。',
    TS:'指定校推薦の校内選考に出ると、ほかの入試を受けられない高校もあります。総合型選抜と迷っているなら、校内選考の前に先生へ相談してください。自分の問いがはっきりしているなら総合型、行きたい枠があるなら指定校です。',
    HK:'総合型選抜を先に受け、結果を見てから公募推薦に出す順番が組めます。面接の練習は両方で生きます。公募推薦は小論文がある大学も多いので、話す力に書く力を足しておくと強くなります。',
    HN:'総合型選抜で面接の経験を積み、国公立の推薦につなげる形です。国公立の推薦は評定と学力も見るので、活動だけに時間を使いすぎないでください。',
    HI:'総合型選抜を1校か2校にしぼり、残りの時間を一般選抜に使う形です。活動の話はもう材料があるはずなので、夏のうちに書類を仕上げると、秋の勉強が楽になります。',
    HS:'指定校推薦の校内選考に出ると、ほかの入試を受けられない高校もあります。枠の中に行きたい大学があるなら指定校、枠の外にあるなら総合型選抜、と先に分けてください。',
    KN:'私立の公募推薦で併願できるものを先に受け、国公立の推薦を本命にする形です。どちらも校長の推薦が必要なので、同時に出せるかどうかを早めに先生へ確かめてください。',
    KS:'まず、行きたい大学の指定校の枠が自分の高校に来ているかを確かめます。枠があれば指定校、なければ公募推薦です。どちらも評定が入口なので、いまの定期テストがそのまま準備になります。',
    KI:'併願できる公募推薦で合格を1つ持ってから、一般選抜で上をねらう形です。公募推薦に学科の試験がある大学を選べば、勉強がそのまま生きます。',
    NS:'国公立の推薦も指定校推薦も、合格したら入学する約束の入試です。両方は進められないと考えて、先に「どちらに行きたいか」を決めてください。決めるのは、校内選考の前です。',
    NI:'いちばん無駄のない組み合わせです。共通テストの勉強が、国公立の推薦にも一般選抜にも生きます。推薦の書類と面接は、秋のうちに形にしておいてください。',
    SI:'指定校推薦の校内選考を受けながら、結果が出るまで勉強を止めない形です。選ばれなかったときに、そのまま一般選抜へ進めます。校内選考の時期を、早めに先生に聞いてください。'
  };
  /* 質問：[問い, [選択肢, {タイプ:点}]...] */
  var Q=[
['テスト2週間前。いつものあなたは？',[['計画を立てて、全教科を順番につぶす',{S:2,K:2}],['好きな教科だけ、やたら深くやっている',{T:2}],['友だちと教え合って、しゃべりながら覚える',{H:2}],['問題集を解いて、点が取れる所を増やす',{I:2,N:1}]]],
['「なんで？」と思ったことを、どうする？',[['気がすむまで、自分で調べる',{T:3}],['誰かに話して、反応を見る',{H:2}],['次の授業で、先生に聞く',{K:2,N:1}],['テストに出そうなら、調べる',{I:2,S:1}]]],
['「合格したら、必ず入学します」。約束できる？',[['できる。行きたい大学がもう決まっている',{T:1,H:1,N:2}],['高校に来ている枠の中に、行きたい大学があればできる',{S:3}],['できれば、ほかの大学も受けてから決めたい',{K:3,I:1}],['まだできない。最後まで上をねらいたい',{I:3}]]],
['本番の日、いちばん力が出そうなのは？',[['時間を計って、一人で問題を解く試験',{I:2,N:2}],['面接官と、ことばのやりとりをする時間',{H:3}],['お題をもらって、じっくり書く小論文',{K:2,T:2}],['当日より、毎日の積み重ねを見てほしい',{S:3}]]],
['放課後が1か月まるごと空いたら？',[['気になるテーマを調べて、1本にまとめる',{T:3}],['イベントや活動に参加する。自分で開いてみる',{H:3}],['苦手科目の穴を、上から順に埋める',{N:2,I:2}],['いつもどおり。部活と委員会と、定期テストの勉強',{S:2,K:1}]]],
['「志望理由書を800字で書いて」と言われたら？',[['書きたいことが多すぎて、削るのに困る',{T:3}],['書くより、話して伝えたい',{H:2}],['型や例を見ながら、きっちり仕上げる',{K:3,S:1}],['その時間があれば、問題を解きたい',{I:3}]]],
['定期テストと模試、どちらが得意？',[['どちらも、わりと取れる',{N:3,K:1}],['定期テストは取れる。模試は苦手',{S:3,K:1}],['模試のほうが取れる',{I:3}],['どちらも得意とは言えない。別の所で勝負したい',{T:1,H:3}]]],
['国公立大学は、考えている？',[['第一志望。共通テストも受けるつもり',{N:3,I:1}],['チャンスがあるなら、受けてみたい',{N:2,T:1}],['私立がいい。準備することをしぼりたい',{K:2,S:1}],['大学の種類より、自分に合う入試を選びたい',{T:1,H:2}]]],
['先生から見たあなたは、たぶん…',[['提出物も遅刻も心配ない。任せられる',{S:3,K:1}],['授業のあとに、よく質問に来る',{T:1,N:2}],['行事になると、目の色が変わる',{H:3}],['ふだんは静か。でもテストで点を取る',{I:2,N:1}]]],
['受験の終わり方は、どれが理想？',[['早く決めて、残りを入学後の準備に使いたい',{S:3,H:1}],['早いチャンスも使う。だめなら最後まで続ける',{K:2,N:2}],['2月の本番に、いちばん高い山を持っていく',{I:3}],['時期より、自分の話をちゃんと聞いてくれる入試がいい',{T:2,H:2}]]],
['大学に、1つだけ見せるなら？',[['調べたことをまとめたノートやレポート',{T:3}],['誰かと一緒にやりきった活動の話',{H:3}],['3年間の通知表',{S:2,K:2,N:1}],['何もいらない。当日の点数で決めてほしい',{I:3}]]],
['できれば避けたいのは？',[['何か月も、点数だけを追いかけること',{H:2,T:1}],['正解のない問いに、自分のことばで答えること',{I:2,S:1}],['たった1日の試験で、全部が決まること',{S:2,K:2}],['出願するのに、誰かの許可がいること',{T:2,I:1}]]]
];
  /* 出願の条件（点数ではなく、結果に反映する） */
  var C=[
['ここからは、いまの状況を2つだけ。評定平均は、だいたいどのくらい？',['4.3以上','3.5〜4.2','3.0〜3.4','3.0より下','わからない・計算したことがない']],
['いまの学年は？',['高校1年生','高校2年生','高校3年生','高校を卒業している']]
];
  /* 評定・学年で、出願しにくくなる入試の相性を下げる割合 */
  var CUT={h:[{},{},{N:.6},{N:.35,S:.5,K:.8},{}],g:[{},{},{},{S:.2,K:.8,N:.6}]};
  var HY=[
    ['4.3以上','学習成績概評Aにあたる水準です。国公立の推薦でも、多くの大学の基準に届きます。',[['/q/kokkoritsu-hyotei','国公立の推薦の評定の基準'],['/joken/hyotei-30#h40','評定4.0で出せる大学']]],
    ['3.5〜4.2','私立では、出せる入試がかなり見つかる水準です。国公立の推薦は4.0か4.3を求める所が多いので、4.0に届くかどうかで選べる数が変わります。',[['/joken/hyotei-30#h35','評定3.5で出せる大学'],['/joken/hyotei-30#h40','評定4.0で出せる大学']]],
    ['3.0〜3.4','評定の基準が低めの入試や、評定の条件がない入試を中心に探します。国公立の推薦は基準に届かない所が多いので、相性を下げて計算しました。',[['/joken/hyotei-30','評定3.0で出せる大学'],['/hyotei-nashi','評定がなくても受けられる入試']]],
    ['3.0より下','推薦は条件に届かない所が多いので、相性を下げて計算しました。でも、評定の条件がない総合型選抜はたくさんあります。このサイトで調べた私立56大学のうち、39大学にありました（2026年12月時点）。',[['/hyotei-nashi','評定がなくても受けられる入試'],['/joken/hyotei-30','評定3.0で出せる大学']]],
    ['まだわからない','評定平均は、ふつう高1から高3の1学期（前期）までの、全科目の5段階評定の平均です。通知表を集めて、まず計算してみてください。出せる入試が一気にはっきりします。',[['/giho/hyotei','評定平均の仕組みと上げ方'],['/joken/','評定から大学をさがす']]]
  ];
  function season(){var m=new Date().getMonth()+1;return m>=4&&m<=8?'spring':(m>=9&&m<=11?'autumn':'winter');}
  function grade(g){
    var s=season();
    if(g===0)return['高校1年生','いちばん時間がある学年です。評定平均には高1の成績も入るので、次の定期テストがもう受験の一部です。方式は、まだ1つに決めなくて大丈夫です。',[['/giho/hyotei','評定平均をザクザク稼ぐ方法'],['/calendar','年内入試カレンダー']]];
    if(g===1)return['高校2年生','年内入試を使うなら、高2のうちに動きはじめた人が楽になります。志望校の今年の要項を1つ開いて、条件と試験の中身を見ておいてください。',[['/calendar','総合型選抜はいつから準備する？'],['/opencampus','オープンキャンパスの使い方']]];
    if(g===3)return['高校を卒業している','指定校推薦をはじめ、推薦は現役生だけの入試が多いので、相性を下げて計算しました。総合型選抜には、卒業した人も出せる入試があります。一般選抜は、もちろん受けられます。',[['/joken/kisotsu','浪人でも出せる総合型選抜'],['/ochitara','総合型選抜に落ちたら、次にやること']]];
    if(s==='winter')return['高校3年生（冬）','指定校の校内選考や、秋の総合型選抜は、もう終わっている所がほとんどです。ただし、年明けに出願できる総合型選抜や推薦もあります。残っている入試を先に確かめ、一般選抜の勉強は止めないでください。',[['/madamaniau','総合型選抜・推薦は、まだ間に合う？'],['/ochitara','落ちたら、次にやること']]];
    if(s==='spring')return['高校3年生（春〜夏）','総合型選抜の出願は9月1日から、学校推薦型選抜の出願は11月1日からです。夏休みが終わるまでに、書類の下書きを仕上げるのが目安です。',[['/calendar','年内入試カレンダー'],['/shutsugan','出願の流れ']]];
    return['高校3年生（秋）','総合型選抜は出願と試験が進んでいる時期です。学校推薦型選抜の出願は11月1日から始まります。いま間に合う入試の締切を、先に書き出してください。',[['/shutsugan','出願の流れ'],['/madamaniau','まだ出願できる総合型・推薦']]];
  }

  var app=document.getElementById('app'),TOTAL=Q.length+C.length,cur=0,ans=[],busy=false;
  var QPAL=['gakubu','tokuten','jiji','gokui','soudan','profile','top'];
  var MAX={};Q.forEach(function(q){var b={};q[1].forEach(function(o){for(var k in o[1])b[k]=Math.max(b[k]||0,o[1][k]);});for(var k in b)MAX[k]=(MAX[k]||0)+b[k];});
  function calm(){return window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;}
  function pal(id){[].forEach.call(document.querySelectorAll('.pal'),function(e){e.classList.toggle('on',e.id===id);});}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function toTop(){var r=app.getBoundingClientRect();if(r.top<0)window.scrollTo({top:window.scrollY+r.top-12,behavior:calm()?'auto':'smooth'});}
  function opts(list,on){return list.map(function(t,i){return'<li><button class="opt'+(on===i?' on':'')+'" type="button" data-i="'+i+'"><span class="k">'+'abcde'[i]+'</span><span>'+esc(t)+'</span></button></li>';}).join('');}
  function item(i){return i<Q.length?[Q[i][0],Q[i][1].map(function(o){return o[0];})]:C[i-Q.length];}

  function ask(){
    app.classList.remove('is-intro');
    var q=item(cur);pal(QPAL[cur%QPAL.length]);
    app.innerHTML='<div class="fade"><div class="bar"><span class="n">Q<b>'+(cur+1)+'</b> / '+TOTAL+'</span><span class="t"><i style="width:'+(cur/TOTAL*100)+'%"></i></span></div><p class="qq">'+esc(q[0])+'</p><ul class="opts">'+opts(q[1],ans[cur])+'</ul><button class="back" type="button" id="back"'+(cur?'':' hidden')+'>← ひとつ前の質問へ</button></div>';
    busy=false;
    [].forEach.call(app.querySelectorAll('.opt'),function(b){b.addEventListener('click',function(){
      if(busy)return;busy=true;ans[cur]=+b.getAttribute('data-i');
      [].forEach.call(app.querySelectorAll('.opt'),function(x){x.classList.toggle('on',x===b);});
      setTimeout(function(){cur++;if(cur<TOTAL)ask();else done();toTop();},260);
    });});
    document.getElementById('back').addEventListener('click',function(){if(cur>0){cur--;ask();}});
  }

  function rank(){
    var s={},h=ans[Q.length],g=ans[Q.length+1];K.forEach(function(k){s[k]=0;});
    Q.forEach(function(q,i){var w=q[1][ans[i]][1];for(var k in w)s[k]+=w[k];});
    var o=K.map(function(k){var f=(CUT.h[h][k]||1)*(CUT.g[g][k]||1);return{k:k,raw:s[k]*f,v:s[k]*f/Math.sqrt(MAX[k])};});
    o.sort(function(a,b){return b.v-a.v||b.raw-a.raw;});
    return o;
  }

  function radar(order){
    var N=K.length,R=104,by={},h='';order.forEach(function(o,i){by[o.k]=[o,i];});
    function a(i){return -Math.PI/2+i*2*Math.PI/N;}
    function xy(i,r){return(Math.cos(a(i))*r).toFixed(1)+','+(Math.sin(a(i))*r).toFixed(1);}
    h+='<svg viewBox="-175 -140 350 280" role="img" aria-label="6タイプとの相性チャート">';
    [.25,.5,.75,1].forEach(function(f){h+='<polygon points="'+K.map(function(_,i){return xy(i,R*f);}).join(' ')+'" fill="none" stroke="rgba(35,37,43,'+(f===1?.35:.12)+')" stroke-width="'+(f===1?1:.7)+'"/>';});
    K.forEach(function(_,i){var p=xy(i,R).split(',');h+='<line x1="0" y1="0" x2="'+p[0]+'" y2="'+p[1]+'" stroke="rgba(35,37,43,.1)" stroke-width=".7"/>';});
    function rr(k){return R*(.05+.95*Math.min(1,by[k][0].raw/MAX[k]));}
    h+='<polygon class="rd-shape" points="'+K.map(function(k,i){return xy(i,rr(k));}).join(' ')+'"/>';
    K.forEach(function(k,i){var p=by[k][1],c=Math.cos(a(i)),sn=Math.sin(a(i)),an=Math.abs(c)<.1?'middle':(c>0?'start':'end'),x=c*(R+9),y=sn*(R+16)+4;
      if(p<2){var d=xy(i,rr(k)).split(',');h+='<circle class="rd-dot" cx="'+d[0]+'" cy="'+d[1]+'" r="'+(p?3.4:4.8)+'"/>';}
      h+='<text x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" text-anchor="'+an+'" class="'+(p<2?'hi':'')+'">'+(p<2?(p+1)+'.':'')+F[k].s+'</text>';});
    return h+'</svg>';
  }
  function links(l){return'<p class="dg">'+l.map(function(x){return'<a href="'+x[0]+'">'+esc(x[1])+' →</a>';}).join('')+'</p>';}

  /* k: タイプ、order: 相性の並び（自分の結果のときだけ） */
  /* 高3の冬は、タイプごとの準備より「残っている入試」が先 */
  var LATE=['年明けに出願できる総合型選抜・推薦の一覧を開き、自分の条件で出せるものに印をつける。','一般選抜の出願の締切を、志望校ごとに1枚に書き出す。','出せる入試があれば、必要な書類（調査書・推薦書など）を、今日のうちに高校の先生に頼む。'];

  function show(k,order){
    app.classList.remove('is-intro');
    var f=F[k],mine=!!order,late=mine&&ans[Q.length+1]===2&&season()==='winter',pc={},no=0,h='<div class="fade">';pal(f.p);
    function h2(t){no++;return'<h2><span class="n">0'+no+'</span>'+t+'</h2>';}
    if(mine){var t=order[0],tp=Math.round(100*t.raw/MAX[t.k]);order.forEach(function(o){pc[o.k]=Math.max(1,Math.round(tp*o.v/(t.v||1)));});}
    var url=location.origin+'/kekka/houshiki-'+k.toLowerCase(),txt='受験方式タイプ診断、わたしは「'+f.n+'」でした。'+(mine?'（一致度'+pc[k]+'%）':'')+f.c+'。あなたは？';
    if(!mine)h+='<p class="friend">これは、シェアされた診断結果です。あなたの結果は、下の「自分も診断する」から出せます。</p>';
    h+='<p class="res-k">'+(mine?'あなたにいちばん合う入試は':'この人にいちばん合う入試は')+'</p>';
    h+='<h1 class="sr">'+esc(f.n+'：'+f.c)+'</h1>';
    h+='<figure class="card"><img src="/og/houshiki/'+k.toLowerCase()+'.jpg" width="1200" height="630" alt="'+esc(f.n+'　'+f.c)+'"></figure>';
    if(mine)h+='<p class="pct"><span>一致度</span><b data-n="'+pc[k]+'">'+pc[k]+'</b><i>%</i><small>6タイプ中 1位</small></p>';
    h+='<div class="share"><span>結果をシェア</span><a href="https://x.com/intent/post?text='+encodeURIComponent(txt)+'&url='+encodeURIComponent(url)+'" target="_blank" rel="noopener">X</a><a href="https://social-plugins.line.me/lineit/share?url='+encodeURIComponent(url)+'" target="_blank" rel="noopener">LINE</a><button type="button" id="copy">コピー</button></div>';
    h+='<p>'+esc(f.d)+'</p>';
    if(mine){
      var g4=Object.keys(W).map(function(n){return{n:n,v:Math.max(pc[W[n][0]],pc[W[n][1]]),u:W[n][2],d:W[n][3]};}).sort(function(a,b){return b.v-a.v||(b.n===f.w?1:0)-(a.n===f.w?1:0);});
      h+=h2('4つの入試との相性')+'<ol class="rk rk4">';
      g4.forEach(function(x,i){h+='<li><a href="'+x.u+'"><span class="no">'+(i+1)+'</span><span class="nm"><b>'+x.n+'</b><small>'+x.d+'</small><span class="br"><i style="width:'+x.v+'%"></i></span></span><span class="pc">'+x.v+'<i>%</i></span></a></li>';});
      h+='</ol>'+h2('6タイプのチャート')+'<p class="cap">外側にいくほど、あなたの答えがそのタイプに向いています。</p><div class="rd">'+radar(order)+'</div>';
      var why=[];Q.forEach(function(q,i){var o=q[1][ans[i]];if(o[1][k])why.push({q:i,o:o[0],w:o[1][k]});});
      why.sort(function(a,b){return b.w-a.w||a.q-b.q;});why=why.slice(0,3).sort(function(a,b){return a.q-b.q;});
      if(why.length)h+='<p class="cap"><b>決め手になった答え</b></p><ul class="seeds">'+why.map(function(x){return'<li><span>Q'+(x.q+1)+'</span>'+esc(x.o)+'</li>';}).join('')+'</ul>';
    }
    h+=h2('強みと、つまずきやすい所')+'<p><b class="mk">強み</b>　'+esc(f.g)+'</p><p><b class="mk">つまずきやすい所</b>　'+esc(f.b)+'</p>';
    h+='<div class="akapen"><span class="who">総合型選抜9年選手の赤ペン</span><p>'+f.a+'</p></div>';
    if(mine){
      var hy=HY[ans[Q.length]],gr=grade(ans[Q.length+1]);
      h+=h2('あなたの条件で見ると');
      h+='<div class="cd"><p class="cd-k">評定平均　<b>'+hy[0]+'</b></p><p>'+esc(hy[1])+'</p>'+links(hy[2])+'</div>';
      h+='<div class="cd"><p class="cd-k">いま　<b>'+gr[0]+'</b></p><p>'+esc(gr[1])+'</p>'+links(gr[2])+'</div>';
      if(!late){var k2=order[1].k,mx=MIX[k+k2]||MIX[k2+k];
      h+=h2('あなたの受け方の組み立て')+'<p class="mixh"><b>'+esc(f.s)+'</b><i>×</i><b>'+esc(F[k2].s)+'</b></p><p>1位と2位の組み合わせから考えた、受け方の案です。'+esc(mx)+'</p>'+links([['/ryoho','総合型と推薦は、両方受けられる？']]);}
    }
    h+=h2('今週やること、3つ')+'<ol class="todo">'+(late?LATE:f.t).map(function(x,i){return'<li><span>'+(i+1)+'</span>'+esc(x)+'</li>';}).join('')+'</ol>';
    h+='<div class="g7slot"></div>';
    h+=h2('次に読むページ')+'<ul class="rk rkl">'+f.l.map(function(x){return'<li><a href="'+x[0]+'"><img src="/og/thumb/'+x[1]+'.jpg" width="480" height="252" alt="" loading="lazy"><span class="nm"><b>'+esc(x[2])+'</b><small>'+esc(x[3])+'</small></span></a></li>';}).join('')+'</ul>';
    h+=h2('6タイプ図鑑')+'<p class="cap">ほかのタイプの結果も、のぞいてみてください。</p><ul class="zk">'+K.map(function(x){var tag=x===k?'<em>'+(mine?'あなた':'この人')+'</em>':(mine&&order[1].k===x?'<em class="s">2位</em>':'');
      return'<li'+(x===k?' class="me"':'')+'><a href="/houshiki-shindan?r='+x.toLowerCase()+'" data-r="'+x+'"><img src="/og/houshiki/s/'+x.toLowerCase()+'.jpg" width="400" height="210" alt="" loading="lazy">'+tag+'<span>'+esc(F[x].n)+'<br>'+esc(F[x].c)+'</span></a></li>';}).join('')+'</ul>';
    h+='<p class="more-s">受ける方式が見えたら、次は学部です。<a href="/shindan">あなたにぴったり学部診断（16問）→</a></p>';
    h+='<button class="again" type="button" id="again">'+(mine?'もう一度診断する':'自分も診断する')+' →</button>';
    h+='<p class="note">この診断は、総合型選抜9年選手が運営するこのサイトの受験指導の考えをもとにした目安です。合否や、出願できるかどうかを決めるものではありません。出願の条件・日程・専願か併願かは、大学と年度で変わります。必ず志望校の最新の募集要項と、高校の先生に確かめてください。制度の説明は、文部科学省の「令和９年度大学入学者選抜実施要項」にもとづきます。</p></div>';
    app.innerHTML=h;
    var g7=document.getElementById('g7tpl');if(g7)app.querySelector('.g7slot').appendChild(g7.content.cloneNode(true));
    document.getElementById('again').addEventListener('click',function(){ans=[];cur=0;clean();ask();toTop();});
    [].forEach.call(app.querySelectorAll('.zk a'),function(a){if(mine)a.target='_blank';});
    document.getElementById('copy').addEventListener('click',function(){var b=this;function ng(){prompt('このリンクをコピーしてください',url);}
      if(navigator.clipboard)navigator.clipboard.writeText(url).then(function(){b.textContent='コピー済み';},ng);else ng();});
    var pb=app.querySelector('.pct b');if(pb&&!calm()){var n=+pb.getAttribute('data-n'),t0=0;pb.textContent='0';
      requestAnimationFrame(function st(ts){if(!t0)t0=ts;var p=Math.min(1,(ts-t0)/1100);pb.textContent=Math.round(n*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(st);});}
  }
  function clean(){if(location.search){try{history.replaceState(null,'','/houshiki-shindan');}catch(e){}}}
  function done(){var o=rank();show(o[0].k,o);try{if(window.gtag)gtag('event','houshiki_result',{type:o[0].k});}catch(e){}}

  /* 開始画面のデモ：本物の質問と採点で、答えるたびにレーダーが育つ（学部診断の開始画面と同じ動き） */
  function demo(){
    var svg=document.getElementById('radar');if(!svg)return;
    var N=K.length,R=112,NS='http://www.w3.org/2000/svg',$=function(id){return document.getElementById(id);};
    function ang(i){return -Math.PI/2+i*2*Math.PI/N;}
    function pt(i,r){return(Math.cos(ang(i))*r).toFixed(1)+','+(Math.sin(ang(i))*r).toFixed(1);}
    function el(t,a){var e=document.createElementNS(NS,t);for(var k in a)e.setAttribute(k,a[k]);svg.appendChild(e);return e;}
    [.25,.5,.75,1].forEach(function(f){el('polygon',{points:K.map(function(_,i){return pt(i,R*f);}).join(' '),fill:'none',stroke:'rgba(255,255,255,'+(f===1?.55:.25)+')','stroke-width':f===1?1.2:.8});});
    K.forEach(function(_,i){var p=pt(i,R).split(',');el('line',{x1:0,y1:0,x2:p[0],y2:p[1],stroke:'rgba(255,255,255,.18)','stroke-width':.8});});
    var scan=el('path',{d:'M0 0 L0 -'+R+' A'+R+' '+R+' 0 0 1 '+(Math.sin(.6)*R).toFixed(1)+' '+(-Math.cos(.6)*R).toFixed(1)+' Z',fill:'rgba(255,255,255,.28)',opacity:0});
    var poly=el('polygon',{points:'',fill:'rgba(255,95,143,.42)',stroke:'#fff','stroke-width':2,'stroke-linejoin':'round'});
    var dot=el('circle',{r:6,fill:'#ff5f8f',stroke:'#fff','stroke-width':2,opacity:0});
    var labs=K.map(function(k,i){var c=Math.cos(ang(i)),y=Math.sin(ang(i))*(R+16);var t=el('text',{x:(c*(R+8)).toFixed(1),y:(y+4).toFixed(1),'text-anchor':Math.abs(c)<.1?'middle':(c>0?'start':'end')});t.textContent=F[k].s;return t;});
    var now=K.map(function(){return 0;}),tgt=now.slice(),raf=0,live=true,vis=true,qa=document.querySelector('.demo .qa');
    function draw(){var end=true;now=now.map(function(v,i){var d=tgt[i]-v;if(Math.abs(d)>.002)end=false;return v+d*.18;});
      poly.setAttribute('points',now.map(function(v,i){return pt(i,R*(.05+.95*v));}).join(' '));raf=end?0:requestAnimationFrame(draw);}
    function setT(v){tgt=v;if(!raf)raf=requestAnimationFrame(draw);}
    function later(f,ms){setTimeout(function(){if(!document.body.contains(svg)){live=false;return;}if(!vis){var w=setInterval(function(){if(vis){clearInterval(w);f();}},400);return;}f();},ms);}
    function sc(a){var s={};K.forEach(function(k){s[k]=0;});a.forEach(function(x,i){var w=Q[i][1][x][1];for(var k in w)s[k]+=w[k];});
      var v=K.map(function(k){return s[k]/Math.sqrt(MAX[k]);}),m=Math.max.apply(null,v)||1;return v.map(function(x){return x/m;});}
    function run(){
      var goal=K[Math.floor(Math.random()*N)],picks=Q.map(function(q){var best=-1,bw=0;q[1].forEach(function(o,i){var w=o[1][goal]||0;if(w>bw){bw=w;best=i;}});return best>=0&&Math.random()<.8?best:Math.floor(Math.random()*q[1].length);});
      labs.forEach(function(t){t.classList.remove('hi');});dot.setAttribute('opacity',0);$('dres').classList.remove('on');
      $('dst').textContent='回答中';$('dst').classList.remove('scan');setT(K.map(function(){return 0;}));
      var i=0;
      (function step(){
        if(i>=Q.length)return finish(picks);
        qa.classList.add('out');
        later(function(){
          $('dq').textContent=Q[i][0];$('da').textContent=Q[i][1][picks[i]][0];$('dqn').textContent='Q'+(i<9?'0':'')+(i+1);
          $('dpb').style.width=((i+1)/Q.length*100)+'%';qa.classList.remove('out');
          setT(sc(picks.slice(0,i+1)));i++;later(step,i<4?1300:700);
        },220);
      })();
    }
    function finish(picks){
      $('dst').textContent='診断中…';$('dst').classList.add('scan');
      scan.setAttribute('opacity',1);var t0=performance.now();
      (function spin(t){scan.setAttribute('transform','rotate('+(((t-t0)/1800)*360).toFixed(1)+')');if(t-t0<1800&&live)requestAnimationFrame(spin);else scan.setAttribute('opacity',0);})(t0);
      later(function(){
        var v=sc(picks),top=0;v.forEach(function(x,i){if(x>v[top])top=i;});
        var p=pt(top,R*(.05+.95*v[top])).split(',');dot.setAttribute('cx',p[0]);dot.setAttribute('cy',p[1]);dot.setAttribute('opacity',1);
        labs[top].classList.add('hi');$('dst').textContent='結果';$('dimg').src='/og/houshiki/s/'+K[top].toLowerCase()+'.jpg';
        later(function(){$('dres').classList.add('on');later(run,3600);},700);
      },1900);
    }
    if('IntersectionObserver' in window)new IntersectionObserver(function(es){vis=es[0].isIntersecting;}).observe(svg);
    if(calm()){now=sc(Q.map(function(){return 0;}));tgt=now;draw();return;}
    run();
  }

  var r=((location.search.match(/[?&]r=([a-z])(?:&|$)/)||[])[1]||'').toUpperCase();
  if(F[r]){show(r,null);return;}
  document.getElementById('start').addEventListener('click',function(){ans=[];cur=0;ask();toTop();});
  /* 開始画面で1問目をのぞかせる。選ぶとそのまま2問目へ */
  document.getElementById('q1').textContent=Q[0][0];
  var ul=document.getElementById('q1o');ul.innerHTML=opts(item(0)[1]);
  [].forEach.call(ul.querySelectorAll('.opt'),function(b){b.addEventListener('click',function(){
    if(busy)return;busy=true;b.classList.add('on');ans=[+b.getAttribute('data-i')];cur=1;setTimeout(function(){ask();toTop();},260);});});
  demo();
})();
