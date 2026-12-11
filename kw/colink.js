/* 記事（コラム・考具・時事・極意）の終わり（フッターの前）に「この記事とつながる言葉」を出し、キーワード辞典の言葉の地図へつなぐ。
   つながりは /kw/cols.js（記事→言葉）、言葉の説明は /kw/data.js から。各コラムでこの3つを読み込む。 */
(function(){
  if(!window.KCOL||!window.KW)return;
  var path=location.pathname.replace(/\.html$/,'').replace(/\/$/,'');
  var c=KCOL.filter(function(x){return x.p.replace(/\/$/,'')===path;})[0];if(!c)return;
  var by={};KW.forEach(function(w){by[w[0]]=w;});
  var L=c.w.filter(function(t){return by[t];});if(!L.length)return;
  function esc(t){return String(t).replace(/[&<>"]/g,function(ch){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch];});}
  var st=document.createElement('style');
  st.textContent='.kwc{max-width:720px;margin:56px auto 24px;padding:0 20px;box-sizing:border-box;color:#14171f}'+
    '.kwc .en{display:block;font-family:"Cormorant Garamond",serif;font-size:.74rem;letter-spacing:.32em;color:#6b7280}'+
    '.kwc h2{margin:6px 0 6px;font-family:"Shippori Mincho","Noto Serif JP",serif;font-size:1.4rem;font-weight:600;letter-spacing:.06em;line-height:1.5}'+
    '.kwc p.l{margin:0 0 16px;font-size:.82rem;line-height:1.8;color:#4b5160}'+
    '.kwc ul{list-style:none;margin:0;padding:0;display:grid;gap:8px}'+
    '.kwc li a{display:flex;align-items:center;gap:12px;padding:14px 16px;border-radius:14px;background:#fff;border:1px solid rgba(20,23,31,.1);color:inherit;text-decoration:none}'+
    '.kwc li a:hover{border-color:#14171f}'+
    '.kwc li span{flex:1;min-width:0}'+
    '.kwc li b{display:block;font-family:"Shippori Mincho","Noto Serif JP",serif;font-size:1.05rem;letter-spacing:.04em}'+
    '.kwc li small{display:block;margin-top:2px;font-size:.76rem;line-height:1.6;color:#4b5160}'+
    '.kwc li i{font-style:normal;flex:0 0 auto}'+
    '.kwc .all{display:inline-block;margin-top:14px;font-size:.82rem;font-weight:700;color:#14171f;border-bottom:1px solid currentColor;text-decoration:none}';
  document.head.appendChild(st);
  var s=document.createElement('section');s.className='kwc';s.setAttribute('aria-label','この記事とつながる言葉');
  s.innerHTML='<span class="en">KEYWORD DICTIONARY</span><h2>この記事とつながる言葉</h2><p class="l">押すと「総合型選抜キーワード辞典」の言葉の地図が開きます。となりの言葉へ、ほかの分野へ、たどってみてください。</p><ul>'+
    L.map(function(t){var w=by[t];return '<li><a href="/fukameru?kw='+encodeURIComponent(t)+'"><span><b>'+esc(t)+'</b><small>'+esc(w[3])+'</small></span><i aria-hidden="true">→</i></a></li>';}).join('')+
    '</ul><a class="all" href="/fukameru">キーワード辞典をひらく（'+KW.length+'語）→</a>';
  var f=document.querySelector('footer.end')||document.querySelector('footer');
  if(f)f.parentNode.insertBefore(s,f);else document.body.appendChild(s);
})();
