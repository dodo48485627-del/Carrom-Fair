/* === #10 inline-script (L842) === */

(function(){
  var D={
   en:{loading:'Loading...',wait:'Please Wait...',
    'st:Loading images':'Loading images...','st:Loading sounds':'Loading sounds...','st:Loading game data':'Loading game data...',
    'st:Preparing carrom board':'Preparing carrom board...','st:Preparing pieces':'Preparing pieces...','st:Warming up physics':'Warming up physics...',
    login_h:'Login to get bonus gems and coins',save:'Save your stats!',google:'Login with Google',friends:'Play with your friends!',guest:'Play as Guest',
    legal1:'By playing our game, you confirm you accept our ',privacy_l:'privacy policy',legal2:' and ',terms_l:'terms and conditions.',legal3:'',
    privacy_b:'Privacy Policy',terms_b:'Terms & Conditions',offline:'Offline Mode',online:'Play Online',lang:'Language',lang_title:'Select Language',
    net_back_t:'You are back online!',net_back_m:'Play online with friends, or continue in Offline Mode.',
    net_off_t:'No internet connection',net_off_m:'Turn on your data to play online, or continue in Offline Mode.',
    offmatch_h:'Offline Match',offmatch_p:'(This is for testing, the real match will be built in the next step)',exit:'Exit Match',
    google_t:'Google login will be added in the next step',guest_t:'Guest mode will be added in the next step',page_t:'This page will be added in the next step',
    nonet_t:'No internet, turn on data first',online_t:'Online mode will be added in the next step'},
   bn:{loading:'লোড হচ্ছে...',wait:'অনুগ্রহ করে অপেক্ষা করুন...',
    'st:Loading images':'ছবি লোড হচ্ছে...','st:Loading sounds':'সাউন্ড লোড হচ্ছে...','st:Loading game data':'গেমের তথ্য লোড হচ্ছে...',
    'st:Preparing carrom board':'ক্যারম বোর্ড প্রস্তুত হচ্ছে...','st:Preparing pieces':'গুটি প্রস্তুত হচ্ছে...','st:Warming up physics':'ফিজিক্স প্রস্তুত হচ্ছে...',
    login_h:'বোনাস জেম ও কয়েন পেতে লগইন করুন',save:'আপনার স্ট্যাটাস সেভ করুন!',google:'গুগল দিয়ে লগইন করুন',friends:'বন্ধুদের সাথে খেলুন!',guest:'গেস্ট হিসেবে খেলুন',
    legal1:'আমাদের গেম খেলে আপনি নিশ্চিত করছেন যে আপনি আমাদের ',privacy_l:'প্রাইভেসি পলিসি',legal2:' ও ',terms_l:'শর্তাবলি',legal3:' মেনে নিচ্ছেন।',
    privacy_b:'প্রাইভেসি পলিসি',terms_b:'শর্তাবলি',offline:'অফলাইন মোড',online:'অনলাইনে খেলুন',lang:'ভাষা',lang_title:'ভাষা নির্বাচন করুন',
    net_back_t:'আপনি আবার অনলাইনে ফিরেছেন!',net_back_m:'বন্ধুদের সাথে অনলাইনে খেলুন, অথবা অফলাইন মোডে চালিয়ে যান।',
    net_off_t:'ইন্টারনেট সংযোগ নেই',net_off_m:'অনলাইনে খেলতে ডাটা অন করুন, অথবা অফলাইন মোডে চালিয়ে যান।',
    offmatch_h:'অফলাইন ম্যাচ',offmatch_p:'(এটা পরীক্ষার জন্য, আসল ম্যাচ পরের ধাপে বানাব)',exit:'ম্যাচ থেকে বের হন',
    google_t:'Google লগইন পরের ধাপে যোগ হবে',guest_t:'গেস্ট মোড পরের ধাপে যোগ হবে',page_t:'এই পেজ পরের ধাপে যোগ হবে',
    nonet_t:'ইন্টারনেট নেই, আগে ডাটা অন করো',online_t:'অনলাইন মোড পরের ধাপে যোগ হবে'},
   ar:{loading:'جارٍ التحميل...',wait:'يرجى الانتظار...',
    'st:Loading images':'جارٍ تحميل الصور...','st:Loading sounds':'جارٍ تحميل الأصوات...','st:Loading game data':'جارٍ تحميل بيانات اللعبة...',
    'st:Preparing carrom board':'جارٍ تجهيز لوح الكاروم...','st:Preparing pieces':'جارٍ تجهيز القطع...','st:Warming up physics':'جارٍ تهيئة الفيزياء...',
    login_h:'سجّل الدخول للحصول على جواهر وعملات إضافية',save:'احفظ إحصائياتك!',google:'تسجيل الدخول عبر Google',friends:'العب مع أصدقائك!',guest:'العب كضيف',
    legal1:'بلعبك لعبتنا، فإنك تؤكد موافقتك على ',privacy_l:'سياسة الخصوصية',legal2:' و',terms_l:'الشروط والأحكام',legal3:'.',
    privacy_b:'سياسة الخصوصية',terms_b:'الشروط والأحكام',offline:'وضع عدم الاتصال',online:'العب أونلاين',lang:'اللغة',lang_title:'اختر اللغة',
    net_back_t:'عدت متصلاً بالإنترنت!',net_back_m:'العب أونلاين مع الأصدقاء، أو تابع في وضع عدم الاتصال.',
    net_off_t:'لا يوجد اتصال بالإنترنت',net_off_m:'شغّل بيانات الهاتف للعب أونلاين، أو تابع في وضع عدم الاتصال.',
    offmatch_h:'مباراة بدون اتصال',offmatch_p:'(هذا للاختبار، وسنبني المباراة الفعلية في الخطوة التالية)',exit:'الخروج من المباراة',
    google_t:'سيتم إضافة تسجيل الدخول عبر Google في الخطوة التالية',guest_t:'سيتم إضافة وضع الضيف في الخطوة التالية',page_t:'ستتم إضافة هذه الصفحة في الخطوة التالية',
    nonet_t:'لا يوجد إنترنت، شغّل البيانات أولاً',online_t:'سيتم إضافة وضع الأونلاين في الخطوة التالية'},
   hi:{loading:'लोड हो रहा है...',wait:'कृपया प्रतीक्षा करें...',
    'st:Loading images':'चित्र लोड हो रहे हैं...','st:Loading sounds':'ध्वनियाँ लोड हो रही हैं...','st:Loading game data':'गेम डेटा लोड हो रहा है...',
    'st:Preparing carrom board':'कैरम बोर्ड तैयार हो रहा है...','st:Preparing pieces':'गोटियाँ तैयार हो रही हैं...','st:Warming up physics':'फिजिक्स तैयार हो रही है...',
    login_h:'बोनस जेम्स और सिक्के पाने के लिए लॉगिन करें',save:'अपने आँकड़े सेव करें!',google:'Google से लॉगिन करें',friends:'अपने दोस्तों के साथ खेलें!',guest:'गेस्ट के रूप में खेलें',
    legal1:'हमारा गेम खेलकर आप पुष्टि करते हैं कि आप हमारी ',privacy_l:'गोपनीयता नीति',legal2:' और ',terms_l:'नियम और शर्तें',legal3:' स्वीकार करते हैं।',
    privacy_b:'गोपनीयता नीति',terms_b:'नियम और शर्तें',offline:'ऑफलाइन मोड',online:'ऑनलाइन खेलें',lang:'भाषा',lang_title:'भाषा चुनें',
    net_back_t:'आप फिर से ऑनलाइन हैं!',net_back_m:'दोस्तों के साथ ऑनलाइन खेलें, या ऑफलाइन मोड में जारी रखें।',
    net_off_t:'इंटरनेट कनेक्शन नहीं है',net_off_m:'ऑनलाइन खेलने के लिए डेटा चालू करें, या ऑफलाइन मोड में जारी रखें।',
    offmatch_h:'ऑफलाइन मैच',offmatch_p:'(यह परीक्षण के लिए है, असली मैच अगले चरण में बनाएँगे)',exit:'मैच से बाहर निकलें',
    google_t:'Google लॉगिन अगले चरण में जोड़ा जाएगा',guest_t:'गेस्ट मोड अगले चरण में जोड़ा जाएगा',page_t:'यह पेज अगले चरण में जोड़ा जाएगा',
    nonet_t:'इंटरनेट नहीं है, पहले डेटा चालू करें',online_t:'ऑनलाइन मोड अगले चरण में जोड़ा जाएगा'}
  };
  var KEY='horizonarena_lang',cur='en';
  function t(k){return (D[cur]&&D[cur][k]!==undefined)?D[cur][k]:(D.en[k]!==undefined?D.en[k]:k);}
  function apply(){
    document.documentElement.lang=cur;document.documentElement.dir=(cur==='ar')?'rtl':'ltr';
    document.querySelectorAll('[data-i]').forEach(function(e){e.textContent=t(e.getAttribute('data-i'));});
    document.querySelectorAll('.lang-opt').forEach(function(b){b.classList.toggle('sel',b.getAttribute('data-lang')===cur);});
    document.dispatchEvent(new Event('langchange'));
  }
  function setLang(l){
    if(!D[l])l='en';cur=l;
    try{localStorage.setItem(KEY,l);}catch(e){}
    apply();
  }
  window.I18N={t:t,set:setLang,get:function(){return cur;},refresh:apply,add:function(l,o){for(var k in o)D[l][k]=o[k];}};
  // first launch is always English; afterwards the saved choice is used
  var saved='en';try{saved=localStorage.getItem(KEY)||'en';}catch(e){}
  cur=D[saved]?saved:'en';
  apply();
  var pop=document.getElementById('langPop');
  /* language popup: tick a language -> Save -> small loader (2 s) inside the popup -> language changes. Closed only with the X button. */
  var pend=cur,busy=false,sv=document.getElementById('lgSave'),svT=document.getElementById('lgSaveT');
  var SAVE={en:['Save','Saved'],bn:['সেভ','সেভ হয়েছে'],hi:['सहेजें','सहेजा गया'],ar:['حفظ','تم الحفظ']};
  function mark(){
    document.querySelectorAll('.lang-opt').forEach(function(b){b.classList.toggle('pick',b.getAttribute('data-lang')===pend);});
    var same=(pend===cur),w=SAVE[cur]||SAVE.en;
    svT.textContent=same?w[1]+(busy?'':' \u2713'):w[0];
    sv.classList.toggle('off',same||busy);sv.classList.toggle('ok',same&&!busy);
  }
  function open(){pend=cur;pop.classList.add('on');pop.setAttribute('aria-hidden','false');if(!busy)svT.textContent='';mark();if(pend===cur){svT.textContent=(SAVE[cur]||SAVE.en)[0];sv.classList.add('off');sv.classList.remove('ok');}}
  function close(){pop.classList.remove('on');pop.setAttribute('aria-hidden','true');}
  document.getElementById('langBtn').onclick=open;
  document.getElementById('langX').onclick=close;
  document.querySelectorAll('.lang-opt').forEach(function(b){
    b.onclick=function(){if(busy)return;pend=b.getAttribute('data-lang');mark();};
  });
  sv.onclick=function(){
    if(busy||pend===cur)return;
    busy=true;pop.classList.add('busy');
    var ld=document.getElementById('lgLd'),wt=document.getElementById('lgWt'),fl=document.getElementById('lgFill'),pc=document.getElementById('lgPct'),t0=Date.now(),D=100;
    ld.textContent=t('loading');wt.textContent=t('wait');fl.style.width='0%';pc.textContent='0%';
    (function tick(){
      var k=Math.min(1,(Date.now()-t0)/D),v=Math.round(k*100);fl.style.width=v+'%';pc.textContent=v+'%';
      if(k<1){setTimeout(tick,40);return;}
      setLang(pend);busy=false;pop.classList.remove('busy');mark();
    })();
  };
})();

