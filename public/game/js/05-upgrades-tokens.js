/* === #64 striker-upgrade-js (L4302) === */

/* ===== STRIKER QUALITY + UPGRADE (separate module) =====
   - 15 pieces unlock a striker. After that it can be upgraded 9 times; every upgrade adds bars to Force / Aim / Time.
   - 15 + 235 = 250 pieces in total make a striker MAX (see COST below).
   - 5 qualities. Each striker's MAX bars (out of 10) are fixed inside the quality range:
       Legendary 8-10, Mythic 6-10, Epic 6-10, Rare 3-10  (every striker has its own numbers)
   - Tap an unlocked striker -> window with Upgrade + Use.  The used striker is saved (GameProfile.get().stx),
     upgrade levels are saved too (GameProfile.get().stl).  Force bars slightly change the shot speed (VMAX). */
(function(){
  var page=document.getElementById('equipPage'),home=document.getElementById('home');
  if(!page||!window.GameProfile||!window.EventBoxes||!window.I18N)return;
  var Q={legendary:{lo:8,base:4},mythic:{lo:6,base:3},epic:{lo:6,base:2},rare:{lo:3,base:1}};   // base = bars right after unlocking (+0/1 per stat)
  var QN={Comet:'mythic',Thunder:'mythic',Phoenix:'mythic',Dhruva:'legendary',Rangdhanu:'legendary',Mayur:'epic',Sagar:'rare',Vortex:'rare',Shila:'standard',Bokul:'standard'};
  var UNLOCK=15,COST=[10,15,20,25,25,30,35,35,40],MAXUP=9;          // 15 + (10+15+20+25+25+30+35+35+40) = 250
  var CUM=[UNLOCK];COST.forEach(function(c){CUM.push(CUM[CUM.length-1]+c);});   // CUM[k] = total pieces needed for upgrade k
  I18N.add('en',{su_collect:'Collect strikers from different events to unlock',r_epic:'EPIC',su_up:'Upgrade',su_use:'Use',su_using:'Using',su_lv:'Level',su_max:'MAX',su_more:'more pieces needed'});
  I18N.add('bn',{su_collect:'বিভিন্ন ধরনের ইভেন্ট থেকে স্ট্রাইকার সংগ্রহ করুন, তাহলে আনলক হবে',r_epic:'এপিক',su_up:'আপগ্রেড',su_use:'ব্যবহার করুন',su_using:'ব্যবহার হচ্ছে',su_lv:'লেভেল',su_max:'ম্যাক্স',su_more:'আরও পিস দরকার'});
  I18N.add('hi',{su_collect:'अनलॉक करने के लिए अलग-अलग इवेंट से स्ट्राइकर इकट्ठा करें',r_epic:'एपिक',su_up:'अपग्रेड',su_use:'उपयोग करें',su_using:'उपयोग में',su_lv:'लेवल',su_max:'मैक्स',su_more:'और पीस चाहिए'});
  I18N.add('ar',{su_collect:'اجمع المضارب من فعاليات مختلفة لفتحها',r_epic:'ملحمي',su_up:'ترقية',su_use:'استخدم',su_using:'قيد الاستخدام',su_lv:'المستوى',su_max:'الحد الأقصى',su_more:'قطع إضافية مطلوبة'});
  /* locked puck (gutti): message when tapping the greyed "Use" button - where to get it / how to unlock it */
  I18N.add('en',{su_collect_p:'Collect pieces from events, event boxes and more to unlock this puck'});
  I18N.add('bn',{su_collect_p:'ইভেন্ট, ইভেন্ট বক্স ইত্যাদি থেকে গুটির টুকরো সংগ্রহ করে এটি আনলক করুন'});
  I18N.add('hi',{su_collect_p:'इवेंट, इवेंट बॉक्स आदि से पीस इकट्ठा करके इस पक को अनलॉक करें'});
  I18N.add('ar',{su_collect_p:'اجمع القطع من الأحداث وصناديق الأحداث وغيرها لفتح هذا القرص'});
  var T=function(k){return I18N.t(k);};
  function S(){return GameProfile.get();}
  function save(){GameProfile.setPuck(GameProfile.puck());}          // saves the whole profile + fires 'profilechange'
  function hash(n){var h=0;for(var i=0;i<n.length;i++)h=(h*31+n.charCodeAt(i))>>>0;return h;}
  function cfg(n){var M={legendary:8,mythic:6,epic:5,rare:4,standard:3}[QN[n]],b=Math.ceil(M/2);   /* max bars = quality (Legendary 8, Mythic 6, Epic 5, Rare 4); start = about half */
    return{mx:[M,M,M],bs:[b,b,b],q:QN[n]};}
  function lv(n){return (S().stl&&S().stl[n])||0;}
  function have(n){return EventBoxes.pieces()['s:'+n]||0;}
  function barsAt(n,L){if(n==='Blaze')return[1,1,1];var c=cfg(n);return c.bs.map(function(b,i){return b+Math.round((c.mx[i]-b)*L/MAXUP);});}
  function equipped(){var n=S().stx;return (n&&(n==='Blaze'||GameProfile.has(n)))?n:'Blaze';}
  function fill(row,k){[].forEach.call(row.querySelectorAll('i'),function(e,j){e.classList.toggle('on',j<k);});}

  var GS=window.GameStriker&&GameStriker.tune,baseV=null;
  function applyForce(){try{if(!GS||!GS.has||!GS.has('VMAX'))return;if(baseV===null)baseV=GS.get('VMAX');
    GS.set('VMAX',baseV*(1+.012*(barsAt(equipped(),lv(equipped()))[0]-1)));}catch(e){}}

  function cards(){
    [].forEach.call(page.querySelectorAll('[data-st]'),function(c){
      var n=c.getAttribute('data-st'),isB=n==='Blaze',unl=isB||GameProfile.has(n);
      if(!isB&&unl&&!c.querySelector('.eq-stat')){
        c.insertAdjacentHTML('beforeend',['s_force','s_aim','s_time'].map(function(k,i){return '<span class="eq-stat" style="top:calc('+(198+i*28)+'*var(--q))"><span data-i="'+k+'"></span><u>'+new Array(11).join('<i></i>')+'</u></span>';}).join('')+'<span class="eq-lv"></span><span class="eq-tag" data-i="eq_using"></span>');
        I18N.refresh();
      }
      if(unl){
        var L=isB?0:lv(n),b=barsAt(n,L);
        [].forEach.call(c.querySelectorAll('.eq-stat u'),function(u,i){fill(u,b[i]);});
        if(!isB){var ct=c.querySelector('.eq-count'),lvE=c.querySelector('.eq-lv');
          if(ct)ct.textContent=L>=MAXUP?T('su_max'):Math.min(have(n),CUM[L+1])+'/'+CUM[L+1];
          if(lvE)lvE.textContent=L+1;}
      }
      c.classList.toggle('using',unl&&equipped()===n);
      c.classList.toggle('maxed',!isB&&unl&&lv(n)>=MAXUP);
    });
  }

  var dlg=document.createElement('div');dlg.id='stDlg';dlg.hidden=true;document.body.appendChild(dlg);
  var cur=null,curCard=null;
  function draw(){
    var n=cur,isB=n==='Blaze',lk=!isB&&!GameProfile.has(n),L=isB?0:lv(n),q=isB?'standard':cfg(n).q,now=barsAt(n,L),nxt=(!isB&&L<MAXUP)?barsAt(n,L+1):now;
    var src=curCard&&(curCard.querySelector('.eq-disc')||curCard.querySelector('.eq-pw')),art=src?src.innerHTML:'';
    var rows=['s_force','s_aim','s_time'].map(function(k,i){var h='';for(var j=0;j<10;j++)h+='<i class="'+(j<now[i]?'on':(j<nxt[i]?'nx':''))+'"></i>';return '<div class="su-row"><span>'+T(k)+'</span><u>'+h+'</u></div>';}).join('');
    var need=isB||L>=MAXUP?0:(lk?UNLOCK:CUM[L+1]),h=have(n),ok=!lk&&h>=need,isUse=lk||equipped()===n,mid='';
    if(!isB&&L<MAXUP)mid='<div class="su-prog"><u style="width:'+Math.min(100,h/need*100)+'%"></u><s>'+Math.min(h,need)+'/'+need+'</s></div><div class="su-note">'+(ok?'':(need-h)+' '+T('su_more'))+'</div>';
    var up=(isB||lk)?'':(L>=MAXUP?'<div class="su-max">★ '+T('su_max')+' ★</div>':'<button type="button" class="su-up'+(ok?'':' off')+'">'+T('su_up')+'</button>');
    dlg.innerHTML='<div class="su-card '+q+'"><button type="button" class="su-x" aria-label="Close">×</button><div class="su-name">'+(T('n_'+n)||n)+'</div><div class="su-q">'+T('r_'+q)+'</div>'+
      '<div class="su-art"><span class="su-rays"></span>'+art+'</div><div class="su-lvl">'+T('su_lv')+' <b>'+(L+1)+'</b> / '+(MAXUP+1)+'</div>'+rows+mid+
      '<div class="su-btns">'+up+'<button type="button" class="su-use'+(isUse?' off':'')+'">'+(lk?T('su_use'):(isUse?T('su_using'):T('su_use')))+'</button></div></div>';
  }
  var lmT=0;
  function lockMsg(k){var m=document.getElementById('stLockMsg');if(!m){m=document.createElement('div');m.id='stLockMsg';m.style.cssText='position:fixed;left:50%;bottom:14%;transform:translateX(-50%);z-index:3100;max-width:84vw;padding:12px 18px;border-radius:14px;background:#2a0a4ef2;color:#fff;font:800 15px/1.35 system-ui,sans-serif;text-align:center;box-shadow:inset 0 0 0 2px #ffc632,0 6px 16px #000a;pointer-events:none;transition:opacity .2s';document.body.appendChild(m);}
    m.textContent=T(k||'su_collect');m.style.opacity=1;clearTimeout(lmT);lmT=setTimeout(function(){m.style.opacity=0;},2600);}
  function close(){dlg.hidden=true;cur=null;var m=document.getElementById('stLockMsg');if(m)m.style.opacity=0;}
  dlg.addEventListener('click',function(e){
    if(e.target===dlg||e.target.closest('.su-x')){close();return;}
    if(!cur){if(e.target.closest('.su-use'))lockMsg('su_collect_p');return;}   /* locked puck window */
    if(e.target.closest('.su-up')){var L=lv(cur);if(GameProfile.has(cur)&&L<MAXUP&&have(cur)>=CUM[L+1]){S().stl=S().stl||{};S().stl[cur]=L+1;save();applyForce();draw();if(window.GamePowerTokens)GamePowerTokens.upgrade(QN[cur]);}return;}
    if(e.target.closest('.su-use')){if(cur!=='Blaze'&&!GameProfile.has(cur)){lockMsg();return;}S().stx=cur;save();applyForce();draw();}
  });
  /* Tap rules (capture phase, runs before the page's old "coming soon" toast):
       locked striker   -> window with the big striker, progress and greyed Upgrade / Use
       unlocked striker -> used at once, no window (same as pucks)
       unlocked striker, tap the level badge or hold the card -> opens the window to upgrade */
  var held=false,hold=0,hx=0,hy=0;
  function openDlg(c){cur=c.getAttribute('data-st');curCard=c;draw();dlg.hidden=false;}
  /* locked puck: same window (big puck + progress, Use greyed). Unlocked pucks are used with one tap, as before. */
  function openPuck(c){
    var i=+c.getAttribute('data-pk'),nm=GamePucks.names[i],cls=['mythic','legendary','epic','rare','standard'].filter(function(k){return c.classList.contains(k);})[0]||'rare',h=EventBoxes.pieces()['p:'+nm]||0,need=100,art=c.querySelector('.pk-art');
    cur=null;curCard=null;
    dlg.innerHTML='<div class="su-card '+cls+'"><button type="button" class="su-x" aria-label="Close">×</button><div class="su-name">'+(T('k_'+nm)||nm)+'</div><div class="su-q">'+T('r_'+cls)+'</div>'+
      '<div class="su-art"><span class="su-rays"></span>'+(art?art.innerHTML:'')+'</div>'+
      '<div class="su-prog"><u style="width:'+Math.min(100,h/need*100)+'%"></u><s>'+Math.min(h,need)+'/'+need+'</s></div><div class="su-note">'+(need-Math.min(h,need))+' '+T('su_more')+'</div>'+
      '<div class="su-btns"><button type="button" class="su-use off">'+T('su_use')+'</button></div></div>';
    dlg.hidden=false;
  }
  page.addEventListener('pointerdown',function(e){
    var c=e.target.closest('[data-st]');held=false;clearTimeout(hold);
    if(!c||c.classList.contains('locked')||c.getAttribute('data-st')==='Blaze')return;
    hx=e.clientX;hy=e.clientY;hold=setTimeout(function(){held=true;openDlg(c);},550);
  });
  page.addEventListener('pointermove',function(e){if(hold&&(Math.abs(e.clientX-hx)>8||Math.abs(e.clientY-hy)>8)){clearTimeout(hold);hold=0;}});
  ['pointerup','pointercancel','pointerleave'].forEach(function(t){page.addEventListener(t,function(){clearTimeout(hold);hold=0;});});
  page.addEventListener('click',function(e){
    var pk=e.target.closest('[data-pk]');
    if(pk&&pk.classList.contains('locked')){e.stopImmediatePropagation();e.preventDefault();openPuck(pk);return;}
    var c=e.target.closest('[data-st]');if(!c)return;
    e.stopImmediatePropagation();e.preventDefault();
    if(held){held=false;return;}
    var n=c.getAttribute('data-st');
    if(c.classList.contains('locked')||e.target.closest('.eq-lv')){openDlg(c);return;}
    S().stx=n;save();applyForce();
  },true);
  document.addEventListener('profilechange',function(){cards();if(cur)draw();});
  document.addEventListener('langchange',function(){if(cur)draw();});
  new MutationObserver(function(){if(!home.classList.contains('eq-mode'))close();}).observe(home,{attributes:true,attributeFilter:['class']});
  cards();applyForce();
})();

