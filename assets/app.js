/* صندوق — سكربت مشترك: اللغة، البحث، الحركة، أدوات مساعدة */
(function(){
  var LANG_KEY='sdq-lang';
  function lang(){ try{ return localStorage.getItem(LANG_KEY)||'ar'; }catch(e){ return 'ar'; } }
  window.SDQ_LANG = lang;
  function applyLang(){
    var l=lang();
    document.documentElement.lang=l;
    document.documentElement.dir = l==='en'?'ltr':'rtl';
    document.querySelectorAll('[data-ar]').forEach(function(el){
      var v = l==='en' ? (el.getAttribute('data-en')||el.getAttribute('data-ar')) : el.getAttribute('data-ar');
      if(el.tagName==='INPUT'||el.tagName==='TEXTAREA'){ if(el.hasAttribute('placeholder')) el.placeholder=v; }
      else if(v.indexOf('<')>-1) el.innerHTML=v; else el.textContent=v;
    });
    var b=document.getElementById('langBtn'); if(b) b.textContent = l==='en'?'ع':'EN';
  }
  window.SDQ_APPLY_LANG = applyLang;
  window.SDQ_SET_LANG = function(l){ try{localStorage.setItem(LANG_KEY,l);}catch(e){} applyLang(); };

  document.addEventListener('DOMContentLoaded', function(){
    applyLang();
    var lb=document.getElementById('langBtn');
    if(lb) lb.addEventListener('click',function(){ window.SDQ_SET_LANG(lang()==='en'?'ar':'en'); });

    var mb=document.querySelector('.menu-btn'), nav=document.querySelector('.nav');
    if(mb&&nav) mb.addEventListener('click',function(){ nav.classList.toggle('open'); });

    var io=('IntersectionObserver' in window)?new IntersectionObserver(function(es){
      es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
    },{rootMargin:'-30px 0px -30px 0px',threshold:0.03}):null;
    document.querySelectorAll('.reveal').forEach(function(el,i){
      el.style.transitionDelay=Math.min(i*25,240)+'ms';
      if(io) io.observe(el); else el.classList.add('in');
    });
    document.querySelectorAll('.card').forEach(function(c){
      c.addEventListener('pointermove',function(ev){ var r=c.getBoundingClientRect(); c.style.setProperty('--mx',(ev.clientX-r.left)+'px'); });
    });

    /* بحث كسول: بيحمّل الفهرس أول ما المستخدم يلمس المربع */
    var q=document.getElementById('toolSearch');
    if(q){
      var idx=null, box=document.getElementById('results'), loading=false;
      function load(){
        if(idx||loading) return;
        loading=true;
        fetch('/tools-index.json').then(function(r){return r.json();}).then(function(d){ idx=d; loading=false; render(); })
          .catch(function(){ loading=false; });
      }
      function render(){
        if(!idx) return;
        var v=q.value.trim().toLowerCase();
        if(!v){ box.innerHTML=''; box.style.display='none'; return; }
        var hits=idx.filter(function(t){ return (t.n+' '+t.e+' '+t.c).toLowerCase().indexOf(v)>-1; }).slice(0,40);
        box.style.display='';
        box.innerHTML = hits.length ? hits.map(function(t){
          return '<a class="card" href="/t/'+t.s+'.html"><h3><span data-ar="'+t.n+'" data-en="'+t.e+'">'+t.n+'</span></h3><p>'+t.c+'</p></a>';
        }).join('') : '<div class="empty" data-ar="مفيش أداة بالاسم ده" data-en="No tool matches that">مفيش أداة بالاسم ده</div>';
        applyLang();
      }
      q.addEventListener('focus',load);
      q.addEventListener('input',function(){ load(); render(); });
    }

    if('serviceWorker' in navigator && location.protocol==='https:'){
      window.addEventListener('load',function(){ navigator.serviceWorker.register('/sw.js').catch(function(){}); });
    }
  });

  window.S = window.S || {};
  S.fmtBytes=function(b){ if(b<1024) return b+' بايت'; if(b<1048576) return (b/1024).toFixed(0)+' كيلوبايت'; return (b/1048576).toFixed(1)+' ميجا'; };
  S.download=function(blob,name){
    var a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name;
    document.body.appendChild(a); a.click(); setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},4000);
  };
  S.copy=function(text,btn){
    var done=function(){ if(!btn) return; var o=btn.textContent; btn.textContent='✓'; setTimeout(function(){btn.textContent=o;},1400); };
    if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(text).then(done,function(){S.copyFallback(text,done);}); }
    else S.copyFallback(text,done);
  };
  S.copyFallback=function(text,done){
    var ta=document.createElement('textarea'); ta.value=text; ta.style.position='fixed'; ta.style.opacity='0';
    document.body.appendChild(ta); ta.select();
    try{document.execCommand('copy');done();}catch(e){}
    ta.remove();
  };
  S.zip=function(files){
    var enc=new TextEncoder(), parts=[], central=[], offset=0;
    function crc32(buf){ var c,crc=0xFFFFFFFF;
      for(var i=0;i<buf.length;i++){ c=(crc^buf[i])&0xFF;
        for(var k=0;k<8;k++) c=(c&1)?(0xEDB88320^(c>>>1)):(c>>>1);
        crc=(crc>>>8)^c; }
      return (crc^0xFFFFFFFF)>>>0; }
    return Promise.all(files.map(function(f){return f.blob.arrayBuffer().then(function(ab){return {name:f.name,data:new Uint8Array(ab)};});}))
    .then(function(items){
      items.forEach(function(it){
        var nb=enc.encode(it.name), crc=crc32(it.data), size=it.data.length;
        var lh=new DataView(new ArrayBuffer(30));
        lh.setUint32(0,0x04034b50,true); lh.setUint16(4,20,true); lh.setUint16(6,0x0800,true);
        lh.setUint32(14,crc,true); lh.setUint32(18,size,true); lh.setUint32(22,size,true);
        lh.setUint16(26,nb.length,true);
        parts.push(new Uint8Array(lh.buffer),nb,it.data);
        var ch=new DataView(new ArrayBuffer(46));
        ch.setUint32(0,0x02014b50,true); ch.setUint16(4,20,true); ch.setUint16(6,20,true);
        ch.setUint16(8,0x0800,true); ch.setUint32(16,crc,true); ch.setUint32(20,size,true);
        ch.setUint32(24,size,true); ch.setUint16(28,nb.length,true); ch.setUint32(42,offset,true);
        central.push(new Uint8Array(ch.buffer),nb);
        offset+=30+nb.length+size;
      });
      var cdSize=central.reduce(function(a,p){return a+p.length;},0);
      var end=new DataView(new ArrayBuffer(22));
      end.setUint32(0,0x06054b50,true); end.setUint16(8,items.length,true); end.setUint16(10,items.length,true);
      end.setUint32(12,cdSize,true); end.setUint32(16,offset,true);
      return new Blob(parts.concat(central,[new Uint8Array(end.buffer)]),{type:'application/zip'});
    });
  };
})();
