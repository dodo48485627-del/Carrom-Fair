/* === #35 pieces-js (L2498) === */

/* =====================================================================
   PIECES + PHYSICS (separate module)  ->  window.GamePieces
   - Creates the 13 coins and racks them round the queen when a match starts.
   - Simulates coin-coin, coin-striker and coin-rail collisions, friction, pockets.
   - The striker flight loop lives in aim-js; it calls substep / post / advance / settled here.
   UNITS: positions are fractions of the board width (1 board = 1000 units, 1 unit = .001).
   TUNING: every physics number is in GamePieces.config (units shown in the comments).
           Change them live in the console, e.g.  GamePieces.config.friction=.15
   ===================================================================== */
(function(){
  var match=document.getElementById('offMatch'),board=document.getElementById('omBoard');
  if(!match||!board)return;
  var cfg={
    coinR:.028125,queenR:.0264,         // coin diameter .0383 of the board = 4.1% of the playing width (.935) = 1/24.4; queen the same; striker = 1.3 x coin (SR .0249 = 5.3%)
    massCoin:5,massQueen:5,massStriker:18,   // grams: striker is 3.6x heavier than a coin
    eCoin:.88,eStriker:.90,eRail:.82,   // bounce (restitution): coin-coin / any hit with the striker / rails
    rail:.78,                           // striker wall bounce (old value)
    friction:.5,                        // constant slowing (same as the striker)
    drag:1.9,                           // smooth slowing per second (same as the striker)
    collFriction:.05,                   // friction between touching discs
    stop:.03,                           // below this speed a disc stops
    woodLo:.026,woodHi:.974,            // inner edge of the wooden cushion
    sinkTime:.2,                        // pocket sink animation (s)
    holeR:.046,strikerHoleR:.036,coinRim:.002,coinFastShrink:.35,strikerFastShrink:.8,shrinkV0:1.2,shrinkV1:3.5,pockets:true,   // POCKET = a real hole, no magnet: only a disc whose CENTRE is within holeR of the pocket centre falls in (a fast disc, v>=fastV, must be even closer: holeR x fastShrink). Otherwise it just rolls/bounces as normal.
    restV:.02,                          // contacts slower than this do not bounce (no jitter)
    step:1/420,unit:100                 // 7 sub-steps per 60 fps frame: nothing can tunnel through a pocket                 // FIXED physics step (s) / board width in physics units (board = 100)
  };
  var POCKETS=(window.GamePocketCentres=window.GamePocketCentres||[[.0763,.0719],[.9218,.0719],[.0763,.9269],[.9218,.9269]]);   // centres measured on the board picture (ONE shared list: GamePocketConfig.centres)
  var coins=[],api=window.GamePieces={config:cfg,coins:coins,onPocket:null};

  function mk(kind){
    var r=kind==='queen'?cfg.queenR:cfg.coinR,el=document.createElement('div');
    el.className='cn '+kind;el.style.width=(r*200)+'%';el.style.display='none';board.appendChild(el);
    return {kind:kind,el:el,x:.5,y:.5,vx:0,vy:0,r:r,m:kind==='queen'?cfg.massQueen:cfg.massCoin,alive:false,sinkT:-1,in:null,skip:null,wall:false};
  }
  coins.push(mk('queen'));
  for(var q=0;q<6;q++)coins.push(mk('black'));
  for(q=0;q<6;q++)coins.push(mk('white'));

  function put(c,sc,dy){
    if(api.headless)return;
    var W=board.clientWidth;
    c.el.style.transform='translate3d('+(c.x*W).toFixed(2)+'px,'+(c.y*W+(dy||0)*W).toFixed(2)+'px,0) translate(-50%,-50%)'+(sc!=null&&sc!==1?' scale('+sc.toFixed(3)+')':'');
  }
  function putAll(){for(var i=0;i<coins.length;i++)if(coins[i].alive&&coins[i].sinkT<0)put(coins[i]);}

  /* ---- starting position: queen in the middle, 6 coins touching it, 6 more in the gaps ---- */
  function rack(){
    var rc=cfg.coinR,gap=.0008,R1=2*rc+gap,hh=Math.sqrt(Math.pow(2*rc+gap,2)-Math.pow(R1/2,2)),R2=R1*Math.cos(Math.PI/6)+hh,
        blacks=coins.filter(function(c){return c.kind==='black';}),whites=coins.filter(function(c){return c.kind==='white';}),
        place=[[coins[0],0,0]],k,a;
    for(k=0;k<6;k++){a=-Math.PI/2+k*Math.PI/3;place.push([k%2?whites[(k-1)/2]:blacks[k/2],Math.cos(a)*R1,Math.sin(a)*R1]);}
    for(k=0;k<6;k++){a=-Math.PI/2+Math.PI/6+k*Math.PI/3;place.push([k%2?blacks[3+(k-1)/2]:whites[3+k/2],Math.cos(a)*R2,Math.sin(a)*R2]);}
    place.forEach(function(p){
      var c=p[0];c.x=.4995+p[1];c.y=.509+p[2];c.vx=c.vy=0;c.alive=true;c.sinkT=-1;c.hole=null;
      c.el.style.display='';c.el.style.opacity='';c.el.style.filter='';put(c);
    });
  }
  api.rack=rack;api.putAll=putAll;

/* ---- shot statistics (read by aim-js) ---- */
  var stats=api.stats={coin:0,wall:0,pocket:0,sCoin:0,sWall:0};
  api.resetStats=function(){stats.coin=stats.wall=stats.pocket=stats.sCoin=stats.sWall=0;};
  /* smooth stop: below 2x the stop speed a disc is braked softly, it is only set to 0 when it is almost still */
  function ease(ns,h,stop){if(ns<stop*.4)return 0;if(ns<stop*2)ns*=Math.exp(-8*h);return ns;}
  api.ease=ease;

  /* ---- collisions (impulse based: momentum is transferred along the contact normal) ---- */
  function collide(a,b){
    var dx=b.x-a.x,dy=b.y-a.y,rr=a.r+b.r,d2=dx*dx+dy*dy;
    if(d2>=rr*rr)return;
    var d=Math.sqrt(d2);if(d<1e-9){dx=1;dy=0;d=1e-9;}
    var nx=dx/d,ny=dy/d,ia=1/a.m,ib=1/b.m,s=ia+ib,pen=rr-d;
    a.x-=nx*pen*ia/s;a.y-=ny*pen*ia/s;b.x+=nx*pen*ib/s;b.y+=ny*pen*ib/s;          // never stay overlapped (heavier disc moves less)
    var rvx=b.vx-a.vx,rvy=b.vy-a.vy,vn=rvx*nx+rvy*ny;
    if(vn>=0)return;                                                               // already moving apart
    if(-vn>cfg.restV){stats.coin++;if(a.st||b.st)stats.sCoin++;}
    var e=(a.st||b.st)?cfg.eStriker:cfg.eCoin;if(-vn<cfg.restV)e=0;
    var jn=-(1+e)*vn/s;
    a.vx-=jn*nx*ia;a.vy-=jn*ny*ia;b.vx+=jn*nx*ib;b.vy+=jn*ny*ib;
    var tx=-ny,ty=nx,vt=rvx*tx+rvy*ty,jt=-vt/s,lim=cfg.collFriction*jn;           // little sideways friction
    jt=Math.max(-lim,Math.min(lim,jt));
    a.vx-=jt*tx*ia;a.vy-=jt*ty*ia;b.vx+=jt*tx*ib;b.vy+=jt*ty*ib;
  }
  /* wooden cushion: the normal speed is reflected and reduced (restitution), the speed along the wall stays -> angle in ~ angle out.
     A corner is two walls, handled axis by axis. The striker uses its own restitution (c.rest = REST). */
  function wallHit(c,v){
    if(v>cfg.restV){stats.wall++;if(c.st)stats.sWall++;}}
  function rail(c){
    var e=c.st?(c.rest!=null?c.rest:cfg.rail):cfg.eRail,
        lx=.0324+c.r,hx=.9676-c.r,ly=.0384+c.r,hy=.9640-c.r;   // wooden playing surface of the NEW board picture
    if(c.x<lx){c.x=lx;if(c.vx<0){wallHit(c,-c.vx);c.vx*=-e;}c.wall=true;}else if(c.x>hx){c.x=hx;if(c.vx>0){wallHit(c,c.vx);c.vx*=-e;}c.wall=true;}
    if(c.y<ly){c.y=ly;if(c.vy<0){wallHit(c,-c.vy);c.vy*=-e;}c.wall=true;}else if(c.y>hy){c.y=hy;if(c.vy>0){wallHit(c,c.vy);c.vy*=-e;}c.wall=true;}
  }
  /* ---- POCKETS (Carrom Disc Pool style) ----
     A pocket is a real hole in the board: NOT a wall, NOT a cushion. Every disc (coin or striker) is tested the same way:
     as soon as its CENTRE is inside the hole circle (centre = POCKETS[i], radius = cfg.holeR) it falls in, at ANY speed and from ANY direction.
     There is no rim, no push-back, no bounce and no pull. Returns the pocket index, or -1. */
  function holeAt(o){
    if(!cfg.pockets)return -1;
    var sp=Math.hypot(o.vx||0,o.vy||0),f=Math.max(0,Math.min(1,(sp-cfg.shrinkV0)/(cfg.shrinkV1-cfg.shrinkV0)));
    // hole = the visible hole. Slow: the whole hole catches. The faster the piece, the closer to the exact centre it must be (otherwise it only meets the wood and rebounds).
    // striker shrinks a lot (full power -> almost always rebounds), coin only a little (very hard hit -> sometimes rebounds).
    /* coin: a slow / rolling coin whose edge already lies over the hole falls in at once (holeR + coinRim); a very fast one must still be near the centre.
       striker: small catch radius (strikerHoleR) - only when its centre / most of it is inside the hole; a light touch of the rim never pulls it in. */
    var R=o.st?cfg.strikerHoleR*(1-cfg.strikerFastShrink*f):cfg.holeR*(1-cfg.coinFastShrink*f)+cfg.coinRim*(1-f);
    var R2=R*R;
    for(var i=0;i<POCKETS.length;i++){var dx=o.x-POCKETS[i][0],dy=o.y-POCKETS[i][1];if(dx*dx+dy*dy<=R2)return i;}
    return -1;
  }
  api.holeAt=holeAt;
  function startSink(c){
    var p=POCKETS[c.hole];
    c.sink={x:c.x,y:c.y,tx:p[0],ty:p[1]};c.sinkT=0;c.vx=c.vy=0;stats.pocket++;   // glides to the exact pocket centre
    if(api.onPocket&&!api.headless)try{api.onPocket(c);}catch(_){}
  }

  /* one FIXED physics step (h seconds). striker = the flying striker body (or null).
     Every disc (coins AND striker) goes through the same rules: move, collide (3-4 passes so chains and stacks stay apart), cushions, pockets. */
  api.substep=function(h,st){
    var i,j,c,k,list=[];
    for(i=0;i<coins.length;i++){
      c=coins[i];if(!c.alive||c.sinkT>=0)continue;
      var sp=Math.hypot(c.vx,c.vy);
      if(sp>0){var ns=ease(Math.max(0,sp*Math.exp(-cfg.drag*h)-cfg.friction*h),h,cfg.stop);c.vx*=ns/sp;c.vy*=ns/sp;}
      c.x+=c.vx*h;c.y+=c.vy*h;c.wall=false;
      if((k=holeAt(c))>=0){c.hole=k;startSink(c);continue;}   // over the hole: it falls in at once (no collision, no cushion)
      list.push(c);
    }
    var n0=list.length;
    if(st){st.st=true;st.wall=false;if(holeAt(st)<0)list.push(st);}   // a striker already over a hole is not pushed by anything any more
    for(var pass=0;pass<4;pass++){
      for(i=0;i<list.length;i++)for(j=i+1;j<list.length;j++)collide(list[i],list[j]);
      for(i=0;i<list.length;i++)rail(list[i]);
    }
    for(i=0;i<n0;i++){   // a coin that was pushed over a hole by a hit or by the cushion falls in
      c=list[i];
      if((k=holeAt(c))>=0){c.hole=k;startSink(c);}
    }
  };
  /* once per frame: sink animation + drawing */
  api.post=function(dt){
    var C=cfg,dom=!api.headless;
    for(var i=0;i<coins.length;i++){
      var c=coins[i];if(!c.alive)continue;
      if(c.sinkT>=0){
        c.sinkT=Math.min(1,c.sinkT+dt/C.sinkTime);var t=c.sinkT,m=1-Math.pow(1-t,3);
        c.x=c.sink.x+(c.sink.tx-c.sink.x)*m;c.y=c.sink.y+(c.sink.ty-c.sink.y)*m;
        if(dom){put(c,1-.8*t,0);   // shrinks 1.0 -> 0.2 while it falls into the net
          c.el.style.opacity=String(1-t*t);c.el.style.filter='brightness('+(1-.7*t)+')';}
        if(t>=1){c.alive=false;if(dom)c.el.style.display='none';}   // gone for good: removed from the physics
      }else if(dom&&(c.vx||c.vy))put(c);
    }
  };
  /* snapshot / restore (used by the headless physics tests) */
  api.snapshot=function(){return coins.map(function(c){return {x:c.x,y:c.y,vx:c.vx,vy:c.vy,alive:c.alive,sinkT:c.sinkT,disp:c.el.style.display};});};
  api.restoreSnap=function(sn){coins.forEach(function(c,i){var q=sn[i];c.x=q.x;c.y=q.y;c.vx=q.vx;c.vy=q.vy;c.alive=q.alive;c.sinkT=q.sinkT;c.hole=null;c.sink=null;c.wall=false;
    c.el.style.display=q.disp;c.el.style.opacity='';c.el.style.filter='';if(c.alive&&c.sinkT<0)put(c);});};
  api.maxSpeed=function(){var m=0;for(var i=0;i<coins.length;i++){var c=coins[i];if(c.alive&&c.sinkT<0){var s=Math.hypot(c.vx,c.vy);if(s>m)m=s;}}return m;};
  api.settled=function(){for(var i=0;i<coins.length;i++){var c=coins[i];if(!c.alive)continue;if(c.sinkT>=0)return false;if(Math.hypot(c.vx,c.vy)>=cfg.stop*.5)return false;c.vx=c.vy=0;}return true;};
  var acc=0;
  api.resetAcc=function(){acc=0;};
  api.advance=function(move,dt){   // coins keep moving while the striker is gone (fell in a pocket); move = slowed time, dt = real time. FIXED steps.
    var H=cfg.step,n=0;acc+=move;
    while(acc>=H&&n<24){api.substep(H,null);acc-=H;n++;}
    if(acc>=H)acc=0;
    api.post(dt);
  };
  /* a pocketed disc goes back on the board: the exact centre, or the nearest free spot round it */
  api.respot=function(c){
    function free(x,y){for(var i=0;i<coins.length;i++){var o=coins[i];if(o===c||!o.alive)continue;if(Math.hypot(o.x-x,o.y-y)<o.r+c.r+.002)return false;}return true;}
    var bx=.4995,by=.509,ok=free(bx,by),ring,k,n,rad,a;
    for(ring=1;ring<=14&&!ok;ring++){rad=ring*c.r*1.15;n=Math.max(6,ring*8);for(k=0;k<n&&!ok;k++){a=2*Math.PI*k/n;bx=.4995+Math.cos(a)*rad;by=.509+Math.sin(a)*rad;ok=free(bx,by);}}
    c.x=ok?bx:.4995;c.y=ok?by:.509;c.vx=c.vy=0;c.alive=true;c.sinkT=-1;c.sink=null;c.hole=null;c.wall=false;
    c.el.style.display='';c.el.style.opacity='';c.el.style.filter='';put(c);
  };
  api.left=function(kind){var n=0;coins.forEach(function(c){if(c.alive&&(!kind||c.kind===kind))n++;});return n;};

  window.addEventListener('resize',putAll);
  if(window.ResizeObserver)new ResizeObserver(putAll).observe(board);
  var was=false;
  new MutationObserver(function(){
    var on=match.classList.contains('on');
    if(on&&!was)rack();
    was=on;
  }).observe(match,{attributes:true,attributeFilter:['class']});
  if(match.classList.contains('on')){was=true;rack();}
})();

