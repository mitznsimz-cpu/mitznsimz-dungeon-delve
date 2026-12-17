// Mitz & Simz: Dungeon Delve. Pictures for the finds: the fountain, the altar, the statue, the old camp and the travelling merchant.
// Drawn by OpenAI in the same hand as the temple and the shop (msdd_scenes.js); light tuned by Claude, December 2026. Each shows
// only what the words say, never what may happen next. MSDDPortraits.find() in msdd_portraits.js puts them up. A find with no
// picture here has words only. Original canvas paths, the same every time. Optional.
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

  var LIGHTS={fountain:[[0,119,135,.65]],merchant:[[37,83,142,.73]],
    altar:[[0,80,135,.65]],statue:[[-39,77,132,.60]],campsite:[[-48,83,145,.68]]};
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
  var finds={fountain:function(g,o){stage(g,o,fountain);},altar:function(g,o){stage(g,o,altar);},statue:function(g,o){stage(g,o,statue);},campsite:function(g,o){stage(g,o,campsite);},merchant:function(g,o){stage(g,o,merchant);}};
  return finds;
}());