/* === #65 powers24-js (L4423) === */

(function(){if(!window.I18N)return;
I18N.add('en',{p_Ember:'Ember',p_Comet:'Comet Tail',p_Crystal:'Crystal',p_Leaf:'Leaf',p_Halo:'Halo',p_Wave:'Wave',p_Thorn:'Thorn',p_Galaxy:'Galaxy',p_Sun:'Sunburst',p_Snow:'Snowflake',p_Wings:'Wings',p_Cyclone:'Cyclone',p_Storm:'Storm',p_Vortex:'Whirl',p_Heart:'Heart',p_Starry:'Starry',p_Dragon:'Dragon',p_Plasma:'Plasma',p_Phoenix:'Firebird',p_Venom:'Venom',p_Amethyst:'Amethyst',p_Helios:'Helios',p_Core:'Core',p_Flare:'Flare'});
I18N.add('bn',{p_Ember:'এম্বার',p_Comet:'ধূমকেতু',p_Crystal:'ক্রিস্টাল',p_Leaf:'পাতা',p_Halo:'হ্যালো',p_Wave:'ঢেউ',p_Thorn:'কাঁটা',p_Galaxy:'গ্যালাক্সি',p_Sun:'সূর্যরশ্মি',p_Snow:'তুষারকণা',p_Wings:'ডানা',p_Cyclone:'সাইক্লোন',p_Storm:'ঝড়',p_Vortex:'ঘূর্ণি',p_Heart:'হৃদয়',p_Starry:'তারকা',p_Dragon:'ড্রাগন',p_Plasma:'প্লাজমা',p_Phoenix:'অগ্নিপাখি',p_Venom:'ভেনম',p_Amethyst:'অ্যামেথিস্ট',p_Helios:'হেলিওস',p_Core:'কোর',p_Flare:'ফ্লেয়ার'});
I18N.add('hi',{p_Ember:'एम्बर',p_Comet:'धूमकेतु',p_Crystal:'क्रिस्टल',p_Leaf:'पत्ती',p_Halo:'हेलो',p_Wave:'लहर',p_Thorn:'काँटा',p_Galaxy:'गैलेक्सी',p_Sun:'सूर्य किरण',p_Snow:'बर्फ़ के कण',p_Wings:'पंख',p_Cyclone:'साइक्लोन',p_Storm:'तूफ़ान',p_Vortex:'भँवर',p_Heart:'दिल',p_Starry:'सितारे',p_Dragon:'ड्रैगन',p_Plasma:'प्लाज़्मा',p_Phoenix:'अग्निपक्षी',p_Venom:'वेनम',p_Amethyst:'एमेथिस्ट',p_Helios:'हेलियोस',p_Core:'कोर',p_Flare:'फ्लेयर'});
I18N.add('ar',{p_Ember:'الجمر',p_Comet:'المذنب',p_Crystal:'البلورة',p_Leaf:'الورقة',p_Halo:'الهالة',p_Wave:'الموجة',p_Thorn:'الشوكة',p_Galaxy:'المجرة',p_Sun:'أشعة الشمس',p_Snow:'ندفة الثلج',p_Wings:'الأجنحة',p_Cyclone:'الإعصار',p_Storm:'العاصفة',p_Vortex:'الدوامة',p_Heart:'القلب',p_Starry:'النجوم',p_Dragon:'التنين',p_Plasma:'البلازما',p_Phoenix:'طائر النار',p_Venom:'السم',p_Amethyst:'الجمشت',p_Helios:'هيليوس',p_Core:'النواة',p_Flare:'الشعلة'});
I18N.refresh();})();