/* === #11 inline-script (L938) === */

(function(){
  /* =====================================================================
   LOADING SCREEN = THE ONLY PLACE WHERE THE WHOLE GAME GETS LOADED
   Everything (all pictures, sounds, music, screens) must be fully loaded
   and decoded HERE, while the loading bar is shown. Until the bar reaches
   100% the login screen, home screen and menus stay hidden/sealed
   (see body.show-login / body.show-home). Nothing may load later.
   RULES FOR FUTURE EDITS:
     - Any new <img> placed anywhere in the page is picked up automatically
       by the "Loading images" task (it decodes every <img> in the document).
     - Any new external/data-URI image, sound or json: add its URL/data URI to MANIFEST below.
     - Any new background music/sfx decoder: make it expose a preload() and call it from the "Loading sounds" task.
   ===================================================================== */
var MAX_MS=1800, MIN_MS=250;           // safety cap 30s (never stuck forever), minimum 2.5s so the logo is seen
  var fill=document.getElementById('fill'),pct=document.getElementById('pct'),
      bar=document.querySelector('.bar'),app=document.getElementById('app'),
      stageEl=document.getElementById('stage');

  // ---- Assets to preload. Add real files later: images/sounds as URL or data: URI ----
  var MANIFEST={ images:[], sounds:[], data:[] };

  // resolves when the whole page (all scripts + <img> tags) exists, so tasks never run too early
  var pageReady=new Promise(function(ok){if(document.readyState==='complete')ok();else window.addEventListener('load',ok,{once:true});});
  var GC=window.GameCache={board:null,sprites:{},sounds:{},images:{},data:{},settings:{},audio:null};
  function mk(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;return c}

  // ---- Loading tasks (weight = share of the bar) ----
  var tasks=[
    {name:'Loading images',w:3,run:async function(){
      await Promise.all(MANIFEST.images.map(function(u){return new Promise(function(ok){
        var im=new Image();im.onload=function(){(im.decode?im.decode():Promise.resolve()).then(ok,ok);GC.images[u]=im};
        im.onerror=ok;im.src=u;});}));
      // ALL <img> in the page (logos, home banner, avatar, ...): wait until loaded AND decoded, so they appear instantly later
      await pageReady;
      var imgs=[].slice.call(document.images).filter(function(i){return i.getAttribute('src')&&i.getAttribute('loading')!=='lazy';});
      await Promise.all(imgs.map(function(i){return i.decode?i.decode().catch(function(){}):Promise.resolve();}));
      // pre-render the sealed screens once (layout + paint) so opening them later has no delay
      ['login','home','offMatch'].forEach(function(id){var e=document.getElementById(id);if(e)void e.offsetHeight;});
      await new Promise(function(r){requestAnimationFrame(function(){requestAnimationFrame(r);});});
      // pictures used by the style sheets + the match screen (see <script id="perf-js">)
      try{if(window.GamePerf)await GamePerf.preload();}catch(e){}
    }},
    {name:'Loading sounds',w:3,run:async function(){
      var AC=window.AudioContext||window.webkitAudioContext;
      if(AC){try{GC.audio=new AC();}catch(e){}}
      await Promise.all(MANIFEST.sounds.map(async function(u){
        try{var r=await fetch(u);var b=await r.arrayBuffer();
          if(GC.audio)GC.sounds[u]=await GC.audio.decodeAudioData(b);}catch(e){}}));
      // background music: decode the whole file now (during loading), not after
      await pageReady;
      try{if(window.GameMusic&&window.GameMusic.preload)await window.GameMusic.preload();}catch(e){}
    }},
    {name:'Loading game data',w:2,run:async function(){
      await Promise.all(MANIFEST.data.map(async function(u){
        try{GC.data[u]=await (await fetch(u)).json();}catch(e){}}));
      try{GC.settings=JSON.parse(localStorage.getItem('horizonarena_settings')||'{}');}catch(e){}
    }},
    {name:'Preparing carrom board',w:3,run:async function(){
      // pre-draw the board once so it never has to be redrawn during play
      var S=1024,c=mk(S,S),g=c.getContext('2d');
      g.fillStyle='#8a4f24';g.fillRect(0,0,S,S);
      g.fillStyle='#efd9a8';g.fillRect(70,70,S-140,S-140);
      g.fillStyle='#16100c';
      [[110,110],[S-110,110],[110,S-110],[S-110,S-110]].forEach(function(p){g.beginPath();g.arc(p[0],p[1],52,0,7);g.fill()});
      g.strokeStyle='#3a2a1c';g.lineWidth=4;g.beginPath();g.arc(S/2,S/2,150,0,7);g.stroke();
      g.strokeRect(210,210,S-420,S-420);
      GC.board=c;
    }},
    {name:'Preparing pieces',w:2,run:async function(){
      function disc(name,fill,edge,r){var c=mk(r*2+4,r*2+4),g=c.getContext('2d');
        g.fillStyle=fill;g.strokeStyle=edge;g.lineWidth=3;g.beginPath();g.arc(r+2,r+2,r,0,7);g.fill();g.stroke();GC.sprites[name]=c;}
      disc('white','#f6efe0','#bfae88',34);disc('black','#241d19','#000',34);
      disc('queen','#d1352b','#8c1f19',34);disc('striker','#e8b94a','#a97d1f',44);
    }},
    {name:'Warming up physics',w:3,run:async function(){
      // run a few thousand collision steps once so the browser optimizes the code
      var a=[],i,k,n=20;for(i=0;i<n;i++)a.push({x:Math.random()*500,y:Math.random()*500,vx:Math.random()*4-2,vy:Math.random()*4-2});
      for(k=0;k<400;k++){for(i=0;i<n;i++){var p=a[i];p.x+=p.vx;p.y+=p.vy;
        if(p.x<0||p.x>500)p.vx*=-1;if(p.y<0||p.y>500)p.vy*=-1;
        for(var j=i+1;j<n;j++){var q=a[j],dx=q.x-p.x,dy=q.y-p.y,d=dx*dx+dy*dy;if(d<400&&d>0){var m=(p.vx-q.vx)*dx+(p.vy-q.vy)*dy;p.vx-=m*dx/d;p.vy-=m*dy/d;q.vx+=m*dx/d;q.vy+=m*dy/d;}}}
        if(k%100===0)await new Promise(function(r){setTimeout(r,0)});}
    }}
  ];

  var totalW=tasks.reduce(function(s,t){return s+t.w},0),doneW=0,finished=false,shown=0,start=performance.now();
  tasks.forEach(function(t){t.p=Promise.resolve().then(t.run).catch(function(){}).then(function(){doneW+=t.w;});});
  var cur=0;function names(){for(var i=0;i<tasks.length;i++){}}
  // show the name of the first unfinished task
  var finishedTasks=0;tasks.forEach(function(t,i){t.p.then(function(){finishedTasks++;});});

  function setP(p){var n=Math.round(p*100);fill.style.width=n+'%';pct.textContent=n+'%';bar.setAttribute('aria-valuenow',n);}
  function stage(){
    var idx=0,acc=0;for(var i=0;i<tasks.length;i++){acc+=tasks[i].w;if(doneW<acc){idx=i;break;}idx=i;}
    stageEl.textContent=I18N.t('st:'+tasks[idx].name);
  }
  /* ---- Loading timeline (max 10s in total) ----
     1) device storage is requested at the start; all pictures, sounds and the match screen are prepared meanwhile
     2) the bar moves steadily the whole time (it never stands still) and reaches 100% after about 9s
     3) at 95% it waits only if some loading task is still unfinished
     4) hard limit: finished before 10s whatever happens */
  var HOLD2=0.95,RUN=550;
  function reserve(){ // try to claim device storage for the game (best effort, never blocks)
    try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(function(){});}catch(e){}
    try{if(navigator.storage&&navigator.storage.estimate)navigator.storage.estimate().catch(function(){});}catch(e){}
  }
  reserve();
  function frame(now){
    if(finished)return;
    var el=Math.max(0,now-start),real=doneW/totalW,target=Math.min(real>=1?1:HOLD2,el/RUN);
    if(el>=MAX_MS)target=1;            // never wait past 10s
    shown+=(target-shown)*0.25;if(target-shown<0.002)shown=target;
    setP(shown);stage();
    if(shown>=0.999||el>=MAX_MS+400){finish();return;}
    requestAnimationFrame(frame);
  }
  function finish(){
    if(finished)return;finished=true;setP(1);app.classList.add('done');
    window.__loadDone=1;document.dispatchEvent(new Event('loadingDone')); // next step: open the home screen here
  }
  window.finishNow=finish;
  requestAnimationFrame(frame);
})();

