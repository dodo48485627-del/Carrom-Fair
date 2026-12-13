/* === #27 profile-js (L1537) === */

(function(){
  var $=function(i){return document.getElementById(i)};
  if(!$('hAvatar'))return;
  var DEF='/assets/game/avatar-default.jpg',SK='carrom_profile_v2',S={id:String(100000000+Math.floor(Math.random()*900000000)),name:'',created:Date.now(),xp:0,lv:1,p:0,w:0,cs:0,bs:0,coins:0,av:0,fr:0,st:0,mn:0,tr:1};
  try{var o=JSON.parse(localStorage.getItem(SK)||'null');if(o)for(var k in o)S[k]=o[k];}catch(e){}
  if(S.tr===undefined||S.tr===null)S.tr=1;
  function save(){try{localStorage.setItem(SK,JSON.stringify(S));}catch(e){}}
  function uri(s){return 'data:image/svg+xml;utf8,'+encodeURIComponent(s);}
  function hd(a,b){return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient></defs><rect width="100" height="100" fill="url(#b)"/>';}
  /* Bright, friendly cartoon portraits sized with generous safe margins for circular profile frames. */
  function person(a,b,sh,sk,ha){return uri(hd(a,b)+
    '<ellipse cx="50" cy="94" rx="39" ry="25" fill="#14204b" opacity=".22"/>'+ 
    '<path d="M12 100c2-23 15-34 38-34s36 11 38 34z" fill="'+sh+'" stroke="#26345f" stroke-width="2"/>'+ 
    '<path d="M39 62h22v15H39z" fill="'+sk+'"/>'+ 
    '<ellipse cx="29" cy="43" rx="6" ry="9" fill="'+sk+'"/><ellipse cx="71" cy="43" rx="6" ry="9" fill="'+sk+'"/>'+ 
    '<path d="M25 39c0-19 10-29 25-29s25 10 25 29v12c0 17-11 28-25 28S25 68 25 51z" fill="'+sk+'" stroke="#6b3c35" stroke-opacity=".35" stroke-width="1.5"/>'+ 
    '<path d="M23 43c-2-21 9-34 28-34 18 0 29 12 27 33-5-7-9-13-16-16-10 8-23 10-39 8z" fill="'+ha+'" stroke="#3b2850" stroke-opacity=".35" stroke-width="2"/>'+ 
    '<path d="M34 43q5-4 10 0M56 43q5-4 10 0" stroke="#442b2b" stroke-width="2.6" fill="none" stroke-linecap="round"/>'+ 
    '<ellipse cx="42" cy="49" rx="3.3" ry="4.2" fill="#fff"/><ellipse cx="58" cy="49" rx="3.3" ry="4.2" fill="#fff"/><circle cx="43" cy="50" r="1.8" fill="#20243a"/><circle cx="57" cy="50" r="1.8" fill="#20243a"/>'+ 
    '<ellipse cx="34" cy="58" rx="6" ry="3" fill="#f28b91" opacity=".45"/><ellipse cx="66" cy="58" rx="6" ry="3" fill="#f28b91" opacity=".45"/>'+ 
    '<path d="M44 64q6 6 12 0" stroke="#9b3d4d" stroke-width="2.8" fill="none" stroke-linecap="round"/></svg>');}
  function coin(a,b,f,e,r){return uri(hd(a,b)+'<circle cx="52" cy="54" r="34" fill="#000" opacity=".3"/><circle cx="50" cy="50" r="34" fill="'+f+'" stroke="'+e+'" stroke-width="3"/><circle cx="50" cy="50" r="22" fill="none" stroke="'+r+'" stroke-width="2.5"/><circle cx="50" cy="50" r="8" fill="'+r+'"/></svg>');}
  var BASE_AV=[
    '/assets/game/avatar-01.jpg',
    '/assets/game/avatar-02.jpg',
    '/assets/game/avatar-03.jpg',
    '/assets/game/avatar-04.jpg',
    '/assets/game/avatar-05.jpg',
    '/assets/game/avatar-06.jpg',
    '/assets/game/avatar-07.jpg',
    '/assets/game/avatar-08.jpg',
    '/assets/game/avatar-09.jpg',
    '/assets/game/avatar-10.jpg',
    '/assets/game/avatar-11.jpg',
    '/assets/game/avatar-12.jpg',
    '/assets/game/avatar-13.jpg',
    '/assets/game/avatar-14.jpg',
    '/assets/game/avatar-15.jpg',
    '/assets/game/avatar-16.jpg',
    '/assets/game/avatar-17.jpg',
    '/assets/game/avatar-18.jpg',
    '/assets/game/avatar-19.jpg',
    '/assets/game/avatar-20.jpg',
    '/assets/game/avatar-21.jpg',
    '/assets/game/avatar-22.jpg',
    '/assets/game/avatar-23.jpg',
    '/assets/game/avatar-24.jpg',
    '/assets/game/avatar-25.jpg',
    '/assets/game/avatar-26.jpg',
    '/assets/game/avatar-27.jpg',
    '/assets/game/avatar-28.jpg',
    '/assets/game/avatar-29.jpg',
    '/assets/game/avatar-30.jpg',
    '/assets/game/avatar-31.jpg',
    '/assets/game/avatar-32.jpg',
    '/assets/game/avatar-33.jpg',
    '/assets/game/avatar-34.jpg',
    '/assets/game/avatar-35.jpg',
    '/assets/game/avatar-36.jpg',
    '/assets/game/avatar-37.jpg',
    '/assets/game/avatar-38.jpg',
    '/assets/game/avatar-39.jpg',
    '/assets/game/avatar-40.jpg'
  ];
  function getAV(){
    var gp = window.GameGooglePhoto || (window.authState && window.authState.user && window.authState.user.photoURL) || '';
    if (!gp) {
      try { gp = localStorage.getItem('cf_google_photo') || ''; } catch (_) {}
    }
    if (gp) {
      var filtered = BASE_AV.filter(function(u){ return u !== gp; });
      return [gp].concat(filtered);
    }
    return BASE_AV;
  }
  var AV=getAV();
  var FR=['#29d8ff','#ffd13b','#2ee85a','#ff3b4e','#c46bff','#ff6fc8','#ffffff','#ff9a1f','#7a8cff','#00e0b0','#b8ff2e','#ff5fd0','#ffdf6b','#66f0ff','#ff8c42','#d7a6ff','#ff5a9e','#9cff75','#f7f7ff','#ffcf4a','#54a8ff','#f05cff'];
  var ST=[['#fff08a','#f59a14','#ffa51f','#7b2cff'],['#9fe8ff','#1b7de0','#2aa8ff','#0a4fd0'],['#b6ffb0','#1fb83a','#2ee85a','#0a7a28'],['#ffb0b8','#d81f36','#ff3b4e','#8f0014'],['#e7c4ff','#8a2be2','#c46bff','#5b14a0'],['#ffffff','#9aa3b5','#dfe6ff','#555555']];
  var MN=[['#2a2a2a','#7a7a7a'],['#f6efe0','#c9b48a'],['#e04a3a','#ffb0a8'],['#2f7be0','#a8d0ff'],['#2faa4f','#b0ffbf'],['#c98a4b','#f0c890'],['#8a2be2','#e7c4ff'],['#e0409a','#ffc0e0'],['#d99a00','#fff0a0']];
  /* POWER = the effect that turns around the striker. Index 0 = no power. */
  var PN=['none','Blade','Frost','Orbit','Bolt','Lotus','Gear','Aurora','Pearl'];
  var PC=['#0000','#35e0e8','#7fd4ff','#ff5fd8','#ffe23a','#ff7a9e','#ffa52e','#5dff8a','#e9d6ff'];
  function around(n,sh){var o='';for(var i=0;i<n;i++)o+='<g transform="rotate('+(i*360/n)+' 100 100)">'+sh+'</g>';return o;}
  function ringC(r,w,c,x){return '<circle cx="100" cy="100" r="'+r+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" '+(x||'')+'/>';}
  var DRAW=[null,
    function(c){return ringC(76,7,'#138a96')+around(10,'<path d="M92 27Q104 2 128 8Q110 14 116 30Z" fill="'+c+'" stroke="#c8ffff" stroke-width="1.5"/>');},
    function(c){return ringC(74,5,c)+around(12,'<path d="M100 3v25M100 13l-8-8M100 13l8-8M100 23l-7-6M100 23l7-6" fill="none" stroke="#eaf9ff" stroke-width="3.5" stroke-linecap="round"/>')+ringC(84,3,c,'stroke-dasharray="5 6"');},
    function(c){return ringC(75,6,c,'stroke-dasharray="150 85" stroke-linecap="round"')+ringC(88,5,'#47c8ff','stroke-dasharray="95 90" stroke-linecap="round"')+'<circle cx="188" cy="100" r="9" fill="#fff"/><circle cx="44" cy="150" r="7" fill="'+c+'"/><circle cx="62" cy="29" r="5" fill="#8ff"/>';},
    function(c){var a='',i,r,t;for(i=0;i<=36;i++){r=i%2?96:76;t=i*Math.PI/18;a+=(i?'L':'M')+(100+r*Math.cos(t)).toFixed(1)+' '+(100+r*Math.sin(t)).toFixed(1);}return '<path d="'+a+'Z" fill="none" stroke="'+c+'" stroke-width="5" stroke-linejoin="round"/>'+ringC(71,4,'#fff7b0');},
    function(c){return around(14,'<path d="M100 3C116 14 116 24 100 32C84 24 84 14 100 3Z" fill="'+c+'" stroke="#ffe0ea" stroke-width="2"/>')+ringC(72,6,'#c92a62');},
    function(c){return around(16,'<path d="M92 24l3-18h10l3 18z" fill="'+c+'" stroke="#ffe0a0" stroke-width="1.5"/>')+ringC(76,11,c)+ringC(76,3,'#8a4300','stroke-dasharray="3 9"');},
    function(c){return ringC(74,7,c,'stroke-dasharray="70 18"')+ringC(85,6,'#35c8ff','stroke-dasharray="40 26" transform="rotate(25 100 100)"')+ringC(95,4,'#c05cff','stroke-dasharray="22 16"');},
    function(c){return ringC(82,2,'#b48ae0')+around(18,'<circle cx="100" cy="18" r="9" fill="'+c+'" stroke="#9a6ac8" stroke-width="2"/><circle cx="97" cy="15" r="3" fill="#fff"/>');}];

  /* ---------- 24 more powers (indices 9..32): glowing neon style. The last 3 are the richest. ---------- */
  function mixw(c,t){var n=parseInt(c.slice(1),16),r=n>>16,g=n>>8&255,b=n&255;t=t||.55;return 'rgb('+Math.round(r+(255-r)*t)+','+Math.round(g+(255-g)*t)+','+Math.round(b+(255-b)*t)+')';}
  function defs24(c,c2,k){return '<defs><linearGradient id="pgA'+k+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+c2+'"/><stop offset=".55" stop-color="'+c+'"/><stop offset="1" stop-color="'+mixw(c,.35)+'"/></linearGradient>'+
    '<linearGradient id="pgB'+k+'" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="'+c2+'"/><stop offset="1" stop-color="'+c+'"/></linearGradient>'+
    '<linearGradient id="pgM'+k+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffbd0"/><stop offset=".35" stop-color="#ffd23a"/><stop offset=".7" stop-color="#d98a08"/><stop offset="1" stop-color="#8a4a00"/></linearGradient>'+
    '<filter id="pgF'+k+'" filterUnits="userSpaceOnUse" x="-30" y="-30" width="260" height="260"><feGaussianBlur in="SourceGraphic" stdDeviation="3.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>';}
  function wv(r,a,n,ph){var d='',i,t,rr;for(i=0;i<=160;i++){t=i*Math.PI/80;rr=r+a*Math.sin(n*t+(ph||0));d+=(i?'L':'M')+(100+rr*Math.cos(t)).toFixed(1)+' '+(100+rr*Math.sin(t)).toFixed(1);}return d+'Z';}
  function stp(cx,cy,R,r,n){var d='',i,rr,t;for(i=0;i<n*2;i++){rr=i%2?r:R;t=-Math.PI/2+i*Math.PI/n;d+=(i?'L':'M')+(cx+rr*Math.cos(t)).toFixed(1)+' '+(cy+rr*Math.sin(t)).toFixed(1);}return d+'Z';}
  function spk(x,y,k,f){return '<path transform="translate('+x+' '+y+') scale('+k+')" d="M0-10L2.6-2.6L10 0L2.6 2.6L0 10L-2.6 2.6L-10 0L-2.6-2.6Z" fill="'+(f||'#fff')+'"/>';}
  var HT='M0 7C-12-3-9-13 0-8C9-13 12-3 0 7Z';
  /* neon ring: soft wide layer + gradient body + white-hot core */
  function nr(r,w,k,x,col){return ringC(r,w+5,col||'#fff','stroke-opacity=".16" '+(x||''))+ringC(r,w,col||'url(#pgA'+k+')',x||'')+ringC(r,Math.max(1.2,w*.28),'#fff','stroke-opacity=".9" '+(x||''));}
  var BL='M97 3C124 2 138 22 130 48C126 30 114 20 94 19C88 13 90 7 97 3Z';       /* curved blade (cyclone style) */
  var SP='M100 3C112 12 116 30 108 46C106 32 102 24 100 20C98 24 94 32 92 46C84 30 88 12 100 3Z';  /* flame / petal */
  function fl(n,sh,k,rot,sc){return around(n,'<g transform="'+(rot?'rotate('+rot+' 100 100) ':'')+(sc?'translate(100 100) scale('+sc+') translate(-100 -100)':'')+'">'+sh+'</g>');}
  function bd(k,o){o=o||'';return '<path d="'+BL+'" fill="url(#pgA'+k+')" stroke="#fff" stroke-opacity=".8" stroke-width="1.6" stroke-linejoin="round" '+o+'/>';}
  function pt(k,o){return '<path d="'+SP+'" fill="url(#pgA'+k+')" stroke="#fff" stroke-opacity=".75" stroke-width="1.5" stroke-linejoin="round" '+o+'/>';}
  function dots(n,r,rad,col){return around(n,'<circle cx="100" cy="'+(100-r)+'" r="'+rad+'" fill="'+(col||'#fff')+'"/>');}
  var P24=[
   function(c,k,c2){return fl(10,bd(k))+nr(63,5,k)+dots(10,86,2.6,c2);},
   function(c,k,c2){return '<path d="M30 118A74 74 0 0 1 120 28" fill="none" stroke="'+c2+'" stroke-opacity=".3" stroke-width="16" stroke-linecap="round"/><path d="M30 118A74 74 0 0 1 120 28" fill="none" stroke="url(#pgB'+k+')" stroke-width="10" stroke-linecap="round"/><path d="M170 82A74 74 0 0 1 80 172" fill="none" stroke="url(#pgA'+k+')" stroke-width="10" stroke-linecap="round"/><path d="M170 82A74 74 0 0 1 80 172" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="3" stroke-linecap="round"/>'+nr(60,5,k)+spk(128,24,1.5)+spk(72,176,1.5,c)+spk(20,150,.8)+spk(182,52,.8);},
   function(c,k,c2){return around(8,'<path d="M100 2L117 22L100 50L83 22Z" fill="url(#pgA'+k+')" stroke="#fff" stroke-opacity=".9" stroke-width="1.8" stroke-linejoin="round"/><path d="M100 2L117 22H83Z" fill="#fff" opacity=".55"/><path d="M100 22V50M83 22L100 50M117 22L100 50" stroke="#fff" stroke-opacity=".5" stroke-width="1.2"/>')+nr(62,5,k)+around(8,'<circle cx="100" cy="53" r="2.6" fill="#fff"/>',k);},
   function(c,k,c2){return fl(12,pt(k),k,0,.95)+fl(12,'<path d="M100 14C106 22 106 32 100 40" stroke="#fff" stroke-opacity=".7" stroke-width="2" fill="none"/>')+nr(62,4,k,'',c2);},
   function(c,k,c2){return nr(80,8,k)+nr(66,4,k,'stroke-dasharray="14 8"')+around(8,'<circle cx="100" cy="20" r="6" fill="#fff"/><circle cx="100" cy="20" r="3.4" fill="'+c+'"/>')+spk(100,100-92,1.3)+spk(100,100+92,1.3)+spk(8,100,1.3)+spk(192,100,1.3);},
   function(c,k,c2){return '<path d="'+wv(80,8,10)+'" fill="none" stroke="'+c+'" stroke-opacity=".3" stroke-width="14"/><path d="'+wv(80,8,10)+'" fill="none" stroke="url(#pgA'+k+')" stroke-width="7"/><path d="'+wv(80,8,10)+'" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="2"/><path d="'+wv(64,5,10,1.5)+'" fill="none" stroke="'+c2+'" stroke-width="3.5"/>'+dots(10,92,2.4);},
   function(c,k,c2){return fl(12,'<path d="M92 36C94 18 98 8 112 0C108 14 108 24 108 36Z" fill="url(#pgA'+k+')" stroke="#fff" stroke-opacity=".8" stroke-width="1.5" stroke-linejoin="round"/>')+nr(62,7,k,'',c2)+dots(12,50,2,'#ffd0d8');},
   function(c,k,c2){return fl(3,'<path d="M100 8A92 92 0 0 1 170 56C150 36 126 26 100 30C84 20 88 12 100 8Z" fill="url(#pgA'+k+')" stroke="#fff" stroke-opacity=".7" stroke-width="1.4"/>')+nr(74,4,k,'stroke-dasharray="60 20"',c2)+dots(14,88,2.4)+spk(40,40,1.2)+spk(168,150,1.2,c2)+spk(176,64,.8);},
   function(c,k,c2){return around(16,'<path d="M95 2h10l-5 34z" fill="url(#pgA'+k+')" stroke="#fff" stroke-opacity=".8" stroke-width="1.2"/>')+around(16,'<path d="M95 8h10l-5 30z" fill="#fff" opacity=".0"/>')+fl(16,'<path d="M98 40h4l-2 14z" fill="'+c2+'"/>')+nr(64,6,k)+around(8,'<path d="M100 -6v14" stroke="#fff" stroke-width="3" transform="rotate(11 100 100)"/>');},
   function(c,k,c2){return around(6,'<path d="M100 2V46M100 14L88 4M100 14L112 4M100 28L90 20M100 28L110 20" fill="none" stroke="'+c+'" stroke-opacity=".35" stroke-width="10" stroke-linecap="round"/><path d="M100 2V46M100 14L88 4M100 14L112 4M100 28L90 20M100 28L110 20" fill="none" stroke="url(#pgB'+k+')" stroke-width="5" stroke-linecap="round"/><circle cx="100" cy="52" r="4" fill="#fff"/>')+nr(64,4,k,'stroke-dasharray="10 6"');},
   function(c,k,c2){return around(8,'<path d="M100 40C80 34 74 14 90 2C88 16 100 22 100 40Z" fill="url(#pgA'+k+')" stroke="#fff" stroke-opacity=".85" stroke-width="1.4" stroke-linejoin="round"/><path d="M100 40C120 34 126 14 110 2C112 16 100 22 100 40Z" fill="url(#pgB'+k+')" stroke="#fff" stroke-opacity=".85" stroke-width="1.4" stroke-linejoin="round"/>')+nr(62,5,k,'',c2);},
   function(c,k,c2){return around(8,'<path d="M86 40L88 10L100 24L112 10L114 40Z" fill="url(#pgA'+k+')" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/><circle cx="100" cy="32" r="4.5" fill="#ff3b5c" stroke="#fff" stroke-width="1.4"/><circle cx="88" cy="8" r="3" fill="#fff"/><circle cx="112" cy="8" r="3" fill="#fff"/>')+nr(62,6,k);},
   function(c,k,c2){return fl(6,'<path d="M106 0L88 28H102L90 52L118 20H104Z" fill="url(#pgB'+k+')" stroke="'+c+'" stroke-width="1.6" stroke-linejoin="round"/>')+nr(72,5,k,'stroke-dasharray="26 8"')+nr(86,2.5,k,'stroke-dasharray="3 9"')+spk(100,8,1);},
   function(c,k,c2){return fl(3,'<path d="M100 4C150 4 178 46 164 92C168 52 140 24 100 22C76 22 66 12 100 4Z" fill="url(#pgA'+k+')" stroke="#fff" stroke-opacity=".85" stroke-width="1.6"/>')+fl(3,'<path d="M100 18C140 20 160 50 150 84C152 56 130 38 100 36Z" fill="#fff" fill-opacity=".35"/>')+nr(58,5,k,'',c2);},
   function(c,k,c2){return around(9,'<path transform="translate(100 24) scale(1.9)" d="'+HT+'" fill="url(#pgA'+k+')" stroke="#fff" stroke-width="1.1"/><path transform="translate(97 20) scale(.5)" d="'+HT+'" fill="#fff" opacity=".8"/>')+nr(62,5,k,'',c2);},
   function(c,k,c2){return around(10,'<path d="'+stp(100,22,17,7,5)+'" fill="url(#pgA'+k+')" stroke="#fff" stroke-opacity=".9" stroke-width="1.4" stroke-linejoin="round"/>')+around(10,'<path d="'+stp(100,44,7,3,5)+'" fill="#fff" transform="rotate(18 100 100)"/>')+nr(66,5,k,'stroke-dasharray="12 6"');},
   function(c,k,c2){return fl(18,'<path d="M88 4Q100 40 112 4Q100 -4 88 4Z" fill="url(#pgA'+k+')" stroke="#fff" stroke-opacity=".8" stroke-width="1.4"/><path d="M95 10Q100 24 105 10" stroke="#fff" stroke-opacity=".7" stroke-width="1.5" fill="none"/>')+fl(18,'<path d="M88 4Q100 40 112 4Q100 -4 88 4Z" fill="url(#pgB'+k+')" fill-opacity=".9" stroke="#fff" stroke-opacity=".6" stroke-width="1.2"/>','',10,.8)+nr(64,6,k,'',c2);},
   function(c,k,c2){return '<path d="'+wv(78,8,8)+'" fill="none" stroke="'+c+'" stroke-opacity=".3" stroke-width="13"/><path d="'+wv(78,8,8)+'" fill="none" stroke="'+c+'" stroke-width="6"/><path d="'+wv(78,8,8,Math.PI)+'" fill="none" stroke="'+c2+'" stroke-width="6"/><path d="'+wv(78,8,8,Math.PI)+'" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.8"/>'+nr(62,3,k)+dots(16,92,2.2)+spk(30,30,1.2)+spk(172,170,1.2,c2);},
   function(c,k,c2){return fl(8,'<path d="M100 2C124 18 120 38 100 52C80 38 76 18 100 2Z" fill="url(#pgA'+k+')" stroke="#fff" stroke-opacity=".85" stroke-width="1.6"/><path d="M100 14C112 24 110 34 100 44C90 34 88 24 100 14Z" fill="#fff3a0" fill-opacity=".85"/>')+fl(8,'<path d="M100 8C112 16 110 24 100 30C90 24 88 16 100 8Z" fill="'+c2+'" fill-opacity=".7"/>','',22.5,1)+nr(60,5,k);},
   function(c,k,c2){return nr(80,10,k,'stroke-dasharray="46 10" stroke-linecap="round"')+nr(66,4,k,'stroke-dasharray="20 6"')+around(8,'<circle cx="100" cy="20" r="7" fill="#37e8ff" stroke="#fff" stroke-width="2"/><circle cx="98" cy="18" r="2" fill="#fff"/>')+around(4,'<path d="M86 6L92 -4L100 2L108 -4L114 6Z" fill="#ffcc2e" stroke="#fff" stroke-width="1.4" transform="rotate(45 100 100)"/>')+nr(92,2,k,'stroke-dasharray="3 7"');},
   function(c,k,c2){var cl=['#ff3b5c','#ff9a1f','#ffe23a','#3de05a','#37c8ff','#9a5cff'],o='';cl.forEach(function(q,i){o+=ringC(66+i*5.2,5.2,q,'stroke-opacity=".95"')+ringC(66+i*5.2,1.4,'#fff','stroke-opacity=".6"');});return o+around(6,'<path d="M100 -2L108 12H92Z" fill="#fff"/>')+around(12,'<circle cx="100" cy="4" r="2.4" fill="#fff"/>');},
   function(c,k,c2){var L='M100 100C130 62 192 66 192 100C192 134 130 138 100 100C70 62 8 66 8 100C8 134 70 138 100 100Z',o='';return '<path d="'+L+'" fill="none" stroke="'+c+'" stroke-opacity=".3" stroke-width="18" stroke-linejoin="round"/><path d="'+L+'" fill="none" stroke="url(#pgA'+k+')" stroke-width="9" stroke-linejoin="round"/><path d="'+L+'" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="2.4"/><g transform="rotate(90 100 100)"><path d="'+L+'" fill="none" stroke="'+c2+'" stroke-opacity=".9" stroke-width="5" stroke-dasharray="16 12"/></g>'+nr(70,3,k,'stroke-dasharray="4 10"')+spk(194,100,1.6)+spk(6,100,1.6)+spk(100,8,1.2,c2)+spk(100,192,1.2,c2)+dots(12,90,2,'#fff');},
   function(c,k,c2){return ringC(72,22,'#0a0016','stroke-opacity=".95"')+nr(72,4,k,'',c2)+fl(18,'<path d="M95 0C104 14 104 26 100 40C96 26 96 14 95 0Z" fill="url(#pgA'+k+')" stroke="#fff" stroke-opacity=".7" stroke-width="1"/>')+fl(18,'<path d="M95 4h10l-5 26z" fill="#fff" fill-opacity=".85"/>','',10,.7)+nr(94,2.5,k,'stroke-dasharray="40 8"')+spk(100,2,1.2)+spk(100,198,1.2);},
   function(c,k,c2){return fl(12,'<path d="M95 -2h10L100 44z" fill="#fff"/>','',0,1.02)+fl(12,'<path d="M92 4L100 52L108 4Z" fill="url(#pgA'+k+')" stroke="#fff" stroke-opacity=".9" stroke-width="1.2"/>','',15,1)+fl(12,'<path d="M97 20C124 20 138 40 130 64C126 46 114 38 96 36Z" fill="url(#pgB'+k+')" stroke="#fff" stroke-opacity=".7" stroke-width="1.2"/>','',7.5,.9)+'<path d="'+stp(100,100,70,58,16)+'" fill="none" stroke="'+c2+'" stroke-width="4" stroke-linejoin="round"/>'+nr(62,6,k)+dots(24,92,2.4)+spk(22,26,1.5)+spk(178,26,1.5,c2)+spk(22,174,1.5,c2)+spk(178,174,1.5)+spk(100,4,1.2);}
  ];

  /* ---------- premium look for the best powers (20, 28, 29, 30, 31, 32) ---------- */
  function gld(r,w,k){return ringC(r,w+3.5,'#3a1a00')+ringC(r,w,'url(#pgM'+k+')')+ringC(r,Math.max(1,w*.28),'#fff','stroke-opacity=".7"');}
  function gmx(x,y,r,col){return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+col+'" stroke="#fff" stroke-width="1.5"/><circle cx="'+(x-r*.32)+'" cy="'+(y-r*.34)+'" r="'+(r*.36)+'" fill="#fff" opacity=".92"/>';}
  function lgd(id,k,a,b,c3){return '<defs><linearGradient id="'+id+k+'" x1=".5" y1="1" x2=".5" y2="0"><stop offset="0" stop-color="'+a+'"/><stop offset=".55" stop-color="'+b+'"/><stop offset="1" stop-color="'+c3+'"/></linearGradient></defs>';}
  var PWFP='M100 1C119 12 122 32 100 52C78 32 81 12 100 1Z';
  function pwPetal(g,k,o){return '<path d="'+PWFP+'" fill="url(#'+g+k+')" stroke="#fff" stroke-opacity=".9" stroke-width="1.8" stroke-linejoin="round" '+(o||'')+'/><path d="M100 10C108 20 108 32 100 44" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2.2" stroke-linecap="round"/>';}
  P24[11]=function(c,k,c2){return nr(84,2.5,k,'stroke-dasharray="2 8" stroke-linecap="round"')+
    around(8,'<path d="M83 38L85 5L100 22L115 5L117 38Z" fill="url(#pgM'+k+')" stroke="#3a1a00" stroke-width="2.6" stroke-linejoin="round"/><path d="M89 34L90 14L100 25L110 14L111 34Z" fill="#fff" opacity=".28"/>'+gmx(100,29,4.8,'#ff2e55')+'<circle cx="85" cy="4" r="3.6" fill="#fff" stroke="#3a1a00" stroke-width="1.2"/><circle cx="115" cy="4" r="3.6" fill="#fff" stroke="#3a1a00" stroke-width="1.2"/>')+
    gld(66,7,k)+ringC(55,3.4,'#fff','stroke-dasharray="1 7" stroke-linecap="round"')+around(8,gmx(100,43,3.2,'#37c8ff'),k)+spk(100,0,1.2)+spk(100,200,1.2);};
  P24[19]=function(c,k,c2){return lgd('pgV',k,'#4a0a9a','#b86bff','#ffe9a0')+fl(12,pwPetal('pgV',k))+fl(12,'<g transform="translate(100 100) scale(.62) translate(-100 -100)">'+lgd('pgW',k,'#7a1fd0','#ffd23a','#fff6c0').replace(/<\/?defs>/g,'')+'</g>','',0,1)+
    '<defs><linearGradient id="pgW'+k+'" x1=".5" y1="1" x2=".5" y2="0"><stop offset="0" stop-color="#7a1fd0"/><stop offset=".55" stop-color="#ffd23a"/><stop offset="1" stop-color="#fff6c0"/></linearGradient></defs>'+
    fl(12,pwPetal('pgW',k),k,15,.64)+gld(64,6,k)+around(12,gmx(100,36,3.4,'#37e8ff'))+nr(88,2.4,k,'stroke-dasharray="10 5"',c2)+spk(100,2,1.4)+spk(100,198,1.4)+spk(2,100,1.4)+spk(198,100,1.4);};
  P24[20]=function(c,k,c2){var o='',i,h;for(i=0;i<12;i++){h=i*30;o+='<g transform="rotate('+h+' 100 100)"><path d="'+PWFP+'" fill="hsl('+h+',95%,58%)" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><path d="M100 10C108 20 108 32 100 44" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2.4" stroke-linecap="round"/></g>';}
    for(i=0;i<12;i++){h=i*30+15;o+='<g transform="rotate('+h+' 100 100) translate(100 100) scale(.6) translate(-100 -100)"><path d="'+PWFP+'" fill="hsl('+(h+40)+',100%,72%)" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"/></g>';}
    return o+gld(61,5,k)+around(12,'<circle cx="100" cy="34" r="2.6" fill="#fff"/>')+nr(90,2,k,'stroke-dasharray="3 8"')+spk(100,0,1.3)+spk(100,200,1.3);};
  P24[21]=function(c,k,c2){var o=lgd('pgFi',k,'#b00018','#ff5a1a','#ffe23a')+lgd('pgIc',k,'#0a3fb8','#2fb8ff','#e8ffff'),i;
    for(i=0;i<12;i++)o+='<g transform="rotate('+i*30+' 100 100)">'+pwPetal(i%2?'pgIc':'pgFi',k)+'</g>';
    for(i=0;i<12;i++)o+='<g transform="rotate('+(i*30+15)+' 100 100) translate(100 100) scale(.58) translate(-100 -100)">'+pwPetal(i%2?'pgFi':'pgIc',k)+'</g>';
    return o+gld(58,5,k)+around(6,gmx(100,42,3.6,'#fff'))+spk(100,0,1.5,'#ffe23a')+spk(100,200,1.5,'#9fe8ff')+spk(0,100,1.5,'#9fe8ff')+spk(200,100,1.5,'#ffe23a')+nr(90,2.2,k,'stroke-dasharray="4 8"');};
  P24[22]=function(c,k,c2){return ringC(74,30,'#06000f')+
    fl(24,'<path d="M96 0C104 14 104 30 100 52C96 30 96 14 96 0Z" fill="url(#pgA'+k+')" stroke="#fff" stroke-opacity=".7" stroke-width="1"/>')+
    fl(12,'<path d="M93 -2C102 20 102 36 100 56C98 36 98 20 93 -2Z" fill="url(#pgM'+k+')" stroke="#fff" stroke-width="1.2"/>','',7.5,1)+
    ringC(66,10,'#06000f')+gld(76,3.4,k)+gld(57,3.6,k)+around(4,gmx(100,24,5.4,'#ff2e55'))+
    around(4,'<path d="M100 -4L106 8H94Z" fill="#fff"/>','',45)+spk(100,0,1.5)+spk(100,200,1.5)+spk(0,100,1.5)+spk(200,100,1.5);};
  P24[23]=function(c,k,c2){return lgd('pgFi',k,'#a00014','#ff4a12','#ffe23a')+lgd('pgGl',k,'#ff9a00','#ffe23a','#ffffff')+
    fl(8,'<g transform="translate(100 100) scale(1.12) translate(-100 -100)">'+pwPetal('pgFi',k)+'</g>')+
    '<path fill-rule="evenodd" d="'+stp(100,100,92,46,8)+'M100 40a60 60 0 1 0 0 120a60 60 0 1 0 0-120Z" fill="url(#pgM'+k+')" stroke="#3a1a00" stroke-width="2.6" stroke-linejoin="round" transform="rotate(22.5 100 100)"/>'+
    '<path d="'+stp(100,100,84,46,8)+'" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.6" stroke-linejoin="round" transform="rotate(22.5 100 100)"/>'+
    fl(8,pwPetal('pgGl',k),k,22.5,.74)+gld(52,5.5,k)+around(8,gmx(100,38,3.4,'#ff2e55'))+nr(94,2,k,'stroke-dasharray="3 7"')+
    spk(100,-2,1.6)+spk(100,202,1.6)+spk(-2,100,1.6)+spk(202,100,1.6)+spk(30,30,1)+spk(170,30,1)+spk(30,170,1)+spk(170,170,1);};

  /* ---------- realistic glossy style (like the best powers of other games): 20, 28, 29, 30, 31, 32 ---------- */
  function rad(a,r){a=a*Math.PI/180;return (100+r*Math.cos(a)).toFixed(1)+' '+(100+r*Math.sin(a)).toFixed(1);}
  function arcP(r1,r2,a1,a2){var d='M'+rad(a1,r2),i,n=8;for(i=1;i<=n;i++)d+='L'+rad(a1+(a2-a1)*i/n,r2);for(i=n;i>=0;i--)d+='L'+rad(a1+(a2-a1)*i/n,r1);return d+'Z';}
  function tap(r,w0,a0,sw,n){var o='',q='',i,t,w;for(i=0;i<=n;i++){t=i/n;w=w0*Math.pow(1-t,.8)+1.2;o+=(i?'L':'M')+rad(a0+t*sw,r+w/2);q='L'+rad(a0+t*sw,r-w/2)+q;}return o+q+'Z';}
  function grd(id,k,a,b,c3,vert){return '<defs><linearGradient id="'+id+k+'" x1=".5" y1="1" x2=".5" y2="0"><stop offset="0" stop-color="'+a+'"/><stop offset=".55" stop-color="'+b+'"/><stop offset="1" stop-color="'+c3+'"/></linearGradient></defs>';}
  /* 32 FLARE: thick fire swirl with a thin tail and sparks */
  P24[23]=function(c,k){return grd('pgFl',k,'#c40a00','#ff5a00','#ffd84a')+
    '<path d="'+tap(66,26,-70,300,48)+'" fill="url(#pgFl'+k+')" stroke="#fff3a0" stroke-opacity=".7" stroke-width="1.6" stroke-linejoin="round"/>'+
    '<path d="'+tap(66,11,-66,285,48)+'" fill="#fff6c0" fill-opacity=".92"/>'+
    '<path d="'+tap(66,12,-70,300,48).replace(/L/g,'L')+'" fill="none"/>'+
    '<path d="'+tap(84,9,60,200,40)+'" fill="url(#pgFl'+k+')" fill-opacity=".75"/>'+
    ringC(50,4.5,'#ff8a1a','stroke-opacity=".85"')+ringC(50,1.6,'#fff0a0')+
    '<g fill="#ffb02e"><path d="M20 96C14 86 18 78 24 74C24 82 28 86 26 96Z"/><path d="M32 70C28 62 32 56 38 54C36 60 40 64 38 70Z"/></g><g fill="#fff3a0"><circle cx="14" cy="60" r="3"/><circle cx="24" cy="44" r="2.4"/><circle cx="8" cy="80" r="2"/><circle cx="46" cy="30" r="2"/><circle cx="190" cy="120" r="2.2"/></g>'+spk(168,34,1.4)+spk(30,170,1.2);};
  /* 31 CORE: cyan armoured ring */
  P24[22]=function(c,k){var o='',i;for(i=0;i<12;i++)o+='<path d="'+arcP(60,78,i*30+3,i*30+27)+'" fill="url(#pgB'+k+')" stroke="#073a8a" stroke-width="2.2" stroke-linejoin="round"/><path d="'+arcP(67,72,i*30+6,i*30+24)+'" fill="#fff" fill-opacity=".85"/>';
    return nr(86,2.6,k,'stroke-dasharray="24 7"')+ringC(54,3.6,'#37d8ff','stroke-opacity=".9"')+ringC(54,1.2,'#fff')+o+around(4,'<path d="M100 -2L108 10L100 18L92 10Z" fill="#fff" stroke="#37d8ff" stroke-width="1.6"/>','',0)+spk(100,198,1.0);};
  /* 30 HELIOS: golden zig-zag wreath with leaves */
  P24[21]=function(c,k){var o=grd('pgGd',k,'#a86a00','#ffcc2e','#fff3a0'),i;
    for(i=0;i<12;i++)o+='<g transform="rotate('+i*30+' 100 100)"><path d="M100 14L123 27V43L100 31L77 43V27Z" fill="url(#pgGd'+k+')" stroke="#6a3e00" stroke-width="2" stroke-linejoin="round"/><path d="M100 22L116 31V35L100 27L84 35V31Z" fill="#fff" fill-opacity=".55"/></g>';
    for(i=0;i<12;i++)o+='<g transform="rotate('+(i*30+15)+' 100 100)"><path d="M100 4C109 6 113 14 110 24C102 22 98 14 100 4Z" fill="#3fcf4a" stroke="#0b6a1a" stroke-width="1.6"/><path d="M100 8L106 20" stroke="#d8ffc0" stroke-width="1.4"/></g>';
    return o+ringC(57,4,'#ffcc2e','stroke-opacity=".9"')+ringC(57,1.4,'#fff6c0');};
  /* 29 AMETHYST: faceted crystal ring */
  P24[20]=function(c,k){var o='',i,h,a;for(i=0;i<16;i++){a=i*22.5;h=232+(i*37)%52;
      o+='<path d="M'+rad(a,58)+'L'+rad(a+22.5,58)+'L'+rad(a+11.25,86)+'Z" fill="hsl('+h+',75%,'+(42+(i%3)*14)+'%)" stroke="#fff" stroke-opacity=".75" stroke-width="1.3" stroke-linejoin="round"/>'+
         '<path d="M'+rad(a,58)+'L'+rad(a+11.25,86)+'L'+rad(a-11.25,86)+'Z" fill="hsl('+(h+22)+',80%,'+(55+(i%2)*14)+'%)" fill-opacity=".92" stroke="#fff" stroke-opacity=".7" stroke-width="1.2" stroke-linejoin="round"/>';}
    return o+ringC(56,3,'#e8d8ff','stroke-opacity=".9"')+spk(100,0,1.3)+spk(188,100,1)+spk(12,100,1);};
  /* 28 VENOM: braided green ring with scales */
  P24[19]=function(c,k){var A=wv(68,7,6),B=wv(68,7,6,Math.PI);return '<path d="'+A+'" fill="none" stroke="#052a0e" stroke-width="12"/><path d="'+B+'" fill="none" stroke="#052a0e" stroke-width="12"/>'+
    '<path d="'+B+'" fill="none" stroke="url(#pgA'+k+')" stroke-width="8.5"/><path d="'+B+'" fill="none" stroke="#d8ffa0" stroke-opacity=".55" stroke-width="8.5" stroke-dasharray="1.6 4.4"/>'+
    '<path d="'+A+'" fill="none" stroke="#0b7a2a" stroke-width="8.5"/><path d="'+A+'" fill="none" stroke="#9aff6a" stroke-opacity=".7" stroke-width="3"/><path d="'+A+'" fill="none" stroke="#d8ffa0" stroke-opacity=".55" stroke-width="8.5" stroke-dasharray="1.6 4.4"/>'+
    around(6,'<path d="M100 -2C104 8 104 14 100 20C96 14 96 8 100 -2Z" fill="#c8ff5a" stroke="#0b6a1a" stroke-width="1.4"/>')+ringC(52,3,'#3de05a','stroke-opacity=".7"');};
  /* 20 CYCLONE: cyan blade spiral */
  P24[11]=function(c,k){return fl(9,bd(k))+fl(9,bd(k),k,20,.76)+ringC(58,9,'#06306a')+nr(58,5.5,k)+dots(9,88,2.4);};
  var C2=['#ffe23a', '#ffffff', '#bff4ff', '#ffe27a', '#fff3b0', '#7ae8ff', '#ffb347', '#ff7ae0', '#ff8a1a', '#6aa8ff', '#ffd27a', '#0a3fb8', '#37e8ff', '#c8ff5a', '#ffb0c8', '#ff9a3a', '#ffe27a', '#37e8ff', '#ffe23a', '#0b7a2a', '#3a7bff', '#c88a00', '#0a5ad8', '#ffe23a'];
  P24.forEach(function(f,i){DRAW.push(function(c,k){return f(c,k+'',C2[i]);});});
  var NP=['Ember', 'Comet', 'Crystal', 'Leaf', 'Halo', 'Wave', 'Thorn', 'Galaxy', 'Sun', 'Snow', 'Wings', 'Cyclone', 'Storm', 'Vortex', 'Heart', 'Starry', 'Dragon', 'Plasma', 'Phoenix', 'Venom', 'Amethyst', 'Helios', 'Core', 'Flare'],NC=['#ff7a1a', '#7fe8ff', '#6fe0ff', '#5be07a', '#ffe27a', '#3fa8ff', '#ff3b5c', '#b07bff', '#ffd23a', '#bfeaff', '#fff3c0', '#ffcc2e', '#8a9cff', '#37e0c8', '#ff6fa8', '#ffe45c', '#3fe07a', '#ff4fd8', '#ff5a1a', '#c05cff', '#ff8ae8', '#37e8ff', '#ffb02e', '#ff9a1a'];
  NP.forEach(function(n,i){PN.push(n);PC.push(NC[i]);});
  PC[20]='#2fb8ff';PC[28]='#3de05a';PC[29]='#9a6cff';PC[30]='#ffcc2e';PC[31]='#37d8ff';PC[32]='#ff7a1a';
  function powerArt(i,id,card){
    var c=PC[i]||PC[0],h='<svg viewBox="0 0 200 200" aria-hidden="true">';
    if(!i)return h+(card?ringC(52,5,'#a98cc8','stroke-dasharray="14 10"')+'<path d="M64 136L136 64" stroke="#a98cc8" stroke-width="6" stroke-linecap="round"/>':'')+'</svg>';
    if(card)h+='<circle cx="100" cy="100" r="46" fill="'+c+'" opacity=".28"/>';
    if(i>8){var k=(id||'x')+i;return h+defs24(c,C2[i-9],k)+'<g class="pf-spin" filter="url(#pgF'+k+')">'+DRAW[i](c,k)+'</g></svg>';}
    return h+'<g class="pf-spin">'+DRAW[i](c)+'</g></svg>';
  }
  window.GamePower={names:PN,
    color:function(i){return PC[i]||PC[0];},art:powerArt,
    html:function(i,id){return '<span class="pw-wrap'+(i?'':' bare')+'">'+(i?powerArt(i,id,false):'')+'<span class="sdisc"></span></span>';}};
  /* ---------- PUCKS: every quality (standard/rare/epic/legendary/mythic). [name, quality, base colour, ring colour, emblem, emblem colour] ---------- */
  var PK=[['Black','standard','#2a2a2a','#9a9a9a','','#fff'],['Ivory','rare','#f2e8d0','#c9a24a','ring','#c9a24a'],['Scarlet','rare','#e0364a','#ffb0b8','dots','#fff'],['Sapphire','rare','#2f7be0','#bfe0ff','gem','#e8f4ff'],['Jade','rare','#25b56a','#b8ffd6','hex','#eafff3'],['Walnut','rare','#b97a3c','#ffd9a0','ring','#ffe9c4'],
    ['Amethyst','legendary','#8a2be2','#f0d0ff','gem','#fff'],['Rose','legendary','#e0409a','#ffd0ea','heart','#fff'],['Gold','legendary','#e0a800','#fff2a0','crown','#fff6c0'],
    ['Pawn','standard','#f1efe9','#9a948a','ring','#8a8478'],['Slate','standard','#6b7480','#c8d0da','','#fff'],['Clay','standard','#b8643c','#f0b898','dots','#ffe6d4'],
    ['Indigo','rare','#1f5be0','#9cc4ff','dots','#fff'],['Marker','rare','#2e3350','#8c93c8','ring','#b8bfff'],['Rupee','rare','#f0b800','#fff0a0','ring','#a86a00'],['Magma','rare','#262626','#ff8a1f','flame','#ff8a1f'],
    ['Crown','epic','#f2b81c','#fff3b0','crown','#7a4a00'],['Cupid','epic','#ff4f8e','#ffd0e2','heart','#fff'],['Joker','epic','#7a3cd8','#e0ccff','star','#ffe14a'],['Pyrite','epic','#c96a2a','#ffd0a0','hex','#fff1de'],['Ember','epic','#e02a1a','#ffb080','flame','#ffe35a'],
    ['Emerald','legendary','#14a85a','#b8ffd8','gem','#eafff2'],['Sunstone','legendary','#ff8a1a','#ffe2a0','sun','#fff3b8'],['Aurora','legendary','#2ec4b6','#c8fff6','snow','#fff'],['Cobalt','legendary','#1c4fd6','#a8c8ff','star','#fff'],
    ['Inferno','mythic','#d4180f','#ffb25a','flame','#ffe45a'],['Tempest','mythic','#4b2cc4','#d8ccff','bolt','#ffe84a'],['Glacier','mythic','#4cc4f2','#e8fbff','snow','#fff'],['Venom','mythic','#2e9a1c','#d0ff9a','moon','#e6ff7a'],
    ['Nova','mythic','#5a2ad8','#8af0ff','star','#fff6a0'],['Quasar','mythic','#0f1b3a','#5ae6ff','sun','#5ae6ff'],['Eclipse','mythic','#16121f','#ffc84a','moon','#ffc84a']];
  function mixc(h,t,k){var n=function(x,i){return parseInt(x.substr(1+i*2,2),16);},o='#';for(var i=0;i<3;i++){var v=Math.round(n(h,i)*(1-k)+n(t,i)*k);o+=('0'+v.toString(16)).slice(-2);}return o;}
  function emb(t,x,y,c){
    switch(t){
      case 'star':var p=[];for(var i=0;i<10;i++){var r=i%2?5:12,a=-Math.PI/2+i*Math.PI/5;p.push((x+r*Math.cos(a)).toFixed(1)+','+(y+r*Math.sin(a)).toFixed(1));}return '<polygon points="'+p.join(' ')+'" fill="'+c+'" stroke="#0006" stroke-width="1"/>';
      case 'heart':return '<path d="M'+x+' '+(y+11)+'C'+(x-17)+' '+(y-1)+' '+(x-8)+' '+(y-13)+' '+x+' '+(y-4)+'C'+(x+8)+' '+(y-13)+' '+(x+17)+' '+(y-1)+' '+x+' '+(y+11)+'Z" fill="'+c+'" stroke="#0006" stroke-width="1"/>';
      case 'bolt':return '<path d="M'+(x+3)+' '+(y-13)+'L'+(x-9)+' '+(y+2)+'H'+(x-1)+'L'+(x-4)+' '+(y+13)+'L'+(x+9)+' '+(y-3)+'H'+(x+1)+'Z" fill="'+c+'" stroke="#0006" stroke-width="1"/>';
      case 'flame':return '<path d="M'+x+' '+(y-13)+'C'+(x+9)+' '+(y-3)+' '+(x+12)+' '+(y+2)+' '+(x+12)+' '+(y+5)+'A12 11 0 0 1 '+(x-12)+' '+(y+5)+'C'+(x-12)+' '+y+' '+(x-7)+' '+(y-4)+' '+(x-4)+' '+(y-9)+'C'+(x-3)+' '+(y-3)+' '+(x-1)+' '+(y-3)+' '+x+' '+(y-13)+'Z" fill="'+c+'" stroke="#0006" stroke-width="1"/>';
      case 'crown':return '<path d="M'+(x-12)+' '+(y+8)+'L'+(x-13)+' '+(y-8)+'L'+(x-5)+' '+(y-1)+'L'+x+' '+(y-11)+'L'+(x+5)+' '+(y-1)+'L'+(x+13)+' '+(y-8)+'L'+(x+12)+' '+(y+8)+'Z" fill="'+c+'" stroke="#0006" stroke-width="1"/>';
      case 'gem':return '<polygon points="'+(x-11)+','+(y-3)+' '+(x-6)+','+(y-10)+' '+(x+6)+','+(y-10)+' '+(x+11)+','+(y-3)+' '+x+','+(y+12)+'" fill="'+c+'" opacity=".92" stroke="#0006" stroke-width="1"/><path d="M'+(x-11)+' '+(y-3)+'H'+(x+11)+'M'+(x-3)+' '+(y-3)+'L'+x+' '+(y+12)+'L'+(x+3)+' '+(y-3)+'" stroke="#0005" fill="none" stroke-width="1"/>';
      case 'hex':var h=[];for(var j=0;j<6;j++){var q=j*Math.PI/3;h.push((x+12*Math.cos(q)).toFixed(1)+','+(y+12*Math.sin(q)).toFixed(1));}return '<polygon points="'+h.join(' ')+'" fill="none" stroke="'+c+'" stroke-width="3"/><circle cx="'+x+'" cy="'+y+'" r="3.5" fill="'+c+'"/>';
      case 'snow':return '<g stroke="'+c+'" stroke-width="2.6" stroke-linecap="round"><path d="M'+x+' '+(y-12)+'V'+(y+12)+'M'+(x-10.4)+' '+(y-6)+'L'+(x+10.4)+' '+(y+6)+'M'+(x-10.4)+' '+(y+6)+'L'+(x+10.4)+' '+(y-6)+'"/></g>';
      case 'sun':var r2='';for(var k=0;k<8;k++){var w=k*Math.PI/4;r2+='M'+(x+8*Math.cos(w)).toFixed(1)+' '+(y+8*Math.sin(w)).toFixed(1)+'L'+(x+13*Math.cos(w)).toFixed(1)+' '+(y+13*Math.sin(w)).toFixed(1);}return '<path d="'+r2+'" stroke="'+c+'" stroke-width="2.6" stroke-linecap="round"/><circle cx="'+x+'" cy="'+y+'" r="6" fill="'+c+'"/>';
      case 'moon':return '<path d="M'+(x+5)+' '+(y-12)+'A12 12 0 1 0 '+(x+5)+' '+(y+12)+'A9 9 0 1 1 '+(x+5)+' '+(y-12)+'Z" fill="'+c+'" stroke="#0006" stroke-width="1"/>';
      case 'dots':var d='';for(var m=0;m<6;m++){var g=m*Math.PI/3;d+='<circle cx="'+(x+9*Math.cos(g)).toFixed(1)+'" cy="'+(y+9*Math.sin(g)).toFixed(1)+'" r="2.6" fill="'+c+'"/>';}return d+'<circle cx="'+x+'" cy="'+y+'" r="3" fill="'+c+'"/>';
      case 'ring':return '<circle cx="'+x+'" cy="'+y+'" r="9" fill="none" stroke="'+c+'" stroke-width="3"/><circle cx="'+x+'" cy="'+y+'" r="3" fill="'+c+'"/>';
    }return '';}
  function mnSVG(i){var c=PK[i]||PK[0],g='pkg'+i,p='';
    var defs='<defs><radialGradient id="'+g+'" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="'+mixc(c[2],'#ffffff',.5)+'"/><stop offset=".55" stop-color="'+c[2]+'"/><stop offset="1" stop-color="'+mixc(c[2],'#000000',.45)+'"/></radialGradient></defs>';
    [[93,37],[36,70],[152,70],[93,102],[36,134],[152,134],[93,167]].forEach(function(q){p+='<circle cx="'+q[0]+'" cy="'+q[1]+'" r="29" fill="url(#'+g+')" stroke="#000" stroke-width="2.5"/><circle cx="'+q[0]+'" cy="'+q[1]+'" r="23" fill="none" stroke="'+c[3]+'" stroke-width="2.2" opacity=".9"/>'+emb(c[4],q[0],q[1],c[5])+'<ellipse cx="'+(q[0]-9)+'" cy="'+(q[1]-14)+'" rx="10" ry="5" fill="#fff" opacity=".3"/>';});return '<svg viewBox="0 0 186 205">'+defs+p+'</svg>';}

/* ---------- Words added after the first version: [English, Bangla, Hindi, Arabic] ----------
   RULE: every new visible text gets a row here and is shown with data-i="key" or I18N.t('key'). */
(function(){
  var W={
  eq_pt:['Collection Power','কালেকশন পাওয়ার','कलेक्शन पावर','قوة المجموعة'],
  eq_ps:['Upgrade to unlock powers!','পাওয়ার খুলতে আপগ্রেড করুন!','पावर खोलने के लिए अपग्रेड करें!','طوّر لفتح القدرات!'],
  eq_st:['Strikers','স্ট্রাইকার','स्ट्राइकर','المضارب'], eq_pw:['Powers','পাওয়ার','पावर','القدرات'], eq_pk:['Pucks','গুটি','गोटी','الأقراص'], eq_tr:['Trails','ট্রেইল','ट्रेल','الآثار'], eq_po:['Pockets','পকেট','पॉकेट','الجيوب'],
  eq_sort:['Sort Strikers by Rarity','দুর্লভতা অনুযায়ী স্ট্রাইকার','दुर्लभता के अनुसार स्ट्राइकर','ترتيب المضارب حسب الندرة'],
  eq_sortpk:['Sort Pucks by Rarity','দুর্লভতা অনুযায়ী গুটি','दुर्लभता के अनुसार गोटी','ترتيب الأقراص حسب الندرة'],
  eq_sorttr:['Select Striker Trail','স্ট্রাইকার ট্রেইল বেছে নিন','स्ट्राइकर ट्रेल चुनें','اختر أثر المضرب'],
  eq_find:['Find it in chests!','চেস্টে খুঁজুন!','चेस्ट में पाएँ!','ابحث في الصناديق!'],
  eq_locked:['Locked! Open boxes later to unlock it','লক করা আছে! পরে বক্স খুলে আনলক হবে','लॉक है! बाद में बॉक्स खोलकर अनलॉक होगा','مقفل! يُفتح لاحقًا من الصناديق'],
  eq_pwlock:['Preview only. This power is locked','শুধু দেখার জন্য। এই পাওয়ার লক করা','सिर्फ़ झलक। यह पावर लॉक है','للمعاينة فقط. هذه القدرة مقفلة'],
  eq_pwinfo:['Collect new equipment and upgrade it to unlock powers that improve your striker.','নতুন সরঞ্জাম সংগ্রহ ও আপগ্রেড করে পাওয়ার খুলুন, যা আপনার স্ট্রাইকারকে আরও ভালো করবে।','नया सामान इकट्ठा करें और अपग्रेड करके पावर खोलें, जो आपके स्ट्राइकर को बेहतर बनाएँ।','اجمع معدات جديدة وطوّرها لفتح قدرات تحسّن مضربك.'],
  eq_points:['Points to unlock:','আনলক করতে পয়েন্ট:','अनलॉक के लिए पॉइंट:','نقاط الفتح:'],
  eq_prev:['Unlock previous power','আগের পাওয়ার আনলক করুন','पिछली पावर अनलॉक करें','افتح القدرة السابقة'],
  eq_using:['USING','ব্যবহৃত','जारी','مستخدم'],
  eq_events:['Events +','ইভেন্ট +','इवेंट्स +','الأحداث +'], eq_flash:['Flashback +','ফ্ল্যাশব্যাক +','फ्लैशबैक +','استرجاع +'],
  r_standard:['STANDARD','সাধারণ','साधारण','عادي'], r_rare:['RARE','দুর্লভ','दुर्लभ','نادر'], r_epic:['EPIC','এপিক','एपिक','ملحمي'], r_mythic:['MYTHIC','মিথিক','मिथिक','أسطوري خارق'], r_legendary:['LEGENDARY','কিংবদন্তি','लेजेंडरी','أسطوري'],
  tr_none:['No Trail','কোনো ট্রেইল নেই','कोई ट्रेल नहीं','بلا أثر'],
  tr_frost:['Frost Comet','ফ্রস্ট কমেট','फ़्रॉस्ट कॉमेट','مذنّب الصقيع'],
  tr_solar:['Solar Flare','সোলার ফ্লেয়ার','सोलर फ्लेयर','توهّج شمسي'],
  tr_nebula:['Nebula Arc','নেবুলা আর্ক','नेबुला आर्क','قوس السديم'],
  tr_emerald:['Emerald Bolt','এমারেল্ড বোল্ট','एमराल्ड बोल्ट','صاعقة الزمرد'],
  tr_gold:['Royal Gold','রয়্যাল গোল্ড','रॉयल गोल्ड','الذهب الملكي'],
  tr_crimson:['Crimson Flame','ক্রিমসন ফ্লেম','क्रिमसन फ़्लेम','لهب قرمزي'],
  s_force:['Force','শক্তি','ताक़त','القوة'], s_aim:['Aim','নিশানা','निशाना','التصويب'], s_time:['Time','সময়','समय','الوقت'],
  n_Blaze:['Blaze','ব্লেজ','ब्लेज़','بليز'], n_Comet:['Comet','কমেট','कॉमेट','المذنّب'], n_Thunder:['Thunder','থান্ডার','थंडर','الرعد'], n_Phoenix:['Phoenix','ফিনিক্স','फ़ीनिक्स','العنقاء'],
  n_Sagar:['Sagar','সাগর','सागर','ساغر'], n_Shila:['Shila','শিলা','शिला','شيلا'], n_Bokul:['Bokul','বকুল','बकुल','بوكول'], n_Mayur:['Mayur','ময়ূর','मयूर','مايور'], n_Dhruva:['Dhruva','ধ্রুব','ध्रुव','دروفا'], n_Vortex:['Vortex','ভর্টেক্স','वोर्टेक्स','الدوامة'], n_Rangdhanu:['Rangdhanu','রংধনু','इंद्रधनुष','قوس قزح'],
  p_none:['No Power','কোনো পাওয়ার নেই','कोई पावर नहीं','بلا قدرة'], p_Blade:['Blade','ব্লেড','ब्लेड','الشفرة'], p_Frost:['Frost','ফ্রস্ট','फ्रॉस्ट','الصقيع'], p_Orbit:['Orbit','অরবিট','ऑर्बिट','المدار'], p_Bolt:['Bolt','বিদ্যুৎ','बिजली','البرق'],
  p_Lotus:['Lotus','পদ্ম','कमल','اللوتس'], p_Gear:['Gear','গিয়ার','गियर','الترس'], p_Aurora:['Aurora','অরোরা','ऑरोरा','الشفق'], p_Pearl:['Pearl','মুক্তা','मोती','اللؤلؤ'],
  k_Pawn:['Pawn','Pawn','Pawn','Pawn'], k_Slate:['Slate','Slate','Slate','Slate'], k_Clay:['Clay','Clay','Clay','Clay'], k_Indigo:['Indigo','Indigo','Indigo','Indigo'], k_Marker:['Marker','Marker','Marker','Marker'], k_Rupee:['Rupee','Rupee','Rupee','Rupee'], k_Magma:['Magma','Magma','Magma','Magma'], k_Crown:['Crown','Crown','Crown','Crown'], k_Cupid:['Cupid','Cupid','Cupid','Cupid'], k_Joker:['Joker','Joker','Joker','Joker'], k_Pyrite:['Pyrite','Pyrite','Pyrite','Pyrite'], k_Ember:['Ember','Ember','Ember','Ember'], k_Emerald:['Emerald','Emerald','Emerald','Emerald'], k_Sunstone:['Sunstone','Sunstone','Sunstone','Sunstone'], k_Aurora:['Aurora','Aurora','Aurora','Aurora'], k_Cobalt:['Cobalt','Cobalt','Cobalt','Cobalt'], k_Inferno:['Inferno','Inferno','Inferno','Inferno'], k_Tempest:['Tempest','Tempest','Tempest','Tempest'], k_Glacier:['Glacier','Glacier','Glacier','Glacier'], k_Venom:['Venom','Venom','Venom','Venom'], k_Nova:['Nova','Nova','Nova','Nova'], k_Quasar:['Quasar','Quasar','Quasar','Quasar'], k_Eclipse:['Eclipse','Eclipse','Eclipse','Eclipse'], k_Black:['Black','কালো','काली','أسود'], k_Ivory:['Ivory','আইভরি','आइवरी','عاجي'], k_Scarlet:['Scarlet','লাল','लाल','قرمزي'], k_Sapphire:['Sapphire','নীলা','नीलम','ياقوتي'], k_Jade:['Jade','সবুজ পান্না','पन्ना','يشمي'],
  k_Walnut:['Walnut','কাঠ','अख़रोट','جوزي'], k_Amethyst:['Amethyst','বেগুনি','जामुनी','جمشتي'], k_Rose:['Rose','গোলাপি','गुलाबी','وردي'], k_Gold:['Gold','সোনালি','सुनहरी','ذهبي'],
  pf_t:['Profile','প্রোফাইল','प्रोफ़ाइल','الملف الشخصي'], pf_rank:['Rank:','র‍্যাংক:','रैंक:','الرتبة:'], pf_info:['Info','তথ্য','जानकारी','معلومات'], pf_avs:['Avatars','অবতার','अवतार','الصور الرمزية'], pf_frs:['Frames','ফ্রেম','फ़्रेम','الإطارات'],
  pf_club:['No Club','কোনো ক্লাব নেই','कोई क्लब नहीं','لا يوجد نادٍ'], pf_winnings:['Total Winnings:','মোট জয়ের পুরস্কার:','कुल जीत:','إجمالي الأرباح:'], pf_won:['Games Won:','জেতা ম্যাচ:','जीते गए गेम:','المباريات المربوحة:'], pf_of:['{w} out of {p}','{p}টির মধ্যে {w}টি','{p} में से {w}','{w} من {p}'],
  pf_rate:['Win Rate:','জয়ের হার:','जीत दर:','معدل الفوز:'], pf_cs:['Current Win Streak:','বর্তমান টানা জয়:','मौजूदा लगातार जीत:','سلسلة الفوز الحالية:'], pf_bs:['Best Win Streak:','সেরা টানা জয়:','सर्वश्रेष्ठ लगातार जीत:','أفضل سلسلة فوز:'],
  pf_wr:['World Rank Record:','বিশ্ব র‍্যাংক রেকর্ড:','विश्व रैंक रिकॉर्ड:','أفضل ترتيب عالمي:'], pf_cr:['Country Rank Record:','দেশের র‍্যাংক রেকর্ড:','देश रैंक रिकॉर्ड:','أفضل ترتيب محلي:'], pf_created:['ID Created:','আইডি তৈরি:','आईडी बनी:','تاريخ إنشاء المعرّف:'], pf_id:['ID:','আইডি:','आईडी:','المعرّف:'],
  rk0:['Beginner','নতুন খেলোয়াড়','नौसिखिया','مبتدئ'], rk1:['Amateur','শৌখিন','शौकिया','هاوٍ'], rk2:['Pro','প্রো','प्रो','محترف'], rk3:['Expert','বিশেষজ্ঞ','विशेषज्ञ','خبير'],
  mp1:['Player 1','খেলোয়াড় ১','खिलाड़ी 1','اللاعب 1'], mp2:['Player 2','খেলোয়াড় ২','खिलाड़ी 2','اللاعب 2'],
  pm_disc:['Play\nDisc Pool','ডিস্ক পুল\nখেলুন','डिस्क पूल\nखेलें','العب\nديسك بول'], pm_carrom:['Play\nCarrom','ক্যারম\nখেলুন','कैरम\nखेलें','العب\nكاروم'], pm_free:['Play\nFreestyle','ফ্রিস্টাইল\nখেলুন','फ्रीस्टाइल\nखेलें','العب\nفري ستايل'],
  g_photo_ok:['Gmail photo refreshed!','জিমেইল ছবি আপডেট হয়েছে!','जीमेल फोटो लोड हो गया!','تم تحديث صورة جيميل!'],
  g_photo_signin:['Please sign in with Google first!','প্রথমে Google দিয়ে সাইন ইন করুন!','कृपया पहले Google से साइन इन करें!','يرجى تسجيل الدخول بحساب Google!'],
  av_g_lbl:['1st Avatar: Your Gmail Photo','১ম অ্যাভাটার: আপনার জিমেইল ফটো','पहला अवतार: आपकी जीमेल फोटो','الصورة الأولى: صورة حساب جيميل'],
  av_g_refresh:['Refresh Photo','নতুন ছবি লোড','फोटो लोड','تحديث الصورة']
  };
  var MON=[['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'],['जनवरी','फ़रवरी','मार्च','अप्रैल','मई','जून','जुलाई','अगस्त','सितंबर','अक्टूबर','नवंबर','दिसंबर'],['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر']];
  ['en','bn','hi','ar'].forEach(function(l,i){var o={};for(var k in W)o[k]=W[k][i];MON[i].forEach(function(m,n){o['mon'+n]=m;});I18N.add(l,o);});
})();
  window.GamePucks={names:PK.map(function(x){return x[0];}),rar:PK.map(function(x){return x[1];}),svg:function(i){return mnSVG(i);},
    /* ONE coin picture (data URI) of puck design i for the board: 'black' set = darker, 'white' set = lighter, same emblem */
    coin:function(i,kind){var c=PK[i];if(!c)return '';var g='cg'+i+kind,b=kind==='black'?mixc(c[2],'#000000',.5):mixc(c[2],'#ffffff',.42);
      var v='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><radialGradient id="'+g+'" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="'+mixc(b,'#ffffff',.5)+'"/><stop offset=".55" stop-color="'+b+'"/><stop offset="1" stop-color="'+mixc(b,'#000000',.45)+'"/></radialGradient></defs>'+
        '<circle cx="50" cy="50" r="48" fill="url(#'+g+')" stroke="#000" stroke-width="3"/><circle cx="50" cy="50" r="39" fill="none" stroke="'+c[3]+'" stroke-width="3" opacity=".9"/>'+
        '<g transform="translate(50 50) scale(1.5) translate(-50 -50)">'+emb(c[4],50,50,c[5])+'</g><ellipse cx="36" cy="26" rx="17" ry="8" fill="#fff" opacity=".28"/></svg>';
      return 'data:image/svg+xml;utf8,'+encodeURIComponent(v);}};
  var TR=[
    {id:'none',key:'tr_none',rar:'standard',core:'#ffffff',inner:'#c8d4e8',mid:'#6a7890',outer:'#3a4458',fade:'rgba(80,90,120,0)',stars:['#c8d4e8'],orbs:['#9aa8c0'],type:'none'},
    {id:'frost',key:'tr_frost',rar:'mythic',core:'#ffffff',inner:'#b6f5ff',mid:'#28a8ff',outer:'#1c54eb',fade:'rgba(130,96,255,0)',stars:['#ffffff','#aaf0ff','#ffe8a8'],orbs:['#b8f4ff','#4bb8ff','#9882ff'],type:'frost'},
    {id:'solar',key:'tr_solar',rar:'legendary',core:'#ffffff',inner:'#fff2a6',mid:'#ff9d1a',outer:'#e63e00',fade:'rgba(180,30,120,0)',stars:['#ffffff','#ffe47a','#ffb85c'],orbs:['#fff0a0','#ff8c1a','#ff4a1a'],type:'simha'},
    {id:'nebula',key:'tr_nebula',rar:'mythic',core:'#ffffff',inner:'#f5c4ff',mid:'#c44aff',outer:'#5a1be0',fade:'rgba(70,180,255,0)',stars:['#ffffff','#f0b4ff','#9ae8ff'],orbs:['#f5b8ff','#b04bff','#5ac8ff'],type:'spades'},
    {id:'emerald',key:'tr_emerald',rar:'epic',core:'#ffffff',inner:'#b8ffd8',mid:'#22e078',outer:'#0a8a52',fade:'rgba(20,180,200,0)',stars:['#ffffff','#aaffcc','#ffe89e'],orbs:['#b8ffda','#22e080','#38d8ff'],type:'vine'},
    {id:'gold',key:'tr_gold',rar:'legendary',core:'#ffffff',inner:'#fff7bf',mid:'#ffd22e',outer:'#d47a00',fade:'rgba(255,190,60,0)',stars:['#ffffff','#fff2a0','#ffd040'],orbs:['#fff8c4','#ffd238','#ff9d28'],type:'gold'},
    {id:'crimson',key:'tr_crimson',rar:'epic',core:'#ffffff',inner:'#ffd0d8',mid:'#ff3b5c',outer:'#a8062a',fade:'rgba(170,20,110,0)',stars:['#ffffff','#ffb8c4','#ffe4a0'],orbs:['#ffd0d8','#ff4766','#ff884d'],type:'dahak'}
  ];
  function trSVG(i){
    var t=TR[i]||TR[0],gid='trg'+i;
    if(!i){
      return '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="4" y="4" width="112" height="112" rx="14" fill="#130526" stroke="#ffffff22" stroke-width="2"/><circle cx="60" cy="60" r="24" fill="none" stroke="#9aa8c4" stroke-width="5" stroke-dasharray="10 7"/><path d="M42 78L78 42" stroke="#9aa8c4" stroke-width="5" stroke-linecap="round"/></svg>';
    }
    function star(x,y,s,c,cl){return '<path class="'+(cl||'')+'" transform="translate('+x+' '+y+') scale('+s+')" d="M0-10L2.5-2.5L10 0L2.5 2.5L0 10L-2.5 2.5L-10 0L-2.5-2.5Z" fill="'+c+'"/>';}
    return '<svg viewBox="0 0 120 120" aria-hidden="true"><defs>'+
      '<linearGradient id="'+gid+'a" x1="18" y1="96" x2="88" y2="28" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="'+t.outer+'" stop-opacity="0"/><stop offset=".45" stop-color="'+t.outer+'" stop-opacity=".75"/><stop offset=".85" stop-color="'+t.mid+'" stop-opacity=".95"/><stop offset="1" stop-color="'+t.inner+'"/></linearGradient>'+
      '<linearGradient id="'+gid+'b" x1="22" y1="92" x2="86" y2="30" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="'+t.mid+'" stop-opacity="0"/><stop offset=".55" stop-color="'+t.inner+'" stop-opacity=".95"/><stop offset="1" stop-color="'+t.core+'"/></linearGradient>'+
      '<radialGradient id="'+gid+'h" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="'+t.core+'"/><stop offset=".55" stop-color="'+t.inner+'" stop-opacity=".7"/><stop offset="1" stop-color="'+t.mid+'" stop-opacity="0"/></radialGradient>'+
      '</defs><rect x="4" y="4" width="112" height="112" rx="14" fill="#0d0824" stroke="#ffffff24" stroke-width="2"/>'+
      '<path d="M18 96Q44 78 66 56L89 35L79 23Q52 46 32 72Z" fill="url(#'+gid+'a)" opacity=".9"/>'+
      '<path d="M24 90Q48 72 72 47L85 33L79 27Q55 51 35 74Z" fill="url(#'+gid+'b)"/>'+
      '<circle cx="83" cy="31" r="22" fill="url(#'+gid+'h)" opacity=".85"/>'+
      '<circle cx="83" cy="31" r="11" fill="'+t.inner+'" stroke="#fff" stroke-width="2"/>'+
      '<circle cx="83" cy="31" r="5" fill="'+t.core+'"/>'+
      star(30,62,.85,t.stars[0],'tr-twinkle')+star(52,86,.72,t.stars[1]||t.stars[0],'tr-twinkle')+star(64,34,.9,t.stars[2]||t.stars[0],'tr-twinkle')+star(94,58,.65,t.stars[0])+
      '<circle cx="42" cy="48" r="2.6" fill="'+t.orbs[0]+'" opacity=".9"/><circle cx="72" cy="74" r="2.4" fill="'+t.orbs[1]+'" opacity=".85"/><circle cx="24" cy="80" r="2" fill="'+t.orbs[2]+'" opacity=".8"/></svg>';
  }
  window.GameTrails={list:TR,svg:trSVG,get:function(i){return TR[i]||TR[1];}};
  var page=document.createElement('div');page.id='profilePage';page.setAttribute('aria-hidden','true');
  page.innerHTML='<div class="pf-root"><div class="pf-hdr"><div class="pf-t" data-i="pf_t"></div></div><div class="pf-pc"><div class="pf-av" id="pfAv"><img id="pfAvI" alt=""></div><div class="pf-hr"><div class="pf-fl"><i></i></div><div class="pf-nm" id="pfNm"><span class="pf-name" id="pfName"></span><input class="pf-nin" id="pfNin" maxlength="16" autocomplete="off" spellcheck="false"><div class="pf-idr" id="pfIdr"><span data-i="pf_id"></span> <span class="y" id="pfId"></span></div></div><button class="pf-pen" id="pfPen" type="button"><svg viewBox="0 0 24 24"><path d="M3 21l1.2-5.2L16 4l4 4L8.2 19.8z" fill="#fff"/></svg></button><div class="pf-rk"><span data-i="pf_rank"></span> <span class="y" id="pfRk"></span></div><div class="pf-bar"><div class="pf-fill" id="pfFill"></div></div><div class="pf-star"><i></i><b id="pfLv">1</b></div><div class="pf-xp y" id="pfXp"></div></div></div><div class="pf-tabs"><button class="pf-tab on" data-m="info" type="button" data-i="pf_info"></button><button class="pf-tab" data-m="avatars" type="button" data-i="pf_avs"></button><button class="pf-tab" data-m="frames" type="button" data-i="pf_frs"></button></div><div class="pf-sc"><div class="pf-bd"><div class="pf-pn on" id="pfInfo"><div class="pf-cd pf-club"><svg viewBox="0 0 80 90" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="8 6" stroke-linejoin="round"><path d="M40 6l30 17v38L40 78 10 61V23z"/></svg><span data-i="pf_club"></span></div><div class="pf-two"><div class="pf-cd pf-sk pf-a"><b data-i="n_Blaze"></b><small data-i="r_standard"></small><button class="pe" data-m="striker" type="button"><svg viewBox="0 0 24 24"><path d="M3 21l1.2-5.2L16 4l4 4L8.2 19.8z" fill="#cfe0ff"/></svg></button><div class="pf-sw" id="pfSw"></div><div class="pf-rows"><div><span data-i="s_force"></span><i class="pf-seg" data-b="1"></i></div><div><span data-i="s_aim"></span><i class="pf-seg" data-b="1"></i></div><div><span data-i="s_time"></span><i class="pf-seg" data-b="1"></i></div></div></div><div class="pf-cd pf-sk pf-b"><b id="pfPkN"></b><small id="pfPkR"></small><button class="pe" data-m="men" type="button"><svg viewBox="0 0 24 24"><path d="M3 21l1.2-5.2L16 4l4 4L8.2 19.8z" fill="#cfe0ff"/></svg></button><div class="pf-mn" id="pfMn"></div></div></div><div class="pf-cd pf-win"><span data-i="pf_winnings"></span><span class="y" id="pfWin">0</span><img src="/assets/game/pf-win-icon.png" alt=""></div><div><div class="pf-cd pf-stats"><div><span data-i="pf_won"></span> <span class="y" id="pfGw"></span></div><div><span data-i="pf_rate"></span> <span class="y" id="pfWr"></span></div><div><span data-i="pf_cs"></span> <span class="y" id="pfCs"></span></div><div><span data-i="pf_bs"></span> <span class="y" id="pfBs"></span></div><div><span data-i="pf_wr"></span> <span class="y">-</span></div><div><span data-i="pf_cr"></span> <span class="y">-</span></div></div><div class="pf-cd pf-cal"><svg viewBox="0 0 32 32" fill="none" stroke="#dfe8ff" stroke-width="2" stroke-linecap="round"><rect x="3" y="6" width="26" height="22" rx="3"/><path d="M3 12h26M10 3v6M22 3v6M9 17h3M15 17h3M21 17h3M9 22h3M15 22h3"/></svg><span><span data-i="pf_created"></span> <span class="y" id="pfDt"></span></span></div></div></div><div class="pf-pn" id="pfSel"><div class="pf-ttl" id="pfTtl"></div><div class="pf-cd"><div class="pf-grid" id="pfGr"></div></div></div></div></div><div class="pf-ftr"><button class="pf-bk" id="pfBk" type="button" aria-label="Back"><svg viewBox="0 0 24 24" fill="#fff" stroke="#063a0c" stroke-width="1.2" stroke-linejoin="round"><path d="M2 12l9-8v5h11v6H11v5z"/></svg></button></div></div>';document.body.appendChild(page);
  var gr=$('pfGr'),mode='info',MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  [].forEach.call(page.querySelectorAll('.pf-seg'),function(e){var s='';for(var i=0;i<13;i++)s+='<i'+(i<1?' class="on"':'')+'></i>';e.innerHTML=s;});
  function need(l){return window.GameXP?GameXP.need(l):100+(l-1)*50;}
  function lvl(){return (window.GameHome&&GameHome.data&&GameHome.data.level)||S.lv||1;}
  function nm(){return S.name||('Guest_'+S.id);}
  function has(n){return !!S.unl&&S.unl.indexOf(n)>=0;}
  /* equipped power / puck; anything still locked counts as the default */
  function eqPower(){var i=S.pw|0;return i>0&&window.GamePower&&GamePower.names[i]&&has('power:'+GamePower.names[i])?i:0;}   /* equipped power (index) - only if it is unlocked; it works with EVERY striker */
  function eqPuck(){var i=S.mn|0;return i&&has('puck:'+GamePucks.names[i])?i:0;}
  function eqTrail(){var i=S.tr;if(i===undefined||i===null)return 1;i=i|0;return (window.GameTrails&&GameTrails.list[i])?i:1;}
  function eqStriker(){var n=S.stx;return n&&n!=='Blaze'&&has(n)?n:'Blaze';}   /* equipped striker = S.stx (the 'Use' button of the striker window; saved in the profile; a locked one counts as Blaze) */
  function render(){
    var l=lvl(),n=need(l),d=new Date(S.created);
    $('pfName').textContent=nm();$('pfId').textContent='Guest_'+S.id;
    $('pfRk').textContent=I18N.t('rk'+(l<5?0:l<10?1:l<20?2:3));
    $('pfLv').textContent=l;$('pfXp').textContent=Math.floor(S.xp)+'/'+n;$('pfFill').style.width=Math.min(100,S.xp/n*100)+'%';
    $('pfWin').textContent=S.coins;$('pfGw').textContent=I18N.t('pf_of').replace('{w}',S.w).replace('{p}',S.p);$('pfWr').textContent=(S.p?Math.round(S.w/S.p*100):0)+'%';
    $('pfCs').textContent=S.cs;$('pfBs').textContent=S.bs;$('pfDt').textContent=d.getDate()+' '+I18N.t('mon'+d.getMonth())+' '+d.getFullYear();
    if([13,16,19,21].indexOf(S.fr)>=0){S.fr=0;save();}
    var avs=getAV();
    if(S.av>=avs.length)S.av=0;
    var curAv=avs[S.av]||avs[0];
    $('pfAv').style.setProperty('--c',FR[S.fr]);$('pfAvI').src=curAv;$('hAvatar').style.setProperty('--fc',FR[S.fr]);
    $('pfAv').className='pf-av f'+(S.fr+1);$('hAvatar').classList.remove.apply($('hAvatar').classList,Array.from($('hAvatar').classList).filter(function(c){return /^f\d+$/.test(c);}));$('hAvatar').classList.add('f'+(S.fr+1));
    var pw=eqPower(),pk=eqPuck();$('pfSw').innerHTML=GamePower.html(pw,'m');$('pfSw').style.filter=pw?'drop-shadow(0 0 1.4vw '+GamePower.color(pw)+')':'none';$('pfMn').innerHTML=mnSVG(pk);
    $('pfPkN').textContent=I18N.t('k_'+GamePucks.names[pk]);$('pfPkR').textContent=I18N.t('r_'+(GamePucks.rar[pk]||'standard'));
    if(window.GameHome&&GameHome.setAvatar)GameHome.setAvatar(curAv);
    document.dispatchEvent(new Event('profilechange'));
  }
  function items(n,cur,fill,key,list){
    gr.innerHTML='';for(var j=0;j<n;j++){var i=list?list[j]:j;var b=document.createElement('button');b.type='button';b.className='pf-it'+(i===cur?' sel':'');b.setAttribute('data-i',i);b.innerHTML=fill(i);gr.appendChild(b);}
    gr.onclick=function(e){var b=e.target.closest('.pf-it');if(!b)return;S[key]=+b.getAttribute('data-i');save();render();show(mode);document.dispatchEvent(new Event('profileuserchange'));};
  }
  function box(i,a){return '<div class="pf-bx pf-frame-'+(i+1)+'" style="--c:'+FR[i]+'">'+(a?'<img src="'+a+'" alt="">':'<span class="pf-frame-empty"></span>')+'</div>';}

  function setGooglePhoto(url,selectAvatar){
    if(!url)return;
    window.GameGooglePhoto=url;
    try{localStorage.setItem('cf_google_photo',url);}catch(_){}
    AV=getAV();
    if(selectAvatar){S.av=0;}
    save();
    if(S.av===0||selectAvatar){
      var curAv=AV[S.av]||AV[0]||'';
      if(curAv&&$('hAvImg'))$('hAvImg').src=curAv;
      if(curAv&&$('pfAvI'))$('pfAvI').src=curAv;
      if(curAv&&window.GameHome&&GameHome.setAvatar)GameHome.setAvatar(curAv);
    }
    render();
    if(mode==='avatars')show('avatars');
    if(selectAvatar){document.dispatchEvent(new Event('profileuserchange'));}
  }

  var tmPhoto=0;
  function toastPhoto(k){
    var el=$('toast');if(!el||!window.I18N)return;
    el.textContent=I18N.t(k)||k;el.classList.add('on');clearTimeout(tmPhoto);
    tmPhoto=setTimeout(function(){el.classList.remove('on');},2200);
  }

  function refreshGooglePhoto(btn){
    if(btn)btn.classList.add('loading');
    var immediate=window.GameGooglePhoto||(window.authState&&window.authState.user&&window.authState.user.photoURL)||'';
    if(!immediate){try{immediate=localStorage.getItem('cf_google_photo')||'';}catch(_){}}
    if(immediate){
      var cleanImm=immediate.split('?t=')[0].split('&t=')[0];
      var fastBust=cleanImm+(cleanImm.indexOf('?')>=0?'&':'?')+'t='+Date.now();
      setGooglePhoto(fastBust,true);
    }

    var isDone=false;
    function finish(ok,photoUrl){
      if(isDone)return;isDone=true;
      if(btn){
        btn.classList.remove('loading');btn.classList.add('done');
        setTimeout(function(){btn.classList.remove('done');},800);
      }
      var target=photoUrl||immediate||'';
      if(target){
        var clean=target.split('?t=')[0].split('&t=')[0];
        var fresh=clean+(clean.indexOf('?')>=0?'&':'?')+'t='+Date.now();
        setGooglePhoto(fresh,true);
        toastPhoto('g_photo_ok');
      }else if(!window.authState||!window.authState.signedIn){
        toastPhoto('g_photo_signin');
      }else{
        toastPhoto('g_photo_ok');
      }
    }

    var listener=function(e){
      document.removeEventListener('cf:photo_refresh_done',listener);
      var d=(e&&e.detail)||{};
      finish(d.ok,d.photo);
    };
    document.addEventListener('cf:photo_refresh_done',listener,{once:true});
    try{window.parent.postMessage({type:'cf:refresh_google_photo'},'*');}catch(_){}
    setTimeout(function(){
      document.removeEventListener('cf:photo_refresh_done',listener);
      finish(false,'');
    },1500);
  }
  function show(m){
    mode=m;var info=m==='info';$('pfInfo').classList.toggle('on',info);$('pfSel').classList.toggle('on',!info);
    [].forEach.call(page.querySelectorAll('.pf-tab'),function(t){t.classList.toggle('on',t.getAttribute('data-m')===m);});
    if(info)return;
    $('pfTtl').textContent='';
    if(m==='avatars'){
      var avs=getAV();
      var lbl=window.I18N?I18N.t('av_g_lbl'):'১ম অ্যাভাটার: আপনার জিমেইল ফটো';
      var btnTx=window.I18N?I18N.t('av_g_refresh'):'নতুন ছবি লোড';
      $('pfTtl').innerHTML='<div class="pf-av-bar"><span class="pf-av-lbl">'+lbl+'</span><button class="pf-bar-load-btn" id="pfBarLoad" type="button"><svg class="pf-spin-ic" viewBox="0 0 24 24"><path fill="currentColor" d="M17.65 6.35A7.958 7.958 0 0 0 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08A5.99 5.99 0 0 1 12 18c-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"/></svg><span>'+btnTx+'</span></button></div>';
      var barLoad=$('pfBarLoad');
      if(barLoad){barLoad.onclick=function(){refreshGooglePhoto(barLoad);};}
      items(avs.length,S.av,function(i){
        var h=box(S.fr,avs[i]);
        if(i===0)h+='<span class="pf-g-tag">G</span>';
        return h;
      },'av');
    }
    else if(m==='frames'){var squareFrames=[];for(var fi=0;fi<FR.length;fi++){if([13,16,19,21].indexOf(fi)<0)squareFrames.push(fi);}if([13,16,19,21].indexOf(S.fr)>=0){S.fr=0;save();render();}items(squareFrames.length,S.fr,function(i){return box(i,'');},'fr',squareFrames);}
  }
  function edit(on,cancel){var r=$('pfNm'),i=$('pfNin');
    if(on){i.value=nm();r.classList.add('ed');i.focus();i.select();}
    else if(r.classList.contains('ed')){r.classList.remove('ed');if(!cancel){var v=i.value.replace(/\s+/g,' ').trim().slice(0,16);S.name=(v&&v!=='Guest_'+S.id)?v:'';save();render();document.dispatchEvent(new Event('profileuserchange'));}}}
  function open(){render();show('info');page.classList.add('on');page.setAttribute('aria-hidden','false');}
  function close(){edit(false,true);page.classList.remove('on');page.setAttribute('aria-hidden','true');}
  $('hAvatar').onclick=open;$('pfBk').onclick=close;
  /* pencil -> popup: type a name (max 10 letters) and press Save */
  var NMT={en:{t:'Set Name',ph:'Enter your name',save:'Save',err:'Please enter a name',max:'Max 10 letters'},bn:{t:'নাম সেট করুন',ph:'আপনার নাম লিখুন',save:'সেভ',err:'একটি নাম লিখুন',max:'সর্বোচ্চ ১০ অক্ষর'},hi:{t:'नाम सेट करें',ph:'अपना नाम लिखें',save:'सेव',err:'कृपया नाम लिखें',max:'अधिकतम 10 अक्षर'},ar:{t:'تعيين الاسم',ph:'اكتب اسمك',save:'حفظ',err:'يرجى إدخال اسم',max:'10 أحرف كحد أقصى'}};
  function NL(){var l='en';try{l=I18N.get();}catch(e){}return NMT[l]||NMT.en;}
  var np=document.createElement('div');np.id='nmPop';np.setAttribute('aria-hidden','true');
  np.innerHTML='<div class="nm-p"><button class="nm-x" type="button" aria-label="Close">&#10005;</button><h3 id="nmT"></h3><div class="nm-b"><input id="nmIn" maxlength="10" autocomplete="off" spellcheck="false"><div class="nm-row"><span id="nmE" class="nm-e"></span><span id="nmC" class="nm-c">0/10</span></div><button class="nm-save" id="nmS" type="button"></button></div></div>';
  document.body.appendChild(np);
  var nin=np.querySelector('#nmIn');
  function nmCount(){np.querySelector('#nmC').textContent=nin.value.length+'/10';}
  function nmOpen(on){np.classList.toggle('on',!!on);np.setAttribute('aria-hidden',on?'false':'true');
    if(on){var l=NL();np.querySelector('#nmT').textContent=l.t;nin.placeholder=l.ph;np.querySelector('#nmS').textContent=l.save;np.querySelector('#nmE').textContent=l.max;np.querySelector('#nmE').classList.remove('bad');
      nin.value=nm().slice(0,10);nmCount();setTimeout(function(){nin.focus();nin.select();},60);}else nin.blur();}
  function nmSave(){var l=NL(),v=nin.value.replace(/\s+/g,' ').trim().slice(0,10),e=np.querySelector('#nmE');
    if(!v){e.textContent=l.err;e.classList.add('bad');nin.focus();return;}
    S.name=(v!=='Guest_'+S.id)?v:'';save();render();document.dispatchEvent(new Event('profileuserchange'));nmOpen(false);}
  nin.addEventListener('input',nmCount);
  nin.addEventListener('keydown',function(e){if(e.key==='Enter')nmSave();else if(e.key==='Escape')nmOpen(false);});
  np.querySelector('#nmS').onclick=nmSave;np.querySelector('.nm-x').onclick=function(){nmOpen(false);};
  np.addEventListener('click',function(e){if(e.target===np)nmOpen(false);});
  $('pfPen').onclick=function(){nmOpen(true);};
  $('pfNin').addEventListener('keydown',function(e){if(e.key==='Enter')edit(false);else if(e.key==='Escape')edit(false,true);});
  $('pfNin').addEventListener('blur',function(){setTimeout(function(){edit(false);},120);});
  $('pfIdr').onclick=function(){var v='Guest_'+S.id;if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(v).then(function(){},function(){});};
  $('pfAv').onclick=function(){show('avatars');};
  page.addEventListener('click',function(e){var t=e.target.closest('.pf-tab,.pe');if(!t)return;var m=t.getAttribute('data-m');
    if(m!=='striker'&&m!=='men'){show(m);return;}
    close();var sp=document.getElementById('settingsPage');if(sp){sp.classList.remove('on');sp.setAttribute('aria-hidden','true');}
    if(window.GameEquipment)GameEquipment.open(m==='men'?'pucks':'strikers');});
  document.addEventListener('langchange',render);
  function addXP(n){var l=lvl(),up=false;S.xp=Math.max(0,S.xp+(+n||0));while(l<200&&S.xp>=need(l)){S.xp-=need(l);l++;up=true;}if(l>=200)S.xp=Math.min(S.xp,need(200));if(up&&window.GameHome&&GameHome.setLevel)GameHome.setLevel(l);S.lv=l;save();render();}
  function recordGame(won,w){S.p++;if(won){S.w++;S.cs++;if(S.cs>S.bs)S.bs=S.cs;S.coins+=(+w||0);}else S.cs=0;save();render();}
  save();render();
  window.GameProfile={open:open,close:close,addXP:addXP,recordGame:recordGame,has:has,power:eqPower,puck:eqPuck,trail:eqTrail,striker:eqStriker,setStriker:function(n){S.stx=n;save();render();document.dispatchEvent(new Event('profileuserchange'));},
    setPower:function(i){S.pw=i|0;save();render();document.dispatchEvent(new Event('profileuserchange'));},setPuck:function(i){S.mn=i;save();render();document.dispatchEvent(new Event('profileuserchange'));},
    setTrail:function(i){S.tr=Math.max(0,Math.min((window.GameTrails?GameTrails.list.length-1:6),i|0));save();render();document.dispatchEvent(new Event('profileuserchange'));},
    unlock:function(n){S.unl=S.unl||[];if(!has(n))S.unl.push(n);save();render();document.dispatchEvent(new Event('profileuserchange'));},
    avatars:getAV,frames:FR,get:function(){return S;},
    load:function(o){for(var k in S)delete S[k];for(var k2 in o)S[k2]=o[k2];if(S.tr===undefined||S.tr===null)S.tr=1;save();render();},
    setGooglePhoto:setGooglePhoto,refreshGooglePhoto:refreshGooglePhoto};
})();

/* === #28 accounts-js (L1906) === */

/* =====================================================================
   ACCOUNTS + LOCAL DATABASE (separate module)
   - Tap "Play as Guest" -> Connecting screen -> a NEW guest account (new
     Guest_<number>) is created in the phone's IndexedDB -> account is
     opened in the game -> Home screen.
   - Everything the game saves (wallet, profile, stats, settings, language,
     match results) is mirrored into that account's record automatically.
   Public: GameAccounts.enter('guest'|'google'), .current(), .list(),
           .logMatch(obj), .flush()
   To add data to the database later: just save it with localStorage in
   one of the WATCH keys below, or add the key to WATCH.
   ===================================================================== */
(function(){
  var DB_NAME='horizonarena_db',DB_VER=1,WATCH={'horizonarena_wallet':1,'carrom_profile_v2':1,'horizonarena_settings':1,'horizonarena_lang':1};
  var $=function(i){return document.getElementById(i)};
  var ov=$('connecting'),txt=$('cnTxt'),tip=$('cnTip'),cur=null,db=null,busy=false,timer=null,tipT=null;

  // ---------- IndexedDB (every call is safe: if it fails the game still works) ----------
  function open(){
    if(db)return Promise.resolve(db);
    return new Promise(function(ok){
      try{
        var r=indexedDB.open(DB_NAME,DB_VER);
        r.onupgradeneeded=function(){var d=r.result;if(!d.objectStoreNames.contains('accounts'))d.createObjectStore('accounts',{keyPath:'id'});
          if(!d.objectStoreNames.contains('meta'))d.createObjectStore('meta',{keyPath:'key'});};
        r.onsuccess=function(){db=r.result;ok(db);};
        r.onerror=r.onblocked=function(){ok(null);};
      }catch(e){ok(null);}
    });
  }
  function tx(store,mode,fn){
    return open().then(function(d){return new Promise(function(ok){
      if(!d)return ok(null);
      try{var t=d.transaction(store,mode),s=t.objectStore(store),rq=fn(s);
        t.oncomplete=function(){ok(rq&&rq.result!==undefined?rq.result:true);};t.onerror=t.onabort=function(){ok(null);};}
      catch(e){ok(null);}
    });});
  }
  function put(store,v){return tx(store,'readwrite',function(s){return s.put(v);});}
  function get(store,k){return tx(store,'readonly',function(s){return s.get(k);});}
  function all(store){return tx(store,'readonly',function(s){return s.getAll();});}

  // ---------- reading the game's current data ----------
  function rd(k){try{return JSON.parse(localStorage.getItem(k)||'null');}catch(e){return null;}}
  function snapshot(){
    if(!cur)return null;
    cur.wallet=rd('horizonarena_wallet')||cur.wallet;
    cur.profile=rd('carrom_profile_v2')||cur.profile;
    cur.settings=rd('horizonarena_settings')||cur.settings;
    try{cur.lang=localStorage.getItem('horizonarena_lang')||cur.lang;}catch(e){}
    cur.updated=Date.now();
    return cur;
  }
  function flush(){clearTimeout(timer);timer=null;var a=snapshot();return a?put('accounts',a):Promise.resolve();}
  function sched(){if(!cur||timer)return;timer=setTimeout(flush,350);}
  // every game save to a watched key is copied into the database
  var _set=Storage.prototype.setItem;
  Storage.prototype.setItem=function(k){_set.apply(this,arguments);if(WATCH[k])sched();};
  document.addEventListener('visibilitychange',function(){if(document.hidden)flush();});
  window.addEventListener('pagehide',flush);

  // ---------- creating a brand-new guest ----------
  function newId(used){var id;do{id=String(100000000+Math.floor(Math.random()*900000000));}while(used[id]);return id;}
  function defaultProfile(id){return {id:id,name:'',created:Date.now(),xp:0,lv:1,p:0,w:0,cs:0,bs:0,coins:0,av:0,fr:0,st:0,mn:0,tr:1};}
  // Same phone + same data = same guest. A new guest is made only the very first time,
  // or after the phone's game data / storage was cleared (then the old guest is gone for good).
  function findGuest(){
    return all('accounts').then(function(list){
      list=(list||[]).filter(function(a){return a&&a.type==='guest';});
      if(!list.length)return null;
      return get('meta','lastAccount').then(function(m){
        var hit=m&&list.filter(function(a){return a.id===m.id;})[0];
        if(hit)return hit;
        list.sort(function(a,b){return (b.updated||0)-(a.updated||0);});return list[0];
      });
    });
  }
  function createGuest(){
    return all('accounts').then(function(list){
      var used={};(list||[]).forEach(function(a){used[a.id]=1;});
      var id=newId(used),now=Date.now();
      var settings=rd('horizonarena_settings')||{sound:true,music:true,vibration:true};
      var lang='en';try{lang=localStorage.getItem('horizonarena_lang')||'en';}catch(e){}
      var a={id:id,username:'Guest_'+id,type:'guest',created:now,lastLogin:now,updated:now,
        wallet:{coins:5000,gems:20,level:1,avatar:''},profile:defaultProfile(id),settings:settings,lang:lang,matches:[],tutPending:true};
      return put('accounts',a).then(function(){return put('meta',{key:'lastAccount',id:id});}).then(function(){return a;});
    });
  }
  // put the account's data into the game screens
  function apply(a){
    cur=a;
    if(window.GameGooglePhoto&&(!a.profile||(a.profile.av|0)===0)&&a.wallet){a.wallet.avatar=window.GameGooglePhoto;}
    if(window.GameHome&&GameHome.load)GameHome.load(a.wallet);
    if(window.GameProfile&&GameProfile.load)GameProfile.load(a.profile);
    flush();
  }

  // ---------- Connecting screen ----------
  var TIPS=['tip1','tip2','tip3','tip4'],tipI=0;
  function t(k){return window.I18N?I18N.t(k):k;}
  function setMsg(k){txt.textContent=t(k);}
  function showTip(){tip.textContent=t(TIPS[tipI%TIPS.length]);}
  function show(){
    tipI=Math.floor(Math.random()*TIPS.length);showTip();
    ov.classList.add('on');ov.setAttribute('aria-hidden','false');
    tipT=setInterval(function(){tipI++;showTip();},2600);
  }
  function hide(){ov.classList.remove('on');ov.setAttribute('aria-hidden','true');clearInterval(tipT);}
  function wait(ms){return new Promise(function(r){setTimeout(r,ms);});}
  document.addEventListener('langchange',function(){if(ov.classList.contains('on')){showTip();}});

  function showWelcomeBonus(acc){
    /* wait until the first loading screen has finished, so the pop-up never covers it */
    var cn=document.getElementById('connecting'),ld=document.getElementById('app');
    /* only when NO loading / connecting screen is visible any more (and the home screen is really showing) */
    if(!window.__loadDone||(cn&&cn.classList.contains('on'))||!document.body.classList.contains('show-home')||document.body.classList.contains('auto-in')&&cn&&getComputedStyle(cn).visibility!=='hidden'){setTimeout(function(){showWelcomeBonus(acc);},250);return;}
    if(!acc._wbWait){acc._wbWait=1;setTimeout(function(){showWelcomeBonus(acc);},600);return;}
    var old=document.getElementById('welcomeBonusPop');if(old)old.remove();
    var pop=document.createElement('div');pop.id='welcomeBonusPop';pop.setAttribute('role','dialog');pop.setAttribute('aria-modal','true');
    pop.innerHTML='<div class="wb-card"><button type="button" class="wb-x" aria-label="Close">\u2715</button><h3>'+t('welcome_bonus_title')+'</h3>'+
      '<div class="wb-b"><div class="wb-gift"><span>\ud83e\ude99 5,000</span><span>\ud83d\udc8e 20</span></div><p>'+t('welcome_bonus_msg')+'</p><button type="button" class="wb-ok">'+t('welcome_bonus_ok')+'</button></div></div>';
    pop.onclick=function(e){if(e.target.closest('.wb-ok,.wb-x'))pop.remove();};
    document.body.appendChild(pop);
  }

  var pendingAccOverride=null;
  function syncExternal(accObj){
    if(!accObj)return;
    pendingAccOverride=accObj;
    cur=accObj;
    try{
      put('accounts',accObj);
      put('meta',{key:'lastAccount',id:accObj.id});
      put('meta',{key:'session',id:accObj.id,open:true});
    }catch(_){}
  }

  function enter(type,opts){
    opts=opts||{};
    if(opts.acc&&opts.acc.type==='google'){pendingAccOverride=opts.acc;}
    if(busy)return Promise.resolve();busy=true;
    show();setMsg('cn_connect');
    var acc=null,fresh=false;
    try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();}catch(e){} // ask the phone not to auto-delete our data
    return wait(opts.auto?0:60)
      .then(function(){return pendingAccOverride||opts.acc||findGuest();})
      .then(function(a){
        if(pendingAccOverride)a=pendingAccOverride;
        if(a){acc=a;setMsg('cn_load');return wait(0);}
        fresh=true;setMsg('cn_create');
        return createGuest().then(function(n){acc=n;return wait(0);}).then(function(){setMsg('cn_db');return wait(0);});})
      .then(function(){if(pendingAccOverride){acc=pendingAccOverride;fresh=false;}acc.lastLogin=Date.now();return put('meta',{key:'lastAccount',id:acc.id}).then(function(){return put('meta',{key:'session',id:acc.id,open:true});});})
      .then(function(){setMsg('cn_open');if(pendingAccOverride)acc=pendingAccOverride;apply(acc);return wait(0);})
      .then(function(){
        document.body.classList.add('show-home');$('home').setAttribute('aria-hidden','false');
        return wait(opts.auto?0:60);})
      .then(function(){hide();busy=false;if(fresh)showWelcomeBonus(acc);})
      .catch(function(){hide();busy=false;});
  }

  var A={
    en:{welcome_bonus_title:'Welcome Bonus!',welcome_bonus_msg:'You received 5,000 Coins and 20 Diamonds for free!',welcome_bonus_ok:'Let’s Play',cn_connect:'Connecting',cn_create:'Creating guest account',cn_load:'Loading your account',cn_db:'Saving to local database',cn_open:'Opening your account',
      tip1:'Tip: Win matches to win chests',tip2:'Tip: Aim carefully, the queen needs a cover',tip3:'Tip: Pocket your own pieces to score',tip4:'Tip: Your progress is saved on this phone'},
    bn:{welcome_bonus_title:'স্বাগতম বোনাস!',welcome_bonus_msg:'আপনি ফ্রিতে ৫,০০০ Coins এবং ২০ Diamonds পেয়েছেন!',welcome_bonus_ok:'খেলা শুরু করুন',cn_connect:'সংযোগ হচ্ছে',cn_create:'গেস্ট অ্যাকাউন্ট তৈরি হচ্ছে',cn_load:'আপনার অ্যাকাউন্ট লোড হচ্ছে',cn_db:'লোকাল ডাটাবেজে সেভ হচ্ছে',cn_open:'আপনার অ্যাকাউন্ট খোলা হচ্ছে',
      tip1:'টিপ: ম্যাচ জিতে চেস্ট জিতুন',tip2:'টিপ: সাবধানে টার্গেট করুন, কুইনের কভার লাগে',tip3:'টিপ: নিজের গুটি পকেটে ফেলে পয়েন্ট নিন',tip4:'টিপ: আপনার অগ্রগতি এই ফোনেই সেভ থাকে'},
    hi:{welcome_bonus_title:'स्वागत बोनस!',welcome_bonus_msg:'आपको मुफ्त में 5,000 Coins और 20 Diamonds मिले!',welcome_bonus_ok:'चलें खेलें',cn_connect:'कनेक्ट हो रहा है',cn_create:'गेस्ट अकाउंट बन रहा है',cn_load:'आपका अकाउंट लोड हो रहा है',cn_db:'लोकल डेटाबेस में सेव हो रहा है',cn_open:'आपका अकाउंट खुल रहा है',
      tip1:'टिप: मैच जीतकर चेस्ट जीतें',tip2:'टिप: ध्यान से निशाना लगाएँ, क्वीन को कवर चाहिए',tip3:'टिप: अपनी गोटियाँ पॉकेट करके स्कोर करें',tip4:'टिप: आपकी प्रगति इसी फ़ोन में सेव रहती है'},
    ar:{welcome_bonus_title:'مكافأة الترحيب!',welcome_bonus_msg:'لقد حصلت مجانًا على 5,000 عملة و20 ماسة!',welcome_bonus_ok:'هيا نلعب',cn_connect:'جارٍ الاتصال',cn_create:'جارٍ إنشاء حساب الضيف',cn_load:'جارٍ تحميل حسابك',cn_db:'جارٍ الحفظ في قاعدة البيانات المحلية',cn_open:'جارٍ فتح حسابك',
      tip1:'نصيحة: اربح المباريات لتربح الصناديق',tip2:'نصيحة: صوّب بعناية، الملكة تحتاج إلى غطاء',tip3:'نصيحة: أدخل قطعك في الجيب لتسجّل',tip4:'نصيحة: تقدمك محفوظ على هذا الهاتف'}
  };
  if(window.I18N)for(var l in A)I18N.add(l,A[l]);

  // called when loading finishes: resolves true if an open account was entered automatically
  function tryAuto(force){
    if(!force&&navigator.onLine===false)return Promise.resolve(false);   // offline -> login page
    return get('meta','session').then(function(s){
      if(!s||!s.open)return null;
      return get('accounts',s.id);
    }).then(function(a){
      if(!a)return false;
      document.body.classList.add('auto-in');
      return enter(a.type,{acc:pendingAccOverride||a,auto:true}).then(function(){return true;});
    }).catch(function(){return false;});
  }
  // sign out: next start shows the login page (the data stays on the phone)
  function logout(){pendingAccOverride=null;return flush().then(function(){var id=cur&&cur.id;cur=null;return put('meta',{key:'session',id:id,open:false});});}

  /* delete the signed-in guest for ever: its record, the "last account" / "session" marks and every phone-storage key that carries its id */
  function remove(){
    var id=cur&&cur.id;if(!id)return Promise.resolve(false);
    clearTimeout(timer);timer=null;cur=null;pendingAccOverride=null;
    try{var ks=[],i,k;for(i=0;i<localStorage.length;i++){k=localStorage.key(i);if(k&&k.indexOf(id)>-1)ks.push(k);}ks.forEach(function(x){try{localStorage.removeItem(x);}catch(e){}});}catch(e){}
    return tx('accounts','readwrite',function(s){return s.delete(id);})
      .then(function(){return tx('meta','readwrite',function(s){return s.delete('lastAccount');});})
      .then(function(){return tx('meta','readwrite',function(s){return s.delete('session');});})
      .then(function(){return true;});
  }
  window.GameAccounts={
    enter:enter,tryAuto:tryAuto,logout:logout,remove:remove,syncExternal:syncExternal,
    current:function(){return cur;},
    list:function(){return all('accounts').then(function(l){return l||[];});},
    // call after every finished match, e.g. GameAccounts.logMatch({mode:'carrom',won:true,score:12})
    logMatch:function(m){if(!cur)return;m=m||{};m.t=Date.now();(cur.matches=cur.matches||[]).push(m);if(cur.matches.length>200)cur.matches.shift();flush();},
    flush:flush
  };
  open(); // warm the database during loading
})();

/* === #29 inline-script (L2100) === */

/* ---------- Striker slider bars ----------
   value: 0 = screen left, 1 = screen right.
   For the striker later: GameStrikerBar.get('top'|'bottom'), GameStrikerBar.onChange=function(side,value){} */
(function(){
  var match=document.getElementById('offMatch'),bars={};
  var disc=document.getElementById('bStriker');
  /* end circles of the two baselines, measured on the board picture */
  var X0=.2315,X1=.7655,Y={top:.1668,bottom:.8502};
  function place(){
    if(api.busy)return;
    disc.style.left=(X0+bars[api.active].v*(X1-X0))*100+'%';
    disc.style.top=Y[api.active]*100+'%';
  }
  function cutTrail(){if(window.GameTrailFX&&GameTrailFX.cut)GameTrailFX.cut();}
  function use(side){
    if(api.active!==side)cutTrail();
    api.active=side;for(var k in bars)bars[k].el.classList.toggle('idle',k!==side);place();
  }
  var api=window.GameStrikerBar={onChange:null,active:'bottom',
    get:function(side){return bars[side].v;},
    set:function(side,v,force){
      var b=bars[side];if(b.locked&&!force)return;v=Math.max(0,Math.min(1,v));if(v===b.v)return;
      b.v=v;b.el.style.setProperty('--v',v);b.el.setAttribute('aria-valuenow',Math.round(v*100));
      if(side===api.active){
        place();
        if(!api.busy&&!b.locked&&window.GameTrailFX&&GameTrailFX.moveSlide){
          GameTrailFX.moveSlide(X0+v*(X1-X0),Y[side],side,!!force);
        }
      }
      if(api.onChange)api.onChange(side,v);
    }};
  Array.prototype.forEach.call(match.querySelectorAll('.sbar'),function(el){
    var side=el.getAttribute('data-side'),pid=null;bars[side]={el:el,v:.5};
    function move(e){
      var r=el.getBoundingClientRect(),h=r.height;
      api.set(side,(e.clientX-r.left-h/2)/(r.width-h));
    }
    el.addEventListener('pointerdown',function(e){
      if(pid!==null||e.button>0||bars[side].locked)return;
      use(side);pid=e.pointerId;try{el.setPointerCapture(pid);}catch(_){}
      move(e);e.preventDefault();
    });
    el.addEventListener('pointermove',function(e){if(e.pointerId===pid)move(e);});
    function end(e){if(e.pointerId===pid)pid=null;}
    el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);el.addEventListener('lostpointercapture',end);
    el.addEventListener('keydown',function(e){
      var d=e.key==='ArrowLeft'?-.05:e.key==='ArrowRight'?.05:0;
      if(d&&!bars[side].locked){use(side);api.set(side,bars[side].v+d);e.preventDefault();}
    });
  });
  /* ---- rules: when one player hits, the other player's bar freezes in the middle and goes dark ---- */
  function lock(side,on){
    var b=bars[side];b.locked=on;b.el.classList.toggle('locked',on);b.el.setAttribute('aria-disabled',on?'true':'false');
    if(on)api.set(side,.5,true);
  }
  api.lockedSide=null;
  api.hit=function(side){side=side||api.active;var opp=side==='top'?'bottom':'top';lock(side,false);lock(opp,true);api.lockedSide=opp;use(side);};
  api.turn=function(side){cutTrail();lock('top',false);lock('bottom',false);api.lockedSide=null;use(side||api.active);};
  api.foul=function(side){cutTrail();if(document.body.classList.contains('tut-on')){api.turn(side||api.active);return;}api.hit((side||api.active)==='top'?'bottom':'top');};   /* foul: opponent's turn, my bar goes dark and my striker sits in the middle */
  api.release=function(){cutTrail();api.turn('bottom');api.set('top',.5);api.set('bottom',.5);};
  /* power effect on the board striker: the equipped power is drawn round WHATEVER striker is in use (the ring is a child of the one board striker,
     so it always has that striker's centre, size and position). Its visibility (only while the striker is in the hand) is handled by power-state-js. */
  var bp=document.getElementById('bPower'),bpKey=null;
  api.refreshPower=function(){
    var pw=0;try{pw=(window.GameProfile&&GameProfile.power)?GameProfile.power():0;}catch(_){}
    var key=pw+'|'+(window.GamePower?1:0);
    if(bp&&key!==bpKey){bpKey=key;bp.innerHTML=(pw>0&&window.GamePower)?GamePower.art(pw,'bd',false):'';}
    disc.style.filter='none';   // the power never changes the striker picture itself
  };
  document.addEventListener('profilechange',function(){api.refreshPower();});
  document.addEventListener('loadingDone',function(){api.refreshPower();});
  api.place=place;api.busy=false;
  use('bottom');api.refreshPower();
  var was=false; /* every new match starts with both knobs in the middle */
  new MutationObserver(function(){
    var on=match.classList.contains('on');
    if(on&&!was){api.release();api.refreshPower();}
    was=on;
  }).observe(match,{attributes:true,attributeFilter:['class']});
})();

