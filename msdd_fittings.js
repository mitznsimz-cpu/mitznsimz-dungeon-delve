// Mitz & Simz: Dungeon Delve. Things on the corridor's walls and doors, for the 3D view (msdd_view3d.js): the door's
// frame and ironwork, the banner, shelf, weapon rack, niche, fallen wall and iron ring, and the arch across a passage.
// Original designs by OpenAI, adjusted by Claude, December 2026. Each is a function (kit, state), drawn in its own space:
// x right, y up from the floor, z towards the viewer; a wall's face is at z = -0.5. kitFor() in msdd_view3d.js makes the kit.
// state: i (0 to 999, fixed for each wall) and locked (doors). Optional: without this file the walls and doors are plain.
(function (root) {
  'use strict';
  var F={}, TAU=2*Math.PI;
  function sub(a,b){return [a[0]-b[0],a[1]-b[1],a[2]-b[2]];}
  function cross(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}
  function unit(a){var d=Math.hypot(a[0],a[1],a[2])||1;return a.map(function(v){return v/d;});}
  function quad(k,m,a,b,c,d,n){k.face(m,a,b,c,d,n||unit(cross(sub(b,a),sub(c,a))));}
  function box(k,m,x,y,z,w,h,d){
    k.box(m,x,y,z,w,h,d);
    k.face(m,[x-w/2,y-h/2,z-d/2],[x+w/2,y-h/2,z-d/2],
      [x+w/2,y-h/2,z+d/2],[x-w/2,y-h/2,z+d/2],[0,-1,0]);
  }
  // Polygon in xy, counterclockwise when seen from the front. Convex only.
  // A full extruded solid, front and back included. Used for shaped plates,
  // blades, stone blocks, and angular fittings rather than painted decals.
  function plate(k,m,p,z0,z1){
    var c=[0,0];p.forEach(function(v){c[0]+=v[0]/p.length;c[1]+=v[1]/p.length;});
    function q(v,z){return [v[0],v[1],z];}
    for(var i=0;i<p.length;i++){
      var a=p[i],b=p[(i+1)%p.length];
      quad(k,m,q(a,z0),q(b,z0),q(b,z1),q(a,z1),unit([b[1]-a[1],a[0]-b[0],0]));
      quad(k,m,q(c,z1),q(a,z1),q(b,z1),q(b,z1),[0,0,1]);
      quad(k,m,q(c,z0),q(b,z0),q(a,z0),q(a,z0),[0,0,-1]);
    }
  }
  function disk(k,m,x,y,z0,z1,rx,ry,n){
    var p=[];for(var i=0;i<n;i++){var a=TAU*i/n;p.push([x+rx*Math.cos(a),y+ry*Math.sin(a)]);}
    plate(k,m,p,z0,z1);
  }
  // Metal loop in the xy plane, with elliptical centreline and round section.
  // twist turns the loop about its vertical centre, useful for chain links.
  function loop(k,m,x,y,z,rx,ry,r,n,sides,twist){
    var cs=Math.cos(twist||0),sn=Math.sin(twist||0);
    function p(i,j){
      var a=TAU*i/n,b=TAU*j/sides;
      var u=(rx+r*Math.cos(b))*Math.cos(a);
      var v=(ry+r*Math.cos(b))*Math.sin(a),w=r*Math.sin(b);
      return [x+u*cs+w*sn,y+v,z-u*sn+w*cs];
    }
    for(var i=0;i<n;i++)for(var j=0;j<sides;j++){
      // theta around centreline, then around section: outward-facing.
      quad(k,m,p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1));
    }
  }
  // Rectangular dressed block with bevelled face; all bevels stay inside
  // its supplied room. Back sits flush on existing masonry.
  function dressed(k,m,x0,x1,y0,y1,z0,z1,bevel){
    var b=bevel,zmid=z1-b;
    var p=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
    var q=[[x0+b,y0+b],[x1-b,y0+b],[x1-b,y1-b],[x0+b,y1-b]];
    function v(a,z){return [a[0],a[1],z];}
    for(var i=0;i<4;i++){
      var j=(i+1)%4,n=unit([p[j][1]-p[i][1],p[i][0]-p[j][0],0]);
      quad(k,m,v(p[i],z0),v(p[j],z0),v(p[j],zmid),v(p[i],zmid),n);
      quad(k,m,v(p[i],zmid),v(p[j],zmid),v(q[j],z1),v(q[i],z1),unit([n[0],n[1],1]));
    }
    quad(k,m,v(q[0],z1),v(q[1],z1),v(q[2],z1),v(q[3],z1),[0,0,1]);
  }

  // DOORS: existing wood and stone remain. Every stone block stays
  // outside the .72 x .82 opening. The frame is independent of the leaf.
  F.doorFrame=function(k,state){
    [-1,1].forEach(function(s){
      var lo=s<0?-.50:.36,hi=s<0?-.36:.50;
      dressed(k,'prop',lo,hi,0,.095,.05,.12,.010);
      dressed(k,'prop',lo+.009,hi-.009,.095,.123,.05,.104,.006);
      var cuts=[.123,.29,.48,.655,.745];
      for(var i=0;i<cuts.length-1;i++)
        dressed(k,'prop',lo+.017,hi-.017,cuts[i]+.003,cuts[i+1]-.003,.05,.091+(i%2)*.007,.006);
      dressed(k,'prop',lo+.007,hi-.007,.745,.779,.05,.112,.006);
      dressed(k,'prop',lo,hi,.779,.82,.05,.12,.008);
    });
    // Chunky lintel and central wedge-shaped keystone, wholly above .82.
    [-1,1].forEach(function(s){
      var x0=s<0?-.50:.09,x1=s<0?-.09:.50;
      dressed(k,'prop',x0,x1,.824,.953,.05,.105,.010);
    });
    plate(k,'prop',[[-.072,.822],[.072,.822],[.105,.963],[-.105,.963]],.05,.119);
    dressed(k,'prop',-.50,.50,.966,1,.05,.115,.006);
  };
  F.doorFace=function(k,state){
    state=state||{};
    // Long tapered strap hinges, with visible hinge barrels and broad studs.
    [.18,.65].forEach(function(y){
      plate(k,'iron',[[-.35,y-.033],[-.10,y-.027],[-.028,y-.014],[-.005,y],
        [-.028,y+.014],[-.10,y+.027],[-.35,y+.033]],.007,.024);
      k.lathe('chain',-.329,y-.053,.025,[[0,0],[.018,0],[.018,.106],[0,.106]],8);
      [-.275,-.16,-.065].forEach(function(x){box(k,'iron',x,y,.028,.019,.019,.008);});
    });
    // A large wrought ring on a substantial octagonal mounting plate.
    disk(k,'chain',.24,.438,.005,.016,.064,.083,8);
    disk(k,'iron',.24,.465,.016,.031,.020,.018,8);
    loop(k,'iron',.24,.416,.033,.043,.046,.011,12,4,0);
    [-1,1].forEach(function(s){box(k,'iron',.24,.438+s*.064,.020,.016,.016,.008);});
    if(state.locked){
      // Lock reads as a big horizontal brace with a hanging padlock.
      // Keep it above the ordinary handle; everything ends before z=.05.
      dressed(k,'iron',-.337,.337,.508,.562,.009,.031,.006);
      [-.30,.30].forEach(function(x){box(k,'chain',x,.535,.032,.036,.074,.010);});
      loop(k,'chain',.035,.502,.033,.028,.034,.010,10,4,0);
      dressed(k,'brass',-.010,.080,.417,.491,.019,.049,.007);
      box(k,'recess',.035,.452,.049,.012,.021,.002);
    }
  };


  // BANNER: a folded red cloth with a single gold tavern paw.
  // All decoration is clipped to the same fold strips as the fabric,
  // so it follows the folds rather than disappearing behind a crest.
  F.banner=function(k,state){
    var i=(state&&state.i)||0, xs=[-.177,-.132,-.088,-.044,0,.044,.088,.132,.177];
    var zs=[-.447,-.434,-.449,-.436,-.450,-.436,-.449,-.434,-.447];
    var bottom=[.238,.260,.287,.317,.347,.317,.287,.260,.238+(i%3)*.008];
    var top=.835;
    box(k,'iron',0,.861,-.452,.415,.024,.029);
    [-.204,.204].forEach(function(x){
      disk(k,'iron',x,.861,-.48,-.435,.021,.021,8);
      box(k,'iron',x,.861,-.480,.025,.036,.040);
    });
    // Cloth hangs from broad loops wrapped over the rod.
    [-.132,0,.132].forEach(function(x){box(k,'cloth',x,.846,-.452,.031,.039,.033);});
    function stripZ(x,j){var t=(x-xs[j])/(xs[j+1]-xs[j]);return zs[j]+t*(zs[j+1]-zs[j]);}
    for(var j=0;j<xs.length-1;j++){
      var a=[xs[j],bottom[j],zs[j]],b=[xs[j+1],bottom[j+1],zs[j+1]];
      var c=[xs[j+1],top,zs[j+1]],d=[xs[j],top,zs[j]];
      quad(k,'cloth',a,b,c,d);
      quad(k,'cloth',d,c,b,a);
      // Gold hem follows the swallow tail and upper edge.
      quad(k,'trim',[a[0],a[1]+.012,a[2]+.0015],[b[0],b[1]+.012,b[2]+.0015],
        [b[0],b[1]+.026,b[2]+.0015],[a[0],a[1]+.026,a[2]+.0015]);
      quad(k,'trim',[a[0],top-.024,a[2]+.0015],[b[0],top-.024,b[2]+.0015],
        [b[0],top-.010,b[2]+.0015],[a[0],top-.010,a[2]+.0015]);
    }
    function clip(poly,x,keepGreater){
      var out=[];
      for(var j=0;j<poly.length;j++){
        var a=poly[j],b=poly[(j+1)%poly.length];
        var ai=keepGreater?a[0]>=x:a[0]<=x,bi=keepGreater?b[0]>=x:b[0]<=x;
        if(ai)out.push(a);
        if(ai!==bi){var t=(x-a[0])/(b[0]-a[0]);out.push([x,a[1]+t*(b[1]-a[1])]);}
      }
      return out;
    }
    function ornament(poly){
      for(var j=0;j<xs.length-1;j++){
        var p=clip(clip(poly,xs[j],true),xs[j+1],false);
        if(p.length<3)continue;
        var q=p.map(function(v){return [v[0],v[1],stripZ(v[0],j)+.002];});
        for(var n=1;n+1<q.length;n++)quad(k,'trim',q[0],q[n],q[n+1],q[n+1],[0,0,1]);
      }
    }
    ornament([[-.17,.254],[-.158,.26],[-.158,.817],[-.17,.817]]);
    ornament([[.158,.26],[.17,.254],[.17,.817],[.158,.817]]);
    function oval(x,y,rx,ry,rot,n){
      var p=[],cs=Math.cos(rot),sn=Math.sin(rot);
      for(var j=0;j<n;j++){
        var a=TAU*j/n,u=rx*Math.cos(a),v=ry*Math.sin(a);
        p.push([x+u*cs-v*sn,y+u*sn+v*cs]);
      }
      ornament(p);
    }
    // The only emblem in the whole file: one rounded pad and four toes.
    oval(0,.507,.067,.052,0,16);
    oval(-.081,.585,.025,.038,.43,10);
    oval(-.028,.627,.026,.038,.16,10);
    oval(.028,.627,.026,.038,-.16,10);
    oval(.081,.585,.025,.038,-.43,10);
  };

  // SHELF: small objects seated on a thick oak ledge; curved brackets
  // and books have real sides visible when walking past.
  F.shelf=function(k,state){
    var i=(state&&state.i)||0, y=.475;
    box(k,'oak',0,y,-.444,.66,.047,.11);
    box(k,'oak',0,.472,-.385,.68,.053,.010);
    [-.235,.235].forEach(function(x){
      // Bracket triangle in yz, rendered as a solid with two end faces.
      var a=[x-.024,.338,-.499],b=[x-.024,.450,-.499],c=[x-.024,.450,-.398];
      var d=[x+.024,a[1],a[2]],e=[x+.024,b[1],b[2]],f=[x+.024,c[1],c[2]];
      quad(k,'oak',a,b,c,c,[-1,0,0]);quad(k,'oak',d,f,e,e,[1,0,0]);
      quad(k,'oak',a,d,e,b,[0,0,-1]);quad(k,'oak',b,e,f,c,[0,1,0]);quad(k,'oak',a,c,f,d);
      box(k,'iron',x,.407,-.485,.057,.036,.018);
    });
    var base=.4985;
    function bottle(x,r,h){
      k.lathe('clay',x,base,-.442,[[0,0],[r*.73,0],[r,.018],[r,h*.57],
        [r*.43,h*.72],[r*.36,h*.89],[r*.52,h*.91],[r*.52,h],[0,h]],8);
      k.lathe('oak',x,base+h,-.442,[[0,0],[r*.33,0],[r*.35,.014],[0,.014]],6);
    }
    bottle(-.251,.038,.159);bottle(-.155,.032,.119);
    if(i%3===0)bottle(-.072,.025,.103);
    // One horizontal closed book and a shorter leaning-looking stack.
    box(k,'oak',.042,base+.013,-.443,.119,.026,.090);
    box(k,'bone',.042,base+.014,-.396,.106,.015,.005);
    box(k,'oak',.054,base+.036,-.445,.102,.020,.081);
    box(k,'bone',.054,base+.036,-.403,.090,.011,.004);
    // Stubby candle seated in a shallow dish. Small flame stays within depth.
    k.lathe('iron',.236,base,-.443,[[0,0],[.044,0],[.045,.010],[.032,.017],[0,.012]],8);
    k.lathe('bone',.236,base+.012,-.443,[[0,0],[.023,0],[.025,.012],[.019,.069+(i%3)*.008],[0,.069+(i%3)*.008]],8);
    box(k,'chain',.236,base+.086+(i%3)*.008,-.443,.005,.009,.005);
    if(k.flame)k.flame(.236,base+.093+(i%3)*.008,-.443,.35);
  };

  // RACK: a sword, broad axe and round bossed shield on an oak frame.
  // All silhouettes stay in the shallow wall band.
  F.rack=function(k,state){
    box(k,'oak',0,.70,-.482,.72,.052,.035);
    box(k,'oak',0,.365,-.482,.67,.047,.035);
    [-.318,.318].forEach(function(x){box(k,'oak',x,.532,-.481,.045,.36,.035);});
    // Straight sword with thick blade, plain guard and wrapped handle.
    plate(k,'iron',[[-.261,.245],[-.223,.315],[-.223,.588],[-.265,.588],[-.265,.315]],-.455,-.430);
    box(k,'iron',-.244,.594,-.439,.111,.025,.037);
    box(k,'oak',-.244,.647,-.439,.030,.089,.032);
    disk(k,'iron',-.244,.698,-.455,-.422,.026,.019,8);
    box(k,'iron',-.244,.405,-.451,.089,.026,.037); // retaining clip
    // Short-hafted axe, sharpened outward edge and socket.
    box(k,'oak',-.062,.488,-.439,.029,.438,.033);
    plate(k,'iron',[[-.077,.616],[-.031,.611],[.068,.576],[.078,.641],[.049,.711],[-.03,.677],[-.077,.679]],-.455,-.419);
    box(k,'iron',-.062,.634,-.425,.053,.085,.026);
    box(k,'iron',-.062,.405,-.451,.074,.026,.037);
    // Plain round oak shield, iron rim and raised metal boss.
    disk(k,'oak',.196,.471,-.468,-.439,.143,.143,16);
    // Thin solid concentric rim, no emblem, plain vertical grain seams.
    loop(k,'iron',.196,.471,-.437,.134,.134,.010,16,4,0);
    [-.055,.055].forEach(function(dx){
      var hh=Math.sqrt(.119*.119-dx*dx);
      box(k,'chain',.196+dx,.471,-.438,.004,2*hh,.003);
    });
    disk(k,'iron',.196,.471,-.439,-.413,.046,.046,12);
    disk(k,'iron',.196,.471,-.413,-.391,.028,.028,10);
  };


  // BLIND ARCH: the existing stone stays behind it. A dark inset panel
  // and a narrow shadow line suggest a shallow, blocked-in niche, with
  // an actual projecting sill, jambs and individual radial stone blocks.
  F.arch=function(k,state){
    var cy=.615,inner=.207,outer=.283,n=9;
    // The lower rectangle and semicircular cap form a single dark backing.
    var p=[[-inner,.299],[inner,.299],[inner,cy]];
    for(var i=1;i<=n;i++){
      var a=Math.PI*i/n;
      p.push([inner*Math.cos(a),cy+inner*Math.sin(a)]);
    }
    plate(k,'recess',p,-.499,-.493);
    // An inset stone panel within that backing leaves a thin dark reveal.
    var q=[[-.183,.319],[.183,.319],[.183,cy]];
    for(var j=1;j<=n;j++){
      var b=Math.PI*j/n;
      q.push([.183*Math.cos(b),cy+.181*Math.sin(b)]);
    }
    // no back panel: the niche stays dark, so its candle shows
    [-1,1].forEach(function(s){
      var lo=s<0?-outer:inner,hi=s<0?-inner:outer;
      [.315,.416,.517].forEach(function(y,j){
        dressed(k,'prop',lo,hi,y+.002,y+.100,-.499,-.423+(j%2)*.006,.007);
      });
      dressed(k,'prop',lo-.010,hi+.010,.594,.634,-.499,-.407,.006);
    });
    // The central voussoir is deeper and slightly wider-looking.
    for(var i=0;i<n;i++){
      var a=Math.PI*i/n+.012,b=Math.PI*(i+1)/n-.012;
      function at(r,t){return [r*Math.cos(t),cy+r*Math.sin(t)];}
      plate(k,'prop',[at(inner,a),at(outer,a),at(outer,b),at(inner,b)],
        -.499,i===4?-.405:-.426+(i%2)*.004);
    }
    dressed(k,'prop',-.32,.32,.265,.315,-.499,-.391,.010);
    dressed(k,'prop',-.29,.29,.232,.265,-.499,-.425,.006);
  };

  // FALLEN: false recess dressing (no destruction of the load-bearing
  // wall). Broken facets around a dark hollow, loose masonry on the floor.
  F.fallen=function(k,state){
    var i=(state&&state.i)||0;
    // An irregular silhouette assembled from a single simple convex-ish
    // polygon and a few projecting chips; no cracks painted like symbols.
    var p=[[-.248,.113],[-.29,.225],[-.25,.417],[-.176,.519],
      [-.046,.55],[.126,.506],[.244,.422],[.287,.238],[.22,.122],[.024,.095]];
    // Front fan with explicit positive normal. The black stays on the
    // existing wall; stone edges overlap it, leaving a ragged opening.
    var c=[.005,.30,-.498];
    for(var j=0;j<p.length;j++){
      var a=p[j],b=p[(j+1)%p.length];
      quad(k,'recess',c,[a[0],a[1],-.498],[b[0],b[1],-.498],[b[0],b[1],-.498],[0,0,1]);
    }
    // Uneven broken blocks around the hollow, protruding from the wall.
    plate(k,'wall',[[-.32,.14],[-.215,.135],[-.193,.216],[-.235,.26],[-.32,.245]],-.499,-.416);
    plate(k,'prop',[[-.31,.26],[-.23,.25],[-.202,.33],[-.22,.395],[-.31,.405]],-.499,-.403);
    plate(k,'prop',[[-.28,.413],[-.19,.397],[-.126,.467],[-.145,.541],[-.248,.534]],-.499,-.420);
    plate(k,'wall',[[-.15,.54],[-.035,.488],[.065,.516],[.07,.58],[-.124,.592]],-.499,-.430);
    plate(k,'prop',[[.078,.513],[.175,.461],[.255,.481],[.222,.556],[.112,.571]],-.499,-.407);
    plate(k,'wall',[[.20,.356],[.30,.348],[.32,.448],[.26,.481],[.224,.445]],-.499,-.417);
    plate(k,'prop',[[.205,.158],[.32,.15],[.33,.247],[.28,.321],[.213,.275]],-.499,-.391);
    plate(k,'wall',[[-.16,.103],[.014,.086],[.059,.136],[-.03,.18],[-.174,.157]],-.499,-.423);
    // Short chunky irregular rubble, all seated at y=0 or on a block.
    function rubble(x,z,w,h,d,turn,base){
      var cs=Math.cos(turn),sn=Math.sin(turn);
      var p=[[-w*.5,-d*.30],[-w*.30,-d*.5],[w*.38,-d*.47],
        [w*.5,-d*.18],[w*.39,d*.5],[-w*.37,d*.42]];
      var levels=[0,h*.21,h],s=[.91,1,.74];
      function q(j,l){
        var a=p[j%p.length],u=a[0]*s[l],v=a[1]*s[l];
        return [x+cs*u+sn*v,base+levels[l],z-sn*u+cs*v];
      }
      for(var l=0;l<2;l++)for(var j=0;j<p.length;j++)
        quad(k,'prop',q(j,l),q(j,l+1),q(j+1,l+1),q(j+1,l));
      for(var j=0;j<p.length;j++)
        quad(k,'prop',[x,base+h,z],q(j+1,2),q(j,2),q(j,2),[0,1,0]);
    }
    rubble(-.20,-.415,.16,.102,.12,.14,0);
    rubble(-.038,-.414,.17,.086,.13,-.24,0);
    rubble(.144,-.417,.16,.115,.12,.22,0);
    rubble(.245,-.37,.095,.071,.095,-.31,0);
    rubble(-.10,-.315,.108,.053,.083,.08+(i%4)*.09,0);
    rubble(.047,-.315,.115,.063,.080,-.12,0);
    rubble(-.038,-.414,.10,.062,.08,.22,.086);
  };

  // RING: plain iron tether on a broad mounting plate, with a short
  // alternating chain. The loops have real holes and thickness.
  F.ring=function(k,state){
    dressed(k,'iron',-.12,.12,.61,.83,-.499,-.463,.017);
    [-.076,.076].forEach(function(x){
      [.652,.789].forEach(function(y){disk(k,'chain',x,y,-.463,-.448,.017,.017,6);});
    });
    disk(k,'iron',0,.745,-.466,-.422,.032,.031,8);
    loop(k,'chain',0,.663,-.425,.073,.077,.016,14,5,0);
    // Four smaller interlocking links; alternate nearly edge-on and face-on.
    for(var i=0;i<4;i++)
      loop(k,'chain',0,.572-i*.049,-.428,.021,.034,.009,10,4,i%2?1.10:0);
  };


  // REPEATING STONE COURSES: each cross-section is extruded exactly
  // from x=-.5 to x=.5. No end caps at shared wall boundaries, no
  // overlapping surfaces, and only two triangles per strip.
  function course(k,m,profile){
    for(var j=0;j<profile.length-1;j++){
      var a=profile[j],b=profile[j+1];
      var normal=unit([0,a[1]-b[1],b[0]-a[0]]);
      quad(k,m,[-.5,a[0],a[1]],[.5,a[0],a[1]],
        [.5,b[0],b[1]],[-.5,b[0],b[1]],normal);
    }
  }

  // RIB: substantial shallow stone arch springing from narrow wall piers.
  // Nothing within the walking opening below y=.85; crossbeam occupies
  // z=-.08..+.08. Back and front are genuine stone surfaces.
  F.rib=function(k,state){
    [-1,1].forEach(function(s){
      var x=s*.45;
      box(k,'prop',x,.0475,0,.10,.095,.16);
      box(k,'prop',x,.1125,0,.088,.035,.144);
      var cuts=[.13,.31,.49,.67,.79];
      for(var i=0;i<cuts.length-1;i++){
        var h=cuts[i+1]-cuts[i];
        box(k,'prop',x,(cuts[i]+cuts[i+1])/2,0,.077+(i%2)*.009,h-.003,.126);
      }
      box(k,'prop',x,.820,0,.10,.060,.16);
      box(k,'prop',x,.925,0,.10,.150,.16);
    });
    // Top binding course joins every arch segment and both piers.
    box(k,'prop',0,.9875,0,.80,.025,.16);
    function soffit(x){return .85+.078*Math.sqrt(Math.max(0,1-(x/.4)*(x/.4)));}
    var n=9;
    for(var i=0;i<n;i++){
      var a=-.4+.8*i/n,b=-.4+.8*(i+1)/n;
      // The lower edges form the arch. Narrow recessed seams are backed
      // by a shallow continuous stone header, rather than floating blocks.
      plate(k,'prop',[[a,soffit(a)],[b,soffit(b)],[b,.975],[a,.975]],-.069,.069);
      var l=a+.0015,r=b-.0015;
      if(r>l)plate(k,'prop',[[l,soffit(l)+.001],[r,soffit(r)+.001],[r,.974],[l,.974]],
        -.08,-.069);
      if(r>l)plate(k,'prop',[[l,soffit(l)+.001],[r,soffit(r)+.001],[r,.974],[l,.974]],.069,.08);
    }
  };

  // These are cut into blocks already, so they wear plain dressed stone; the zone's own stone has joints in it.
  ['doorFrame','arch','rib'].forEach(function(name){
    var draw=F[name];
    F[name]=function(kit,state){
      var st=function(m){return m==='prop'?'dressed':m;};
      draw({box:function(m,x,y,z,w,h,d,o){kit.box(st(m),x,y,z,w,h,d,o);},
        lathe:function(m,x,y,z,p,n,t){kit.lathe(st(m),x,y,z,p,n,t);},
        face:function(m,a,b,c,d,o){kit.face(st(m),a,b,c,d,o);},flame:kit.flame},state||{});
      if(name==='arch'){                       // something to find in the niche: a candle, and now and then a skull
        kit.lathe('clay',.05,.315,-.437,[[0,0],[.034,0],[.037,.008],[.028,.014],[0,.014]],10);
        kit.lathe('bone',.05,.327,-.437,[[0,0],[.021,0],[.022,.07],[.015,.075],[0,.075]],8);
        kit.flame(.05,.404,-.437,.42);
        if((state&&state.i||0)%2) kit.lathe('bone',-.085,.315,-.437,[[0,0],[.026,.006],[.034,.032],[.031,.056],[0,.068]],8,.4);
      }
    };
  });

  root.MSDDFittings = F;
})(typeof window !== 'undefined' ? window : this);