/* === #67 power-bars-js (L4438) === */

/* Powers page: Force / Aim / Time bars (out of 10) grow with the power number: power 1 has the fewest, each next power has more. */
(function(){
  var page=document.getElementById('equipPage'),pv=document.getElementById('eqPvArt');
  if(!page||!pv||!window.GamePower)return;
  /* Bars depend ONLY on the power number (not on how many powers exist), so adding new powers later never changes the old ones.
     total bars (Force+Aim+Time) = 3 + 1.4 per power, max 30:  power 1 -> 1/1/1 ... power 9 (now the last one) -> about 5/5/4 */
  function vals(i){
    var N=window.GamePower.names.length-1,T;
    if(i>N-3)T=30;                                          /* last 3 powers: Force / Aim / Time all full (10/10/10) */
    else if(N<=4)T=Math.min(30,3+Math.round(i*1.4));
    else T=Math.round(3+(Math.max(i,1)-1)*(29-3)/Math.max(1,N-4));   /* grows power by power up to 29 */
    var b=Math.floor(T/3),r=T%3,v=[b,b,b];
    for(var j=0;j<r;j++)v[(i+j)%3]++;
    return v;
  }
  function paint(){
    var vw=page.querySelector('[data-pw].viewing'),i=vw?+vw.getAttribute('data-pw'):0,val=vals(i);
    [].forEach.call(page.querySelectorAll('.eq-bars .eq-stat u'),function(u,j){
      [].forEach.call(u.querySelectorAll('i'),function(e,x){e.classList.toggle('on',x<val[j]);});
    });
  }
  new MutationObserver(paint).observe(pv,{childList:true});
  document.addEventListener('profilechange',paint);paint();
})();

/* === #69 eq-filter-js (L4476) === */

(function(){
  var page=document.getElementById('equipPage');if(!page)return;
  var btn=page.querySelector('.eq-filter');if(!btn)return;
  btn.removeAttribute('data-eqsoon');
  var I=window.I18N;if(I)I.add('en',{f_t:'Filter',f_mythic:'Mythic',f_legendary:'Legendary',f_epic:'Epic',f_rare:'Rare',f_standard:'Standard',f_not:'Not Owned',f_own:'Owned'});
  if(I)I.add('bn',{f_t:'ফিল্টার',f_mythic:'মিথিক',f_legendary:'লেজেন্ডারি',f_epic:'এপিক',f_rare:'দুর্লভ',f_standard:'সাধারণ',f_not:'আনলক হয়নি',f_own:'আনলক হয়েছে'});
  if(I)I.add('hi',{f_t:'फ़िल्टर',f_mythic:'मिथिक',f_legendary:'लीजेंडरी',f_epic:'एपिक',f_rare:'दुर्लभ',f_standard:'साधारण',f_not:'अनलॉक नहीं',f_own:'अनलॉक'});
  if(I)I.add('ar',{f_t:'تصفية',f_mythic:'أسطوري',f_legendary:'خرافي',f_epic:'ملحمي',f_rare:'نادر',f_standard:'عادي',f_not:'غير مملوك',f_own:'مملوك'});
  var KEYS=['mythic','legendary','epic','rare','standard'],sel={},pop=document.createElement('div');pop.className='eqf';pop.hidden=true;
  var tx=function(k,d){return I?I.t(k):d;};
  function build(){
    pop.innerHTML='<button type="button" class="x" aria-label="Close">\u2715</button><h4>'+tx('f_t','Filter')+'</h4>'+KEYS.map(function(k){return '<label data-k="'+k+'"'+(sel[k]?' class="on"':'')+'><i></i>'+tx('f_'+k,k)+'</label>';}).join('')+'<hr>'+
      ['not','own'].map(function(k){return '<label data-k="'+k+'"'+(sel[k]?' class="on"':'')+'><i></i>'+tx('f_'+k,k)+'</label>';}).join('');
  }
  page.appendChild(pop);
  function apply(){
    var R=KEYS.filter(function(k){return sel[k];}),wantNot=sel.not,wantOwn=sel.own,any=R.length||wantNot||wantOwn;
    [].forEach.call(page.querySelectorAll('[data-grid]:not([hidden]) .eq-card'),function(c){
      var q=KEYS.filter(function(k){return c.classList.contains(k);})[0]||'standard',owned=!c.classList.contains('locked'),ok=true;
      if(R.length&&R.indexOf(q)<0)ok=false;
      if(wantNot!==wantOwn&&((wantNot&&owned)||(wantOwn&&!owned)))ok=false;
      c.style.display=ok?'':'none';
    });
    btn.classList.toggle('act',!!any);
  }
  function place(){var pr=page.getBoundingClientRect(),r=btn.getBoundingClientRect(),sc=pr.width/page.offsetWidth||1;
    pop.style.top=((r.bottom-pr.top)/sc+4)+'px';pop.style.right=((pr.right-r.right)/sc)+'px';pop.style.left='auto';}
  btn.addEventListener('click',function(e){e.stopPropagation();if(pop.hidden){build();pop.hidden=false;}else pop.hidden=true;});
  pop.addEventListener('click',function(e){e.stopPropagation();if(e.target.closest('.x')){pop.hidden=true;return;}var l=e.target.closest('label');if(!l)return;var k=l.getAttribute('data-k');sel[k]=!sel[k];l.classList.toggle('on',!!sel[k]);apply();});
  page.addEventListener('click',function(e){if(!pop.hidden&&!e.target.closest('.eqf'))pop.hidden=true;},true);
  document.addEventListener('profilechange',function(){setTimeout(apply,50)});
  [].forEach.call(page.querySelectorAll('[data-tab]'),function(t){t.addEventListener('click',function(){pop.hidden=true;sel={};[].forEach.call(page.querySelectorAll('.eq-card'),function(c){c.style.display='';});btn.classList.remove('act');});});
})();

