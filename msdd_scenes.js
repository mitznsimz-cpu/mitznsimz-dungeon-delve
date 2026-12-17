// Mitz & Simz: Dungeon Delve. The pictures at the top of three screens: the ruined tower (the first screen), Mitz's temple and
// Simz's shop. Drawn by OpenAI; light and places tuned by Claude, December 2026. MSDDPortraits.scene() in msdd_portraits.js puts
// them on their screens, once each. Original canvas paths, the same every time. Optional: without this file there are no pictures.
var DelveScenes = (function () {
  'use strict';
  var TAU=2*Math.PI;
  function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
  function lg(g,x,y,X,Y,st){var d=g.createLinearGradient(x,y,X,Y);st.forEach(function(s){d.addColorStop(s[0],s[1]);});return d;}
  function rg(g,x,y,r,st){var d=g.createRadialGradient(x,y,0,x,y,r);st.forEach(function(s){d.addColorStop(s[0],s[1]);});return d;}
  function rect(g,x,y,w,h,f){g.fillStyle=f;g.fillRect(x,y,w,h);}
  function ell(g,x,y,rx,ry,f,s,l,rot){g.beginPath();g.ellipse(x,y,rx,ry,rot||0,0,TAU);if(f){g.fillStyle=f;g.fill();}if(s){g.strokeStyle=s;g.lineWidth=l||1;g.stroke();}}
  function path(g,p,f,s,l){
    g.beginPath();
    for(var i=0;i<p.length;){
      var c=p[i++];
      if(c==='M')g.moveTo(p[i++],p[i++]);
      else if(c==='L')g.lineTo(p[i++],p[i++]);
      else if(c==='Q')g.quadraticCurveTo(p[i++],p[i++],p[i++],p[i++]);
      else if(c==='C')g.bezierCurveTo(p[i++],p[i++],p[i++],p[i++],p[i++],p[i++]);
      else if(c==='Z')g.closePath();
    }
    if(f){g.fillStyle=f;g.fill();}if(s){g.strokeStyle=s;g.lineWidth=l||1;g.stroke();}
  }
  function poly(g,p,f,s,l){var a=['M',p[0][0],p[0][1]];for(var i=1;i<p.length;i++)a.push('L',p[i][0],p[i][1]);a.push('Z');path(g,a,f,s,l);}
  function line(g,x,y,X,Y,s,l){path(g,['M',x,y,'L',X,Y],null,s,l);}
  function shadow(g,x,y,rx,ry,a){
    g.save();g.translate(x,y);g.scale(rx,ry);
    ell(g,0,0,1,1,rg(g,0,0,1,[[0,'rgba(8,5,4,'+(a||.65)+')'],[.65,'rgba(8,5,4,.28)'],[1,'rgba(8,5,4,0)']]));
    g.restore();
  }
  // The light of each scene, over everything in it: far from its lamps the colours sink, close by they warm and lift.
  // Black stays black, so the cats do too. Each lamp: x, y, reach, strength.
  var LIGHTS={gate:[[0,118,74,.95]],temple:[[-30,92,112,.72]],shop:[[12,52,112,.72],[-30,122,70,.25]]};
  function lamps(g,half,list){
    g.save();var m=list[0];
    g.globalCompositeOperation='multiply';
    if(list!==LIGHTS.gate)rect(g,-half,0,2*half,200,rg(g,m[0],m[1],half*1.15,[[0,'#fff0da'],[.34,'#e9cbaa'],[.72,'#94796a'],[1,'#544640']]));
    g.globalCompositeOperation='overlay';
    list.forEach(function(l){rect(g,-half,0,2*half,200,rg(g,l[0],l[1],l[2],[[0,rgba(255,196,110,.85*l[3])],[.35,rgba(255,160,74,.48*l[3])],[1,rgba(255,130,50,0)]]));});
    g.globalCompositeOperation='lighter';   // the glow in the air: outdoors only, or it would turn the cats brown
    if(list===LIGHTS.gate)list.forEach(function(l){rect(g,-half,0,2*half,200,rg(g,l[0],l[1],l[2]*.8,[[0,rgba(255,150,60,.15*l[3])],[1,rgba(255,120,40,0)]]));});
    g.restore();
  }
  function rgba(a,b,c,d){return 'rgba('+a+','+b+','+c+','+d+')';}
  function stage(g,o,draw){
    if(!(o.W>0&&o.H>0))return;
    g.save();
    try{
      g.globalAlpha=1;g.globalCompositeOperation='source-over';
      g.lineCap='round';g.lineJoin='round';
      g.shadowBlur=0;g.shadowOffsetX=0;g.shadowOffsetY=0;
      var s=o.H/200,half=o.W/(2*s);
      g.translate(o.W/2,0);g.scale(s,s);
      g.beginPath();g.rect(-half,0,2*half,200);g.clip();
      draw(g,o,half,s);
      // Frame dissolves into the page without darkening the central subject.
      lamps(g,half,LIGHTS[draw.name]||[]);
      var edge=lg(g,-half,0,half,0,[[0,'#0e0a08'],[.08,'rgba(14,10,8,.78)'],
        [.24,'rgba(14,10,8,.16)'],[.38,'rgba(14,10,8,0)'],
        [.62,'rgba(14,10,8,0)'],[.76,'rgba(14,10,8,.16)'],[.92,'rgba(14,10,8,.78)'],[1,'#0e0a08']]);
      rect(g,-half,0,2*half,200,edge);
      rect(g,-half,0,2*half,200,lg(g,0,0,0,200,[[0,'rgba(14,10,8,.55)'],[.14,'rgba(14,10,8,0)'],[.88,'rgba(14,10,8,0)'],[1,'#0e0a08']]));
    }finally{g.restore();}
  }
  function block(g,x,y,w,h,pal,chip){
    var c=Math.min(w,h)*.13, k=chip||0;
    poly(g,[[x+c,y],[x+w-c*.5,y+k],[x+w,y+c],[x+w,y+h-c],[x+w-c,y+h],[x+c*.5,y+h],[x,y+h-c],[x,y+c]],lg(g,x,y,x+w*.55,y+h,[[0,pal[0]],[.55,pal[1]],[1,pal[2]]]),'#201914',.65);
    path(g,['M',x+c,y+.9,'L',x+w-c*.5,y+k+.8,'L',x+w-1,y+c],null,pal[0],.7);
  }
  var stone=['#8b7962','#5d5145','#3b342d'],dimstone=['#5b5149','#433b34','#2c2825'];
  function masonry(g,x,y,w,h,r,pal,row,wide){
    for(var j=0;j<Math.ceil(h/row);j++){
      var Y=y+j*row;
      for(var X=x-(j%2)*wide*.55;X<x+w;){
        var ww=wide*(.76+r()*.50);
        var left=Math.max(X,x),right=Math.min(X+ww,x+w),bottom=Math.min(Y+row,h+y);
        if(right-left>2&&bottom-Y>2)block(g,left+.5,Y+.5,right-left-1,bottom-Y-1,pal,r()*.9);
        X+=ww;
      }
    }
  }
  function arch(g,x,cy,r,base,thick,pal,inside){
    // Inner opening; radial masonry wedges, projecting jambs.
    g.beginPath();g.moveTo(x-r,base);g.lineTo(x-r,cy);g.arc(x,cy,r,Math.PI,TAU);g.lineTo(x+r,base);g.closePath();g.fillStyle=inside;g.fill();
    var R=r+thick,n=11;
    for(var i=0;i<n;i++){
      var a=Math.PI+i*Math.PI/n+.012,b=Math.PI+(i+1)*Math.PI/n-.012;
      var rr=i===5?R+2:R;
      poly(g,[[x+r*Math.cos(a),cy+r*Math.sin(a)],[x+rr*Math.cos(a),cy+rr*Math.sin(a)],[x+rr*Math.cos(b),cy+rr*Math.sin(b)],[x+r*Math.cos(b),cy+r*Math.sin(b)]],
        lg(g,x,cy-R,x,cy,[[0,pal[0]],[1,pal[1]]]),pal[2],.9);
    }
    for(var side=-1;side<=1;side+=2){
      var X=side<0?x-R:x+r;
      for(var y=cy;y<base;y+=13)block(g,X,y,thick,Math.min(12.4,base-y),pal,0);
    }
  }
  function flame(g,x,y,s){
    g.save();g.translate(x,y);g.scale(s,s);
    ell(g,0,-5,17,19,rg(g,0,-5,19,[[0,'rgba(245,162,65,.32)'],[.45,'rgba(212,106,29,.14)'],[1,'rgba(212,106,29,0)']]));
    path(g,['M',0,-13,'C',-1,-8,-6,-5,-3,0,'C',0,4,5,0,4,-4,'Q',3,-8,0,-13,'Z'],lg(g,0,-12,0,1,[[0,'#e9ad50'],[.62,'#ffda91'],[1,'#bd6c29']]));
    path(g,['M',0,-6,'Q',-3,-1,0,1,'Q',3,-1,0,-6,'Z'],'#fff0c6');g.restore();
  }
  function torch(g,x,y){
    line(g,x-5,y+12,x+5,y+8,'#31241c',3);
    path(g,['M',x-3,y-2,'L',x+4,y-2,'L',x+2,y+17,'L',x-1,y+17,'Z'],'#67503a','#2b211a',1);
    flame(g,x,y,1);
  }
  function rock(g,x,y,w,h,r){
    var p=[[-.5,.32],[-.42,-.12],[-.21,-.48],[.18,-.5],[.43,-.23],[.5,.30],[.16,.47],[-.24,.43]].map(function(a){return [x+a[0]*w,y+a[1]*h];});
    poly(g,p,lg(g,x-w*.35,y-h*.5,x+w*.3,y+h*.6,[[0,'#817463'],[.5,'#50473d'],[1,'#302923']]),'#2b251f',.6);
    poly(g,[p[1],p[2],p[3],[x+w*.14,y-h*.03],[x-w*.16,y+h*.08]],'rgba(177,156,124,.16)');
  }

  // GATE. A ruined keep at dusk, a single golden doorway, path and the
  // four actual game miniatures. Foreground space is intentionally open.
  function gate(g,o,half,s){
    var r=o.rnd;
    rect(g,-half,0,half*2,200,lg(g,0,0,0,160,[[0,'#1c2535'],[.35,'#3c4653'],[.70,'#777064'],[1,'#342b25']]));
    ell(g,-45,70,160,90,rg(g,-45,70,145,[[0,'rgba(201,148,93,.15)'],[1,'rgba(201,148,93,0)']]));
    // Long dusk clouds, distant overlapping hills and a dark tree line.
    for(var i=0;i<7;i++){
      var x=(r()-.5)*half*2,y=12+r()*60,w=26+r()*80;
      ell(g,x,y,w,2+r()*5,'rgba(24,28,36,.15)');
    }
    function hill(y,step,col,amp){
      var p=[[-half-10,200],[-half-10,y]];
      for(var x=-half-10;x<=half+step;x+=step)p.push([x,y-(r()*.7+.3)*amp]);
      p.push([half+step,200]);poly(g,p,col);
    }
    hill(112,41,'#414347',30);hill(126,32,'#343637',25);hill(144,24,'#292c2a',22);
    // Side pines are silhouettes, not competitors with the keep.
    function pine(x,y,h){
      poly(g,[[x-2,y],[x-1,y-h],[x+2,y-h],[x+3,y]],'#252622');
      for(var j=0;j<4;j++){
        var yy=y-h+j*h*.18,w=h*(.09+j*.045);
        poly(g,[[x,yy-5],[x-w,yy+h*.35],[x+w,yy+h*.35]],'#252a28');
      }
    }
    for(var i=0;i<11;i++){
      var side=i%2?1:-1,x=side*(92+r()*Math.max(12,half-85));
      pine(x,127+r()*9,21+r()*27);
    }
    // Foreground slopes converge on the worn road.
    path(g,['M',-half,143,'Q',-114,112,-55,118,'Q',0,98,56,119,'Q',115,124,half,146,'L',half,200,'L',-half,200,'Z'],
      lg(g,0,112,0,200,[[0,'#494338'],[.5,'#373329'],[1,'#251f19']]));
    path(g,['M',-18,127,'Q',-29,151,-72,200,'L',86,200,'Q',31,158,17,127,'Z'],
      lg(g,0,126,0,200,[[0,'#81705a'],[.53,'#65523d'],[1,'#49392b']]));
    // Tower silhouette: left tall broken cylinder, right collapsed wall.
    var outline=['M',-65,135,'L',-69,67,'L',-75,67,'L',-75,26,
      'L',-64,26,'L',-64,38,'L',-54,35,'L',-54,17,'L',-40,17,'L',-40,30,
      'L',-29,30,'L',-29,10,'L',-15,13,'L',-15,34,'L',-5,40,'L',5,33,
      'L',11,55,'L',24,57,'L',24,45,'L',36,49,'L',36,63,'L',49,60,
      'L',49,77,'L',61,75,'L',65,135,'Z'];
    path(g,outline,lg(g,-70,50,70,130,[[0,'#8b8071'],[.45,'#665c50'],[1,'#3a3430']]),'#292722',1.4);
    g.save();path(g,outline,null);g.clip();masonry(g,-78,9,148,127,r,stone,12,20);
    // Broad shadow down the right wall gives curvature and distance.
    rect(g,-78,9,150,129,lg(g,-65,0,65,0,[[0,'rgba(204,174,126,.10)'],[.50,'rgba(23,20,19,.04)'],[1,'rgba(17,16,17,.57)']]));
    g.restore();
    // A protruding broken buttress and the crumbled side of the keep.
    poly(g,[[-72,132],[-78,126],[-76,77],[-66,68],[-61,132]],'#494139','#302b26',1);
    for(var j=0;j<5;j++)block(g,-77,81+j*10,12,9,dimstone,0);
    poly(g,[[53,135],[54,96],[67,88],[72,99],[79,104],[81,135]],'#51473d','#312a24',1);
    for(var j=0;j<3;j++)block(g,62+j*3,105+j*9,16,8,dimstone,0);
    // Arrow slit: recess and sill, not a bright second focal point.
    path(g,['M',-42,67,'L',-42,50,'Q',-38,44,-34,50,'L',-34,67,'Z'],'#211f20','#a18c71',.8);
    block(g,-46,66,16,4,dimstone,0);
    // Main arch, torches and illuminated interior flagstones.
    var inside=lg(g,0,83,0,139,[[0,'#241c19'],[.43,'#75502c'],[1,'#b28043']]);
    arch(g,0,106,20,137,9,stone,inside);
    path(g,['M',-18,135,'L',-12,116,'L',11,116,'L',18,135,'Z'],'#6f4f30');
    for(var j=0;j<3;j++)line(g,-17+j*2,132-j*5,17-j*2,132-j*5,'#473124',.8);
    // Heavy open timber leaf on either side, receding into the reveal.
    poly(g,[[-20,104],[-13,110],[-13,136],[-20,137]],'#65462c','#312219',.9);
    poly(g,[[20,104],[13,110],[13,136],[20,137]],'#4f3725','#2b201a',.9);
    for(var j=0;j<2;j++){line(g,-19,118+j*10,-14,120+j*9,'#3c3429',2);line(g,14,120+j*9,19,118+j*10,'#352d26',2);}
    torch(g,-13,113);torch(g,13,114);
    ell(g,0,137,36,19,rg(g,0,137,36,[[0,'rgba(225,153,63,.27)'],[1,'rgba(225,153,63,0)']]));
    // Scattered masonry and sparse grass beside, never across, the path.
    for(var j=0;j<24;j++){
      var side=j%2?1:-1,Y=126+r()*57,X=side*(32+(Y-126)*.45+r()*Math.max(18,half*.62));
      var w=4+r()*12;rock(g,X,Y,w,w*.52,r);
      if(j%3===0)path(g,['M',X+4,Y+3,'Q',X+1,Y-5,X+2,Y-8,'M',X+4,Y+3,'L',X+9,Y-5],null,'#57513c',.8);
    }
    for(var j=0;j<18;j++){
      var Y=138+r()*48,X=(r()-.5)*(26+(Y-138)*1.3);
      line(g,X,Y,X+2+r()*6,Y+(r()-.5)*2,'rgba(42,31,22,.35)',.65);
    }
    // Minis use CSS-pixel coordinates; draw in the caller's original
    // scale, not the virtual stage transform. Preserve real figure bases.
    // Two each side of the path, so the lit gateway stays open between them.
    var heroes=[['rogue.f',-101,183,56,true],['fighter.m',-58,190,62,false],
      ['priest.f',58,190,60,true],['wizard.m',101,183,58,true]];
    heroes.forEach(function(h){shadow(g,h[1]+4,h[2]-1,20,5,.75);});
    g.save();g.scale(1/s,1/s);g.translate(-o.W/2,0);
    heroes.forEach(function(h){o.mini(h[0],o.W/2+h[1]*s,h[2]*s,h[3]*s,{faction:'hero',flip:h[4]});});
    g.restore();
  }


  // Interior architecture: use the same masonry, aged oak and stone as
  // the tower. One principal pool of light, shadowed side bays.
  function interior(g,o,half,kind){
    var r=o.rnd;
    rect(g,-half,0,2*half,200,lg(g,0,0,0,200,[[0,'#221b17'],[.62,'#42352a'],[1,'#1f1712']]));
    g.save();g.beginPath();g.rect(-half,0,half*2,151);g.clip();
    masonry(g,-half,0,half*2,151,r,dimstone,16,31);
    g.restore();
    // Low perspective paving, gently widening towards the viewer.
    rect(g,-half,151,2*half,49,lg(g,0,151,0,200,[[0,'#514337'],[1,'#29221c']]));
    for(var j=0;j<5;j++){var y=151+49*Math.pow(j/4,1.55);line(g,-half,y,half,y,'#2c241e',.9);}
    for(var j=-10;j<=10;j++)line(g,j*21,151,j*42,200,'#2c241e',.9);
    for(var s=-1;s<=1;s+=2){
      var x=s*113;
      // Side pier, capital and foot catch a little reflected light.
      block(g,x-10,0,20,150,dimstone,0);
      for(var y=10;y<143;y+=19)line(g,x-10,y,x+10,y,'#28231e',.9);
      block(g,x-14,0,28,14,dimstone,0);block(g,x-14,143,28,10,dimstone,0);
    }
    ell(g,kind==='temple'?-31:17,83,155,125,
      rg(g,kind==='temple'?-31:17,83,150,[[0,'rgba(227,169,60,.13)'],[.48,'rgba(185,114,46,.07)'],[1,'rgba(185,114,46,0)']]));
  }
  function candle(g,x,y,h){
    shadow(g,x+2,y+1,8,3,.45);
    ell(g,x,y-1,7,2.7,'#786143','#3a2b1d',.65);
    var w=h*.24+1.4;
    path(g,['M',x-w,y-2,'L',x-w,y-h,'Q',x,y-h-2,x+w,y-h,'L',x+w,y-2,'Q',x,y+1,x-w,y-2,'Z'],
      lg(g,x-w,y-h,x+w,y,[[0,'#d2b681'],[.45,'#a98e62'],[1,'#67523a']]),'#766044',.6);
    ell(g,x,y-h,w,1.6,'#b29a70');
    path(g,['M',x-w*.55,y-h,'Q',x-w*.6,y-h*.63,x-w*.13,y-h*.65,'L',x+w*.2,y-h], '#c7ac7d');
    line(g,x,y-h,x,y-h-2,'#3c2d20',.7);flame(g,x,y-h-1,.48);
  }
  function bowl(g,x,y,w){
    ell(g,x+2,y+1,w*.48,4,'rgba(20,13,9,.55)');
    path(g,['M',x-w*.5,y-10,'Q',x-w*.46,y+1,x,y+2,'Q',x+w*.46,y+1,x+w*.5,y-10,'Z'],
      lg(g,x-w/2,y-10,x+w/2,y+3,[[0,'#b39a71'],[.45,'#816645'],[1,'#493827']]),'#4f3a28',.9);
    ell(g,x,y-10,w*.5,w*.15,'#64543b','#c6aa78',1);
    ell(g,x,y-10,w*.40,w*.105,'#393f3d','#96825c',.5);
    path(g,['M',x-w*.31,y-10,'Q',x-w*.10,y-12,x+w*.16,y-11],null,'#b6ab8d',.65);
  }

  // Both real cats receive identical anatomical detail, proportions and
  // height. Black coat modelled with reflected warm light, not grey fill.
  // Coordinates local to the seated silhouette: feet at y=0, ears -85.
  // 'mirrored' changes gaze/body orientation without changing the anatomy.
  function cat(g,x,y,mirrored,mitz){
    shadow(g,x+3,y,34,7,.8);
    g.save();g.translate(x,y);if(mirrored)g.scale(-1,1);
    var coat=lg(g,-19,-62,23,-3,[[0,'#5c4c3e'],[.18,'#2e2926'],[.48,'#141516'],[.78,'#1e1d1c'],[1,'#101112']]);
    var head=lg(g,-17,-83,17,-47,[[0,'#655044'],[.24,'#35302d'],[.55,'#171819'],[1,'#111213']]);
    // Tail curls forward along the floor, attached to the hindquarter.
    path(g,['M',16,-18,'C',34,-17,37,-4,26,2,'C',14,10,-6,7,-14,3,
      'Q',-20,0,-16,-4,'C',-11,-8,-5,-1,6,-2,'Q',24,0,23,-8,'Q',22,-13,16,-12,'Z'],
      lg(g,0,-17,18,8,[[0,'#4c3e32'],[.45,'#211e1d'],[1,'#111213']]),'#151415',.8);
    path(g,['M',21,-15,'Q',34,-5,25,1,'Q',13,6,1,3],null,'#645040',1.05);
    // Curved back, broad seated haunch, chest tapering to front paws.
    path(g,['M',-11,-55,'C',-19,-43,-18,-29,-20,-18,'Q',-29,-4,-18,0,
      'L',13,0,'Q',27,-4,23,-17,'C',20,-31,15,-40,11,-52,
      'Q',2,-62,-11,-55,'Z'],coat,'#101112',1.1);
    path(g,['M',-11,-51,'Q',-18,-38,-18,-25,'Q',-27,-8,-20,-4],null,'#77604b',1.35);
    // Haunch and subtle shoulder blades in the dark fur.
    path(g,['M',8,-29,'Q',25,-26,21,-11,'Q',17,-1,7,-3,'L',-1,-9,
      'Q',-1,-23,8,-29,'Z'],lg(g,0,-27,24,-5,[[0,'#39312a'],[.45,'#262322'],[1,'#131414']]));
    path(g,['M',3,-42,'Q',10,-30,7,-16],null,'#444039',1);
    // Forelegs and separate toes. Front legs touch the floor.
    path(g,['M',-12,-37,'Q',-7,-31,-8,-17,'L',-7,-6,'Q',-3,-2,-6,1,
      'L',-17,1,'Q',-20,-1,-16,-6,'L',-17,-24,'Q',-17,-34,-12,-37,'Z'],
      lg(g,-17,-36,-5,0,[[0,'#39312b'],[.6,'#252322'],[1,'#151617']]),'#151516',.6);
    path(g,['M',-1,-37,'Q',6,-31,4,-20,'L',4,-6,'Q',10,-3,7,1,
      'L',-4,1,'Q',-8,-1,-4,-6,'L',-5,-23,'Q',-6,-31,-1,-37,'Z'],
      lg(g,-5,-38,8,0,[[0,'#3a322b'],[1,'#181919']]),'#111213',.7);
    [-13,-9,-1,3].forEach(function(t){line(g,t,-.5,t,1,'#39322c',.5);});
    // Head, triangular ears with softly rounded tips, separate inner ear.
    path(g,['M',-18,-62,'L',-22,-83,'Q',-22,-86,-19,-83,'L',-8,-74,
      'Q',0,-76,7,-74,'L',18,-84,'Q',20,-86,20,-82,'L',18,-62,
      'Q',21,-55,13,-49,'Q',0,-44,-12,-49,'Q',-21,-54,-18,-62,'Z'],head,'#141415',.8);
    poly(g,[[-19,-81],[-16,-66],[-10,-73]],'#74564b');
    poly(g,[[17,-81],[14,-66],[9,-72]],'#5b423a');
    path(g,['M',-21,-83,'L',-18,-63,'Q',-20,-56,-12,-51],null,'#9d7755',1.05);
    path(g,['M',9,-74,'L',19,-83],null,'#715640',.85);
    // Short highlights along the cheek, forehead and ear, sleek black fur.
    path(g,['M',-15,-64,'Q',-10,-68,-5,-66,'M',-13,-57,'Q',-15,-53,-10,-51,
      'M',-3,-73,'L',-1,-69,'M',3,-72,'L',4,-69],null,'#5a4c3e',.75);
    // Almond eyes, golden-green irises and narrow vertical pupils.
    function eye(ex,ey,flip){
      g.save();g.translate(ex,ey);g.scale(flip,1);
      path(g,['M',-6,0,'Q',-1,-4.5,6,-.6,'Q',1,3.8,-6,0,'Z'],'#a38c48','#0e1110',.65);
      ell(g,.3,-.15,2.5,2.6,rg(g,.3,-.15,2.6,[[0,'#6a7837'],[.65,'#a7ad59'],[1,'#bf9852']]));
      ell(g,.45,-.15,.85,2.35,'#111410');
      ell(g,-.7,-1.25,.8,.6,'#eee4bd');g.restore();
    }
    eye(-9,-62,1);eye(9,-62,-1);
    // Delicate muzzle, nose and whiskers, no cartoon smile.
    ell(g,-4,-54,5,3.2,'#292625');ell(g,4,-54,5,3.2,'#2d2926');
    poly(g,[[-2.7,-56.6],[2.7,-56.6],[0,-53.5]],'#97736d','#372724',.5);
    path(g,['M',0,-53.5,'L',0,-51.5,'Q',-2.6,-50,-5,-51,
      'M',0,-51.5,'Q',2.6,-50,5,-51],null,'#131414',.7);
    [-1,1].forEach(function(s){
      for(var j=0;j<3;j++){
        path(g,['M',s*5,-54+j*1.4,'Q',s*15,-58+j*3,s*(23+j),-56+j*4],null,'rgba(195,174,142,.66)',.48);
      }
    });
    // Collar wraps the neck. Round unlettered tag rests on the chest.
    path(g,['M',-13,-47,'Q',0,-43,13,-47,'L',12,-42,'Q',0,-38,-12,-42,'Z'],
      mitz?lg(g,-13,-47,13,-40,[[0,'#d46c4d'],[.5,'#a63328'],[1,'#64251e']]):
      lg(g,-13,-47,13,-40,[[0,'#edc27a'],[.5,'#bc8b36'],[1,'#775527']]),'#30221a',.65);
    ell(g,0,-41.4,1.7,2,null,'#d3ac68',.7);
    ell(g,0,-36.6,4.6,4.6,mitz?lg(g,-3,-40,4,-33,[[0,'#f0c976'],[1,'#a96e26']]):
      lg(g,-3,-40,4,-33,[[0,'#e36e4d'],[1,'#862b24']]),'#523627',.7);
    ell(g,-1.4,-38.2,1.2,.65,'rgba(255,220,164,.58)');
    g.restore();
  }
  function paw(g,x,y,s){
    g.save();g.translate(x,y);g.scale(s,s);
    ell(g,0,4,11,7,'#b48b4b','#6d512d',.8);
    [[-12,-5,-.38],[-4,-10,-.13],[4,-10,.13],[12,-5,.38]].forEach(function(p){ell(g,p[0],p[1],3.8,5.1,'#b48b4b','#6d512d',.6,p[2]);});g.restore();
  }
  function temple(g,o,half){
    interior(g,o,half,'temple');
    var r=o.rnd;
    // A warm stone chapel, no real-world religious marks. The paw is its
    // only ornament, set into the worn altar's front.
    arch(g,-29,76,43,143,9,stone,lg(g,-60,33,0,142,[[0,'#2b2420'],[1,'#584432']]));
    // Narrow blind side niches.
    arch(g,-103,70,17,127,6,dimstone,'#29231f');
    arch(g,95,70,17,127,6,dimstone,'#29231f');
    ell(g,-30,103,81,74,rg(g,-30,103,81,[[0,'rgba(240,164,63,.19)'],[1,'rgba(240,164,63,0)']]));
    // Altar steps, body and bevelled front slab, seen slightly from above.
    shadow(g,-28,160,72,12,.8);
    poly(g,[[-91,152],[-79,144],[25,144],[37,152],[37,159],[-91,159]],'#655342','#392b22',1);
    poly(g,[[-79,144],[25,144],[37,152],[-91,152]],'#9b8261');
    block(g,-77,118,24,27,stone,0);block(g,0,118,24,27,stone,.5);
    block(g,-53,121,53,24,dimstone,0);
    // Plain carved inset front, one gold paw print.
    rect(g,-49,123,45,20,'#534537');paw(g,-26.5,133,.64);
    poly(g,[[-84,111],[-75,103],[22,103],[30,111],[30,121],[-84,121]],
      lg(g,-80,103,30,121,[[0,'#ac9371'],[.5,'#756049'],[1,'#4d3c2d']]),'#403025',1);
    poly(g,[[-75,103],[22,103],[30,111],[-84,111]],'#a68b67');
    line(g,-83,112,29,112,'#c3a47b',.8);
    // Bowl, rolled bandages and six candle stubs arranged asymmetrically.
    bowl(g,-29,109,29);
    for(var j=0;j<3;j++){
      var x=0+j*7,y=107-j*.7;
      poly(g,[[x-5,y-5],[x+5,y-6],[x+6,y],[x-5,y+1]],'#b29b77','#726049',.65);
      ell(g,x+5,y-3,2.5,3,'#92805e','#c9b38a',.6);
    }
    [[-68,106,16],[-55,105,10],[-44,103,13],[4,105,11],[18,107,17],
      [-102,131,12],[91,132,13]].forEach(function(p){candle(g,p[0],p[1],p[2]);});
    // Quiet spare stool and a folded cloth: still a complete chapel
    // if another adventure uses it without the cat.
    shadow(g,59,171,36,8,.65);
    poly(g,[[33,163],[39,154],[83,154],[90,163],[90,170],[33,170]],'#74624d','#3d3026',1);
    poly(g,[[39,154],[83,154],[90,163],[33,163]],'#9b8262');
    if(o.cat)cat(g,61,163,false,true);
    else {
      poly(g,[[43,157],[72,156],[77,163],[46,165]],'#8e7460','#584637',.8);
      line(g,48,160,72,159,'#b19877',1);
    }
    for(var j=0;j<8;j++){
      var x=(r()-.5)*half*1.7,y=174+r()*14;
      line(g,x,y,x+6+r()*8,y+.8,'rgba(39,27,20,.40)',.65);
    }
  }


  // Shop furnishings are oak, brass and iron, not a collection of icons.
  function bottle(g,x,y,w,h,t){
    var col=['#6b6650','#795140','#555f57','#8c7450'][t%4];
    shadow(g,x+2,y, w*.8,2.2,.45);
    path(g,['M',x-w*.5,y,'L',x-w*.5,y-h*.57,'Q',x-w*.5,y-h*.72,x-w*.20,y-h*.74,
      'L',x-w*.20,y-h*.91,'L',x+w*.20,y-h*.91,'L',x+w*.20,y-h*.74,
      'Q',x+w*.5,y-h*.72,x+w*.5,y-h*.57,'L',x+w*.5,y,'Z'],
      lg(g,x-w*.5,y-h,x+w*.5,y,[[0,'#a39370'],[.28,col],[1,'#3a3127']]),'#30281f',.65);
    rect(g,x-w*.28,y-h,w*.56,h*.12,'#937758');
    line(g,x-w*.32,y-h*.55,x-w*.32,y-h*.18,'rgba(217,188,136,.30)',.8);
  }
  function crate(g,x,y,w,h){
    poly(g,[[x,y-h],[x+w-3,y-h],[x+w,y-h+3],[x+w,y],[x,y]],lg(g,x,y-h,x+w,y,[[0,'#8d6943'],[1,'#4b3829']]),'#35271d',.65);
    for(var i=1;i<3;i++)line(g,x,y-h+i*h/3,x+w,y-h+i*h/3,'#4d3826',.65);
    rect(g,x+2,y-h,2,h,'#775337');rect(g,x+w-4,y-h,2,h,'#775337');
  }
  function shelf(g,x,y,w,r){
    poly(g,[[x,y],[x+w,y],[x+w+2,y+3],[x-2,y+3]],'#9b7449','#463223',.6);
    rect(g,x-2,y+3,w+4,4,lg(g,x,y+3,x,y+7,[[0,'#795638'],[1,'#402c20']]));
    for(var j=0;j<2;j++){
      var X=x+w*(j? .81:.19);
      poly(g,[[X-3,y+7],[X+3,y+7],[X+3,y+17]],'#5b402a','#33241c',.65);
    }
  }
  function sword(g,x,y,ang){
    g.save();g.translate(x,y);g.rotate(ang);
    poly(g,[[0,-29],[3.2,-20],[2.8,10],[-2.8,10],[-3.2,-20]],lg(g,-3,-25,3,10,[[0,'#baa78a'],[.48,'#797b76'],[.52,'#b4b2a4'],[1,'#4d504a']]),'#39332a',.65);
    path(g,['M',-9,10,'Q',0,13,9,10,'L',9,13,'Q',0,16,-9,13,'Z'],'#b18a4d','#59422a',.8);
    rect(g,-2,13,4,12,'#493426');
    for(var j=0;j<4;j++)line(g,-2,15+j*2.5,2,16+j*2.5,'#8b6947',.6);
    ell(g,0,26,3.2,2.6,'#9e7c49','#463528',.7);g.restore();
  }
  function shield(g,x,y){
    path(g,['M',x-16,y-13,'Q',x,y-18,x+16,y-13,'L',x+14,y+4,'Q',x+9,y+17,x,y+21,
      'Q',x-9,y+17,x-14,y+4,'Z'],lg(g,x-16,y-13,x+16,y+20,[[0,'#aa895b'],[.5,'#735034'],[1,'#413225']]),'#302a22',2);
    path(g,['M',x-12,y-11,'Q',x,y-15,x+12,y-11,'L',x+10,y+3,'Q',x+6,y+13,x,y+16,
      'Q',x-6,y+13,x-10,y+3,'Z'],null,'#b19a74',1);
    [-6,0,6].forEach(function(dx){line(g,x+dx,y-10,x+dx*.68,y+11,'#4a3728',.8);});
    ell(g,x,y-1,5,5,rg(g,x-1,y-2,6,[[0,'#d0b993'],[.48,'#938674'],[1,'#4e4a40']]),'#4b3e2e',.8);
  }
  function lantern(g,x,y){
    line(g,x,y-15,x,y-35,'#30241c',2);
    path(g,['M',x-10,y-9,'L',x,y-17,'L',x+10,y-9,'Z'],'#796144','#3e2f20',.8);
    ell(g,x,y+3,47,55,rg(g,x,y+3,48,[[0,'rgba(240,173,78,.25)'],[.40,'rgba(222,136,45,.12)'],[1,'rgba(222,136,45,0)']]));
    rect(g,x-8,y-8,16,23,lg(g,x-8,y-8,x+8,y+15,[[0,'#9b5f2e'],[.5,'#e1ae61'],[1,'#9f6a36']]));
    flame(g,x,y+9,.62);
    [-8,0,8].forEach(function(dx){line(g,x+dx,y-9,x+dx,y+16,'#4a392a',1.6);});
    poly(g,[[x-11,y+16],[x+11,y+16],[x+8,y+19],[x-8,y+19]],'#796044','#38291e',.8);
    line(g,x-10,y-9,x+10,y-9,'#b19460',1.4);
  }
  function scales(g,x,y){
    // Two suspended pans, actual balance beam and weights. No symbols.
    shadow(g,x+2,y+1,27,4,.65);
    ell(g,x,y-1,12,3,'#7f603b','#49331e',.7);
    path(g,['M',x-2.5,y-2,'L',x-1.6,y-29,'L',x+1.6,y-29,'L',x+2.5,y-2,'Z'],
      lg(g,x-2,y,x+3,y,[[0,'#d5ac60'],[1,'#755027']]),'#634521',.65);
    ell(g,x,y-31,3.5,4,'#b99354','#5d4024',.7);
    line(g,x-21,y-28,x+21,y-31,'#be9554',2.3);
    for(var j=0;j<2;j++){
      var X=x+(j?21:-21),Y=y-(j?31:28);
      line(g,X,Y,X-9,y-10,'#aa8752',.8);line(g,X,Y,X+9,y-10,'#aa8752',.8);
      path(g,['M',X-10,y-10,'Q',X,y-1,X+10,y-10,'Z'],lg(g,X-10,y-10,X+10,y-2,[[0,'#bd9250'],[1,'#694b2c']]),'#5c4023',.7);
      ell(g,X,y-10,10,2.1,'#aa844a','#e0b46e',.55);
    }
    // Small stone on the lower pan; plain counterweights on the other.
    poly(g,[[x-27,y-11],[x-25,y-17],[x-19,y-19],[x-16,y-14],[x-18,y-10]],'#8c8a77','#514b3e',.65);
    rect(g,x+17,y-14,7,4,'#675138');
    ell(g,x+20.5,y-14,3.5,1.4,'#a78853');
  }
  function shop(g,o,half){
    interior(g,o,half,'shop');
    var r=o.rnd;
    // Oak shelving, deliberately quieter on the far side of the picture.
    rect(g,-132,16,111,116,lg(g,-132,16,-21,132,[[0,'#60442c'],[1,'#2d2219']]));
    rect(g,-126,22,99,105,'#32271e');
    for(var j=0;j<3;j++){
      var Y=46+j*35;
      for(var n=0;n<5;n++){
        var X=-118+n*19,w=8+r()*5,h=15+r()*10;
        if((n+j)%4===2)crate(g,X-5,Y,12,h*.76);
        else bottle(g,X,Y,w,h,n+j);
      }
      shelf(g,-128,Y,104,r);
    }
    rect(g,-132,17,6,118,'#795438');rect(g,-25,17,5,118,'#745134');
    rect(g,-134,15,115,6,'#92704b');
    // A weapon rack on the opposite wall, small plain shields and swords.
    rect(g,39,27,90,7,'#6f5033');
    rect(g,39,82,90,6,'#62452d');
    sword(g,53,57,-.19);sword(g,75,56,.17);shield(g,107,57);
    // Lantern, the scene's warm focal light, above the brass scales.
    lantern(g,12,42);
    // Rug, woven deep red border and plain stripes, not heraldry.
    poly(g,[[-70,158],[78,158],[118,197],[-110,197]],lg(g,0,158,0,197,[[0,'#613b2e'],[1,'#3e2824']]),'#31201a',1);
    poly(g,[[-58,164],[67,164],[94,191],[-87,191]],null,'#957449',1.3);
    line(g,-76,184,83,184,'#856242',.8);
    // Simz sits on a raised, broad counter bench. Match Mitz's exact
    // height, expose paws, collar and tag against the warm wood.
    shadow(g,44,135,42,8,.6);
    poly(g,[[11,127],[20,121],[77,121],[85,127],[85,135],[11,135]],'#65472f','#39281e',1);
    poly(g,[[20,121],[77,121],[85,127],[11,127]],'#916842');
    if(o.cat)cat(g,47,127,true,false);
    else {
      crate(g,24,126,24,15);bottle(g,63,126,12,22,1);
    }
    // Front counter projects below the cat's paws. Brass balance directly
    // beside Simz; the shop remains a working place without its keeper.
    shadow(g,0,175,111,15,.75);
    poly(g,[[-101,133],[-83,124],[81,124],[103,133],[103,172],[-101,172]],
      lg(g,-100,130,100,173,[[0,'#8c623b'],[.38,'#67472e'],[1,'#3a2a20']]),'#302119',1.2);
    poly(g,[[-83,124],[81,124],[103,133],[-101,133]],lg(g,-60,125,90,133,[[0,'#b08755'],[1,'#745337']]),'#5c3d27',.7);
    // Leave the raised perch unobstructed; top of bench and paws visible.
    rect(g,-101,134,204,5,'#a0774b');rect(g,-101,140,204,3,'#442e20');
    for(var j=0;j<5;j++){
      var X=-95+j*38;
      rect(g,X,144,35,23,lg(g,X,144,X+35,167,[[0,'#805835'],[1,'#523923']]));
      path(g,['M',X+2,165,'L',X+2,146,'L',X+33,146],null,'#a17345',.65);
      line(g,X+33,146,X+33,165,'#38271b',.7);
    }
    rect(g,-102,169,206,5,'#513722');
    scales(g,-17,128);
    // Plain folded cloth, coin purse and two tied packages on the counter.
    poly(g,[[-72,127],[-45,126],[-37,131],[-66,132]],'#997751','#61492f',.65);
    line(g,-65,128,-45,128,'#baa079',.7);
    ell(g,-58,122,8,5,'#896346','#4b3425',.8);
    path(g,['M',-62,118,'Q',-58,113,-54,118,'Q',-58,120,-62,118,'Z'],'#6c4b32','#503722',.65);
    crate(g,70,130,18,10);
    line(g,78,120,78,130,'#bca17a',.9);
    // Floor-level boxes in the side bays, grounded shadows and visible
    // plank edges rather than clutter in the centre.
    [-1,1].forEach(function(s){
      var X=s*(Math.min(half-18,145));
      if(Math.abs(X)>110){
        shadow(g,X,176,24,6,.55);
        crate(g,X-14,174,28,25);crate(g,X-6,148,19,17);
      }
    });
  }

  var scenes={gate:function(g,o){stage(g,o,gate);},temple:function(g,o){stage(g,o,temple);},shop:function(g,o){stage(g,o,shop);}};
  return scenes;
}());