/* === #38 aim-js (L2694) === */

/* =====================================================================
   STRIKER PHYSICS (separate module)
   Aiming / hitting is switched OFF: nothing draws around the striker and a touch on it does nothing.
   Only the physics API below is kept (simulate, selfTest, pocketStep, tune ...).
   ===================================================================== */
(function(){
  var match=document.getElementById('offMatch'),board=document.getElementById('omBoard'),
      st=document.getElementById('bStriker'),bar=window.GameStrikerBar;
  if(!match||!board||!st||!bar)return;

  /* ---- tuning (all sizes are fractions of the board width W) ---- */
  var SR=.0395;                      // striker radius = 1.3 x coin radius (ONE value for every striker: picture, wall limits, hit radius)
  var LO=.0695, HI=.9305;            // striker-centre limits: striker EDGE touches the wooden cushion (wood starts at 3.0% of the board)
  var VMIN=.07, VMAX=4.7, CURVE=2;   // launch speed = VMIN + (VMAX-VMIN)*power^CURVE  (board widths per second)
  var FRIC=2.6, DECEL=.65, REST=.78, STOP=.03;   // exponential + constant slow-down, wall bounce, stop speed
  var SLOW=.28;                      // how much fast movement is slowed ON SCREEN (path and distance stay the same; 0 = no slowing)
  var WOOD_LO=.030, WOOD_HI=.970;    // inner edge of the wooden frame (the white guide dots end here)
  /* pockets: the centres are the shared list measured on the board picture; the hole radius is GamePieces.config.holeR */
  var POCKETS=window.GamePocketCentres||[[.0763,.0719],[.9218,.0719],[.0763,.9269],[.9218,.9269]];
  var SINK_T=.34;                    // seconds: falling animation of a striker that went into a hole
  var H=1/420, MAXSTEPS=24, acc=0;   // FIXED physics step (s), max steps per frame, time not yet simulated
  var track=null;                    // statistics of the shot in flight

  var boardRect=null,boardW=0;
  var pid=null,S=null,flying=false,raf=0,lastT=0,body=null,sink=null,wait=0,baseFilter=null,from=null,zoom=1;

  function rect(){return boardRect||board.getBoundingClientRect();}
  function strikerPos(){
    var r=st.getBoundingClientRect(),b=rect();
    return {x:(r.left+r.width/2-b.left)/b.width,y:(r.top+r.height/2-b.top)/b.width};
  }

  /* ---- pocket rule (the same for every round piece) ----
     Returns 'drop' when the CENTRE of the piece is inside a hole (o.hole = pocket index), otherwise null.
     There is nothing else: no rim, no bounce, no push-back. A piece over the hole always falls in. */
  function pocketStep(o){
    var k=GP.holeAt?GP.holeAt(o):-1;
    if(k<0)return null;
    o.hole=k;return 'drop';
  }

  /* ---- the hit: the striker and ALL coins are simulated together (GamePieces: collisions, friction, rails, pockets) ---- */
  var GP=window.GamePieces||{config:{massStriker:18,friction:.35,drag:1.15,rail:.78,stop:.03},
    substep:function(){},post:function(){},advance:function(){},maxSpeed:function(){return 0;},settled:function(){return true;}};
  function launch(a){
    var sp=VMIN+(VMAX-VMIN)*Math.pow(a.power,CURVE);   // launch speed: same as before
    body={x:S.x,y:S.y,vx:a.ux*sp,vy:a.uy*sp,r:SR,m:GP.config.massStriker,st:true};sink=null;
    acc=0;if(GP.resetAcc)GP.resetAcc();if(GP.resetStats)GP.resetStats();
    track={t0:Date.now(),v0:sp,vmax:sp,dist:0,sim:0,peakCoin:0};
    flying=true;bar.busy=true;st.classList.add('flying');
    boardW=board.clientWidth;from={x:S.x,y:S.y};zoom=1;
    try{bar.hit(bar.active);}catch(_){}
    if(window.OfflineTurnClock)OfflineTurnClock.hit();
    st.style.left=from.x*100+'%';st.style.top=from.y*100+'%';
    if(window.GameTrailFX&&GameTrailFX.startFlight)GameTrailFX.startFlight(S.x,S.y,a.ux,a.uy);
    if(api.onHit)api.onHit({angle:Math.atan2(a.uy,a.ux),dx:a.ux,dy:a.uy,power:a.power,from:{x:S.x,y:S.y}});
    lastT=performance.now();raf=requestAnimationFrame(step);
  }
  function put(){   // move on the graphics layer: left/top stay where the shot started
    st.style.transform='translate3d('+((body.x-from.x)*boardW).toFixed(2)+'px,'+((body.y-from.y)*boardW).toFixed(2)+'px,0)'+(zoom!==1?' scale('+zoom.toFixed(3)+')':'');
  }
  /* put the striker's normal look back (keeps the glow of an equipped power) */
  function restore(){
    if(baseFilter!==null){st.style.filter=baseFilter;baseFilter=null;}
    st.style.transform='';st.style.boxShadow='';st.style.transition='';st.style.opacity='';st.classList.remove('flying');
  }
  /* the turn is released only when the striker AND every coin have stopped */
  function done(pocketed){
    cancelAnimationFrame(raf);finishShot();
    if(window.GameTrailFX&&GameTrailFX.endFlight)GameTrailFX.endFlight();
    wait=setTimeout(function(){
      flying=false;bar.busy=false;restore();
      try{bar.turn(bar.active);}catch(_){bar.place();}
      bar.place();if(window.OfflineTurnClock)OfflineTurnClock.start(bar.active);
    },pocketed?450:350);
  }
  function startSink(){   // slide down into the hole
    var c=POCKETS[body.hole];
    baseFilter=st.style.filter;
    st.style.boxShadow='none';st.style.transition='none';
    sink={t:0,x:body.x,y:body.y,tx:c[0],ty:c[1]};
  }
  function sinkStep(dt){
    sink.t=Math.min(1,sink.t+dt/SINK_T);
    var t=sink.t,m=1-Math.pow(1-Math.min(1,t*1.6),3),f=t*t*(3-2*t);
    body.x=sink.x+(sink.tx-sink.x)*m;body.y=sink.y+(sink.ty-sink.y)*m;zoom=1-.8*f;put();   // shrinks to 0.2 while it falls in
    if(window.GameTrailFX&&GameTrailFX.moveFlight)GameTrailFX.moveFlight(body.x,body.y,zoom,null,Math.max(0,1-Math.max(0,(t-.65)/.35)));
    var fl=baseFilter&&baseFilter!=='none'?baseFilter+' ':'';
    st.style.filter=fl+'brightness('+(1-.82*f)+')';
    st.style.opacity=t<.65?'1':String(Math.max(0,1-(t-.65)/.35));
    if(t>=1&&GP.settled()){done(true);return;}   // wait until the coins have stopped too
    raf=requestAnimationFrame(step);
  }
  /* ONE fixed physics step of the flying striker (+ every coin through GamePieces.substep). Returns 'drop' / 'out' / null */
  function stepOnce(h){
    var sp,x0=body.x,y0=body.y;
    sp=Math.hypot(body.vx,body.vy);
    if(sp>0){var ns=Math.max(0,sp*Math.exp(-FRIC*h)-DECEL*h);ns=(GP.ease?GP.ease(ns,h,STOP):(ns<STOP?0:ns));body.vx*=ns/sp;body.vy*=ns/sp;}   // smooth slow-down, never a sudden stop
    body.x+=body.vx*h;body.y+=body.vy*h;
    body.rest=REST;body.wall=false;
    var sc0=GP.stats?GP.stats.sCoin:0;
    GP.substep(h,body);   // coins move, hit each other and the striker, cushions (striker too), coin holes
    var res=pocketStep(body);   // striker over a hole -> 'drop'
    if(track){
      track.dist+=Math.hypot(body.x-x0,body.y-y0);track.sim+=h;
      var v=Math.hypot(body.vx,body.vy);if(v>track.vmax)track.vmax=v;
      var cv_=GP.maxSpeed();if(cv_>track.peakCoin)track.peakCoin=cv_;
      if(GP.stats&&GP.stats.sCoin>sc0&&!track.first){   // first striker-coin impact: what happened to the two discs
        var cc=GP.coins.filter(function(c){return c.alive;}).map(function(c){return {vx:c.vx,vy:c.vy,sp:Math.hypot(c.vx,c.vy)};}).sort(function(a,b){return b.sp-a.sp;})[0]||{vx:0,vy:0,sp:0};
        track.first={strikerVx:body.vx,strikerVy:body.vy,coinVx:cc.vx,coinVy:cc.vy,coinSpeed:cc.sp,impact:sp};
      }
    }
    if(res==='drop'&&GP.stats)GP.stats.pocket++;
    return res;
  }
  function buildShot(t,stopped){
    var U=GP.config.unit||100,now=Date.now(),S_=GP.stats||{};
    return {startTime:t.t0,stopTime:now,durationMs:now-t.t0,simSeconds:+t.sim.toFixed(3),
      initialVelocity:+(t.v0*U).toFixed(2),maxVelocity:+(t.vmax*U).toFixed(2),   // units per second (board width = 100 units)
      distance:+(t.dist*U).toFixed(2),distanceBoards:+t.dist.toFixed(4),         // distance travelled by the striker (units / board widths)
      coinCollisions:S_.coin||0,strikerCoinCollisions:S_.sCoin||0,wallCollisions:S_.wall||0,strikerWallCollisions:S_.sWall||0,
      strikerPocketed:!!sink,pocketEntries:S_.pocket||0,peakCoinSpeed:t.peakCoin,firstImpact:t.first||null,stopped:!!stopped,
      finalPosition:{x:+(body.x*U).toFixed(2),y:+(body.y*U).toFixed(2)}};
  }
  function finishShot(){
    if(!track)return;
    var shot=buildShot(track,true);track=null;
    api.lastShot=shot;api.shots.push(shot);if(api.shots.length>30)api.shots.shift();
    if(typeof api.onShotEnd==='function')try{api.onShotEnd(shot);}catch(_){}
  }
  function step(now){
    var dt=Math.max(0,Math.min(.033,(now-lastT)/1000));lastT=now;
    if(sink){GP.advance(dt/(1+SLOW*GP.maxSpeed()),dt);sinkStep(dt);return;}
    var top=Math.max(Math.hypot(body.vx,body.vy),GP.maxSpeed()),res=null,n=0,impacts=null;
    acc+=dt/(1+SLOW*top);          // simulated time owed (slowed on screen); the physics itself always runs in FIXED steps H
    while(acc>=H&&n<MAXSTEPS){
      var sc0=GP.stats?GP.stats.sCoin:0,sw0=GP.stats?GP.stats.sWall:0;
      res=stepOnce(H);acc-=H;n++;
      if(GP.stats&&(GP.stats.sCoin>sc0||GP.stats.sWall>sw0)){
        if(!impacts)impacts=[];
        impacts.push({x:body.x,y:body.y,wall:GP.stats.sWall>sw0});
      }
      if(res==='drop')break;
    }
    if(acc>=H)acc=0;
    GP.post(dt);
    zoom=1;
    put();
    if(window.GameTrailFX&&GameTrailFX.moveFlight)GameTrailFX.moveFlight(body.x,body.y,zoom,impacts,1);
    if(res==='drop'){startSink();raf=requestAnimationFrame(step);return;}   // striker fell in a pocket
    if(Math.hypot(body.vx,body.vy)<STOP*.5&&GP.settled()){done(false);return;}
    raf=requestAnimationFrame(step);
  }

  /* ---- HEADLESS PHYSICS TESTS (nothing is drawn, the real game state is saved and restored) ----
     GameStriker.simulate({striker:{x,y,vx,vy}, coins:[{x,y,vx,vy},...]}) -> shot statistics
     GameStriker.selfTest()  -> runs the 10 tests of the task and returns [{name,pass,msg,shot}] (also printed in the console) */
  function simulate(set){
    if(flying)return null;
    var snap=GP.snapshot?GP.snapshot():null,sv={body:body,track:track,acc:acc};
    GP.headless=true;
    GP.coins.forEach(function(c){c.alive=false;c.sinkT=-1;c.hole=null;c.vx=c.vy=0;});
    var used=[];(set.coins||[]).forEach(function(q,i){var c=GP.coins[1+i];c.alive=true;c.x=q.x;c.y=q.y;c.vx=q.vx||0;c.vy=q.vy||0;used.push(c);});
    var s0=set.striker;
    body={x:s0.x,y:s0.y,vx:s0.vx||0,vy:s0.vy||0,r:SR,m:GP.config.massStriker,st:true};acc=0;
    if(GP.resetAcc)GP.resetAcc();if(GP.resetStats)GP.resetStats();
    var sp0=Math.hypot(body.vx,body.vy);
    track={t0:Date.now(),v0:sp0,vmax:sp0,dist:0,sim:0,peakCoin:0};
    var sunk=false,res,T=0,stopped=false,minGap=1,firstWall=null,all;
    while(T<30){
      var vb={vx:body.vx,vy:body.vy},w0=GP.stats.wall;
      if(!sunk){res=stepOnce(H);if(res==='drop')sunk=true;}else GP.substep(H,null);
      if(!firstWall&&GP.stats.sWall>0&&!sunk)firstWall={before:vb,after:{vx:body.vx,vy:body.vy}};
      GP.post(H);T+=H;
      all=used.filter(function(c){return c.alive&&c.sinkT<0;});if(!sunk)all=all.concat([body]);
      for(var a=0;a<all.length;a++)for(var b=a+1;b<all.length;b++){var g=Math.hypot(all[a].x-all[b].x,all[a].y-all[b].y)-all[a].r-all[b].r;if(g<minGap)minGap=g;}
      if(!sunk&&Math.hypot(body.vx,body.vy)<STOP*.5&&GP.settled()){stopped=true;break;}
      if(sunk&&GP.settled()){stopped=true;break;}
    }
    var shot=buildShot(track,stopped);shot.simSeconds=+T.toFixed(2);shot.minGap=minGap;shot.firstWall=firstWall;shot.strikerSunk=sunk;
    shot.coins=used.map(function(c){return {x:+c.x.toFixed(4),y:+c.y.toFixed(4),pocketed:!c.alive};});
    GP.headless=false;if(snap)GP.restoreSnap(snap);
    body=sv.body;track=sv.track;acc=sv.acc;
    return shot;
  }
  function selfTest(quiet){
    var R=[],pw=function(p){return VMIN+(VMAX-VMIN)*Math.pow(p,CURVE);},sx=.5,sy=.84;
    function T(name,set,check){
      var shot=simulate(set),ok=false,msg='';
      try{var r=check(shot);ok=(r===true);msg=ok?'':String(r);}catch(e){msg='error: '+e.message;}
      R.push({name:name,pass:ok,msg:msg,shot:shot});
    }
    var d1=0;
    T('1 low power straight shot',{striker:{x:sx,y:sy,vx:0,vy:-pw(.2)}},function(s){d1=s.distanceBoards;
      return s.stopped&&s.wallCollisions===0&&s.coinCollisions===0&&s.distanceBoards>.02&&s.distanceBoards<.6||('distance '+s.distanceBoards);});
    T('2 max power straight shot',{striker:{x:sx,y:sy,vx:0,vy:-VMAX}},function(s){
      return s.stopped&&s.wallCollisions>=1&&s.distanceBoards>d1*3&&Math.abs(s.initialVelocity-VMAX*100)<.5&&s.maxVelocity<=VMAX*100+.5||('wall '+s.wallCollisions+' dist '+s.distanceBoards+' v '+s.initialVelocity+'/'+s.maxVelocity);});
    T('3 direct hit on a still coin',{striker:{x:sx,y:sy,vx:0,vy:-pw(.5)},coins:[{x:.5,y:.5}]},function(s){
      var f=s.firstImpact;if(!f)return 'no impact';
      var mS=GP.config.massStriker,mC=GP.config.massCoin,exp=(1+GP.config.eStriker)*mS/(mS+mC)*f.impact;
      return (Math.abs(f.coinVx)<.02*f.coinSpeed&&f.coinVy<0&&Math.abs(f.coinSpeed-exp)/exp<.08&&Math.hypot(f.strikerVx,f.strikerVy)<f.impact)||('coin v '+f.coinSpeed.toFixed(3)+' expected '+exp.toFixed(3)+' dx '+f.coinVx.toFixed(3));});
    T('4 glancing hit beside a coin',{striker:{x:sx+.045,y:sy,vx:0,vy:-pw(.5)},coins:[{x:.5,y:.5}]},function(s){
      var f=s.firstImpact;if(!f)return 'no impact';
      return (f.coinVx<0&&Math.abs(f.coinVx)>.15*Math.abs(f.coinVy)&&f.strikerVx>0&&f.coinSpeed<f.impact*1.49)||('coin '+f.coinVx.toFixed(3)+','+f.coinVy.toFixed(3)+' striker vx '+f.strikerVx.toFixed(3));});
    T('5 one coin pushes several coins',{striker:{x:sx,y:sy,vx:0,vy:-pw(.6)},coins:[{x:.5,y:.55},{x:.5,y:.4928},{x:.5,y:.4356}]},function(s){
      return (s.coinCollisions>=3&&s.minGap>-.004&&s.coins[2].y<.4356-.02)||('collisions '+s.coinCollisions+' minGap '+s.minGap.toFixed(4)+' last coin y '+s.coins[2].y);});
    T('6 wall rebound',{striker:{x:.5,y:.7,vx:pw(.8)*.7071,vy:-pw(.8)*.7071}},function(s){
      var w=s.firstWall;if(!w)return 'no wall hit';
      var kx=Math.abs(w.after.vx)/Math.abs(w.before.vx),ky=Math.abs(w.after.vy)/Math.abs(w.before.vy),
          a0=Math.atan2(Math.abs(w.before.vy),Math.abs(w.before.vx))*57.2958,a1=Math.atan2(Math.abs(w.after.vy),Math.abs(w.after.vx))*57.2958;
      return (Math.abs(kx-REST)<.03&&Math.abs(ky-1)<.02&&Math.abs(a1-a0)<10)||('normal x'+kx.toFixed(3)+' along x'+ky.toFixed(3)+' angle '+a0.toFixed(1)+'->'+a1.toFixed(1));});
    var HR=function(){return GP.config.holeR;};
    T('7 hard hit past the edge of the hole: no pull, hits the cushion and rebounds',{striker:{x:POCKETS[0][0]+1.3*HR(),y:.35,vx:0,vy:-VMAX}},function(s){
      return (s.pocketEntries===0&&s.wallCollisions>=1&&s.stopped)||('entries '+s.pocketEntries+' walls '+s.wallCollisions);});
    var dx8=POCKETS[0][0]-.2,dy8=POCKETS[0][1]-.2,l8=Math.hypot(dx8,dy8);
    T('8 slow entry into a pocket',{striker:{x:.2,y:.2,vx:dx8/l8*1.1,vy:dy8/l8*1.1}},function(s){return (s.pocketEntries===1&&s.strikerSunk)||('entries '+s.pocketEntries);});
    var dx9=POCKETS[0][0]-.3,dy9=POCKETS[0][1]-.3,l9=Math.hypot(dx9,dy9);
    T('9 fast entry (centre line) into a pocket',{striker:{x:.3,y:.3,vx:dx9/l9*VMAX,vy:dy9/l9*VMAX}},function(s){return (s.pocketEntries===1&&s.strikerSunk)||('entries '+s.pocketEntries);});
    var cs=POCKETS.map(function(p){var dx=.5-p[0],dy=.5-p[1],l=Math.hypot(dx,dy);return {x:p[0]+dx/l*.25,y:p[1]+dy/l*.25,vx:-dx/l*.9,vy:-dy/l*.9};});
    T('10 four coins towards four pockets',{striker:{x:.5,y:.5,vx:0,vy:0},coins:cs},function(s){return (s.pocketEntries===4&&s.coins.every(function(c){return c.pocketed;}))||('entries '+s.pocketEntries);});
    (function(){   // 11: a piece falls anywhere its centre is over the hole, and never when the centre is outside
      var ok=true,msg='',sh=null;
      POCKETS.forEach(function(P,pi){
        for(var k=0;k<12;k++){var a=k*Math.PI/6;
          sh=simulate({striker:{x:.5,y:.5,vx:0,vy:0},coins:[{x:P[0]+Math.cos(a)*.95*HR(),y:P[1]+Math.sin(a)*.95*HR()}]});
          if(sh.pocketEntries!==1){ok=false;msg+=' pocket'+pi+' angle'+Math.round(a*57.3)+' did not fall;';}}
        sh=simulate({striker:{x:.5,y:.5,vx:0,vy:0},coins:[{x:P[0]+(P[0]<.5?1:-1)*1.4*HR(),y:P[1]}]});
        if(sh.pocketEntries!==0){ok=false;msg+=' pocket'+pi+' outside centre fell;';}
      });
      R.push({name:'11 falls anywhere over the hole',pass:ok,msg:msg,shot:sh});
    })();
    T('12 fast coin straight at the hole centre is taken',{striker:{x:.5,y:.5,vx:0,vy:0},coins:[{x:POCKETS[0][0],y:.4,vx:0,vy:-VMAX*.9}]},function(s){return (s.pocketEntries===1&&s.coins[0].pocketed)||('entries '+s.pocketEntries);});
    if(!quiet){try{console.table(R.map(function(r){return {test:r.name,result:r.pass?'PASS':'FAIL',note:r.msg};}));}catch(_){}}
    return R;
  }

  /* leaving the match stops everything */
  new MutationObserver(function(){
    if(!match.classList.contains('on')){
      cancelAnimationFrame(raf);clearTimeout(wait);flying=false;bar.busy=false;sink=null;track=null;acc=0;restore();
      if(window.GameTrailFX&&GameTrailFX.clear)GameTrailFX.clear();
      try{bar.place();}catch(_){}
    }
  }).observe(match,{attributes:true,attributeFilter:['class']});
  window.addEventListener('resize',function(){
    boardW=board.clientWidth;
    if(flying&&body)put();
  });

  /* called by the loading screen */
  function preload(){if(flying)return;boardW=board.clientWidth;}

  /* live tuning hooks (used by Panel Settings, opened from the 3-dot menu in a match) */
  var TS={};
  function hook(k,g,s){TS[k]=[g,s];}
  hook('VMIN',function(){return VMIN;},function(v){VMIN=v;});
  hook('VMAX',function(){return VMAX;},function(v){VMAX=v;});
  hook('CURVE',function(){return CURVE;},function(v){CURVE=v;});
  hook('FRIC',function(){return FRIC;},function(v){FRIC=v;});
  hook('DECEL',function(){return DECEL;},function(v){DECEL=v;});
  hook('REST',function(){return REST;},function(v){REST=v;});
  hook('STOP',function(){return STOP;},function(v){STOP=v;});
  hook('SLOW',function(){return SLOW;},function(v){SLOW=v;});
  hook('SR',function(){return SR;},function(v){SR=v;LO=WOOD_LO+v;HI=WOOD_HI-v;st.style.width=(v*200)+'%';st.style.margin=(-v*100)+'% 0 0 '+(-v*100)+'%';});   // striker size (picture, wall limits, hit radius)
  hook('HOLE_R',function(){return GP.config.holeR;},function(v){GP.config.holeR=v;});   // size of the hole: a disc whose centre is inside it falls in
  hook('H',function(){return H;},function(v){H=v;});               // physics step
  hook('WOOD_LO',function(){return WOOD_LO;},function(v){WOOD_LO=v;LO=v+SR;});
  hook('WOOD_HI',function(){return WOOD_HI;},function(v){WOOD_HI=v;HI=v-SR;});
  var api=window.GameStriker={fire:function(ux,uy,power){if(flying||bar.busy||!match.classList.contains('on'))return false;S=strikerPos();launch({ux:ux,uy:uy,power:power});return true;},remoteFire:function(sx,sy,ux,uy,power){if(flying||bar.busy||!match.classList.contains('on'))return false;S={x:sx,y:sy};launch({ux:ux,uy:uy,power:power});return true;},onHit:null,onShotEnd:null,shots:[],lastShot:null,simulate:simulate,selfTest:selfTest,isFlying:function(){return flying;},pocketStep:pocketStep,preload:preload,
    tune:{get:function(k){return TS[k][0]();},set:function(k,v){TS[k][1](v);},has:function(k){return !!TS[k];}}};
})();