// ---- Login screen: opens when loading finishes ----
(function(){
  var toast=document.getElementById('toast'),tm;
  function say(m){toast.textContent=m;toast.classList.add('on');clearTimeout(tm);tm=setTimeout(function(){toast.classList.remove('on')},2200);}
  document.addEventListener('loadingDone',function(){
    function showLogin(){document.body.classList.add('show-login');
      document.getElementById('login').setAttribute('aria-hidden','false');}
    // an account that is still signed in (and the phone is online) goes straight into the game
    if(window.GameAccounts&&GameAccounts.tryAuto){
      GameAccounts.tryAuto().then(function(ok){if(!ok)showLogin();},showLogin);
    }else showLogin();
  });
  document.getElementById('googleBtn').onclick=function(){say(I18N.t('google_t'));};
  document.getElementById('guestBtn').onclick=function(){
    if(window.GameAccounts)GameAccounts.enter('guest');
    else{document.body.classList.add('show-home');document.getElementById('home').setAttribute('aria-hidden','false');}
  };
})();

// ---- Offline / online popup ----
(function(){
  var $=function(i){return document.getElementById(i)};
  var pop=$('netPop'),tI=$('popTitle'),mI=$('popMsg'),onB=$('popOn'),match=$('offMatch'),toast=$('toast'),tm;
  var st={online:navigator.onLine,inOffline:false};
  function say(m){toast.textContent=m;toast.classList.add('on');clearTimeout(tm);tm=setTimeout(function(){toast.classList.remove('on')},2200);}
  // Uses the phone's own online/offline signal, so no false popup when data is on.
  function probe(){return Promise.resolve(navigator.onLine);}
  function render(){
    if(st.online){tI.textContent=I18N.t('net_back_t');mI.textContent=I18N.t('net_back_m');onB.classList.remove('dis');}
    else{tI.textContent=I18N.t('net_off_t');mI.textContent=I18N.t('net_off_m');onB.classList.add('dis');}
  }
  function showPop(){render();pop.classList.add('on');pop.setAttribute('aria-hidden','false');}
  function hidePop(){pop.classList.remove('on');pop.setAttribute('aria-hidden','true');}
  function enterOffline(){hidePop();st.inOffline=true;match.classList.add('on');match.setAttribute('aria-hidden','false');}
  function openOffline(){st.fromHome=true;enterOffline();}   // Offline Mode button inside Settings
  function exitMatch(){   /* leaving a match never opens the online / offline pop-up */
    st.fromHome=false;st.inOffline=false;match.classList.remove('on');match.setAttribute('aria-hidden','true');
  }
  $('popX').onclick=hidePop;
  $('popOff').onclick=enterOffline;
  /* Offline Mode button (login page + Settings): first choose a table, then the offline match opens */
  var mp=$('modePop');
  function openModes(fromHome){mp._home=!!fromHome;mp.classList.add('on');mp.setAttribute('aria-hidden','false');}
  function closeModes(){mp.classList.remove('on');mp.setAttribute('aria-hidden','true');}
  $('modeX').onclick=closeModes;
  [].forEach.call(mp.querySelectorAll('.mp-opt'),function(b){b.onclick=function(){
    var m=b.getAttribute('data-mode');closeModes();
    window.GameNet.offlineMode=m;document.dispatchEvent(new CustomEvent('offlinemode',{detail:{mode:m}}));
    if(mp._home)st.fromHome=true;enterOffline();};});
  $('offBtn').onclick=function(){openModes(false);};
  $('exitMatch').onclick=exitMatch;
  function goOnline(){   /* Go-online button: loading screen (same as after opening an account) -> online home screen */
    hidePop();st.loading=true;
    if(match.classList.contains('on'))exitMatch();
    var run=(window.GameAccounts&&GameAccounts.tryAuto)?GameAccounts.tryAuto(true):Promise.resolve(false);
    run.catch(function(){return false;}).then(function(){
      st.loading=false;
      probe().then(function(ok){st.online=ok;if(!ok)showPop();});   /* no data connection after the loading -> the pop-up comes back */
    });
  }
  onB.onclick=function(){
    if(!st.online){say(I18N.t('nonet_t'));return;}
    goOnline();
  };
  function canShow(){return window.__loadDone&&!st.loading&&!match.classList.contains('on');}   /* never over loading, never over a running match */
  window.addEventListener('offline',function(){
    st.online=false;
    if(pop.classList.contains('on'))render();
    else if(canShow())showPop();
  });
  window.addEventListener('online',function(){
    probe().then(function(ok){st.online=ok;if(pop.classList.contains('on'))render();else if(ok&&canShow())showPop();});
  });
  document.addEventListener('visibilitychange',function(){
    if(document.visibilityState==='visible')probe().then(function(ok){st.online=ok;if(pop.classList.contains('on'))render();});
  });
  document.addEventListener('loadingDone',function(){probe().then(function(ok){st.online=ok;});});   /* start-up: only remember the state, no pop-up */
  document.addEventListener('langchange',function(){if(pop.classList.contains('on'))render();});
  window.GameNet={isOnline:function(){return st.online},openOffline:openOffline,chooseOffline:openModes,offlineMode:'carrom',exitMatch:exitMatch,showPopup:showPop};
})();

