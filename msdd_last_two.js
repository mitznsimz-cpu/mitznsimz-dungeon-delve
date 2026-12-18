// Mitz & Simz: Dungeon Delve. Two more event pictures for the Ashkeld adventure: the altar of bone and the stone scholar. Drawn by
// OpenAI in the same hand as msdd_ashkeld.js; the bones and the face redrawn by Claude, December 2026. Optional.
var AshkeldMore=(function(){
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

  var LIGHTS={altar:[[-38,85,140,.65]],scholar:[[-35,76,140,.65]]};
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
  var COOL={};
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

  function altar(g,o){
    shadow(g,0,173,92,13,.85);
    // Old long bones, stacked crossways like timber, with knobbly ends, bound at the corners.
    function bone(x,y,w,t,rot,dim){
      var c=dim?['#a8956c','#7d6a49','#4c3e2a']:['#e0cfa4','#b39d72','#6f5c3d'];
      g.save();g.translate(x,y);g.rotate(rot||0);var f=lg(g,0,-t,0,t,[[0,c[0]],[.5,c[1]],[1,c[2]]]);
      path(g,['M',-w/2,-t*.5,'Q',0,-t*.16,w/2,-t*.5,'Q',w/2+t*.2,-t*1.12,w/2+t*.8,-t*.9,'Q',w/2+t*1.35,-t*.5,w/2+t*.85,0,
        'Q',w/2+t*1.35,t*.5,w/2+t*.8,t*.9,'Q',w/2+t*.2,t*1.12,w/2,t*.5,'Q',0,t*.16,-w/2,t*.5,
        'Q',-w/2-t*.2,t*1.12,-w/2-t*.8,t*.9,'Q',-w/2-t*1.35,t*.5,-w/2-t*.85,0,'Q',-w/2-t*1.35,-t*.5,-w/2-t*.8,-t*.9,'Q',-w/2-t*.2,-t*1.12,-w/2,-t*.5,'Z'],f,'#463821',1);
      path(g,['M',-w*.42,-t*.2,'Q',0,-t*.02,w*.42,-t*.2],null,dim?'rgba(230,212,168,.35)':'rgba(250,238,206,.75)',1);
      g.restore();
    }
    function knob(x,y,t){ell(g,x-t*.45,y,t*.62,t*.78,lg(g,0,y-t,0,y+t,[[0,'#d8c79c'],[1,'#7c6847']]),'#463821',.9);ell(g,x+t*.45,y,t*.62,t*.78,lg(g,0,y-t,0,y+t,[[0,'#cdbb8f'],[1,'#725f40']]),'#463821',.9);}
    rect(g,-56,94,112,70,'#2a2118');
    [160,138,116].forEach(function(y,j){
      for(var i=0;i<6;i++)knob(-47+i*19,y-11,8.2);          // these run front to back: we see their ends
      bone(j%2?3:-2,y,116,8.4);
    });
    bone(0,95,122,8.6);
    [-50,50].forEach(function(x,k){
      bone(x,128,54,7.2,Math.PI/2+(k?-.05:.05));
      [104,150].forEach(function(y){for(var j=0;j<4;j++)path(g,['M',x-9,y+j*3,'Q',x,y+2.4+j*3,x+9,y-.6+j*3],null,j%2?'#6d4f33':'#4a3524',2.8);});
    });
    // The top: bones worn together into one smooth slab, with a shallow empty bowl.
    path(g,['M',-74,80,'Q',-72,66,-56,64,'L',56,64,'Q',72,66,74,80,'Q',75,90,66,91,'L',-66,91,'Q',-75,90,-74,80,'Z'],shade(g,-70,64,72,92,['#e2d2a8','#b7a276','#6f5d3f']),'#463821',1.2);
    path(g,['M',-70,82,'Q',0,86,70,82],null,'rgba(70,54,32,.55)',1.2);
    [-52,-40,42,54].forEach(function(x){path(g,['M',x,66,'Q',x+(x<0?-5:5),73,x+(x<0?-7:7),82],null,'rgba(90,72,44,.5)',1);});
    ell(g,0,74,34,8.5,'#e9dcb6','#8e7856',1);
    ell(g,0,75,28,6,lg(g,0,68,0,82,[[0,'#6a573a'],[.6,'#a08b65'],[1,'#d2c097']]),'#8a754f',.8);
    // Nothing placed in the bowl, no emblems or skulls.
  }
  function scholar(g,o){
    var p=['#b6b8ae','#828981','#48534d'];
    shadow(g,0,176,75,12,.82);
    block(g,-54,160,108,14,p,0);block(g,-44,145,88,17,p,0);
    path(g,['M',-23,53,'Q',-41,61,-37,92,'Q',-32,121,-44,145,'Q',0,153,43,145,
      'Q',31,119,34,85,'Q',31,64,18,53,'Z'],shade(g,-34,53,40,147,p),'#3e4943',1.2);
    path(g,['M',-24,65,'Q',-24,106,-36,143,'M',-10,78,'Q',-12,115,-20,146,
      'M',15,83,'Q',18,113,24,145,'M',27,73,'Q',28,112,36,142],null,'#515b53',2.2);
    path(g,['M',-27,64,'Q',-30,106,-40,143,'M',-14,83,'Q',-16,115,-24,144],null,'#b4b8ae',1.4);
    // Book-bearing arm, chunky stone codex with entirely blank pages.
    path(g,['M',-24,63,'Q',-41,69,-45,93,'L',-57,102,'L',-46,115,'Q',-23,105,-18,85,'Z'],shade(g,-45,65,-20,111,p),'#49564e',1);
    poly(g,[[-66,81],[-44,73],[-27,82],[-8,74],[-5,100],[-28,111],[-63,105]],'#59655d','#414d45',1.1);
    poly(g,[[-66,79],[-44,72],[-27,80],[-8,72],[-8,97],[-28,107],[-63,102]],'#a9b0a5','#647168',.9);
    path(g,['M',-27,80,'L',-28,107],null,'#59665e',1.4);
    path(g,['M',-60,80,'L',-57,99,'M',-13,76,'L',-13,96],null,'#c4c8bc',1);
    path(g,['M',-52,107,'Q',-44,102,-38,106,'L',-31,109,'Q',-40,116,-50,113,'Z'],'#959f94','#536057',.9);
    // Explaining hand raised, not armed.
    path(g,['M',23,65,'Q',39,64,43,82,'L',49,72,'L',58,76,'Q',55,103,43,103,'Q',29,100,21,87,'Z'],shade(g,23,66,57,103,p),'#46534a',1.1);
    path(g,['M',49,75,'L',48,60,'L',45,53,'Q',44,49,48,50,'L',53,57,'L',54,43,
      'Q',57,39,59,44,'L',59,55,'L',64,49,'Q',68,48,68,52,'L',64,66,'Q',61,74,58,77,'Z'],'#a0aa9f','#536158',.9);
    // A kind, carved face: bald crown, side hair, a full beard, the mouth open on a word.
    path(g,['M',-11,49,'L',-12,62,'Q',0,72,12,60,'L',10,48,'Z'],'#859087','#4f5c53',.9);
    path(g,['M',-15,26,'Q',-24,28,-21,40,'Q',-20,50,-14,52,'L',-11,32,'Z'],shade(g,-22,26,-10,52,['#a9b0a5','#78847a','#4c584f']),'#46534a',1);
    path(g,['M',15,26,'Q',24,28,21,40,'Q',20,50,14,52,'L',11,32,'Z'],shade(g,10,26,22,52,['#8b968b','#68746a','#445047']),'#46534a',1);
    path(g,['M',-16,32,'Q',-18,12,0,12,'Q',18,12,16,32,'Q',16,46,11,52,'L',-11,52,'Q',-16,46,-16,32,'Z'],shade(g,-15,12,17,56,['#c3c6bb','#929b91','#58645b']),'#48574d',1.1);
    path(g,['M',-13,43,'Q',-8,40,0,42,'Q',8,40,13,43,'Q',17,56,9,67,'Q',5,75,0,78,'Q',-5,75,-9,67,'Q',-17,56,-13,43,'Z'],shade(g,-12,42,12,78,['#b4baae','#7d897f','#4c584f']),'#46534a',1);
    path(g,['M',-7,53,'Q',-8,63,-3,71,'M',7,53,'Q',8,62,4,70,'M',0,56,'L',0,73,'M',-11,48,'Q',-12,56,-9,62],null,'#56635a',1.1);
    ell(g,0,48.5,3.6,2.5,'#2f3a33','#6a766c',.7);
    path(g,['M',0,42.5,'Q',-5,42,-10,47,'Q',-5,47.5,0,45.4,'Q',5,47.5,10,47,'Q',5,42,0,42.5,'Z'],'#a9b0a4','#56635a',.8);
    path(g,['M',-11,28,'Q',-7,25.4,-3,28.4,'M',3,28.4,'Q',7,25.4,11,28],null,'#55625a',1.9);
    path(g,['M',-10,32.5,'Q',-7,30.4,-4,32.5,'Q',-7,34.6,-10,32.5,'Z'],'#a7aea3','#4f5c53',.9);path(g,['M',4,32.5,'Q',7,30.4,10,32.5,'Q',7,34.6,4,32.5,'Z'],'#a7aea3','#4f5c53',.9);
    path(g,['M',-1.6,30,'L',-3.4,39.5,'Q',0,42,3.4,39.5],null,'#5d6a60',1.2);
    path(g,['M',-10,20,'Q',-4,14.6,5,15.6],null,'#e0e2d6',1.5);
  }
  return {boneAltar:function(g,o){stage(g,o,altar);},scholar:function(g,o){stage(g,o,scholar);}};
}());