/* === #40 aimui-js (L2964) === */

/* =====================================================================
   AIM INPUT (separate module): pull the striker back -> ring + arrow + dots, release -> shoot.
   Board art, physics and rules are untouched; the shot goes through GameStriker.fire().
   Tuning: R = pull range, DEAD = no-shot zone, CURVE_P = power response (higher = gentler start)
   ===================================================================== */
(function(){
  var match=document.getElementById('offMatch'),board=document.getElementById('omBoard'),st=document.getElementById('bStriker'),
      bar=window.GameStrikerBar,GS=window.GameStriker;
  if(!match||!board||!st||!bar||!GS||!GS.fire)return;
  var R=.224, DEAD=.014, CURVE_P=1.45, PICK=.075, MINP=.12, SR=.0395, LO=.034, HI=.966;
  var NS='http://www.w3.org/2000/svg';
    var svg=document.createElementNS(NS,'svg');svg.id='aimSvg';svg.setAttribute('viewBox','0 0 1 1');svg.setAttribute('preserveAspectRatio','none');
  svg.innerHTML='<defs><linearGradient id="aimGr" gradientUnits="userSpaceOnUse"><stop id="aimG0" offset="0" stop-color="#ff3b1d"/><stop id="aimG1" offset="1" stop-color="#ffd23a"/></linearGradient><linearGradient id="aimFl" gradientUnits="userSpaceOnUse"><stop id="aimF0" offset="0" stop-color="#8a2be2" stop-opacity="0"/><stop id="aimF1" offset=".5" stop-color="#d58bff" stop-opacity="1"/><stop id="aimF2" offset="1" stop-color="#8a2be2" stop-opacity="0"/></linearGradient></defs>'+
   '<circle id="aimI" fill="none" stroke="#2a1008" stroke-opacity=".8" stroke-width=".0034" stroke-dasharray=".004 .0075" stroke-linecap="round" style="display:none"/><circle id="aimC" style="display:none" fill="#2a100822" stroke="#2a1008" stroke-opacity=".75" stroke-width=".0032" stroke-dasharray=".004 .0075" stroke-linecap="round"/>'+
   '<g id="aimTrail" fill="#2a1008" fill-opacity=".7"></g><path id="aimA" stroke-linejoin="round"/><path id="aimH" fill="#ffd23a" stroke="#ff8a1a" stroke-width=".0045" stroke-linejoin="round"/>'+
   '<path id="aimF" fill="url(#aimFl)"/><g id="aimDots" fill="#fff" stroke="#00000040" stroke-width=".0015"></g>';
  board.appendChild(svg);
  var C=svg.querySelector('#aimC'),A=svg.querySelector('#aimA'),H=svg.querySelector('#aimH'),D=svg.querySelector('#aimDots'),T=svg.querySelector('#aimTrail'),
      FP=svg.querySelector('#aimF'),FL=svg.querySelector('#aimFl'),F0=svg.querySelector('#aimF0'),F1=svg.querySelector('#aimF1'),F2=svg.querySelector('#aimF2'),G=svg.querySelector('#aimGr'),G0=svg.querySelector('#aimG0'),G1=svg.querySelector('#aimG1');
  var dm=false,pid=null,side0=null,sx=0,sy=0,lx=0,ly=0,I=svg.querySelector('#aimI');
  (function loop(){var c;I.style.display='none';svg.style.display=(pid===null&&!dm)?'none':'block';if(pid===null&&!dm&&(A.getAttribute('d')||FP.getAttribute('d')||D.firstChild||C.style.display!=='none'))stop();if(pid!==null){if(!ok()||bar.active!==side0||bar.lockedSide===side0){stop();}else{c=strikerC();sx=c.x;sy=c.y;draw(lx,ly);}}requestAnimationFrame(loop);})();

  function frac(e){var b=board.getBoundingClientRect();return {x:(e.clientX-b.left)/b.width,y:(e.clientY-b.top)/b.width,w:b.width};}
  function strikerC(){var r=st.getBoundingClientRect(),b=board.getBoundingClientRect();return {x:(r.left+r.width/2-b.left)/b.width,y:(r.top+r.height/2-b.top)/b.width};}
  function f(n){return n.toFixed(4);}
  function ok(){return match.classList.contains('on')&&!GS.isFlying()&&!bar.busy&&!st.classList.contains('bad');}

  function draw(px,py){
    lx=px;ly=py;
    var dx=sx-px,dy=sy-py,d=Math.hypot(dx,dy);if(d>R){dx*=R/d;dy*=R/d;d=R;}var t=Math.max(0,Math.min(1,(d-DEAD)/(R-DEAD))),p=Math.pow(t,CURVE_P);
    C.setAttribute('cx',f(sx));C.setAttribute('cy',f(sy));
    if(d<DEAD){A.setAttribute('d','');H.setAttribute('d','');FP.setAttribute('d','');D.innerHTML='';T.innerHTML='';return null;}
    var ux=dx/d,uy=dy/d,nx=-uy,ny=ux;
    /* arrow: starts just outside the striker, grows with power; colour goes light yellow -> deep red/orange */
    var kk=.4+.6*p,s0=.036+.01*p,hl=.04*kk,bk=.8+.2*p,w0=.0078*bk,hw=.021*kk,tip=s0+hl+.003+p*(R-s0-hl-.003),len=tip-hl-s0;C.setAttribute('r',f(tip));C.setAttribute('opacity',f(.35+.65*p));   // tip never leaves the big circle
    var bx=sx+ux*s0,by=sy+uy*s0,ex=bx+ux*len,ey=by+uy*len,tx=sx+ux*tip,ty=sy+uy*tip;
    A.setAttribute('d','M'+f(bx+nx*w0*.8)+' '+f(by+ny*w0*.8)+'L'+f(ex+nx*w0)+' '+f(ey+ny*w0)+'L'+f(ex-nx*w0)+' '+f(ey-ny*w0)+'L'+f(bx-nx*w0*.8)+' '+f(by-ny*w0*.8)+'Z');
    H.setAttribute('d','M'+f(tx)+' '+f(ty)+'L'+f(ex+nx*hw)+' '+f(ey+ny*hw)+'L'+f(ex-nx*hw)+' '+f(ey-ny*hw)+'Z');
    G.setAttribute('x1',f(bx));G.setAttribute('y1',f(by));G.setAttribute('x2',f(ex));G.setAttribute('y2',f(ey));
    G0.setAttribute('stop-color','hsl('+(8+30*(1-p))+',100%,'+(50+8*(1-p))+'%)');G1.setAttribute('stop-color','hsl('+(52-8*p)+',100%,58%)');
    A.setAttribute('fill','url(#aimGr)');A.setAttribute('stroke','#ff7a1a');A.setAttribute('stroke-width','.003');
    /* green flow: runs from the arrow base to the tip, then rests at the tip */
    FP.setAttribute('d',A.getAttribute('d')+H.getAttribute('d'));
    FL.setAttribute('x1',f(bx));FL.setAttribute('y1',f(by));FL.setAttribute('x2',f(tx));FL.setAttribute('y2',f(ty));
    var bw=.42,cc=((performance.now()%750)/750)*(1+2*bw)-bw,cl=function(v){return Math.max(0,Math.min(1,v));};   // one endless sweep: starts off the base, leaves past the tip, no jump
    F0.setAttribute('offset',f(cl(cc-bw)));F1.setAttribute('offset',f(cl(cc)));F2.setAttribute('offset',f(cl(cc+bw)));
    /* guide dots ahead of the arrow: more and further as power grows, stop at the wooden cushion */
    var o='',gap=.022,Ld=.04+p*.19,k,x,y,r,cs=(window.GamePieces&&GamePieces.coins)||[],j,c,hit;
    for(k=1;k*gap<=Ld;k++){
      x=tx+ux*(.006+k*gap);y=ty+uy*(.006+k*gap);
      if(x<LO||x>HI||y<LO||y>HI)break;
      hit=false;for(j=0;j<cs.length;j++){c=cs[j];if(c&&c.alive&&Math.hypot(x-c.x,y-c.y)<(c.r||.028)+.006){hit=true;break;}}
      r=.0058-.0028*(k*gap/Ld);
      o+='<circle cx="'+f(x)+'" cy="'+f(y)+'" r="'+f(Math.max(.0028,r))+'"/>';
    }
    D.innerHTML=o;
    /* pull-back trail (behind the striker, towards the finger) */
    o='';for(k=1;k*.03<d-SR;k++){o+='<circle cx="'+f(sx-ux*(SR+k*.03))+'" cy="'+f(sy-uy*(SR+k*.03))+'" r=".0042"/>';}
    T.innerHTML=o;
    return {ux:ux,uy:uy,p:p};
  }
  function stop(){pid=null;svg.style.display='none';FP.setAttribute('d','');C.style.display='none';svg.classList.remove('on');st.classList.remove('aiming');D.innerHTML='';T.innerHTML='';A.setAttribute('d','');H.setAttribute('d','');}

  board.addEventListener('pointerdown',function(e){
    if(pid!==null||(e.pointerType==='mouse'&&e.button!==0)||!ok())return;if(window.CarromOnline&&!CarromOnline.canInteract())return;
    var q=frac(e),c=strikerC();
    if(Math.hypot(q.x-c.x,q.y-c.y)>PICK)return;
    sx=c.x;sy=c.y;pid=e.pointerId;side0=bar.active;try{board.setPointerCapture(pid);}catch(_){}
    st.classList.add('aiming');svg.style.display='block';svg.classList.add('on');C.style.display='block';draw(q.x,q.y);e.preventDefault();
  });
  board.addEventListener('pointermove',function(e){
    if(e.pointerId!==pid)return;
    if(!ok()||bar.active!==side0||bar.lockedSide===side0){stop();return;}
    var q=frac(e);draw(q.x,q.y);if(window.CarromOnline&&CarromOnline.onAimMove)CarromOnline.onAimMove(sx,sy,q.x,q.y);e.preventDefault();
  });
  function up(e){
    if(e.pointerId!==pid)return;
    var q=frac(e),r=ok()&&bar.active===side0&&bar.lockedSide!==side0&&e.type==='pointerup'?draw(q.x,q.y):null;
    stop();if(window.CarromOnline&&CarromOnline.onAimCancel)CarromOnline.onAimCancel();
    if(r&&r.p>=MINP)GS.fire(r.ux,r.uy,r.p);
  }
  ['pointerdown','pointermove','keydown'].forEach(function(t){match.addEventListener(t,function(e){if(pid!==null&&e.target.closest&&e.target.closest('.sbar')){e.stopPropagation();e.preventDefault();}},true);});
  board.addEventListener('lostpointercapture',function(e){if(e.pointerId===pid)stop();});window.addEventListener('blur',stop);
  board.addEventListener('pointerup',up);board.addEventListener('pointercancel',up);
  new MutationObserver(function(){if(!match.classList.contains('on'))stop();}).observe(match,{attributes:true,attributeFilter:['class']});
  window.GameAimUI={demo:function(px,py){if(pid!==null)return;var c=strikerC();sx=c.x;sy=c.y;if(!dm){dm=true;svg.classList.add('on');}svg.style.display='block';draw(px,py);C.style.display=A.getAttribute('d')?'block':'none';},demoStop:function(){if(dm){dm=false;if(pid===null)stop();}},tune:{get:function(k){return {R:R,DEAD:DEAD,CURVE_P:CURVE_P}[k];},set:function(k,v){if(k==='R')R=v;if(k==='DEAD')DEAD=v;if(k==='CURVE_P')CURVE_P=v;}}};
})();