/* === #12 inline-script (L1143) === */

(function(){
  var A={
   en:{h_rewards:'Free Rewards',h_collect:'Collect Now!',h_lucky:'Lucky Shot',h_lead:'Leaderboards',h_ends:'Ends in:',h_spin:'SPIN',h_play:'Play',h_disc:'Disc Pool',h_carrom:'Carrom',h_free:'Freestyle',h_chest:'Chest Slot',h_home:'Home',h_friends:'Friends',h_equip:'Equipment',h_events:'Events',h_shop:'Shop',h_soon:'This feature will be added in the next step'},
   bn:{h_rewards:'ফ্রি রিওয়ার্ড',h_collect:'এখনই নিন!',h_lucky:'লাকি শট',h_lead:'লিডারবোর্ড',h_ends:'শেষ হতে:',h_spin:'স্পিন',h_play:'খেলুন',h_disc:'ডিস্ক পুল',h_carrom:'ক্যারম',h_free:'ফ্রিস্টাইল',h_chest:'চেস্ট স্লট',h_home:'হোম',h_friends:'বন্ধু',h_equip:'সরঞ্জাম',h_events:'ইভেন্ট',h_shop:'শপ',h_soon:'এই ফিচার পরের ধাপে যোগ হবে'},
   hi:{h_rewards:'फ्री रिवॉर्ड्स',h_collect:'अभी लें!',h_lucky:'लकी शॉट',h_lead:'लीडरबोर्ड',h_ends:'समाप्त होने में:',h_spin:'स्पिन',h_play:'खेलें',h_disc:'डिस्क पूल',h_carrom:'कैरम',h_free:'फ्रीस्टाइल',h_chest:'चेस्ट स्लॉट',h_home:'होम',h_friends:'दोस्त',h_equip:'उपकरण',h_events:'इवेंट्स',h_shop:'शॉप',h_soon:'यह फीचर अगले चरण में जोड़ा जाएगा'},
   ar:{h_rewards:'مكافآت مجانية',h_collect:'اجمع الآن!',h_lucky:'الضربة المحظوظة',h_lead:'لوحة المتصدرين',h_ends:'ينتهي خلال:',h_spin:'أدر',h_play:'العب',h_disc:'ديسك بول',h_carrom:'كاروم',h_free:'فري ستايل',h_chest:'خانة الصندوق',h_home:'الرئيسية',h_friends:'الأصدقاء',h_equip:'المعدات',h_events:'الأحداث',h_shop:'المتجر',h_soon:'ستتم إضافة هذه الميزة في الخطوة التالية'}
  };
  for(var l in A)I18N.add(l,A[l]);
  var A2={en:{set_t:'Settings',set_snd:'Sound',set_mus:'Music',set_vib:'Vibration',s_on:'ON',s_off:'OFF',h_prof:'Profile page will be added in the next step'},bn:{set_t:'সেটিংস',set_snd:'সাউন্ড',set_mus:'মিউজিক',set_vib:'ভাইব্রেশন',s_on:'চালু',s_off:'বন্ধ',h_prof:'প্রোফাইল পেজ পরের ধাপে যোগ হবে'},hi:{set_t:'सेटिंग्स',set_snd:'साउंड',set_mus:'म्यूज़िक',set_vib:'वाइब्रेशन',s_on:'चालू',s_off:'बंद',h_prof:'प्रोफ़ाइल पेज अगले चरण में जोड़ा जाएगा'},ar:{set_t:'الإعدادات',set_snd:'الصوت',set_mus:'الموسيقى',set_vib:'الاهتزاز',s_on:'تشغيل',s_off:'إيقاف',h_prof:'ستتم إضافة صفحة الملف الشخصي في الخطوة التالية'}};
  for(var l2 in A2)I18N.add(l2,A2[l2]);
  var H={gems:20,coins:4800,level:1},$=function(i){return document.getElementById(i)};
  function put(i,v){var e=$(i);if(e)e.textContent=v;}
  // ---- wallet: coins/gems earned in the game are saved and shown in the top bar ----
  var WK='horizonarena_wallet';
  try{var sv=JSON.parse(localStorage.getItem(WK)||'null');if(sv){H.coins=+sv.coins||0;H.gems=+sv.gems||0;H.level=+sv.level||1;H.avatar=sv.avatar||'';}}catch(e){}
  function save(){try{localStorage.setItem(WK,JSON.stringify(H));}catch(e){}}
  function fmt(n){n=Math.max(0,Math.floor(n));if(n>=1e5&&n<1e6)return Math.floor(n/1e3)+'K';return n>=1e6?(n/1e6).toFixed(1).replace(/\.0$/,'')+'M':n.toLocaleString('en-US').replace(/,/g,'\u00a0');}
  var shown={coins:H.coins,gems:H.gems},raf={};
  function draw(k,id,pid,bump){
    var from=shown[k],to=H[k],t0=performance.now(),dur=bump?700:0;
    cancelAnimationFrame(raf[k]);
    if(bump){var p=$(pid);p.classList.remove('gain');void p.offsetWidth;p.classList.add('gain');}
    (function step(now){var r=dur?Math.min(1,(now-t0)/dur):1,e=1-Math.pow(1-r,3);
      shown[k]=from+(to-from)*e;put(id,fmt(shown[k]));if(r<1)raf[k]=requestAnimationFrame(step);else{shown[k]=to;put(id,fmt(to));}})(t0);
  }
  function setAvatar(u){H.avatar=u||'';var a=$('hAvatar'),im=$('hAvImg');
    if(u){im.src=u;a.classList.add('has-img');}else{im.removeAttribute('src');a.classList.remove('has-img');}save();}
  function render(){draw('coins','hCoin','pCoin',false);draw('gems','hGem','pGem',false);put('hLv',H.level);}
  render();if(H.avatar)setAvatar(H.avatar);
  function addCoins(n){H.coins=Math.max(0,H.coins+(+n||0));save();draw('coins','hCoin','pCoin',true);}
  function addGems(n){H.gems=Math.max(0,H.gems+(+n||0));save();draw('gems','hGem','pGem',true);}
  document.addEventListener('horizon:reward',function(e){var d=e.detail||{};if(d.coins)addCoins(d.coins);if(d.gems)addGems(d.gems);});
  // ---- settings popup ----
  // ---- Settings page (blue page like Profile, green buttons): Login/Logout + Offline Mode ----
  I18N.add('en',{st_logout:'Logout',st_login:'Login'});
  I18N.add('bn',{st_logout:'লগ আউট',st_login:'লগইন'});
  I18N.add('hi',{st_logout:'लॉग आउट',st_login:'लॉग इन'});
  I18N.add('ar',{st_logout:'تسجيل الخروج',st_login:'تسجيل الدخول'});
  I18N.add('en',{st_prac:'Practice Mode'});I18N.add('bn',{st_prac:'প্র্যাকটিস মোড'});I18N.add('hi',{st_prac:'प्रैक्टिस मोड'});I18N.add('ar',{st_prac:'وضع التدريب'});
I18N.add('en',{"st_del": "Delete Guest ID", "st_delb": "Delete", "dg_t": "Delete Guest ID?", "dg_q": "Are you sure you want to delete your guest account?", "dg_1": "Your guest ID and username will be deleted for ever.", "dg_2": "All your coins, gems, level, XP and match history will be lost.", "dg_3": "Strikers, pucks, powers, pieces and boxes you collected will be lost.", "dg_4": "This cannot be undone and nothing can be recovered.", "dg_5": "If you open a guest account again, you get a brand-new ID with a different username and start from the beginning.", "dg_chk": "I understand and I want to delete my guest ID for ever.", "dg_no": "Cancel", "dg_ing": "Deleting..."});I18N.add('bn',{"st_del": "গেস্ট আইডি মুছুন", "st_delb": "মুছুন", "dg_t": "গেস্ট আইডি মুছে ফেলবেন?", "dg_q": "আপনি কি সত্যিই আপনার গেস্ট অ্যাকাউন্ট মুছে ফেলতে চান?", "dg_1": "আপনার গেস্ট আইডি ও ইউজারনেম চিরতরে মুছে যাবে।", "dg_2": "আপনার সব কয়েন, জেম, লেভেল, এক্সপি ও ম্যাচের ইতিহাস হারিয়ে যাবে।", "dg_3": "সংগ্রহ করা স্ট্রাইকার, গুটি, পাওয়ার, পিস ও বক্স সব হারিয়ে যাবে।", "dg_4": "এটা আর ফেরানো যাবে না এবং কিছুই ফিরে পাওয়া যাবে না।", "dg_5": "আবার গেস্ট অ্যাকাউন্ট খুললে একদম নতুন আইডি ও আলাদা ইউজারনেম পাবেন, আর সবকিছু প্রথম থেকে শুরু হবে।", "dg_chk": "আমি বুঝেছি এবং আমার গেস্ট আইডি চিরতরে মুছে ফেলতে চাই।", "dg_no": "বাতিল", "dg_ing": "মুছে ফেলা হচ্ছে..."});I18N.add('hi',{"st_del": "गेस्ट आईडी हटाएँ", "st_delb": "हटाएँ", "dg_t": "गेस्ट आईडी हटाएँ?", "dg_q": "क्या आप सच में अपना गेस्ट अकाउंट हटाना चाहते हैं?", "dg_1": "आपकी गेस्ट आईडी और यूज़रनेम हमेशा के लिए हट जाएंगे।", "dg_2": "आपके सभी कॉइन, जेम, लेवल, XP और मैच इतिहास खो जाएंगे।", "dg_3": "जमा किए स्ट्राइकर, गोटियाँ, पावर, पीस और बॉक्स सब खो जाएंगे।", "dg_4": "इसे वापस नहीं किया जा सकता और कुछ भी वापस नहीं मिलेगा।", "dg_5": "दोबारा गेस्ट अकाउंट खोलने पर बिल्कुल नई आईडी और अलग यूज़रनेम मिलेगा, और सब कुछ शुरू से होगा।", "dg_chk": "मैं समझता हूँ और अपनी गेस्ट आईडी हमेशा के लिए हटाना चाहता हूँ।", "dg_no": "रद्द करें", "dg_ing": "हटाया जा रहा है..."});I18N.add('ar',{"st_del": "حذف معرّف الضيف", "st_delb": "حذف", "dg_t": "حذف معرّف الضيف؟", "dg_q": "هل أنت متأكد أنك تريد حذف حساب الضيف؟", "dg_1": "سيتم حذف معرّف الضيف واسم المستخدم نهائيًا.", "dg_2": "ستفقد كل العملات والجواهر والمستوى والخبرة وسجل المباريات.", "dg_3": "ستفقد المضارب والأقراص والقوى والقطع والصناديق التي جمعتها.", "dg_4": "لا يمكن التراجع عن هذا ولا يمكن استعادة أي شيء.", "dg_5": "عند فتح حساب ضيف مرة أخرى ستحصل على معرّف جديد تمامًا واسم مستخدم مختلف وتبدأ من الصفر.", "dg_chk": "أفهم ذلك وأريد حذف معرّف الضيف نهائيًا.", "dg_no": "إلغاء", "dg_ing": "جارٍ الحذف..."});
  var STX={
    en:{st_account:'Account',st_play:'Play',st_view:'View',st_info:'Info',st_help:'Help & Support',st_terms:'Terms & Conditions',st_priv:'Privacy Policy',st_credits:'Credits',st_ver:'Version'},
    bn:{st_account:'অ্যাকাউন্ট',st_play:'খেলুন',st_view:'দেখুন',st_info:'তথ্য',st_help:'সাহায্য ও সাপোর্ট',st_terms:'শর্তাবলী',st_priv:'প্রাইভেসি পলিসি',st_credits:'ক্রেডিটস',st_ver:'ভার্সন'},
    hi:{st_account:'अकाउंट',st_play:'खेलें',st_view:'देखें',st_info:'जानकारी',st_help:'सहायता और सपोर्ट',st_terms:'नियम और शर्तें',st_priv:'गोपनीयता नीति',st_credits:'क्रेडिट्स',st_ver:'संस्करण'},
    ar:{st_account:'الحساب',st_play:'العب',st_view:'عرض',st_info:'معلومات',st_help:'المساعدة والدعم',st_terms:'الشروط والأحكام',st_priv:'سياسة الخصوصية',st_credits:'الاعتمادات',st_ver:'الإصدار'}};
  for(var xl in STX)I18N.add(xl,STX[xl]);
  var ICO_OUT='<svg viewBox="0 0 32 32" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M13 5H6v22h7"/><path d="M12 16h15M21 10l6 6-6 6"/></svg>';
  var ICO_OFF='<svg viewBox="0 0 32 32" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"><path d="M4 12c7-6 17-6 24 0M8 17c5-4 11-4 16 0M12 22c3-2 5-2 8 0"/><circle cx="16" cy="26" r="1.8" fill="#fff" stroke="none"/><path d="M5 5l22 22"/></svg>';
  function row(lb,btn){return '<div class="st-row">'+lb+btn+'</div>';}
  function vbtn(col,k,id){return '<button class="st-b '+col+'" type="button"'+(id?' id="'+id+'"':' data-soon="1"')+'><span data-i="'+k+'">'+k+'</span></button>';}
  var spg=document.createElement('div');spg.id='settingsPage';spg.setAttribute('aria-hidden','true');
  spg.innerHTML='<div class="st-in"><div class="st-title" data-i="set_t">Settings</div><div class="st-sc">'+
    row('<span class="st-lb" id="stAccL" data-i="st_account">Account</span>','<button class="st-b rd" id="stAcc" type="button">'+ICO_OUT+'<span id="stAccT" data-i="st_logout">Logout</span></button>')+
    row('<span class="st-lb" data-i="offline">Offline Mode</span>','<button class="st-b gr" id="stOff" type="button">'+ICO_OFF+'<span data-i="st_play">Play</span></button>')+
    row('<span class="st-lb" data-i="st_prac">Practice Mode</span>','<button class="st-b gr" id="stPrac" type="button"><span data-i="st_play">Play</span></button>')+
    row('<span class="st-lb" data-i="st_del">Delete Guest ID</span>','<button class="st-b rd" id="stDel" type="button"><span data-i="st_delb">Delete</span></button>')+
    '<div class="st-rb" data-i="st_info">Info</div>'+
    row('<span class="st-lb" data-i="lang">Language</span>','<button class="st-b pu" id="stLang" type="button"><span id="stLangT">English</span></button>')+
    row('<span class="st-lb" data-i="set_snd">Sound</span>','<button class="st-sound-toggle" id="stSnd" type="button" role="switch" aria-checked="true" aria-label="Sound"><span class="st-sound-knob"></span><span class="st-sound-state" id="stSndT" data-i="s_on">ON</span></button>')+
    '</div><div class="st-bar"><button class="st-bk" id="stBk" type="button" aria-label="Back"><svg viewBox="0 0 24 24" fill="#fff" stroke="#063a0c" stroke-width="1.2" stroke-linejoin="round"><path d="M2 12l9-8v5h11v6H11v5z"/></svg></button></div></div>';
  document.body.appendChild(spg);
  [].forEach.call(spg.querySelectorAll('[data-soon]'),function(b){b.onclick=function(){var t=$('toast');t.textContent=I18N.t('h_soon');t.classList.add('on');clearTimeout(t._t);t._t=setTimeout(function(){t.classList.remove('on')},2200);};});
  var LN={en:'English',bn:'বাংলা',hi:'हिन्दी',ar:'العربية'};
  $('stLang').onclick=function(){$('langBtn').click();};   // opens the same language chooser
  /* game sound ON / OFF (music + all sound effects), remembered on the phone */
  var SK='horizonarena_settings';
  function sndOn(){try{return JSON.parse(localStorage.getItem(SK)||'{}').sound!==false;}catch(e){return true;}}
  function sndSet(v){
    try{var o=JSON.parse(localStorage.getItem(SK)||'{}');o.sound=v;o.music=v;localStorage.setItem(SK,JSON.stringify(o));}catch(e){}
    if(window.GameCache&&GameCache.settings){GameCache.settings.sound=v;GameCache.settings.music=v;}
    if(window.GameMusic&&GameMusic.refresh)GameMusic.refresh();
  }
  window.GameSound={isOn:sndOn,set:sndSet};   // future sound effects: check GameSound.isOn() before playing
  function sndDraw(){
    var on=sndOn(),b=$('stSnd'),t=$('stSndT');
    b.classList.toggle('is-on',on);b.classList.toggle('is-off',!on);
    b.setAttribute('aria-checked',on?'true':'false');
    t.setAttribute('data-i',on?'s_on':'s_off');t.textContent=I18N.t(on?'s_on':'s_off');
  }
  $('stSnd').onclick=function(){sndSet(!sndOn());sndDraw();};
  function stDraw(){
    $('stLangT').textContent=LN[I18N.get()]||'English';sndDraw();
    var cu=window.GameAccounts&&GameAccounts.current(),t=$('stAccT'),k=cu?'st_logout':'st_login',l=$('stAccL');
    t.setAttribute('data-i',k);t.textContent=I18N.t(k);
    if(cu){l.removeAttribute('data-i');l.textContent=cu.username;}else{l.setAttribute('data-i','st_account');l.textContent=I18N.t('st_account');}
  }
  function setOpen(o){if(o)stDraw();spg.classList.toggle('on',o);spg.setAttribute('aria-hidden',o?'false':'true');}
  $('hSet').onclick=function(){spg.classList.remove('over','inm');setOpen(true);};
  $('stBk').onclick=function(){setOpen(false);};
  window.GameSettings={open:function(o,fromMatch){spg.classList.toggle('over',!!(o&&fromMatch));spg.classList.toggle('inm',!!(o&&fromMatch));setOpen(o);}};
  $('stOff').onclick=function(){if(window.GameNet&&GameNet.chooseOffline)GameNet.chooseOffline(true);};
  /* ---- Delete Guest ID: reasons + tick box, then 1 second loading, then it is gone for ever ---- */
  var dg=document.createElement('div');dg.id='delGuest';dg.setAttribute('aria-hidden','true');
  dg.innerHTML='<div class="dg-box"><div class="dg-t" data-i="dg_t"></div><div class="dg-q" data-i="dg_q"></div><ul class="dg-l"><li data-i="dg_1"></li><li data-i="dg_2"></li><li data-i="dg_3"></li><li data-i="dg_4"></li><li data-i="dg_5"></li></ul>'+
    '<label class="dg-c"><input type="checkbox" id="dgChk"><span class="dg-m"></span><span data-i="dg_chk"></span></label>'+
    '<div class="dg-b"><button type="button" class="st-b pu" id="dgNo"><span data-i="dg_no"></span></button><button type="button" class="st-b rd" id="dgYes" disabled><span data-i="st_delb"></span></button></div>'+
    '<div class="dg-ld"><i></i><span data-i="dg_ing"></span></div></div>';
  document.body.appendChild(dg);
  var dgs=document.createElement('style');dgs.textContent='#delGuest{position:fixed;inset:0;z-index:4200;display:none;align-items:center;justify-content:center;background:#10002ccc;padding:16px;box-sizing:border-box}#delGuest.on{display:flex}'+
   '#delGuest .dg-box{position:relative;width:min(100%,380px);max-height:92vh;overflow:auto;box-sizing:border-box;padding:16px 16px 14px;border-radius:20px;background:linear-gradient(180deg,#7a1fd0,#3a0a78);box-shadow:inset 0 0 0 3px #e6c8ff,0 10px 30px #000c;color:#fff;font-family:inherit;font-weight:800}'+
   '#delGuest .dg-t{text-align:center;font-size:22px;text-shadow:0 2px 0 #000a;margin-bottom:8px}#delGuest .dg-q{text-align:center;font-size:15px;margin-bottom:10px;color:#ffe6a8}'+
   '#delGuest .dg-l{margin:0 0 12px;padding:12px 12px 12px 30px;border-radius:14px;background:#220848;box-shadow:inset 0 3px 8px #000b;font-size:14px;line-height:1.4}#delGuest .dg-l li{margin:5px 0}'+
   '#delGuest .dg-c{display:flex;align-items:center;gap:10px;font-size:14px;line-height:1.3;margin-bottom:12px;cursor:pointer}#delGuest .dg-c input{position:absolute;opacity:0;pointer-events:none}'+
   '#delGuest .dg-m{flex:none;width:26px;height:26px;border-radius:7px;background:#220848;box-shadow:inset 0 2px 5px #000b,0 0 0 2px #e6c8ff;position:relative}'+
   '#delGuest .dg-c input:checked+.dg-m::after{content:"";position:absolute;left:8px;top:2px;width:7px;height:15px;border:solid #5cf03a;border-width:0 4px 4px 0;transform:rotate(45deg)}'+
   '#delGuest .dg-b{display:flex;gap:10px}#delGuest .dg-b .st-b{flex:1;min-width:0;height:44px}#delGuest .dg-b .st-b:disabled{filter:grayscale(.9) brightness(.6);pointer-events:none}'+
   '#delGuest .dg-b .st-b{border:0;border-radius:14px;color:#fff;font:inherit;font-size:17px;cursor:pointer;text-shadow:0 2px 0 #0007}#delGuest #dgNo{background:linear-gradient(180deg,#b06bff,#6a1fc0);box-shadow:0 4px 0 #2a0a55,inset 0 3px 0 #ffffff55}#delGuest #dgYes{background:linear-gradient(180deg,#ff6a6a,#c4121c);box-shadow:0 4px 0 #6a050a,inset 0 3px 0 #ffffff55}'+
   '#delGuest .dg-ld{display:none;position:absolute;inset:0;border-radius:20px;background:#220848f2;flex-direction:column;align-items:center;justify-content:center;gap:12px;font-size:17px}#delGuest.busy .dg-ld{display:flex}'+
   '#delGuest .dg-ld i{width:42px;height:42px;border-radius:50%;border:5px solid #ffffff33;border-top-color:#ffd23a;animation:dgSp .8s linear infinite}@keyframes dgSp{to{transform:rotate(360deg)}}';
  document.head.appendChild(dgs);
  function dgFill(){[].forEach.call(dg.querySelectorAll('[data-i]'),function(e){e.textContent=I18N.t(e.getAttribute('data-i'));});}
  dgFill();document.addEventListener('langchange',dgFill);
  var dgChk=$('dgChk'),dgYes=$('dgYes');
  dgChk.onchange=function(){dgYes.disabled=!dgChk.checked;};
  function dgOpen(o){dg.classList.toggle('on',o);dg.classList.remove('busy');dg.setAttribute('aria-hidden',o?'false':'true');if(o){dgChk.checked=false;dgYes.disabled=true;dgFill();}}
  $('stDel').onclick=function(){if(window.GameAccounts&&GameAccounts.current())dgOpen(true);};
  $('dgNo').onclick=function(){dgOpen(false);};
  dgYes.onclick=function(){
    if(!dgChk.checked)return;dg.classList.add('busy');
    var t0=Date.now(),job=(window.GameAccounts&&GameAccounts.remove)?GameAccounts.remove():Promise.resolve(false);
    job.then(function(){setTimeout(function(){
      dgOpen(false);setOpen(false);document.body.classList.remove('show-home');$('home').setAttribute('aria-hidden','true');
      document.body.classList.add('show-login');$('login').setAttribute('aria-hidden','false');
    },Math.max(0,1000-(Date.now()-t0)));});
  };
  $('stPrac').onclick=function(){setOpen(false);setTimeout(function(){if(window.GameTutorial&&GameTutorial.start)GameTutorial.start();},60);};   /* Practice Mode: the tutorial match, any time */
  $('stAcc').onclick=function(){
    var inn=window.GameAccounts&&GameAccounts.current();
    function toLogin(){
      setOpen(false);document.body.classList.remove('show-home');$('home').setAttribute('aria-hidden','true');
      document.body.classList.add('show-login');$('login').setAttribute('aria-hidden','false');
    }
    if(inn&&GameAccounts.logout)GameAccounts.logout().then(toLogin);else toLogin();
  };
  document.addEventListener('langchange',function(){if(spg.classList.contains('on'))stDraw();});
  function p2(n){return (n<10?'0':'')+n;}
  function cd(){ // leaderboard ends at the coming Monday 00:00
    var n=new Date(),e=new Date(n.getFullYear(),n.getMonth(),n.getDate()+((8-n.getDay())%7||7)),d=e-n;
    put('hCd',Math.floor(d/864e5)+'d '+p2(Math.floor(d%864e5/36e5))+'h '+p2(Math.floor(d%36e5/6e4))+'m');
  }
  cd();setInterval(cd,30000);
  var toast=$('toast'),tm;
  document.querySelectorAll('#home [data-soon]').forEach(function(e){
    e.onclick=function(){toast.textContent=I18N.t('h_soon');toast.classList.add('on');clearTimeout(tm);
      tm=setTimeout(function(){toast.classList.remove('on')},2200);};
  });
  $('hAvatar').onclick=function(){toast.textContent=I18N.t('h_prof');toast.classList.add('on');clearTimeout(tm);tm=setTimeout(function(){toast.classList.remove('on')},2200);};
  I18N.refresh();
  window.GameHome={data:H,addCoins:addCoins,addGems:addGems,setAvatar:setAvatar,
    load:function(d){d=d||{};H.coins=+d.coins||0;H.gems=+d.gems||0;H.level=+d.level||1;shown.coins=H.coins;shown.gems=H.gems;render();setAvatar(d.avatar||'');save();},
    setLevel:function(n){H.level=n;put('hLv',n);save();}};
})();

