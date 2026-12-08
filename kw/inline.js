/* 記事・学部ページの本文に出てくるキーワード辞典の言葉を、押せるようにする。
   押すと下から説明が出て、そのまま辞典の「言葉の地図」（/?kw=言葉#shindan）へ進める。
   読みやすさのため：1ページで同じ言葉は最初の1回だけ、1段落に2語まで、1ページ18語まで。見出し・リンク・ボタン・図の注記などは対象外。
   データは /kw/data.js。この順で読み込む：data.js → inline.js（defer）。 */
(function(){
  if(!window.KW||!window.KG||document.getElementById('gakubu-dict'))return;
  var MAX=18,PER=2;
  var SKIP=/^(イド|ケア|3K|IQ|EQ|LD|本|夢|個人主義|国際化|株式会社|出典|志望理由書|面接|小論文|総合型選抜|学校推薦型選抜)$/; // 短すぎる・ふつうの言葉として出やすいもの、どの記事にも出る入試の言葉
  var by={},terms=[];
  KW.forEach(function(w,i){var t=w[0];if(t.length<2||SKIP.test(t))return;by[t]=i;terms.push(t);});
  terms.sort(function(a,b){return b.length-a.length;});
  function rx(s){return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');}
  var RE=new RegExp(terms.map(rx).join('|'),'g');
  var KATA=/[゠-ヿ]/,ALNUM=/[A-Za-z0-9]/;
  function okEdge(t,before,after){var f=t.charAt(0),l=t.charAt(t.length-1);
    if(KATA.test(f)&&before&&KATA.test(before))return false;if(KATA.test(l)&&after&&KATA.test(after))return false;
    if(ALNUM.test(f)&&before&&ALNUM.test(before))return false;if(ALNUM.test(l)&&after&&ALNUM.test(after))return false;return true;}
  var NO='a,button,h1,h2,h3,h4,h5,h6,nav,header,footer,script,style,code,sup,figcaption,label,input,textarea,select,.kwc,.kwi,.src,.toc,.note,[aria-hidden="true"],#kwi-sheet';
  var used={},count=0;
  var blocks=document.querySelectorAll('main p, main li, main blockquote, article p, article li, .page p, .page li, .sheet p, .sheet li, body > section p, body > section li, .wrap p, .wrap li');
  if(!blocks.length)blocks=document.querySelectorAll('p, li');
  var seen=[];
  [].forEach.call(blocks,function(bl){if(count>=MAX||seen.indexOf(bl)>=0||bl.closest(NO))return;seen.push(bl);
    if(bl.querySelector('p,li'))return; // 入れ子は内側で
    var per=0,walker=document.createTreeWalker(bl,NodeFilter.SHOW_TEXT,null),nodes=[],n;
    while((n=walker.nextNode()))nodes.push(n);
    nodes.forEach(function(tn){if(per>=PER||count>=MAX)return;if(tn.parentNode.closest(NO))return;
      var s=tn.nodeValue,m;RE.lastIndex=0;
      while((m=RE.exec(s))){var t=m[0];if(used[t])continue;
        if(!okEdge(t,s.charAt(m.index-1),s.charAt(m.index+t.length)))continue;
        used[t]=1;count++;per++;
        var after=tn.splitText(m.index);after.nodeValue=after.nodeValue.slice(t.length);
        var b=document.createElement('button');b.type='button';b.className='kwi';b.textContent=t;b.setAttribute('aria-label',t+'（キーワード辞典で見る）');
        tn.parentNode.insertBefore(b,after);
        // 残りの文で続ける
        tn=after;s=tn.nodeValue;RE.lastIndex=0;if(per>=PER||count>=MAX)break;}
    });});
  if(!count)return;
  var st=document.createElement('style');
  st.textContent='.kwi{display:inline;padding:0;margin:0;border:0;background:none;font:inherit;color:inherit;letter-spacing:inherit;line-height:inherit;cursor:pointer;text-decoration:underline dotted;text-decoration-thickness:1.5px;text-underline-offset:.28em;text-decoration-color:rgba(91,61,240,.75)}'+
    '.kwi:hover,.kwi:focus-visible{background:rgba(91,61,240,.1);border-radius:3px;outline:none}'+
    '#kwi-sheet{position:fixed;left:0;right:0;bottom:0;z-index:300;display:flex;justify-content:center;padding:0 10px calc(10px + env(safe-area-inset-bottom,0px));pointer-events:none;transform:translateY(110%);transition:transform .32s cubic-bezier(.2,.9,.2,1)}'+
    '#kwi-sheet.on{transform:none}'+
    '#kwi-sheet .in{pointer-events:auto;width:100%;max-width:560px;box-sizing:border-box;padding:18px 18px 16px;border-radius:20px;background:#fff;color:#14171f;box-shadow:0 -6px 40px rgba(20,23,31,.22);font-family:"Shippori Mincho","Noto Serif JP",serif}'+
    '#kwi-sheet .tp{display:flex;align-items:center;gap:8px;font-family:system-ui,sans-serif;font-size:11px;letter-spacing:.14em;color:#6b7280}'+
    '#kwi-sheet .tp i{font-style:normal;letter-spacing:.04em;color:#fff;background:#5a3df0;border-radius:999px;padding:1px 9px;font-weight:700}'+
    '#kwi-sheet .x{margin-left:auto;width:30px;height:30px;border-radius:50%;border:0;background:#14171f;color:#fff;font-size:15px;cursor:pointer}'+
    '#kwi-sheet h3{margin:6px 0 4px;font-size:1.35rem;font-weight:600;letter-spacing:.05em;line-height:1.4}'+
    '#kwi-sheet p{margin:0;font-size:.98rem;line-height:1.85;font-weight:600}'+
    '#kwi-sheet .nx{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0 0}'+
    '#kwi-sheet .nx span{font-family:system-ui,sans-serif;font-size:11px;color:#6b7280;width:100%}'+
    '#kwi-sheet .nx a{padding:5px 11px;border-radius:999px;border:1px solid rgba(20,23,31,.16);font-size:.84rem;color:#14171f;text-decoration:none}'+
    '#kwi-sheet .go{display:block;margin:14px 0 0;padding:12px;border-radius:999px;background:#14171f;color:#fff;text-align:center;font-family:system-ui,sans-serif;font-size:.84rem;font-weight:700;letter-spacing:.06em;text-decoration:none}';
  document.head.appendChild(st);
  var sh=document.createElement('div');sh.id='kwi-sheet';sh.setAttribute('role','dialog');sh.setAttribute('aria-label','キーワード辞典');
  document.body.appendChild(sh);
  function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function href(t){return '/?kw='+encodeURIComponent(t)+'#shindan';}
  function show(t){var w=KW[by[t]];
    sh.innerHTML='<div class="in"><div class="tp">KEYWORD<i>'+esc(KG[w[2]][1])+'</i><button type="button" class="x" aria-label="閉じる">×</button></div><h3>'+esc(w[0])+'</h3><p>'+esc(w[3])+'</p>'+
      (w[4].length?'<div class="nx"><span>つながる言葉</span>'+w[4].slice(0,4).map(function(x){return '<a href="'+href(KW[x][0])+'">'+esc(KW[x][0])+'</a>';}).join('')+'</div>':'')+
      '<a class="go" href="'+href(w[0])+'">キーワード辞典の地図でひらく →</a></div>';
    sh.classList.add('on');sh.querySelector('.x').onclick=hide;}
  function hide(){sh.classList.remove('on');}
  document.addEventListener('click',function(e){var b=e.target.closest('.kwi');if(b){e.preventDefault();show(b.textContent);return;}if(sh.classList.contains('on')&&!e.target.closest('#kwi-sheet'))hide();});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')hide();});
})();