/* === #42 perf-js (L3062) === */

/* =====================================================================
   PERFORMANCE (separate module)
   - While a match is open the home and login screens are switched off (body.in-match).
   - GamePerf.preload() runs inside the loading screen: it decodes the pictures used by
     the style sheets and draws the match screen once, so the first match opens smoothly.
   ===================================================================== */
(function(){
  var match=document.getElementById('offMatch'),tm=0;
  new MutationObserver(function(){
    var on=match.classList.contains('on');
    clearTimeout(tm);
    if(on)tm=setTimeout(function(){document.body.classList.add('in-match');},80);   // after the match has faded in
    else document.body.classList.remove('in-match');
  }).observe(match,{attributes:true,attributeFilter:['class']});

  function frames(n){return new Promise(function(ok){(function f(){if(n--<=0)ok();else requestAnimationFrame(f);})();});}
  function pictures(){
    var list=[],seen={},re=/url\(\s*["']?(data:image\/[^"')]+)["']?\s*\)/g;
    function add(u){if(u&&!seen[u]){seen[u]=1;list.push(u);}}
    function scan(text){var m;re.lastIndex=0;while((m=re.exec(text)))add(m[1]);}
    [
      '/assets/game/banner-home.webp',
      '/assets/game/playmenu-disc.webp',
      '/assets/game/playmenu-carrom.webp',
      '/assets/game/playmenu-free.webp',
      '/assets/game/playmenu-clean-1.webp',
      '/assets/game/playmenu-clean-2.webp',
      '/assets/game/playmenu-clean-3.webp',
      '/assets/game/home-logo.webp',
      '/assets/game/mode-disc.webp',
      '/assets/game/mode-carrom.webp',
      '/assets/game/mode-freestyle.webp',
      '/assets/game/hx-rewards.webp',
      '/assets/game/hx-lucky.webp',
      '/assets/game/hx-leader.webp',
      '/assets/game/hx-gift.webp',
      '/assets/game/coin-black.webp',
      '/assets/game/coin-white.webp',
      '/assets/game/coin-queen.webp',
      '/assets/game/striker-blaze.webp',
      '/assets/game/board-classic.webp',
      '/assets/game/tut-hand.webp'
    ].forEach(add);
    [].forEach.call(document.querySelectorAll('script[type="text/plain"]'),function(e){
      var t=e.textContent.trim();if(t.indexOf('data:image/')===0||t.indexOf('/assets/game/')===0)add(t);});
    return list;
  }
  function loadAndDecode(url,keep){
    return new Promise(function(ok){
      var im=new Image(),retried=false;
      im.onload=function(){
        keep[url]=im;
        if(im.decode)im.decode().then(ok,ok);else ok();
      };
      im.onerror=function(){
        if(!retried){
          retried=true;
          im.src=url+(url.indexOf('?')>=0?'&':'?')+'r=1_'+Date.now();
          return;
        }
        ok();
      };
      im.src=url;
    });
  }
  var done=null;
  function preload(){
    if(done)return done;
    var GC=window.GameCache||{},keep=GC.images||(GC.images={});
    done=(async function(){
      var list=pictures();
      for(var i=0;i<list.length;i+=6){
        await Promise.all(list.slice(i,i+6).map(function(u){return loadAndDecode(u,keep);}));
      }
      if(!match.classList.contains('on')){     // draw the match screen once, practically invisible
        var old=match.getAttribute('style');
        match.style.cssText+=';visibility:visible;opacity:.011;pointer-events:none;transition:none';
        if(window.GameStriker&&GameStriker.preload)GameStriker.preload();
        await frames(2);
        if(old===null)match.removeAttribute('style');else match.setAttribute('style',old);
      }
    })();
    return done;
  }
  window.GamePerf={preload:preload};
})();

