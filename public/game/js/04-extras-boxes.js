/* === #57 home-extras-js (L3575) === */

/* HOME EXTRAS (separate module). Mounts, on top of the Play menu:
   - 3 options above the logo: Free Rewards, Lucky Shot, Leaderboards
   - the gift box (left of the logo) and the spin wheel (right of the logo)
   Public: window.HomeExtras.onSelect = function(id){...}   id = 'rewards'|'lucky'|'leader'|'gift'|'spin'
   Also fires a document event 'homeextra:select' (detail.id). Until a function is connected it shows the "coming soon" toast. */
(function(){
  var menu=document.getElementById('playMenu');if(!menu)return;
  var ex=document.createElement('div');ex.id='homeExtras';
  var toast=document.getElementById('toast'),tm;
  function soon(){if(!toast||!window.I18N)return;toast.textContent=I18N.t('h_soon');toast.classList.add('on');clearTimeout(tm);tm=setTimeout(function(){toast.classList.remove('on')},2200);}
  var api={el:ex,onSelect:null,
/* Free Rewards number: HomeExtras.setBadge('rewards',3) shows a red 3; 0 hides it (shown only when rewards are ready to collect) */
setBadge:function(id,n){var b=ex.querySelector('.hx-btn[data-hx="'+id+'"] .hx-n');if(!b)return;n=+n||0;b.hidden=n<=0;b.textContent=n>99?'99+':n;}};
  /* The words on the 3 buttons are REAL text (so they follow the game language). Keys come from I18N (h_rewards, h_collect, h_lucky, h_lead, h_ends). */
  var TX={rewards:[['t1','h_rewards'],['t2 g','h_collect']],lucky:[['t1','h_lucky']],leader:[['t1','h_lead'],['t2 g s','h_ends',1]]};
  var LBL={rewards:'h_rewards',lucky:'h_lucky',leader:'h_lead'};
  function ends(){var n=new Date(),e=new Date(n.getFullYear(),n.getMonth(),n.getDate()+((8-n.getDay())%7||7)),d=e-n,p=function(v){return (v<10?'0':'')+v};
    return Math.floor(d/864e5)+'d '+p(Math.floor(d%864e5/36e5))+'h '+p(Math.floor(d%36e5/6e4))+'m';}
  function fit(box){var b=box.firstChild,max=box.parentNode.clientWidth*.86;b.style.fontSize='';
    var fs=parseFloat(getComputedStyle(b).fontSize)||12;while(b.getBoundingClientRect().width>max&&fs>5){fs-=.5;b.style.fontSize=fs+'px';}}
  function addText(btn,id){
    TX[id].forEach(function(r){var d=document.createElement('div');d.className='hx-tx '+r[0];var b=document.createElement('b');b.setAttribute('data-hxk',r[1]);if(r[2])b.setAttribute('data-hxc','1');d.appendChild(b);btn.appendChild(d);});
    paint(btn,id);}
  function paint(btn,id){
    btn.setAttribute('aria-label',I18N.t(LBL[id]));
    [].forEach.call(btn.querySelectorAll('.hx-tx'),function(d){var b=d.firstChild;b.textContent=I18N.t(b.getAttribute('data-hxk'))+(b.getAttribute('data-hxc')?' '+ends():'');fit(d);});}
  function repaint(){[].forEach.call(document.querySelectorAll('#homeExtras .hx-btn'),function(b){paint(b,b.getAttribute('data-hx'));});}
  document.addEventListener('langchange',function(){repaint();setTimeout(repaint,60);});
  window.addEventListener('resize',repaint);
  setInterval(repaint,30000);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(repaint);
  window.addEventListener('load',function(){repaint();setTimeout(repaint,300);});
  /* Tap handling for every home button: the action runs on finger-up (small finger drift and slow taps are fine)
     and also on click; a short guard stops it from running twice for one tap. */
  function wire(b,id){
    var last=0,down=null;
    function go(){var n=Date.now();if(n-last<450)return;last=n;
      document.dispatchEvent(new CustomEvent('homeextra:select',{detail:{id:id}}));
      try{if(typeof api.onSelect==='function')api.onSelect(id);else soon();}catch(err){console.error(err);}}
    b.addEventListener('pointerdown',function(e){down={x:e.clientX,y:e.clientY,t:Date.now(),id:e.pointerId};});
    b.addEventListener('pointerup',function(e){
      if(!down||down.id!==e.pointerId)return;
      var d=Math.hypot(e.clientX-down.x,e.clientY-down.y),dt=Date.now()-down.t;down=null;
      if(d<28&&dt<1500)go();});
    b.addEventListener('pointercancel',function(){down=null;});
    b.addEventListener('click',go);
  }
  function make(id,label,cls,weight){
    var d=document.getElementById('hx-img-'+id);if(!d||!d.textContent.trim())return null;
    var b=document.createElement('button');b.type='button';b.className=cls;b.setAttribute('data-hx',id);b.setAttribute('aria-label',label);
    if(weight)b.style.flex=weight+' 1 0';
    var im=document.createElement('img');im.alt='';im.draggable=false;im.src=d.textContent.trim();b.appendChild(im);
    if(TX[id])addText(b,id);
if(id==='rewards'){var nb=document.createElement('i');nb.className='hx-n rd';nb.hidden=true;b.appendChild(nb);}
    wire(b,id);
    return b;
  }
  var row=document.createElement('div');row.className='hx-row';
  [['rewards','Free Rewards',420],['lucky','Lucky Shot',400],['leader','Leaderboards',380]].forEach(function(m){var b=make(m[0],m[1],'hx-btn',m[2]);if(b)row.appendChild(b);});
  ex.appendChild(row);
  /* SPIN WHEEL: drawn here with code (no picture). Only the red/white wheel turns. Its word comes from I18N key h_spin. */
  function makeSpin(){
    var P=function(a,r){var t=(a-90)*Math.PI/180;return (150+r*Math.cos(t)).toFixed(2)+' '+(160+r*Math.sin(t)).toFixed(2);};
    var w='',i,st='';
    for(i=0;i<16;i++)w+='<path d="M150 160L'+P(i*22.5,106)+'A106 106 0 0 1 '+P(i*22.5+22.5,106)+'Z" fill="'+(i%2?'#fff6ef':'#e0202b')+'"/>';
    for(i=0;i<20;i++)st+='<circle cx="'+P(i*18,126).split(' ')[0]+'" cy="'+P(i*18,126).split(' ')[1]+'" r="4.6" fill="#fff3a0" stroke="#c77a00" stroke-width="1.4"/>';
    var b=document.createElement('button');b.type='button';b.className='hx-side hx-spin';b.setAttribute('data-hx','spin');b.setAttribute('aria-label','Spin');
    b.innerHTML='<svg viewBox="0 0 300 325" aria-hidden="true"><defs>'+
      '<linearGradient id="hxG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff07a"/><stop offset=".5" stop-color="#ffc400"/><stop offset="1" stop-color="#e58a00"/></linearGradient>'+
      '<linearGradient id="hxR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff5a4a"/><stop offset=".55" stop-color="#e01616"/><stop offset="1" stop-color="#a80808"/></linearGradient>'+
      '<radialGradient id="hxS" cx=".5" cy=".5" r=".5"><stop offset=".6" stop-color="#0000"/><stop offset="1" stop-color="#0004"/></radialGradient></defs>'+
      '<circle cx="150" cy="160" r="143" fill="url(#hxG)" stroke="#b86a00" stroke-width="5"/>'+
      '<circle cx="150" cy="160" r="116" fill="#d98a00" stroke="#9a5600" stroke-width="3"/>'+st+
      '<g class="hx-wheel">'+w+'</g><circle cx="150" cy="160" r="106" fill="url(#hxS)"/><circle cx="150" cy="160" r="106" fill="none" stroke="#8a4a00" stroke-width="3"/>'+
      '<circle cx="150" cy="160" r="17" fill="url(#hxG)" stroke="#a85a00" stroke-width="3"/><circle cx="145" cy="155" r="5" fill="#fffbd0"/>'+
      '<path d="M150 86L131 58A26 26 0 1 1 169 58Z" fill="url(#hxG)" stroke="#b86a00" stroke-width="4" stroke-linejoin="round"/><circle cx="150" cy="40" r="10" fill="#fff6c8" stroke="#c77a00" stroke-width="2"/>'+
      '<path d="M2 252L38 244V292L2 300L20 276Z" fill="#a80808"/><path d="M298 252L262 244V292L298 300L280 276Z" fill="#a80808"/>'+
      '<path d="M18 236Q150 214 282 236V288Q150 308 18 288Z" fill="url(#hxR)" stroke="#7a0000" stroke-width="4" stroke-linejoin="round"/>'+
      '<text x="150" y="278" text-anchor="middle" font-family="system-ui,Arial,sans-serif" font-weight="900" font-size="62" fill="#ffd21a" stroke="#7a1d00" stroke-width="9" paint-order="stroke" stroke-linejoin="round" data-i="h_spin">SPIN</text></svg>';
    wire(b,'spin');
    return b;
  }
  var g=make('gift','Gift','hx-side hx-gift'),s=makeSpin();
  if(g)ex.appendChild(g);if(s)ex.appendChild(s);
  menu.appendChild(ex);
  window.HomeExtras=api;
})();