/* === #31 equip-js (L2308) === */

/* ---------- Equipment page: Strikers, Powers, Pucks ----------
   Boxes (later) unlock items with:  GameEquipment.unlock('Comet')  /  ('power:Blade')  /  ('puck:Gold') */
(function(){
  var home=document.getElementById('home'),nav=home.querySelector('.h-nav'),$=function(i){return document.getElementById(i)};
  function T(k,tag,cls){return '<'+tag+(cls?' class="'+cls+'"':'')+' data-i="'+k+'"></'+tag+'>';}
  function turn(n,shape){var s='';for(var i=0;i<n;i++)s+='<g transform="rotate('+(i*360/n)+' 50 50)">'+shape+'</g>';return s;}
  var ART={
    comet:['#8d7bff','#2a1470','#07021f','<path d="M20 74Q34 40 66 28Q52 44 62 52Q46 52 20 74Z" fill="#6fe8ff"/><circle cx="63" cy="37" r="13" fill="#fff6b0"/><circle cx="63" cy="37" r="7" fill="#fff"/><g fill="#fff"><circle cx="30" cy="30" r="2"/><circle cx="73" cy="68" r="2.5"/><circle cx="45" cy="76" r="1.5"/></g>'],
    thunder:['#ffd93b','#33235c','#0d0720','<path d="M57 17L30 55h17l-6 28 30-42H53z" fill="#ffe13d" stroke="#fff7c0" stroke-width="2" stroke-linejoin="round"/>'],
    flame:['#ff8a3d','#6a0f1c','#1e0308','<path d="M50 17C66 36 73 46 73 60a23 23 0 01-46 0C27 49 34 43 39 34C41 45 46 46 49 48C53 38 52 29 50 17Z" fill="#ff7a14"/><path d="M50 47C60 58 62 63 61 69a11 11 0 01-22 0C39 61 46 57 50 47Z" fill="#ffe14a"/>'],
    ocean:['#bdf6ff','#38d0e8','#06679a','<g fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"><path d="M22 40q9-10 19 0t19 0t18 0"/><path d="M19 54q10-10 21 0t21 0t20 0"/><path d="M24 68q9-9 17 0t18 0t17 0"/></g>'],
    leaf:['#ffd76a','#0f8a78','#033b3a',turn(8,'<path d="M50 47C40 38 40 25 50 17C60 25 60 38 50 47Z" fill="#35e0a0" stroke="#ffe590" stroke-width="2"/>')+'<circle cx="50" cy="50" r="7" fill="#ffd23d"/>'],
    star:['#e8eefc','#34509a','#0a1640',turn(8,'<path d="M50 17L56 42H44Z" fill="#fff"/>')+'<circle cx="50" cy="50" r="13" fill="#ffd94a" stroke="#fff" stroke-width="3"/>'],
    shila:['#e6e0d6','#8a8378','#3b362f','<ellipse cx="40" cy="58" rx="15" ry="11" fill="#b8b1a5" stroke="#fff" stroke-width="2"/><ellipse cx="60" cy="43" rx="13" ry="10" fill="#d0c9bd" stroke="#fff" stroke-width="2"/><ellipse cx="62" cy="66" rx="9" ry="7" fill="#a39c90" stroke="#fff" stroke-width="2"/>'],
    bokul:['#fff4c8','#c9a44a','#5a4210',turn(5,'<ellipse cx="50" cy="30" rx="9" ry="14" fill="#fff8dc" stroke="#e8c35a" stroke-width="2"/>')+'<circle cx="50" cy="50" r="7" fill="#e8a020"/>'],
    vortex:['#7affd9','#0d5560','#021c26',turn(6,'<path d="M50 50C47 34 56 22 72 24C61 29 59 40 50 50Z" fill="#5cffd0"/>')+'<circle cx="50" cy="50" r="6" fill="#fff"/>'],
    wheel:['#ffffff','#fff','#e8e0f4',['#ff3b5c','#ff9a1f','#ffd91f','#35d04a','#1fb8ff','#4a52ff','#9a35ff','#ff45c0'].map(function(c,i){return '<path d="M50 50L50 18A32 32 0 0172.600 27.400Z" fill="'+c+'" transform="rotate('+i*45+' 50 50)"/>'}).join('')+'<circle cx="50" cy="50" r="9" fill="#fff"/>']};;
  function art(k){var a=ART[k],g='eqg-'+k;
    return '<svg viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="'+g+'" cx=".4" cy=".32" r=".75"><stop offset="0" stop-color="'+a[1]+'"/><stop offset="1" stop-color="'+a[2]+'"/></radialGradient></defs><circle cx="50" cy="50" r="48" fill="'+a[0]+'" stroke="#0007" stroke-width="2"/><circle cx="50" cy="50" r="40" fill="url(#'+g+')" stroke="#0006" stroke-width="2"/>'+a[3]+'<path d="M14 40A38 38 0 0166 14" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="4" stroke-linecap="round"/></svg>';}

  var CARDS=[
    ['Blaze','standard'],
    ['Comet','mythic','comet','eq_events',15],
    ['Thunder','mythic','thunder','eq_events',15],['Phoenix','mythic','flame','eq_events',15],
    ['Dhruva','legendary','star','eq_flash',15],['Rangdhanu','legendary','wheel','eq_flash',15],
    ['Mayur','epic','leaf','eq_flash',15],
    ['Sagar','rare','ocean','eq_flash',15],['Vortex','rare','vortex','eq_flash',15],
    ['Shila','standard','shila','eq_flash',15],['Bokul','standard','bokul','eq_flash',15]];
  var LOCK='<span class="eq-lock" aria-label="Locked"><svg viewBox="0 0 24 24"><path d="M7 11V8a5 5 0 0110 0v3" fill="none" stroke="#fff" stroke-width="2.6"/><rect x="4.5" y="10.5" width="15" height="11" rx="2.5" fill="#ffcc2e"/><circle cx="12" cy="15" r="1.7" fill="#5a3200"/><path d="M12 15v3.4" stroke="#5a3200" stroke-width="1.8"/></svg></span>';
  var BIGLOCK='<svg viewBox="0 0 34 40" aria-hidden="true"><path d="M8 18V12a9 9 0 0118 0v6" fill="none" stroke="#d9c2f2" stroke-width="5"/><rect x="2" y="16" width="30" height="23" rx="5" fill="#d9c2f2"/><circle cx="17" cy="26" r="3.5" fill="#33005e"/><rect x="15" y="27" width="4" height="8" fill="#33005e"/></svg>';
  var BOLT='<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 1l6 6 9-1 1 9 7 9-7 9-1 9-9-1-6 6-6-6-9 1-1-9-7-9 7-9 1-9 9 1z" fill="#ff9d14"/><circle cx="24" cy="24" r="14" fill="#ffd028"/><path d="M27 11L15 27h8l-3 11 13-17h-8z" fill="#7a2c00"/></svg>';
  function bars(top,step){
    return ['s_force','s_aim','s_time'].map(function(k,i){return '<span class="eq-stat"'+(top?' style="top:calc('+(top+i*step)+'*var(--q))"':'')+'>'+T(k,'span')+'<u>'+new Array(11).join('<i></i>')+'</u></span>';}).join('');
  }
  function lockedExtra(){return '<span class="eq-shade"></span>'+LOCK;}
  function strikerCard(c){
    var h='<button type="button" data-st="'+c[0]+'" class="eq-card '+c[1]+(c[2]?' locked':' using')+'">'+T('n_'+c[0],'b','eq-name')+T('r_'+c[1],'small','eq-rar');
    if(!c[2])h+=T('eq_using','span','eq-tag')+'<span class="eq-pw" id="eqBlazePw"></span>'+bars(198,28)+'<span class="eq-count">0/10</span><span class="eq-lv">1</span>';
    else h+='<span class="eq-rays"></span><span class="eq-disc">'+art(c[2])+'</span>'+T('eq_find','span','eq-find')+T(c[3],'span','eq-src')+'<span class="eq-count">0/'+c[4]+'</span>'+lockedExtra();
    return h+'</button>';
  }
  function powerCard(p,i){
    var h='<button type="button" class="eq-card power'+(i?' locked':'')+'" data-pw="'+i+'">'+T('p_'+p,'b','eq-name')+T('eq_using','span','eq-tag')+'<span class="eq-box">'+GamePower.art(i,'pc'+i,true)+'</span>';
    if(!i)h+=bars(220,23);
    else if(i===1)h+='<span class="eq-foot pts">'+T('eq_points','span')+'<span class="eq-ptsbar">'+BOLT+'0/20</span></span>';
    else h+='<span class="eq-foot">'+BIGLOCK+T('eq_prev','span')+'</span>';
    return h+'</button>';
  }
  var PRAR=GamePucks.rar;
  function puckCard(k,i){
    var h='<button type="button" class="eq-card '+PRAR[i]+(i?' locked':'')+'" data-pk="'+i+'">'+T('k_'+k,'b','eq-name')+T('r_'+PRAR[i],'small','eq-rar')+T('eq_using','span','eq-tag')+
      (i?'<span class="eq-rays"></span>':'')+'<span class="pk-art">'+GamePucks.svg(i)+'</span>';
    if(i)h+=T('eq_find','span','eq-find')+T('eq_events','span','eq-src')+'<span class="eq-count">0/100</span>'+lockedExtra();
    return h+'</button>';
  }

  function trailCard(t,i){
    return '<button type="button" class="eq-card '+t.rar+'" data-tr="'+i+'">'+T(t.key,'b','eq-name')+T('r_'+t.rar,'small','eq-rar')+T('eq_using','span','eq-tag')+
      '<span class="tr-art">'+GameTrails.svg(i)+'</span></button>';
  }

  var page=document.createElement('div');page.id='equipPage';
  var TABS=[['eq_st','strikers'],['eq_pw','powers'],['eq_pk','pucks'],['eq_tr','trails'],['eq_po']];
  var tabs=TABS.map(function(t,i){return '<button type="button" class="eq-tab'+(i?'':' on')+'"'+(t[1]?' data-tab="'+t[1]+'"':' data-eqsoon')+'>'+T(t[0],'span')+'</button>';}).join('');
  page.innerHTML='<div class="eq-col"><div class="eq-power">'+T('eq_pt','b','eq-pt')+T('eq_ps','span','eq-ps')+'<span class="eq-pbar">0/20</span>'+BOLT.replace('<svg ','<svg class="eq-bolt" ')+'<span class="eq-badge" id="eqNextPw"></span></div>'+
    '<div class="eq-tabs">'+tabs+'<button type="button" class="eq-info" data-eqsoon aria-label="Info">i</button></div>'+
    '<div class="eq-preview" hidden><div class="eq-pbox eq-pleft">'+T('n_Blaze','b')+'<span id="eqPvArt"></span></div><div class="eq-pbox eq-pright">'+T('eq_pwinfo','p')+'<div class="eq-bars">'+bars()+'</div></div></div>'+
    '<div class="eq-sort"><span data-i="eq_sort"></span><button type="button" class="eq-filter" data-eqsoon aria-label="Filter"><svg viewBox="0 0 32 32" stroke="#fff" stroke-width="3.5" stroke-linecap="round"><path d="M4 10h24M4 22h24"/><circle cx="20" cy="10" r="4" fill="#fff"/><circle cx="12" cy="22" r="4" fill="#fff"/></svg></button></div>'+
    '<div class="eq-scroll"><div class="eq-grid" data-grid="strikers">'+CARDS.map(strikerCard).join('')+'</div><div class="eq-grid" data-grid="powers" hidden>'+GamePower.names.map(powerCard).join('')+'</div><div class="eq-grid" data-grid="pucks" hidden>'+GamePucks.names.map(puckCard).join('')+'</div><div class="eq-grid" data-grid="trails" hidden>'+GameTrails.list.map(trailCard).join('')+'</div></div></div>';
  home.insertBefore(page,nav);
  var title=document.createElement('div');title.className='eq-title';title.setAttribute('data-i','h_equip');
  home.querySelector('.rf-left').appendChild(title);

  var preview=0;
  function drawPreview(){
    $('eqPvArt').innerHTML=GamePower.html(preview,'pv');
    [].forEach.call(page.querySelectorAll('[data-pw]'),function(c){c.classList.toggle('viewing',+c.getAttribute('data-pw')===preview);});
  }
  function mark(c,locked){
    c.classList.toggle('locked',locked);
    [].forEach.call(c.querySelectorAll('.eq-lock,.eq-shade,.eq-foot'),function(e){e.style.display=locked?'':'none';});
  }
  /* the power that unlocks next (first locked one); when all are unlocked: the equipped one */
  function nextPower(){var n=GamePower.names;for(var i=1;i<n.length;i++){if(!GameProfile.has('power:'+n[i]))return i;}return GameProfile.power()||n.length-1;}
  /* redraw everything that depends on the saved profile */
  function sync(){
    var pw=GameProfile.power(),pk=GameProfile.puck(),tr=GameProfile.trail();
    $('eqBlazePw').innerHTML=GamePower.html(pw,'bz');
    var np=nextPower(),nb=$('eqNextPw');nb.innerHTML=GamePower.html(np,'np');
    nb.classList.remove('locked');   /* the "next power" picture always spins, so you can see how it will look around the striker */
    [['pw',pw,GamePower.names,'power:'],['pk',pk,GamePucks.names,'puck:']].forEach(function(g){
      [].forEach.call(page.querySelectorAll('[data-'+g[0]+']'),function(c){
        var i=+c.getAttribute('data-'+g[0]);c.classList.toggle('using',i===g[1]);c.setAttribute('aria-pressed',i===g[1]);
        mark(c,!!i&&!GameProfile.has(g[3]+g[2][i]));
      });
    });
    [].forEach.call(page.querySelectorAll('[data-tr]'),function(c){
      var i=+c.getAttribute('data-tr');c.classList.toggle('using',i===tr);c.setAttribute('aria-pressed',i===tr);
    });
    CARDS.forEach(function(d){if(d[2])mark(page.querySelector('[data-st="'+d[0]+'"]'),!GameProfile.has(d[0]));});
    drawPreview();
  }
  function tab(name){
    [].forEach.call(page.querySelectorAll('[data-tab]'),function(t){t.classList.toggle('on',t.getAttribute('data-tab')===name);});
    [].forEach.call(page.querySelectorAll('[data-grid]'),function(g){g.hidden=g.getAttribute('data-grid')!==name;});
    page.querySelector('.eq-preview').hidden=name!=='powers';
    page.querySelector('.eq-sort').hidden=name==='powers';
    var lab=page.querySelector('.eq-sort span'),k=name==='pucks'?'eq_sortpk':(name==='trails'?'eq_sorttr':'eq_sort');lab.setAttribute('data-i',k);lab.textContent=I18N.t(k);
    preview=GameProfile.power();drawPreview();
    page.querySelector('.eq-scroll').scrollTop=0;
  }
  var tm;
  function toast(k){var t=$('toast');t.textContent=I18N.t(k);t.classList.add('on');clearTimeout(tm);tm=setTimeout(function(){t.classList.remove('on')},2200);}
  page.addEventListener('click',function(e){
    var t=e.target.closest('[data-tab]');if(t){tab(t.getAttribute('data-tab'));return;}
    var p=e.target.closest('[data-pw]');
    if(p){preview=+p.getAttribute('data-pw');
      if(p.classList.contains('locked')){drawPreview();toast('eq_pwlock');}else{GameProfile.setPower(preview);}
      return;}
    var k=e.target.closest('[data-pk]');
    if(k&&!k.classList.contains('locked')){GameProfile.setPuck(+k.getAttribute('data-pk'));return;}
    var tr=e.target.closest('[data-tr]');
    if(tr){GameProfile.setTrail(+tr.getAttribute('data-tr'));return;}
    if(e.target.closest('.eq-card.locked')){toast('eq_locked');return;}
    if(e.target.closest('[data-eqsoon],.eq-card:not(.using)'))toast('h_soon');
  });
  document.addEventListener('profilechange',sync);
  var bHome=nav.querySelector('[data-nav="home"]'),bEq=nav.querySelector('[data-nav="equipment"]');
  function set(on,name){
    home.classList.toggle('eq-mode',on);bEq.classList.toggle('on',on);bHome.classList.toggle('on',!on);
    if(on){sync();tab(name||'strikers');}
  }
  bEq.addEventListener('click',function(){set(true)});
  bHome.addEventListener('click',function(){set(false)});
  new MutationObserver(function(){if(!document.body.classList.contains('show-home')&&home.classList.contains('eq-mode'))set(false);})
    .observe(document.body,{attributes:true,attributeFilter:['class']});
  window.GameEquipment={open:function(name){set(true,name)},close:function(){set(false)},unlock:function(n){GameProfile.unlock(n)}};

  /* match screen player names follow the language */
  [1,2].forEach(function(n){var e=document.querySelector('#mp'+n+' .mp-nm');if(e)e.setAttribute('data-i','mp'+n);});

  /* Play buttons: the English words are painted in the picture. Other languages use the clean picture + translated words. */
  var CLEAN=['/assets/game/playmenu-clean-1.webp','/assets/game/playmenu-clean-2.webp','/assets/game/playmenu-clean-3.webp'];
  var PM=[['disc','pm_disc'],['carrom','pm_carrom'],['freestyle','pm_free']];
  function playText(){
    var en=I18N.get()==='en';
    PM.forEach(function(m,i){
      var b=document.querySelector('#playMenu [data-mode="'+m[0]+'"]');if(!b||!window.PlayMenu)return;
      var orig=$('playmenu-img-'+['disc','carrom','free'][i]).textContent.trim();
      PlayMenu.setImage(m[0],en?orig:CLEAN[i]);
      var s=b.querySelector('.pm-tx');if(!s){s=document.createElement('span');s.className='pm-tx';s.appendChild(document.createElement('b'));b.appendChild(s);}
      s.hidden=en;s.firstChild.textContent=I18N.t(m[1]);
      b.setAttribute('aria-label',I18N.t(m[1]).replace('\n',' '));
    });
  }
  document.addEventListener('langchange',playText);
  I18N.refresh();
})();

