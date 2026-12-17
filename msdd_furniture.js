// Mitz & Simz: Dungeon Delve. The corridor's furniture, for the 3D view (msdd_view3d.js): the chest and its lid, the
// teleporter, the staff, the altar, the shrine, the lever and the stairs. Original designs by OpenAI, adjusted by Claude,
// December 2026. Each is a function (kit, state) that draws one piece in its own space: x right, y up from the floor,
// z towards whoever walks in; the square runs from -0.5 to 0.5. msdd_view3d.js makes the kit (kitFor) and places the piece.
// state: used (opened, emptied, spent) and on (the lever is down). Optional: a piece that isn't here is drawn the old way.
(function (root) {
  'use strict';
  var TAU = Math.PI * 2;
  var F = {};

  function unit(v) {
    var n = Math.hypot(v[0],v[1],v[2]) || 1;
    return [v[0]/n,v[1]/n,v[2]/n];
  }
  function sub(a,b) { return [a[0]-b[0],a[1]-b[1],a[2]-b[2]]; }
  function cross(a,b) { return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]; }
  function face(k,m,a,b,c,d) {
    k.face(m,a,b,c,d,unit(cross(sub(b,a),sub(c,a))));
  }
  function closedBox(k,m,x,y,z,w,h,d) {
    k.box(m,x,y,z,w,h,d);
    k.face(m,[x-w/2,y-h/2,z-d/2],[x+w/2,y-h/2,z-d/2],
      [x+w/2,y-h/2,z+d/2],[x-w/2,y-h/2,z+d/2],[0,-1,0]);
  }
  // A low-sided solid with offset circular sections. Ring centres may curve
  // and facets may turn, so a wood shaft or claw is solid, not stacked sticks.
  // Rows: [x,y,z,radius,turn]; each ring lies in the horizontal plane.
  function tube(k,m,rows,sides) {
    function ring(row,i) {
      var a=(row[4]||0)+TAU*i/sides;
      return [row[0]+Math.cos(a)*row[3],row[1],row[2]+Math.sin(a)*row[3]];
    }
    for(var j=0;j<rows.length-1;j++) for(var i=0;i<sides;i++) {
      face(k,m,ring(rows[j],i),ring(rows[j+1],i),ring(rows[j+1],i+1),ring(rows[j],i+1));
    }
    // Small triangle fans, with repeated last corner because kit exposes quads.
    var bot=rows[0],top=rows[rows.length-1];
    for(var i=0;i<sides;i++) {
      k.face(m,[bot[0],bot[1],bot[2]],ring(bot,i),ring(bot,i+1),ring(bot,i+1),[0,-1,0]);
      k.face(m,[top[0],top[1],top[2]],ring(top,i+1),ring(top,i),ring(top,i),[0,1,0]);
    }
  }

  // CHEST: true cavity, not a dark patch laid on top of a solid cube.
  // Every fixed part stays within x +/- .20, z +/- .14, y 0.. .20.
  // The view hinges the separate lid at y=.20, z=-.125.
  F.chest = function(k,state) {
    state=state||{};
    // Solid floor and four wall faces made of separate boards.
    k.box('oak',0,.023,0,.378,.046,.25);
    for(var i=0;i<4;i++) {
      var y=.046+(i+.5)*.0385;
      [-1,1].forEach(function(s) {
        k.box('recess',0,y,s*.113,.374,.0385,.016);          // a dark line between the boards
        k.box('oak',0,y,s*(.113+(i%2)*.002),.378,.034,.024);
        k.box('oak',s*.176,y,0,.026,.038,.202);
      });
    }
    // Thick upper rim, exactly at hinge height. Dark recess below it.
    [-1,1].forEach(function(s) {
      k.box('oak',0,.192,s*.113,.38,.016,.024);
      k.box('oak',s*.176,.192,0,.028,.016,.202);
      k.box('iron',s*.14,.018,0,.088,.036,.25);
      k.box('iron',s*.14,.182,0,.035,.036,.25);
    });
    k.box('recess',0,.047,0,.325,.002,.198);
    // Iron straps on front and back, aligned with bands on the lid.
    [-1,1].forEach(function(s) {
      [-.125,.125].forEach(function(x) {
        k.box('iron',x,.11,s*.13,.027,.18,.014);
        [.065,.126,.178].forEach(function(y) {
          k.box('iron',x,y,s*.137,.012,.012,.006);
        });
      });
      // Corner shoes, side rails; within the outer footprint.
      k.box('iron',s*.193,.103,0,.014,.19,.033);
      k.box('iron',s*.193,.04,0,.014,.018,.22);
    });
    // Large lock with a recessed plain keyhole and raised hasp plate.
    k.box('iron',0,.151,.131,.076,.073,.016);
    k.box('iron',0,.157,.138,.046,.043,.004);
    k.box('recess',0,.157,.1412,.014,.021,.002);
    [-.026,.026].forEach(function(x) {k.box('iron',x,.175,.139,.011,.011,.002);});
  };
  // LID: curved cross-section, stave by stave. The hinge runs along x
  // at y=0,z=0. No material other than wood or iron in this moving mesh.
  F.chestLid = function(k) {
    var z=[0,.035,.075,.125,.175,.215,.25];
    var y=[.035,.066,.091,.103,.091,.066,.035];
    // Each stave closes its ends; underside is explicitly visible when open.
    for(var i=0;i<z.length-1;i++) {
      var a=z[i],b=z[i+1],u=y[i],v=y[i+1];
      face(k,'wood',[-.19,u,a],[-.19,v,b],[.19,v,b],[.19,u,a]);
      k.face('wood',[-.19,.012,a],[.19,.012,a],[.19,.012,b],[-.19,.012,b],[0,-1,0]);
      k.face('wood',[-.19,.012,b],[-.19,v,b],[-.19,u,a],[-.19,.012,a],[-1,0,0]);
      k.face('wood',[.19,.012,a],[.19,u,a],[.19,v,b],[.19,.012,b],[1,0,0]);
      // Two raised bent iron straps follow the curved lid (no straight box
      // spanning the crown). Each segment has top and solid side thickness.
      [-.125,.125].forEach(function(x) {
        var l=x-.016,r=x+.016,t=.010;
        face(k,'iron',[l,u+t,a],[l,v+t,b],[r,v+t,b],[r,u+t,a]);
        k.face('iron',[l,u,a],[l,v,b],[l,v+t,b],[l,u+t,a],[-1,0,0]);
        k.face('iron',[r,u+t,a],[r,v+t,b],[r,v,b],[r,u,a],[1,0,0]);
        if(i===0) k.face('iron',[l,u,a],[l,u+t,a],[r,u+t,a],[r,u,a],[0,0,-1]);
        if(i===z.length-2) k.face('iron',[l,v,b],[r,v,b],[r,v+t,b],[l,v+t,b],[0,0,1]);
        // Broad rivet heads, inset below the .12 height limit.
        if(i===1||i===4) closedBox(k,'iron',x,(u+v)/2+.012,(a+b)/2,.014,.006,.014);
      });
    }
    k.face('wood',[-.19,.012,0],[-.19,y[0],0],[.19,y[0],0],[.19,.012,0],[0,0,-1]);
    k.face('wood',[-.19,.012,.25],[.19,.012,.25],[.19,y[6],.25],[-.19,y[6],.25],[0,0,1]);
    // Plain underside braces and hinge blocks; all local y >= 0.
    [-.125,.125].forEach(function(x) {
      closedBox(k,'iron',x,.009,.125,.024,.018,.23);
      closedBox(k,'iron',x,.022,.012,.04,.044,.024);
    });
    closedBox(k,'iron',0,.025,.243,.038,.05,.014);
  };

  // TELEPORTER: shallow paving inset, with a narrow luminous circular channel
  // between stone rings. Walkable middle, no glyphs or spokes.
  F.teleporter = function(k,state) {
    k.lathe('prop',0,0,0,[[0,0],[.42,0],[.425,.014],[.40,.025],[0,.025]],32);
    // Plain inner paving disc, rim and glow band, tops nearly flush.
    k.lathe('prop',0,0,0,[[0,.025],[.274,.025],[.283,.041],[0,.041]],24);
    k.lathe('recess',0,0,0,[[.282,.027],[.329,.027],[.329,.041],[.282,.041],[.282,.027]],24);
    k.lathe('glow',0,0,0,[[.315,.0415],[.295,.0415]],24);
    k.lathe('prop',0,0,0,[[.329,.025],[.41,.025],[.414,.049],[.395,.071],[.346,.071],[.329,.046],[.329,.025]],24);
    // Eight short seams across the outer rim, no symbolic arrangements.
    for(var i=0;i<8;i++) {
      var a=(i+.5)*TAU/8;
      k.box('recess',Math.sin(a)*.372,.071,Math.cos(a)*.372,.005,.004,.047,{ry:a});
    }
    // Four squat crystals in stone sockets at the rim. Leave the front
    // path open; two rear and two side stones frame rather than block it.
    [0.65,1.75,4.53,5.63].forEach(function(a,i) {
      var x=Math.sin(a)*.365,z=-Math.cos(a)*.365,h=.13+(i%2)*.035;
      k.lathe('prop',x,.054,z,[[0,0],[.068,0],[.064,.032],[.043,.053],[0,.053]],8,a);
      k.lathe('crystal',x,.104,z,[[0,0],[.031,0],[.041,.036],[.028,h-.04],[0,h-.02]],5,a+.19);
    });
  };

  // STAFF: a unique adventure reward. A squat carved socket remains when
  // taken. Two offset wood facets spiral upward into a three-claw crown.
  F.staff = function(k,state) {
    state=state||{};
    k.lathe('prop',0,0,0,[[0,0],[.18,0],[.19,.025],[.158,.046],[.142,.083],[.095,.106],[.051,.106],[.043,.058],[0,.058]],8,Math.PI/8);
    k.lathe('recess',0,.059,0,[[.043,0],[0,0]],12);
    if(state.used) return;
    tube(k,'wood',[
      [0,.058,0,.026,0],[-.008,.16,.002,.026,.30],
      [.011,.27,-.008,.023,.60],[-.015,.38,.008,.023,1.0],
      [.009,.49,.004,.025,1.35],[-.005,.59,-.005,.031,1.7],
      [0,.655,0,.036,2.0]
    ],8);
    // Brass ferrules grip the actual shaft, not floating rings.
    k.lathe('brass',0,.104,0,[[0,0],[.032,0],[.032,.023],[.027,.03],[0,.03]],10);
    k.lathe('brass',.009,.473,.004,[[0,0],[.032,0],[.034,.009],[.032,.025],[0,.025]],10);
    k.lathe('brass',0,.614,0,[[0,0],[.036,0],[.045,.019],[.045,.036],[.034,.048],[0,.048]],12);
    // A luminous faceted crystal, seated in the crown; silhouette is taller
    // than the surrounding claws, not a detached orb.
    k.lathe('crystal',0,.649,0,[[0,0],[.045,.014],[.058,.063],[.038,.141],[0,.196]],6,Math.PI/6);
    for(var i=0;i<3;i++) {
      var a=TAU*i/3+.35,dx=Math.cos(a),dz=Math.sin(a);
      tube(k,'brass',[
        [dx*.026,.638,dz*.026,.018,a],
        [dx*.055,.668,dz*.055,.019,a+.22],
        [dx*.068,.716,dz*.068,.016,a+.39],
        [dx*.047,.773,dz*.047,.012,a+.60],
        [dx*.032,.792,dz*.032,.006,a+.80]
      ],6);
    }
  };


  // A low chipped-looking slab. Four cut corners are actual geometry,
  // not decals. Bevel transition from broad middle to smaller upper face.
  function slab(k,m,x,y,z,w,h,d,cut) {
    var a=w/2,b=d/2,c=cut;
    var poly=[[-a+c,-b],[a-c,-b],[a,-b+c],[a,b-c],
      [a-c,b],[-a+c,b],[-a,b-c],[-a,-b+c]];
    var ys=[y,y+h*.22,y+h*.78,y+h],sc=[.94,1,1,.94];
    function p(i,j) { var v=poly[i%8];return [x+v[0]*sc[j],ys[j],z+v[1]*sc[j]]; }
    for(var j=0;j<3;j++) for(var i=0;i<8;i++) {
      face(k,m,p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j));
    }
    for(var i=0;i<8;i++) {
      k.face(m,[x,ys[3],z],p(i+1,3),p(i,3),p(i,3),[0,1,0]);
      k.face(m,[x,ys[0],z],p(i,0),p(i+1,0),p(i+1,0),[0,-1,0]);
    }
  }
  // Bowl profile includes the inner wall, a low liquid surface and a lip.
  // A dark or emissive disc sits just above the bottom, inside the rim.
  function bowl(k,x,y,z,r,lit) {
    k.lathe('prop',x,y,z,[
      [0,0],[r*.49,0],[r*.57,.018],[r*.91,.045],[r,.069],
      [r*.98,.079],[r*.82,.079],[r*.73,.057],[r*.49,.030],[0,.030]
    ],16);
    k.lathe(lit?'glow':'recess',x,y+.047,z,[[r*.62,0],[0,0]],16);
  }
  function candle(k,x,y,z,h,lit) {
    k.lathe('clay',x,y,z,[[0,0],[.028,0],[.031,.007],[.024,.013],[0,.013]],8);
    k.lathe('bone',x,y+.011,z,[[0,0],[.019,0],[.021,.008],[.018,h],[0,h]],8);
    k.box('chain',x,y+.011+h+.004,z,.005,.009,.005);
    if(lit) k.flame(x,y+.011+h+.006,z,.34);
  }

  // ALTAR: substantial freestanding carved table, no religious signs.
  // Wide stone slab, two sculpted supports, a dark recess under the slab.
  // the same piece, not so tall: the altar's bowl sits below your eye when you stand at it
  function lower(k,f) {
    return { box:function(m,x,y,z,w,h,d,o){k.box(m,x,y*f,z,w,h*f,d,o);},
      lathe:function(m,x,y,z,p,n,t){k.lathe(m,x,y*f,z,p.map(function(q){return [q[0],q[1]*f];}),n,t);},
      face:function(m,a,b,c,d,o){var q=function(v){return [v[0],v[1]*f,v[2]];};k.face(m,q(a),q(b),q(c),q(d),o);},
      flame:function(x,y,z,n){k.flame(x,y*f,z,n);} };
  }
  F.altar=function(kit,state) {
    state=state||{};
    var k=lower(kit,.78);
    slab(k,'prop',0,0,0,.50,.065,.34,.033);
    slab(k,'prop',0,.065,0,.45,.037,.32,.021);
    [-.15,.15].forEach(function(x) {
      slab(k,'prop',x,.102,0,.134,.048,.24,.021);
      k.box('prop',x,.229,0,.108,.158,.198);
      slab(k,'prop',x,.308,0,.152,.038,.24,.021);
    });
    k.box('prop',0,.226,-.087,.21,.244,.042);
    // Plain recessed stone edge, then heavy chamfered tabletop.
    slab(k,'prop',0,.345,0,.50,.062,.34,.031);
    k.box('recess',0,.37,.161,.35,.008,.004);
    // Low bowl glows until spent; candles remain, but are extinguished.
    bowl(k,0,.407,-.012,.106,!state.used);
    if(!state.used) k.flame(0,.452,-.012,.75);
    candle(k,-.18,.407,-.038,.040,!state.used);
    candle(k,.18,.407,-.038,.029,!state.used);
  };

  // SHRINE: compact rounded pedestal, softer than the massive altar.
  F.shrine=function(k,state) {
    state=state||{};
    slab(k,'prop',0,0,0,.34,.055,.32,.035);
    k.lathe('prop',0,.055,0,[[0,0],[.143,0],[.145,.022],[.112,.045],[.084,.075],[.070,.15],[.082,.195],[.112,.215],[0,.215]],12);
    bowl(k,0,.262,0,.190,!state.used);
    // the water is alive: a bright rim and a few drops rising off it
    if(!state.used) [[.055,.345,.03],[-.06,.372,-.02],[.012,.41,-.045],[-.02,.352,.06]].forEach(function(q,i) {
      k.lathe('glow',q[0],q[1],q[2],[[0,0],[.009-(i%2)*.002,.009],[0,.026]],6);
    });
  };

  // LEVER: solid forged bracket, visible dark slot, thick pivot and grip.
  // Wall at z=-.50; the two states share the exact same pivot.
  // a smaller copy of the whole piece, set against the wall
  function shrink(k,f,y0,z0) {
    return { box:function(m,x,y,z,w,h,d,o){k.box(m,x*f,y0+(y-y0)*f,z0+(z-z0)*f,w*f,h*f,d*f,o);},
      lathe:function(m,x,y,z,p,n,t){k.lathe(m,x*f,y0+(y-y0)*f,z0+(z-z0)*f,p.map(function(q){return [q[0]*f,q[1]*f];}),n,t);} };
  }
  F.lever=function(kit,state) {
    state=state||{};
    var k=shrink(kit,.72,.52,-.5);
    k.box('iron',0,.525,-.485,.29,.40,.030);
    k.box('chain',0,.525,-.464,.24,.335,.014);
    k.box('recess',0,.525,-.455,.075,.265,.005);
    [-.099,.099].forEach(function(x) {
      [.375,.675].forEach(function(y) {
        k.box('iron',x,y,-.452,.037,.037,.020);
        k.box('brass',x,y,-.439,.020,.020,.008);
      });
    });
    k.box('iron',0,.525,-.431,.15,.096,.045);
    k.box('chain',0,.525,-.403,.085,.07,.020);
    var a=[0,.525,-.405],b=[0,state.on?.374:.676,-.345];
    var dy=b[1]-a[1],dz=b[2]-a[2];
    k.box('iron',0,(a[1]+b[1])/2,(a[2]+b[2])/2,.037,
      Math.hypot(dy,dz),.037,{rx:Math.atan2(dz,dy)});
    // Turned rounded brass grip, visibly thicker than the arm.
    k.lathe('brass',b[0],b[1]-.040,b[2],[[0,0],[.024,.004],[.040,.020],
      [.043,.040],[.040,.060],[.024,.076],[0,.080]],10);
  };


  // STAIRCASES: each tread is a solid block with a separate, worn nosing.
  // 'step' is mandatory: the renderer hides these meshes when the player
  // stands on that square. The two low shaft kerbs alone are ordinary prop.
  function flight(k,up) {
    var n=up?10:8, dz=1/n, width=up?.98:.84;
    for(var i=0;i<n;i++) {
      // i=0 is always nearest the viewer, z=+.5. Up climbs away from you;
      // down exposes the faces of the treads, rising towards the back.
      var front=.5-i*dz, back=front-dz;
      var top=up?(i+1)/n:-1.2+(1.2/n)*i;
      var bottom=up?0:-1.30, lip=up?.032:.041;
      // The riser meets the next block. Set it back a little from the
      // nose; the cap projects in front, but never outside the square.
      var inset=.011+(i%3)*.002;
      k.box('step',0,(bottom+top-lip)/2,(front+back-inset)/2,
        width-.018,top-lip-bottom,dz-inset);
      // Substantial bevels and clipped corners; simple deterministic wear.
      // Top reaches exactly the specified elevation. Full-width lip
      // casts a little shadow across the riser underneath.
      slab(k,'step',0,top-lip,(front+back)/2,width,lip,dz,
        .008+(i%3)*.003);
    }
  }
  F.stairsUp=function(k,state) { flight(k,true); };
  F.stairsDown=function(k,state) {
    flight(k,false);
    // Low segmented kerbs, flush to the edge of the existing shaft walls.
    // Leave the entire centre open, so it still reads as a descending shaft.
    [-.46,.46].forEach(function(x) {
      for(var i=0;i<4;i++) {
        var z=.375-i*.25;
        k.box('prop',x,-.028,z,.08,.056,.25);
        slab(k,'prop',x,0,z,.08,.075,.25,.012);
      }
    });
  };

  root.MSDDFurniture = F;
})(typeof window !== 'undefined' ? window : this);