/* === #44 tune-js (L3143) === */

/* =====================================================================
   PHYSICS LAB (separate module). Adds a "Physics Lab" block to Settings:
   one number box per physics value. A change works at once and is kept on the phone
   (localStorage 'carrom_physics_tune_v1'). Only the values that differ from the
   defaults are stored.  "Copy values" gives the full list to send for making permanent.
   Hooks used:  GameStriker.tune.get/set (striker + pocket values)
                GamePieces.config           (coin values; masses are pushed into each coin)
   ===================================================================== */
(function(){
  var sc=document.querySelector('#settingsPage .st-sc');
  if(!sc)return;
  var GS=window.GameStriker&&window.GameStriker.tune,GP=window.GamePieces,cfg=GP&&GP.config;
  var KEY='carrom_physics_tune_v1';
  function S(k){return GS&&GS.has(k)?{get:function(){return GS.get(k);},set:function(v){GS.set(k,v);}}:null;}
  function syncMass(){if(GP&&GP.coins)GP.coins.forEach(function(c){c.m=c.kind==='queen'?cfg.massQueen:cfg.massCoin;});}
  function syncSize(){if(GP&&GP.coins)GP.coins.forEach(function(c){c.r=c.kind==='queen'?cfg.queenR:cfg.coinR;c.el.style.width=(c.r*200)+'%';});}   // coins stay centred (translate -50%)
  function C(k){return cfg&&k in cfg?{get:function(){return cfg[k];},set:function(v){cfg[k]=v;if(k==='massCoin'||k==='massQueen')syncMass();if(k==='coinR'||k==='queenR')syncSize();}}:null;}

  var G1='স্ট্রাইকার: গতি ও পিছলানো',G2='গুটি: পিছলানো ও থামা',G3='ভারী-হালকা ও ধাক্কা',G4='পকেট',G5='সাইজ (বোর্ডের চওড়ার ভগ্নাংশ)';
  var LIST=[
   ['s.VMIN',G1,'সর্বনিম্ন গতি (VMIN)','পাওয়ার ০% এ ছোড়ার গতি',0,5,S('VMIN')],
   ['s.VMAX',G1,'সর্বোচ্চ গতি (VMAX)','পাওয়ার ১০০% এ গতি। বাড়ালে আরও জোরে ও দূরে যায়',.1,30,S('VMAX')],
   ['s.CURVE',G1,'পাওয়ার কার্ভ (CURVE)','১ = টানের সমান হারে গতি। বাড়ালে কম টানে ধীর, বেশি টানে হঠাৎ জোর',.2,6,S('CURVE')],
   ['s.FRIC',G1,'পিছলানো / ড্র্যাগ (FRIC)','কমালে বেশি পিছলে দূরে যায়, বাড়ালে তাড়াতাড়ি থামে',0,10,S('FRIC')],
   ['s.DECEL',G1,'ঘর্ষণ (DECEL)','কমালে ধীর গতিতেও অনেকক্ষণ গড়ায়, বাড়ালে শেষে হঠাৎ থামে',0,5,S('DECEL')],
   ['s.REST',G1,'দেয়ালে বাউন্স (REST)','০ = দেয়ালে আটকে যায়, ১ = পুরো গতি নিয়ে ফেরে',0,1,S('REST')],
   ['s.STOP',G1,'থামার গতি (STOP)','এর নিচে নামলে স্ট্রাইকার থেমে যায়',.001,1,S('STOP')],
   ['s.SLOW',G1,'স্ক্রিনে স্লো-মো (SLOW)','জোরে গতির সময় দৃশ্য ধীর দেখায় (দূরত্ব বদলায় না)। ০ = বন্ধ',0,3,S('SLOW')],
   ['c.drag',G2,'পিছলানো / ড্র্যাগ (drag)','কমালে গুটি বেশি পিছলে দূরে যায়',0,10,C('drag')],
   ['c.friction',G2,'ঘর্ষণ (friction)','কমালে ধীর গতিতেও গুটি অনেকক্ষণ গড়ায়',0,5,C('friction')],
   ['c.stop',G2,'থামার গতি (stop)','এর নিচে নামলে গুটি থেমে যায়',.001,1,C('stop')],
   ['c.massStriker',G3,'স্ট্রাইকারের ভর (massStriker)','বাড়ালে স্ট্রাইকার ভারী, গুটিকে বেশি জোরে ঠেলে',.1,200,C('massStriker')],
   ['c.massCoin',G3,'গুটির ভর (massCoin)','বাড়ালে গুটি ভারী, ধাক্কায় কম নড়ে',.1,200,C('massCoin')],
   ['c.massQueen',G3,'রানির ভর (massQueen)','বাড়ালে রানি ভারী হয়',.1,200,C('massQueen')],
   ['c.eStriker',G3,'স্ট্রাইকার–গুটি বাউন্স (eStriker)','০ = ধাক্কায় লেগে যায়, ১ = পুরো ঠেলা',0,1,C('eStriker')],
   ['c.eCoin',G3,'গুটি–গুটি বাউন্স (eCoin)','গুটিতে গুটির ধাক্কার ছিটকানো',0,1,C('eCoin')],
   ['c.eRail',G3,'গুটির দেয়ালে বাউন্স (eRail)','০ = দেয়ালে আটকায়, ১ = পুরো গতি নিয়ে ফেরে',0,1,C('eRail')],
   ['c.collFriction',G3,'ছোঁয়ায় পাশের ঘর্ষণ (collFriction)','ধাক্কার সময় দুই গুটির মাঝের ঘষা',0,1,C('collFriction')],
   ['c.restV',G3,'নরম ছোঁয়ার সীমা (restV)','এর চেয়ে ধীর ছোঁয়ায় বাউন্স হয় না',0,1,C('restV')],
   ['s.SR',G5,'স্ট্রাইকারের সাইজ (SR)','স্ট্রাইকারের ব্যাসার্ধ। বাড়ালে স্ট্রাইকার বড় হয়',.02,.08,S('SR')],
   ['c.coinR',G5,'গুটির সাইজ (coinR)','গুটির ব্যাসার্ধ। বাড়ালে গুটি বড় হয় (নতুন সাজানোয় ঠিকমতো বসে)',.015,.06,C('coinR')],
   ['c.queenR',G5,'রানির সাইজ (queenR)','রানির ব্যাসার্ধ। বাড়ালে রানি বড় হয়',.015,.06,C('queenR')],
   ['s.HOLE_R',G4,'পকেটের সাইজ (HOLE_R)','পকেটের ঢোকার এলাকার ব্যাসার্ধ। বোর্ডের ছবি বদলায় না, শুধু ঢোকার সীমা বদলায়',.02,.1,S('HOLE_R')]
  ].filter(function(a){return a[6];}).map(function(a){return {id:a[0],grp:a[1],name:a[2],sub:a[3],min:a[4],max:a[5],acc:a[6]};});
  if(!LIST.length)return;

  function fmt(v){return String(+(+v).toFixed(6));}
  function parse(s){
    s=String(s).replace(/[\u09E6-\u09EF]/g,function(d){return d.charCodeAt(0)-0x09E6;})      // Bengali digits
                .replace(/[\u0966-\u096F]/g,function(d){return d.charCodeAt(0)-0x0966;})      // Devanagari
                .replace(/[\u0660-\u0669]/g,function(d){return d.charCodeAt(0)-0x0660;})      // Arabic-Indic
                .replace(/[,\u060C\u066B]/g,'.').replace(/\s+/g,'');
    return /^-?(\d+\.?\d*|\.\d+)$/.test(s)?parseFloat(s):NaN;
  }
  var saved={};try{saved=JSON.parse(localStorage.getItem(KEY)||'{}')||{};}catch(e){saved={};}
  ['s.SR','c.coinR','c.queenR'].forEach(function(k){delete saved[k];});   // old saved sizes must not override the standard proportions
  function persist(){
    var o={};LIST.forEach(function(p){if(Math.abs(p.cur-p.def)>1e-9)o[p.id]=p.cur;});
    try{if(Object.keys(o).length)localStorage.setItem(KEY,JSON.stringify(o));else localStorage.removeItem(KEY);}catch(e){}
  }
  function apply(p,v){p.acc.set(v);p.cur=v;p.row.classList.toggle('chg',Math.abs(v-p.def)>1e-9);}

  /* ---------- build the panel ---------- */
  var wrap=document.createElement('div');wrap.className='tn-wrap';
  wrap.innerHTML='<div class="tn-body"></div>';
  var body=wrap.querySelector('.tn-body');
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
  body.appendChild(el('div','tn-note','সংখ্যা লিখলেই সঙ্গে সঙ্গে কাজ করবে ও ফোনে সেভ থাকবে। হলুদ বর্ডার = ডিফল্ট থেকে বদলানো।'));
  var lastG=null;
  LIST.forEach(function(p){
    if(p.grp!==lastG){body.appendChild(el('div','tn-grp',p.grp));lastG=p.grp;}
    p.def=p.acc.get();
    var row=el('div','tn-row'),tx=el('div','tn-tx'),ctl=el('div','tn-ctl');
    tx.appendChild(el('div','tn-nm',p.name));tx.appendChild(el('div','tn-sb',p.sub));
    tx.appendChild(el('div','tn-df','ডিফল্ট: '+fmt(p.def)+'   (সীমা '+p.min+' – '+p.max+')'));
    var inp=el('input','tn-in');inp.type='text';inp.setAttribute('inputmode','decimal');inp.setAttribute('autocomplete','off');
    inp.setAttribute('autocorrect','off');inp.setAttribute('spellcheck','false');inp.setAttribute('enterkeyhint','done');inp.setAttribute('aria-label',p.name);
    var rs=el('button','st-b bl tn-rs','\u21BA');rs.type='button';rs.setAttribute('aria-label','ডিফল্টে ফেরান');
    ctl.appendChild(inp);ctl.appendChild(rs);row.appendChild(tx);row.appendChild(ctl);body.appendChild(row);
    p.row=row;p.inp=inp;p.cur=p.def;
    inp.addEventListener('input',function(){
      var v=parse(inp.value);
      if(!isFinite(v)||v<p.min||v>p.max){row.classList.add('bad');return;}
      row.classList.remove('bad');apply(p,v);persist();
    });
    inp.addEventListener('blur',function(){row.classList.remove('bad');inp.value=fmt(p.cur);});
    inp.addEventListener('keydown',function(e){if(e.key==='Enter')inp.blur();});
    rs.addEventListener('click',function(){row.classList.remove('bad');apply(p,p.def);inp.value=fmt(p.def);persist();});
    var sv=saved[p.id];
    if(typeof sv==='number'&&isFinite(sv)&&sv>=p.min&&sv<=p.max)apply(p,sv);
    inp.value=fmt(p.cur);
  });

  var foot=el('div','tn-foot'),bAll=el('button','st-b rd','সব ডিফল্ট'),bCp=el('button','st-b gr','মান কপি করুন');
  bAll.type='button';bCp.type='button';foot.appendChild(bAll);foot.appendChild(bCp);body.appendChild(foot);
  var msg=el('div','tn-msg'),out=el('textarea','tn-out');out.readOnly=true;body.appendChild(msg);body.appendChild(out);
  function say(t){msg.textContent=t;clearTimeout(say.t);say.t=setTimeout(function(){msg.textContent='';},2600);}

  bAll.addEventListener('click',function(){
    LIST.forEach(function(p){p.row.classList.remove('bad');apply(p,p.def);p.inp.value=fmt(p.def);});
    persist();out.style.display='none';say('সব মান ডিফল্টে ফিরেছে');
  });
  function report(){
    var s='Carrom physics values\n';
    LIST.forEach(function(p){
      s+=p.id+' = '+fmt(p.cur)+(Math.abs(p.cur-p.def)>1e-9?'   <- changed (default '+fmt(p.def)+')':'')+'\n';
    });
    return s;
  }
  bCp.addEventListener('click',function(){
    var t=report(),ok=false;
    out.value=t;
    function fallback(){
      try{out.style.display='block';out.focus();out.select();ok=document.execCommand&&document.execCommand('copy');}catch(e){}
      if(ok){out.style.display='none';say('কপি হয়েছে \u2713');}
      else{out.style.display='block';say('নিচের লেখাটা সিলেক্ট করে কপি করুন');}
    }
    if(navigator.clipboard&&navigator.clipboard.writeText){
      navigator.clipboard.writeText(t).then(function(){out.style.display='none';say('কপি হয়েছে \u2713');},fallback);
    }else fallback();
  });

  var info=sc.querySelector('.st-rb');
  if(info)sc.insertBefore(wrap,info);else sc.appendChild(wrap);

  /* ---------- Panel Settings: 3-dot menu button opens the Settings page showing only this list ---------- */
  I18N.add('en',{mm_panel:'Panel Settings'});I18N.add('bn',{mm_panel:'প্যানেল সেটিংস'});
  I18N.add('hi',{mm_panel:'पैनल सेटिंग्स'});I18N.add('ar',{mm_panel:'إعدادات اللوحة'});
  var spg=document.getElementById('settingsPage'),pnb=document.getElementById('mmPanel');
  var ttl=el('div','st-title','Panel Settings');ttl.id='pnTitle';ttl.setAttribute('data-i','mm_panel');sc.parentNode.insertBefore(ttl,sc);
  I18N.refresh();
  if(pnb)pnb.addEventListener('click',function(){
    var sh=document.getElementById('mmShade');if(sh)sh.click();      // close the 3-dot menu
    spg.classList.add('pnl','over','inm','on');spg.setAttribute('aria-hidden','false');sc.scrollTop=0;
  });
  new MutationObserver(function(){      // back button closes the page -> return it to normal Settings after the fade
    if(!spg.classList.contains('on'))setTimeout(function(){if(!spg.classList.contains('on'))spg.classList.remove('pnl');},320);
  }).observe(spg,{attributes:true,attributeFilter:['class']});
  window.GameTune={list:LIST,report:report};
})();