/* === #32 matchmenu-js (L2458) === */

(function(){
  var $=function(i){return document.getElementById(i)};
  I18N.add('en',{mm_opt:'Options',mm_leave:'Leave',mm_lt:'Leave Match',mm_lm:'You will lose if you leave!',mm_keep:'Keep Playing'});
  I18N.add('bn',{mm_opt:'সেটিংস',mm_leave:'ছেড়ে দিন',mm_lt:'ম্যাচ ছাড়ুন',mm_lm:'ছেড়ে গেলে আপনি হেরে যাবেন!',mm_keep:'খেলা চালিয়ে যান'});
  I18N.add('hi',{mm_opt:'सेटिंग्स',mm_leave:'छोड़ें',mm_lt:'मैच छोड़ें',mm_lm:'छोड़ने पर आप हार जाएँगे!',mm_keep:'खेलते रहें'});
  I18N.add('ar',{mm_opt:'الإعدادات',mm_leave:'مغادرة',mm_lt:'مغادرة المباراة',mm_lm:'ستخسر إذا غادرت!',mm_keep:'واصل اللعب'});
  var match=$('offMatch'),btn=$('mmBtn'),menu=$('mmMenu'),shade=$('mmShade'),lv=$('mmLeave');
  function menuOpen(o){menu.classList.toggle('on',o);shade.classList.toggle('on',o);btn.setAttribute('aria-expanded',o?'true':'false');}
  function leaveOpen(o){lv.classList.toggle('on',o);lv.setAttribute('aria-hidden',o?'false':'true');}
  btn.onclick=function(){menuOpen(!menu.classList.contains('on'));};
  shade.onclick=function(){menuOpen(false);};
  $('mmOpt').onclick=function(){menuOpen(false);if(window.GameSettings)GameSettings.open(true,true);};
  $('mmLv').onclick=function(){menuOpen(false);leaveOpen(true);};
  $('mmKeep').onclick=$('mmX').onclick=function(){leaveOpen(false);};
  lv.onclick=function(e){if(e.target===lv)leaveOpen(false);};
  $('mmGo').onclick=function(){leaveOpen(false);menuOpen(false);if(window.GameNet&&GameNet.exitMatch)GameNet.exitMatch();};
  new MutationObserver(function(){if(!match.classList.contains('on')){menuOpen(false);leaveOpen(false);}})
    .observe(match,{attributes:true,attributeFilter:['class']});
  I18N.refresh();
})();
