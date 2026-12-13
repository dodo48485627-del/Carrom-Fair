/* === #101 foul-banner-js (L5193) === */

(function(){
  var board=document.getElementById('omBoard'),match=document.getElementById('offMatch');if(!board||!match)return;
  var el=document.createElement('div');el.id='foulBanner';el.setAttribute('aria-hidden','true');
  el.innerHTML='<div class="fh fl"><b>Foul</b><span>Potting a striker is Foul</span></div><div class="fh fr"><b>Foul</b><span>Potting a striker is Foul</span></div>';board.appendChild(el);
  var tm=0;
  function hide(){clearTimeout(tm);el.classList.remove('on');}
  var BT={en:['Foul','Potting a striker is Foul','You Winner','Opponent Winner'],
          bn:['ফাউল','স্ট্রাইকার পকেটে ফেললে ফাউল','আপনি বিজয়ী','প্রতিপক্ষ বিজয়ী'],
          hi:['फाउल','स्ट्राइकर पॉकेट में डालना फाउल है','आप विजेता','विपक्षी विजेता'],
          ar:['فاول','إسقاط القاذف في الجيب فاول','أنت الفائز','الخصم الفائز']};
  function bt(i){var l='en';try{l=I18N.get();}catch(e){}return (BT[l]||BT.en)[i];}
  window.GameFoulBanner={
    config:{ms:1900},
    win:function(side){this.show(bt(side==='bottom'?2:3),'',2400);},   /* match over: same black banner, "You Winner" / "Opponent Winner" */
    show:function(title,sub,ms){
      var T0=title==null?bt(0):title,S0=sub==null?bt(1):sub;
      [].forEach.call(el.querySelectorAll('.fh'),function(h){h.firstChild.textContent=T0;h.lastChild.textContent=S0;h.lastChild.style.display=S0?'':'none';});
      el.style.setProperty('--bw',board.clientWidth+'px');
      clearTimeout(tm);el.classList.remove('on');void el.offsetWidth;el.classList.add('on');
      tm=setTimeout(hide,ms||this.config.ms);
    },hide:hide};
  new MutationObserver(function(){if(!match.classList.contains('on'))hide();}).observe(match,{attributes:true,attributeFilter:['class']});
})();

/* === #103 pocket-rules-js (L5224) === */

/* =====================================================================
   POCKET / FOUL / QUEEN RULES (Carrom Disc Pool style)
   - the player who hit this shot = GameStrikerBar.active ('bottom' = white, 'top' = black)
   - own piece pocketed (no foul)        -> same player shoots again
   - striker pocketed (foul)             -> turn over; own pieces pocketed in that shot go back to the centre;
                                            +1 earlier pocketed own piece goes back (none yet -> a penalty is owed: the next own piece pocketed goes back)
   - queen pocketed WITH an own piece    -> covered at once, player continues
   - queen pocketed alone                -> POCKETED_UNCOVERED, one follow-up shot to cover it with an own piece
   - follow-up fails (no own piece) or foul while uncovered -> queen back to the centre, turn passes
   - opponent piece pocketed             -> it stays down for the opponent; the turn passes unless an own piece fell too
   Public: GameRules.state()  GameRules.onChange(state,msgKey)
   ===================================================================== */
(function(){
  var match=document.getElementById('offMatch'),board=document.getElementById('omBoard'),
      bar=window.GameStrikerBar,GP=window.GamePieces,GS=window.GameStriker;
  if(!match||!board||!bar||!GP||!GS)return;
  var COL={bottom:'white',top:'black'};
  var Q='ON_BOARD',pk,owed,cover,shot=[];
  var origFoul=bar.foul;
  function reset(){Q='ON_BOARD';pk={top:[],bottom:[]};owed={top:0,bottom:0};cover=false;shot=[];}
  reset();
  var T={en:{foul:'Foul! Turn over',cover:'Red pocketed - cover it with another puck!',covered:'Red covered!',back:'Red is back on the board',owe:'Penalty: next piece goes back'},
         bn:{foul:'ফাউল! পালা শেষ',cover:'রানি পড়েছে - এখনই কভার করুন!',covered:'রানি কভার হয়েছে!',back:'রানি আবার মাঝখানে',owe:'জরিমানা: পরের গুটি ফিরে আসবে'}};
  var msgEl=document.createElement('div');msgEl.id='ruleMsg';board.appendChild(msgEl);var mt=0;
  function say(key,bad){if(window.GameHint&&T.en[key]){GameHint.say(T.en[key]);return;}var l='en';try{l=I18N.get();}catch(e){}var t=(T[l]||T.en)[key]||T.en[key];if(!t)return;
    msgEl.textContent=t;msgEl.classList.toggle('bad',!!bad);msgEl.classList.add('on');clearTimeout(mt);mt=setTimeout(function(){msgEl.classList.remove('on');},1900);}
  function queen(){return GP.coins[0];}
  function back(c){GP.respot(c);}
  GP.onPocket=function(c){if(shot.indexOf(c)<0)shot.push(c);};

  function resolve(side,info){
    var opp=side==='top'?'bottom':'top',oc=COL[side],strikerP=!!(info&&info.strikerPocketed),
        queenP=false,own=[],oth=[],wasUnc=(Q==='POCKETED_UNCOVERED'),next=side,key=null,bad=false;
    shot.forEach(function(c){if(c.kind==='queen')queenP=true;else if(c.kind===oc)own.push(c);else oth.push(c);});
    shot=[];
    oth.forEach(function(c){pk[opp].push(c);});                       // opponent pieces stay down, they count for the opponent
    if(strikerP){                                                      // ---------- FOUL ----------
      own.forEach(back);own=[];                                        // own pieces pocketed in this shot return to the board
      if(queenP||wasUnc){back(queen());Q='ON_BOARD';key='back';}      // queen is never kept on a foul
      if(pk[side].length)back(pk[side].pop());else{owed[side]++;if(!key)key='owe';}   // penalty piece (or a penalty owed)
      cover=false;next=opp;bad=true;if(!key||key==='owe')key='foul';
    }else{
      own.forEach(function(c){pk[side].push(c);});
      var gotOwn=own.length>0;
      while(owed[side]>0&&pk[side].length){back(pk[side].pop());owed[side]--;}   // an owed piece goes straight back
      if(queenP){
        if(gotOwn){Q='COVERED';cover=false;key='covered';}
        else{Q='POCKETED_UNCOVERED';cover=true;key='cover';}
      }else if(wasUnc){
        if(gotOwn){Q='COVERED';cover=false;key='covered';}
        else{back(queen());Q='ON_BOARD';cover=false;next=opp;key='back';bad=true;}
      }
      if(next===side&&!(queenP&&!gotOwn)&&!gotOwn)next=opp;            // nothing of its own pocketed (and no cover shot pending): turn passes
    }
    if(next!==side)origFoul.call(bar,side);                            // hand the turn over (the shot-end code then re-opens the bars)
    if(strikerP&&window.GameFoulBanner)GameFoulBanner.show();else if(key)say(key,bad);
    if(R.onChange)try{R.onChange(R.state(),key);}catch(e){}
    return next;
  }
  /* time-out while the queen is uncovered: the cover shot failed */
  bar.foul=function(s){
    if(Q==='POCKETED_UNCOVERED'){back(queen());Q='ON_BOARD';cover=false;say('back',true);}
    return origFoul.apply(bar,arguments);
  };
  var R=window.GameRules={colors:COL,onChange:null,reset:reset,syncFromBoard:function(qState,cov){Q=qState||'ON_BOARD';cover=!!cov;pk.top=[];pk.bottom=[];GP.coins.forEach(function(c){if(!c.alive){if(c.kind===COL.bottom)pk.bottom.push(c);else if(c.kind===COL.top)pk.top.push(c);}});},
    state:function(){return {queen:Q,coverShot:cover,pocketed:{top:pk.top.length,bottom:pk.bottom.length},owed:{top:owed.top,bottom:owed.bottom},colors:COL};},
    /* test helper: pretend a shot ended. o={striker:bool,queen:bool,own:n,opp:n} */
    test:function(side,o){var oc=COL[side],xc=oc==='white'?'black':'white',n;
      shot=[];function take(kind,k){GP.coins.forEach(function(c){if(k>0&&c.alive&&c.kind===kind){c.alive=false;c.sinkT=-1;shot.push(c);k--;}});}
      if(o.queen)take('queen',1);take(oc,o.own||0);take(xc,o.opp||0);
      var prev=bar.active;bar.active=side;var nx=resolve(side,{strikerPocketed:!!o.striker});bar.active=prev;return {next:nx,state:R.state()};}};
  GS.onShotEnd=function(info){try{resolve(bar.active,info);}catch(e){console.error(e);}};
  var was=false;new MutationObserver(function(){var on=match.classList.contains('on');if(on&&!was)reset();was=on;}).observe(match,{attributes:true,attributeFilter:['class']});
})();