/* === #60 offline-ten-second-clock-js (L3680) === */

(function(){
  var match=document.getElementById('offMatch');if(!match)return;
  var D=20,raf=0,started=0,side='bottom',running=false,expired=false,els={};
  // Clock-wipe on the profile icon of the player whose turn it is (20 seconds):
  // the icon starts fully covered in green and the cover sweeps away clockwise from 12 o'clock.
  function add(id){var host=document.getElementById(id);if(!host||!host.querySelector('.mp-av'))return;
    var o=document.createElement('div');o.className='mp-clock';o.setAttribute('aria-hidden','true');host.appendChild(o);els[id]={ov:o};}
  add('mp1');add('mp2');
  function paint(ms){var left=Math.max(0,ms),frac=Math.min(1,left/(D*1000)),act=window.isOnlineMatch?(side==='top'?'mp1':'mp2'):(side==='top'?'mp2':'mp1');
    ['mp1','mp2'].forEach(function(id){var e=els[id];if(!e)return;var on=(id===act)&&running;
      e.ov.classList.toggle('on',on);if(on)e.ov.style.setProperty('--t',((1-frac)*100).toFixed(2)+'%');});
  }
  function stop(){running=false;if(raf){cancelAnimationFrame(raf);raf=0;}paint(D*1000);}
  function frame(now){if(!running)return;var elapsed=now-started,remain=D*1000-elapsed;paint(remain);if(remain<=0){running=false;raf=0;expired=true;var bar=window.GameStrikerBar;if(!window.isOnlineMatch&&bar){var old=side;bar.foul(old);side=bar.active;start(side);}return;}raf=requestAnimationFrame(frame);}
  function start(s){if(!match.classList.contains('on'))return;stop();side=s||((window.GameStrikerBar&&GameStrikerBar.active)||'bottom');expired=false;started=performance.now();running=true;paint(D*1000);raf=requestAnimationFrame(frame);}
  window.OfflineTurnClock={start:start,hit:function(){stop();},canHit:function(){return !expired;},state:function(){return {side:side,running:running,expired:expired};}};
  var was=false;new MutationObserver(function(){var on=match.classList.contains('on');if(on&&!was)start((window.GameStrikerBar&&GameStrikerBar.active)||'bottom');if(!on&&was)stop();was=on;}).observe(match,{attributes:true,attributeFilter:['class']});
})();

/* === #62 boxes-js (L3779) === */

/* =====================================================================
   EVENT BOXES (separate module)  ->  window.EventBoxes
   Opens from the gift box on the Home screen (HomeExtras id 'gift').
   - 5 boxes: 1h, 2h, 4h, 7h, 10h.  Each box looks better than the one before (wood > silver > gold > royal > legendary).
   - "Open" starts the timer. Only ONE box can count down at a time. When the time is over the box unlocks by itself;
     press "Open" again to open it: chest drops, lid opens, reward cards pop out (coins, gems, striker / puck pieces).
   - Pieces: when a striker / puck gets all its pieces it is unlocked (GameEquipment.unlock). Counts show on the Equipment cards.
   - Timers use the real clock, so they keep running while the game is closed. Data is saved per account.
   TUNING: EventBoxes.config.hours / .rewards ; test: EventBoxes.skip(i) finishes box i at once.
   ===================================================================== */