/* === #14 press-fx-js (L1307) === */

(function(){
  /* ---------- Dark while finger is held ---------- */
  var SEL='button,[role="button"],.h-av,.h-round,.h-gift,.h-spin,.h-chest,.h-play,.rf-av,.rf-btn,.rf-plus';
  var held=null,heldAt=0,heldX=0,heldY=0,heldPid=null,ignoreNativeClick=null;

  document.addEventListener('pointerdown',function(e){
    if(e.pointerType==='mouse'&&e.button!==0)return;
    var t=e.target.closest&&e.target.closest(SEL+',.ft-card,[data-nav],.h-play,.h-chest,[data-soon]');
    if(!t||t.disabled||t.getAttribute('aria-disabled')==='true')return;
    if(held)held.classList.remove('pressed');
    held=t;heldAt=Date.now();heldX=e.clientX;heldY=e.clientY;heldPid=e.pointerId;t.classList.add('pressed');
  },true);

  function end(e){
    if(!held)return;
    var t=held,canFire=e&&e.type==='pointerup'&&e.pointerId===heldPid&&Date.now()-heldAt>=500&&Math.hypot(e.clientX-heldX,e.clientY-heldY)<14;
    t.classList.remove('pressed');held=null;heldPid=null;
    if(canFire){
      ignoreNativeClick=t;
      var ev;
      try{ev=new MouseEvent('click',{bubbles:true,cancelable:true,view:window});t.dispatchEvent(ev);}catch(_){ }
      setTimeout(function(){if(ignoreNativeClick===t)ignoreNativeClick=null;},800);
    }
  }
  document.addEventListener('click',function(e){
    if(ignoreNativeClick&&e.isTrusted&&e.target.closest&&e.target.closest(SEL+',.ft-card,[data-nav],.h-play,.h-chest,[data-soon]')===ignoreNativeClick){
      e.preventDefault();e.stopImmediatePropagation();ignoreNativeClick=null;
    }
  },true);
  document.addEventListener('pointerup',end,true);
  document.addEventListener('pointercancel',function(e){end(null);},true);
  window.addEventListener('blur',function(e){end(e,false);});
  document.addEventListener('contextmenu',function(e){
    if(e.target.closest&&e.target.closest(SEL))e.preventDefault();
  },true);
})();