/* === #104 pocket-config-js (L5301) === */

/* =====================================================================
   POCKET SETTINGS - the hole rule in ONE place (distances are fractions of the board width, 0..1).
   A pocket is a real hole: a coin or striker whose CENTRE is inside the hole circle falls in, at any speed, from any side.
     GamePocketConfig.radius = .045;           GamePocketConfig.centres[0] = [.0763,.0719];
     GamePocketConfig.show(true)               // draws the hole circles over the board picture
   centres       the 4 pocket centres (Px,Py): top-left, top-right, bottom-left, bottom-right   (live array)
   radius        hole radius = capture area
   woodLo/woodHi inner edge of the wooden cushion (all four sides)                        (.030 / .970)
   substeps      physics steps per 60 fps frame                                           (7)
   show(true)    overlay: white = hole (capture) circle, red = wood edge
   ===================================================================== */
(function(){
  var GP=window.GamePieces,GS=window.GameStriker,board=document.getElementById('omBoard');
  if(!GP||!GS||!board)return;
  var cfg=GP.config,tune=GS.tune,C={centres:window.GamePocketCentres};
  function prop(name,get,set){Object.defineProperty(C,name,{enumerable:true,get:get,set:function(v){set(v);redraw();}});}
  prop('radius',function(){return cfg.holeR;},function(v){cfg.holeR=v;});
  prop('woodLo',function(){return cfg.woodLo;},function(v){cfg.woodLo=v;tune.set('WOOD_LO',v);});
  prop('woodHi',function(){return cfg.woodHi;},function(v){cfg.woodHi=v;tune.set('WOOD_HI',v);});
  prop('substeps',function(){return Math.round(1/(60*cfg.step));},function(v){v=Math.max(1,Math.round(v));cfg.step=1/(60*v);tune.set('H',1/(60*v));});
  var svg=null,on=false,NS='http://www.w3.org/2000/svg';
  function el(n,a){var e=document.createElementNS(NS,n);for(var k in a)e.setAttribute(k,a[k]);return e;}
  function redraw(){
    if(!on||!svg)return;while(svg.firstChild)svg.removeChild(svg.firstChild);
    svg.appendChild(el('rect',{x:C.woodLo,y:C.woodLo,width:C.woodHi-C.woodLo,height:C.woodHi-C.woodLo,fill:'none',stroke:'#ff2a2a','stroke-width':1.5,'vector-effect':'non-scaling-stroke'}));
    C.centres.forEach(function(p){
      svg.appendChild(el('circle',{cx:p[0],cy:p[1],r:C.radius,fill:'none',stroke:'#ffffff','stroke-width':1.5,'vector-effect':'non-scaling-stroke'}));
      svg.appendChild(el('circle',{cx:p[0],cy:p[1],r:.003,fill:'#fff'}));
    });
  }
  C.show=function(v){on=(v===undefined)?!on:!!v;
    if(on&&!svg){svg=el('svg',{viewBox:'0 0 1 1',preserveAspectRatio:'none'});svg.id='pocketDbg';svg.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:40';board.appendChild(svg);}
    if(svg)svg.style.display=on?'':'none';redraw();return on;};
  window.GamePocketConfig=C;
})();

/* === #106 game-modes-js (L5344) === */

/* =====================================================================
   GAME MODES  (Disc Pool / Carrom / Freestyle)  - pieces + win rules only
   disc      : 18 pieces (9 white + 9 black), NO queen. First to pocket all 9 own pieces wins.
   carrom    : 19 pieces (9 white + 9 black + queen in the middle). Queen must be covered. All 9 own pieces + covered queen wins.
   freestyle : 19 pieces, points: queen 50 / white 20 / black 10. First to TARGET wins (or most points when the board is empty).
               An uncovered queen (no other piece pocketed on the next shot) goes back and its 50 points are taken back.
   Config: GameModes.config.target (120)
   ===================================================================== */
(function(){
  var match=document.getElementById('offMatch'),board=document.getElementById('omBoard'),bar=window.GameStrikerBar,GP=window.GamePieces,GS=window.GameStriker,R=window.GameRules;
  if(!match||!board||!bar||!GP||!GS||!R)return;
  var cfg={target:120,pts:{queen:50,white:20,black:10}},coins=GP.coins,sel='carrom',mode='carrom',over=false,score={top:0,bottom:0},pend=null,qSide=null,mine=[],tm=0;
  /* 3 more black + 3 more white (the base game has 6 + 6) */
  function mkc(kind){var r=GP.config.coinR,el=document.createElement('div');el.className='cn '+kind;el.style.width=(r*200)+'%';el.style.display='none';board.appendChild(el);
    return {kind:kind,el:el,x:.5,y:.5,vx:0,vy:0,r:r,m:GP.config.massCoin,alive:false,sinkT:-1,in:null,skip:null,wall:false};}
  for(var i=0;i<3;i++){coins.push(mkc('black'));coins.push(mkc('white'));}
  function put(c){var W=board.clientWidth;c.el.style.transform='translate3d('+(c.x*W).toFixed(2)+'px,'+(c.y*W).toFixed(2)+'px,0) translate(-50%,-50%)';}
  /* ---- mode selection ---- */
  if(window.TableSelect&&TableSelect.open){var oo=TableSelect.open;TableSelect.open=function(m){sel=m;return oo.apply(this,arguments);};}
  document.addEventListener('offlinemode',function(e){if(e&&e.detail&&e.detail.mode)sel=e.detail.mode;});
  /* ---- rack: queen in the middle (not in Disc Pool), 6 round it, 12 outside, colours alternate ---- */
  function rack(){
    var cr=GP.config.coinR,gap=.0008,R1=2*cr+gap,R2=R1*Math.sqrt(3),R3=2*R1,
        B=coins.filter(function(c){return c.kind==='black';}),W=coins.filter(function(c){return c.kind==='white';}),pl=[],k,a,bi=0,wi=0;
    function nxt(i){return i%2?W[wi++]:B[bi++];}
    for(k=0;k<6;k++){a=-Math.PI/2+k*Math.PI/3;pl.push([nxt(k),Math.cos(a)*R1,Math.sin(a)*R1]);}
    for(k=0;k<12;k++){a=-Math.PI/2+k*Math.PI/6;var rr=k%2?R2:R3;pl.push([nxt(k),Math.cos(a)*rr,Math.sin(a)*rr]);}
    coins.forEach(function(c){c.alive=false;c.sinkT=-1;c.vx=c.vy=0;c.el.style.display='none';});
    if(mode!=='disc')pl.push([coins[0],0,0]);
    pl.forEach(function(p){var c=p[0];c.x=.4995+p[1];c.y=.509+p[2];c.vx=c.vy=0;c.alive=true;c.sinkT=-1;c.hole=null;c.wall=false;
      c.el.style.display='';c.el.style.opacity='';c.el.style.filter='';put(c);});
  }
  /* ---- messages / score chip ---- */
  var T={en:{win:'You win!',lose:'Opponent wins!',back:'Red back on the board (-50)',cov:'Red covered!',cv:'Red pocketed - pocket another piece!',foul:'Foul! Turn over'},
         bn:{win:'আপনি জিতেছেন!',lose:'প্রতিপক্ষ জিতেছে!',back:'রানি ফিরে এসেছে (-৫০)',cov:'রানি কভার হয়েছে!',cv:'রানি পড়েছে - আরেকটি গুটি ফেলুন!',foul:'ফাউল! পালা শেষ'}};
  var msg=document.createElement('div');msg.id='modeMsg';board.appendChild(msg);
  var chip=document.createElement('div');chip.id='fsScore';board.appendChild(chip);
  function say(k,sticky){if(window.GameHint&&T.en[k]){GameHint.say(T.en[k],sticky);return;}var l='en';try{l=I18N.get();}catch(e){}var t=(T[l]||T.en)[k]||T.en[k];msg.textContent=t;msg.classList.add('on');clearTimeout(tm);if(!sticky)tm=setTimeout(function(){msg.classList.remove('on');},1900);}
  function chipUp(){chip.classList.toggle('on',mode==='freestyle'&&match.classList.contains('on'));var CL={en:['You','Opp','target'],bn:['আপনি','প্রতি.','লক্ষ্য'],hi:['आप','विपक्ष','लक्ष्य'],ar:['أنت','الخصم','الهدف']},l0='en';try{l0=I18N.get();}catch(e){}var cl=CL[l0]||CL.en;
    chip.textContent=cl[0]+' '+score.bottom+'  |  '+cl[1]+' '+score.top+'   ('+cl[2]+' '+cfg.target+')';}
  document.addEventListener('langchange',function(){try{chipUp();}catch(e){}});
  function win(side){over=true;if(window.GameFoulBanner)GameFoulBanner.win(side);else say(side==='bottom'?'win':'lose',true);R.winner=side;
    document.dispatchEvent(new CustomEvent('matchwin',{detail:{winner:side,mode:mode,score:{top:score.top,bottom:score.bottom}}}));
    }
  function other(s){return s==='top'?'bottom':'top';}
  /* ---- freestyle rules ---- */
  function backQueen(){GP.respot(coins[0]);}
  function free(side,info){
    var list=mine.slice(),i,pts=0,hasQ=false,others=0;mine=[];
    if(info&&info.strikerPocketed){                       // foul: pieces of this shot return, uncovered queen returns, turn over
      list.forEach(function(c){if(c.kind!=='queen'||true)GP.respot(c);});
      if(pend){if(list.indexOf(coins[0])<0)backQueen();score[pend.side]-=cfg.pts.queen;pend=null;}
      if(window.GameFoulBanner)GameFoulBanner.show();else say('foul');chipUp();bar.foul(side);return;
    }
    list.forEach(function(c){pts+=cfg.pts[c.kind]||0;if(c.kind==='queen')hasQ=true;else others++;});
    score[side]+=pts;
    var pass=false,key=null;
    if(pend){
      if(others>0){pend=null;key='cov';}
      else{backQueen();score[side]-=cfg.pts.queen;pend=null;key='back';pass=true;}
    }
    if(hasQ){if(others>0)key='cov';else{pend={side:side};key='cv';}}
    if(!list.length)pass=true;
    chipUp();if(key)say(key);
    var live=coins.filter(function(c){return c.alive;}).length;
    if(score[side]>=cfg.target){win(side);return;}
    if(!live){win(score.bottom>=score.top?'bottom':'top');return;}
    if(pass)bar.foul(side);
  }
  var oPk=GP.onPocket;GP.onPocket=function(c){if(mine.indexOf(c)<0)mine.push(c);if(mode!=='freestyle'&&oPk)oPk(c);};
  var oFoul=bar.foul;bar.foul=function(s){                   // time-out while the queen is uncovered
    if(mode==='freestyle'&&pend){backQueen();score[pend.side]-=cfg.pts.queen;pend=null;chipUp();say('back');}
    return oFoul.apply(bar,arguments);};
  var oEnd=GS.onShotEnd;
  GS.onShotEnd=function(info){
    if(over){mine=[];return;}
    var side=bar.active;
    if(mode==='freestyle'){try{free(side,info);}catch(e){console.error(e);}return;}
    var before=R.state().queen;mine=[];
    try{oEnd(info);}catch(e){console.error(e);}
    var st=R.state(),aft=st.queen;
    if(before==='ON_BOARD'&&aft!=='ON_BOARD')qSide=side;else if(aft==='ON_BOARD')qSide=null;
    [side,other(side)].some(function(s){
      if(st.pocketed[s]>=9&&(mode==='disc'||(qSide===s&&(aft==='COVERED'||aft==='POCKETED_UNCOVERED')))){win(s);return true;}
    });
  };
  /* ---- a new match starts ---- */
  var was=false;new MutationObserver(function(){var on=match.classList.contains('on');
    if(on&&!was){mode=(sel==='disc'||sel==='freestyle')?sel:'carrom';over=false;score={top:0,bottom:0};pend=null;qSide=null;mine=[];R.winner=null;msg.classList.remove('on');rack();chipUp();}
    if(!on)chip.classList.remove('on');was=on;}).observe(match,{attributes:true,attributeFilter:['class']});
  window.GameModes={config:cfg,mode:function(){return mode;},score:function(){return score;},rack:rack,isOver:function(){return over;},forceWin:function(w){if(!over)win(w);},rematchRack:function(){over=false;score={top:0,bottom:0};pend=null;qSide=null;mine=[];R.winner=null;R.reset&&R.reset();msg.classList.remove('on');rack();chipUp();},snapshotState:function(){return {qSide:qSide,pend:pend};},applyRemoteState:function(st){if(st.score){score.top=st.score.top|0;score.bottom=st.score.bottom|0;}qSide=st.qSide||null;pend=st.pend||null;if(R.syncFromBoard){var qs=pend?'POCKETED_UNCOVERED':(qSide?'COVERED':'ON_BOARD');R.syncFromBoard(qs,!!pend);}chipUp();}};
})();

/* === #108 result-page-js (L5479) === */

(function(){
  var match=document.getElementById('offMatch');if(!match)return;
  var TX={en:{winner:'Winner',back:'Back',p1:'Player 1',p2:'Player 2',wins:'Wins'},
          bn:{winner:'উইনার',back:'ফিরে যান',p1:'প্লেয়ার ১',p2:'প্লেয়ার ২',wins:'জিতেছে'},
          hi:{winner:'विजेता',back:'वापस',p1:'खिलाड़ी 1',p2:'खिलाड़ी 2',wins:'जीता'},
          ar:{winner:'الفائز',back:'رجوع',p1:'اللاعب 1',p2:'اللاعب 2',wins:'فاز'}};
  function tx(k){var l='en';try{l=I18N.get();}catch(e){}return (TX[l]||TX.en)[k];}
  var CROWN='<svg viewBox="0 0 64 40"><path d="M6 34 L2 8 L19 20 L32 3 L45 20 L62 8 L58 34 Z" fill="#ffc928" stroke="#a86a00" stroke-width="3" stroke-linejoin="round"/><rect x="6" y="31" width="52" height="7" rx="2" fill="#f0a000" stroke="#a86a00" stroke-width="2.5"/><circle cx="32" cy="22" r="3.4" fill="#ff4d8d" stroke="#a8003a" stroke-width="1.5"/></svg>';
  var TROPHY='<svg class="rp-trophy" viewBox="0 0 120 120"><defs><linearGradient id="rpg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3a0"/><stop offset=".5" stop-color="#ffc928"/><stop offset="1" stop-color="#d98200"/></linearGradient></defs>'
    +'<path d="M30 22 C8 22 8 56 34 62" fill="none" stroke="url(#rpg)" stroke-width="7" stroke-linecap="round"/><path d="M90 22 C112 22 112 56 86 62" fill="none" stroke="url(#rpg)" stroke-width="7" stroke-linecap="round"/>'
    +'<path d="M28 12 H92 V44 C92 66 76 78 60 78 C44 78 28 66 28 44 Z" fill="url(#rpg)" stroke="#a86a00" stroke-width="3"/><path d="M38 18 V44 C38 58 46 68 56 72" fill="none" stroke="#fff8c8" stroke-width="4" stroke-linecap="round" opacity=".7"/>'
    +'<path d="M60 26 L65 37 L77 38.5 L68 46.5 L70.5 58 L60 52 L49.5 58 L52 46.5 L43 38.5 L55 37 Z" fill="#fff3a0" stroke="#a86a00" stroke-width="2.5" stroke-linejoin="round"/>'
    +'<rect x="53" y="78" width="14" height="14" fill="url(#rpg)" stroke="#a86a00" stroke-width="3"/><path d="M36 106 H84 L80 94 H40 Z" fill="url(#rpg)" stroke="#a86a00" stroke-width="3" stroke-linejoin="round"/></svg>';
  var pg=document.createElement('div');pg.id='resPage';pg.setAttribute('aria-hidden','true');
  pg.innerHTML='<div class="rp-row"><div class="rp-p" data-s="top"><div class="rp-tag"><div class="rp-win">'+CROWN+'<b data-k="winner"></b></div></div><div class="rp-av"></div><div class="rp-nm" data-k="p1"></div></div>'
    +'<div class="rp-vs">VS</div>'
    +'<div class="rp-p" data-s="bottom"><div class="rp-tag"><div class="rp-win">'+CROWN+'<b data-k="winner"></b></div></div><div class="rp-av"></div><div class="rp-nm" data-k="p2"></div></div></div>'
    +'<div class="rp-mid">'+TROPHY+'<div class="rp-rib" id="rpRib"></div></div>'
    +'<button class="rp-back" id="rpBack" type="button"><svg viewBox="0 0 24 24"><path d="M15 5 L8 12 L15 19"/></svg><span data-k="back"></span></button>';
  document.body.appendChild(pg);
  var winner='bottom',tm=0;
  function texts(){
    [].forEach.call(pg.querySelectorAll('[data-k]'),function(e){e.textContent=tx(e.getAttribute('data-k'));});
    document.getElementById('rpRib').textContent=tx(winner==='top'?'p1':'p2')+' '+tx('wins');
  }
  function avatars(){   /* same pictures as the match header: Player 1 = top (black), Player 2 = bottom (white) */
    [['top','mp1'],['bottom','mp2']].forEach(function(a){
      var box=pg.querySelector('.rp-p[data-s="'+a[0]+'"] .rp-av'),src=document.querySelector('#'+a[1]+' .mp-av');
      box.innerHTML='';if(src)box.appendChild(src.cloneNode(true));});
  }
  function show(w){
    winner=w;avatars();
    [].forEach.call(pg.querySelectorAll('.rp-p'),function(p){p.classList.toggle('w',p.getAttribute('data-s')===w);});
    texts();pg.classList.add('on');pg.setAttribute('aria-hidden','false');
  }
  function hide(){clearTimeout(tm);pg.classList.remove('on');pg.setAttribute('aria-hidden','true');}
  document.addEventListener('matchwin',function(e){
    var w=e&&e.detail&&e.detail.winner;clearTimeout(tm);
    tm=setTimeout(function(){if(match.classList.contains('on'))show(w==='top'?'top':'bottom');},1000);   /* after the "You Winner" banner */
  });
  document.addEventListener('langchange',texts);
  document.getElementById('rpBack').onclick=function(){
    hide();
    var go=document.getElementById('mmGo');if(go)go.click();           /* leave the match, back to the page behind it */
  };
  new MutationObserver(function(){if(!match.classList.contains('on'))hide();}).observe(match,{attributes:true,attributeFilter:['class']});
})();

/* === #110 tutorial-js (L5564) === */

(function(){
  var match=document.getElementById('offMatch'),board=document.getElementById('omBoard'),body=document.body;
  var GP=window.GamePieces,GS=window.GameStriker,bar=window.GameStrikerBar;
  if(!match||!board||!GP||!GS||!bar)return;
  /* ---------- texts (all 4 game languages) ---------- */
  var X={en:{tt:'Tutorial',tw:'Welcome! Before your first match, we will teach you the controls. Follow the instructions.',go:'Continue',
             sl:'Drag the slider to select where you want to place the striker',pos:'Drag to position',aim:'Drag the striker to aim and adjust force. Release to shoot.',dr:'Drag the striker',
             tr:'Now try to pot the puck.',oops:'Oops, you missed! Try again.',ct:'Congratulations',cm:'You are ready for the first match!',pn:'Play Now'},
         bn:{tt:'টিউটোরিয়াল',tw:'স্বাগতম! প্রথম ম্যাচের আগে আমরা আপনাকে কন্ট্রোল শেখাব। নির্দেশনা অনুসরণ করুন।',go:'চালিয়ে যান',
             sl:'স্ট্রাইকার কোথায় রাখবেন তা বাছাই করতে স্লাইডার টানুন',pos:'টেনে জায়গা ঠিক করুন',aim:'লক্ষ্য ঠিক করতে ও জোর বাড়াতে স্ট্রাইকার টানুন। শট মারতে ছেড়ে দিন।',dr:'স্ট্রাইকার টানুন',
             tr:'এবার গুটিটি পকেটে ফেলার চেষ্টা করুন।',oops:'ইশ, মিস হয়েছে! আবার চেষ্টা করুন।',ct:'অভিনন্দন',cm:'আপনি প্রথম ম্যাচের জন্য প্রস্তুত!',pn:'এখনই খেলুন'},
         hi:{tt:'ट्यूटोरियल',tw:'स्वागत है! पहले मैच से पहले हम आपको कंट्रोल सिखाएँगे। निर्देशों का पालन करें।',go:'आगे बढ़ें',
             sl:'स्ट्राइकर कहाँ रखना है, यह चुनने के लिए स्लाइडर खींचें',pos:'खींचकर जगह तय करें',aim:'निशाना लगाने और ताकत तय करने के लिए स्ट्राइकर खींचें। शॉट मारने के लिए छोड़ दें।',dr:'स्ट्राइकर खींचें',
             tr:'अब गोटी को पॉकेट में डालने की कोशिश करें।',oops:'ओह, चूक गए! फिर कोशिश करें।',ct:'बधाई हो',cm:'आप पहले मैच के लिए तैयार हैं!',pn:'अभी खेलें'},
         ar:{tt:'الدليل التعليمي',tw:'مرحبًا! قبل مباراتك الأولى سنعلّمك طريقة التحكم. اتبع التعليمات.',go:'متابعة',
             sl:'اسحب المنزلق لتحديد مكان وضع القاذف',pos:'اسحب لتحديد الموضع',aim:'اسحب القاذف للتصويب وضبط القوة. اترك للتسديد.',dr:'اسحب القاذف',
             tr:'حاول الآن إدخال القطعة في الجيب.',oops:'عفوًا، أخطأت! حاول مرة أخرى.',ct:'تهانينا',cm:'أنت جاهز للمباراة الأولى!',pn:'العب الآن'}};
  function tx(k){var l='en';try{l=I18N.get();}catch(e){}return (X[l]||X.en)[k];}
  /* ---------- elements ---------- */
  function mk(tag,id,html,par){var e=document.createElement(tag);if(id)e.id=id;if(html)e.innerHTML=html;(par||body).appendChild(e);return e;}
  var home=mk('div','tutHome','<div class="dm"></div><div id="tutClone" role="button"></div>'
    +'<svg id="tutArrow" viewBox="0 0 54 64"><path d="M18 2h18v30h14L27 62 4 32h14z" fill="#3ddc2a" stroke="#0e7a06" stroke-width="3" stroke-linejoin="round"/><path d="M22 6h10v28H44L27 54" fill="none" stroke="#b9ff9c" stroke-width="3" stroke-linecap="round" opacity=".7"/></svg>');
  var clone=home.querySelector('#tutClone'),cloneKey='';var arrow=home.querySelector('#tutArrow');
  var pop=mk('div','tutPop','<div class="tc"><h3></h3><div class="tb"></div><button class="tgo" type="button"></button></div>');
  var popT=pop.querySelector('h3'),popB=pop.querySelector('.tb'),popG=pop.querySelector('.tgo');
  var txt=mk('div','tutTxt'),lbl=mk('div','tutLbl'),bl=mk('div','tutBoardLbl','',board);
  var hand=mk('div','tutHand');
  var back=mk('button','tutBack','<svg viewBox="0 0 24 24"><path d="M10 6 4 12l6 6M4 12h16"/></svg>');back.type='button';
  var guide=document.createElementNS('http://www.w3.org/2000/svg','svg');guide.id='tutGuide';guide.setAttribute('viewBox','0 0 1 1');guide.setAttribute('preserveAspectRatio','none');
  guide.innerHTML='<circle class="ring" r=".062" fill="none" stroke="#ffb02e" stroke-width=".012"/><circle class="ring" r=".085" fill="none" stroke="#ffd36a" stroke-width=".006"/>'
    +'<path id="tgLine" stroke="#fff" stroke-width=".007" stroke-dasharray=".007 .012" stroke-linecap="round" fill="none" opacity=".95"/><path id="tgArrow" fill="#ff9a1a" stroke="#ffd23a" stroke-width=".004" stroke-linejoin="round"/>';
  board.appendChild(guide);
  var ring=guide.querySelectorAll('.ring'),tgLine=guide.querySelector('#tgLine'),tgArrow=guide.querySelector('#tgArrow');
  /* ---------- state ---------- */
  var S={phase:'idle',aiming:false,shooting:false,moved:false,v0:0,handOn:false,t0:0,coin:null,missed:0,tmo:0};
  function acc(){try{return window.GameAccounts&&GameAccounts.current();}catch(e){return null;}}
  function pending(){var a=acc();return !!(a&&a.tutPending);}
  function bd(){return board.getBoundingClientRect();}
  var CX=.84,CY=.2;                                        /* the puck, near the top-right pocket */
  function P(){var p=(window.GamePocketCentres||[[.0763,.0719],[.9218,.0719]])[1];return {x:p[0],y:p[1]};}
  function strikerC(){var st=document.getElementById('bStriker');if(!st)return {x:.5,y:.85};var r=st.getBoundingClientRect(),b=bd();return {x:(r.left+r.width/2-b.left)/b.width,y:(r.top+r.height/2-b.top)/b.width};}
  function dirToGhost(s){      /* direction from the striker to the spot where it must touch the puck so that the puck goes into the pocket */
    var p=P(),ux=p.x-CY*0-CX,uy=p.y-CY,l=Math.hypot(ux,uy);ux/=l;uy/=l;
    var rs=(GP.config.coinR||.028)*2.3,gx=CX-ux*rs,gy=CY-uy*rs,dx=gx-s.x,dy=gy-s.y,d=Math.hypot(dx,dy);return {x:dx/d,y:dy/d};}
  /* ---------- home: everything dark, only Play Disc Pool lit + green arrow ---------- */
  function discBtn(){return document.querySelector('#playMenu [data-mode="disc"]');}
  var homeOn=false;
  function cp(a,b){var cs=getComputedStyle(a);for(var k=0;k<cs.length;k++){var n=cs[k];b.style.setProperty(n,cs.getPropertyValue(n),cs.getPropertyPriority(n));}for(var i=0;i<a.children.length;i++)if(b.children[i])cp(a.children[i],b.children[i]);}
  function layoutHome(){
    var b=discBtn();if(!b)return;var r=b.getBoundingClientRect();
    var key=(window.I18N?I18N.get():'')+'|'+getComputedStyle(b).backgroundImage.length;
    cloneKey=key;
    clone.style.left=(r.left+r.width*.016-1)+'px';clone.style.top=(r.top+r.height*.156-1)+'px';clone.style.width=(r.width*.969+2)+'px';clone.style.height=(r.height*.741+2)+'px';   /* exactly the gold frame of the button (measured) */
    arrow.style.left=(r.left+r.width*.2-27)+'px';arrow.style.top=(r.top-64)+'px';
  }
  function showHome(){homeOn=true;home.classList.add('on');layoutHome();}
  function hideHome(){homeOn=false;home.classList.remove('on');}
  /* ---------- tutorial board ---------- */
  function putCoin(c){var W=board.clientWidth;c.el.style.transform='translate3d('+(c.x*W).toFixed(2)+'px,'+(c.y*W).toFixed(2)+'px,0) translate(-50%,-50%)';}
  function setCoin(){
    var c=S.coin;c.x=CX;c.y=CY;c.vx=c.vy=0;c.alive=true;c.sinkT=-1;c.hole=null;c.sink=null;c.wall=false;
    c.el.style.display='';c.el.style.opacity='';c.el.style.filter='';putCoin(c);
  }
  function setupBoard(){
    GP.coins.forEach(function(c){c.alive=false;c.sinkT=-1;c.vx=c.vy=0;c.el.style.display='none';});
    S.coin=GP.coins.filter(function(c){return c.kind==='black';})[0]||GP.coins[1];setCoin();
    try{bar.turn('bottom');}catch(e){}
  }
  function startMatch(){
    hideHome();S.phase='starting';body.classList.add('tut-on');
    document.dispatchEvent(new CustomEvent('offlinemode',{detail:{mode:'disc'}}));
    try{GameNet.openOffline();}catch(e){match.classList.add('on');match.setAttribute('aria-hidden','false');}
    var n=0,iv=setInterval(function(){n++;
      if(match.classList.contains('on')&&!body.classList.contains('om-loading')&&n>6||n>80){clearInterval(iv);setupBoard();popup('tt','tw','go',function(){S.phase='slider';enterPhase();});S.phase='pop1';}},100);
  }
  function popup(t,m,g,cb){popT.textContent=tx(t);popB.textContent=tx(m);popG.textContent=tx(g);pop._k=[t,m,g];pop.classList.add('on');popG.onclick=function(){pop.classList.remove('on');pop._k=null;cb&&cb();};}
  /* ---------- phases ---------- */
  function enterPhase(){S.t0=performance.now();S.moved=false;try{S.v0=bar.get('bottom');}catch(e){S.v0=.5;}S.handOn=true;S.aiming=false;S.shooting=false;render();}
  function render(){
    var ph=S.phase,b=bd();
    var key=ph==='slider'?'sl':ph==='aim'?'aim':ph==='oops'?'oops':ph==='try'?'tr':null;
    txt.textContent=key?tx(key):'';txt.classList.toggle('on',!!key);txt.style.top=Math.max(8,b.top-(ph==='slider'?96:80))+'px';
    var sb=document.querySelector('#offMatch .sbar[data-side="bottom"]'),sr=sb&&sb.getBoundingClientRect();
    lbl.textContent=tx('pos');lbl.classList.toggle('on',ph==='slider'&&!!sr);if(sr)lbl.style.top=(sr.top-30)+'px';
    bl.textContent=tx('dr');bl.classList.toggle('on',ph==='aim'&&!S.aiming);
    guide.classList.toggle('on',ph==='aim'||ph==='try'||ph==='oops');
    back.classList.toggle('on',!!S.fromSet&&ph!=='idle'&&ph!=='starting'&&ph!=='done'&&!pop.classList.contains('on'));
  }
  document.addEventListener('langchange',function(){if(pop._k){var k=pop._k;popT.textContent=tx(k[0]);popB.textContent=tx(k[1]);popG.textContent=tx(k[2]);}render();});
  /* ---------- per-frame: guide, hand, keep the practice free of the turn clock ---------- */
  function frame(now){
    requestAnimationFrame(frame);
    if(homeOn)layoutHome();
    if(!(S.phase==='slider'||S.phase==='aim'||S.phase==='try'||S.phase==='oops')){hand.classList.remove('on');try{GameAimUI.demoStop();}catch(e){}return;}
    try{var c=window.OfflineTurnClock;if(c&&c.state().running)c.hit();}catch(e){}
    var b=bd(),sc=strikerC(),W=b.width,t=(now-S.t0)/1000;
    /* guide: dotted line + orange arrow from the striker towards the puck / pocket */
    var gOn=(S.phase==='aim'||S.phase==='try'||S.phase==='oops');
    var pk=P();ring[0].setAttribute('cx','.9196');ring[0].setAttribute('cy','.088');ring[1].setAttribute('cx','.9196');ring[1].setAttribute('cy','.088');
    var hr=(GP.config.holeR||.046);ring[0].setAttribute('r','.0478');ring[0].setAttribute('stroke-width','.006');ring[1].setAttribute('r','.032');ring[1].setAttribute('stroke-width','.004');   /* ring = pocket size, floats inside the hole */
    var d=dirToGhost(sc);
    if(false){
      tgLine.setAttribute('d','M'+(sc.x+d.x*.17)+' '+(sc.y+d.y*.17)+'L'+(sc.x+d.x*.62)+' '+(sc.y+d.y*.62));
      var nx=-d.y,ny=d.x,a0=.05,a1=.14,hw=.011,hh=.024;
      tgArrow.setAttribute('d','M'+(sc.x+d.x*a0+nx*.004)+' '+(sc.y+d.y*a0+ny*.004)+'L'+(sc.x+d.x*(a1-hh)+nx*.004)+' '+(sc.y+d.y*(a1-hh)+ny*.004)
        +'L'+(sc.x+d.x*(a1-hh)+nx*hw*1.9)+' '+(sc.y+d.y*(a1-hh)+ny*hw*1.9)+'L'+(sc.x+d.x*a1)+' '+(sc.y+d.y*a1)+'L'+(sc.x+d.x*(a1-hh)-nx*hw*1.9)+' '+(sc.y+d.y*(a1-hh)-ny*hw*1.9)
        +'L'+(sc.x+d.x*(a1-hh)-nx*.004)+' '+(sc.y+d.y*(a1-hh)-ny*.004)+'L'+(sc.x+d.x*a0-nx*.004)+' '+(sc.y+d.y*a0-ny*.004)+'Z');
    }else{tgLine.setAttribute('d','');tgArrow.setAttribute('d','');}
    bl.classList.toggle('on',S.phase==='aim'&&!S.aiming&&!S.shooting);
    /* hand */
    var show=S.handOn&&!S.aiming&&!S.shooting&&!pop.classList.contains('on'),hx=0,hy=0,pulling=false,rot=0;
    if(S.phase==='slider'){
      var sb=document.querySelector('#offMatch .sbar[data-side="bottom"]'),sr=sb.getBoundingClientRect();
      var k=(Math.sin(t*2.2)+1)/2;hx=sr.left+sr.width*(.2+.6*k);hy=sr.top+sr.height*.5;
      try{if(Math.abs(bar.get('bottom')-S.v0)>.05)S.moved=true;}catch(e){}
    }else if(S.phase==='aim'||S.phase==='try'||S.phase==='oops'){
      var cyc=(t%4.4)/4.4,pull=Math.max(0,Math.min(1,(cyc-.1)/.28)),ease=pull*pull*(3-2*pull);          /* 1) pull straight back */
      var u=Math.max(0,Math.min(1,(cyc-.38)/.42)),su=u*u*(3-2*u);                                        /* 2) swing left-right, settle on the pocket line */
      var a0=-Math.PI/2,aT=Math.atan2(d.y,d.x),da=Math.atan2(Math.sin(aT-a0),Math.cos(aT-a0));
      var ang=a0+da*su+.3*Math.sin(u*Math.PI*3)*(1-u);
      var L=.17*W,sx=b.left+sc.x*W,sy=b.top+sc.y*W;hx=sx-Math.cos(ang)*L*ease;hy=sy-Math.sin(ang)*L*ease;
      rot=-(ang-a0)*57.3*.35;
      if(cyc>.93)show=false;pulling=cyc>=.1;
      /* the touch point is the finger tip: hand body hangs below it */
    }
    hand.classList.toggle('on',show&&S.phase!=='oops');
    try{if(show&&pulling&&S.phase!=='oops')GameAimUI.demo((hx-b.left)/W,(hy-b.top)/W);else GameAimUI.demoStop();}catch(e){}   /* the same arrow + dots a real pull makes */
    if(show){hand.style.transform='translate('+(hx-18.4)+'px,'+(hy-3)+'px) rotate('+rot.toFixed(1)+'deg)';}
  }
  requestAnimationFrame(frame);
  /* ---------- touch handling ---------- */
  document.addEventListener('pointerdown',function(e){
    if(S.phase==='slider'&&e.target.closest&&e.target.closest('.sbar[data-side="bottom"]')){S.aiming=true;}   /* hand goes away at the first touch */
    if((S.phase==='aim'||S.phase==='try')){var c=strikerC(),b=bd(),q={x:(e.clientX-b.left)/b.width,y:(e.clientY-b.top)/b.width};if(Math.hypot(q.x-c.x,q.y-c.y)<.075){S.aiming=true;render();}}
  },true);
  function rel(){
    if(!S.aiming)return;S.aiming=false;
    if(S.phase==='slider'){if(S.moved){setTimeout(function(){if(S.phase==='slider'){S.phase='aim';enterPhase();}},450);}}
    render();
  }
  document.addEventListener('pointerup',rel,true);document.addEventListener('pointercancel',rel,true);
  var oH=GS.onHit;GS.onHit=function(){if(S.phase==='aim'||S.phase==='try'){S.shooting=true;S.aiming=false;S.handOn=false;render();}return oH?oH.apply(this,arguments):undefined;};
  /* ---------- end of every shot ---------- */
  var oEnd=GS.onShotEnd;
  GS.onShotEnd=function(info){
    if(!(S.phase==='aim'||S.phase==='try'||S.phase==='oops')){return oEnd?oEnd.apply(this,arguments):undefined;}
    S.shooting=false;try{bar.turn('bottom');if(bar.place)bar.place();}catch(e){}
    var c=S.coin,potted=!c.alive||c.sinkT>=0;
    if(potted){S.phase='done';render();setTimeout(finish,900);return;}
    var first=S.phase==='aim';S.missed++;setCoin();S.handOn=false;
    if(first){S.phase='try';S.t0=performance.now();S.handOn=true;render();return;}
    S.phase='oops';render();clearTimeout(S.tmo);
    S.tmo=setTimeout(function(){if(S.phase==='oops'){S.phase='try';enterPhase();}},1500);       /* the hand + guide come back after a miss */
  };
  function finish(){
    txt.classList.remove('on');lbl.classList.remove('on');bl.classList.remove('on');guide.classList.remove('on');hand.classList.remove('on');back.classList.remove('on');
    popup('ct','cm','pn',function(){
      var a=acc();if(a){a.tutPending=false;try{GameAccounts.flush();}catch(e){}}
      S.phase='idle';
      var go=document.getElementById('mmGo');if(go)go.click();          /* straight to the home screen (no online match yet) */
      setTimeout(function(){body.classList.remove('tut-on');},1000);
    });
    for(var i=0;i<46;i++){var d=document.createElement('i');d.className='tutConf';d.style.left=(Math.random()*100)+'vw';d.style.background=['#ffd23a','#ff5a5a','#5ad7ff','#7dff6a','#ff8af0'][i%5];
      d.style.animationDuration=(2.2+Math.random()*2.2)+'s';d.style.animationDelay=(Math.random()*.8)+'s';body.appendChild(d);setTimeout(function(n){n.remove();},6500,d);}
  }
  back.onclick=function(){      /* orange arrow: leave the practice, the tutorial stays pending */
    clearTimeout(S.tmo);S.phase='idle';render();
    var go=document.getElementById('mmGo');if(go)go.click();
    setTimeout(function(){body.classList.remove('tut-on');},1000);
  };
  /* ---------- the home "Play Disc Pool" tap starts the practice ---------- */
  clone.addEventListener('click',function(e){e.stopPropagation();e.preventDefault();if(homeOn){S.fromSet=false;startMatch();}});
  new MutationObserver(function(){if(!match.classList.contains('on')&&S.phase!=='idle'&&S.phase!=='done'){S.phase='idle';setTimeout(function(){body.classList.remove('tut-on');},1000);pop.classList.remove('on');render();}})
    .observe(match,{attributes:true,attributeFilter:['class']});
  /* safety: after leaving a match the loading-reveal flags must never stay on (they would keep the old board visible over the home screen) */
  new MutationObserver(function(){if(!match.classList.contains('on'))setTimeout(function(){if(!match.classList.contains('on'))body.classList.remove('om-reveal','om-loading');},800);})
    .observe(match,{attributes:true,attributeFilter:['class']});
  /* ---------- when to show the dark home ---------- */
  setInterval(function(){
    var cn=document.getElementById('connecting'),np=document.getElementById('netPop'),mp=document.getElementById('modePop'),ts=document.querySelector('.tsel.open,#tableSelect.open');
    var ok=pending()&&body.classList.contains('show-home')&&!match.classList.contains('on')&&S.phase==='idle'
      &&!(np&&np.classList.contains('on'))&&!(mp&&mp.classList.contains('on'));
    if(ok&&!homeOn)showHome();else if(!ok&&homeOn)hideHome();
  },50);
  window.GameTutorial={start:function(){if(S.phase==='idle'&&!match.classList.contains('on')){S.fromSet=true;startMatch();}},state:function(){return {phase:S.phase,home:homeOn,pending:pending()};},reset:function(){var a=acc();if(a)a.tutPending=true;}};
})();

/* === #112 bar-active-only-js (L5756) === */

/* only the player whose turn it is can move his striker bar - the other bar ignores touches / keys */
(function(){
  var m=document.getElementById('offMatch'),bar=window.GameStrikerBar;if(!m||!bar)return;
  function stop(e){if(window.CarromOnline&&!CarromOnline.canInteract()){e.stopImmediatePropagation();if(e.cancelable)e.preventDefault();return;}var s=e.currentTarget.getAttribute('data-side');if(s&&s!==bar.active){e.stopImmediatePropagation();if(e.cancelable)e.preventDefault();}}
  [].forEach.call(m.querySelectorAll('.sbar'),function(el){['pointerdown','pointermove','keydown'].forEach(function(t){el.addEventListener(t,stop,true);});});
})();

/* === #113 xp-system-js (L5764) === */

/* =====================================================================
   XP / LEVEL SYSTEM (levels 1..200)  +  ONLINE-MATCH XP RULES        ->  window.GameXP
   XP needed to pass level L: GameXP.need(L)   (level 1 = 100; ~9,321 @18; ~12,758 @30; ~81,707 @101; ~232,604 @141; never more than 300,000 from level 150 to 200)
   Level up: currentXP >= need(level)  ->  level++  (done by GameProfile.addXP, which uses GameXP.need)
   ONLINE rules (only when isOnlineMatch === true; OFFLINE matches are never touched):
     - loss                      -> 1/4 of the XP the match would give
     - leave / disconnect / quit -> 0 XP
     - 20 wins in a row (winStreak >= 20) -> no more XP until the player loses once; a loss resets winStreak to 0
   Use after an online match:  GameXP.settle({won:true|false, left:true|false, base:XP})   (offline: returns the full base XP, rules inactive)
   Switch on for online matches: set  window.isOnlineMatch = true  while an online match runs (false = offline, default).
   ===================================================================== */
(function(){
  var cfg={maxLevel:200,cap:300000,streakCap:20,lossShare:.25,baseXP:100,lossStillLockedAtCap:false,
           anchors:[[1,100],[18,9321],[30,12758],[101,81707],[141,232604],[150,300000]]};
  window.isOnlineMatch=false;
  function need(l){
    l=Math.max(1,Math.floor(+l)||1);var a=cfg.anchors;
    if(l>=a[a.length-1][0])return Math.min(cfg.cap,a[a.length-1][1]);
    for(var i=1;i<a.length;i++)if(l<=a[i][0]){var p=a[i-1],q=a[i],t=(l-p[0])/(q[0]-p[0]);return Math.min(cfg.cap,Math.round(p[1]+(q[1]-p[1])*t));}
    return cfg.cap;
  }
  var KEY='carrom_online_winstreak_v1';
  function getS(){try{return Math.max(0,+localStorage.getItem(KEY)||0);}catch(e){return 0;}}
  function setS(n){try{localStorage.setItem(KEY,String(n));}catch(e){}}
  function online(o){return !!(o&&o.isOnlineMatch!==undefined?o.isOnlineMatch:window.isOnlineMatch);}
  /* XP the player gets for a finished match (does NOT add it) */
  function calc(o){
    o=o||{};var base=+(o.base!=null?o.base:cfg.baseXP)||0;
    if(!online(o))return {xp:base,online:false,streak:getS(),rule:'offline'};
    var s=getS();
    if(o.left)return {xp:0,online:true,streak:s,rule:'left'};
    if(o.won)return {xp:s>=cfg.streakCap?0:base,online:true,streak:s+1,rule:s>=cfg.streakCap?'streak-lock':'win'};
    return {xp:(s>=cfg.streakCap&&cfg.lossStillLockedAtCap)?0:Math.floor(base*cfg.lossShare),online:true,streak:0,rule:'loss'};
  }
  /* finish an online match: updates the win streak and adds the XP to the profile */
  function settle(o){
    var r=calc(o);
    if(r.online){setS(r.streak);}
    if(r.xp>0&&window.GameProfile&&GameProfile.addXP)GameProfile.addXP(r.xp);
    return r;
  }
  window.GameXP={config:cfg,need:need,calc:calc,settle:settle,winStreak:getS,resetStreak:function(){setS(0);},isOnline:function(){return !!window.isOnlineMatch;}};
})();

/* === #115 equip-loading-js (L5820) === */

/* Fast instant Equipment open (no 1s blocking overlay / reflow loop) */
(function(){
  var home=document.getElementById('home');if(!home)return;
  var cfg={ms:0},was=home.classList.contains('eq-mode');
  function warm(){var p=document.getElementById('equipPage');if(!p)return;
    try{document.dispatchEvent(new Event('profilechange'));
      var sc=p.querySelector('.eq-scroll');if(sc)sc.scrollTop=0;
    }catch(e){}}
  new MutationObserver(function(){var on=home.classList.contains('eq-mode');if(on&&!was)requestAnimationFrame(warm);was=on;}).observe(home,{attributes:true,attributeFilter:['class']});
  window.GameEquipLoading={config:cfg};
})();

/* === #117 match-loading-js (L5863) === */

/* Fast instant Match open (no 1s blocking overlay) */
(function(){
  var match=document.getElementById('offMatch');if(!match)return;
  var cfg={ms:0},was=match.classList.contains('on');
  function startClock(){if(!match.classList.contains('on'))return;
    try{var c=window.OfflineTurnClock,b=window.GameStrikerBar;if(c&&c.start)c.start(b&&b.active);}catch(e){}}
  new MutationObserver(function(){var on=match.classList.contains('on');if(on&&!was)requestAnimationFrame(startClock);was=on;}).observe(match,{attributes:true,attributeFilter:['class']});
  window.GameMatchLoading={config:cfg};
})();

/* === #119 profile-loading-js (L5896) === */

/* Fast instant Profile open (no 1s blocking overlay / DOM thrash) */
(function(){
  var page=document.getElementById('profilePage');if(!page)return;
  var cfg={ms:0},was=page.classList.contains('on');
  function warm(){try{document.dispatchEvent(new Event('profilechange'));
    var sc=page.querySelector('.pf-scroll,.pf-body');if(sc)sc.scrollTop=0;
  }catch(e){}}
  new MutationObserver(function(){var on=page.classList.contains('on');if(on&&!was)requestAnimationFrame(warm);was=on;}).observe(page,{attributes:true,attributeFilter:['class']});
  window.GameProfileLoading={config:cfg};
})();

/* === #121 power-state-js (L5934) === */

(function(){
  var match=document.getElementById('offMatch'),board=document.getElementById('omBoard'),st=document.getElementById('bStriker');
  if(!match||!st||!board)return;
  function inHand(){
    var bar=window.GameStrikerBar,GS=window.GameStriker;
    if(!match.classList.contains('on'))return false;
    if(st.classList.contains('aiming')||st.classList.contains('flying'))return false;
    if(bar&&bar.busy)return false;
    if(GS&&GS.isFlying&&GS.isFlying())return false;
    return true;
  }
  function sync(){var off=!inHand();if(st.classList.contains('pw-off')!==off)st.classList.toggle('pw-off',off);}
  new MutationObserver(sync).observe(st,{attributes:true,attributeFilter:['class']});
  new MutationObserver(sync).observe(match,{attributes:true,attributeFilter:['class']});
  board.addEventListener('pointerup',function(){setTimeout(sync,0);},true);
  board.addEventListener('pointercancel',function(){setTimeout(sync,0);},true);
  setInterval(sync,80);   // safety net for turn changes / busy flag
  sync();
})();

/* === #122 skin-js (L5956) === */

/* Equipped STRIKER + PUCK: one saved choice (profile) shown everywhere: equipment page, profile, board, baseline sliders, coins. */
(function(){
  var page=document.getElementById('equipPage');if(!page||!window.GameProfile||!window.GamePucks)return;
  var css=document.createElement('style');css.id='skin-css';document.head.appendChild(css);
  function uri(svg){if(svg.indexOf('xmlns=')<0)svg=svg.replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"');return 'data:image/svg+xml;utf8,'+encodeURIComponent(svg);}
  function apply(){
    var n=GameProfile.striker(),pk=GameProfile.puck(),o='',a;
    if(n&&n!=='Blaze'){
      a=page.querySelector('[data-st="'+n+'"] .eq-disc svg');
      if(a){   /* same visible size as Blaze: no dark outline, rim runs to the very edge of the striker box */
        var sv=a.outerHTML.replace('stroke="#0007" stroke-width="2"/>','/>').replace('</defs>','</defs><g transform="translate(50 50) scale(1.04) translate(-50 -50)">').replace('</svg>','</g></svg>');
        o+='#offMatch .sdisc,#pfSw .sdisc{background:url("'+uri(sv)+'") center/100% 100% no-repeat!important}\n';}
    }
    if(pk>0){
      o+='#omBoard .cn.black{background-image:url("'+GamePucks.coin(pk,'black')+'")!important}\n'+
         '#omBoard .cn.white{background-image:url("'+GamePucks.coin(pk,'white')+'")!important}\n';
    }
    if(css.textContent!==o)css.textContent=o;
  }
  document.addEventListener('profilechange',apply);
  if(window.I18N&&document.addEventListener)document.addEventListener('langchange',apply);
  apply();
  setTimeout(apply,0);
})();