/* === #47 freestyle-original-design (L3342) === */

(function(){
const data=[["PARIS", "Stage", "#df780c", "400", "200", 6, "arch"], ["DELHI", "Lounge", "#ac168e", "1,000", "500", 9, "lotus"], ["LONDON", "Park", "#086cc9", "5,000", "2,600", 9, "bridge"], ["ISTANBUL", "Bazaar", "#b32050", "10,000", "5,500", 9, "mosque"], ["DUBAI", "Skybar", "#00b9a6", "20,000", "11,000", 12, "tower"], ["MUMBAI", "Arena", "#8516b8", "100k", "55,000", 9, "palace"], ["CAIRO", "Gallery", "#008d70", "250k", "140k", 12, "pyramid"], ["NEW YORK", "Square", "#d63028", "500k", "280k", 12, "bridge"], ["SINGAPORE", "Plaza", "#293ab0", "1M", "580k", 9, "marina"]];
const ftLang={
 en:{title:"Freestyle",carromTitle:"Carrom",carromMode:"Carrom",discTitle:"Disc Pool",discMode:"Disc Pool",place:["Stage","Lounge","Park","Bazaar","Skybar","Arena","Gallery","Square","Plaza"],rewards:"Rewards",entry:"Entry fee:",rules:"Rules:",pieces:"pieces",mode:"Freestyle",coins:"coins",ok:"OK",info:"Rewards: {reward} coins and 1 token. Entry fee: {fee} coins. Rules: {count} pieces {mode}.",notReady:"Freestyle match is not available yet. No coins were deducted."},
 bn:{title:"ফ্রিস্টাইল",carromTitle:"ক্যারম",carromMode:"ক্যারম",discTitle:"ডিস্ক পুল",discMode:"ডিস্ক পুল",place:["স্টেজ","লাউঞ্জ","পার্ক","বাজার","স্কাইবার","এরিনা","গ্যালারি","স্কয়ার","প্লাজা"],rewards:"পুরস্কার",entry:"এন্ট্রি ফি:",rules:"নিয়ম:",pieces:"টি গুটি",mode:"ফ্রিস্টাইল",coins:"কয়েন",ok:"ঠিক আছে",info:"পুরস্কার: {reward} কয়েন ও ১টি টোকেন। এন্ট্রি ফি: {fee} কয়েন। নিয়ম: {count} টি গুটি, {mode}।",notReady:"ফ্রিস্টাইল ম্যাচ এখনো চালু হয়নি। কোনো কয়েন কাটা হয়নি।"},
 hi:{title:"फ्रीस्टाइल",carromTitle:"कैरम",carromMode:"कैरम",discTitle:"डिस्क पूल",discMode:"डिस्क पूल",place:["स्टेज","लाउंज","पार्क","बाज़ार","स्काईबार","अरीना","गैलरी","स्क्वायर","प्लाज़ा"],rewards:"इनाम",entry:"प्रवेश शुल्क:",rules:"नियम:",pieces:"गोटियाँ",mode:"फ्रीस्टाइल",coins:"सिक्के",ok:"ठीक है",info:"इनाम: {reward} सिक्के और 1 टोकन। प्रवेश शुल्क: {fee} सिक्के। नियम: {count} गोटियाँ, {mode}।",notReady:"फ्रीस्टाइल मैच अभी उपलब्ध नहीं है। कोई सिक्का नहीं काटा गया।"},
 ar:{title:"فري ستايل",carromTitle:"كاروم",carromMode:"كاروم",discTitle:"ديسك بول",discMode:"ديسك بول",place:["المرحلة","الصالة","الحديقة","البازار","سكاي بار","الساحة","المعرض","الميدان","الساحة"],rewards:"المكافآت",entry:"رسوم الدخول:",rules:"القواعد:",pieces:"قطع",mode:"فري ستايل",coins:"عملات",ok:"حسنًا",info:"المكافآت: {reward} عملة ورمز واحد. رسوم الدخول: {fee} عملة. القواعد: {count} قطع، {mode}.",notReady:"مباراة فري ستايل غير متاحة بعد. لم يتم خصم أي عملات."}
};
var currentTableMode="freestyle";
function ftRenderLanguage(){
 const lang=(window.I18N&&I18N.get())||"en",L=ftLang[lang]||ftLang.en;
 const modeLabel=currentTableMode==="carrom"?L.carromMode:(currentTableMode==="disc"?L.discMode:L.mode);
 const title=el.querySelector(".ft-title");if(title){const k=currentTableMode==="carrom"?"carrom":(currentTableMode==="disc"?"disc":"free"),nm=(currentTableMode==="carrom"?L.carromTitle:(currentTableMode==="disc"?L.discTitle:L.title)),ic=(document.getElementById("ftmode-img-"+k)||{}).textContent;title.innerHTML='<img class="ft-ico" alt="" draggable="false" src="'+(ic||"").trim()+'"><span class="ft-name"></span>';title.querySelector(".ft-name").textContent=nm;}
 cards.forEach((c,i)=>{
  const place=c.querySelector(".ft-place");if(place)place.textContent=L.place[i];
  const ribbon=c.querySelector(".ft-ribbon");if(ribbon)ribbon.textContent=L.rewards;
  const fee=c.querySelector(".ft-fee");if(fee)fee.innerHTML=L.entry+" "+data[i][4]+" <img class=\"ft-currency-icon\" alt=\"\" src=\""+coinIconSrc+"\">";
  const rules=c.querySelector(".ft-rules");
  if(rules){const info=rules.querySelector(".ft-info");rules.textContent=L.rules+" "+data[i][5]+" "+L.pieces+" ";const em=document.createElement("em");em.textContent=modeLabel;rules.appendChild(em);if(info)rules.appendChild(info);}
 });
 const ok=dlg.querySelector(".ft-box button");if(ok)ok.textContent=L.ok;
}
function ftDialogText(template,values){return template.replace(/\{(\w+)\}/g,(_,k)=>values[k]??"");}

const shapes={
 arch:'<path d="M49 100V35h102v65h-24V75a27 27 0 0 0-54 0v25z" fill="#d7c6a2" stroke="#8e7559" stroke-width="4"/><path d="M43 34h114v-9H43zM55 44h90M55 52h90M54 30h92" fill="none" stroke="#f7e6c5" stroke-width="5"/><path d="M59 62h12m58 0h12M59 83h12m58 0h12" stroke="#a18868" stroke-width="5"/>',
 lotus:'<path d="M100 9C83 30 77 54 100 82 123 54 117 30 100 9Z" fill="#48ddf1" stroke="#9ef8ff" stroke-width="3"/><path d="M61 24Q57 64 92 82 94 49 61 24M139 24q4 40-31 58-2-33 31-58" fill="#20a9d3" stroke="#9ef8ff" stroke-width="3"/><path d="M42 49Q47 84 100 90q53-6 58-41-26 5-58 31-32-26-58-31" fill="#057bac" stroke="#83efff" stroke-width="3"/>',
 bridge:'<path d="M20 88h160M36 88V41h26v47M138 88V41h26v47" stroke="#d6a855" stroke-width="7" fill="#8c7060"/><path d="M49 11l-13 30h26zM151 11l-13 30h26z" fill="#536987"/><path d="M49 33Q100 105 151 33M49 45Q100 100 151 45" fill="none" stroke="#efcf8f" stroke-width="3"/>',
 mosque:'<path d="M38 89V51h124v38z" fill="#dba773"/><path d="M65 51Q100 0 135 51z" fill="#4b9fb6" stroke="#a5d9db" stroke-width="3"/><path d="M25 90V30m150 60V30M21 33l4-22 4 22m142 0 4-22 4 22" stroke="#edc78d" stroke-width="5"/><path d="M74 88V69a8 8 0 0116 0v19m20 0V69a8 8 0 0116 0v19" fill="#836452"/>',
 tower:'<path d="M88 92V43h24v49M93 43V29h14v14M98 29V5h4v24" fill="#c3ddec" stroke="#6ba1b4" stroke-width="3"/><path d="M45 92V58h26v34m58 0V50h24v42" fill="#8cb9c9" stroke="#4c879a" stroke-width="3"/><path d="M91 53h18M91 64h18M91 75h18" stroke="#fff" stroke-width="2"/>',
 palace:'<path d="M34 94V49h132v45zM50 49V30h20v19m60 0V30h20v19M82 49V19h36v30" fill="#ca9fe0" stroke="#6a398b" stroke-width="3"/><path d="M50 30l10-14 10 14m12-11 18-15 18 15m12 11 10-14 10 14" fill="#7857ad"/><path d="M43 65h113M43 75h113" stroke="#ffd169" stroke-width="4"/>',
 pyramid:'<path d="M15 95L72 28l54 67z" fill="#e6b262" stroke="#a66e34" stroke-width="3"/><path d="M72 28v67h54z" fill="#be8140"/><path d="M94 95l38-47 48 47z" fill="#d89b4a" stroke="#a66e34" stroke-width="3"/><path d="M132 48v47h48z" fill="#b77534"/>',
 marina:'<path d="M45 35h25l-4 58H49zm43 0h25l-4 58H92zm43 0h25l-4 58h-17z" fill="#8bb8c8" stroke="#4a778d" stroke-width="3"/><path d="M25 28Q100 47 175 28l-12 12H38z" fill="#93c7d3" stroke="#4c849a" stroke-width="3"/><path d="M42 25q58-15 116 0" fill="none" stroke="#77b371" stroke-width="7"/>'};
const TKN_SVG=`<svg class="tkn" viewBox="0 0 48 48" aria-hidden="true"><ellipse cx="24" cy="43" rx="15" ry="2.4" fill="#000" opacity=".3"/><polygon points="46.0,28.0 35.0,45.5 13.0,45.5 2.0,28.0 13.0,10.5 35.0,10.5" fill="#b85a08" stroke="#6a3000" stroke-width="1.4" stroke-linejoin="round"/><polygon points="46.0,24.0 35.0,41.5 13.0,41.5 2.0,24.0 13.0,6.5 35.0,6.5" fill="url(#tnGold)" stroke="#8a4a00" stroke-width="1.4" stroke-linejoin="round"/><polygon points="40.6,24.0 32.3,37.2 15.7,37.2 7.4,24.0 15.7,10.8 32.3,10.8" fill="url(#tnNavy)" stroke="#ffc83a" stroke-width="1.3" stroke-linejoin="round"/><circle cx="24" cy="24" r="9.4" fill="url(#tnCoin)" stroke="#7a4600" stroke-width="1.2"/><circle cx="24" cy="24" r="6.9" fill="none" stroke="#b8780a" stroke-width="1"/><circle cx="24" cy="24" r="3.6" fill="#ffe27a" stroke="#b8780a" stroke-width=".9"/><circle cx="23" cy="23" r="1.2" fill="#fff" opacity=".85"/><path d="M9 17.5A16 16 0 0117.500 9.500" stroke="#fff" stroke-opacity=".8" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`;
const coinIconSrc=(document.getElementById("topicons-img-coin")||{}).textContent?.trim()||"";
const PILE=[[22,24,-6],[36,26,8],[29,12,0],[8,26,-12],[50,25,12],[15,13,-8],[43,13,8],[22,2,-6],[36,1,8],[29,-2,0]],PS=19;   // coin positions (x,y,rotation): the first table shows 2 coins, each next table 1 more (last table = 10)
const pileHTML=(i)=>{const n=Math.min(PILE.length,2+(i||0)),c=PILE.slice(0,n);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;c.forEach(p=>{x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]+PS);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1]+PS)});
 const dx=(64-(x1-x0))/2-x0,dy=(46-(y1-y0))/2-y0;
 return '<div class="ft-pile">'+c.map(p=>'<img alt="" draggable="false" src="'+coinIconSrc+'" style="left:'+(p[0]+dx).toFixed(1)+'px;top:'+(p[1]+dy).toFixed(1)+'px;width:'+PS+'px;height:'+PS+'px;transform:rotate('+p[2]+'deg)">').join('')+'</div>';};
const el=document.getElementById('ft'),stage=document.getElementById('ftStage'),holder=document.getElementById('ftCards'),dlg=el.querySelector('.ft-dialog');let current=0,start=null,moved=false;
function dialog(title,text){dlg.querySelector('h2').textContent=title;dlg.querySelector('p').textContent=text;dlg.classList.add('on')}
const cards=data.map((t,i)=>{let c=document.createElement('div');c.className='ft-card';c.style.setProperty('--color',t[2]);c.setAttribute('role','button');c.tabIndex=0;c.setAttribute('aria-label',t[0]+' '+t[1]);c.innerHTML='<div class="ft-mark"><svg viewBox="0 0 200 105" aria-hidden="true">'+shapes[t[6]]+'</svg></div><div class="ft-logo"><span class="ft-city">'+t[0]+'</span><span class="ft-place">'+t[1]+'</span></div><div class="ft-ribbon">Rewards</div><div class="ft-rewards"><div><span class="ft-icon">'+pileHTML(i)+'</span><b>'+t[3]+'</b></div><div><span class="ft-icon">'+TKN_SVG+'</span><b>1</b></div></div><div class="ft-fee">Entry fee: '+t[4]+' <img class="ft-currency-icon" alt="" src="'+coinIconSrc+'"></div><div class="ft-rules">Rules: '+t[5]+' pieces <em>Freestyle</em><button class="ft-info" aria-label="Table information">i</button></div>';c.querySelector('button').onclick=e=>{e.stopPropagation();let L=ftLang[(window.I18N&&I18N.get())||"en"]||ftLang.en;dialog(t[0]+' '+L.place[i],ftDialogText(L.info,{reward:t[3],fee:t[4],count:t[5],mode:(currentTableMode==="carrom"?L.carromMode:(currentTableMode==="disc"?L.discMode:L.mode))}))};c.onclick=()=>{if(moved)return;if(i!==current)go(i);else if(window.CarromOnline&&CarromOnline.openModeChooser){CarromOnline.openModeChooser(currentTableMode,i,data[i]);}else{let L=ftLang[(window.I18N&&I18N.get())||"en"]||ftLang.en;dialog(t[0]+' '+L.place[i],L.notReady)}};c.onkeydown=e=>{if(e.key==='Enter')c.click()};holder.appendChild(c);return c});
document.addEventListener('langchange',ftRenderLanguage);ftRenderLanguage();
var dragX=0,dragging=false,stW=0,raf=0;
function layout(){const w=stW||(stW=stage.clientWidth||360),k=Math.min(1,Math.abs(dragX)/(w*.83));
 for(let i=0;i<cards.length;i++){const c=cards[i],d=i-current;
  if(Math.abs(d)>2){if(c._h!==1){c.style.visibility='hidden';c._h=1}continue}
  if(c._h===1){c.style.visibility='';c._h=0}
  const p=d*w*.83+dragX,sc=Math.max(.8,1-.2*Math.min(1,Math.abs(p)/(w*.83)));
  c.style.transform='translate3d('+p.toFixed(1)+'px,0,0) translate(-50%,-50%) scale('+sc.toFixed(3)+')';}}