/* === #15 badge-js (L1345) === */

/* ---------- Red numbers on the bottom menu ----------
   The number = how many items that option has. Empty list = no number.
   To add content, put one id per item in the list, e.g.  events:['e1','e2','e3','e4']  shows 4.
   While the game runs:  GameBadges.add('events','e5')   GameBadges.remove('events','e5')   */
(function(){
  var ITEMS={home:[],friends:[],equipment:[],events:[],shop:[]};
  function draw(k){
    var b=document.querySelector('.h-nav button[data-nav="'+k+'"]');if(!b)return;
    var n=ITEMS[k].length,t=b.querySelector('.h-badge');
    if(!n){if(t)t.remove();return;}
    if(!t){t=document.createElement('i');t.className='h-badge';b.insertBefore(t,b.firstChild);}
    t.textContent=n>99?'99+':n;
  }
  window.GameBadges={
    add:function(k,id){if(ITEMS[k]&&ITEMS[k].indexOf(id)<0){ITEMS[k].push(id);draw(k);}},
    remove:function(k,id){var i=ITEMS[k]?ITEMS[k].indexOf(id):-1;if(i>=0){ITEMS[k].splice(i,1);draw(k);}},
    set:function(k,list){if(ITEMS[k]){ITEMS[k]=list.slice();draw(k);}},
    count:function(k){return ITEMS[k]?ITEMS[k].length:0;}
  };
  Object.keys(ITEMS).forEach(draw);
})();

