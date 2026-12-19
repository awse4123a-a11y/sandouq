/* صندوق — محرّك الأدوات: تحويلات نص، هاش، نماذج (حاسبات/تواريخ/ألوان/مولّدات)، وحدات */
(function(){
  var enc = new TextEncoder(), dec = new TextDecoder();
  function bytesToHex(b){var s='';for(var i=0;i<b.length;i++){s+=b[i].toString(16).padStart(2,'0');}return s;}
  function b64enc(s){var b=enc.encode(s),out='';for(var i=0;i<b.length;i+=0x8000){out+=String.fromCharCode.apply(null,b.subarray(i,i+0x8000));}return btoa(out);}
  function b64dec(s){var bin=atob(s.replace(/\s+/g,'')),arr=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)arr[i]=bin.charCodeAt(i);return dec.decode(arr);}

  var MORSE={a:'.-',b:'-...',c:'-.-.',d:'-..',e:'.',f:'..-.',g:'--.',h:'....',i:'..',j:'.---',k:'-.-',l:'.-..',m:'--',n:'-.',o:'---',p:'.--.',q:'--.-',r:'.-.',s:'...',t:'-',u:'..-',v:'...-',w:'.--',x:'-..-',y:'-.--',z:'--..','0':'-----','1':'.----','2':'..---','3':'...--','4':'....-','5':'.....','6':'-....','7':'--...','8':'---..','9':'----.'};
  var MORSE_R={}; Object.keys(MORSE).forEach(function(k){MORSE_R[MORSE[k]]=k;});
  var LEET={a:'4',b:'8',e:'3',g:'6',i:'1',l:'1',o:'0',s:'5',t:'7'};

  function lines(s){return s.split('\n');}
  function uniq(arr){return arr.filter(function(v,i){return arr.indexOf(v)===i;});}

  var TX = {
    'upper-case': function(s){return s.toUpperCase();},
    'lower-case': function(s){return s.toLowerCase();},
    'title-case': function(s){return s.replace(/[^\s]+/g,function(w){return w.charAt(0).toUpperCase()+w.slice(1).toLowerCase();});},
    'sentence-case': function(s){return s.toLowerCase().replace(/(^\s*[^\s.]|[.!?]\s+[^\s.])/g,function(c){return c.toUpperCase();});},
    'alternating-case': function(s){return s.split('').map(function(c,i){return i%2?c.toLowerCase():c.toUpperCase();}).join('');},
    'reverse-text': function(s){return Array.from(s).reverse().join('');},
    'reverse-words': function(s){return lines(s).map(function(l){return l.split(/\s+/).reverse().join(' ');}).join('\n');},
    'sort-lines': function(s){return lines(s).sort(function(a,b){return a.localeCompare(b,'ar');}).join('\n');},
    'sort-lines-desc': function(s){return lines(s).sort(function(a,b){return b.localeCompare(a,'ar');}).join('\n');},
    'sort-lines-length': function(s){return lines(s).sort(function(a,b){return a.length-b.length;}).join('\n');},
    'dedupe-lines': function(s){return uniq(lines(s)).join('\n');},
    'shuffle-lines': function(s){
      var a=lines(s); for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t;} return a.join('\n');
    },
    'trim-lines': function(s){return lines(s).map(function(l){return l.trim();}).join('\n');},
    'remove-empty-lines': function(s){return lines(s).filter(function(l){return l.trim()!=='';}).join('\n');},
    'remove-line-breaks': function(s){return s.replace(/\r?\n+/g,' ').replace(/\s{2,}/g,' ').trim();},
    'remove-extra-spaces': function(s){return s.replace(/[ \t]{2,}/g,' ').replace(/ ?\n ?/g,'\n');},
    'remove-punctuation': function(s){return s.replace(/[\p{P}\p{S}]/gu,'');},
    'remove-tatweel': function(s){return s.replace(/\u0640/g,'');},
    'add-line-numbers': function(s){return lines(s).map(function(l,i){return (i+1)+'. '+l;}).join('\n');},
    'strip-html': function(s){
      var d=document.createElement('div'); d.innerHTML=s; return (d.textContent||'').replace(/\n{3,}/g,'\n\n').trim();
    },
    'extract-emails': function(s){var m=s.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g)||[];return uniq(m).join('\n');},
    'extract-urls': function(s){var m=s.match(/https?:\/\/[^\s<>"')]+/g)||[];return uniq(m).join('\n');},
    'extract-numbers': function(s){var m=s.match(/-?\d+(?:\.\d+)?/g)||[];return m.join('\n');},
    'extract-hashtags': function(s){var m=s.match(/#[\p{L}\p{N}_]+/gu)||[];return uniq(m).join('\n');},
    'word-frequency': function(s){
      var w=s.toLowerCase().match(/[\p{L}\p{N}']+/gu)||[],c={};
      w.forEach(function(x){c[x]=(c[x]||0)+1;});
      return Object.keys(c).sort(function(a,b){return c[b]-c[a];}).slice(0,30).map(function(k){return k+' — '+c[k];}).join('\n');
    },
    'char-frequency': function(s){
      var c={},arr=Array.from(s.replace(/\s/g,''));
      arr.forEach(function(x){c[x]=(c[x]||0)+1;});
      return Object.keys(c).sort(function(a,b){return c[b]-c[a];}).slice(0,30).map(function(k){return k+' — '+c[k];}).join('\n');
    },
    'slugify': function(s){
      return s.trim().toLowerCase()
        .replace(/[\u064B-\u0652\u0640]/g,'')
        .replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه')
        .replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-+|-+$/g,'');
    },
    'camel-case': function(s){
      var p=s.trim().split(/[\s_\-]+/).filter(Boolean);
      return p.map(function(w,i){w=w.toLowerCase();return i?w.charAt(0).toUpperCase()+w.slice(1):w;}).join('');
    },
    'snake-case': function(s){return s.trim().toLowerCase().split(/[\s_\-]+/).filter(Boolean).join('_');},
    'kebab-case': function(s){return s.trim().toLowerCase().split(/[\s_\-]+/).filter(Boolean).join('-');},
    'base64-encode': function(s){return b64enc(s);},
    'base64-decode': function(s){try{return b64dec(s);}catch(e){return 'النص ده مش Base64 صحيح.';}},
    'url-encode': function(s){return encodeURIComponent(s);},
    'url-decode': function(s){try{return decodeURIComponent(s);}catch(e){return 'الترميز غلط.';}},
    'html-encode': function(s){return s.replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});},
    'html-decode': function(s){var d=document.createElement('textarea');d.innerHTML=s;return d.value;},
    'hex-encode': function(s){return bytesToHex(enc.encode(s));},
    'hex-decode': function(s){
      var h=s.replace(/[^0-9a-fA-F]/g,''); if(h.length%2) h='0'+h;
      var a=new Uint8Array(h.length/2); for(var i=0;i<a.length;i++) a[i]=parseInt(h.substr(i*2,2),16);
      try{return dec.decode(a);}catch(e){return 'مش Hex صحيح.';}
    },
    'binary-encode': function(s){
      var b=enc.encode(s),o=[]; for(var i=0;i<b.length;i++) o.push(b[i].toString(2).padStart(8,'0'));
      return o.join(' ');
    },
    'binary-decode': function(s){
      var p=s.replace(/[^01]/g,' ').trim().split(/\s+/).filter(Boolean),a=new Uint8Array(p.length);
      for(var i=0;i<p.length;i++){ if(p[i].length!==8) return 'كل مجموعة لازم تكون ٨ بت.'; a[i]=parseInt(p[i],2); }
      try{return dec.decode(a);}catch(e){return 'مش ثنائي صحيح.';}
    },
    'morse-encode': function(s){
      return s.toLowerCase().split('').map(function(c){
        if(c===' ') return '/'; if(MORSE[c]) return MORSE[c]; if(c==='\n') return '\n'; return '';
      }).filter(function(x){return x!=='';}).join(' ');
    },
    'morse-decode': function(s){
      return s.trim().split(/\s+/).map(function(t){ if(t==='/'||t==='|') return ' '; return MORSE_R[t]||''; }).join('');
    },
    'rot13': function(s){return s.replace(/[a-zA-Z]/g,function(c){
      var b=c<='Z'?65:97; return String.fromCharCode((c.charCodeAt(0)-b+13)%26+b);});},
    'atbash': function(s){return s.replace(/[a-zA-Z]/g,function(c){
      var b=c<='Z'?65:97; return String.fromCharCode(25-(c.charCodeAt(0)-b)+b);});},
    'leet-speak': function(s){return s.split('').map(function(c){return LEET[c.toLowerCase()]||c;}).join('');},
    'unicode-escape': function(s){return Array.from(s).map(function(c){
      var cp=c.codePointAt(0); return cp>127?'\\u'+cp.toString(16).padStart(4,'0'):c;}).join('');},
    'json-format': function(s){try{return JSON.stringify(JSON.parse(s),null,2);}catch(e){return 'JSON فيه غلطة: '+e.message;}},
    'json-minify': function(s){try{return JSON.stringify(JSON.parse(s));}catch(e){return 'JSON فيه غلطة: '+e.message;}},
    'csv-to-json': function(s){
      var rows=s.trim().split(/\r?\n/).map(function(l){
        var out=[],cur='',q=false;
        for(var i=0;i<l.length;i++){var ch=l[i];
          if(ch==='"'){ if(q&&l[i+1]==='"'){cur+='"';i++;} else q=!q; }
          else if(ch===','&&!q){out.push(cur);cur='';}
          else cur+=ch;}
        out.push(cur); return out;
      });
      if(!rows.length) return '[]';
      var head=rows[0], data=rows.slice(1).map(function(r){var o={};head.forEach(function(h,i){o[h.trim()]=r[i]!==undefined?r[i].trim():'';});return o;});
      return JSON.stringify(data,null,2);
    }
  };
  TX['caesar'] = function(s, v){
    var n=parseInt(v,10)||0; n=((n%26)+26)%26;
    return s.replace(/[a-zA-Z]/g,function(c){var b=c<='Z'?65:97;return String.fromCharCode((c.charCodeAt(0)-b+n)%26+b);});
  };

  /* ---------- وحدات ---------- */
  var UNITS = window.SDQ_UNITS || {};
  function convert(cat, a, b, v){
    if(cat==='temp'){
      var c = a==='c'?v : a==='f'?(v-32)*5/9 : a==='k'?v-273.15 : (v-491.67)*5/9;
      return b==='c'?c : b==='f'?c*9/5+32 : b==='k'?c+273.15 : (c+273.15)*9/5;
    }
    var u=UNITS[cat], fa=null, fb=null;
    u.forEach(function(x){ if(x[0]===a) fa=x[3]; if(x[0]===b) fb=x[3]; });
    if(fa==null||fb==null) return NaN;
    return v*fa/fb;
  }
  function fmt(n){
    if(!isFinite(n)) return '—';
    var a=Math.abs(n);
    if(a===0) return '0';
    if(a>=1e15||a<1e-9) return n.toExponential(6);
    var d = a>=1000?2 : a>=1?6 : 10;
    return Number(n.toPrecision(10)).toLocaleString('en-US',{maximumFractionDigits:d});
  }

  /* ---------- نماذج ---------- */
  function N(v){var x=parseFloat(v);return isNaN(x)?null:x;}
  var FORMS = {
    'discount': {run:function(v){
      var p=N(v.price), d=N(v.disc)||0; if(p==null) return [];
      var save=p*d/100;
      return [{ar:'السعر بعد الخصم',en:'Final price',val:money(p-save)},
              {ar:'وفّرت',en:'You save',val:money(save)},
              {ar:'نسبة الخصم',en:'Discount',val:d+'%'}];
    }},
    'vat-add': {run:function(v){
      var a=N(v.amount), r=N(v.rate); if(r==null) r=14; if(a==null) return [];
      var t=a*r/100;
      return [{ar:'الضريبة',en:'VAT',val:money(t)},{ar:'الإجمالي',en:'Total',val:money(a+t)}];
    }},
    'vat-remove': {run:function(v){
      var a=N(v.amount), r=N(v.rate); if(r==null) r=14; if(a==null) return [];
      var net=a/(1+r/100), t=a-net;
      return [{ar:'السعر قبل الضريبة',en:'Net price',val:money(net)},{ar:'الضريبة',en:'VAT',val:money(t)}];
    }},
    'tip': {run:function(v){
      var b=N(v.bill), p=N(v.tip)||0, n=N(v.people)||1; if(b==null) return [];
      var t=b*p/100, tot=b+t;
      return [{ar:'البقشيش',en:'Tip',val:money(t)},{ar:'الإجمالي',en:'Total',val:money(tot)},
              {ar:'على كل فرد',en:'Per person',val:money(tot/(n||1))}];
    }},
    'split-bill': {run:function(v){
      var t=N(v.total), n=N(v.people)||1; if(t==null) return [];
      return [{ar:'على كل فرد',en:'Per person',val:money(t/(n||1))}];
    }},
    'percent-change': {run:function(v){
      var a=N(v.from), b=N(v.to); if(!a) return [];
      var ch=(b-a)/Math.abs(a)*100;
      return [{ar:'التغيير',en:'Change',val:(ch>0?'+':'')+ch.toFixed(2)+'%'},
              {ar:'الفرق',en:'Difference',val:fmt(b-a)},
              {ar:'الاتجاه',en:'Direction',val:ch>0?'زيادة':'نقصان'}];
    }},
    'average': {run:function(v){
      var nums=(v.nums||'').split(/[\s,،]+/).map(parseFloat).filter(function(x){return !isNaN(x);});
      if(!nums.length) return [];
      var sum=nums.reduce(function(a,b){return a+b;},0), mean=sum/nums.length;
      var sorted=nums.slice().sort(function(a,b){return a-b;});
      var med=sorted.length%2?sorted[(sorted.length-1)/2]:(sorted[sorted.length/2-1]+sorted[sorted.length/2])/2;
      var counts={},best=null,bestN=0;
      nums.forEach(function(x){counts[x]=(counts[x]||0)+1;if(counts[x]>bestN){bestN=counts[x];best=x;}});
      return [{ar:'المجموع',en:'Sum',val:fmt(sum)},{ar:'المتوسط',en:'Mean',val:fmt(mean)},
              {ar:'الوسيط',en:'Median',val:fmt(med)},{ar:'المنوال',en:'Mode',val:bestN>1?String(best):'—'},
              {ar:'أصغر / أكبر',en:'Min / Max',val:fmt(sorted[0])+' / '+fmt(sorted[sorted.length-1])},
              {ar:'عدد الأرقام',en:'Count',val:String(nums.length)}];
    }},
    'unit-price': {run:function(v){
      var p1=N(v.p1),q1=N(v.q1),p2=N(v.p2),q2=N(v.q2);
      if(!p1||!q1||!p2||!q2) return [];
      var u1=p1/q1,u2=p2/q2;
      return [{ar:'سعر الوحدة (الأول)',en:'Unit price (1st)',val:money(u1)},
              {ar:'سعر الوحدة (التاني)',en:'Unit price (2nd)',val:money(u2)},
              {ar:'الأوفر',en:'Better buy',val:u1<u2?'الأول':'التاني'},
              {ar:'فرق السعر للوحدة',en:'Difference',val:money(Math.abs(u1-u2))}];
    }},
    'bmr': {run:function(v){
      var w=N(v.w),h=N(v.h),a=N(v.age),s=v.sex==='f'?-161:5; if(!w||!h||!a) return [];
      var b=10*w+6.25*h-5*a+s;
      return [{ar:'معدل الأيض الأساسي',en:'BMR',val:Math.round(b)+' كالوري/يوم'},
              {ar:'مع نشاط خفيف',en:'Light activity',val:Math.round(b*1.375)+' كالوري/يوم'},
              {ar:'مع نشاط متوسط',en:'Moderate activity',val:Math.round(b*1.55)+' كالوري/يوم'},
              {ar:'مع نشاط عالي',en:'High activity',val:Math.round(b*1.725)+' كالوري/يوم'}];
    }},
    'ideal-weight': {run:function(v){
      var h=N(v.h), s=v.sex==='f'?45.5:50; if(!h) return [];
      var inches=h/2.54, base=s+2.3*(inches-60);
      return [{ar:'الوزن المثالي (ديفاين)',en:'Ideal weight (Devine)',val:fmt(base)+' كجم'},
              {ar:'المدى المقبول',en:'Acceptable range',val:fmt(base*0.9)+' – '+fmt(base*1.1)+' كجم'}];
    }},
    'fuel-cost': {run:function(v){
      var d=N(v.dist),c=N(v.cons),p=N(v.price); if(!d||!c||!p) return [];
      var liters=d*c/100;
      return [{ar:'الوقود المطلوب',en:'Fuel needed',val:fmt(liters)+' لتر'},
              {ar:'تكلفة الرحلة',en:'Trip cost',val:money(liters*p)},
              {ar:'تكلفة كل ١٠٠ كم',en:'Cost per 100 km',val:money(c*p)}];
    }},
    'ratio': {run:function(v){
      var a=N(v.a),b=N(v.b); if(a==null||b==null||(!a&&!b)) return [];
      function gcd(x,y){x=Math.abs(x);y=Math.abs(y);while(y){var t=y;y=x%y;x=t;}return x||1;}
      var g=gcd(Math.round(a),Math.round(b));
      return [{ar:'النسبة المبسطة',en:'Simplified ratio',val:(a/g)+' : '+(b/g)},
              {ar:'بالقسمة',en:'As decimal',val:fmt(a/b)}];
    }},
    /* تواريخ */
    'hijri': {run:function(v){
      if(!v.date) return [];
      var d=new Date(v.date+'T12:00:00');
      if(isNaN(d)) return [];
      var f=new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura',{day:'numeric',month:'long',year:'numeric'});
      var parts=f.formatToParts(d), h={};
      parts.forEach(function(p){h[p.type]=p.value;});
      var iso=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura',{day:'numeric',month:'numeric',year:'numeric'}).format(d);
      return [{ar:'التاريخ الهجري',en:'Hijri date',val:(h.day||'')+' '+(h.month||'')+' '+(h.year||'')+' هـ'},
              {ar:'بصيغة رقمية',en:'Numeric',val:iso+' هـ'},
              {ar:'التاريخ الميلادي',en:'Gregorian',val:d.toLocaleDateString('ar-EG')}];
    }},
    'week-number': {run:function(v){
      if(!v.date) return [];
      var d=new Date(v.date+'T00:00:00');
      var t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));
      var day=t.getUTCDay()||7; t.setUTCDate(t.getUTCDate()+4-day);
      var y0=new Date(Date.UTC(t.getUTCFullYear(),0,1));
      var wk=Math.ceil(((t-y0)/86400000+1)/7);
      var days=['الأحد','الاتنين','التلات','الأربع','الخميس','الجمعة','السبت'];
      return [{ar:'رقم الأسبوع (ISO)',en:'ISO week',val:String(wk)},
              {ar:'يوم الأسبوع',en:'Weekday',val:days[d.getDay()]},
              {ar:'يوم في السنة',en:'Day of year',val:String(Math.floor((d-new Date(d.getFullYear(),0,0))/86400000))}];
    }},
    'timestamp': {run:function(v){
      var t=v.ts!==''&&v.ts!=null?parseInt(v.ts,10):null;
      if(t==null||isNaN(t)) return [];
      if(String(t).length===13) t=Math.floor(t/1000);
      var d=new Date(t*1000);
      return [{ar:'التاريخ',en:'Date',val:d.toLocaleString('ar-EG')},
              {ar:'UTC',en:'UTC',val:d.toISOString()},
              {ar:'من تاريخ النهارده',en:'From today',val:Math.round((d-Date.now())/86400000)+' يوم'}];
    }},
    'leap-year': {run:function(v){
      var y=N(v.year); if(!y) return [];
      var leap=(y%4===0&&y%100!==0)||y%400===0;
      return [{ar:'سنة كبيسة؟',en:'Leap year?',val:leap?'أيوه — ٣٦٦ يوم':'لأ — ٣٦٥ يوم'},
              {ar:'عدد أيام فبراير',en:'February days',val:leap?'29':'28'}];
    }},
    'days-until': {run:function(v){
      if(!v.date) return [];
      var d=new Date(v.date+'T00:00:00'), now=new Date(); now.setHours(0,0,0,0);
      var n=Math.round((d-now)/86400000);
      var days=['الأحد','الاتنين','التلات','الأربع','الخميس','الجمعة','السبت'];
      return [{ar:'فاضل',en:'Days left',val:n+' يوم'},{ar:'يوم الأسبوع',en:'Weekday',val:days[d.getDay()]},
              {ar:'الأسابيع',en:'Weeks',val:(n/7).toFixed(1)}];
    }},
    'business-days': {run:function(v){
      if(!v.from||!v.to) return [];
      var a=new Date(v.from+'T00:00:00'), b=new Date(v.to+'T00:00:00');
      if(b<a){var t=a;a=b;b=t;}
      var total=0, work=0, d=new Date(a);
      while(d<=b){ total++; var w=d.getDay(); if(w!==5&&w!==6) work++; d.setDate(d.getDate()+1); }
      return [{ar:'أيام العمل (بدون الجمعة والسبت)',en:'Business days (no Fri/Sat)',val:String(work)},
              {ar:'كل الأيام',en:'Total days',val:String(total)},
              {ar:'أيام الراحة',en:'Weekend days',val:String(total-work)}];
    }},
    /* ألوان */
    'hex-to-rgb': {run:function(v){
      var c=hex2rgb(v.color); if(!c) return [];
      return [{ar:'RGB',en:'RGB',val:'rgb('+c.join(', ')+')'},{ar:'Hex',en:'Hex',val:v.color.toUpperCase()},
              {ar:'HSL',en:'HSL',val:rgb2hsl(c).join(', ')}];
    }},
    'rgb-to-hex': {run:function(v){
      var r=N(v.r),g=N(v.g),b=N(v.b); if(r==null||g==null||b==null) return [];
      var hex='#'+[r,g,b].map(function(x){return Math.max(0,Math.min(255,Math.round(x))).toString(16).padStart(2,'0');}).join('');
      return [{ar:'Hex',en:'Hex',val:hex.toUpperCase()},{ar:'RGB',en:'RGB',val:'rgb('+r+', '+g+', '+b+')'}];
    }},
    'hex-to-hsl': {run:function(v){
      var c=hex2rgb(v.color); if(!c) return [];
      var h=rgb2hsl(c);
      return [{ar:'HSL',en:'HSL',val:'hsl('+h[0]+', '+h[1]+'%, '+h[2]+'%)'},{ar:'RGB',en:'RGB',val:c.join(', ')}];
    }},
    'hsl-to-hex': {run:function(v){
      var h=N(v.h),s=N(v.s),l=N(v.l); if(h==null||s==null||l==null) return [];
      var c=hsl2rgb(h,s,l);
      return [{ar:'Hex',en:'Hex',val:'#'+c.map(function(x){return x.toString(16).padStart(2,'0');}).join('').toUpperCase()},
              {ar:'RGB',en:'RGB',val:c.join(', ')}];
    }},
    'contrast': {run:function(v){
      var a=hex2rgb(v.c1), b=hex2rgb(v.c2); if(!a||!b) return [];
      var l1=lum(a), l2=lum(b);
      var ratio=(Math.max(l1,l2)+0.05)/(Math.min(l1,l2)+0.05);
      return [{ar:'نسبة التباين',en:'Contrast ratio',val:ratio.toFixed(2)+':1'},
              {ar:'نص عادي AA',en:'AA normal text',val:ratio>=4.5?'ينفع ✓':'مش كفاية ✗'},
              {ar:'نص كبير AA',en:'AA large text',val:ratio>=3?'ينفع ✓':'مش كفاية ✗'},
              {ar:'AAA',en:'AAA',val:ratio>=7?'ينفع ✓':'مش كفاية ✗'}];
    }},
    'tint-shade': {run:function(v){
      var c=hex2rgb(v.color); if(!c) return [];
      var p=(N(v.percent)||20)/100;
      var tint=c.map(function(x){return Math.round(x+(255-x)*p);});
      var shade=c.map(function(x){return Math.round(x*(1-p));});
      return [{ar:'أفتح',en:'Tint',val:'#'+toHex(tint)},{ar:'أغمق',en:'Shade',val:'#'+toHex(shade)}];
    }},
    'gradient': {run:function(v){
      var a=v.c1||'#7c3aed', b=v.c2||'#22d3ee', ang=N(v.angle)||135;
      return [{ar:'CSS',en:'CSS',val:'linear-gradient('+ang+'deg, '+a+', '+b+')'}];
    }},
    'palette': {run:function(v){
      var c=hex2rgb(v.color); if(!c) return [];
      var h=rgb2hsl(c), out=[];
      [0,30,60,180,300].forEach(function(off,i){
        var col=hsl2rgb((h[0]+off)%360,h[1],Math.min(90,Math.max(12,h[2]+(i-2)*8)));
        out.push({ar:'لون '+(i+1),en:'Color '+(i+1),val:'#'+toHex(col)});
      });
      return out;
    }}
  };

  /* مولّدات */
  var GEN = {
    'uuid': function(){ return [uuid()]; },
    'uuid-bulk': function(v){ var n=Math.min(50,Math.max(1,parseInt(v.count,10)||5)),o=[]; for(var i=0;i<n;i++)o.push(uuid()); return o; },
    'random-number': function(v){
      var a=parseInt(v.min,10)||0, b=parseInt(v.max,10)||100, n=Math.min(50,Math.max(1,parseInt(v.count,10)||1)), o=[];
      for(var i=0;i<n;i++){ var buf=new Uint32Array(1); crypto.getRandomValues(buf); o.push(a+(buf[0]%(b-a+1))); }
      return o;
    },
    'random-string': function(v){
      var len=Math.min(128,Math.max(1,parseInt(v.len,10)||16)), set='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
      var o='', arr=new Uint32Array(len); crypto.getRandomValues(arr);
      for(var i=0;i<len;i++) o+=set[arr[i]%set.length];
      return [o];
    },
    'pin-code': function(v){
      var len=Math.min(12,Math.max(3,parseInt(v.len,10)||4)), o='', arr=new Uint32Array(len); crypto.getRandomValues(arr);
      for(var i=0;i<len;i++) o+=arr[i]%10;
      return [o];
    },
    'passphrase': function(v){
      var words=['شمس','بحر','قمر','كتاب','باب','نور','طريق','بيت','شجرة','مفتاح','صوت','ريح','جبل','سحاب','قلم','ورد','حجر','نهر','ليل','صباح'];
      var n=Math.min(8,Math.max(2,parseInt(v.words,10)||4)), sep=v.sep||'-', arr=new Uint32Array(n); crypto.getRandomValues(arr);
      var out=[]; for(var i=0;i<n;i++) out.push(words[arr[i]%words.length]);
      return [out.join(sep)];
    },
    'dice': function(v){
      var sides=Math.max(2,parseInt(v.sides,10)||6), n=Math.min(20,Math.max(1,parseInt(v.count,10)||2)), o=[];
      var arr=new Uint32Array(n); crypto.getRandomValues(arr);
      for(var i=0;i<n;i++) o.push(String(1+(arr[i]%sides)));
      return [o.join(' · ')+'  (المجموع '+(o.reduce(function(a,b){return a+ +b;},0))+')'];
    },
    'coin-flip': function(v){
      var n=Math.min(50,Math.max(1,parseInt(v.count,10)||1)), o=[], arr=new Uint32Array(n); crypto.getRandomValues(arr);
      for(var i=0;i<n;i++) o.push(arr[i]%2?'صورة':'كتابة');
      return [o.join(' · ')];
    },
    'lorem-ar': function(v){
      var words='في هذا الموقع نقدم أدوات بسيطة تعمل داخل المتصفح دون رفع أي ملفات يمكنك استخدامها في أي وقت ومن أي جهاز بسرعة وخصوصية كاملة'.split(' ');
      var n=Math.min(300,Math.max(5,parseInt(v.count,10)||40)), o=[], arr=new Uint32Array(n); crypto.getRandomValues(arr);
      for(var i=0;i<n;i++) o.push(words[arr[i]%words.length]);
      return [o.join(' ')+'.'];
    },
    'lorem-en': function(v){
      var words='lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua'.split(' ');
      var n=Math.min(300,Math.max(5,parseInt(v.count,10)||40)), o=[], arr=new Uint32Array(n); crypto.getRandomValues(arr);
      for(var i=0;i<n;i++) o.push(words[arr[i]%words.length]);
      return [o.join(' ')+'.'];
    },
    'random-color': function(){
      var a=new Uint8Array(3); crypto.getRandomValues(a);
      return ['#'+Array.from(a).map(function(x){return x.toString(16).padStart(2,'0');}).join('').toUpperCase()];
    }
  };

  /* ---------- helpers ---------- */
  function money(v){ return Number(v).toLocaleString('en-US',{maximumFractionDigits:2})+' ج.م'; }
  function uuid(){
    if(crypto.randomUUID) return crypto.randomUUID();
    var a=new Uint8Array(16); crypto.getRandomValues(a); a[6]=(a[6]&0x0f)|0x40; a[8]=(a[8]&0x3f)|0x80;
    var h=Array.from(a).map(function(x){return x.toString(16).padStart(2,'0');}).join('');
    return h.slice(0,8)+'-'+h.slice(8,12)+'-'+h.slice(12,16)+'-'+h.slice(16,20)+'-'+h.slice(20);
  }
  function toHex(c){return c.map(function(x){return Math.max(0,Math.min(255,Math.round(x))).toString(16).padStart(2,'0');}).join('').toUpperCase();}
  function hex2rgb(h){
    if(!h) return null;
    h=h.trim().replace('#','');
    if(h.length===3) h=h.split('').map(function(c){return c+c;}).join('');
    if(!/^[0-9a-fA-F]{6}$/.test(h)) return null;
    return [parseInt(h.substr(0,2),16),parseInt(h.substr(2,2),16),parseInt(h.substr(4,2),16)];
  }
  function rgb2hsl(c){
    var r=c[0]/255,g=c[1]/255,b=c[2]/255,max=Math.max(r,g,b),min=Math.min(r,g,b),h=0,s=0,l=(max+min)/2;
    var d=max-min;
    if(d){ s=l>0.5?d/(2-max-min):d/(max+min);
      if(max===r) h=((g-b)/d+(g<b?6:0)); else if(max===g) h=(b-r)/d+2; else h=(r-g)/d+4;
      h*=60; }
    return [Math.round(h),Math.round(s*100),Math.round(l*100)];
  }
  function hsl2rgb(h,s,l){
    h=((h%360)+360)%360; s/=100; l/=100;
    var c=(1-Math.abs(2*l-1))*s, x=c*(1-Math.abs((h/60)%2-1)), m=l-c/2, r=0,g=0,b=0;
    if(h<60){r=c;g=x;} else if(h<120){r=x;g=c;} else if(h<180){g=c;b=x;}
    else if(h<240){g=x;b=c;} else if(h<300){r=x;b=c;} else {r=c;b=x;}
    return [(r+m)*255,(g+m)*255,(b+m)*255].map(function(v){return Math.round(v);});
  }
  function lum(c){
    var a=c.map(function(v){v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4);});
    return 0.2126*a[0]+0.7152*a[1]+0.0722*a[2];
  }

  /* ---------- واجهات ---------- */
  function $(id){return document.getElementById(id);}
  function setOut(rows){
    var box=$('out'); if(!box) return;
    box.innerHTML = rows.map(function(r){
      return '<div class="stat"><span data-ar="'+esc(r.ar)+'" data-en="'+esc(r.en||r.ar)+'">'+esc(r.ar)+'</span><b>'+esc(r.val)+'</b></div>';
    }).join('');
    if(window.SDQ_APPLY_LANG) window.SDQ_APPLY_LANG();
  }
  function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}

  window.SDQ = {
    /* text tools */
    initText: function(mode, opts){
      var input=$('in'), output=$('out-text');
      function run(){
        var v=input.value;
        try{ output.value = TX[mode] ? TX[mode](v, (opts&&$('opt')?$('opt').value:null)) : ''; }
        catch(e){ output.value='حصلت مشكلة: '+e.message; }
      }
      input.addEventListener('input',run);
      var opt=$('opt'); if(opt) opt.addEventListener('input',run);
      var cp=$('copy'); if(cp) cp.addEventListener('click',function(){ S.copy(output.value, cp); });
      var cl=$('clear'); if(cl) cl.addEventListener('click',function(){ input.value=''; run(); input.focus(); });
      var sw=$('swap'); if(sw) sw.addEventListener('click',function(){ input.value=output.value; run(); });
      run();
    },
    /* hash */
    initHash: async function(algo){
      var input=$('in'), out=$('out-text');
      async function run(){
        var data=enc.encode(input.value);
        try{
          var buf=await crypto.subtle.digest(algo.toUpperCase().replace('SHA','SHA-'), data);
          out.value=bytesToHex(new Uint8Array(buf));
        }catch(e){ out.value='المتصفح مش بيدعم الخوارزمية دي.'; }
      }
      input.addEventListener('input',run);
      var cp=$('copy'); if(cp) cp.addEventListener('click',function(){ S.copy(out.value,cp); });
      run();
    },
    /* unit pair */
    initUnit: function(cat, a, b){
      var input=$('in'), swap=$('swap');
      function run(){
        var v=parseFloat(input.value);
        var r=convert(cat,a,b,isNaN(v)?0:v);
        $('big').textContent=fmt(r)+' ';
        $('unit-label').textContent=(window.SDQ_LANG&&window.SDQ_LANG()==='en')?UNITS[cat].filter(function(x){return x[0]===b;})[0][2]:UNITS[cat].filter(function(x){return x[0]===b;})[1];
        var t=$('table'); if(t){
          var vals=[1,2,5,10,20,50,100,500,1000], rows='';
          vals.forEach(function(x){
            rows+='<div class="stat"><span>'+x+'</span><b>'+fmt(convert(cat,a,b,x))+'</b></div>';
          });
          t.innerHTML=rows;
        }
      }
      input.addEventListener('input',run);
      if(swap) swap.addEventListener('click',function(){
        var u=new URL(location.href); u.pathname=swap.dataset.href; location.href=u.toString();
      });
      run();
    },
    /* form tools */
    initForm: function(mode){
      var box=document.getElementById('form-fields');
      function vals(){
        var v={};
        box.querySelectorAll('[data-field]').forEach(function(el){ v[el.dataset.field]=el.value; });
        return v;
      }
      function run(){
        try{
          if(GEN[mode]){ var g=GEN[mode](vals()); var o=$('out-text'); if(o) o.value=g.join('\n'); return; }
          if(FORMS[mode]){
            var rows=FORMS[mode].run(vals());
            setOut(rows);
            var sw=$('swatch'); if(sw){ var c=vals().color||vals().c1; if(c&&hex2rgb(c)) sw.style.background=c; }
          }
        }catch(e){ var o2=$('out-text'); if(o2) o2.value='حصلت مشكلة: '+e.message; }
      }
      box.querySelectorAll('[data-field]').forEach(function(el){
        el.addEventListener('input',run); el.addEventListener('change',run);
      });
      var b=$('go'); if(b) b.addEventListener('click',run);
      var cp=$('copy'); if(cp) cp.addEventListener('click',function(){ S.copy($('out-text').value,cp); });
      run();
    },
    fmt: fmt, convert: convert
  };
})();
