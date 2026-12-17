// Mitz & Simz: Dungeon Delve. Pictures for the finds: the fountain, the altar, the statue, the old camp, the travelling merchant,
// the dead delver and the prisoner. Drawn by OpenAI in the same hand as the temple and the shop (msdd_scenes.js); light tuned by
// Claude, December 2026. Each shows only what the words say, never what may happen next. MSDDPortraits.find() in
// msdd_portraits.js puts them up. A find with no picture here has words only. Original canvas paths, the same every time. Optional.
var DelveFinds=(function(){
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

  var LIGHTS={fountain:[[0,119,135,.65]],remains:[[-48,84,139,.63]],merchant:[[37,83,142,.73]],
    altar:[[0,80,135,.65]],statue:[[-39,77,132,.60]],campsite:[[-48,83,145,.68]],prisoner:[[-43,85,140,.65]]};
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
  var COOL={fountain:1};
  function stage(g,o,draw){
    if(!(o.W>0&&o.H>0))return;
    g.save();
    try{
      g.globalAlpha=1;g.globalCompositeOperation='source-over';g.lineCap='round';g.lineJoin='round';
      g.shadowBlur=0;g.shadowOffsetX=0;g.shadowOffsetY=0;
      var s=o.H/200,half=o.W/(2*s);
      g.translate(o.W/2,0);g.scale(s,s);
      g.beginPath();g.rect(-half,0,2*half,200);g.clip();
      room(g,o,half,draw===fountain);if(!COOL[draw.name])lamps(g,half,LIGHTS[draw.name]);
      draw(g,o,half,s);
      if(draw===fountain){
        // Adapt the reviewed lamps approach to a cool reflected water pool.
        g.save();g.globalCompositeOperation='multiply';
        rect(g,-half,0,2*half,200,rg(g,0,119,half*1.12,[[0,'#e2f0f6'],[.4,'#b7c6cd'],[1,'#53565b']]));
        g.globalCompositeOperation='overlay';
        rect(g,-half,0,2*half,200,rg(g,0,119,139,[[0,'rgba(151,205,225,.37)'],[1,'rgba(151,205,225,0)']]));
        g.restore();
      }else{
        var l=LIGHTS[draw.name][0];g.save();g.globalCompositeOperation='overlay';   // the thing itself keeps its own colours, under a softer light
        rect(g,-half,0,2*half,200,rg(g,l[0],l[1],l[2],[[0,'rgba(255,208,140,.30)'],[.5,'rgba(255,180,104,.14)'],[1,'rgba(255,150,70,0)']]));g.restore();
      }
      rect(g,-half,0,2*half,200,lg(g,-half,0,half,0,[[0,'#0e0a08'],[.08,'rgba(14,10,8,.78)'],[.24,'rgba(14,10,8,.16)'],[.38,'rgba(14,10,8,0)'],[.62,'rgba(14,10,8,0)'],[.76,'rgba(14,10,8,.16)'],[.92,'rgba(14,10,8,.78)'],[1,'#0e0a08']]));
      rect(g,-half,0,2*half,200,lg(g,0,0,0,200,[[0,'#0e0a08'],[.13,'rgba(14,10,8,0)'],[.88,'rgba(14,10,8,0)'],[1,'#0e0a08']]));
    }finally{g.restore();}
  }
  function worn(g,x,y,w,h){
    block(g,x,y,w,h,['#a0a8a6','#667170','#414b4e'],0);
  }
  // FOUNTAIN: clear, ordinary cold water, without supernatural signs.
  function fountain(g,o){
    var r=o.rnd;
    arch(g,0,68,57,155,11,['#87918f','#59666a','#3b474b'],'#414c51');
    block(g,-45,44,90,70,['#7c898a','#566365','#394447'],0);
    for(var i=0;i<9;i++){
      var x=-36+r()*72,y=80+r()*33;
      path(g,['M',x,y,'Q',x-2,y+15,x+1,y+26],null,'rgba(37,65,73,.36)',1.6+r()*2);
    }
    // Sculpted weathered mane, large cheeks and snout, no fierce expression.
    shadow(g,4,85,46,48,.65);
    var mane=['M',0,40,'Q',14,34,24,45,'Q',40,43,39,58,'Q',49,69,38,82,
      'Q',43,97,26,100,'Q',18,116,0,105,'Q',-18,116,-27,101,'Q',-44,97,-38,82,
      'Q',-50,69,-39,58,'Q',-40,44,-25,45,'Q',-14,34,0,40,'Z'];
    path(g,mane,lg(g,-35,40,32,109,[[0,'#aab2ae'],[.33,'#7f8a89'],[.7,'#505e60'],[1,'#3c494c']]),'#394448',1.2);
    [-1,1].forEach(function(s){
      g.save();g.scale(s,1);
      ell(g,25,56,10,10,'#82908f','#536062',1);
      ell(g,26,57,5,5,'#505d61');
      path(g,['M',17,45,'Q',29,58,24,68,'Q',35,76,25,85,'Q',31,94,15,102],null,'#586668',3);
      path(g,['M',19,46,'Q',30,57,26,65,'M',27,72,'Q',35,78,27,82,'M',25,92,'Q',24,98,16,99],null,'#a0aeac',1.2);
      g.restore();
    });
    path(g,['M',-21,56,'Q',-11,46,0,50,'Q',11,46,21,56,'L',23,74,'Q',20,91,0,96,
      'Q',-20,91,-23,74,'Z'],lg(g,-19,49,20,94,[[0,'#acb5b0'],[.48,'#87918e'],[1,'#58676a']]),'#657173',.8);
    [-1,1].forEach(function(s){
      g.save();g.scale(s,1);
      path(g,['M',4,63,'Q',11,57,18,63,'Q',13,67,7,65],null,'#4b5a5d',2.5);
      path(g,['M',3,60,'Q',12,54,18,60],null,'#aab6b2',2);
      ell(g,11,77,10,9,lg(g,2,70,20,86,[[0,'#a8b4b0'],[1,'#68777a']]));
      g.restore();
    });
    path(g,['M',-8,70,'Q',0,67,8,70,'L',5,77,'Q',0,81,-5,77,'Z'],'#556367','#7b8a8a',.9);
    path(g,['M',-11,85,'Q',0,80,11,85,'Q',10,93,0,94,'Q',-10,93,-11,85,'Z'],'#28353a','#64767a',1.2);
    path(g,['M',-9,94,'Q',0,98,9,94],null,'#a6b1ad',1.5);
    // Half-round basin against wall, thick carved outer shell and wet rim.
    shadow(g,6,170,85,16,.8);
    poly(g,[[-58,152],[-42,141],[43,141],[58,152],[58,164],[-58,164]],'#566468','#354145',1);
    path(g,['M',-68,130,'Q',0,107,68,130,'Q',67,162,0,172,'Q',-67,162,-68,130,'Z'],
      lg(g,-60,124,64,165,[[0,'#a5b3b0'],[.35,'#7b8a8b'],[1,'#3e5056']]),'#39494f',1.2);
    ell(g,0,130,68,19,'#849796','#c0c9c2',1.3);
    ell(g,0,130,58,14,lg(g,0,116,0,144,[[0,'#344f60'],[.56,'#6f9eab'],[1,'#a0b9b9']]),'#536d73',1.1);
    path(g,['M',-3,91,'C',-4,104,-1,115,-3,129,'Q',0,133,3,129,
      'C',5,115,1,105,3,91,'Z'],lg(g,-4,96,5,96,[[0,'rgba(167,207,218,.48)'],[.4,'#c8e1e5'],[1,'rgba(123,174,197,.55)']]));
    for(var i=0;i<4;i++)ell(g,0,130,8+i*9,2+i*1.6,null,'rgba(210,233,232,'+(.72-i*.12)+')',.8);
    for(var i=0;i<8;i++)ell(g,-12+r()*24,122+r()*9,.7+r()*.7,.8,'#c0d8db');
    path(g,['M',-63,138,'Q',-40,157,-12,160,'M',13,165,'Q',44,159,61,140],null,'rgba(171,195,190,.4)',1.3);
  }

  function pack(g,x,y,w,h){
    // Bulging leather roll-top pack with an attached bedroll and straps.
    shadow(g,x+5,y+3,w*.64,8,.7);
    path(g,['M',x-w*.44,y-h*.17,'Q',x-w*.60,y-h*.56,x-w*.43,y-h*.90,
      'Q',x,y-h*1.03,x+w*.42,y-h*.90,'Q',x+w*.57,y-h*.52,x+w*.44,y-h*.12,
      'Q',x,y+1,x-w*.44,y-h*.17,'Z'],lg(g,x-w*.45,y-h,x+w*.45,y,[[0,'#927154'],[.43,'#624935'],[1,'#3b2b22']]),'#38281f',1.2);
    path(g,['M',x-w*.44,y-h*.86,'Q',x,y-h*.72,x+w*.44,y-h*.86,'L',x+w*.36,y-h*.62,
      'Q',x,y-h*.53,x-w*.36,y-h*.62,'Z'],'#806044','#493527',.85);
    [-1,1].forEach(function(s){
      var X=x+s*w*.23;
      path(g,['M',X,y-h*.91,'Q',X+s*3,y-h*.44,X,y-h*.08],null,'#3f2d20',w*.075);
      rect(g,X-w*.055,y-h*.64,w*.11,h*.095,'#ad8850');
      rect(g,X-w*.027,y-h*.62,w*.054,h*.055,'#493728');
    });
    path(g,['M',x-w*.35,y-h*.16,'Q',x,y-h*.09,x+w*.35,y-h*.16],null,'#b08b62',.8);
  }
  function skull(g,x,y,rot){
    g.save();g.translate(x,y);g.rotate(rot);
    path(g,['M',-18,-6,'Q',-18,-24,0,-26,'Q',18,-26,19,-8,'Q',19,1,12,5,
      'L',10,15,'Q',0,20,-10,15,'L',-12,5,'Q',-19,0,-18,-6,'Z'],
      lg(g,-17,-24,18,17,[[0,'#c1b39b'],[.48,'#958773'],[1,'#5f5447']]),'#51473d',1);
    ell(g,-8,-5,6.7,7,'#362e29');ell(g,8,-5,6.7,7,'#362e29');
    path(g,['M',0,0,'L',-3.5,7,'L',3.5,7,'Z'],'#41372e');
    path(g,['M',-10,11,'Q',0,14,10,11],null,'#4e443a',1.1);
    for(var j=-2;j<=2;j++)line(g,j*3.2,10,j*3.2,15,'#5b5044',.7);
    path(g,['M',-13,-16,'Q',-5,-24,6,-21],null,'#d2c1a4',1.1);
    g.restore();
  }
  function boneRod(g,x,y,X,Y,w){
    path(g,['M',x,y,'L',X,Y],null,'#494034',w+2);
    path(g,['M',x,y,'L',X,Y],null,'#a89a81',w);
    line(g,x-.5,y-.5,X-.5,Y-.5,'#c0b094',w*.25);
    ell(g,x,y,w*.72,w*.65,'#9e9079','#52473a',.5);ell(g,X,Y,w*.70,w*.65,'#9c8f78','#52473a',.5);
  }
  // REMAINS: slumped, head bowed, no hint of movement or glowing eyes.
  function remains(g,o){
    // [OpenAI] Round 2: settled side-on silhouette, every limb at rest.
    shadow(g,4,175,103,12,.83);
    // Compressed pack wedged between the wall and the slumped back.
    g.save();g.translate(-63,160);g.rotate(-.13);g.scale(.76,.88);
    pack(g,0,0,48,87);g.restore();
    path(g,['M',-79,112,'Q',-71,105,-56,113,'M',-77,133,'Q',-66,126,-53,134],null,'#493528',1.5);
    // Far leg: straight, trailing along the floor, torn trouser at ankle.
    path(g,['M',-41,132,'Q',-18,128,7,142,'L',49,149,'L',53,158,
      'L',42,163,'L',1,157,'Q',-23,155,-45,151,'Z'],
      lg(g,-35,132,51,161,[[0,'#75634e'],[.5,'#514535'],[1,'#302820']]),'#332a22',1.1);
    boneRod(g,45,155,63,159,5.3);
    // Far boot lies on its outer side, toe points right.
    path(g,['M',59,151,'L',72,152,'Q',77,156,89,155,'Q',96,156,95,162,
      'L',65,166,'Q',57,165,57,160,'Z'],
      lg(g,59,150,92,167,[[0,'#765a3f'],[1,'#38291e']]),'#29211a',1);
    line(g,64,164,93,161,'#a08059',.8);
    // Near leg: flat, nearly horizontal, not bearing weight.
    path(g,['M',-40,144,'Q',-21,137,-3,148,'Q',16,154,34,154,
      'L',62,162,'L',60,173,'L',34,170,'L',7,167,
      'Q',-20,168,-42,162,'Z'],
      lg(g,-41,144,61,174,[[0,'#887259'],[.48,'#63513f'],[1,'#3e3025']]),'#33271e',1.2);
    path(g,['M',-9,152,'Q',8,161,34,160,'M',22,166,'L',54,168],null,'#9a8062',1);
    // Broken hem, short stretch of exposed shin, heavy sideways boot.
    poly(g,[[56,159],[60,156],[63,162],[67,160],[65,173],[60,173]],'#4e3c2f','#35281e',.8);
    boneRod(g,64,167,75,168,5.4);
    g.save();g.translate(76,169);g.rotate(.20);
    path(g,['M',-5,-8,'L',9,-9,'Q',13,-5,18,-6,'L',24,-5,
      'Q',30,-2,28,4,'Q',15,9,1,5,'L',-7,3,'Z'],
      lg(g,-6,-9,26,5,[[0,'#886747'],[.5,'#5b422f'],[1,'#34271d']]),'#29201a',1);
    path(g,['M',-5,3,'Q',8,8,27,3],null,'#a17d52',1);g.restore();
    // Torso has settled against the pack. Coat covers the ribs.
    path(g,['M',-60,75,'Q',-53,65,-38,71,'Q',-19,77,-21,97,
      'Q',-22,119,-10,138,'L',2,149,'L',-7,153,'L',-12,163,
      'L',-25,159,'L',-33,168,'L',-43,164,'L',-53,170,
      'Q',-67,163,-67,147,'Q',-68,118,-64,97,'Z'],
      lg(g,-62,72,-12,166,[[0,'#8c7358'],[.38,'#65503d'],[1,'#34281e']]),'#31251c',1.3);
    path(g,['M',-59,81,'Q',-56,113,-58,149,'M',-48,93,'Q',-40,119,-43,158,
      'M',-31,98,'Q',-34,124,-21,151],null,'#9b7e5e',1.3);
    // Closed coat fronts overlap, with only a tiny pale rib fragment
    // visible inside the collar gap; no exposed ribcage across the torso.
    path(g,['M',-39,80,'L',-27,83,'L',-29,105,'L',-44,98,'Z'],'#352b22');
    path(g,['M',-37,89,'Q',-32,85,-29,89,'M',-38,94,'Q',-33,91,-30,94],null,'#a49980',2);
    path(g,['M',-54,75,'L',-38,82,'L',-42,108,'L',-24,139,
      'L',-19,151,'L',-37,146,'Q',-48,122,-52,101,'Z'],
      lg(g,-53,75,-25,150,[[0,'#9a7b5b'],[1,'#4a382a']]),'#423124',.9);
    path(g,['M',-27,81,'L',-19,94,'L',-29,113,'L',-26,137,'L',-39,119,'Z'],'#594332','#392a20',.8);
    // Other arm lies slack in the lap, not gripping anything.
    path(g,['M',-25,88,'Q',-13,94,-12,117,'L',5,140,'L',-7,146,
      'Q',-24,130,-29,112,'Z'],'#69523e','#3a2a20',1);
    boneRod(g,-4,142,12,149,4.2);
    for(var i=0;i<4;i++)boneRod(g,12,147+i*2.1,20+i*.6,150+i*2,1.15);
    // Near sleeve hangs from shoulder; forearm rests on the floor.
    path(g,['M',-57,83,'Q',-74,91,-72,118,'Q',-70,143,-57,157,
      'L',-41,154,'Q',-47,140,-47,122,'Q',-39,100,-49,86,'Z'],
      lg(g,-68,85,-42,154,[[0,'#8a6b4d'],[.5,'#644c36'],[1,'#3f3024']]),'#35271d',1);
    path(g,['M',-63,94,'Q',-66,126,-54,146],null,'#a18360',1.2);
    boneRod(g,-50,155,-33,168,4.5);
    // Open palm facing up, thumb separate and four relaxed fingers.
    path(g,['M',-34,166,'Q',-27,160,-21,165,'L',-15,164,'Q',-12,165,-14,168,
      'L',-20,170,'L',-18,173,'Q',-26,178,-34,172,'Z'],
      lg(g,-34,163,-16,176,[[0,'#c0b39a'],[1,'#8b7e69']]),'#51463a',.8);
    for(var i=0;i<4;i++)boneRod(g,-21+i*.5,169+i*1.6,-10+i*.8,169+i*2.1,1.3);
    line(g,-28,169,-23,173,'#766853',.7);
    // Head tipped down and away: broad crown dominates, the little
    // remaining face is in deep shade. Jaw disappears into the collar.
    path(g,['M',-54,76,'Q',-45,66,-30,77,'L',-21,92,
      'Q',-35,98,-50,87,'Z'],'#85694f','#48382a',1);
    g.save();g.translate(-36,70);g.rotate(.73);
    path(g,['M',-20,-7,'Q',-20,-23,-5,-27,'Q',14,-30,20,-13,
      'Q',23,-3,17,6,'Q',9,12,-6,10,'Q',-19,6,-20,-7,'Z'],
      lg(g,-16,-25,18,12,[[0,'#cabda2'],[.42,'#a99b82'],[1,'#625545']]),'#51473b',1.1);
    path(g,['M',-15,-16,'Q',-5,-25,8,-22],null,'#ded0b3',1.1);
    // Only downward-facing socket hollows at lower edge; no frontal stare.
    path(g,['M',-10,4,'Q',-5,0,1,6,'L',-1,10,'Q',-8,11,-10,4,'Z'],'#3b3128');
    path(g,['M',7,7,'Q',12,3,17,6,'L',15,11,'L',9,12,'Z'],'#41372d');
    path(g,['M',-8,10,'Q',4,16,14,11,'L',11,18,'L',1,19,'L',-5,15,'Z'],'#675a49','#4c4134',.8);
    g.restore();
    // Collar rises across the chin, concealing teeth and keeping the
    // head visibly resting on the chest rather than looking at us.
    path(g,['M',-51,82,'Q',-39,87,-23,82,'L',-19,94,
      'Q',-36,101,-49,91,'Z'],'#74583f','#483524',1);
    line(g,-49,84,-29,91,'#aa8864',1);
    // Extinguished lantern on its side, just beyond the open hand.
    shadow(g,11,173,22,5,.6);
    g.save();g.translate(29,166);g.rotate(-1.20);
    path(g,['M',-6,-26,'Q',0,-37,6,-26],null,'#78644b',2);
    poly(g,[[-13,-24],[0,-31],[13,-24]],'#6b5942','#33291e',1);
    rect(g,-10,-24,20,23,'#343934');rect(g,-7,-20,14,16,'#464943');
    [-10,0,10].forEach(function(X){line(g,X,-24,X,-1,'#715e43',2);});
    rect(g,-13,-2,26,5,'#68543d');line(g,0,-10,0,-6,'#28251e',1.4);
    g.restore();
    // Delicate cobweb spans the shoulder and adjacent stone wall.
    var hub=[-72,71],ends=[[-96,43],[-94,71],[-85,92],[-54,83],[-49,60]];
    ends.forEach(function(p){line(g,hub[0],hub[1],p[0],p[1],'rgba(191,184,161,.48)',.55);});
    [.34,.65,.89].forEach(function(t){
      for(var i=0;i<ends.length-1;i++){
        var a=ends[i],b=ends[i+1],x=hub[0]+(a[0]-hub[0])*t,y=hub[1]+(a[1]-hub[1])*t,
          X=hub[0]+(b[0]-hub[0])*t,Y=hub[1]+(b[1]-hub[1])*t;
        path(g,['M',x,y,'Q',(x+X)/2+1,(y+Y)/2+2,X,Y],null,'rgba(193,184,161,.42)',.5);
      }
    });
  }

  // MERCHANT: always the actual supplied figure, with neutral wares.
  function merchant(g,o,half,s){
    shadow(g,9,170,81,16,.8);
    // Huge pack propped directly behind the real trader. A bedroll and
    // buckles make the silhouette read as baggage rather than a monster.
    pack(g,32,154,86,128);
    g.save();g.translate(31,32);g.rotate(-.075);
    path(g,['M',-44,-7,'Q',-40,-19,-29,-19,'L',36,-19,'Q',48,-12,44,-2,
      'Q',42,9,34,10,'L',-32,10,'Q',-44,9,-44,-7,'Z'],
      lg(g,0,-19,0,10,[[0,'#b0a08a'],[.55,'#8d7860'],[1,'#5a4938']]),'#47392d',1);
    ell(g,36,-5,10,14,'#8b7961','#4f4031',1);
    ell(g,36,-5,6,9,null,'#b29e7e',1);
    [-21,19].forEach(function(X){rect(g,X,-19,6,29,'#59432f');});
    g.restore();
    // Lantern hangs from the pack, fixed to a strap.
    line(g,53,46,53,70,'#59452e',2);
    lantern(g,53,80);
    // Cloth with goods laid out on the floor in front.
    poly(g,[[-60,155],[53,155],[81,185],[-83,185]],
      lg(g,0,155,0,185,[[0,'#8b6d53'],[1,'#4f392b']]),'#463224',1);
    poly(g,[[-57,159],[50,159],[71,181],[-74,181]],null,'#ac8964',1.0);
    // Render using the actual caller coordinate system, no custom sprite.
    shadow(g,-23,157,29,6,.8);
    g.save();g.scale(1/s,1/s);g.translate(-o.W/2,0);
    if(typeof o.mini==='function')o.mini(o.figure,o.W/2-23*s,157*s,109*s,{faction:'neutral'});
    g.restore();
    // Foreground goods do not overlap the figure's face/body.
    bottle(g,-55,174,13,26,1);bottle(g,-39,177,10,19,2);
    crate(g,20,176,22,12);
    for(var j=0;j<4;j++)ell(g,53,170,17-j*3,7-j*1.1,null,j%2?'#a38b61':'#6f563b',2);
    path(g,['M',52,174,'Q',65,182,73,177],null,'#967a52',2);
    path(g,['M',-16,169,'Q',-2,177,7,167,'Q',10,164,13,167,'M',-16,169,'Q',-10,163,-4,165],null,'#b0926d',1.9);
    path(g,['M',-17,168,'Q',-12,164,-7,168,'L',-10,174,'Z'],'#70513a','#443125',.7);
  }


  // ALTAR: an anonymous black-stone offering table. No marks or emblems.
  function altar(g,o){
    shadow(g,0,170,86,15,.82);
    var black=['#66625a','#373835','#1f2221'];
    poly(g,[[-71,157],[-61,147],[62,147],[73,157],[73,169],[-71,169]],
      lg(g,-71,150,72,168,[[0,'#5c574d'],[.5,'#343432'],[1,'#212321']]),'#24231f',1);
    poly(g,[[-61,147],[62,147],[73,157],[-71,157]],'#58564e');
    block(g,-53,89,106,68,black,.6);
    // Irregular stone facets, with chips at the corners and a plain border.
    poly(g,[[-51,92],[-36,96],[-39,146],[-52,150]],'#484840');
    poly(g,[[39,95],[52,90],[52,151],[43,146]],'#282b29');
    path(g,['M',-53,125,'L',-43,119,'L',-38,125,'M',31,156,'L',36,147,'L',49,143],null,'#222522',1.4);
    poly(g,[[-63,87],[-53,76],[52,76],[63,87],[63,99],[-63,99]],
      lg(g,-60,77,61,99,[[0,'#727067'],[.4,'#4c4d48'],[1,'#252826']]),'#242523',1.1);
    poly(g,[[-53,76],[52,76],[63,87],[-63,87]],'#62635b');
    line(g,-61,88,61,88,'#848276',1.0);
    // Broad shallow bowl, with ordinary red embers and ash, not magic.
    shadow(g,0,81,30,5,.75);
    path(g,['M',-29,66,'Q',-22,84,0,85,'Q',22,84,29,66,'Z'],
      lg(g,-26,65,25,85,[[0,'#a18a69'],[.35,'#72614a'],[1,'#3c3229']]),'#3c3027',1);
    ell(g,0,66,29,9,'#8f795a','#b19973',1.1);
    ell(g,0,66,24,6.8,'#382d28');
    for(var i=0;i<9;i++){
      var x=-19+o.rnd()*38,y=63+o.rnd()*6;
      poly(g,[[x-2.5,y],[x-1,y-2.4],[x+2.6,y-1],[x+2,y+2]],i%3?'#6c4631':'#c27a42','#422e24',.45);
    }
    // Thin translucent smoke, subtle rather than ominous.
    path(g,['M',-3,64,'C',-18,50,8,43,1,29,'Q',-6,23,1,17],null,'rgba(170,158,143,.24)',3.2);
    path(g,['M',2,63,'C',13,50,-6,39,8,25],null,'rgba(191,177,153,.13)',2.1);
    // A few worn coins on the stone, with no minted designs.
    [[-39,82],[-34,85],[35,81],[42,83]].forEach(function(p){
      ell(g,p[0],p[1],3.7,1.8,'#aa8852','#614a2e',.65);
      ell(g,p[0]-.4,p[1]-.5,2.5,1.0,null,'#bca06b',.45);
    });
  }

  // STATUE: static, hooded stone, empty palm. No suggestion of life.
  function statue(g,o){
    shadow(g,3,179,70,12,.85);
    var grey=['#a3a19a','#747772','#454946'];
    // Wide plinth with only illegible scratches where the inscription was.
    poly(g,[[-48,165],[-38,155],[39,155],[49,165],[49,177],[-48,177]],'#646660','#363a37',1);
    poly(g,[[-38,155],[39,155],[49,165],[-48,165]],'#92938a');
    block(g,-35,138,70,25,grey,0);
    rect(g,-27,144,54,13,'#60645f');
    for(var i=0;i<16;i++){
      var x=-24+i*3.0,y=147+o.rnd()*6;
      line(g,x,y,x+1.6+o.rnd()*1.3,y-1.0-o.rnd()*2,'rgba(44,49,47,.65)',.6);
    }
    // Long sculpted robes, strong weight and quiet drapery.
    path(g,['M',-20,55,'Q',-34,67,-33,91,'Q',-30,114,-43,139,
      'Q',0,146,42,139,'Q',31,109,30,82,'Q',28,65,16,55,'Z'],
      lg(g,-34,55,40,141,[[0,'#b1b0a6'],[.34,'#82857d'],[.72,'#5b605b'],[1,'#454b47']]),'#424843',1.2);
    path(g,['M',-18,64,'Q',-23,102,-35,137,'M',-8,76,'Q',-10,112,-17,141,
      'M',12,79,'Q',18,113,23,140,'M',24,70,'Q',27,102,34,135],null,'#4b514d',2.7);
    path(g,['M',-22,65,'Q',-27,104,-39,137,'M',-13,85,'Q',-15,111,-22,138,
      'M',9,89,'Q',14,112,19,138],null,'#a0a298',1.5);
    // Resting arm against robe, without weapon.
    path(g,['M',-23,65,'Q',-39,72,-42,96,'L',-37,112,'L',-22,105,
      'Q',-29,93,-18,79,'Z'],'#777b74','#454b46',1);
    path(g,['M',-37,109,'Q',-34,116,-28,115,'L',-22,108,'Q',-20,103,-25,102,'Z'],'#91938a','#565c55',.7);
    // The other sleeve bends forward. Broad empty open palm, distinct fingers.
    path(g,['M',19,67,'Q',38,69,43,83,'Q',52,91,67,83,'L',74,94,
      'Q',50,110,35,99,'L',19,88,'Z'],
      lg(g,20,67,69,103,[[0,'#a6a79d'],[1,'#666c64']]),'#4b514c',1);
    path(g,['M',63,86,'Q',72,81,78,78,'Q',83,77,86,80,
      'L',83,83,'L',94,82,'Q',98,83,95,86,'L',86,91,
      'Q',78,95,69,93,'Z'],'#a1a49a','#535b54',.9);
    path(g,['M',76,86,'Q',82,88,89,85,'M',70,88,'Q',76,89,80,91],null,'#777e75',.7);
    // Hood, deep recess; the face is stone, with eyes completely in shade.
    path(g,['M',-26,54,'Q',-23,25,0,17,'Q',23,25,27,54,'L',18,72,
      'Q',0,80,-18,72,'Z'],lg(g,-22,20,27,75,[[0,'#b3b3a8'],[.5,'#858980'],[1,'#555b55']]),'#424843',1.1);
    path(g,['M',-15,48,'Q',-11,30,0,29,'Q',13,32,16,49,'L',12,62,'Q',0,70,-11,62,'Z'],'#343b38');
    path(g,['M',-9,50,'L',-3,42,'L',4,43,'L',8,52,'Q',5,60,0,61,'Q',-7,60,-9,50,'Z'],'#555d57');
    path(g,['M',-23,50,'Q',-19,29,-1,20,'Q',15,26,22,49],null,'#c0bfb0',1.3);
    // Age and wear on robe and base. Nothing that implies a trap.
    path(g,['M',-32,119,'L',-26,122,'L',-28,128,'M',19,136,'L',22,130,'M',-34,158,'L',-30,154],null,'#555a53',.9);
  }

  // CAMPSITE: sheltered and cold. The light is the visitor's lantern.
  function campsite(g,o){
    shadow(g,0,176,96,15,.83);
    // A small lean-to made from weathered boards, leaning against the wall.
    poly(g,[[-81,126],[-53,47],[41,51],[85,126]],'#2f2923','#211c18',1.2);
    poly(g,[[-53,47],[40,51],[84,126],[-10,125]],'#55402e','#37271e',1);
    for(var i=0;i<7;i++){
      var x=-53+i*13.4,X=-10+i*13.4;
      poly(g,[[x,47+i*.55],[x+12,47+(i+1)*.55],[X+12,126],[X,125]],
        lg(g,x,49,X+12,125,[[0,i%2?'#94724e':'#816141'],[1,'#483425']]),'#473222',.9);
      line(g,x+4,53,X+4,119,'rgba(198,153,98,.18)',.85);
    }
    path(g,['M',-56,45,'L',-9,125],null,'#4c3524',5);
    path(g,['M',-81,128,'L',-53,47],null,'#9a7855',5.3);
    path(g,['M',-81,128,'L',-53,47],null,'#4d3626',1.2);
    // Bedroll nestled in the shelter; folded blanket and ties.
    shadow(g,-21,138,51,8,.72);
    g.save();g.translate(-19,135);g.rotate(-.12);
    path(g,['M',-39,-9,'Q',-38,-17,-26,-18,'L',34,-18,'Q',46,-17,46,-2,
      'Q',45,10,32,11,'L',-31,11,'Q',-42,6,-39,-9,'Z'],
      lg(g,0,-18,0,11,[[0,'#a18d71'],[.45,'#7c6b55'],[1,'#4c3e32']]),'#46382c',1);
    ell(g,34,-3,11,14,'#86745b','#514235',1);
    ell(g,34,-3,7,10,null,'#b6a184',.9);
    ell(g,34,-3,3,5,null,'#655441',.85);
    [-20,15].forEach(function(X){rect(g,X,-18,5,29,'#4f3928');});
    g.restore();
    // Cold ring of blackened stones and grey ash. No orange ember or flame.
    shadow(g,-35,168,45,13,.7);
    ell(g,-35,166,36,13,'#4d4942','#2e2b26',1);
    for(var j=0;j<10;j++){
      var a=j*TAU/10;
      rock(g,-35+36*Math.cos(a),166+13*Math.sin(a),12+o.rnd()*4,9+o.rnd()*3,o.rnd);
    }
    ell(g,-35,166,24,7,'#777268');
    for(var j=0;j<9;j++){
      var x=-54+o.rnd()*38,y=163+o.rnd()*6;
      line(g,x,y,x+4,y+.6,'#43423c',1.3);
    }
    // A cooking pot, cold and empty; handle and lid alongside it.
    shadow(g,50,161,24,6,.6);
    path(g,['M',33,145,'Q',29,158,39,164,'Q',50,169,61,164,
      'Q',71,158,67,145,'Z'],lg(g,32,145,68,163,[[0,'#838076'],[.5,'#575852'],[1,'#333733']]),'#34352f',1);
    ell(g,50,145,17,6,'#30332f','#8c887b',1);
    path(g,['M',34,147,'Q',32,119,50,119,'Q',68,119,66,147],null,'#767369',1.8);
    ell(g,77,170,13,5,'#77766b','#45453d',.8);
    ell(g,77,166,3,2,'#a09a86','#5d584d',.6);
  }

  // PRISONER: living, unhurt, grey miniature-like figure seated on floor.
  function prisoner(g,o){
    // [OpenAI] Round 2: adult side-on seated figure, clothed, unhurt.
    // Implied standing height ~190 units, head ~27 (about one seventh).
    var skin=['#d0d0c8','#a4a7a0','#70766f'],cloth=['#82857c','#5b615b','#3b423d'];
    function shade(x,y,X,Y,p){return lg(g,x,y,X,Y,[[0,p[0]],[.45,p[1]],[1,p[2]]]);}
    shadow(g,4,176,105,12,.85);
    // Far knee drawn up, with the lower leg dropping to the floor.
    path(g,['M',-41,139,'Q',-18,121,8,104,'Q',24,94,34,108,
      'Q',43,126,47,145,'L',58,164,'L',46,172,'L',31,166,
      'Q',17,139,15,128,'Q',-3,147,-28,157,'Z'],
      shade(-34,103,50,170,cloth),'#303833',1.3);
    path(g,['M',17,108,'Q',28,103,33,115,'M',27,132,'L',41,158],null,'#969b91',1.1);
    // Far wrapped foot, grounded, partly obscured by straight near leg.
    path(g,['M',43,157,'L',54,154,'L',61,164,'Q',74,165,74,171,
      'Q',72,175,48,173,'Z'],shade(44,155,73,175,['#a2a59a','#7a8176','#4d564e']),'#363e38',1);
    for(var i=0;i<3;i++)line(g,46+i*4,158+i,50+i*4,171,'#505a51',.85);
    // Near leg extends fully along floor to the right; unmistakably seated.
    path(g,['M',-49,142,'Q',-31,135,-13,145,'Q',7,153,29,154,
      'L',72,160,'L',73,173,'L',29,173,'Q',-7,169,-39,165,
      'Q',-52,162,-49,142,'Z'],
      shade(-40,141,70,175,['#91958a','#686e64','#414940']),'#323b34',1.35);
    path(g,['M',-11,150,'Q',11,159,28,159,'L',63,164,'M',5,165,'L',31,169],null,'#9c9e93',1);
    // Wrapped ankle and foot, heel resting on stone, toes angled up.
    path(g,['M',66,160,'L',78,159,'L',83,147,'Q',86,143,92,145,
      'Q',98,149,95,156,'L',88,170,'Q',85,175,72,175,'Z'],
      shade(71,146,95,175,['#b9bbb0','#898e83','#565e55']),'#414a42',1.1);
    for(var i=0;i<4;i++)line(g,70+i*3,162-i*3,84+i*2,166-i*3,'#656e63',1);
    path(g,['M',72,174,'Q',82,176,88,169],null,'#333d35',1.1);
    // Far upper arm and forearm rest naturally on the raised knee.
    path(g,['M',-24,65,'Q',-9,64,-4,79,'L',6,98,'L',22,101,
      'L',24,111,'Q',10,116,-5,110,'Q',-15,100,-25,83,'Z'],
      shade(-24,66,23,114,skin),'#4a534b',1.2);
    path(g,['M',-9,82,'Q',-6,94,1,100],null,'#d2d4c9',.9);
    path(g,['M',19,101,'Q',28,96,35,102,'L',43,110,
      'Q',45,114,40,115,'L',30,110,'L',24,112,'Z'],
      shade(20,99,44,115,skin),'#525b51',.8);
    for(var j=0;j<3;j++)line(g,33+j*2,105+j,38+j*2,110+j,'#767e73',.65);
    // Broad shoulders and muscular adult torso under a DARK sleeveless tunic.
    // Back follows left wall; pelvis is supported by floor, not the feet.
    path(g,['M',-58,63,'Q',-45,53,-29,59,'L',-17,65,
      'Q',-12,78,-22,92,'Q',-22,112,-16,132,
      'L',-3,149,'L',-13,151,'L',-21,158,'L',-31,153,
      'L',-38,161,'L',-48,156,'L',-57,163,'L',-62,151,
      'Q',-67,126,-65,104,'Q',-65,82,-58,63,'Z'],
      shade(-61,62,-7,160,cloth),'#303a33',1.5);
    // Neck opening, armhole seams, worn folded hem and cloth texture.
    path(g,['M',-51,59,'L',-39,67,'L',-27,60,'L',-23,68,
      'Q',-37,79,-53,68,'Z'],'#444c44','#2e3830',.9);
    path(g,['M',-55,67,'Q',-40,78,-47,95,'Q',-52,99,-62,93],null,'#a0a297',1.35);
    path(g,['M',-22,68,'Q',-16,79,-23,91],null,'#313b33',1.8);
    path(g,['M',-54,97,'Q',-58,112,-53,127,'M',-41,95,'Q',-44,112,-36,130,
      'M',-25,97,'Q',-31,115,-23,129],null,'#a2a497',1.05);
    // Heavy waist belt with plain buckle, clearly dividing tunic and trousers.
    path(g,['M',-64,122,'Q',-43,128,-18,122,'L',-15,132,
      'Q',-41,139,-62,132,'Z'],'#373c36','#272e28',1.05);
    path(g,['M',-62,124,'Q',-40,130,-19,125],null,'#9c9e90',1);
    rect(g,-31,125,10,9,'#83897e');rect(g,-29,127,6,5,'#373e36');
    path(g,['M',-51,135,'L',-48,153,'M',-37,136,'L',-34,151,
      'M',-23,135,'L',-15,147],null,'#3a453b',1.4);
    path(g,['M',-57,155,'L',-48,149,'L',-38,155,'L',-31,148,'L',-21,152],null,'#989d90',.85);
    // Raised arm: near shoulder to bent elbow, forearm rising toward light.
    path(g,['M',-59,68,'Q',-49,62,-41,73,'Q',-37,84,-41,96,
      'L',-27,105,'L',-13,74,'Q',-11,68,-4,72,
      'L',0,79,'Q',-7,102,-16,116,'Q',-21,125,-32,120,
      'L',-53,105,'Q',-63,91,-63,80,'Q',-64,73,-59,68,'Z'],
      shade(-59,68,0,119,skin),'#48534a',1.25);
    path(g,['M',-56,74,'Q',-48,77,-49,88,'M',-22,110,'Q',-14,98,-10,83],null,'#d8d9d0',1.25);
    path(g,['M',-42,96,'Q',-34,103,-28,106],null,'#777f75',1);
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
      shade(-13,42,15,75,skin),'#48534a',1);
    path(g,['M',-5,60,'Q',1,57,7,62,'M',0,64,'L',1,69],null,'#7c867a',.85);
    // Solid cuff at the wrist, top-left edge catches lantern.
    g.save();g.translate(-5,75);g.rotate(.25);
    rect(g,-7,-5,14,10,'#39463d');rect(g,-7,-5,14,2,'#a5aa9e');
    line(g,-5,3,6,3,'#626e61',1);g.restore();
    // Adult head and neck: compact relative to shoulders, looking up/right.
    path(g,['M',-47,49,'L',-47,61,'Q',-38,70,-29,61,'L',-29,49,'Z'],
      shade(-48,49,-28,65,skin),'#4e594e',.85);
    path(g,['M',-52,37,'Q',-52,25,-40,23,'Q',-27,22,-24,34,
      'L',-20,39,'L',-24,42,'L',-23,48,'Q',-27,56,-37,55,
      'Q',-49,54,-51,44,'Z'],
      shade(-52,24,-21,56,skin),'#48544a',1.05);
    // Close cropped hair, short beard and weathered brow (not childlike).
    path(g,['M',-52,39,'Q',-57,25,-45,21,'Q',-32,17,-25,29,
      'L',-27,34,'Q',-33,28,-42,30,'L',-48,41,'Z'],'#535d52','#354238',.9);
    ell(g,-48,40,3.3,4.4,'#9da79a','#687567',.7);
    path(g,['M',-25,43,'L',-24,48,'Q',-26,56,-37,56,'Q',-44,54,-46,47,
      'L',-42,44,'Q',-37,49,-32,47,'L',-31,43,'Z'],
      shade(-45,43,-24,56,['#7d8879','#596858','#39483d']),'#465447',.85);
    path(g,['M',-37,34,'Q',-32,31,-27,34],null,'#4b584a',2.1);
    path(g,['M',-36,37,'Q',-31,35,-27,37,'Q',-31,40,-36,37,'Z'],'#d4d9ce','#637363',.6);
    ell(g,-29,37,1.25,1.5,'#394b3c');
    path(g,['M',-35,41,'Q',-32,43,-29,41,'M',-30,47,'Q',-27,48,-25,46],null,'#697969',.8);
    path(g,['M',-44,48,'L',-41,52,'M',-38,49,'L',-36,54,'M',-32,50,'L',-30,53],null,'#9ca797',.55);
  }

  var finds={fountain:function(g,o){stage(g,o,fountain);},altar:function(g,o){stage(g,o,altar);},statue:function(g,o){stage(g,o,statue);},remains:function(g,o){stage(g,o,remains);},campsite:function(g,o){stage(g,o,campsite);},merchant:function(g,o){stage(g,o,merchant);},prisoner:function(g,o){stage(g,o,prisoner);}};
  return finds;
}());