function render(){stW=stage.clientWidth||stW;dragX=0;cards.forEach((c,i)=>{const d=i-current;c.style.opacity=Math.abs(d)>1?'0':'1';c.style.zIndex=10-Math.abs(d);c.style.pointerEvents=Math.abs(d)>1?'none':'auto'});layout();el.querySelector('.ft-prev').style.visibility=current?'visible':'hidden';el.querySelector('.ft-next').style.visibility=current===data.length-1?'hidden':'visible'}
function resetSwipeState(){swipePointer=null;moved=false;locked=0;dragging=false;dragX=0;vel=0;if(raf){cancelAnimationFrame(raf);raf=0}}
function go(i){resetSwipeState();suppressSwipeClickUntil=0;cards.forEach(c=>c.style.transition='transform .11s cubic-bezier(.2,.9,.3,1),opacity .1s');current=Math.max(0,Math.min(data.length-1,i));render()}
const prevBtn=el.querySelector('.ft-prev'),nextBtn=el.querySelector('.ft-next');
prevBtn.type='button';nextBtn.type='button';
prevBtn.onclick=e=>{if(e)e.stopPropagation();go(current-1)};
nextBtn.onclick=e=>{if(e)e.stopPropagation();go(current+1)};
el.querySelector('.ft-back').onclick=()=>{resetSwipeState();el.classList.remove('open');el.setAttribute('aria-hidden','true')};dlg.querySelector('.ft-box button:not(.ft-close)').onclick=()=>dlg.classList.remove('on');dlg.querySelector('.ft-close').onclick=()=>dlg.classList.remove('on');let swipePointer=null,swipeX=0,swipeY=0,suppressSwipeClickUntil=0;
var lastX=0,lastT=0,vel=0,locked=0;
function frame(){raf=0;layout()}
stage.addEventListener('pointerdown',e=>{
  if(e.pointerType==='mouse'&&e.button!==0)return;
  if(e.target.closest&&e.target.closest('button,.ft-arrow,.ft-info,.ft-back,.ft-dialog'))return;
  swipePointer=e.pointerId;swipeX=lastX=e.clientX;swipeY=e.clientY;lastT=e.timeStamp;vel=0;moved=false;locked=0;dragging=false;dragX=0;stW=stage.clientWidth||stW;
},{passive:true});
stage.addEventListener('pointermove',e=>{
  if(e.pointerId!==swipePointer)return;
  const dx=e.clientX-swipeX,dy=e.clientY-swipeY;
  if(!locked){
    if(Math.abs(dx)>4&&Math.abs(dx)>=Math.abs(dy)*.65){
      locked=1;dragging=true;
      try{stage.setPointerCapture(e.pointerId)}catch(_){}
      cards.forEach(c=>c.style.transition='none');
    }else if(Math.abs(dy)>22&&Math.abs(dy)>Math.abs(dx)*2.2){
      swipePointer=null;return;
    }
  }
  if(!locked)return;
  if(e.cancelable)e.preventDefault();
  const dt=e.timeStamp-lastT;if(dt>0){vel=.65*vel+.35*((e.clientX-lastX)/dt);}lastX=e.clientX;lastT=e.timeStamp;
  let x=dx;if((current===0&&x>0)||(current===data.length-1&&x<0))x*=.35;
  dragX=x;if(!raf)raf=requestAnimationFrame(frame);
},{passive:false});
function finishSwipe(e){
  if(e.pointerId!==swipePointer)return;
  const wasLocked=locked,dx=dragX,v=vel;
  swipePointer=null;locked=0;dragging=false;
  if(!wasLocked&&Math.abs(dx)<6){dragX=0;return;}
  if(e.type==='pointercancel'&&Math.abs(dx)<8&&Math.abs(v)<.08){dragX=0;cards.forEach(c=>c.style.transition='transform .11s cubic-bezier(.2,.9,.3,1),opacity .1s');render();return;}
  const w=stW||360;let t=current;
  const fast=Math.abs(v)>.85||Math.abs(dx)>w*.48;
  const step=fast?2:1;
  if(dx<-w*.04||v<-.10)t=current+step;else if(dx>w*.04||v>.10)t=current-step;
  moved=true;suppressSwipeClickUntil=Date.now()+140;
  cards.forEach(c=>c.style.transition='transform .11s cubic-bezier(.2,.9,.3,1),opacity .1s');
  if(raf){cancelAnimationFrame(raf);raf=0}
  current=Math.max(0,Math.min(data.length-1,t));render();
}
stage.addEventListener('pointerup',finishSwipe);
stage.addEventListener('pointercancel',finishSwipe);
stage.addEventListener('lostpointercapture',finishSwipe);
stage.addEventListener('click',e=>{
  if(e.target&&e.target.closest&&e.target.closest('.ft-arrow,.ft-info,.ft-back,.ft-dialog'))return;
  if(Date.now()<suppressSwipeClickUntil){e.preventDefault();e.stopImmediatePropagation();}
},true);
window.addEventListener('resize',()=>{stW=0;render()});
window.TableSelect={open:(mode)=>{
  currentTableMode=(mode==="carrom"?"carrom":(mode==="disc"?"disc":"freestyle"));
  ftRenderLanguage();
  resetSwipeState();suppressSwipeClickUntil=0;
  current=0;
  /* Use the exact home-screen currency bar, but omit the profile/settings side. */
  let top=el.querySelector('.ft-home-top');
  if(!top){
    const homeTop=document.querySelector('#home .h-top');
    if(homeTop){
      top=homeTop.cloneNode(true);
      top.className='h-top ft-home-top';
      const left=top.querySelector('.rf-left');if(left)left.remove();
      top.querySelectorAll('[id]').forEach(n=>{
        if(n.id==='hGemIcon')n.classList.add('ft-gem-icon');
        if(n.id==='hCoinIcon')n.classList.add('ft-coin-icon');
        n.removeAttribute('id');
      });
      top.querySelectorAll('.rf-plus').forEach(n=>n.remove());
      el.querySelector('.ft-top').replaceWith(top);
    }
  }
  let h=window.GameHome&&window.GameHome.data;
  if(h&&top){
    const pills=top.querySelectorAll('.rf-pill b');
    if(pills[0])pills[0].textContent=Number(h.gems||0).toLocaleString('en-US');
    if(pills[1])pills[1].textContent=Number(h.coins||0).toLocaleString('en-US');
  }
  el.classList.add('open');el.setAttribute('aria-hidden','false');render()
},tiers:data};
})();

/* === #49 custom-click-sound-js (L3470) === */

(function(){
  // The previous background music track and player have been removed.
  window.GameMusic={refresh:function(){},preload:function(){return Promise.resolve();},setMatch:function(){},state:function(){return {playing:false,removed:true};}};
  var SOUND='/assets/game/click-sound.mp3';
  var clickAudio=new Audio(SOUND);clickAudio.preload='auto';clickAudio.volume=0.85;
  var lastPlay=0;
  function soundEnabled(){
    try{var cfg=JSON.parse(localStorage.getItem('horizonarena_settings')||'{}');return cfg.sound!==false;}
    catch(e){return true;}
  }
  function playClick(){
    if(!soundEnabled())return;
    var now=Date.now();if(now-lastPlay<35)return;lastPlay=now;
    try{clickAudio.pause();clickAudio.currentTime=0;var p=clickAudio.play();if(p&&p.catch)p.catch(function(){});}catch(e){}
  }
  // Play only for actual controls/options, not for taps on the carrom board surface.
  var selector='button,a,[role="button"],[role="switch"],input,select,label,[onclick],[data-nav],[data-tab],[data-pw],.pf-it,.ft-card,.lang-opt,.h-play,.h-chest,.eq-tab,.pe,.st-bk';
  document.addEventListener('click',function(e){
    var t=e.target&&e.target.closest?e.target.closest(selector):null;
    if(!t)return;
    if(t.id==='stSnd'&&!soundEnabled())return;
    playClick();
  },true);
  window.GameClickSound={play:playClick,audio:clickAudio};
})();