(function(){
  var home=document.getElementById('home');if(!home||!window.HomeExtras||!window.I18N)return;
  var $=function(i){return document.getElementById(i)};
  var CFG={
    seconds:[30,1800,3600,10800,25200],   // 30 sec, 30 min, 1 h, 3 h, 7 h
    // per box: coins [min,max], gems [min,max], piece cards, pieces per card [min,max]
    cheap:{strikers:['Sagar','Vortex','Shila','Bokul'],pucks:['Ivory','Scarlet','Sapphire','Jade']},   // the Starter box only gives these (low-value) pieces
    rewards:[{c:[100,250],g:[1,1],cards:1,p:[1,2]},{c:[300,700],g:[1,3],cards:1,p:[1,2]},{c:[800,1500],g:[3,6],cards:1,p:[2,3]},{c:[1600,3200],g:[6,12],cards:2,p:[2,4]},
             {c:[3500,6500],g:[12,25],cards:2,p:[3,6]},{c:[8000,15000],g:[30,60],cards:3,p:[4,8]}],
    need:{power:10,striker:{Comet:15,Thunder:15,Phoenix:15,Sagar:15,Mayur:15,Dhruva:15,Vortex:15,Rangdhanu:15,Shila:15,Bokul:15},puck:100},
    rarity:{Comet:'mythic',Thunder:'mythic',Phoenix:'mythic',Dhruva:'legendary',Rangdhanu:'legendary',Mayur:'epic',Sagar:'rare',Vortex:'rare',Shila:'standard',Bokul:'standard'}
  };
  var TM=[0,2,3,4,5];   // look of each row: starter, silver, golden, royal, legendary
  [0,0,0,0,0,0].forEach(function(n,i){CFG.rewards[i].pw=n;});   // power cards are OFF in the boxes: powers now unlock with POWER TOKENS (see GamePowerTokens below)
  var TX={
    en:{bx_t:'Event Boxes',bx_open:'Open',bx_wait:'Opening...',bx_busy:'Another box is already opening',bx_tap:'Tap anywhere to collect',bx_got:'You Got:',bx_coins:'Coins',bx_gems:'Gems',bx_unl:'Unlocked!',bx_hr:'Hour',bx_hrs:'Hours',bx_ready:'Ready!',bx_rep:'Repeated pieces! You get:',bx_pcs:'pieces',
      bx_power:'Power',bx_min:'Minutes',bx_n0:'Starter Box',bx_sec:'Seconds',bx_n1:'Wooden Box',bx_n2:'Silver Box',bx_n3:'Golden Box',bx_n4:'Royal Box',bx_n5:'Legendary Box',bx_striker:'Striker',bx_puck:'Puck'},
    bn:{bx_t:'ইভেন্ট বক্স',bx_open:'খুলুন',bx_wait:'খোলা হচ্ছে...',bx_busy:'আরেকটি বক্স আগে থেকেই খোলা হচ্ছে',bx_tap:'সংগ্রহ করতে স্ক্রিনের যেকোনো জায়গায় ট্যাপ করুন',bx_got:'আপনি পেলেন:',bx_coins:'কয়েন',bx_gems:'জেম',bx_unl:'আনলক হয়েছে!',bx_hr:'ঘণ্টা',bx_hrs:'ঘণ্টা',bx_ready:'তৈরি!',bx_rep:'পিস আগেই আছে! আপনি পেলেন:',bx_pcs:'পিস',
      bx_power:'পাওয়ার',bx_min:'মিনিট',bx_n0:'শুরুর বক্স',bx_sec:'সেকেন্ড',bx_n1:'কাঠের বক্স',bx_n2:'রুপার বক্স',bx_n3:'সোনার বক্স',bx_n4:'রাজকীয় বক্স',bx_n5:'কিংবদন্তি বক্স',bx_striker:'স্ট্রাইকার',bx_puck:'গুটি'},
    hi:{bx_t:'इवेंट बॉक्स',bx_open:'खोलें',bx_wait:'खुल रहा है...',bx_busy:'दूसरा बॉक्स पहले से खुल रहा है',bx_tap:'इकट्ठा करने के लिए स्क्रीन पर कहीं भी टैप करें',bx_got:'आपको मिला:',bx_coins:'कॉइन',bx_gems:'जेम',bx_unl:'अनलॉक!',bx_hr:'घंटा',bx_hrs:'घंटे',bx_ready:'तैयार!',bx_rep:'पीस पहले से हैं! आपको मिला:',bx_pcs:'पीस',
      bx_power:'पावर',bx_min:'मिनट',bx_n0:'शुरुआती बॉक्स',bx_sec:'सेकंड',bx_n1:'लकड़ी का बॉक्स',bx_n2:'चाँदी का बॉक्स',bx_n3:'सोने का बॉक्स',bx_n4:'शाही बॉक्स',bx_n5:'legendary बॉक्स',bx_striker:'स्ट्राइकर',bx_puck:'गोटी'},
    ar:{bx_t:'صناديق الأحداث',bx_open:'افتح',bx_wait:'جارٍ الفتح...',bx_busy:'صندوق آخر قيد الفتح',bx_tap:'المس أي مكان على الشاشة للجمع',bx_got:'حصلت على:',bx_coins:'عملات',bx_gems:'جواهر',bx_unl:'تم الفتح!',bx_hr:'ساعة',bx_hrs:'ساعات',bx_ready:'جاهز!',bx_rep:'قطع مكررة! حصلت على:',bx_pcs:'قطع',
      bx_power:'قوة',bx_min:'دقائق',bx_n0:'صندوق البداية',bx_sec:'ثوانٍ',bx_n1:'صندوق خشبي',bx_n2:'صندوق فضي',bx_n3:'صندوق ذهبي',bx_n4:'صندوق ملكي',bx_n5:'صندوق أسطوري',bx_striker:'ضارب',bx_puck:'قطعة'}};
  for(var l in TX)I18N.add(l,TX[l]);
  I18N.add('en',{pt_got:'+{n} Power Tokens',pt_mission:'Unlock power: {p}'});I18N.add('bn',{pt_got:'+{n} পাওয়ার টোকেন',pt_mission:'পাওয়ার আনলক করুন: {p}'});I18N.add('hi',{pt_got:'+{n} पावर टोकन',pt_mission:'पावर अनलॉक करें: {p}'});I18N.add('ar',{pt_got:'+{n} رمز قوة',pt_mission:'افتح القدرة: {p}'});
  var t=function(k){return I18N.t(k);};

  // ---------------- saved data (per account) ----------------
  function acc(){var a=window.GameAccounts&&GameAccounts.current();return a?a.id:'x';}
  // The values live in memory first (so a full / blocked localStorage can never reset a running timer),
  // and are also copied to localStorage and into the account record in the local database.
  var mem={},FIELD={carrom_boxes_v1:'boxes',carrom_pieces_v1:'pieces'};
  function load(k,def){
    var key=k+'_'+acc();if(mem[key])return mem[key];
    var v=null;try{v=JSON.parse(localStorage.getItem(key));}catch(e){}
    if(!v){var a=window.GameAccounts&&GameAccounts.current();v=a&&a[FIELD[k]]||null;}
    return mem[key]=v||def;
  }
  function save(k,v){
    mem[k+'_'+acc()]=v;
    try{localStorage.setItem(k+'_'+acc(),JSON.stringify(v));}catch(e){}
    var a=window.GameAccounts&&GameAccounts.current();
    if(a){a[FIELD[k]]=v;try{GameAccounts.flush();}catch(e){}}
  }
  var boxes,pieces;
  function readAll(){
    boxes=load('carrom_boxes_v1',null);
    /* old / damaged saved data (many game versions share the same browser storage) is repaired here, so the box page always opens */
    var good=Array.isArray(boxes)&&boxes.length===5&&boxes.every(function(b){return b&&typeof b==='object'&&(b.s==='idle'||b.s==='run'||b.s==='ready')&&isFinite(+b.end);});
    if(!good){
      var old=Array.isArray(boxes)?boxes:[];
      boxes=[0,1,2,3,4].map(function(i){var b=old[i];return (b&&typeof b==='object'&&(b.s==='run'||b.s==='ready')&&isFinite(+b.end))?{s:b.s,end:+b.end}:{s:'idle',end:0};});
      save('carrom_boxes_v1',boxes);
    }
    pieces=load('carrom_pieces_v1',{});
    if(!pieces||typeof pieces!=='object'||Array.isArray(pieces)){pieces={};save('carrom_pieces_v1',pieces);}
    for(var pk in pieces)if(!isFinite(+pieces[pk]))pieces[pk]=0;
  }
  function dur(i){return CFG.seconds[i]*1000;}
  function status(i){var b=boxes[i];if(b.s==='run'&&Date.now()>=b.end){b.s='ready';save('carrom_boxes_v1',boxes);}return b.s;}
  function running(){for(var i=0;i<5;i++)if(status(i)==='run')return i;return -1;}
  function fmt(ms){var s=Math.max(0,Math.ceil(ms/1000)),h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return (h<10?'0':'')+h+':'+(m<10?'0':'')+m+':'+(x<10?'0':'')+x;}

  // ---------------- 3D chest drawing ----------------
  var PAL=[
    {b1:'#d8c3a0',b2:'#97805c',l1:'#e8d6b8',l2:'#a58d68',s:'#6b573a',t:'#f4e8d2',n1:'#c4c9d0',n2:'#7d8490',gem:null},
    {b1:'#c98a52',b2:'#7a4422',l1:'#d9a066',l2:'#8e5128',s:'#5e3318',t:'#e8b985',n1:'#c9d0da',n2:'#7c8594',gem:null},
    {b1:'#dfe8f6',b2:'#8a9ab8',l1:'#f2f7ff',l2:'#9fb0cc',s:'#6c7c99',t:'#ffffff',n1:'#7fb0ff',n2:'#2f5fc4',gem:['#8fd0ff','#2f7be0']},
    {b1:'#ffd860',b2:'#c78a10',l1:'#ffe88a',l2:'#d49a1a',s:'#9a6608',t:'#fff3b0',n1:'#3fcf6a',n2:'#0f7a35',gem:['#8dffb0','#1fae50']},
    {b1:'#ff6a9a',b2:'#b0124a',l1:'#ff8cb4',l2:'#c42058',s:'#7a0630',t:'#ffd0e0',n1:'#ffe27a',n2:'#d49a1a',gem:['#ffe0f0','#ff3a8a']},
    {b1:'#3b2a86',b2:'#150c44',l1:'#5a42b8',l2:'#1c1058',s:'#0a0530',t:'#9a86ff',n1:'#fff0a0',n2:'#e0a010',gem:['#e8ffff','#35c8ff']}];
  var uid=0;
  var CHIMG={"0": ["/assets/game/chest-01.webp", "/assets/game/chest-02.webp"], "2": ["/assets/game/chest-03.webp", "/assets/game/chest-04.webp"], "3": ["/assets/game/chest-05.webp", "/assets/game/chest-06.webp"], "4": ["/assets/game/chest-07.webp", "/assets/game/chest-08.webp"], "5": ["/assets/game/chest-09.webp", "/assets/game/chest-10.webp"]};
  function chest(tier,open){
    var p=CHIMG[tier]||CHIMG[0];
    return '<span class="bx-svg"><span class="bx-in"></span><span class="bx-lid'+(open?' open':'')+'"><img class="lc" alt="" draggable="false" src="'+p[0]+'"><img class="lo" alt="" draggable="false" src="'+p[1]+'"></span></span>';
  }

  // ---------------- icons / cards ----------------
  var ICON={
    coins:'<svg viewBox="0 0 100 100"><g stroke="#8a5a00" stroke-width="3"><ellipse cx="38" cy="72" rx="26" ry="12" fill="#e0a010"/><ellipse cx="38" cy="64" rx="26" ry="12" fill="#ffc83a"/><ellipse cx="62" cy="52" rx="26" ry="12" fill="#e0a010"/><ellipse cx="62" cy="44" rx="26" ry="12" fill="#ffd95a"/><ellipse cx="42" cy="34" rx="26" ry="12" fill="#e0a010"/><ellipse cx="42" cy="26" rx="26" ry="12" fill="#ffe27a"/></g><ellipse cx="42" cy="26" rx="12" ry="5" fill="#ffb800"/></svg>',
    gems:'<svg viewBox="0 0 100 100"><g stroke="#0a2a8a" stroke-width="2.5" stroke-linejoin="round"><polygon points="50,12 76,34 50,80 24,34" fill="#3f8bff"/><polygon points="50,12 76,34 24,34" fill="#9fd0ff"/><polygon points="14,54 32,44 40,74 22,80" fill="#2a64e0"/><polygon points="86,54 68,44 60,74 78,80" fill="#2a64e0"/></g><polygon points="50,20 62,34 50,34" fill="#fff" opacity=".7"/></svg>',
    gem:'<svg viewBox="0 0 24 24"><polygon points="12,2 20,9 12,22 4,9" fill="#3f8bff" stroke="#0a2a8a" stroke-width="1.4" stroke-linejoin="round"/><polygon points="12,2 20,9 4,9" fill="#bfe0ff"/></svg>',
    coin:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#ffc83a" stroke="#8a5a00" stroke-width="1.6"/><circle cx="12" cy="12" r="6" fill="none" stroke="#c98a00" stroke-width="1.6"/></svg>'};
  var IMGS={gem:(document.getElementById('topicons-img-gem')||{}).textContent,coin:(document.getElementById('topicons-img-coin')||{}).textContent};
  function im(k,cls){return IMGS[k]?'<img class="'+(cls||'')+'" alt="" draggable="false" src="'+IMGS[k].trim()+'">':ICON[k];}
  function cluster(k){return '<span class="cl">'+im(k,'a')+im(k,'b')+im(k,'c')+'</span>';}
  var RC={mythic:['#ff7a2a','#c4400a'],legendary:['#2f7bff','#1238b8'],epic:['#a64dff','#4a1a9a'],rare:['#ff9a3a','#c4560a']};
  function strikerArt(name){
    var h=0;for(var i=0;i<name.length;i++)h=(h*31+name.charCodeAt(i))%360;
    return '<svg viewBox="0 0 100 100"><defs><radialGradient id="sa'+name+'" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="hsl('+h+',90%,82%)"/><stop offset=".6" stop-color="hsl('+h+',80%,52%)"/><stop offset="1" stop-color="hsl('+h+',80%,28%)"/></radialGradient></defs>'+
      '<circle cx="50" cy="54" r="38" fill="#000" opacity=".35"/><circle cx="50" cy="50" r="38" fill="url(#sa'+name+')" stroke="#fff" stroke-width="3"/><circle cx="50" cy="50" r="26" fill="none" stroke="#fff" stroke-width="2.5" opacity=".8"/>'+
      '<path d="M50 28l6 14 15 1-11 10 4 15-14-8-14 8 4-15-11-10 15-1z" fill="#fff" opacity=".92"/></svg>';
  }
  function puckArt(i){return (window.GamePucks&&GamePucks.svg)?GamePucks.svg(i):'';}
  function nm(it){return it.kind==='striker'?(I18N.t('n_'+it.name)||it.name):it.name;}
  function cardHTML(r){
    if(r.type==='coins')return '<div class="bx-card c-coins"><b>'+t('bx_coins')+'</b><span class="ic">'+cluster('coin')+'</span><em>'+r.n.toLocaleString('en').replace(/,/g,' ')+'</em></div>';
    if(r.type==='gems')return '<div class="bx-card c-gems"><b>'+t('bx_gems')+'</b><span class="ic">'+cluster('gem')+'</span><em>'+r.n+'</em></div>';
    var col=RC[r.rar]||RC.rare,got=pieces[r.key]||0,need=r.need;
    return '<div class="bx-card c-piece'+(r.kind==='striker'?' st':'')+'" style="--a:'+col[0]+';--b:'+col[1]+'"><i class="x">x'+r.n+'</i><b>'+nm(r)+'</b><small>'+t(r.kind==='striker'?'bx_striker':r.kind==='puck'?'bx_puck':'bx_power')+'</small><span class="ic">'+(r.kind==='striker'?strikerArt(r.name):r.kind==='puck'?puckArt(r.idx):'<span style="display:block;width:78%;margin:0 auto"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 1l6 6 9-1 1 9 7 9-7 9-1 9-9-1-6 6-6-6-9 1-1-9-7-9 7-9 1-9 9 1z" fill="#ff9d14"/><circle cx="24" cy="24" r="14" fill="#ffd028"/><path d="M27 11L15 27h8l-3 11 13-17h-8z" fill="#7a2c00"/></svg></span>')+'</span>'+
      '<em class="pb"><u style="width:'+Math.min(100,got/need*100)+'%"></u><s>'+Math.min(got,need)+'/'+need+'</s></em></div>';
  }

  // ---------------- rewards ----------------
  /* pieces needed to unlock power #i: 20, 35, 35 ... last power = 10000 -> the last powers need a LOT */
  function pwNeed(i){var N=Math.max(3,(window.GamePower?GamePower.names.length:33)-1);if(i<=1)return 20;if(i>=N)return 10000;var r=Math.pow(10000/35,1/(N-2)),v=35*Math.pow(r,i-2);return v<100?Math.round(v/5)*5:v<1000?Math.round(v/10)*10:Math.round(v/50)*50;}
  window.GamePowerNeed=pwNeed;
  /* =====================================================================
     POWER TOKENS  ->  window.GamePowerTokens
     Powers are unlocked (in order) with tokens. Tokens come from:
       the same table as the "Power Points" popup (Equipment > Powers > info):
                    Striker unlock | Puck unlock | Striker upgrade
         Standard        5        |      5      |      10
         Rare           10        |     10      |      15
         Epic           15        |     25      |      20
         Legendary      50        |     50      |      50      (Mythic = Legendary)
     Tokens fill the next locked power (cost = GamePowerNeed(i)); extra tokens flow on to the following power.
     TUNING: GamePowerTokens.config
     ===================================================================== */
  var PTC={striker:{standard:5,rare:10,epic:15,legendary:50,mythic:50},
           puck:{standard:5,rare:10,epic:25,legendary:50,mythic:50},
           upgrade:{standard:10,rare:15,epic:20,legendary:50,mythic:50}};
  function unlockTokens(k){
    k=String(k);
    if(k.indexOf('puck:')===0){var i=window.GamePucks?GamePucks.names.indexOf(k.slice(5)):-1;return PTC.puck[(i>=0&&GamePucks.rar[i])||'standard']||0;}
    return PTC.striker[CFG.rarity[k]||'standard']||0;
  }
  var tmPT=0,inBox=0;
  function ptToast(n){var el=$('toast');if(!el)return;el.textContent=(I18N.t('pt_got')||'+{n}').replace('{n}',n);el.classList.add('on');clearTimeout(tmPT);tmPT=setTimeout(function(){el.classList.remove('on')},2400);}
  function addPowerTokens(n,opt){
    n=Math.floor(n)||0;if(!window.GamePower||n<=0)return opt&&opt.silent?[]:0;
    var left=n,guard=0,ev=[];
    while(left>0&&guard++<60){
      var nx=0;GamePower.names.forEach(function(nn,i){if(!nx&&i&&!GameProfile.has('power:'+nn))nx=i;});
      if(!nx)break;                                   // every power is already unlocked
      var nn=GamePower.names[nx],key='w:'+nn,need=pwNeed(nx),was=pieces[key]||0,sum=was+left;
      if(sum>=need){pieces[key]=need;left=sum-need;ev.push({idx:nx,name:nn,from:was,to:need,need:need,done:1});GameEquipment.unlock('power:'+nn);}
      else{pieces[key]=sum;left=0;ev.push({idx:nx,name:nn,from:was,to:sum,need:need,done:0});}
    }
    save('carrom_pieces_v1',pieces);syncEquip();
    if(opt&&opt.silent)return ev;        // box reveal: tokens are saved now, the animation plays when the unlocked card shows
    PN.show(ev,n,opt&&opt.origin);
    return n;
  }

  /* =====================================================================
     TOP MISSION NOTIFICATION (same idea as the mission pop-up in the example video)
     Power tokens fly up (like coins / gems), then a mission card slides down from the top:
       "Unlock power: X"  [=====---] 11/20   ->  when full: white flash, green tick, card slides back up.
     Several powers in a row (tokens that flow on to the next power) are shown one after another.
     API: GameNotify.mission({title,icon,from,to,need,done})   (re-usable for any other mission later)
     ===================================================================== */
  var NOTE={q:[],busy:0,el:null};
  (function(){
    var st=document.createElement('style');st.id='ptnote-css';
    st.textContent='#ptNote{--u:min(calc(100vw / 720),.62px);position:fixed;left:0;top:0;width:100vw;transform:translate(0,-160%);z-index:2147483000;pointer-events:none;will-change:transform}'+
    '#ptNote.in{transform:translate(0,0);transition:transform .4s cubic-bezier(.2,.95,.3,1.08)}'+
    '#ptNote.out{transform:translate(0,-160%);transition:transform .38s cubic-bezier(.5,0,.9,.4)}'+
    '#ptNote .pn{position:relative;display:flex;align-items:center;box-sizing:border-box;height:calc(142*var(--u) + env(safe-area-inset-top,0px));gap:calc(16*var(--u));padding:calc(env(safe-area-inset-top,0px) + 18*var(--u)) calc(24*var(--u)) calc(14*var(--u)) calc(17*var(--u));border-radius:0 0 calc(18*var(--u)) calc(18*var(--u));overflow:hidden;color:#fff;background:linear-gradient(#6a2fc4f2,#34146fF2);border:2px solid #c9a0ff;box-shadow:0 0 16px #b57cff88,0 8px 16px #0009}'+
    '#ptNote .pn-i{flex:0 0 calc(104*var(--u));height:calc(104*var(--u));border-radius:calc(14*var(--u));border:2px solid #e6d2ff;background:radial-gradient(#7f45d8,#431a86);display:flex;align-items:center;justify-content:center;box-shadow:inset 0 0 8px #0007}'+
    '#ptNote .pn-i svg{width:calc(76*var(--u));height:calc(76*var(--u));display:block}'+
    '#ptNote .pn-b{flex:1;min-width:0;text-align:center}'+
    '#ptNote .pn-t{font-weight:800;font-size:calc(34*var(--u));line-height:1.15;text-shadow:0 2px 2px #000a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
    '#ptNote .pn-bar{position:relative;height:calc(30*var(--u));margin-top:calc(8*var(--u));border-radius:9px;background:#1a0838;box-shadow:inset 0 1px 3px #000}'+
    '#ptNote .pn-f{position:absolute;left:0;top:0;bottom:0;width:0;border-radius:9px;background:linear-gradient(#c6f25a,#59b61e 60%,#3f9412);box-shadow:0 0 8px #8fe03a99}'+
    '#ptNote .pn-n{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:calc(21*var(--u));font-weight:800;text-shadow:0 1px 2px #000}'+
    '#ptNote .pn-ok{display:none;margin-top:0}#ptNote .pn-ok svg{width:calc(50*var(--u));height:calc(50*var(--u))}'+
    '#ptNote.done .pn-bar{display:none}#ptNote.done .pn-ok{display:block;animation:pnpop .35s cubic-bezier(.2,1.6,.4,1)}'+
    '#ptNote .pn-fl{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none}'+
    '#ptNote.flash .pn-fl{animation:pnfl .5s ease-out}'+
    '@keyframes pnfl{0%{opacity:.85}100%{opacity:0}}@keyframes pnpop{0%{transform:scale(.2)}100%{transform:scale(1)}}'+
    '.pn-fly{position:fixed;left:0;top:0;width:30px;height:30px;z-index:2147483001;pointer-events:none;will-change:transform,opacity}.pn-fly svg{width:100%;height:100%;display:block;filter:drop-shadow(0 2px 3px #0008)}'+
    '.pn-plus{position:fixed;z-index:2147483001;pointer-events:none;font:900 26px/1 system-ui,sans-serif;color:#ffe27a;text-shadow:0 3px 3px #000,0 0 10px #ff9d14}';
    document.head.appendChild(st);
    var el=document.createElement('div');el.id='ptNote';el.setAttribute('aria-live','polite');
    el.innerHTML='<div class="pn"><div class="pn-i"></div><div class="pn-b"><div class="pn-t"></div><div class="pn-bar"><div class="pn-f"></div><div class="pn-n"></div></div><div class="pn-ok"><svg viewBox="0 0 24 24"><path d="M3 12.5l6 6L21 6" fill="none" stroke="#9cf04a" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/></svg></div></div><div class="pn-fl"></div></div>';
    document.body.appendChild(el);NOTE.el=el;
  })();
  var BOLT='<svg viewBox="0 0 48 48"><path d="M24 1l6 6 9-1 1 9 7 9-7 9-1 9-9-1-6 6-6-6-9 1-1-9-7-9 7-9 1-9 9 1z" fill="#ff9d14"/><circle cx="24" cy="24" r="14" fill="#ffd028"/><path d="M27 11L15 27h8l-3 11 13-17h-8z" fill="#7a2c00"/></svg>';
  var wait=function(ms){return new Promise(function(r){setTimeout(r,ms)})};
  function flyTokens(amount,org){   // tokens fly from where they were earned (card / middle of the screen) up to the mission icon, like coins / gems
    var W=innerWidth,H=innerHeight,x0=org?org.x:W/2,y0=org?org.y:H*.5,ic=NOTE.el.querySelector('.pn-i').getBoundingClientRect();
    var tx=W/2-Math.min(W*.94,440)/2+8+27,ty=(parseFloat(getComputedStyle(NOTE.el).top)||8)+8+27;
    var pl=document.createElement('div');pl.className='pn-plus';pl.textContent='+'+amount;pl.style.left=(x0-34)+'px';pl.style.top=(y0-44)+'px';document.body.appendChild(pl);
    pl.animate([{opacity:0,transform:'translateY(14px) scale(.6)'},{opacity:1,transform:'translateY(0) scale(1.15)',offset:.25},{opacity:1,transform:'translateY(-8px) scale(1)',offset:.7},{opacity:0,transform:'translateY(-24px) scale(.9)'}],{duration:900,easing:'ease-out'}).onfinish=function(){pl.remove();};
    for(var i=0;i<8;i++)(function(i){
      var f=document.createElement('div');f.className='pn-fly';f.innerHTML=BOLT;document.body.appendChild(f);
      var sx=x0+(Math.random()-.5)*70-15,sy=y0+(Math.random()-.5)*50-15,mx=(sx+tx)/2+(Math.random()-.5)*120,my=Math.min(sy,ty)+(sy-ty)*.35;
      f.animate([{transform:'translate('+sx+'px,'+sy+'px) scale(.3)',opacity:0},{transform:'translate('+sx+'px,'+(sy-24)+'px) scale(1)',opacity:1,offset:.18},
                 {transform:'translate('+mx+'px,'+my+'px) scale(1)',opacity:1,offset:.6},{transform:'translate('+(tx-15)+'px,'+(ty-15)+'px) scale(.55)',opacity:.9}],
                {duration:820,delay:i*70,easing:'cubic-bezier(.4,0,.6,1)',fill:'both'}).onfinish=function(){f.remove();};
    })(i);
  }
  function runCard(m,first){
    var el=NOTE.el,fill=el.querySelector('.pn-f'),num=el.querySelector('.pn-n');
    el.classList.remove('in','out','done','flash');
    el.querySelector('.pn-t').textContent=m.title;
    el.querySelector('.pn-i').innerHTML=m.icon||BOLT;
    fill.style.transition='none';fill.style.width=Math.min(100,m.from/m.need*100)+'%';num.textContent=m.from+'/'+m.need;
    void el.offsetWidth;
    return wait(first?600:0).then(function(){
      el.classList.add('in');return wait(520);
    }).then(function(){
      fill.style.transition='width .9s cubic-bezier(.3,.7,.3,1)';fill.style.width=Math.min(100,m.to/m.need*100)+'%';
      var t0=performance.now();(function tick(now){var k=Math.min(1,(now-t0)/900);num.textContent=Math.round(m.from+(m.to-m.from)*k)+'/'+m.need;if(k<1)requestAnimationFrame(tick);})(t0);
      return wait(1000);
    }).then(function(){
      if(m.done){el.classList.add('flash');return wait(180).then(function(){el.classList.add('done');return wait(1300);});}
      return wait(1480);
    }).then(function(){
      el.classList.remove('in');el.classList.add('out');return wait(420);
    }).then(function(){el.classList.remove('out');});
  }
  function pump(){
    if(NOTE.busy||!NOTE.q.length)return;NOTE.busy=1;var job=NOTE.q.shift();
    var chain=Promise.resolve();
    if(job.amount){flyTokens(job.amount,job.org);}
    job.cards.forEach(function(c,i){chain=chain.then(function(){return runCard(c,i===0);});});
    chain.catch(function(){}).then(function(){NOTE.busy=0;pump();});
  }
  window.GameNotify={mission:function(m){NOTE.q.push({amount:m.amount||0,cards:[m]});pump();}};
  var PN={show:function(ev,amount,org){
    if(!ev||!ev.length)return;
    var cards=ev.slice(0,4).map(function(e){
      var ic=BOLT;   // the power-token badge (not the power picture)
      var nm=I18N.t('p_'+e.name);if(!nm||nm==='p_'+e.name)nm=e.name;
      return {title:(I18N.t('pt_mission')||'Unlock power: {p}').replace('{p}',nm),icon:ic,from:e.from,to:e.to,need:e.need,done:e.done};});
    NOTE.q.push({amount:amount,org:org,cards:cards});pump();}};
  window.GamePowerTokens={config:PTC,add:addPowerTokens,
    upgrade:function(quality){return addPowerTokens(PTC.upgrade[quality]||PTC.upgrade.standard);}};
  // every NEW striker / puck unlock gives tokens by its quality (powers themselves give none)
  (function(){var G=window.GameProfile;if(!G||!G.unlock||G._ptWrapped)return;var ou=G.unlock;G._ptWrapped=1;
    G.unlock=function(k){var had=G.has(k),skip=inBox;var r=ou.apply(G,arguments);
      if(!skip&&!had&&G.has(k)&&!/^power:/.test(String(k))&&k!=='Blaze'){setTimeout(function(){addPowerTokens(unlockTokens(k));},700);}
      return r;};})();
  var rnd=function(a){return a[0]+Math.floor(Math.random()*(a[1]-a[0]+1));};
  /* NORMAL STRIKERS (cheap ones) give MANY pieces from ANY box, so they unlock first:
     Standard 50-80, Rare / Epic 40-70.  Other items keep the box's own range (CFG.rewards[].p). */
  CFG.pieces={standard:[50,80],rare:[40,70],epic:[40,70]};
  function pieceAmount(it,R){return ((it.kind==='striker'||it.kind==='puck')&&CFG.pieces[it.rar])?rnd(CFG.pieces[it.rar]):rnd(R.p);}
  function lowStriker(x){return (x.kind==='striker'||x.kind==='puck')&&!!CFG.pieces[x.rar];}
  function lockedItems(){
    var L=[],n;
    for(n in CFG.need.striker)if(!GameProfile.has(n))L.push({kind:'striker',name:n,key:'s:'+n,need:CFG.need.striker[n],rar:CFG.rarity[n]});
    if(window.GamePucks)GamePucks.names.forEach(function(nn,i){if(i&&!GameProfile.has('puck:'+nn))L.push({kind:'puck',name:nn,idx:i,key:'p:'+nn,need:CFG.need.puck,rar:GamePucks.rar[i]||'rare'});});
    if(window.GamePower){var pd=0;GamePower.names.forEach(function(nn,i){if(!pd&&i&&!GameProfile.has('power:'+nn)){pd=1;L.push({kind:'power',name:nn,idx:i,key:'w:'+nn,need:pwNeed(i),rar:'legendary'});}});}
    return L;
  }
  function makeRewards(tier){
    var R=CFG.rewards[tier],out=[{type:'coins',n:rnd(R.c)},{type:'gems',n:rnd(R.g)}],L=lockedItems(),k,used={};
    var PW=L.filter(function(x){return x.kind==='power';});L=L.filter(function(x){return x.kind!=='power';});
    if(tier===0)L=L.filter(function(x){return x.kind==='striker'?CFG.cheap.strikers.indexOf(x.name)>=0:CFG.cheap.pucks.indexOf(x.name)>=0;});
    for(k=0;k<R.cards;k++){
      var avail=L.filter(function(x){return !used[x.key];});
      if(!avail.length){out.push({type:'coins',n:rnd(R.c)});continue;}
      // higher boxes favour legendary/mythic items
      var w=avail.map(function(x){return lowStriker(x)?6:(x.rar==='rare'?3:2)+(x.rar!=='rare'?Math.max(0,tier-1):0);}),sum=w.reduce(function(a,b){return a+b;},0),r=Math.random()*sum,i=0;
      while(r>w[i]){r-=w[i];i++;}
      var it=avail[i];used[it.key]=1;
      out.push({type:'piece',kind:it.kind,name:it.name,idx:it.idx,key:it.key,need:it.need,rar:it.rar,n:pieceAmount(it,R)});
    }
    for(k=0;k<(R.pw||0)&&PW.length;k++){var q=PW.splice(Math.floor(Math.random()*PW.length),1)[0];out.push({type:'piece',kind:'power',name:q.name,idx:q.idx,key:q.key,need:q.need,rar:'legendary',n:rnd(R.p)});}
    if(tier>=4)out.push({type:'gems',n:rnd(R.g)},{type:'coins',n:rnd(R.c)});   // top boxes: bonus gems + coins
    return out;
  }
  function applyRewards(rs){
    inBox=1;
    rs.forEach(function(r){
      if(r.type==='coins')GameHome.addCoins(r.n);
      else if(r.type==='gems')GameHome.addGems(r.n);
      else{
        r.before=pieces[r.key]||0;pieces[r.key]=r.before+r.n;
        if(pieces[r.key]>=r.need&&r.before<r.need){r.unlocked=true;GameEquipment.unlock(r.kind==='striker'?r.name:(r.kind==='puck'?'puck:':'power:')+r.name);
          if(r.kind!=='power'){var tk=unlockTokens(r.kind==='puck'?'puck:'+r.name:r.name);r.pt={amount:tk,ev:addPowerTokens(tk,{silent:true})};}}
      }
    });
    inBox=0;save('carrom_pieces_v1',pieces);syncEquip();
  }
  var tmplPts='';
  document.addEventListener('profilechange',function(){setTimeout(syncEquip,30)});document.addEventListener('click',function(){setTimeout(syncEquip,60)},true);setTimeout(syncEquip,700);
  (function(){var pv=document.getElementById('eqPvArt');if(pv)new MutationObserver(function(){syncEquip()}).observe(pv,{childList:true});})();
  function syncEquip(){
    var pg=document.getElementById('equipPage');if(!pg)return;
    for(var n in CFG.need.striker){var e=GameProfile.has(n)?null:pg.querySelector('[data-st="'+n+'"] .eq-count');if(e)e.textContent=Math.min(pieces['s:'+n]||0,CFG.need.striker[n])+'/'+CFG.need.striker[n];}
    if(window.GamePower){var nx=0;GamePower.names.forEach(function(nn,i){if(!nx&&i&&!GameProfile.has('power:'+nn))nx=i;});
      if(nx){var nn2=GamePower.names[nx],nd=pwNeed(nx),gt=Math.min(pieces['w:'+nn2]||0,nd),txt=gt+'/'+nd;
        var vw=pg.querySelector('[data-pw].viewing'),vi=vw?+vw.getAttribute('data-pw'):0,tb=pg.querySelector('.eq-pbar');
        if(tb){if(vi>0){var vn=GamePower.names[vi],vd=pwNeed(vi),vg=GameProfile.has('power:'+vn)?vd:Math.min(pieces['w:'+vn]||0,vd);tb.textContent=vg+'/'+vd;}else tb.textContent=txt;}
        var card=pg.querySelector('[data-pw="'+nx+'"]'),ft=card&&card.querySelector('.eq-foot');
        if(ft){if(!tmplPts){var c1=pg.querySelector('[data-pw="1"] .eq-foot.pts');tmplPts=c1?c1.innerHTML:'';}
          if(!ft.classList.contains('pts')&&tmplPts){ft.className='eq-foot pts';ft.innerHTML=tmplPts;}
          var pb=ft.querySelector('.eq-ptsbar');if(pb&&pb.lastChild)pb.lastChild.textContent=txt;}}}
    if(window.GamePucks)GamePucks.names.forEach(function(nn,i){var e=pg.querySelector('[data-pk="'+i+'"] .eq-count');if(e)e.textContent=Math.min(pieces['p:'+nn]||0,CFG.need.puck)+'/'+CFG.need.puck;});
  }

  // ---------------- boxes page ----------------
  var pg=document.createElement('div');pg.id='boxPage';pg.setAttribute('aria-hidden','true');
  var rows='';
  for(var i=0;i<5;i++)rows+='<div class="bx-row t'+TM[i]+'" data-i="'+i+'"><div class="bx-ch"><div class="bx-chw">'+chest(TM[i],false)+'</div></div><div class="bx-info"><small class="bx-nm"></small><b class="bx-time"></b><span class="bx-sub"></span></div><button type="button" class="bx-btn" data-open="'+i+'"></button>'+(TM[i]===5?'<span class="bx-shine"></span>':'')+'</div>';
  pg.innerHTML='<div class="bx-in2"><button class="bx-x" id="bxX" type="button" aria-label="Close">\u2715</button><div class="bx-top"><div class="bx-title" id="bxTitle"></div><div class="bx-pills" id="bxPills"></div></div><div class="bx-list">'+rows+'</div>'+
    '<div class="bx-bar"><button class="bx-bk" id="bxBk" type="button" aria-label="Back"><svg viewBox="0 0 24 24" fill="#fff" stroke="#063a0c" stroke-width="1.2" stroke-linejoin="round"><path d="M2 12l9-8v5h11v6H11v5z"/></svg></button></div></div>';
  document.body.appendChild(pg);
  // the gem / coin counters are copies of the Home screen's own counters (same look)
  function homePills(host,ids){
    var src=home.querySelector('.rf-right');if(!src)return;
    var c=src.cloneNode(true);[].forEach.call(c.querySelectorAll('[id]'),function(e){e.removeAttribute('id');});
    var bs=c.querySelectorAll('b');if(bs[0])bs[0].id=ids[0];if(bs[1])bs[1].id=ids[1];
    host.appendChild(c);
  }
  homePills($('bxPills'),['bxG','bxC']);
  var shownG=0,shownC=0;
  function setPills(g,c){shownG=g;shownC=c;$('bxG').textContent=g;$('bxC').textContent=String(c).replace(/\B(?=(\d{3})+(?!\d))/g,' ');}
  function draw(){
    $('bxTitle').textContent=t('bx_t');
    var run=running();
    [].forEach.call(pg.querySelectorAll('.bx-row'),function(row){
      var i=+row.getAttribute('data-i'),s=status(i),b=boxes[i],btn=row.querySelector('.bx-btn'),tm=row.querySelector('.bx-time'),sub=row.querySelector('.bx-sub');
      row.querySelector('.bx-nm').textContent=t('bx_n'+TM[i]);
      var sc=CFG.seconds[i],label=sc<60?sc+' '+t('bx_sec'):sc<3600?(sc/60)+' '+t('bx_min'):(sc/3600)+' '+t(sc===3600?'bx_hr':'bx_hrs');
      row.classList.toggle('run',s==='run');row.classList.toggle('ready',s==='ready');
      if(s==='run'){tm.textContent=fmt(b.end-Date.now());sub.textContent=label;btn.textContent=t('bx_wait');btn.className='bx-btn wait';}
      else if(s==='ready'){tm.textContent=t('bx_ready');sub.textContent=label;btn.textContent=t('bx_open');btn.className='bx-btn go';}
      else{tm.textContent=label;sub.textContent='';btn.textContent=t('bx_open');btn.className='bx-btn'+(run>=0?' dim':'');}
      var lid=row.querySelector('.bx-lid');if(lid)lid.classList.toggle('open',s==='ready');
    });
  }
  /* ---- safety: old / broken saved data can never hide the 5 boxes or the Open buttons ---- */
  function rowsHTML(){var h='';for(var i=0;i<5;i++)h+='<div class="bx-row t'+TM[i]+'" data-i="'+i+'"><div class="bx-ch"><div class="bx-chw">'+chest(TM[i],false)+'</div></div><div class="bx-info"><small class="bx-nm"></small><b class="bx-time"></b><span class="bx-sub"></span></div><button type="button" class="bx-btn" data-open="'+i+'"></button>'+(TM[i]===5?'<span class="bx-shine"></span>':'')+'</div>';return h;}
  function ensureRows(){var l=pg.querySelector('.bx-list');if(!l)return;if(l.querySelectorAll('.bx-row').length!==5||l.querySelectorAll('.bx-btn').length!==5)l.innerHTML=rowsHTML();}
  function idleAll(){boxes=[0,1,2,3,4].map(function(){return {s:'idle',end:0};});try{save('carrom_boxes_v1',boxes);}catch(e){}}
  function fallbackDraw(){[].forEach.call(pg.querySelectorAll('.bx-row'),function(row,i){var b=row.querySelector('.bx-btn'),n=row.querySelector('.bx-nm'),tm=row.querySelector('.bx-time');try{if(n)n.textContent=t('bx_n'+TM[i]);if(tm)tm.textContent=CFG.seconds[i]+' s';if(b){b.textContent=t('bx_open');b.className='bx-btn';}}catch(e){if(b)b.textContent='Open';}});}
  function safeDraw(){ensureRows();try{draw();}catch(e){try{console.error(e);idleAll();draw();}catch(e2){fallbackDraw();}}}
  var tick=0,tm2;
  function toast(k){var el=$('toast');if(!el)return;el.textContent=t(k);el.classList.add('on');clearTimeout(tm2);tm2=setTimeout(function(){el.classList.remove('on')},2200);}
  function openPage(o){
    if(o){try{ensureRows();try{readAll();}catch(e0){idleAll();}try{var d=GameHome.data;setPills(d.gems,d.coins);}catch(e1){}safeDraw();}catch(err){try{console.error(err);boxes=[0,1,2,3,4].map(function(){return {s:'idle',end:0};});save('carrom_boxes_v1',boxes);draw();}catch(e2){}}pg.classList.add('on');pg.setAttribute('aria-hidden','false');clearInterval(tick);tick=setInterval(safeDraw,250);}
    else{pg.classList.remove('on');pg.setAttribute('aria-hidden','true');clearInterval(tick);}
  }
  $('bxBk').onclick=function(){openPage(false);};$('bxX').onclick=function(){openPage(false);};
  pg.addEventListener('click',function(e){
    var b=e.target.closest('[data-open]');if(!b)return;var i=+b.getAttribute('data-open'),s=status(i);
    if(s==='idle'){if(running()>=0){toast('bx_busy');return;}boxes[i]={s:'run',end:Date.now()+dur(i)};save('carrom_boxes_v1',boxes);draw();}
    else if(s==='ready')reveal(i);
  });

  // ---------------- reveal (chest drops, lid opens, cards pop out) ----------------
  var rv=document.createElement('div');rv.id='boxReveal';rv.setAttribute('aria-hidden','true');
  rv.innerHTML='<div class="rv-pills" id="rvPills"></div>'+
    '<div class="rv-beam" id="rvBeam"></div><div class="rv-card" id="rvCard"></div><div class="rv-glow" id="rvGlow"></div><div class="rv-chest" id="rvChest"></div><i class="rv-cnt" id="rvCnt"></i><div class="rv-tap" id="rvTap"></div><div class="rv-got" id="rvGot"></div><div class="rv-sum" id="rvSum"></div>'+
    '<div class="rv-more" id="rvMore"><span>Open one more chest!</span><button id="rvMoreBtn" type="button"></button></div><div class="bx-bar rv-bar"><button class="bx-bk" id="rvBk" type="button" aria-label="Back"><svg viewBox="0 0 24 24" fill="#fff" stroke="#063a0c" stroke-width="1.2" stroke-linejoin="round"><path d="M2 12l9-8v5h11v6H11v5z"/></svg></button></div>';
  document.body.appendChild(rv);
  homePills($('rvPills'),['rvG','rvC']);
  var wait=function(ms){return new Promise(function(r){setTimeout(r,ms);});};
  function anim(el,kf,o){return el.animate(kf,Object.assign({fill:'forwards'},o)).finished;}
  function spark(cx,cy,n,col){
    for(var k=0;k<n;k++){var s=document.createElement('i');s.className='rv-sp';s.style.left=cx+'px';s.style.top=cy+'px';s.style.color=col||'#fff6b0';rv.appendChild(s);
      var a=Math.random()*Math.PI*2,d=50+Math.random()*110;
      s.animate([{transform:'translate(-50%,-50%) scale(.2)',opacity:1},{transform:'translate(calc(-50% + '+Math.cos(a)*d+'px),calc(-50% + '+(Math.sin(a)*d-40)+'px)) scale(1.1) rotate(180deg)',opacity:0}],{duration:700+Math.random()*500,easing:'cubic-bezier(.2,.7,.3,1)'}).finished.then(function(){this.remove();}.bind(s));}
  }
  function countTo(el,from,to,fmtf,ms){var t0=performance.now();(function f(n){var p=Math.min(1,(n-t0)/ms);el.textContent=fmtf(Math.round(from+(to-from)*p));if(p<1)requestAnimationFrame(f);})(t0);}
  var sp=function(n){return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ');};
  function fly(kind,from,toEl,amount,done){
    var to=toEl.getBoundingClientRect(),N=kind==='coins'?9:6,fin=0;
    for(var k=0;k<N;k++){
      var e=document.createElement('i');e.className='rv-fly';e.innerHTML=im(kind==='coins'?'coin':'gem');e.style.left=(from.x+(Math.random()-.5)*60)+'px';e.style.top=(from.y+(Math.random()-.5)*60)+'px';rv.appendChild(e);
      (function(e,k){setTimeout(function(){e.animate([{transform:'translate(-50%,-50%) scale(.6)',opacity:1},{transform:'translate(-50%,-50%) scale(1.2)',opacity:1,offset:.25},
        {left:(to.left+to.width/2)+'px',top:(to.top+to.height/2)+'px',transform:'translate(-50%,-50%) scale(.6)',opacity:.9}],{duration:650,easing:'ease-in',fill:'forwards'}).finished.then(function(){e.remove();if(++fin===N)done&&done();});},k*60);})(e,k);
    }
  }
  var busy=false,cur=0,cards=[];
  async function reveal(i){
    var rs=makeRewards(TM[i]);boxes[i]={s:'idle',end:0};save('carrom_boxes_v1',boxes);
    var d0=GameHome.data,g0=d0.gems,c0=d0.coins;applyRewards(rs);   // rewards are saved right away
    setPills(g0,c0);draw();
    $('rvG').textContent=g0;$('rvC').textContent=sp(c0);
    var ch=$('rvChest'),card=$('rvCard'),tap=$('rvTap'),cnt=$('rvCnt'),got=$('rvGot'),sum=$('rvSum'),bk=$('rvBk');
    [ch,card].forEach(function(x){x.getAnimations().forEach(function(a){a.cancel();});});$('rvMore').style.display='none';$('rvBeam').style.opacity=0;
    ch.className='rv-chest tier'+TM[i];ch.innerHTML=chest(TM[i],false);ch.style.cssText='';card.style.cssText='';card.innerHTML='';card.className='rv-card';
    tap.style.opacity=0;cnt.style.opacity=0;got.style.opacity=0;sum.innerHTML='';sum.style.opacity=0;bk.parentNode.style.display='none';$('rvGlow').style.opacity=0;
    rv.classList.add('on');rv.setAttribute('aria-hidden','false');busy=true;cur=0;cards=rs;
    await anim(ch,[{transform:'scale(.8)',opacity:0},{transform:'scale(1.04)',opacity:1,offset:.6},{transform:'scale(1)',opacity:1}],{duration:160,easing:'ease-out'});
    await wait(180);
    await showCard();
  }
  var chestPos=function(){var r=$('rvChest').getBoundingClientRect();return {x:r.left+r.width*.55,y:r.top+r.height*.5,r:r};};
  var emit=0;
  function twinkle(){
    var r=$('rvChest').getBoundingClientRect();if(!r.width)return;
    for(var k=0;k<2;k++){var e=document.createElement('i');e.className='rv-sp';var z=(10+Math.random()*16);e.style.width=e.style.height=z/ (parseFloat(getComputedStyle(rv).getPropertyValue('--e'))||1)*0+z+'px';
      var x=r.left+r.width*(.2+Math.random()*.7),y=r.top+r.height*(.42+Math.random()*.1);e.style.left=x+'px';e.style.top=y+'px';e.style.color='#fff';rv.appendChild(e);
      var dx=(Math.random()-.5)*70,dy=-(70+Math.random()*150);
      e.animate([{transform:'translate(-50%,-50%) scale(0) rotate(0)',opacity:0},{transform:'translate(calc(-50% + '+dx*.3+'px),calc(-50% + '+dy*.3+'px)) scale(1.1) rotate(60deg)',opacity:1,offset:.25},{transform:'translate(calc(-50% + '+dx*.6+'px),calc(-50% + '+dy*.6+'px)) scale(.4) rotate(120deg)',opacity:.9,offset:.5},{transform:'translate(calc(-50% + '+dx+'px),calc(-50% + '+dy+'px)) scale(.9) rotate(200deg)',opacity:0}],{duration:900+Math.random()*700,easing:'ease-out'}).finished.then(function(){this.remove();}.bind(e));}
  }
  function startEmit(){stopEmit();emit=setInterval(twinkle,110);}
  function stopEmit(){clearInterval(emit);emit=0;}
  async function showCard(){
    var r=cards[cur],ch=$('rvChest'),card=$('rvCard'),pos=chestPos();
    var lid=ch.querySelector('.bx-lid');if(lid)lid.classList.add('open');
    var gl=$('rvGlow');gl.style.left=pos.x+'px';gl.style.top=pos.y+'px';gl.animate([{opacity:0,transform:'translate(-50%,-50%) scale(.3)'},{opacity:1,transform:'translate(-50%,-50%) scale(1.2)'},{opacity:.55,transform:'translate(-50%,-50%) scale(1)'}],{duration:700,fill:'forwards'});
    spark(pos.x,pos.y-20,26,'#fff');
    card.innerHTML=cardHTML(r);card.className='rv-card '+(r.type==='piece'?'p':'');card.style.opacity=0;
    var cr=card.getBoundingClientRect(),dy=pos.y-(cr.top+cr.height/2);
    var bm=$('rvBeam');bm.style.top=(pos.y-bm.offsetHeight)+'px';bm.animate([{opacity:0},{opacity:.95,offset:.25},{opacity:0}],{duration:600,easing:'ease-out'});
    $('rvCnt').textContent=cards.length-cur;$('rvCnt').style.opacity=1;
    card.animate([{transform:'translateY('+(dy*.9)+'px) scale(.25)',opacity:0},{transform:'translateY('+(dy*.25)+'px) scale(.8)',opacity:1,offset:.35},{transform:'translateY(-14px) scale(1.06)',opacity:1,offset:.75},{transform:'none',opacity:1}],{duration:380,easing:'cubic-bezier(.2,.8,.3,1)',fill:'forwards'});
    await wait(400);startEmit();
    if(r.type==='piece'){var u=card.querySelector('.pb u');if(u){u.style.width='0%';u.animate([{width:'0%'}],{duration:1});u.style.transition='width .7s ease';requestAnimationFrame(function(){u.style.width=Math.min(100,(pieces[r.key]||0)/r.need*100)+'%';});}
      if(r.unlocked){var ub=document.createElement('div');ub.className='rv-unl';ub.textContent=t('bx_unl');card.appendChild(ub);spark(cr.left+cr.width/2,cr.top+cr.height/2,26,'#9fffb0');
        if(r.pt&&r.pt.ev&&r.pt.ev.length)PN.show(r.pt.ev,r.pt.amount,{x:cr.left+cr.width/2,y:cr.top+cr.height/2});}}
    $('rvTap').textContent=t('bx_tap');$('rvTap').style.opacity=1;busy=false;
  }
  async function collect(){
    if(busy)return;busy=true;var r=cards[cur],card=$('rvCard'),cr=card.getBoundingClientRect(),from={x:cr.left+cr.width/2,y:cr.top+cr.height/2};
    stopEmit();$('rvTap').style.opacity=0;
    if(r.type==='coins'||r.type==='gems'){
      var el=$(r.type==='coins'?'rvC':'rvG').parentNode,old=r.type==='coins'?shownCvis:shownGvis;
      card.animate([{transform:'scale(1)'},{transform:'scale(.9)',opacity:.8}],{duration:200,fill:'forwards'});
      await new Promise(function(res){fly(r.type,from,el,r.n,res);countTo($(r.type==='coins'?'rvC':'rvG'),old,old+r.n,r.type==='coins'?sp:String,650);});
      if(r.type==='coins')shownCvis+=r.n;else shownGvis+=r.n;
    }
    await anim(card,[{transform:'translate(0,0) scale(1)',opacity:1},{transform:'translate(0,-6vh) scale(.5)',opacity:0}],{duration:180});
    cur++;
    if(cur<cards.length){await wait(40);await showCard();}
    else await finish();
  }
  var shownGvis=0,shownCvis=0;
  async function finish(){
    stopEmit();var ch=$('rvChest'),cnt=$('rvCnt');cnt.style.opacity=0;$('rvGlow').style.opacity=0;
    await anim(ch,[{transform:'translateY(0) scale(1)'},{transform:'translateY(-52vh) scale(.42)'}],{duration:450,easing:'ease-in-out'});
    $('rvGot').textContent=t('bx_got');$('rvGot').style.opacity=1;
    var sum=$('rvSum');sum.innerHTML=cards.map(function(r){return '<div class="rv-s">'+cardHTML(r)+'</div>';}).join('');sum.style.opacity=1;
    [].forEach.call(sum.children,function(c,k){setTimeout(function(){var q=c.getBoundingClientRect();spark(q.left+q.width/2,q.top+q.height/2,10,'#fff');},k*120+150);c.animate([{transform:'translateY(20px) scale(.6)',opacity:0},{transform:'none',opacity:1}],{duration:350,delay:k*120,fill:'both',easing:'cubic-bezier(.2,.9,.3,1.2)'});});
    $('rvBk').parentNode.style.display='flex';busy=false;
    var nx=-1;for(var q=0;q<5;q++)if(status(q)==='ready'){nx=q;break;}
    var mo=$('rvMore');if(nx>=0){$('rvMoreBtn').textContent=t('bx_open');$('rvMoreBtn').onclick=function(){reveal(nx);};mo.style.display='flex';}
  }
  rv.addEventListener('click',function(e){
    if(e.target.closest('#rvBk')){rv.classList.remove('on');rv.setAttribute('aria-hidden','true');draw();return;}
    if(e.target.closest('#rvMore'))return;   /* "Open one more chest" has its own button */
    if(cur<cards.length)collect();           /* tap ANYWHERE on the screen collects the reward */
  });
  var _reveal=reveal;reveal=function(i){var d=GameHome.data;shownGvis=d.gems;shownCvis=d.coins;return _reveal(i);};

  // ---------------- connect to the Home screen ----------------
  var prev=HomeExtras.onSelect;
  HomeExtras.onSelect=function(id){
    if(id==='gift'){openPage(true);return;}
    if(typeof prev==='function'){prev(id);return;}
    var el=$('toast');if(el){el.textContent=t('h_soon');el.classList.add('on');clearTimeout(tm2);tm2=setTimeout(function(){el.classList.remove('on')},2200);}
  };
  document.addEventListener('langchange',function(){if(pg.classList.contains('on'))safeDraw();});
  new MutationObserver(function(){if(!document.body.classList.contains('show-home')){openPage(false);rv.classList.remove('on');}}).observe(document.body,{attributes:true,attributeFilter:['class']});
  document.addEventListener('visibilitychange',function(){if(!document.hidden&&pg.classList.contains('on'))draw();});
  window.EventBoxes={config:CFG,open:function(){openPage(true);},skip:function(i){readAll();boxes[i]={s:'run',end:Date.now()-1};save('carrom_boxes_v1',boxes);badge();if(pg.classList.contains('on'))draw();},reload:function(){mem={};readAll();badge();if(pg.classList.contains('on'))draw();},award:function(t){readAll();var order=[],pref=Math.max(0,Math.min(4,(t|0)));order.push(pref);for(var k=0;k<5;k++)if(k!==pref)order.push(k);for(var j=0;j<order.length;j++){var idx=order[j];if(boxes[idx]&&boxes[idx].s==='idle'){boxes[idx]={s:'ready',end:0};save('carrom_boxes_v1',boxes);badge();if(pg.classList.contains('on'))draw();return true;}}return false;},
    state:function(){return boxes;},pieces:function(){return pieces;},roll:function(t){return makeRewards(t);}};
  var gift=document.querySelector('[data-hx="gift"]'),num=document.createElement('b');num.className='hx-n gn';num.textContent='1';if(gift)gift.appendChild(num);
  /* number on the home box = how many boxes have their timer started (running or finished, not collected yet); never below 1 */
function badge(){var n=0;if(window.GameAccounts&&GameAccounts.current()){readAll();for(var i=0;i<5;i++){var st=status(i);if(st==='run'||st==='ready')n++;}}num.textContent=Math.max(1,n);}
  setInterval(badge,2000);document.addEventListener('visibilitychange',function(){if(!document.hidden)badge();});document.addEventListener('click',function(){setTimeout(badge,300);},true);badge();
  readAll();
})();
