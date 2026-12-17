// Mitz & Simz: Dungeon Delve. Nine more event pictures: the woman prisoner, and the eight events of the Ashkeld adventure. Drawn by
// OpenAI in the same hand as msdd_finds.js, touched up by Claude, December 2026. Each shows only what the words say, never what may
// happen next. MSDDPortraits.find() in msdd_portraits.js puts them up, by the words they were drawn for. Optional.
var AshkeldScenes=(function(){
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

  function lamps(g,half,list){
    g.save();var m=list[0];
    g.globalCompositeOperation='multiply';
    rect(g,-half,0,2*half,200,rg(g,m[0],m[1],half*1.15,[[0,'#fff0da'],[.34,'#e9cbaa'],[.72,'#94796a'],[1,'#544640']]));
    g.globalCompositeOperation='overlay';
    list.forEach(function(l){rect(g,-half,0,2*half,200,rg(g,l[0],l[1],l[2],[[0,rgba(255,196,110,.85*l[3])],[.35,rgba(255,160,74,.48*l[3])],[1,rgba(255,130,50,0)]]));});
    
    
    g.restore();
  }
  function rgba(a,b,c,d){return 'rgba('+a+','+b+','+c+','+d+')';}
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

  var LIGHTS={woman:[[-43,85,140,.65]],well:[[-39,75,138,.65]],cistern:[[0,117,135,.42]],chair:[[-25,80,140,.54]],shrine:[[-32,83,132,.65]],drowned:[[0,119,135,.48]],ossuary:[[-34,76,140,.60]],scribe:[[26,83,135,.7]],nook:[[-35,100,145,.65]]};
  function room(g,o,half,cool){
    var r=o.rnd,pal=cool?['#626c70','#434d52','#292e32']:dimstone;
    rect(g,-half,0,2*half,200,cool?'#272e32':'#2e241e');
    masonry(g,-half,0,2*half,151,r,pal,17,34);
    rect(g,-half,151,2*half,49,lg(g,0,151,0,200,[[0,cool?'#526068':'#5a493a'],[1,cool?'#272e32':'#29221c']]));
    for(var j=0;j<5;j++){var y=151+49*Math.pow(j/4,1.55);line(g,-half,y,half,y,cool?'#30383c':'#31271f',.9);}
    for(var j=-12;j<=12;j++)line(g,j*23,151,j*43,200,cool?'#333b3f':'#30261e',.9);
    [-1,1].forEach(function(s){var x=s*110;block(g,x-10,0,20,151,pal,0);
      for(var y=12;y<144;y+=19)line(g,x-10,y,x+10,y,'#282725',.8);block(g,x-14,0,28,12,pal,0);block(g,x-14,140,28,12,pal,0);});
  }
  var COOL={cistern:1,chair:1,drowned:1};
  function stage(g,o,draw){
    if(!(o.W>0&&o.H>0))return;
    g.save();
    try{
      g.globalAlpha=1;g.globalCompositeOperation='source-over';g.lineCap='round';g.lineJoin='round';
      g.shadowBlur=0;g.shadowOffsetX=0;g.shadowOffsetY=0;
      var s=o.H/200,half=o.W/(2*s);
      g.translate(o.W/2,0);g.scale(s,s);
      g.beginPath();g.rect(-half,0,2*half,200);g.clip();
      room(g,o,half,!!COOL[draw.name]);if(!COOL[draw.name])lamps(g,half,LIGHTS[draw.name]);
      if(COOL[draw.name]){
        // Adapt the reviewed lamps approach to a cool reflected water pool.
        g.save();g.globalCompositeOperation='multiply';
        rect(g,-half,0,2*half,200,rg(g,0,119,half*1.12,[[0,'#e2f0f6'],[.4,'#b7c6cd'],[1,'#53565b']]));
        g.globalCompositeOperation='overlay';
        rect(g,-half,0,2*half,200,rg(g,0,119,139,[[0,'rgba(151,205,225,.37)'],[1,'rgba(151,205,225,0)']]));
        g.restore();
      }
      draw(g,o,half,s);
      if(!COOL[draw.name]){
        var l=LIGHTS[draw.name][0];g.save();g.globalCompositeOperation='overlay';   // the thing itself keeps its own colours, under a softer light
        rect(g,-half,0,2*half,200,rg(g,l[0],l[1],l[2],[[0,'rgba(255,208,140,.30)'],[.5,'rgba(255,180,104,.14)'],[1,'rgba(255,150,70,0)']]));g.restore();
      }
      rect(g,-half,0,2*half,200,lg(g,-half,0,half,0,[[0,'#0e0a08'],[.08,'rgba(14,10,8,.78)'],[.24,'rgba(14,10,8,.16)'],[.38,'rgba(14,10,8,0)'],[.62,'rgba(14,10,8,0)'],[.76,'rgba(14,10,8,.16)'],[.92,'rgba(14,10,8,.78)'],[1,'#0e0a08']]));
      rect(g,-half,0,2*half,200,lg(g,0,0,0,200,[[0,'#0e0a08'],[.13,'rgba(14,10,8,0)'],[.88,'rgba(14,10,8,0)'],[1,'#0e0a08']]));
    }finally{g.restore();}
  }

  function shade(g,x,y,X,Y,p){return lg(g,x,y,X,Y,[[0,p[0]],[.45,p[1]],[1,p[2]]]);}
  function woman(g,o){
    // Sturdy adult delver, seated sideways. Same reviewed wall restraint.
    var skin=['#d0d0c8','#a4a7a0','#70766f'],cloth=['#83867d','#555d55','#353d36'];
    shadow(g,0,176,103,12,.85);
    // Both legs rest on the ground, far knee higher, near knee gently bent.
    path(g,['M',-44,140,'Q',-17,123,3,105,'Q',18,94,28,105,'Q',37,121,40,146,
      'L',57,164,'L',45,172,'L',29,166,'L',14,128,'Q',-7,149,-34,158,'Z'],
      shade(g,-35,104,49,172,cloth),'#343b35',1.2);
    path(g,['M',43,153,'L',55,151,'L',62,164,'Q',77,163,78,170,'L',73,174,'L',46,173,'Z'],
      shade(g,42,151,77,174,['#777b72','#535950','#343a34']),'#303730',1.1);
    line(g,48,171,75,171,'#a1a398',1);
    path(g,['M',-48,144,'Q',-29,135,-11,143,'Q',5,148,26,146,'L',66,158,
      'L',70,172,'L',24,170,'Q',-9,167,-42,165,'Q',-53,161,-48,144,'Z'],
      shade(g,-43,139,69,173,['#989b91','#696f65','#424a41']),'#343c35',1.3);
    path(g,['M',-10,150,'Q',8,155,25,152,'L',60,162,'M',12,165,'L',41,168],null,'#a9aa9f',1);
    path(g,['M',59,155,'L',73,153,'L',79,148,'Q',86,144,91,151,'L',90,163,
      'Q',99,167,97,172,'Q',82,178,68,174,'L',65,166,'Z'],
      shade(g,63,148,96,175,['#777b72','#535950','#303630']),'#303730',1.1);
    path(g,['M',69,171,'Q',82,176,95,171,'M',72,157,'L',84,159,'M',73,161,'L',83,163],null,'#9b9e92',1);
    // Broad clothed shoulders, long worn coat, belted and ragged.
    path(g,['M',-58,64,'Q',-43,52,-26,62,'Q',-13,67,-18,86,'Q',-25,111,-14,133,
      'L',1,151,'L',-10,155,'L',-16,166,'L',-27,158,'L',-40,167,'L',-49,160,
      'L',-61,165,'Q',-70,149,-65,124,'Q',-68,87,-58,64,'Z'],
      shade(g,-61,62,-10,165,cloth),'#303831',1.4);
    path(g,['M',-57,68,'L',-43,65,'L',-31,79,'L',-39,99,'L',-53,75,'Z'],'#93968c','#414941',.9);
    path(g,['M',-27,64,'L',-20,72,'L',-28,94,'L',-39,99,'L',-30,80,'Z'],'#70776d','#343d35',.9);
    path(g,['M',-40,100,'Q',-44,128,-29,153,'M',-57,103,'Q',-58,134,-54,155,
      'M',-22,104,'L',-18,124],null,'#a3a69b',1.1);
    path(g,['M',-64,122,'Q',-43,128,-18,121,'L',-15,131,'Q',-41,139,-63,131,'Z'],'#373d35','#252d27',1);
    rect(g,-32,124,10,9,'#969a8e');rect(g,-30,126,6,5,'#383e36');
    // Resting forearm follows the bent knee, sleeve visibly distinct.
    path(g,['M',-27,68,'Q',-13,65,-7,81,'L',7,102,'L',22,103,'L',24,113,
      'Q',5,117,-7,108,'L',-28,86,'Z'],shade(g,-26,68,24,115,cloth),'#353d35',1.1);
    path(g,['M',18,103,'Q',28,98,34,104,'L',41,111,'Q',42,115,37,115,'L',27,110,'L',22,114,'Z'],
      shade(g,18,100,42,115,skin),'#505950',.8);
    // Raised sleeve and bare hand join the same cuff position as the man.
    path(g,['M',-58,69,'Q',-47,63,-41,75,'Q',-36,87,-42,97,'L',-27,101,'L',-13,74,
      'Q',-8,69,0,79,'Q',-6,104,-17,117,'Q',-24,122,-36,117,'L',-54,104,
      'Q',-66,91,-63,80,'Z'],shade(g,-60,69,0,119,cloth),'#343d35',1.25);
    path(g,['M',-57,74,'Q',-45,77,-48,90,'M',-27,108,'L',-12,82],null,'#a9aca0',1.2);
    path(g,['M',-13,75,'L',-8,70,'L',2,78,'L',-2,85,'L',-16,80,'Z'],'#9da095','#414a41',.8);
    // The iron plate and ring, clear of the hand, and a heavy chain sagging across to the cuff.
    block(g,55,43,18,23,['#8b8d83','#5b625a','#343c35'],0);
    ell(g,64,49,2.2,2.2,'#b1b4a8','#414b42',.6);
    ell(g,64,61,5.6,6.4,null,'#252f29',4.4);ell(g,64,61,5.6,6.4,null,'#a9b0a4',2.6);
    for(var i=0,n=9;i<n;i++){
      var q=(i+.5)/n,u=1-q,cx=u*u*63+2*u*q*36+q*q*1,cy=u*u*68+2*u*q*108+q*q*78,
        ang=Math.atan2(2*u*40-2*q*30,-2*u*27-2*q*35);
      ell(g,cx,cy,5.4,i%2?1.9:3.9,null,'#252f29',3.5,ang);ell(g,cx,cy,5.4,i%2?1.9:3.9,null,'#a9b0a4',1.8,ang);
    }
    // Open hand faces the lantern, thumb and four individual fingers.
    path(g,['M',-11,73,'L',-11,62,'L',-15,55,'Q',-16,51,-13,51,
      'Q',-10,52,-7,57,'L',-7,44,'Q',-6,40,-3,42,'L',-2,55,
      'L',0,40,'Q',2,37,4,41,'L',4,55,'L',7,44,
      'Q',9,42,11,45,'L',9,58,'L',13,51,'Q',16,49,17,53,
      'L',12,65,'Q',9,72,2,75,'Z'],
      shade(g,-13,42,15,75,skin),'#48534a',1);
    path(g,['M',-5,60,'Q',1,57,7,62,'M',0,64,'L',1,69],null,'#7c867a',.85);
    // Solid cuff at the wrist, top-left edge catches lantern.
    g.save();g.translate(-5,75);g.rotate(.25);
    rect(g,-7,-5,14,10,'#39463d');rect(g,-7,-5,14,2,'#a5aa9e');
    line(g,-5,3,6,3,'#626e61',1);g.restore();

    // A long braid down her back, a finer jaw, and loose hair round the face.
    for(var i=0;i<7;i++){
      var by=50+i*8.2,bx=-57-Math.sin(i*.55+.3)*8,bw=6.6-i*.5;
      ell(g,bx,by,bw,5.6,shade(g,bx-6,by-6,bx+6,by+6,['#7d8779','#535d52','#333c34']),'#2b342c',.9,.35);
      line(g,bx-bw*.5,by-2,bx+bw*.35,by+1,'#98a193',.8);
    }
    line(g,-63,103,-56,104,'#b3b6a8',2.2);path(g,['M',-62,105,'L',-64,114,'L',-58,111,'L',-55,115,'L',-56,105,'Z'],'#4c554a','#2b342c',.8);
    path(g,['M',-47,47,'L',-47,62,'Q',-40,69,-32,61,'L',-32,49,'Z'],shade(g,-47,48,-31,64,skin),'#4e594e',.85);
    path(g,['M',-50,36,'Q',-49,24,-39,24,'Q',-29,23,-26,32,'L',-25,35,'L',-21.5,40,'L',-25,42,'L',-23.8,44.6,'L',-25,46,'L',-24.2,48,
      'Q',-25,53.5,-31,54,'Q',-42,53,-48,45,'Z'],shade(g,-50,24,-22,55,skin),'#48544a',1);
    path(g,['M',-25,31,'Q',-28,15,-44,15,'Q',-60,16,-61,33,'Q',-62,47,-53,53,'Q',-48,53,-47,47,'Q',-45,39,-40,33,'Q',-33,33,-25,31,'Z'],
      shade(g,-58,16,-32,52,['#7d8779','#535d52','#333c34']),'#2b342c',1);
    path(g,['M',-55,26,'Q',-48,18,-37,20,'M',-58,35,'Q',-54,25,-42,24,'M',-56,45,'Q',-54,34,-44,30],null,'#98a193',.9);
    path(g,['M',-44,34,'Q',-39,42,-42,52,'Q',-44,57,-41,60],null,'#333c34',2.2);path(g,['M',-44,35,'Q',-40,42,-43,52],null,'#78826f',.8);
    path(g,['M',-35,34.5,'Q',-31,32.4,-27.5,34],null,'#465247',1.3);
    path(g,['M',-35,38,'Q',-31,35.2,-27,37.6,'Q',-31,40,-35,38,'Z'],'#dfe3d8','#4d5a4d',.7);ell(g,-29.6,37.6,1.4,1.6,'#394b3c');
    line(g,-35.4,37.6,-37,36.4,'#3b473c',.9);
    path(g,['M',-25.2,44.2,'Q',-28,43.8,-30,45.6,'Q',-28,48,-25.2,47.4,'Z'],'#7a7f76','#566054',.5);line(g,-29.6,45.6,-25.2,45.8,'#4d5a4d',.6);
  }

  function well(g,o){
    shadow(g,0,169,92,15,.85);
    // Back supports and crossbeam, timber grain and iron winch.
    [-56,56].forEach(function(x){
      block(g,x-7,25,14,123,['#9a7951','#6c4d31','#392b21'],0);
      line(g,x-3,30,x-2,140,'#aa855b',.9);
    });
    block(g,-70,19,140,14,['#a08158','#765334','#413025'],0);
    [-56,56].forEach(function(x){ell(g,x,26,2.4,2.4,'#665b4a','#302820',.7);});
    path(g,['M',-54,37,'L',-34,55,'M',54,37,'L',34,55],null,'#60442d',6);
    line(g,-54,53,54,53,'#302921',8);line(g,-54,51,54,51,'#9b907b',2);
    ell(g,0,53,21,13,'#795e40','#36291d',1);
    for(var i=-16;i<18;i+=4)line(g,i,42,i,64,'#b29a70',2);
    path(g,['M',57,53,'L',69,53,'L',69,68,'L',79,68],null,'#7b7161',3.5);
    // Dry circular shaft with a visibly deep, dark inner wall.
    path(g,['M',-78,116,'Q',0,89,78,116,'L',78,149,'Q',0,179,-78,149,'Z'],
      shade(g,-74,111,78,162,stone),'#302921',1.2);
    for(var i=0;i<7;i++){
      var x=-73+i*21;
      path(g,['M',x,126+Math.sin(i*Math.PI/6)*14,'L',x,153+Math.sin(i*Math.PI/6)*13],null,'#3d352c',1.1);
    }
    ell(g,0,116,79,25,'#95836b','#3a332b',1.1);
    ell(g,0,116,63,18,'#292624','#554c40',1.3);
    ell(g,0,119,51,13,'#121313');
    path(g,['M',-58,115,'Q',-42,132,0,133,'Q',42,132,58,115],null,'#564e42',2);
    // Radial joints on the broad stone coping.
    for(var i=0;i<12;i++){
      var a=i*TAU/12;line(g,64*Math.cos(a),116+18*Math.sin(a),78*Math.cos(a),116+24*Math.sin(a),'#50473b',1);
    }
    // Rope disappears into darkness; no object tied to its end.
    g.save();g.beginPath();g.rect(-10,58,20,70);g.clip();
    path(g,['M',1,62,'C',-3,83,5,99,1,129],null,'#3a2b1d',5);
    path(g,['M',1,62,'C',-3,83,5,99,1,129],null,'#b39b72',2.7);
    for(var i=68;i<121;i+=7)line(g,-1,i,3,i+3,'#756345',.7);
    path(g,['M',0,89,'Q',-5,85,-6,92,'M',2,99,'Q',7,95,7,102],null,'#bba27a',.8);
    g.restore();
    path(g,['M',-50,119,'Q',-40,112,0,111,'Q',40,112,50,119,'Q',40,131,0,132,'Q',-40,131,-50,119,'Z'],lg(g,0,111,0,124,[[0,'rgba(18,19,19,0)'],[1,'#121313']]));
    // A single ordinary distant glint, deliberately unidentifiable.
    ell(g,21,125,4,2,rg(g,21,125,4,[[0,'rgba(240,214,150,.5)'],[1,'rgba(240,214,150,0)']]));ell(g,21,125,1.5,.9,'#f0deb0');
  }

  function cistern(g,o){
    shadow(g,0,171,103,13,.8);
    // Wide rectangular tank, heavy masonry sides and dark still surface.
    poly(g,[[-70,65],[70,65],[96,110],[96,159],[-96,159],[-96,110]],'#465357','#253237',1.2);
    poly(g,[[-70,65],[70,65],[96,110],[-96,110]],'#879493','#38484b',1);
    poly(g,[[-62,73],[62,73],[82,106],[-82,106]],'#141e23','#4c6166',1);
    // Water is level and smooth. Indistinct rounded stones below.
    g.save();path(g,['M',-62,73,'L',62,73,'L',82,106,'L',-82,106,'Z'],null);g.clip();
    rect(g,-84,73,168,34,lg(g,0,73,0,108,[[0,'#0e171c'],[.5,'#1e2c31'],[1,'#26383d']]));
    [[-43,96,13,5],[-15,100,11,4],[28,92,14,5],[48,101,12,4]].forEach(function(p){
      ell(g,p[0],p[1],p[2],p[3],'rgba(126,150,152,.26)');
    });
    // Single clean lantern reflection, no ripples and no face.
    ell(g,0,91,30,13,rg(g,0,91,30,[[0,'rgba(236,196,124,.30)'],[1,'rgba(236,196,124,0)']]));
    path(g,['M',-5,84,'L',5,84,'L',6,97,'L',-6,97,'Z'],'rgba(240,204,134,.62)');path(g,['M',-7,97.5,'L',7,97.5,'L',4,102,'L',-4,102,'Z'],'rgba(120,104,76,.6)');
    line(g,-6,83,6,83,'rgba(120,104,76,.7)',1.6);line(g,0,84,0,97,'rgba(120,104,76,.5)',1);
    g.restore();
    // Stone rim and lower wall blocks; cool damp highlights.
    poly(g,[[-96,110],[-82,106],[82,106],[96,110],[96,121],[-96,121]],'#83918f','#415257',1);
    for(var i=0;i<7;i++)block(g,-94+i*27,122,26,34,['#677779','#4b5b5e','#303e42'],0);
    line(g,-94,112,94,112,'#a5b3b0',1.1);
    for(var i=0;i<8;i++){var x=-83+o.rnd()*166;path(g,['M',x,124,'Q',x-2,140,x+1,153],null,'rgba(31,58,66,.28)',1.5);}
  }

  function chair(g,o){
    var ice=['#d5dede','#889a9e','#536368'];
    shadow(g,0,174,83,13,.8);
    // Severe tall backrest, heavy square stone base and cold seat.
    block(g,-44,18,88,120,ice,0);
    block(g,-35,27,70,103,['#b6c4c6','#819397','#536469'],0);
    path(g,['M',-32,31,'L',-32,116,'M',31,31,'L',31,116],null,'#d4dddd',1.5);
    poly(g,[[-53,123],[-35,111],[35,111],[53,123],[53,145],[-53,145]],
      shade(g,-53,111,53,145,ice),'#485b60',1);
    poly(g,[[-35,111],[35,111],[53,123],[-53,123]],'#b5c4c6');
    [-1,1].forEach(function(s){
      var x=s*43;
      block(g,x-10,134,20,31,ice,0);
      block(g,x-10,87,20,38,ice,0);
      poly(g,[[x-15,84],[x-9,77],[x+9,77],[x+15,84],[x+15,91],[x-15,91]],'#b9c8ca','#65777c',1);
      // Worn isolated notches, not arranged as writing.
      for(var i=0;i<3;i++)line(g,x-8+i*7,85,x-5+i*7,87,'#697b7e',1.1);
      for(var i=0;i<3;i++){
        var X=x-11+i*8,h=6+o.rnd()*10;
        poly(g,[[X,91],[X+4,91],[X+1,91+h]],'#c3d8de','#829da5',.45);
      }
    });
    block(g,-58,164,116,9,ice,0);
    // Frost lies along the stone edges and spreads onto the floor.
    path(g,['M',-40,20,'L',40,20,'M',-33,27,'L',34,27,'M',-53,124,'L',53,124],null,'#e0e9e7',2.6);
    for(var i=0;i<28;i++){
      var x=(o.rnd()-.5)*136,y=166+o.rnd()*17;
      line(g,x,y,x+3+o.rnd()*7,y+o.rnd()*2,'rgba(190,217,221,.42)',.9);
    }
  }

  function scribe(g,o){
    shadow(g,0,174,92,13,.8);
    // Books behind the desk, worn bindings without lettering.
    rect(g,-75,28,63,91,'#362a21');
    for(var j=0;j<2;j++){
      for(var i=0;i<5;i++){
        var x=-71+i*11,h=18+o.rnd()*14,y=64+j*43;
        block(g,x,y-h,9,h,['#8b7356','#5a4736','#382b23'],0);
        line(g,x+2,y-h+4,x+7,y-h+4,'#ab906a',.65);
      }
      block(g,-78,64+j*43,69,5,['#9b7750','#67492e','#3c2b20'],0);
    }
    // Old man seated side-on, hood low, face hidden by shade.
    block(g,-58,145,48,26,['#8b6b48','#5e432d','#37291e'],0);
    path(g,['M',-50,79,'Q',-37,66,-20,78,'Q',-9,92,-14,117,'L',-3,146,
      'Q',-27,158,-60,150,'Q',-62,126,-57,103,'Z'],
      shade(g,-57,77,-7,151,['#8d8273','#60584d','#39342e']),'#332c25',1.2);
    path(g,['M',-52,88,'Q',-43,111,-49,145,'M',-27,97,'Q',-32,124,-20,148],null,'#a09483',1.3);
    path(g,['M',-54,77,'Q',-60,47,-40,37,'Q',-23,33,-11,51,'L',-7,70,'L',-24,87,'Z'],
      shade(g,-53,38,-9,86,['#a39885','#6b6053','#403a32']),'#332c26',1.1);
    path(g,['M',-19,51,'Q',-9,55,-8,68,'L',-20,77,'L',-29,63,'Z'],'#292722');
    path(g,['M',-19,66,'Q',-11,66,-8.5,70,'Q',-6,82,-11,94,'Q',-16,90,-20,80,'Z'],shade(g,-18,66,-8,94,['#d5cfc0','#a39c8c','#6f685c']),'#4b443a',.8);   // an old man's beard, the rest in shadow
    path(g,['M',-15,70,'Q',-13,80,-12,89],null,'#e6e0d0',.7);
    // Tall sloping writing desk with substantial legs.
    block(g,12,111,12,60,['#99734b','#65462e','#37291e'],0);
    block(g,65,109,12,62,['#99734b','#65462e','#37291e'],0);
    poly(g,[[4,94],[62,72],[82,88],[17,116]],shade(g,4,84,81,115,['#b28b5e','#795333','#443020']),'#3c2b20',1.2);
    poly(g,[[17,116],[82,88],[82,97],[17,124]],'#5a3f2a','#35261c',1);
    // Open ledger, two plain pages with worn edges, no readable marks.
    poly(g,[[17,94],[35,82],[51,80],[64,91],[43,103],[29,107]],'#c0ad87','#68563b',1);
    path(g,['M',35,82,'L',43,103],null,'#887352',1);
    path(g,['M',20,94,'L',29,104,'M',52,83,'L',61,91],null,'#e0caa0',1);
    // Arm reaching across ledger, grasping quill; no text on pages.
    path(g,['M',-32,83,'Q',-18,83,-8,96,'L',15,92,'L',20,101,
      'Q',4,112,-12,107,'L',-37,97,'Z'],'#827566','#42372d',1.1);
    path(g,['M',14,93,'Q',22,87,27,92,'L',29,97,'Q',24,102,17,100,'Z'],'#b7ac98','#62594b',.8);
    path(g,['M',24,96,'Q',31,74,43,62,'Q',43,76,31,87,'Z'],'#b9ab8e','#776b54',.65);
    line(g,24,100,42,64,'#695b45',1);
    // Single candle on the rear desk corner.
    ell(g,67,76,7,2.8,'#826343','#423124',.7);
    block(g,64,61,6,15,['#dac49b','#a78e67','#6d583e'],0);
    line(g,67,61,67,58,'#392d22',.7);flame(g,67,58,.58);
  }


  // Two related niches, the same humble architecture in different rooms.
  // The carved figure is weathered into a simple anonymous silhouette.
  function niche(g,cool){
    var p=cool?['#859392','#57686a','#37474b']:stone;
    arch(g,0,66,48,145,10,p,cool?'#303e42':'#3d332a');
    shadow(g,3,143,43,8,.7);
    block(g,-28,128,56,16,p,0);
    path(g,['M',-11,52,'Q',-24,62,-23,83,'Q',-23,105,-28,127,
      'Q',0,136,28,127,'Q',23,107,23,83,'Q',22,61,11,52,'Z'],
      shade(g,-23,51,27,130,cool?['#a1aeaa','#727f7d','#46565a']:['#b0a18c','#817664','#514a40']),'#514e46',1);
    ell(g,0,43,12,16,shade(g,-10,28,12,58,cool?['#b1bbb4','#85918c','#59676a']:['#bbad96','#928571','#62584b']),'#69675c',.8);
    // Only indistinct folds remain; no signs, face, objects or gesture.
    path(g,['M',-13,65,'Q',-18,97,-21,124,'M',11,65,'Q',15,101,19,124],null,cool?'#637575':'#756b5d',1.8);
    block(g,-64,142,128,11,p,0);
    poly(g,[[-64,142],[-52,133],[52,133],[64,142]],cool?'#879a99':'#a18c70','#514c41',.8);
  }
  function shrine(g,o){
    niche(g,false);
    shadow(g,0,168,72,10,.78);
    poly(g,[[-66,159],[-57,152],[57,152],[66,159],[66,170],[-66,170]],'#746450','#3c3228',1);
    poly(g,[[-57,152],[57,152],[66,159],[-66,159]],'#9e886a');
    // Shallow bowl on sill, two dull unmarked coins inside.
    path(g,['M',-24,142,'Q',-18,154,0,155,'Q',18,154,24,142,'Z'],
      shade(g,-23,142,24,155,['#a48b66','#725a3e','#423326']),'#403326',1);
    ell(g,0,142,24,7,'#887352','#b09974',.8);
    ell(g,0,142,19,5,'#514539');
    [[-6,141],[8,143]].forEach(function(p){ell(g,p[0],p[1],4.4,2.2,'#9c8a5e','#66563a',.7);});
  }

  function drowned(g,o,half){
    niche(g,true);
    // Dark water reaches the sill; the step remains barely visible.
    rect(g,-half,150,2*half,50,lg(g,0,150,0,200,[[0,'#293b40'],[.35,'#1a292e'],[1,'#10191e']]));
    poly(g,[[-64,153],[-53,149],[53,149],[64,153],[64,162],[-64,162]],'#52686b','#394c50',.8);
    rect(g,-half,156,2*half,44,'rgba(14,28,34,.53)');
    line(g,-62,151,62,151,'#738c8d',.9);
    // Three unlit candle ends, floating sideways against the flooded step.
    [[-37,157,-.12],[4,160,.18],[37,155,-.25]].forEach(function(p){
      g.save();g.translate(p[0],p[1]);g.rotate(p[2]);
      ell(g,1,3,12,3,'rgba(7,16,20,.45)');
      path(g,['M',-9,-3,'L',8,-3,'Q',12,0,8,3,'L',-9,3,'Z'],
        shade(g,-9,-3,8,3,['#b7b3a0','#908e7b','#625f53']),'#62675c',.65);
      ell(g,-9,0,2.3,3,'#9e9d8a','#606759',.5);
      line(g,-12,0,-15,0,'#3d4440',.8);g.restore();
    });
    // A little reflected light along the wall, not a second light source.
    path(g,['M',-77,173,'Q',-45,171,-24,173,'M',18,181,'L',66,181],null,'rgba(139,170,175,.22)',.9);
  }

  function ossuary(g,o){
    // A deliberately tidy collection, arranged with care. No forward gaze.
    arch(g,0,61,73,159,10,stone,'#362d25');
    var bone=['#c1b39a','#948671','#5f5446'];
    function longbone(x,y,w,angle){
      g.save();g.translate(x,y);g.rotate(angle);
      line(g,-w/2,0,w/2,0,'#5c5041',6);
      line(g,-w/2,0,w/2,0,'#b2a48b',3.9);
      line(g,-w/2,-1,w/2,-1,'#d0bfa3',.65);
      [-1,1].forEach(function(s){ell(g,s*w/2,0,3.3,3,bone[1],'#6e6050',.5);});
      g.restore();
    }
    function turnedSkull(x,y){                     // a plain profile: every face looks along the shelf, none at us
      g.save();g.translate(x,y);
      path(g,['M',-14,-11,'Q',-14,-24,0,-25,'Q',12,-25,14,-14,'L',13.5,-10,'L',17,-5,'L',14,-3.5,'L',14,1,'L',5,1.5,'L',3,-3,
        'Q',-13,-1,-14,-11,'Z'],shade(g,-12,-25,14,2,bone),'#5c4e40',1);
      path(g,['M',2,-3,'L',5,2,'L',14,2,'L',12.5,6,'L',4,6,'Q',-1,3,-2,-3,'Z'],'#a2947b','#5c4e40',.9);
      ell(g,8.5,-11,3.6,3.9,'#33291f');path(g,['M',14.5,-7.5,'L',16,-5,'L',13,-5,'Z'],'#33291f');
      for(var i=0;i<4;i++)line(g,7+i*2,-.2,7+i*2,3,'#6a5c4a',.6);
      path(g,['M',-10,-15,'Q',-7,-22,3,-22],null,'#ded1b6',1);ell(g,-4,-8,2.6,1.5,null,'#8d7e68',.7);g.restore();
    }
    // Stone shelves loaded with stacked long bones and aligned skulls.
    [85,122,153].forEach(function(y){block(g,-67,y,134,7,stone,0);});
    for(var j=0;j<2;j++){
      var y=78+j*37;
      for(var k=0;k<3;k++){
        longbone(-38,y-k*5,45+(k%2)*5,-.025);
        longbone(35,y-k*5,49-(k%2)*5,.025);
      }
    }
    [-50,-18,14,46].forEach(function(x){turnedSkull(x,147);});
    // Brass censer on a chain above, faintly warm but no flame.
    for(var j=0;j<6;j++)ell(g,0,8+j*5,2.6,j%2?2:3.5,null,'#a18b65',1);
    line(g,0,34,-16,50,'#9e8258',1.3);line(g,0,34,16,50,'#9e8258',1.3);
    path(g,['M',-18,50,'Q',-15,64,0,65,'Q',15,64,18,50,'Z'],
      shade(g,-17,49,18,65,['#b79a65','#8b6b42','#4c3a27']),'#55422d',.85);
    ell(g,0,50,18,5,'#a38a60','#c1a777',.8);
    ell(g,0,50,12,3,'#59483a');
    path(g,['M',-2,48,'C',-11,37,7,28,1,19],null,'rgba(181,172,150,.26)',1.6);
  }

  function nook(g,o){
    // Dry alcove, no tent, no active flame. A small, sheltered discovery.
    arch(g,0,64,69,154,11,stone,lg(g,0,25,0,154,[[0,'#302923'],[1,'#4a3c2f']]));
    shadow(g,0,173,91,12,.76);
    // Folded blanket at the rear left: thick fabric, folded edge and ties.
    [[142,0],[134,2],[126,5]].forEach(function(q,k){
      var y=q[0],d=q[1];
      path(g,['M',-58+d,y+8,'Q',-66+d,y+4,-58+d,y-1,'Q',-30,y-5,8-d,y-1,'Q',17-d,y+3,9-d,y+8,'Q',-26,y+11,-58+d,y+8,'Z'],
        shade(g,-60,y-4,12,y+10,['#b5674b','#85432f','#4f291f']),'#3a2019',1.1);
      path(g,['M',-40,y-3,'Q',-45,y+3,-40,y+9,'M',-34,y-3.5,'Q',-39,y+3,-34,y+9.5],null,'#c9a46a',1.5);
      path(g,['M',-56+d,y+1,'Q',-28,y-2.5,6-d,y+1],null,'rgba(235,170,130,.45)',1);
    });
    // Unmarked slate leans against the wall, nothing written on it.
    poly(g,[[30,94],[60,90],[67,143],[32,149]],shade(g,30,92,67,149,['#777e79','#565d59','#353e3b']),'#353d39',1.2);
    path(g,['M',32,96,'L',58,93,'L',63,140],null,'#9da39a',1);
    // Neatly stacked small stones, surrounding entirely cold grey ash.
    shadow(g,4,168,48,12,.65);
    ell(g,4,167,38,13,'#3e3b34','#272721',.8);
    for(var j=0;j<10;j++){
      var a=j*TAU/10,x=4+37*Math.cos(a),y=167+13*Math.sin(a);
      rock(g,x,y,13,8,o.rnd);
      if(j<5)rock(g,x,y-5,11,7,o.rnd);
    }
    ell(g,4,167,26,7,'#77736a');
    for(var j=0;j<8;j++){
      var x=-16+o.rnd()*40,y=164+o.rnd()*6;
      line(g,x,y,x+4,y+.4,'#4a4741',.9);
    }
  }

  var scenes={woman:function(g,o){stage(g,o,woman);},well:function(g,o){stage(g,o,well);},
    cistern:function(g,o){stage(g,o,cistern);},chair:function(g,o){stage(g,o,chair);},scribe:function(g,o){stage(g,o,scribe);},shrine:function(g,o){stage(g,o,shrine);},drowned:function(g,o){stage(g,o,drowned);},ossuary:function(g,o){stage(g,o,ossuary);},nook:function(g,o){stage(g,o,nook);}};
  return scenes;
}());