/* === #71 eq-info-js (L4527) === */

(function(){
  var page=document.getElementById('equipPage');if(!page)return;
  var btn=page.querySelector('.eq-info');if(!btn)return;btn.removeAttribute('data-eqsoon');
  var I=window.I18N;
  if(I){
    I.add('en',{i_st:'Striker Info',i_force:'Force:',i_aim:'Aim:',i_time:'Time:',i_fd:'The strength and speed of each shot.',i_ad:'The length of the aim guideline.',i_td:'The maximum time to make a shot.',i_pw:'Power Points',i_pd:'Unlocking and upgrading equipment gives you points to unlock new powers.',i_su:'Striker Unlock',i_pu:'Puck Unlock',i_sg:'Striker Upgrade',q_standard:'STANDARD',q_rare:'RARE',q_epic:'EPIC',q_legendary:'LEGENDARY'});
    I.add('bn',{i_st:'স্ট্রাইকার তথ্য',i_force:'ফোর্স:',i_aim:'এইম:',i_time:'টাইম:',i_fd:'প্রতিটি শটের শক্তি ও গতি।',i_ad:'এইম গাইডলাইনের দৈর্ঘ্য।',i_td:'শট করার সর্বোচ্চ সময়।',i_pw:'পাওয়ার পয়েন্ট',i_pd:'ইকুইপমেন্ট আনলক ও আপগ্রেড করলে নতুন পাওয়ার আনলকের পয়েন্ট পাওয়া যায়।',i_su:'স্ট্রাইকার আনলক',i_pu:'গুটি আনলক',i_sg:'স্ট্রাইকার আপগ্রেড',q_standard:'সাধারণ',q_rare:'দুর্লভ',q_epic:'এপিক',q_legendary:'লেজেন্ডারি'});
    ['hi','ar'].forEach(function(l){I.add(l,{i_st:'Striker Info',i_force:'Force:',i_aim:'Aim:',i_time:'Time:',i_fd:'The strength and speed of each shot.',i_ad:'The length of the aim guideline.',i_td:'The maximum time to make a shot.',i_pw:'Power Points',i_pd:'Unlocking and upgrading equipment gives you points to unlock new powers.',i_su:'Striker Unlock',i_pu:'Puck Unlock',i_sg:'Striker Upgrade',q_standard:'STANDARD',q_rare:'RARE',q_epic:'EPIC',q_legendary:'LEGENDARY'});});
  }
  var t=function(k){return I?I.t(k):k;};
  var ov=document.createElement('div');ov.className='eqi';ov.hidden=true;page.appendChild(ov);
  var BOLTI='<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 1l6 6 9-1 1 9 7 9-7 9-1 9-9-1-6 6-6-6-9 1-1-9-7-9 7-9 1-9 9 1z" fill="#ff9d14"/><circle cx="24" cy="24" r="14" fill="#ffd028"/><path d="M27 11L15 27h8l-3 11 13-17h-8z" fill="#7a2c00"/></svg>';
  var ROWS=[['standard','#ff9a4a',5,5,10],['rare','#ffc21f',10,10,15],['epic','#ff5a7a',15,25,20],['legendary','#5ab8ff',50,50,50]];
  function cur(){var o=page.querySelector('[data-tab].on');return o?o.getAttribute('data-tab'):'strikers';}
  function show(){
    var c=cur(),h;
    if(c==='strikers')h='<h3>'+t('i_st')+'</h3><div class="eqi-b"><div class="eqi-r"><b>'+t('i_force')+'</b><span>'+t('i_fd')+'</span></div><div class="eqi-r"><b>'+t('i_aim')+'</b><span>'+t('i_ad')+'</span></div><div class="eqi-r"><b>'+t('i_time')+'</b><span>'+t('i_td')+'</span></div></div>';
    else if(c==='powers')h='<h3>'+t('i_pw')+'</h3><div class="eqi-b"><div class="eqi-d">'+t('i_pd')+'</div><table class="eqi-t"><tr><th></th><th>'+t('i_su')+'</th><th>'+t('i_pu')+'</th><th>'+t('i_sg')+'</th></tr>'+ROWS.map(function(r){return '<tr><td style="color:'+r[1]+'">'+t('q_'+r[0])+'</td><td style="color:'+r[1]+'">+'+r[2]+'<i>'+BOLTI+'</i></td><td style="color:'+r[1]+'">+'+r[3]+'<i>'+BOLTI+'</i></td><td style="color:'+r[1]+'">+'+r[4]+'<i>'+BOLTI+'</i></td></tr>';}).join('')+'</table></div>';
    else return;
    ov.innerHTML='<div class="eqi-p"><button type="button" class="eqi-x" aria-label="Close">✕</button>'+h+'</div>';ov.hidden=false;
  }
  btn.addEventListener('click',function(e){e.stopPropagation();show();});
  ov.addEventListener('click',function(e){if(e.target===ov||e.target.closest('.eqi-x'))ov.hidden=true;});
  function vis(){var c=cur();btn.style.visibility=(c==='strikers'||c==='powers')?'':'hidden';if(c!=='strikers'&&c!=='powers')ov.hidden=true;}
  page.addEventListener('click',function(){setTimeout(vis,40);},true);vis();
})();

/* === #73 speed-js (L4566) === */

(function(){
document.addEventListener('visibilitychange',function(){document.body.classList.toggle('paused',document.hidden)});
(function(){var sc=document.querySelector('#equipPage .eq-scroll');if(!sc||!window.IntersectionObserver)return;
 var io=new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle('vis',e.isIntersecting)})},{root:sc,rootMargin:'80px'});
 [].forEach.call(sc.querySelectorAll('.eq-card'),function(c){io.observe(c)});})();
/* make every scroll/touch listener passive by default = smoother scrolling everywhere */
var o=EventTarget.prototype.addEventListener;
EventTarget.prototype.addEventListener=function(t,fn,op){
 if((t==='touchstart'||t==='touchmove'||t==='wheel')&&(op===undefined||op===false||op===true)){op={capture:!!op,passive:true};}
 return o.call(this,t,fn,op);};