/* === #17 banner-js (L1371) === */

/* =====================================================================
   HOME BANNER JS (separate module): loads the banner picture from
   #banner-image-data into #bannerImg. Only touches the banner.
   Public helper: window.HomeBanner.setImage(url)  -> swap the picture at runtime.
   ===================================================================== */
(function(){
  var GC=window.GameCache||(window.GameCache={board:null,sprites:{},sounds:{},images:{},data:{},settings:{},audio:null});
  function baseUrl(u){return String(u||'').replace(/([?&])r=\d+_\d+/g,'$1').replace(/[?&]$/,'');}
  function bustUrl(u,n){var b=baseUrl(u);if(!b)return '';return b+(b.indexOf('?')>=0?'&':'?')+'r='+n+'_'+Date.now();}
  function ensureImg(im,fallbackSrc){
    if(!im)return;
    var base=baseUrl(im.getAttribute('data-base-src')||fallbackSrc||im.getAttribute('src')||'');
    if(!base)return;
    im.setAttribute('data-base-src',base);
    if(!im._retryBound){
      im._retryBound=1;
      im.addEventListener('error',function(){
        var tries=(+im.getAttribute('data-retry')||0)+1;
        if(tries>4)return;
        im.setAttribute('data-retry',String(tries));
        setTimeout(function(){im.src=bustUrl(base,tries);},tries*160);
      });
      im.addEventListener('load',function(){
        im.removeAttribute('data-retry');
        if(im.decode)im.decode().catch(function(){});
        GC.images[base]=im;
      });
    }
    if(!im.getAttribute('src')){im.src=base;}
    else if(im.complete&&im.naturalWidth===0){
      var tries=(+im.getAttribute('data-retry')||0)+1;
      if(tries<=4){im.setAttribute('data-retry',String(tries));im.src=bustUrl(base,tries);}
    }
  }
  function verifyScreenImgs(root){
    if(!root)return;
    [].forEach.call(root.querySelectorAll('img'),function(im){
      if(im.getAttribute('src')||im.getAttribute('data-base-src'))ensureImg(im);
    });
  }
  window.GameImgEnsure={ensure:ensureImg,verify:verifyScreenImgs,baseUrl:baseUrl,bustUrl:bustUrl};

  var img=document.getElementById('bannerImg'),data=document.getElementById('banner-image-data');
  if(!img)return;
  function setImage(src){
    var clean=baseUrl(src);
    if(!clean)return;
    img.setAttribute('data-base-src',clean);
    if(baseUrl(img.getAttribute('src'))!==clean)img.src=clean;
    ensureImg(img,clean);
  }
  if(data&&data.textContent.trim())setImage(data.textContent.trim());
  ['omBoardImg','hGemIcon','hCoinIcon'].forEach(function(id){ensureImg(document.getElementById(id));});
  var homeEl=document.getElementById('home'),matchEl=document.getElementById('offMatch'),modeEl=document.getElementById('modePop');
  if(window.MutationObserver){
    new MutationObserver(function(){if(document.body.classList.contains('show-home')){verifyScreenImgs(homeEl);if(window.PlayMenu&&PlayMenu.verify)PlayMenu.verify();}}).observe(document.body,{attributes:true,attributeFilter:['class']});
    if(matchEl)new MutationObserver(function(){if(matchEl.classList.contains('on'))verifyScreenImgs(matchEl);}).observe(matchEl,{attributes:true,attributeFilter:['class']});
    if(modeEl)new MutationObserver(function(){if(modeEl.classList.contains('on'))verifyScreenImgs(modeEl);}).observe(modeEl,{attributes:true,attributeFilter:['class']});
  }
  document.addEventListener('loadingDone',function(){
    verifyScreenImgs(homeEl);
    verifyScreenImgs(matchEl);
    verifyScreenImgs(modeEl);
    if(window.PlayMenu&&PlayMenu.verify)PlayMenu.verify();
  });
  window.HomeBanner={setImage:setImage,el:document.getElementById('homeBanner'),content:document.getElementById('bannerContent')};
})();

