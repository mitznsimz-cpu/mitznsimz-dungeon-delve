// Mitz & Simz: Dungeon Delve. A small picture of every item, for the shop and the packs, and four of things wrapped in cloth, for
// what hasn't been identified. Drawn by OpenAI; some weapons and armour redrawn by Claude, December 2026. MSDDPortraits.item() in
// msdd_portraits.js puts them up. Original canvas paths on a transparent background. Optional: without it, words only.
var DelveGoods=(function(){
'use strict';
var G=Object.create(null),T=Math.PI*2,ink='#292521';
function P(g,a,f,s,w){g.beginPath();g.moveTo(a[0][0],a[0][1]);for(var i=1;i<a.length;i++)g.lineTo(a[i][0],a[i][1]);g.closePath();if(f){g.fillStyle=f;g.fill();}if(s!==false){g.strokeStyle=s||ink;g.lineWidth=w||3;g.stroke();}}
function E(g,x,y,rx,ry,f,s,w){g.beginPath();g.ellipse(x,y,rx,ry,0,0,T);if(f){g.fillStyle=f;g.fill();}if(s!==false){g.strokeStyle=s||ink;g.lineWidth=w||3;g.stroke();}}
function L(g,a,c,w){g.beginPath();g.moveTo(a[0][0],a[0][1]);for(var i=1;i<a.length;i++)g.lineTo(a[i][0],a[i][1]);g.strokeStyle=c;g.lineWidth=w;g.stroke();}
function D(g,x,y,X,Y,a,b){var d=g.createLinearGradient(x,y,X,Y);d.addColorStop(0,a);d.addColorStop(1,b);return d;}
function R(g,x,y,w,h,c){P(g,[[x,y],[x+w,y],[x+w,y+h],[x,y+h]],c);}
function add(id,fn){G['it.'+id]=fn;}
function diagonal(g){g.rotate(Math.PI/4);g.scale(.96,.96);}
function rod(g,y0,y1,w,c){P(g,[[-w/2,y0],[w/2,y0],[w/2,y1],[-w/2,y1]],c);L(g,[[-w/2+2,y0+3],[-w/2+2,y1-3]],'#b4966a',3);}
function sword(g,len,w,grip,guard){
 diagonal(g);g.translate(0,(len-41-grip)/2);var y=18;
 P(g,[[0,-len+8],[-w/2,-len+8+w],[-w/2,y],[w/2,y],[w/2,-len+8+w]],'#a4aaa7');
 P(g,[[0,-len+8],[0,y],[-w/2,y],[-w/2,-len+8+w]],'#e6e7dd',false);
 L(g,[[0,-len+20],[0,y-4]],'#7c8887',3);
 R(g,-guard,y-2,guard*2,8,'#c2a35f');rod(g,y+6,y+6+grip,9,'#6b4a33');
 E(g,0,y+9+grip,7,6,'#c2a35f');
}
// blade length, width, grip, half the guard
[['dagger',42,13,13,12],['shortsword',60,15,15,15],['longsword',82,14,18,20],['greatsword',85,21,22,25]].forEach(function(a){add(a[0],function(g){sword(g,a[1],a[2],a[3],a[4]);});});
function blunt(g,kind){
 diagonal(g);if(kind==='flail'){g.scale(.8,.8);g.translate(-12,-4);}rod(g,-27,49,10,'#705138');
 if(kind==='club'){P(g,[[-8,12],[-15,-20],[-15,-43],[-8,-53],[10,-51],[17,-39],[13,-17],[7,12]],'#85613b');L(g,[[-9,-39],[-7,-18],[-3,4]],'#bb9863',5);}
 if(kind==='mace'){E(g,0,-36,18,19,'#858e8e');E(g,-5,-41,9,8,'#b9c0ba',false);L(g,[[-14,-31],[14,-31]],'#545f60',5);}
 if(kind==='morningstar'){P(g,[[0,-57],[8,-45],[20,-44],[15,-34],[22,-23],[9,-23],[0,-14],[-9,-23],[-22,-23],[-15,-34],[-20,-44],[-8,-45]],'#a4aeaa');P(g,[[0,-50],[6,-38],[0,-20],[-6,-38]],'#d4dad0',false);}
 if(kind==='warhammer'){R(g,-23,-45,46,19,'#8c9998');P(g,[[-23,-45],[-13,-50],[23,-50],[23,-45]],'#ccd3cb');R(g,-26,-46,8,23,'#b6c0b9');}
 if(kind==='flail'){
  for(var i=0;i<4;i++)E(g,5+i*7,-31-Math.sin((i+1)*.75)*9+i*3.4,4.6,4.2,null,'#c6cabf',3);
  g.save();g.translate(37,-12);for(var i=0;i<8;i++){g.rotate(Math.PI/4);P(g,[[-5,-12],[0,-23],[5,-12]],'#ccd2c8',ink,2.5);}E(g,0,0,15,15,'#8c9796');E(g,-5,-5,6,5,'#d3d8ce',false);g.restore();
  R(g,-7,-31,14,9,'#b9bcb2');
 }
}
['club','mace','morningstar','warhammer','flail'].forEach(function(k){add(k,function(g){blunt(g,k);});});
function pole(g,k){
 diagonal(g);rod(g,-40,53,9,k==='staff'?'#493627':'#8a6743');
 if(k==='quarterstaff'){R(g,-6,-45,12,12,'#b39467');R(g,-6,43,12,10,'#a48a62');return;}
 if(k==='staff'){
 R(g,-7,-37,14,12,'#b59653');R(g,-7,28,14,10,'#b59653');
 P(g,[[-12,-34],[-20,-49],[-13,-58],[-7,-45],[0,-36],[7,-45],[13,-58],[20,-49],[12,-34]],'#bc9e60');
 P(g,[[0,-60],[11,-50],[7,-34],[0,-28],[-7,-34],[-11,-50]],'#d4e2d8');
 P(g,[[0,-60],[0,-28],[-7,-34],[-11,-50]],'#f0eee0',false);return;
 }
 P(g,[[0,-60],[-10,-42],[-5,-25],[5,-25],[10,-42]],'#b7c1bb');
 P(g,[[0,-60],[0,-28],[-5,-25],[-10,-42]],'#e0e3da',false);
 if(k==='halberd'){P(g,[[-4,-34],[-16,-44],[-33,-42],[-38,-24],[-32,-6],[-16,-10],[-4,-18]],'#a9b4ae');L(g,[[-33,-40],[-36,-24],[-31,-9]],'#e6e8de',4);P(g,[[4,-33],[16,-34],[25,-20],[13,-25],[4,-21]],'#9aa6a3');}
 if(k==='lucerne'){R(g,-30,-36,27,20,'#a9b4ae');R(g,-33,-39,8,26,'#d0d6cc');P(g,[[4,-35],[33,-26],[4,-17]],'#bcc6bd');}
}
['quarterstaff','spear','halberd','lucerne','staff'].forEach(function(k){add(k,function(g){pole(g,k);});});
function bow(g,long){
 diagonal(g);var h=long?53:42,w=long?31:26;
 g.beginPath();g.moveTo(-12,-h);g.quadraticCurveTo(w,-h*.62,w,0);g.quadraticCurveTo(w,h*.62,-12,h);g.strokeStyle='#35291e';g.lineWidth=12;g.stroke();g.strokeStyle='#b18b56';g.lineWidth=7;g.stroke();
 L(g,[[-12,-h],[-12,h]],'#d3c5a3',4);R(g,w-5,-10,10,20,'#5e4834');
}
add('shortbow',function(g){bow(g,false);});add('longbow',function(g){bow(g,true);});
add('crossbow',function(g){diagonal(g);g.scale(.91,.91);rod(g,-25,45,14,'#8c623a');P(g,[[-39,-26],[-25,-36],[0,-22],[25,-36],[39,-26],[0,-9]],'#a58a59');L(g,[[-38,-26],[0,-12],[38,-26]],'#d2c9ac',4);R(g,-4,-43,8,39,'#bec5bd');});
add('sling',function(g){                          // a leather pouch with its stone, and two cords
 function cord(a){g.beginPath();g.moveTo(a[0],a[1]);g.bezierCurveTo(a[2],a[3],a[4],a[5],a[6],a[7]);g.strokeStyle=ink;g.lineWidth=9;g.stroke();g.strokeStyle='#cfae78';g.lineWidth=5;g.stroke();}
 cord([-27,16,-46,-16,-22,-42,8,-42]);cord([27,16,46,-8,40,-34,20,-40]);E(g,9,-42,6,5,null,'#cfae78',4);
 E(g,0,12,17,15,'#8f9894');E(g,-5,6,7,5,'#c3cac2',false);
 P(g,[[-32,12],[-20,20],[0,23],[20,20],[32,12],[25,33],[10,42],[-10,42],[-25,33]],'#8f6439');L(g,[[-22,27],[0,32],[22,27]],'#c4935a',4);
});
add('throwingAxe',function(g){diagonal(g);rod(g,-31,43,11,'#936c43');P(g,[[-5,-38],[22,-49],[29,-35],[26,-13],[5,-23],[-5,-23]],'#b0bcb5');L(g,[[22,-46],[26,-35],[23,-16]],'#e0e2d8',5);});
// Armour shares a broad torso silhouette, with material-specific large details.
function armour(g,k){
 var metal=['ringmail','chainmail','elvenmail','scalemail','scale','plate','wardenplate'].indexOf(k)>=0;
 var long=k==='scale',bottom=long?42:33;
 var base=k==='brigandine'?'#777968':metal?(k==='wardenplate'?'#566061':k==='elvenmail'?'#bdc8c2':'#8a9996'):(k==='padded'?'#a69a80':'#96704d');
 var light=metal?'#d6ddd1':'#c6a77b',dark=metal?'#4b5656':'#5b4433';
 P(g,[[-15,-43],[-35,-34],[-44,-12],[-28,2],[-22,-8],[-24,bottom],[24,bottom],[22,-8],[28,2],[44,-12],[35,-34],[15,-43],[8,-32],[-8,-32]],base);
 L(g,[[-15,-40],[-32,-31],[-39,-14]],light,5);
 P(g,[[-14,-42],[-8,-30],[8,-30],[14,-42],[8,-21],[-8,-21]],dark);
 if(k==='padded'){for(var y=-16;y<bottom-5;y+=13)for(var x=-15;x<18;x+=15)L(g,[[x-6,y],[x,y-6],[x+6,y]],dark,4);}
 else if(k==='leather'){P(g,[[-17,-20],[16,-20],[18,7],[0,20],[-18,7]],'#ad865a');L(g,[[-16,-16],[-12,4],[0,15]],light,4);}
 else if(k==='studded'||k==='brigandine'||k==='ringmail'||k==='chainmail'||k==='elvenmail'){
 for(var y=-14;y<bottom-3;y+=13)for(var x=-15;x<=15;x+=15){if(k==='ringmail')E(g,x,y,5,5,null,dark,3.5);else if(k==='chainmail'||k==='elvenmail'){E(g,x,y,5,4,null,k==='elvenmail'?'#e2e7dd':dark,3);L(g,[[x-4,y+4],[x+4,y+8]],dark,2.5);}else E(g,x,y,3.5,3.5,light,dark,2);}
 }else if(k==='lamellar'||k==='scalemail'||k==='scale'){
 if(k!=='lamellar'){for(var y=bottom-18,r=0;y>=-22;y-=11,r++)for(var x=-18+(r%2)*6;x<19-(r%2)*6;x+=12){g.beginPath();g.moveTo(x-6.5,y);g.lineTo(x-6.5,y+5);g.quadraticCurveTo(x,y+17,x+6.5,y+5);g.lineTo(x+6.5,y);g.closePath();g.fillStyle=k==='scale'?'#a3aca4':'#b3a67c';g.fill();g.strokeStyle=dark;g.lineWidth=2.5;g.stroke();}}
 else for(var y=-19;y<bottom-7;y+=12)for(var x=-17;x<18;x+=12)P(g,[[x,y],[x+11,y],[x+11,y+8],[x+5,y+12],[x,y+8]],base,dark,2.5);
 }else{P(g,[[-20,-24],[0,-17],[20,-24],[19,8],[0,24],[-19,8]],base,dark,3);L(g,[[-17,-19],[0,-12],[16,-19]],light,5);L(g,[[-19,10],[0,25],[19,10]],dark,4);}
 R(g,-23,bottom-8,46,8,dark);R(g,-5,bottom-9,10,10,light);
}
['padded','leather','studded','lamellar','brigandine','ringmail','chainmail','elvenmail','scalemail','scale','plate','wardenplate'].forEach(function(k){add(k,function(g){armour(g,k);});});
function shield(g,k){
 if(k==='buckler'){E(g,0,0,33,33,'#b9bdb2');E(g,0,0,25,25,'#7b8888');E(g,0,0,11,11,'#d7ddd1');return;}
 var tall=k==='towershield';var a=tall?[[-30,-43],[30,-43],[36,-32],[34,34],[0,44],[-34,34],[-36,-32]]:[[-36,-31],[0,-43],[36,-31],[30,6],[0,44],[-30,6]];
 P(g,a,'#c0c8ba');var b=a.map(function(p){return [p[0]*.79,p[1]*.8];});P(g,b,'#856848');L(g,[[-15,-27],[-15,18]],'#c5a578',5);L(g,[[16,-25],[16,18]],'#514331',4);E(g,0,-2,10,10,'#aab6ac');
}
['buckler','kiteshield','towershield'].forEach(function(k){add(k,function(g){shield(g,k);});});G['it.towerShield']=G['it.towershield'];

function flask(g,k,t){
 var col={red:'#b74031',blue:'#397cac',green:'#548b54',clear:'#b9c9c6',oil:'#51463a'}[k],w=22+t*5,h=24+t*3;
 if(k==='oil'){w=31;h=20;} if(t===0)g.scale(.83,.83);if(t===1)g.scale(.92,.92);
 P(g,[[-9,-36],[9,-36],[9,-17],[w,-5],[w,h-8],[w-9,h],[-w+9,h],[-w,h-8],[-w,-5],[-9,-17]],'#a5b5ad');
 P(g,[[-w+4,-2],[-w+4,h-9],[-w+11,h-4],[w-11,h-4],[w-4,h-9],[w-4,-2]],col,false);
 L(g,[[-w+6,-6],[-w+6,h-12]],'#e2dfcb',5);
 R(g,-12,-43,24,12,k==='clear'?'#c5cdca':k==='oil'?'#a39479':'#a47d50');
 if(t===2){R(g,-13,-20,26,8,'#bb9a59');P(g,[[9,-14],[25,-24],[28,-8],[15,1]],'#719458');}
 if(k==='oil')P(g,[[-10,-39],[1,-49],[17,-42],[10,-30]],'#ac9577');
}
['potion','ether'].forEach(function(k){for(var i=0;i<3;i++)(function(t){add(k+(t?t+1:''),function(g){flask(g,k==='potion'?'red':'blue',t);});})(i);});
[['antidote','green'],['holywater','clear'],['oil','oil']].forEach(function(a){add(a[0],function(g){flask(g,a[1],1);});});
function scroll(g,k){
 if(k==='reveal'){
 P(g,[[-37,-34],[35,-40],[41,33],[-32,40]],'#cbb78a');
 for(var y=-23;y<25;y+=16)for(var x=-23;x<25;x+=16)R(g,x,y,14,14,'#9d957b');
 L(g,[[-23,-23],[7,-23],[7,-7],[23,-7],[23,23],[-7,23],[-7,7],[-23,7],[-23,-23]],'#564f42',5);return;
 }
 diagonal(g);g.scale(.91,.91);
 P(g,[[-25,-40],[25,-40],[25,40],[-25,40]],'#cfb888');
 E(g,0,-40,25,8,'#e5cea0');E(g,0,40,25,8,'#b39a70');
 L(g,[[-19,-32],[-19,31]],'#e3cda0',5);
 var c={recall:'#527fa6',fire:'#a74435',mend:'#608c52',light:'#bfa04c'}[k];
 R(g,-26,-8,52,16,c);P(g,[[3,0],[24,25],[11,24],[4,34],[-3,6]],c);
 if(k==='fire')P(g,[[14,33],[25,23],[25,40],[13,43]],'#594034',false);
}
['recall','fire','mend','light','reveal'].forEach(function(k){add('scroll.'+k,function(g){scroll(g,k);});});
add('torch',function(g){diagonal(g);rod(g,-24,51,12,'#8a6743');R(g,-13,-33,26,23,'#514132');P(g,[[-14,-32],[-19,-48],[-4,-43],[3,-62],[17,-43],[14,-30],[0,-21]],'#d28b38');P(g,[[-7,-32],[1,-49],[8,-32],[0,-26]],'#f2cf77',false);});
add('rope',function(g){for(var i=0;i<4;i++)E(g,-7,10,33-i*6,30-i*6,null,'#ac8a58',5);L(g,[[-12,-8],[12,-28],[32,-36],[40,-26]],'#bb9b68',6);L(g,[[32,-36],[20,-43],[13,-34]],'#b0b8b0',7);L(g,[[32,-36],[37,-19],[46,-23]],'#a5afaa',7);});
add('crowbar',function(g){diagonal(g);L(g,[[0,53],[0,-38],[8,-49],[20,-47],[24,-34]],'#2f3533',14);L(g,[[0,53],[0,-38],[8,-49],[20,-47],[24,-34]],'#929c97',9);L(g,[[-3,46],[-3,-38],[8,-51]],'#d1d7ca',4);});
add('caltrops',function(g){[[-23,-20],[22,-9],[-10,27]].forEach(function(p){g.save();g.translate(p[0],p[1]);P(g,[[0,-22],[7,-4],[19,7],[5,8],[-1,20],[-6,7],[-19,9],[-6,-4]],'#aab6af');P(g,[[0,-22],[0,5],[-19,9],[-6,-4]],'#e1e3d8',false);g.restore();});});
add('wand.spark',function(g){diagonal(g);rod(g,-32,51,11,'#795236');R(g,-8,-34,16,12,'#b99b57');P(g,[[0,-57],[6,-45],[18,-42],[6,-36],[0,-24],[-6,-36],[-18,-42],[-6,-45]],'#ead6a0');});
function key(g,k){diagonal(g);var c=k==='rust'?'#97704e':k==='bronze'?'#769480':'#606665';E(g,0,-34,19,18,c);E(g,0,-34,8,7,'#292521');R(g,-6,-17,12,62,c);P(g,[[5,20],[22,20],[22,30],[13,30],[13,43],[5,43]],c);L(g,[[-5,-16],[-5,42]],k==='warden'?'#c5a464':'#c0af8f',4);if(k==='warden')R(g,-11,-13,22,9,'#bda05d');}
['rust','bronze','warden'].forEach(function(k){add('key.'+k,function(g){key(g,k);});});
function band(g,k){
 var c={ward:'#8c9693',iron:'#929995',vigour:'#b77b50',fumble:'#97825b',smoke:'#898e8b',lead:'#7b817f'}[k],w=k==='lead'?15:10;
 g.beginPath();g.ellipse(0,4,35,32,0,0,T);g.ellipse(0,4,35-w,32-w,0,0,T,true);
 g.fillStyle=D(g,-28,-25,28,30,'#c5c3b0',c);g.fill('evenodd');g.strokeStyle=ink;g.lineWidth=3;g.stroke();
 g.beginPath();g.ellipse(0,4,31,28,0,Math.PI,Math.PI*1.55);g.strokeStyle='#d5d0b9';g.lineWidth=4;g.stroke();
 if(k==='iron')L(g,[[19,-23],[24,-17]],'#414744',5);
 if(k==='smoke'){P(g,[[-15,-28],[-9,-43],[9,-43],[15,-28],[0,-18]],'#777f7e');P(g,[[-9,-42],[0,-28],[-15,-28]],'#bec1b6',false);}
}
['ward','iron','vigour','fumble','smoke','lead'].forEach(function(k){add('ring.'+k,function(g){band(g,k);});});
function cord(g){g.beginPath();g.moveTo(-12,7);g.bezierCurveTo(-45,-35,-22,-48,0,-42);g.bezierCurveTo(22,-48,45,-35,12,7);g.strokeStyle='#b39a70';g.lineWidth=5;g.stroke();}
function pendant(g,k){
 cord(g);
 if(k==='luck'){P(g,[[-15,4],[-20,15],[-12,24],[-15,34],[-5,43],[7,37],[17,43],[23,33],[17,22],[21,13],[11,4]],'#c6b99d');}
 if(k==='quick'||k==='owl'){P(g,[[-9,5],[16,-2],[28,8],[23,17],[17,19],[16,28],[7,30],[1,41],[-12,45],[-7,24]],k==='quick'?'#b9c6c3':'#9b7955');L(g,[[-9,41],[15,5]],'#e0d8b9',4);L(g,[[0,26],[17,20]],'#6d7169',3);}
 if(k==='bear'){P(g,[[-15,2],[14,2],[19,13],[12,32],[-6,45],[-14,23]],'#d5c6a2');L(g,[[-10,7],[-6,29]],'#f1dfb8',4);}
 if(k==='ward'){E(g,0,23,21,21,'#a89465');E(g,0,23,14,14,'#b6a477');}
 if(k==='wizard'){E(g,0,23,19,21,'#427d9e');E(g,-6,15,6,7,'#a8d3dc',false);}
 if(k==='heart'){P(g,[[0,4],[15,9],[23,22],[0,45],[-23,22],[-15,9]],'#a7473e');P(g,[[0,4],[0,26],[-23,22],[-15,9]],'#d87a62',false);}
}
[['charm.luck','luck'],['charm.quick','quick'],['charm.owl','owl'],['amulet.bear','bear'],['amulet.ward','ward'],['bead.wizard','wizard'],['heartstone','heart']].forEach(function(a){add(a[0],function(g){pendant(g,a[1]);});});
add('collar.iron',function(g){g.beginPath();g.ellipse(0,0,39,27,0,0,T);g.ellipse(0,0,27,16,0,0,T,true);g.fillStyle='#89928e';g.fill('evenodd');g.strokeStyle=ink;g.lineWidth=3;g.stroke();L(g,[[-32,-12],[-18,-23],[3,-24]],'#d0d4c9',5);R(g,-10,18,20,15,'#a0a8a0');});
function wrapped(g,k){
 if(k==='weapon'){diagonal(g);P(g,[[-12,-55],[10,-53],[15,-30],[9,51],[-9,53],[-15,31]],'#9a8466');L(g,[[-13,-17],[13,-11],[-12,-4],[12,3]],'#d0b687',5);}
 else if(k==='armor'){P(g,[[-34,-28],[21,-36],[37,-14],[33,31],[-24,38],[-38,12]],'#9a8466');L(g,[[-28,-29],[23,32],[-35,4],[34,-10]],'#c6ad82',6);}
 else if(k==='shield'){E(g,0,0,39,39,'#a38b6c');L(g,[[-26,-28],[27,28],[-29,23],[28,-25]],'#d0b78a',6);}
 else{P(g,[[-17,-33],[17,-33],[12,-19],[29,3],[25,34],[-25,34],[-29,3],[-12,-19]],'#9c8362');L(g,[[-17,-19],[17,-19],[28,-10]],'#d0b78a',6);}
}
['weapon','armor','shield','trinket'].forEach(function(k){G['unknown.'+k]=function(g){wrapped(g,k);};});

return {draw:function(g,id,S){if(!Object.prototype.hasOwnProperty.call(G,id))return false;g.save();try{g.translate(S/2,S/2);g.scale(S/100,S/100);g.lineJoin='round';g.lineCap='round';G[id](g);}finally{g.restore();}return true;}};
}());