/* a screen that is not shown does no layout/paint work */
var st=document.createElement('style');st.textContent='[aria-hidden="true"]:not(.on):not(.open):not(#home):not(#offMatch):not(#modePop):not(#ft){content-visibility:auto}';document.head.appendChild(st);
})();

/* === #75 tokens-js (L4629) === */

/* =====================================================================
   FREE REWARDS = TOKEN SHOP (separate module).  Opens from the Free Rewards button on Home.
   Tokens are NOT coins/diamonds: they are for events, and have their own icon.
   RULES (for the match code, when the table matches are added):
     - one finished match = 1 token  ->  call  GameTokens.onMatchEnd({won:true|false, left:true|false})
     - left:true  (the player left the match himself)  = NO token
     - opponent wins (player lost, but did not leave)  = token IS given
   Public: GameTokens.get() / add(n) / spend(n) / onMatchEnd(info) / rewards (the list, edit or push to add rows)
   Reward row: {kind:'coins'|'gems', amount:<number>, cost:<tokens>}
   ===================================================================== */
(function(){
  var pg=document.getElementById('tkPage');if(!pg)return;
  var KEY='carrom_tokens_v1';
  var REWARDS=[
    {kind:'coins',amount:3000000,cost:30},    // 30 Lakh coins
    {kind:'coins',amount:10000000,cost:50},   // 100 Lakh coins
    {kind:'gems',amount:5000,cost:60},        // 5,000 diamonds
    {kind:'gems',amount:10000,cost:90}        // 10,000 diamonds
  ];
  var TX={
    en:{t:'Free Rewards',tk:'Your Tokens',note:'Play a match to earn 1 token. Leaving a match gives no token.',lakh:'Lakh Coins',gem:'Diamonds',no:'Not enough tokens',got:'You got',of:'tokens needed'},
    bn:{t:'ফ্রি রিওয়ার্ডস',tk:'আপনার টোকেন',note:'একটি ম্যাচ খেললে ১টি টোকেন পাবেন। ম্যাচ ছেড়ে দিলে টোকেন পাবেন না।',lakh:'লাখ কয়েন',gem:'ডায়মন্ড',no:'পর্যাপ্ত টোকেন নেই',got:'আপনি পেলেন',of:'টোকেন লাগবে'}
  };
  function L(){var l='en';try{l=I18N.get();}catch(e){}return TX[l]||TX.en;}
  function homeIc(id,fb){var e=document.getElementById(id),u=e&&(e.currentSrc||e.src);return u?'<img src="'+u+'" alt="" draggable="false">':fb;}
  function bnum(x,l){x=Number(x).toLocaleString('en-US');if(l!==TX.bn)return x;return x.replace(/\d/g,function(d){return '০১২৩৪৫৬৭৮৯'[d];});}
  var ICON={
    token:'<svg class="tkn" viewBox="0 0 48 48" aria-hidden="true"><ellipse cx="24" cy="43" rx="15" ry="2.4" fill="#000" opacity=".3"/><polygon points="46.0,28.0 35.0,45.5 13.0,45.5 2.0,28.0 13.0,10.5 35.0,10.5" fill="#b85a08" stroke="#6a3000" stroke-width="1.4" stroke-linejoin="round"/><polygon points="46.0,24.0 35.0,41.5 13.0,41.5 2.0,24.0 13.0,6.5 35.0,6.5" fill="url(#tnGold)" stroke="#8a4a00" stroke-width="1.4" stroke-linejoin="round"/><polygon points="40.6,24.0 32.3,37.2 15.7,37.2 7.4,24.0 15.7,10.8 32.3,10.8" fill="url(#tnNavy)" stroke="#ffc83a" stroke-width="1.3" stroke-linejoin="round"/><circle cx="24" cy="24" r="9.4" fill="url(#tnCoin)" stroke="#7a4600" stroke-width="1.2"/><circle cx="24" cy="24" r="6.9" fill="none" stroke="#b8780a" stroke-width="1"/><circle cx="24" cy="24" r="3.6" fill="#ffe27a" stroke="#b8780a" stroke-width=".9"/><circle cx="23" cy="23" r="1.2" fill="#fff" opacity=".85"/><path d="M9 17.5A16 16 0 0117.500 9.500" stroke="#fff" stroke-opacity=".8" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
    coins:'<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="27" fill="url(#tkCg)" stroke="#8a5200" stroke-width="3"/><circle cx="32" cy="32" r="19" fill="none" stroke="#b86a00" stroke-width="3"/><text x="32" y="42" text-anchor="middle" font-family="system-ui,Arial" font-weight="900" font-size="28" fill="#b86a00">$</text></svg>',
    gems:'<svg viewBox="0 0 64 64"><g stroke="#0a2a8a" stroke-width="2.4" stroke-linejoin="round"><polygon points="32,6 50,22 32,58 14,22" fill="url(#tkGg)"/><polygon points="32,6 50,22 14,22" fill="#bfe6ff"/><polygon points="32,22 50,22 32,58" fill="#2a63e0" stroke="none" opacity=".55"/></g></svg>'
  };
  var n=0;try{n=Math.max(0,Math.floor(+localStorage.getItem(KEY)||0));}catch(e){}
  function save(){try{localStorage.setItem(KEY,String(n));}catch(e){}}
  function $(i){return document.getElementById(i);}
  var mt;function say(t){var m=$('tkMsg');m.textContent=t;m.classList.add('on');clearTimeout(mt);mt=setTimeout(function(){m.classList.remove('on');},2200);}
  function label(r){var v=r.amount;if(v>=100000)return +(v/100000).toFixed(2)+'L';if(v>=1000)return +(v/1000).toFixed(2)+'H';return String(v);}
  function draw(){
    var l=L();
    $('tkHd').textContent=l.t;$('tkBl').textContent=l.tk;$('tkNote').textContent=l.note;$('tkBn').textContent=bnum(n,l);$('tkBarIc').innerHTML=ICON.token;
    var list=$('tkList');list.innerHTML='';
    REWARDS.forEach(function(r,i){
      var row=document.createElement('div');row.className='tk-row';
      row.innerHTML='<div class="tk-no">'+bnum(i+1,l)+'</div><div class="tk-rw">'+(r.kind==='coins'?homeIc('hCoinIcon',ICON.coins):homeIc('hGemIcon',ICON.gems))+'<div class="tk-rt">'+label(r)+'</div></div>'+
        '<button type="button" class="tk-buy'+(n>=r.cost?'':' off')+'">'+ICON.token+'<span>'+bnum(r.cost,l)+'</span></button>';
      row.querySelector('.tk-buy').addEventListener('click',function(){claim(r);});
      list.appendChild(row);
    });
  }
  function claim(r){
    var l=L();
    if(n<r.cost){say(l.no+' ('+bnum(r.cost,l)+' '+l.of+')');return;}
    n-=r.cost;save();
    try{if(r.kind==='coins')GameHome.addCoins(r.amount);else GameHome.addGems(r.amount);}catch(e){console.error(e);}
    draw();say(l.got+': '+label(r));
  }
  function open(on){pg.classList.toggle('on',!!on);pg.setAttribute('aria-hidden',on?'false':'true');if(on)draw();}
  $('tkX').addEventListener('click',function(){open(false);});
  document.addEventListener('langchange',function(){if(pg.classList.contains('on'))draw();});
  new MutationObserver(function(){if(!document.body.classList.contains('show-home'))open(false);}).observe(document.body,{attributes:true,attributeFilter:['class']});
  /* connect to the Free Rewards button on Home (other buttons keep working) */
  var prev=HomeExtras.onSelect;
  HomeExtras.onSelect=function(id){if(id==='rewards'){open(true);return;}if(typeof prev==='function')prev(id);};
  window.GameTokens={
    get:function(){return n;},
    add:function(k){k=Math.floor(+k||0);if(k>0){n+=k;save();if(pg.classList.contains('on'))draw();}return n;},
    spend:function(k){k=Math.floor(+k||0);if(k<=0||k>n)return false;n-=k;save();if(pg.classList.contains('on'))draw();return true;},
    onMatchEnd:function(info){info=info||{};if(info.left)return 0;this.add(1);return 1;},   // left = no token; win OR loss = 1 token
    rewards:REWARDS,open:function(){open(true);},close:function(){open(false);}
  };
  document.addEventListener('tokens:matchend',function(e){GameTokens.onMatchEnd(e.detail);});
})();