/* === #21 playmenu-js (L1388) === */

/* =====================================================================
   PLAY MENU JS (separate module). Mounts 3 buttons on top of the banner
   layer (#bannerContent) - falls back to #home if the banner is missing.
   Public: window.PlayMenu.onSelect = function(mode){...}
           mode = 'disc' | 'carrom' | 'freestyle'
   Also fires a document event 'playmenu:select' (detail.mode).
   ===================================================================== */
(function(){
  var MODES=[
    {mode:'disc',     img:'playmenu-img-disc',   label:'Play Disc Pool'},
    {mode:'carrom',   img:'playmenu-img-carrom', label:'Play Carrom'},
    {mode:'freestyle',img:'playmenu-img-free',   label:'Play Freestyle'}
  ];
  var host=document.getElementById('bannerContent')||document.getElementById('home');
  if(!host)return;
  var menu=document.createElement('div');menu.id='playMenu';
  var toast=document.getElementById('toast'),tm;
  var GC=window.GameCache||(window.GameCache={images:{}});
  function soon(){ /* temporary: until the game modes are connected */
    if(!toast||!window.I18N)return;
    toast.textContent=I18N.t('h_soon');toast.classList.add('on');
    clearTimeout(tm);tm=setTimeout(function(){toast.classList.remove('on')},2200);
  }
  function applyBg(b,src){
    if(!b||!src)return;
    b.style.backgroundImage='url("'+src+'")';
    var sh=b.querySelector('.pm-shine');
    if(sh)sh.style.webkitMaskImage=sh.style.maskImage='url("'+src+'")';
  }
  function preloadBtn(b,rawSrc){
    var helper=window.GameImgEnsure;
    var base=helper?helper.baseUrl(rawSrc):rawSrc;
    if(!base)return;
    b.setAttribute('data-bg-src',base);
    var cached=GC.images[base];
    if(cached&&cached.complete&&cached.naturalWidth>0){
      applyBg(b,cached.currentSrc||cached.src||base);
      return;
    }
    var probe=new Image();
    var tries=0;
    probe.onload=function(){
      GC.images[base]=probe;
      if(probe.decode)probe.decode().catch(function(){});
      applyBg(b,probe.currentSrc||probe.src||base);
    };
    probe.onerror=function(){
      tries++;
      if(tries>4)return;
      setTimeout(function(){
        probe.src=helper?helper.bustUrl(base,tries):(base+'?r='+tries+'_'+Date.now());
      },tries*160);
    };
    probe.src=base;
  }
  var api={el:menu,onSelect:null,
    setImage:function(mode,src){
      var b=menu.querySelector('[data-mode="'+mode+'"]');
      if(!b)return;
      applyBg(b,src);
      preloadBtn(b,src);
    },
    verify:function(){
      [].forEach.call(menu.querySelectorAll('.pm-btn'),function(b){
        var base=b.getAttribute('data-bg-src');
        var cached=base&&GC.images[base];
        if(base&&(!cached||!cached.complete||cached.naturalWidth===0))preloadBtn(b,base);
      });
    }};
  MODES.forEach(function(m){
    var b=document.createElement('button');
    b.type='button';b.className='pm-btn';b.setAttribute('data-mode',m.mode);b.setAttribute('aria-label',m.label);
    var d=document.getElementById(m.img);
    if(d&&d.textContent.trim()){
      var src=d.textContent.trim();
      var sh=document.createElement('span');sh.className='pm-shine';
      b.appendChild(sh);
      applyBg(b,src);
      preloadBtn(b,src);
    }
    b.addEventListener('click',function(){
      document.dispatchEvent(new CustomEvent('playmenu:select',{detail:{mode:m.mode}}));
      if((m.mode==='freestyle'||m.mode==='carrom'||m.mode==='disc') && window.TableSelect)window.TableSelect.open(m.mode);else if(typeof api.onSelect==='function')api.onSelect(m.mode);else soon();
    });
    menu.appendChild(b);
  });
  host.appendChild(menu);
  window.PlayMenu=api;
})();

/* === #24 topicons-js (L1432) === */

/* TOP BAR ICONS JS (separate module): puts the pictures into the gem/coin pills
   and adds the shine (light sweep + twinkling star) on top of each icon. */
(function(){
  [['hGemIcon','topicons-img-gem','gem'],['hCoinIcon','topicons-img-coin','coin']].forEach(function(x){
    var img=document.getElementById(x[0]),d=document.getElementById(x[1]);
    if(!img||!d||!d.textContent.trim())return;
    var src=d.textContent.trim();img.src=src;
    var sh=document.createElement('span');sh.className='ti-shine '+x[2];
    sh.style.webkitMaskImage=sh.style.maskImage='url("'+src+'")';
    var st=document.createElement('span');st.className='ti-star '+x[2];
    img.insertAdjacentElement('afterend',sh);sh.insertAdjacentElement('afterend',st);
  });
})();

/* === #25 loginshine-js (L1447) === */

/* LOGIN BUTTON SHINE JS (separate module): adds the shine layer to the two login buttons. */
(function(){
  ['googleBtn','guestBtn'].forEach(function(id){
    var b=document.getElementById(id);
    if(b){var sh=document.createElement('span');sh.className='ls-shine';b.appendChild(sh);}
  });
})();