/* === #50 striker-trail-fx-js === */
(function(){
  var match=document.getElementById('offMatch'),board=document.getElementById('omBoard'),st=document.getElementById('bStriker');
  if(!match||!board||!st)return;

  var canvas=document.createElement('canvas');
  canvas.id='trailCanvas';
  canvas.setAttribute('aria-hidden','true');
  board.insertBefore(canvas,st);
  var ctx=canvas.getContext('2d');
  if(!ctx)return;

  var SR=0.046;
  var boardW=0,boardH=0,dpr=1;
  var segments=[],curSeg=null,particles=[],raf=0,lastFrameT=0;

  function resize(){
    var w=board.clientWidth||0,h=board.clientHeight||w;
    if(!w||!h)return;
    var ndpr=Math.min(window.devicePixelRatio||1,2);
    var pw=Math.max(1,Math.round(w*ndpr)),ph=Math.max(1,Math.round(h*ndpr));
    if(canvas.width!==pw||canvas.height!==ph||dpr!==ndpr){
      canvas.width=pw;canvas.height=ph;boardW=w;boardH=h;dpr=ndpr;
    }else{boardW=w;boardH=h;}
  }
  resize();
  window.addEventListener('resize',resize);
  if(window.ResizeObserver)new ResizeObserver(resize).observe(board);

  function getTheme(){
    var idx=1;
    try{
      if(window.GameProfile&&typeof GameProfile.trail==='function')idx=GameProfile.trail();
    }catch(_){}
    if(!idx)return null;
    if(window.GameTrails&&typeof GameTrails.get==='function')return GameTrails.get(idx);
    return {id:'frost',core:'#ffffff',inner:'#b6f5ff',mid:'#28a8ff',outer:'#1c54eb',fade:'rgba(130,96,255,0)',stars:['#ffffff','#aaf0ff','#ffe8a8'],orbs:['#b8f4ff','#4bb8ff','#9882ff']};
  }

  function hexToRgba(hex,a){
    if(!hex||hex[0]!=='#')return 'rgba(180,240,255,'+a+')';
    var h=hex.slice(1);
    if(h.length===3)h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2];
    var n=parseInt(h,16);
    return 'rgba('+((n>>16)&255)+','+((n>>8)&255)+','+(n&255)+','+a+')';
  }

  function wake(){
    if(!raf&&match.classList.contains('on')){
      lastFrameT=performance.now();
      raf=requestAnimationFrame(render);
    }
  }

  function clear(){
    segments.length=0;particles.length=0;curSeg=null;
    if(raf){cancelAnimationFrame(raf);raf=0;}
    if(ctx&&canvas.width&&canvas.height){
      ctx.setTransform(1,0,0,1,0,0);
      ctx.clearRect(0,0,canvas.width,canvas.height);
    }
  }

  function cut(){curSeg=null;}

  function spawnParticles(x,y,ux,uy,count,spread,speedScale,sizeScale,theme){
    if(!theme||particles.length>110)return;
    var now=performance.now();
    var bx=ux||0,by=uy||0,px=-by,py=bx;
    for(var i=0;i<count;i++){
      if(particles.length>=115)break;
      var isStar=Math.random()<0.62;
      var lat=(Math.random()-0.5)*2*spread;
      var back=(0.15+Math.random()*0.95)*spread*0.5;
      var vx=(-bx*(0.05+Math.random()*0.18)+px*(Math.random()-0.5)*0.14)*speedScale;
      var vy=(-by*(0.05+Math.random()*0.18)+py*(Math.random()-0.5)*0.14)*speedScale;
      var pool=isStar?theme.stars:theme.orbs;
      var col=pool[Math.floor(Math.random()*pool.length)]||'#ffffff';
      particles.push({
        type:isStar?'star':'orb',
        x:x-bx*back+px*lat,
        y:y-by*back+py*lat,
        vx:vx,vy:vy,
        t:now,
        life:isStar?(240+Math.random()*220):(200+Math.random()*190),
        size:(isStar?(0.0095+Math.random()*0.011):(0.0045+Math.random()*0.006))*sizeScale,
        rot:Math.random()*Math.PI,
        spin:(Math.random()-0.5)*3.4,
        col:col,
        tw:Math.random()*Math.PI*2
      });
    }
  }

  function pushNode(seg,x,y,w,alpha,now){
    seg.pts.push({x:x,y:y,t:now,w:w,a:alpha});
    if(seg.pts.length>56)seg.pts.shift();
  }

  function appendPath(mode,x,y,life,maxW,alpha,spawnK,theme){
    var now=performance.now();
    if(!curSeg||curSeg.mode!==mode){
      curSeg={mode:mode,life:life,pts:[]};
      segments.push(curSeg);
      pushNode(curSeg,x,y,maxW,alpha,now);
      wake();
      return;
    }
    var pts=curSeg.pts;
    var last=pts[pts.length-1];
    if(!last){
      pushNode(curSeg,x,y,maxW,alpha,now);
      wake();
      return;
    }
    var dx=x-last.x,dy=y-last.y,dist=Math.hypot(dx,dy);
    if(dist>0.22){
      curSeg={mode:mode,life:life,pts:[]};
      segments.push(curSeg);
      pushNode(curSeg,x,y,maxW,alpha,now);
      wake();
      return;
    }
    if(dist<0.0014)return;
    var ux=dx/dist,uy=dy/dist;
    var stepLen=mode==='flight'?0.011:0.0075;
    var steps=Math.min(10,Math.max(1,Math.ceil(dist/stepLen)));
    for(var s=1;s<=steps;s++){
      var f=s/steps;
      pushNode(curSeg,last.x+dx*f,last.y+dy*f,maxW,alpha,now-(1-f)*6);
    }
    if(Math.random()<Math.min(0.95,dist*spawnK)){
      var cnt=mode==='flight'?(dist>0.035?3:2):(dist>0.02?2:1);
      spawnParticles(x,y,ux,uy,cnt,mode==='flight'?SR*0.85:SR*0.65,mode==='flight'?1.05:0.55,mode==='flight'?1.0:0.78,theme);
    }
    wake();
  }

  function startFlight(sx,sy,ux,uy){
    if(!match.classList.contains('on'))return;
    var theme=getTheme();if(!theme)return;
    resize();
    curSeg={mode:'flight',life:360,pts:[]};
    segments.push(curSeg);
    pushNode(curSeg,sx,sy,SR*1.08,1,performance.now());
    spawnParticles(sx,sy,ux||0,uy||-1,7,SR*0.95,1.2,1.08,theme);
    wake();
  }

  function moveFlight(bx,by,zoom,impacts,alpha){
    if(!match.classList.contains('on'))return;
    var theme=getTheme();if(!theme)return;
    var z=typeof zoom==='number'?zoom:1;
    var al=typeof alpha==='number'?alpha:1;
    var w=SR*1.08*Math.max(0.2,z);
    if(impacts&&impacts.length){
      for(var i=0;i<impacts.length;i++){
        var im=impacts[i];
        appendPath('flight',im.x,im.y,360,w,al,28,theme);
        if(curSeg&&curSeg.pts.length>=2){
          var p0=curSeg.pts[curSeg.pts.length-2],dx=im.x-p0.x,dy=im.y-p0.y,l=Math.hypot(dx,dy)||1;
          spawnParticles(im.x,im.y,dx/l,dy/l,im.wall?6:4,SR*0.95,1.25,1.05,theme);
        }
      }
    }
    appendPath('flight',bx,by,360,w,al,24,theme);
  }

  function endFlight(){cut();}

  function moveSlide(x,y,side,force){
    if(!match.classList.contains('on'))return;
    if(st.classList.contains('aiming')||st.classList.contains('flying'))return;
    var theme=getTheme();if(!theme)return;
    if(force&&(!curSeg||curSeg.mode!=='slide'))return;
    resize();
    var al=st.classList.contains('bad')?0.55:0.92;
    appendPath('slide',x,y,250,SR*0.86,al,22,theme);
  }

  function drawStar(c,x,y,r,rot,col,alpha){
    if(alpha<=0.01||r<=0.4)return;
    c.save();
    c.translate(x,y);
    c.rotate(rot);
    c.globalAlpha=alpha;
    c.fillStyle=col;
    var q=r*0.24;
    c.beginPath();
    c.moveTo(0,-r);
    c.quadraticCurveTo(q,-q,r,0);
    c.quadraticCurveTo(q,q,0,r);
    c.quadraticCurveTo(-q,q,-r,0);
    c.quadraticCurveTo(-q,-q,0,-r);
    c.closePath();
    c.fill();
    c.globalAlpha=alpha*0.7;
    c.fillStyle='#ffffff';
    c.beginPath();
    c.arc(0,0,r*0.22,0,Math.PI*2);
    c.fill();
    c.restore();
  }

  function buildRibbonPath(c,L,R,hx,hy,hr){
    var n=L.length;
    c.beginPath();
    c.moveTo(L[0].x,L[0].y);
    for(var i=1;i<n-1;i++){
      var mx=(L[i].x+L[i+1].x)*0.5,my=(L[i].y+L[i+1].y)*0.5;
      c.quadraticCurveTo(L[i].x,L[i].y,mx,my);
    }
    c.lineTo(L[n-1].x,L[n-1].y);
    var a0=Math.atan2(L[n-1].y-hy,L[n-1].x-hx),a1=Math.atan2(R[n-1].y-hy,R[n-1].x-hx);
    if(hr>0.5)c.arc(hx,hy,hr,a0,a1,false);
    else c.lineTo(R[n-1].x,R[n-1].y);
    for(var j=n-2;j>=1;j--){
      var mx2=(R[j].x+R[j-1].x)*0.5,my2=(R[j].y+R[j-1].y)*0.5;
      c.quadraticCurveTo(R[j].x,R[j].y,mx2,my2);
    }
    c.lineTo(R[0].x,R[0].y);
    c.closePath();
  }

  function colorMix(hexA,hexB,t){
    function rgb(hex){
      if(!hex||hex[0]!=='#')return [180,240,255];
      var h=hex.slice(1);if(h.length===3)h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2];
      var n=parseInt(h,16);return [(n>>16)&255,(n>>8)&255,n&255];
    }
    var a=rgb(hexA),b=rgb(hexB);
    return [Math.round(a[0]+(b[0]-a[0])*t),Math.round(a[1]+(b[1]-a[1])*t),Math.round(a[2]+(b[2]-a[2])*t)];
  }
  function rgbaArr(rgb,al){return 'rgba('+rgb[0]+','+rgb[1]+','+rgb[2]+','+Math.max(0,Math.min(1,al)).toFixed(3)+')';}
  function passColor(theme,pass,u,headAlpha){
    if(pass===0){
      if(u<0.32)return rgbaArr(colorMix(theme.outer,theme.outer,0),(u/0.32)*0.42*headAlpha);
      if(u<0.75)return rgbaArr(colorMix(theme.outer,theme.mid,(u-0.32)/0.43),(0.42+0.16*(u-0.32)/0.43)*headAlpha);
      return rgbaArr(colorMix(theme.mid,theme.inner,(u-0.75)/0.25),(0.58+0.10*(u-0.75)/0.25)*headAlpha);
    }
    if(pass===1){
      if(u<0.28)return rgbaArr(colorMix(theme.outer,theme.outer,0),(u/0.28)*0.52*headAlpha);
      if(u<0.70)return rgbaArr(colorMix(theme.outer,theme.mid,(u-0.28)/0.42),(0.52+0.30*(u-0.28)/0.42)*headAlpha);
      return rgbaArr(colorMix(theme.mid,theme.inner,(u-0.70)/0.30),(0.82+0.10*(u-0.70)/0.30)*headAlpha);
    }
    if(u<0.38)return rgbaArr(colorMix(theme.inner,theme.inner,0),(u/0.38)*0.48*headAlpha);
    if(u<0.78)return rgbaArr(colorMix(theme.inner,theme.core,(u-0.38)/0.40),(0.48+0.37*(u-0.38)/0.40)*headAlpha);
    return rgbaArr(colorMix(theme.core,theme.core,1),(0.85+0.13*(u-0.78)/0.22)*headAlpha);
  }

  function renderSegment(seg,now,theme,w){
    var pts=seg.pts,life=seg.life;
    while(pts.length&&now-pts[0].t>=life)pts.shift();
    var n=pts.length;
    if(n<2)return false;

    var head=pts[n-1];
    var hx=head.x*w,hy=head.y*w;
    var headAge=Math.max(0,1-(now-head.t)/life);
    var headAlpha=Math.min(1,headAge*1.25)*head.a;
    if(headAlpha<=0.01)return true;

    var spans=[],s0=0;
    for(var k=1;k<n-1;k++){
      var ax=pts[k].x-pts[k-1].x,ay=pts[k].y-pts[k-1].y,al=Math.hypot(ax,ay);
      var bx=pts[k+1].x-pts[k].x,by=pts[k+1].y-pts[k].y,bl=Math.hypot(bx,by);
      if(al>1e-5&&bl>1e-5&&((ax*bx+ay*by)/(al*bl))<0.28){
        spans.push([s0,k]);
        s0=k;
      }
    }
    spans.push([s0,n-1]);

    var scales=[1.48,0.92,0.40];
    var L=[],R=[];
    for(var pass=0;pass<3;pass++){
      var mult=scales[pass];
      ctx.globalCompositeOperation=pass===0?'source-over':'lighter';
      for(var sp=0;sp<spans.length;sp++){
        var aIdx=spans[sp][0],bIdx=spans[sp][1],m=bIdx-aIdx+1;
        if(m<2)continue;
        var sx=pts[aIdx].x*w,sy=pts[aIdx].y*w,ex=pts[bIdx].x*w,ey=pts[bIdx].y*w;
        if(Math.hypot(ex-sx,ey-sy)<0.8)continue;
        L.length=m;R.length=m;
        for(var j=0;j<m;j++){
          var idx=aIdx+j,p=pts[idx];
          var p0=pts[idx>aIdx?idx-1:idx],p1=pts[idx<bIdx?idx+1:idx];
          var dx=p1.x-p0.x,dy=p1.y-p0.y,dl=Math.hypot(dx,dy);
          var nx=dl>1e-6?-dy/dl:0,ny=dl>1e-6?dx/dl:-1;
          var u=idx/(n-1);
          var age=Math.max(0,1-(now-p.t)/life);
          var taper=Math.pow(u,0.72)*Math.pow(age,0.58);
          var hw=p.w*w*mult*taper;
          var px=p.x*w,py=p.y*w;
          L[j]={x:px+nx*hw,y:py+ny*hw};
          R[j]={x:px-nx*hw,y:py-ny*hw};
        }
        var endPt=pts[bIdx];
        var endU=bIdx/(n-1),endAge=Math.max(0,1-(now-endPt.t)/life);
        var endR=endPt.w*w*mult*Math.pow(endU,0.72)*Math.pow(endAge,0.58);
        var grad=ctx.createLinearGradient(sx,sy,ex,ey);
        grad.addColorStop(0,passColor(theme,pass,aIdx/(n-1),headAlpha));
        grad.addColorStop(0.5,passColor(theme,pass,(aIdx+bIdx)*0.5/(n-1),headAlpha));
        grad.addColorStop(1,passColor(theme,pass,endU,headAlpha));
        buildRibbonPath(ctx,L,R,ex,ey,endR);
        ctx.fillStyle=grad;
        ctx.fill();
      }
    }

    var auraR=head.w*w*1.55;
    if(auraR>1){
      ctx.globalCompositeOperation='lighter';
      var rg=ctx.createRadialGradient(hx,hy,auraR*0.1,hx,hy,auraR);
      rg.addColorStop(0,hexToRgba(theme.core,0.45*headAlpha));
      rg.addColorStop(0.45,hexToRgba(theme.mid,0.28*headAlpha));
      rg.addColorStop(1,'rgba(0,0,0,0)');
      ctx.fillStyle=rg;
      ctx.beginPath();
      ctx.arc(hx,hy,auraR,0,Math.PI*2);
      ctx.fill();
    }
    return true;
  }

  function render(now){
    raf=0;
    if(!match.classList.contains('on')){clear();return;}
    var dt=Math.min(0.05,Math.max(0.001,(now-lastFrameT)/1000));
    lastFrameT=now;

    resize();
    var w=boardW;
    if(!w){clear();return;}
    var theme=getTheme();
    if(!theme){clear();return;}

    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,w,boardH||w);

    ctx.save();
    ctx.beginPath();
    var pad=w*0.025,box=w-pad*2;
    if(ctx.roundRect)ctx.roundRect(pad,pad,box,box,w*0.036);
    else ctx.rect(pad,pad,box,box);
    ctx.clip();

    for(var i=segments.length-1;i>=0;i--){
      if(!renderSegment(segments[i],now,theme,w))segments.splice(i,1);
    }

    ctx.globalCompositeOperation='lighter';
    for(var j=particles.length-1;j>=0;j--){
      var pt=particles[j];
      var age=(now-pt.t)/pt.life;
      if(age>=1){particles.splice(j,1);continue;}
      pt.x+=pt.vx*dt;pt.y+=pt.vy*dt;
      pt.vx*=0.94;pt.vy*=0.94;
      pt.rot+=pt.spin*dt;
      var env=Math.sin(age*Math.PI);
      var a=Math.pow(env,0.68)*(0.72+0.28*Math.sin(now*0.022+pt.tw));
      var px=pt.x*w,py=pt.y*w,pr=pt.size*w*(0.55+0.6*env);
      if(pt.type==='star'){
        drawStar(ctx,px,py,pr,pt.rot,pt.col,a);
      }else{
        var og=ctx.createRadialGradient(px,py,0,px,py,pr*1.5);
        og.addColorStop(0,hexToRgba(pt.col,a));
        og.addColorStop(0.5,hexToRgba(pt.col,a*0.45));
        og.addColorStop(1,'rgba(0,0,0,0)');
        ctx.fillStyle=og;
        ctx.beginPath();
        ctx.arc(px,py,pr*1.5,0,Math.PI*2);
        ctx.fill();
      }
    }
    ctx.restore();

    if(segments.length||particles.length){
      raf=requestAnimationFrame(render);
    }
  }

  new MutationObserver(function(){
    if(!match.classList.contains('on'))clear();
  }).observe(match,{attributes:true,attributeFilter:['class']});

  window.GameTrailFX={
    startFlight:startFlight,
    moveFlight:moveFlight,
    endFlight:endFlight,
    moveSlide:moveSlide,
    cut:cut,
    clear:clear
  };
})();