/* === #82 power-card-bars-js (L4771) === */

/* =====================================================================
   POWER CARD BARS (separate module)
   1) Every unlocked power card shows its Force / Aim / Time bars (same numbers as the big preview).
   2) The "next power" bars (top bar and the card of the next power) are filled green by how much is collected (e.g. 11/20).
   ===================================================================== */
(function(){
  var page=document.getElementById('equipPage');if(!page||!window.GamePower)return;
  function vals(i){   /* same rule as power-bars-js */
    var N=GamePower.names.length-1,T;
    if(i>N-3)T=30;else if(N<=4)T=Math.min(30,3+Math.round(i*1.4));else T=Math.round(3+(Math.max(i,1)-1)*(29-3)/Math.max(1,N-4));
    var b=Math.floor(T/3),r=T%3,v=[b,b,b];for(var j=0;j<r;j++)v[(i+j)%3]++;return v;
  }
  function names(){var o={};[].forEach.call(page.querySelectorAll('.eq-bars .eq-stat>span'),function(s,k){if(k<3)o[k]=s.cloneNode(true);});return o;}
  function cards(){
    [].forEach.call(page.querySelectorAll('.eq-card.power[data-pw]'),function(c){
      var i=+c.getAttribute('data-pw');if(c.classList.contains('locked'))return;
      if(!c.querySelector('.eq-stat')){
        var h='';['s_force','s_aim','s_time'].forEach(function(k,j){h+='<span class="eq-stat" style="top:calc('+(220+j*23)+'*var(--q))"><span data-i="'+k+'">'+(window.I18N?I18N.t(k):k)+'</span><u>'+new Array(11).join('<i></i>')+'</u></span>';});
        c.insertAdjacentHTML('beforeend',h);
      }
      var v=vals(i);
      [].forEach.call(c.querySelectorAll('.eq-stat u'),function(u,j){[].forEach.call(u.querySelectorAll('i'),function(e,x){e.classList.toggle('on',x<v[j]);});});
    });
  }
  function fills(){
    [].forEach.call(page.querySelectorAll('.eq-pbar,.eq-ptsbar'),function(b){
      var m=/(\d+)\s*\/\s*(\d+)/.exec(b.textContent||''),f=m&&+m[2]?Math.min(1,+m[1]/+m[2]):0;
      var s=f.toFixed(4);if(b.style.getPropertyValue('--pf')!==s)b.style.setProperty('--pf',s);
    });
  }
  var q=0;function run(){if(q)return;q=requestAnimationFrame(function(){q=0;try{cards();fills();}catch(e){}});}
  new MutationObserver(run).observe(page,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class']});
  document.addEventListener('profilechange',run);document.addEventListener('click',function(){setTimeout(run,80)},true);
  run();setTimeout(run,800);
})();

/* === #84 eq-unlocked-first-js (L4820) === */

/* Equipment: unlocked strikers / pucks first, locked ones after them (original order kept inside each group) */
(function(){
  var page=document.getElementById('equipPage');if(!page)return;var raf=0;
  function order(){raf=0;['strikers','pucks'].forEach(function(n){var g=page.querySelector('[data-grid="'+n+'"]');if(!g)return;
    [].forEach.call(g.children,function(c,i){var o=(c.classList.contains('locked')?1000:0)+i;if(c.style.order!==String(o))c.style.order=o;});});}
  function q(){if(!raf)raf=requestAnimationFrame(order);}
  new MutationObserver(q).observe(page,{subtree:true,attributes:true,attributeFilter:['class']});
  document.addEventListener('profilechange',q);document.addEventListener('click',function(){setTimeout(q,80)},true);setTimeout(q,300);
})();

/* === #85 eq-bare-striker-js (L4831) === */

/* Equipment > Strikers: the equipped power must NOT stick to the Blaze striker card */
(function(){var el=document.getElementById('eqBlazePw');if(!el||!window.GamePower)return;var busy=0;
  function fix(){if(busy)return;if(el.querySelector('.pw-wrap.bare'))return;busy=1;el.innerHTML=GamePower.html(0,'bz');busy=0;}
  new MutationObserver(fix).observe(el,{childList:true});fix();})();

/* === #86 power-using-unlocked-js (L4837) === */

/* A power that is equipped (USING) counts as unlocked, together with every power before it -> the "next power" (top badge + bar) moves on to the one after it */
(function(){var busy=0;
  function fix(){if(busy||!window.GameProfile||!window.GamePower||!window.GameEquipment)return;var p=GameProfile.power();if(!(p>0))return;busy=1;
    try{for(var i=1;i<=p;i++){var k='power:'+GamePower.names[i];if(!GameProfile.has(k))GameEquipment.unlock(k);}}catch(e){}busy=0;}
  document.addEventListener('profilechange',function(){setTimeout(fix,0)});
  document.addEventListener('loadingDone',function(){setTimeout(fix,300)});
  setTimeout(fix,1500);
})();

/* === #87 inline-script (L4847) === */

/* =====================================================================================
   GameBoard: physical board, completely separate from the board picture.
   Coordinate system: the board is a square, 0..1000 units in x (left to right) and y (top to bottom).
   The picture is only what you SEE; walls, pockets and limits below are what the game will USE later.
   Numbers were measured from the board picture (834 x 834 px): units = pixels * 1000 / 834.
   ===================================================================================== */
(function(){
  var PIC=834, K=1000/PIC;
  function u(v){return Math.round(v*K*10)/10;}
  /* playable surface = the wood inside the dark wall line (px) */
  var A={left:u(20.5),right:u(PIC-20.5),top:u(17),bottom:u(PIC-17)};
  /* four pockets: centre and hole radius (px, measured from the black circles) */
  var PX=[63.55,PIC-63.55],PY=[59.5,PIC-59.5],PR=u(39.5);
  var P=[['TL',0,0],['TR',1,0],['BL',0,1],['BR',1,1]].map(function(p){
    var cx=u(PX[p[1]]),cy=u(PY[p[2]]);
    return {id:p[0],x:cx,y:cy,r:PR,capture:PR,
      /* pocket opening: the two points where the pocket meets the walls on each side */
      edgeA:{x:p[1]?A.right:A.left,y:cy},edgeB:{x:cx,y:p[2]?A.bottom:A.top}};
  });
  /* four wall lines with the normal pointing into the board (used for bouncing later) */
  var W=[{id:'top',x1:A.left,y1:A.top,x2:A.right,y2:A.top,nx:0,ny:1},
         {id:'bottom',x1:A.left,y1:A.bottom,x2:A.right,y2:A.bottom,nx:0,ny:-1},
         {id:'left',x1:A.left,y1:A.top,x2:A.left,y2:A.bottom,nx:1,ny:0},
         {id:'right',x1:A.right,y1:A.top,x2:A.right,y2:A.bottom,nx:-1,ny:0}];
  function d(ax,ay,bx,by){var dx=ax-bx,dy=ay-by;return Math.sqrt(dx*dx+dy*dy);}
  var GB=window.GameBoard={
    UNITS:1000,picture:{w:PIC,h:PIC},area:A,pockets:P,walls:W,center:{x:500,y:500},
    /* the pocket this piece centre has fallen into (or null) */
    pocketAt:function(x,y){for(var i=0;i<P.length;i++)if(d(x,y,P[i].x,P[i].y)<=P[i].capture)return P[i];return null;},
    /* wall check for a piece of radius pr. A piece whose centre is over a hole is not stopped by any wall.
       returns {x,y,hit,nx,ny}: corrected position, which wall was hit and the bounce normal. */
    collideWalls:function(x,y,pr){
      var r={x:x,y:y,hit:null,nx:0,ny:0};
      if(GB.pocketAt(x,y))return r;
      if(x-pr<A.left){r.x=A.left+pr;r.hit='left';r.nx=1;}
      else if(x+pr>A.right){r.x=A.right-pr;r.hit='right';r.nx=-1;}
      if(y-pr<A.top){r.y=A.top+pr;r.hit=r.hit||'top';r.ny=1;}
      else if(y+pr>A.bottom){r.y=A.bottom-pr;r.hit=r.hit||'bottom';r.ny=-1;}
      return r;
    },
    /* nothing can leave the board: put a piece back inside the playable surface */
    contain:function(x,y,pr){pr=pr||0;return {x:Math.max(A.left+pr,Math.min(A.right-pr,x)),y:Math.max(A.top+pr,Math.min(A.bottom-pr,y))};},
    inside:function(x,y,pr){pr=pr||0;return x>=A.left+pr&&x<=A.right-pr&&y>=A.top+pr&&y<=A.bottom-pr;},
    /* board units <-> screen pixels (relative to the board box) */
    toScreen:function(x,y){var b=document.getElementById('omBoard').getBoundingClientRect();return {x:x*b.width/1000,y:y*b.height/1000};},
    fromScreen:function(px,py){var b=document.getElementById('omBoard').getBoundingClientRect();return {x:px*1000/b.width,y:py*1000/b.height};},
    /* check overlay: shows the physical zones on top of the picture so you can compare them. GameBoard.debug(true) or open the game with #boarddebug */
    debug:function(on){
      var box=document.getElementById('omBoard'),o=document.getElementById('bDbg');
      if(o)o.remove();if(!on)return;
      var s='<svg id="bDbg" viewBox="0 0 1000 1000" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3" aria-hidden="true">';
      s+='<rect x="'+A.left+'" y="'+A.top+'" width="'+(A.right-A.left)+'" height="'+(A.bottom-A.top)+'" fill="none" stroke="#2b4bff" stroke-width="3"/>';
      P.forEach(function(p){s+='<circle cx="'+p.x+'" cy="'+p.y+'" r="'+p.capture+'" fill="#ff1a1a33" stroke="#ff1a1a" stroke-width="3"/><circle cx="'+p.x+'" cy="'+p.y+'" r="3" fill="#fff"/>'
        +'<circle cx="'+p.edgeA.x+'" cy="'+p.edgeA.y+'" r="6" fill="#F9BB02"/><circle cx="'+p.edgeB.x+'" cy="'+p.edgeB.y+'" r="6" fill="#F9BB02"/>';});
      s+='<path d="M480 500h40M500 480v40" stroke="#fff" stroke-width="3"/></svg>';
      box.insertAdjacentHTML('beforeend',s);
    }
  };
  if(/boarddebug/.test(location.hash))GB.debug(true);
})();

/* === #89 striker-free-js (L4915) === */

/* Striker placement rule: the striker cannot sit on a piece.
   While you drag it over a piece it turns dark with a red ring; when you lift your finger it
   slides to the nearest free spot on the baseline (beside the piece). */
(function(){
  var bar=window.GameStrikerBar,GP=window.GamePieces,match=document.getElementById('offMatch'),board=document.getElementById('omBoard'),st=document.getElementById('bStriker');
  if(!bar||!GP||!match||!board||!st)return;
  var X0=.2315,X1=.7655,Y={top:.1668,bottom:.8502},CLEAR=.003;
  function sr(){var w=board.clientWidth||1;return st.getBoundingClientRect().width/w/2;}
  function hits(x,y){
    var r=sr(),cs=GP.coins||[],i,c,dx,dy;
    for(i=0;i<cs.length;i++){c=cs[i];if(!c||!c.alive)continue;dx=x-c.x;dy=y-c.y;
      if(dx*dx+dy*dy<Math.pow(r+(c.r||.028)+CLEAR,2))return true;}
    return false;
  }
  function posX(v){return X0+v*(X1-X0);}
  function isBad(side,v){return hits(posX(v),Y[side]);}
  function mark(){var side=bar.active;st.classList.toggle('bad',isBad(side,bar.get(side)));}
  function nearestFree(side,v){
    var y=Y[side],x=posX(v),best=null,d,t,cand,step=.003,k;
    for(k=0;k<=Math.ceil((X1-X0)/step);k++){
      for(t=-1;t<=1;t+=2){cand=x+t*k*step;if(cand<X0||cand>X1)continue;
        if(!hits(cand,y)){return (cand-X0)/(X1-X0);}}
    }
    return v;
  }
  function settle(){
    var side=bar.active;if(bar.lockedSide===side)return;
    var v=bar.get(side);
    if(isBad(side,v)){st.classList.add('settle');bar.set(side,nearestFree(side,v),true);
      setTimeout(function(){st.classList.remove('settle');},220);}
    mark();
  }
  Array.prototype.forEach.call(match.querySelectorAll('.sbar'),function(el){
    el.addEventListener('pointermove',function(){mark();});
    el.addEventListener('pointerdown',function(){setTimeout(mark,0);});
    ['pointerup','pointercancel'].forEach(function(n){el.addEventListener(n,function(){setTimeout(settle,0);});});
    el.addEventListener('keyup',settle);
  });
  /* new turn / after the pieces stop: if the striker would start on a piece, move it aside */
  ['turn','release','foul'].forEach(function(n){var f=bar[n];if(!f)return;bar[n]=function(){var r=f.apply(bar,arguments);setTimeout(settle,0);return r;};});
  window.GameStrikerFree={check:settle,isBad:function(){return st.classList.contains('bad');}};
})();

/* === #91 hint-js (L4971) === */

/* GameHint.say('text',sticky)  - shows one short English line under the bottom striker bar.
   Messages are queued (each one stays at least 1.4 s). The game fires them: whose turn, whose shot, combo / multi shots, queen (Red) messages. */
(function(){
  var match=document.getElementById('offMatch'),board=document.getElementById('omBoard'),bar=window.GameStrikerBar,GS=window.GameStriker;
  if(!match||!board)return;
  var el=document.createElement('div');el.id='gameHint';el.setAttribute('aria-hidden','true');document.body.appendChild(el);
  var q=[],busy=false,tm=0,cfg={min:1400,max:2400,queue:3};
  function place(){
    var b=document.querySelector('#offMatch .sbar[data-side="top"]'),bd=board.getBoundingClientRect();if(!b)return;
    var r=b.getBoundingClientRect(),w=bd.width;
    el.style.setProperty('--hf',Math.max(11,w*.034)+'px');el.style.setProperty('--hw',(w*.62)+'px');
    var ew=el.offsetWidth,eh=el.offsetHeight;
    el.style.left=Math.max(4,bd.left+bd.width/2-ew/2)+'px';          /* exact middle of the board */
    el.style.top=Math.max(2,bd.top-eh-Math.max(7,w*.022))+'px';       /* in the gap, just above the board edge */
  }
  function next(){
    clearTimeout(tm);
    if(!q.length){busy=false;return;}
    var m=q.shift();busy=true;
    el.innerHTML=m.t.split(' ').map(function(w,i){return '<i style="animation-delay:'+(i*70)+'ms">'+w.replace(/</g,'&lt;')+'</i> ';}).join('');
    place();
    el.classList.add('on');
    if(m.sticky){return;}
    tm=setTimeout(function(){if(q.length){next();}else{el.classList.remove('on');busy=false;}},q.length?cfg.min:cfg.max);
  }
  /* hint texts in every game language (English text is the key) */
  var HT={
   bn:{"Your turn":"আপনার পালা","Opponent's turn":"প্রতিপক্ষের পালা","Your shot":"আপনার শট","Opponent's shot":"প্রতিপক্ষের শট",
     "Your multi shot!":"আপনার মাল্টি শট!","Opponent's multi shot!":"প্রতিপক্ষের মাল্টি শট!","Your combo shot!":"আপনার কম্বো শট!","Opponent's combo shot!":"প্রতিপক্ষের কম্বো শট!",
     "Your chain hit!":"আপনার চেইন হিট!","Opponent's chain hit!":"প্রতিপক্ষের চেইন হিট!","Nice shot!":"দারুণ শট!","Opponent potted a piece":"প্রতিপক্ষ একটি গুটি ফেলেছে",
     "Foul! Turn over":"ফাউল! পালা শেষ","Red pocketed - cover it with another puck!":"রানি পড়েছে - এখনই কভার করুন!","Red covered!":"রানি কভার হয়েছে!",
     "Red is back on the board":"রানি আবার মাঝখানে","Penalty: next piece goes back":"জরিমানা: পরের গুটি ফিরে আসবে",
     "Red back on the board (-50)":"রানি ফিরে এসেছে (-৫০)","Red pocketed - pocket another piece!":"রানি পড়েছে - আরেকটি গুটি ফেলুন!"},
   hi:{"Your turn":"आपकी बारी","Opponent's turn":"विपक्षी की बारी","Your shot":"आपका शॉट","Opponent's shot":"विपक्षी का शॉट",
     "Your multi shot!":"आपका मल्टी शॉट!","Opponent's multi shot!":"विपक्षी का मल्टी शॉट!","Your combo shot!":"आपका कॉम्बो शॉट!","Opponent's combo shot!":"विपक्षी का कॉम्बो शॉट!",
     "Your chain hit!":"आपकी चेन हिट!","Opponent's chain hit!":"विपक्षी की चेन हिट!","Nice shot!":"बढ़िया शॉट!","Opponent potted a piece":"विपक्षी ने एक गोटी डाली",
     "Foul! Turn over":"फाउल! बारी खत्म","Red pocketed - cover it with another puck!":"रानी गिरी - अब कवर करें!","Red covered!":"रानी कवर हो गई!",
     "Red is back on the board":"रानी फिर बीच में आ गई","Penalty: next piece goes back":"जुर्माना: अगली गोटी वापस आएगी",
     "Red back on the board (-50)":"रानी वापस आ गई (-50)","Red pocketed - pocket another piece!":"रानी गिरी - एक और गोटी डालें!"},
   ar:{"Your turn":"دورك","Opponent's turn":"دور الخصم","Your shot":"ضربتك","Opponent's shot":"ضربة الخصم",
     "Your multi shot!":"ضربتك المتعددة!","Opponent's multi shot!":"ضربة الخصم المتعددة!","Your combo shot!":"ضربتك المزدوجة!","Opponent's combo shot!":"ضربة الخصم المزدوجة!",
     "Your chain hit!":"ضربتك المتسلسلة!","Opponent's chain hit!":"ضربة الخصم المتسلسلة!","Nice shot!":"ضربة رائعة!","Opponent potted a piece":"الخصم أسقط قطعة",
     "Foul! Turn over":"خطأ! انتهى الدور","Red pocketed - cover it with another puck!":"سقطت الملكة - غطّها الآن!","Red covered!":"تمت تغطية الملكة!",
     "Red is back on the board":"عادت الملكة إلى اللوحة","Penalty: next piece goes back":"عقوبة: القطعة التالية تعود",
     "Red back on the board (-50)":"عادت الملكة (-50)","Red pocketed - pocket another piece!":"سقطت الملكة - أسقط قطعة أخرى!"}
  };
  function tr(t){var l='en';try{l=I18N.get();}catch(e){}return (HT[l]&&HT[l][t])||t;}
  function say(t,sticky){
    if(!t||!match.classList.contains('on'))return;
    t=tr(t);
    if(q.length&&q[q.length-1].t===t)return;
    q.push({t:t,sticky:!!sticky});while(q.length>cfg.queue)q.shift();
    if(!busy)next();
    else if(q.length>1||true){clearTimeout(tm);tm=setTimeout(next,Math.max(0,cfg.min-(Date.now()-shownAt)));}
  }
  var shownAt=Date.now();var _next=next;next=function(){shownAt=Date.now();_next();};
  function clear(){q=[];busy=false;clearTimeout(tm);el.classList.remove('on');}
  window.GameHint={say:say,clear:clear,config:cfg};
  window.addEventListener('resize',place);
  new MutationObserver(function(){if(!match.classList.contains('on'))clear();else setTimeout(place,300);}).observe(match,{attributes:true,attributeFilter:['class']});

  /* ---- what the game says ---- */
  if(bar&&bar.turn){var oT=bar.turn;bar.turn=function(side){var r=oT.apply(bar,arguments);var s=side||bar.active;say(s==='top'?"Opponent's turn":'Your turn');return r;};}
  if(GS){
    var oH=GS.onHit;GS.onHit=function(a){if(oH)try{oH.apply(GS,arguments);}catch(e){}say(bar&&bar.active==='top'?"Opponent's shot":'Your shot');};
    var oE=GS.onShotEnd;GS.onShotEnd=function(info){
      var me=!(bar&&bar.active==='top'),who=me?'Your':"Opponent's",n=(info&&info.pocketEntries)||0;
      if(info&&!info.strikerPocketed){
        if(n>=3)say(who+' multi shot!');
        else if(n===2)say(who+' combo shot!');
        else if(n===1)say(me?'Nice shot!':'Opponent potted a piece');
        else if((info.coinCollisions||0)>=3)say(who+' chain hit!');
      }
      if(oE)return oE.apply(GS,arguments);
    };
  }
})();
