// Mitz & Simz: Dungeon Delve. The minis' relief, for the 3D corridor (msdd_view3d.js) and the fights (light, below).
// Written by OpenAI and tuned by Claude, December 2026. No libraries, nothing random: a figure always comes out the same.
// From a figure's own shapes it makes: normal (which way each pixel faces, part by part, so a shield, an arm and a chest
// each have their own roundness), colour (the figure with less painted light in it, so the torch does the lighting)
// and spec (how its material shines). The outline never changes. Optional: without this file the view falls back to
// a simple relief from the outline.
(function (root) {
  'use strict';
  var TAU = Math.PI * 2, ROOT2 = Math.SQRT2;
  function clamp(x, lo, hi) { return Math.max(lo, Math.min(hi, x)); }
  function smooth(x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }
  function canvas(w, h) {
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    return c;
  }

  // Same path dialect as miniDraw, with conservative bounds collected as we
  // trace. Curves use their control hull; arc/ellipse bounds are conservative.
  // No separate geometry assets, and all rendering stays at the requested tier.
  function bounds() { return [Infinity, Infinity, -Infinity, -Infinity]; }
  function put(b, x, y, r) {
    r = r || 0;
    b[0] = Math.min(b[0], x - r); b[1] = Math.min(b[1], y - r);
    b[2] = Math.max(b[2], x + r); b[3] = Math.max(b[3], y + r);
  }
  function path(g, p, b, start) {
    for (var i = start || 0; i < p.length;) {
      var c = p[i++];
      if (c === 'M' || c === 'L') {
        var x = p[i++], y = p[i++]; put(b, x, y);
        if (g) { if (c === 'M') g.moveTo(x, y); else g.lineTo(x, y); }
      } else if (c === 'Q') {
        var x1 = p[i++], y1 = p[i++], x2 = p[i++], y2 = p[i++];
        put(b, x1, y1); put(b, x2, y2);
        if (g) g.quadraticCurveTo(x1, y1, x2, y2);
      } else if (c === 'C') {
        var a = p[i++], d = p[i++], e = p[i++], f = p[i++], j = p[i++], k = p[i++];
        put(b, a, d); put(b, e, f); put(b, j, k);
        if (g) g.bezierCurveTo(a, d, e, f, j, k);
      } else if (c === 'A') {
        var ax = p[i++], ay = p[i++], ar = p[i++], aa = p[i++], ab = p[i++], ac = p[i++];
        put(b, ax, ay, ar); if (g) g.arc(ax, ay, ar, aa, ab, !!ac);
      } else if (c === 'X') {
        var ex = p[i++], ey = p[i++], er = p[i++], es = p[i++], et = p[i++];
        put(b, ex, ey, Math.max(er, es)); if (g) g.ellipse(ex, ey, er, es, et, 0, TAU);
      } else if (c === 'Z') { if (g) g.closePath(); }
      // 'O' and any non-drawing tokens are skipped as in miniPath.
    }
  }
  function shape(g, s, b) {
    var x = s[1], y = s[2], a = s[3], d = s[4], r;
    if (s[0] === 'poly') {
      for (var i = 1; i + 1 < s.length; i += 2) {
        put(b, s[i], s[i + 1]);
        if (g) { if (i === 1) g.moveTo(s[i], s[i + 1]); else g.lineTo(s[i], s[i + 1]); }
      }
      if (g) g.closePath();
    } else if (s[0] === 'rr') {
      r = Math.min(s[5], a / 2, d / 2);
      put(b, x, y); put(b, x + a, y + d);
      if (g) {
        g.moveTo(x + r, y); g.arcTo(x + a, y, x + a, y + d, r);
        g.arcTo(x + a, y + d, x, y + d, r); g.arcTo(x, y + d, x, y, r);
        g.arcTo(x, y, x + a, y, r); g.closePath();
      }
    } else if (s[0] === 'ell') {
      r = s[5] || 0; put(b, x, y, Math.max(a, d));
      if (g) { g.moveTo(x + a * Math.cos(r), y + a * Math.sin(r)); g.ellipse(x, y, a, d, r, 0, TAU); g.closePath(); }
    } else if (s[0] === 'circ') {
      put(b, x, y, a); if (g) { g.moveTo(x + a, y); g.arc(x, y, a, 0, TAU); g.closePath(); }
    } else if (s[0] === 'path') {
      path(g, s, b, 1); if (g && s[1] !== 'O') g.closePath();
    }
  }

  // Two-pass 8-neighbour chamfer distance, in pixels. One reusable buffer.
  // A rounded profile of the distance gives each limb or plate a convex face
  // rather than simply beveling the combined silhouette. Thin strokes remain
  // rounded even when their width is only a few pixels.
  function distance(px, w, h, dist, cut) {
    var n = w * h, i, x, y, v, max = 0;
    for (i = 0; i < n; i++) dist[i] = px[4 * i + 3] >= cut ? 1e6 : 0;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
      i = y * w + x; if (!dist[i]) continue;
      v = dist[i];
      if (x === 0 || y === 0 || x === w - 1 || y === h - 1) v = 1;
      if (x) v = Math.min(v, dist[i - 1] + 1);
      if (y) {
        v = Math.min(v, dist[i - w] + 1);
        if (x) v = Math.min(v, dist[i - w - 1] + ROOT2);
        if (x + 1 < w) v = Math.min(v, dist[i - w + 1] + ROOT2);
      }
      dist[i] = v;
    }
    for (y = h - 1; y >= 0; y--) for (x = w - 1; x >= 0; x--) {
      i = y * w + x; if (!dist[i]) continue;
      v = dist[i];
      if (x + 1 < w) v = Math.min(v, dist[i + 1] + 1);
      if (y + 1 < h) {
        v = Math.min(v, dist[i + w] + 1);
        if (x) v = Math.min(v, dist[i + w - 1] + ROOT2);
        if (x + 1 < w) v = Math.min(v, dist[i + w + 1] + ROOT2);
      }
      dist[i] = v; if (v > max) max = v;
    }
    return max;
  }
  function profile(dist, z, n, radius, strength) {
    var r = Math.max(1, radius);
    // Rounded shoulders and a smooth centre: no clipped, flat height cap.
    for (var i = 0; i < n; i++) {
      var d = Math.max(0, dist[i] - 0.45);
      z[i] = strength * d * (1 - 0.48 * d / r);
    }
  }
  // Round the ridge a distance field leaves down the middle of a part. Two box blurs, rows then columns.
  function soften(z, tmp, w, h, r) {
    if (r < 1) return;
    for (var pass = 0; pass < 2; pass++) {
      var x, y, acc, k = 1 / (2 * r + 1);
      for (y = 0; y < h; y++) { acc = 0; for (x = -r; x < w + r; x++) { if (x + r < w) acc += z[y * w + x + r]; if (x - r - 1 >= 0) acc -= z[y * w + x - r - 1]; if (x >= 0 && x < w) tmp[y * w + x] = acc * k; } }
      for (x = 0; x < w; x++) { acc = 0; for (y = -r; y < h + r; y++) { if (y + r < h) acc += tmp[(y + r) * w + x]; if (y - r - 1 >= 0) acc -= tmp[(y - r - 1) * w + x]; if (y >= 0 && y < h) z[y * w + x] = acc * k; } }
    }
  }
  function luminance(p, i) { return p[i] * 0.2126 + p[i+1] * 0.7152 + p[i+2] * 0.0722; }

  // Palette remains neutral. Broad painted wash strength is reduced, but
  // compact, high-contrast engravings and eyes keep most of their contrast.
  // Separate alpha restoration below prevents colour changes from changing
  // the silhouette or the transparency of gel, wisps or acrylic stands.
  function colourOf(sc, o, original) {
    var c = canvas(o.w, o.h), g = c.getContext('2d', { willReadFrequently: true });
    var pal = Object.assign({}, o.plastic, {
      hi: '#d8d8d6', mid: '#c0c0bd', lo: '#a6a6a5',
      out: '#2d2d2d', shade: '24,24,24', light: '250,250,250'
    });
    var ops = sc.ops.map(function (op) {
      var tag = op[0], i, largest = 0, b;
      if (tag === 'D' || tag === 'L') {
        for (i = 2; i < op.length; i++) {
          b = bounds(); shape(null, op[i], b);
          if (isFinite(b[0])) largest = Math.max(largest, (b[2] - b[0]) * (b[3] - b[1]));
        }
        // The units are sculpt units, not pixels: stable across texture tiers.
        var broad = smooth((largest - 0.0015) / 0.035);
        var keep = 0.90 - 0.44 * broad;
        if (tag === 'D' && op[1] >= 0.78) keep = Math.max(keep, 0.88 - 0.16 * broad);
        return [tag, op[1] * keep].concat(op.slice(2));
      }
      if (tag === 'E' || tag === 'G') {
        // Keep incised lines; reduce painted edge glare. Do not carry optional
        // coloured stroke overrides into the neutral albedo.
        return [tag, op[1], op[2] * (tag === 'G' ? 0.91 : 0.68), op[3]];
      }
      return op;
    });
    g.translate(o.ox, o.oy); g.scale(o.unit, o.unit);
    o.draw(g, Object.assign({}, sc, { ops: ops, base: false, _box: undefined }),
      0.014, pal, { faction: sc.faction, view: 'front' });
    g.setTransform(1, 0, 0, 1, 0, 0);
    var image = g.getImageData(0, 0, o.w, o.h), p = image.data;
    for (var i = 0; i < p.length; i += 4) {
      var a = original[i + 3] / 255;
      // Preserve original grayscale in transparent material rather than
      // mistaking translucency for painted shading. Restore alpha exactly.
      var mix = smooth((a - 0.56) / 0.40);
      if (!p[i+3]) mix = 0;
      var before = luminance(original, i), after = luminance(p, i);
      var value = before + (after - before) * mix;
      // Very dark marks (outline, mouth, eye socket) remain legible.
      if (before < 65 && after > before) value = Math.min(value, before + 12);
      p[i] = p[i+1] = p[i+2] = value; p[i+3] = original[i+3];
    }
    g.putImageData(image, 0, 0);
    return c;
  }

  function normalOf(sc, o, original) {
    var w = o.w, h = o.h, n = w * h;
    var sx = new Float32Array(n), sy = new Float32Array(n), cover = new Float32Array(n);
    var dist = new Float32Array(n), z = new Float32Array(n), tmp = new Float32Array(n), quiet = new Float32Array(n), hard = (o.material || sc.material) === 'stone';
    var scratch = canvas(w, h), g = scratch.getContext('2d', { willReadFrequently: true });

    // Modest outline-only fallback for translucent-only construction (D/L)
    // and pixels outside a solid mask. Solid components will replace it.
    var radius = distance(original, w, h, dist, 40);
    for (var q = 0; q < n; q++) quiet[q] = smooth((dist[q] - 1) / 3.5);      // the drawn outline stays flat: it caught the light in specks
    profile(dist, z, n, radius, 0.32); soften(z, tmp, w, h, Math.round(Math.min(radius * 0.2, 9)));
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      var i = y * w + x; if (!original[4*i+3]) continue;
      sx[i] = (z[x ? i-1 : i] - z[x+1<w ? i+1 : i]) * 0.5;
      sy[i] = (z[y+1<h ? i+w : i] - z[y ? i-w : i]) * 0.5;
    }

    function crop(b, pad) {
      if (!isFinite(b[0])) return null;
      var x0 = clamp(Math.floor(o.ox + b[0]*o.unit - pad), 0, w);
      var y0 = clamp(Math.floor(o.oy + b[1]*o.unit - pad), 0, h);
      var x1 = clamp(Math.ceil(o.ox + b[2]*o.unit + pad), 0, w);
      var y1 = clamp(Math.ceil(o.oy + b[3]*o.unit + pad), 0, h);
      return x1>x0 && y1>y0 ? [x0,y0,x1-x0,y1-y0] : null;
    }
    // Trace once for bounds, then into only the relevant scratch region.
    // The readback and distance transform are local to that component.
    function mask(trace, width) {
      var b = bounds(); trace(null, b);
      var r = crop(b, 3 + (width || 0)*o.unit*0.5); if (!r) return null;
      g.setTransform(1,0,0,1,0,0); g.clearRect(r[0],r[1],r[2],r[3]);
      g.save(); g.beginPath(); g.rect(r[0],r[1],r[2],r[3]); g.clip();
      g.setTransform(o.unit,0,0,o.unit,o.ox,o.oy); g.beginPath(); trace(g, bounds());
      g.lineJoin = g.lineCap = 'round'; g.fillStyle = g.strokeStyle = '#fff';
      if (width) { g.lineWidth = width; g.stroke(); } else g.fill();
      g.restore();
      return { r:r, px:g.getImageData(r[0],r[1],r[2],r[3]).data };
    }

    function solid(trace, width) {
      var m = mask(trace, width); if (!m) return;
      var r = m.r, cw = r[2], ch = r[3], p = m.px;
      var rad = distance(p, cw, ch, dist, 128);
      if (!rad) return;
      // Larger broad shapes have stronger relief; keep fine fingers, points
      // and engravings from producing harsh one-pixel normal spikes.
      var strength = 0.55 + 0.43 * smooth((rad - 1) / 9);
      profile(dist, z, cw*ch, rad, strength);
      soften(z, tmp, cw, ch, Math.round(clamp(rad * (hard ? 0.10 : 0.30), 1, hard ? 2 : 10)));
      var feather = clamp(rad * 0.14, 1.15, 3.5);
      for (var y = 0; y < ch; y++) for (var x = 0; x < cw; x++) {
        var k = y*cw+x, a = p[4*k+3]/255;
        if (!a) continue;
        var i = (y+r[1])*w+x+r[0];
        if (!original[4*i+3]) continue;
        var dx = (z[x ? k-1 : k] - z[x+1<cw ? k+1 : k])*0.5;
        var dy = (z[y+1<ch ? k+cw : k] - z[y ? k-cw : k])*0.5;
        // Blend slopes, not absolute heights. Overlapping parts in painter
        // order keep their own curvature without a height-step dark ring.
        // Feather only the join to an existing solid, not the outer form.
        var blend = a * (1 - cover[i] + cover[i]*smooth(dist[k]/feather));
        sx[i] += (dx - sx[i])*blend; sy[i] += (dy - sy[i])*blend;
        cover[i] += (1-cover[i])*a;
      }
    }

    function groove(op) {
      var m = mask(function (ctx,b) { path(ctx,op[3],b); },op[1]);
      if (!m) return;
      var r=m.r, cw=r[2], ch=r[3], p=m.px;
      var depth = clamp(op[1]*o.unit*0.16,0.22,1.15)*clamp(op[2],0,1);
      function alpha(x,y) {
        return x<0||x>=cw||y<0||y>=ch ? 0 : p[(y*cw+x)*4+3]/255;
      }
      for (var y=0;y<ch;y++) for (var x=0;x<cw;x++) {
        var i=(y+r[1])*w+x+r[0];
        if (!original[4*i+3]) continue;
        // A shallow negative height. A later solid can cover the groove.
        sx[i] -= depth*(alpha(x-1,y)-alpha(x+1,y))*0.5;
        sy[i] -= depth*(alpha(x,y+1)-alpha(x,y-1))*0.5;
      }
    }
    sc.ops.forEach(function(op) {
      if (op[0] === 'S') {
        // A multi-shape S still contains individual solid parts.
        op.slice(1).forEach(function(s) { solid(function(ctx,b) { shape(ctx,s,b); },0); });
      } else if (op[0] === 'R') {
        solid(function(ctx,b) {
          for (var i=2;i+1<op.length;i+=2) {
            put(b,op[i],op[i+1]);
            if(ctx) { if(i===2)ctx.moveTo(op[i],op[i+1]);else ctx.lineTo(op[i],op[i+1]); }
          }
        },op[1]);
      } else if (op[0] === 'C') {
        solid(function(ctx,b) { path(ctx,op[2],b); },op[1]);
      } else if (op[0] === 'G') groove(op);
      // D/L/E affect albedo only in this version; T is clear, not sculpted.
    });

    // One small alpha-aware spatial filter to soften chamfer quantisation.
    // Transparent portions have shallower response; preserve solid details.
    var c=canvas(w,h), cg=c.getContext('2d'), image=cg.createImageData(w,h), p=image.data;
    var material=o.material || sc.material || 'flesh';
    var relief=material==='ooze'?0.80:material==='spirit'?0.72:1;
    for (var y=0;y<h;y++) for(var x=0;x<w;x++) {
      var i=y*w+x, j=4*i, a=original[j+3]/255;
      var nx=0,ny=0;
      if(a>0) {
        nx=sx[i]*4;ny=sy[i]*4;var wt=4,k,b;
        if(x) { k=i-1;b=original[4*k+3]/255;nx+=sx[k]*b;ny+=sy[k]*b;wt+=b; }
        if(x+1<w) { k=i+1;b=original[4*k+3]/255;nx+=sx[k]*b;ny+=sy[k]*b;wt+=b; }
        if(y) { k=i-w;b=original[4*k+3]/255;nx+=sx[k]*b;ny+=sy[k]*b;wt+=b; }
        if(y+1<h) { k=i+w;b=original[4*k+3]/255;nx+=sx[k]*b;ny+=sy[k]*b;wt+=b; }
        var gain=3.2*relief*(0.28+0.72*smooth(a))*quiet[i];
        nx=clamp(nx/wt*gain,-1.7,1.7);ny=clamp(ny/wt*gain,-1.7,1.7);
      }
      var inv=1/Math.sqrt(1+nx*nx+ny*ny);
      p[j]=(nx*inv*0.5+0.5)*255;
      p[j+1]=(ny*inv*0.5+0.5)*255;
      p[j+2]=(inv*0.5+0.5)*255;p[j+3]=255;
    }
    cg.putImageData(image,0,0);return c;
  }

  // Current bench supports one material highlight per figure, not per pixel.
  // Tight metal, wet gel, muted stone and wood; default is soft matte flesh.
  var gloss = {
    metal: [34,0.95], stone: [11,0.075], flesh: [19,0.13],
    cloth: [9,0.055], wood: [14,0.12], ooze: [60,0.80],
    bone: [22,0.22], spirit: [22,0.10], ember: [18,0.08]
  };
  root.MSDDRelief = {
    // sc: figure's active ops; base omitted by the lab.
    // o: {w,h,unit,ox,oy,sprite,material,draw}; same contract as example.js.
    // normal: R right, G up, B toward viewer; alpha 255.
    // colour: replacement sprite with original alpha.
    // spec: figure-wide {sharp,strong}; no per-frame additions.
    build: function (sc,o) {
      var original=o.sprite.getContext('2d').getImageData(0,0,o.w,o.h).data;
      var g=gloss[o.material||sc.material]||gloss.flesh;
      return {
        normal:normalOf(sc,o,original),
        colour:colourOf(sc,o,original),
        spec:{sharp:g[0],strong:g[1]}
      };
    }
  };

  /* ---- the fights: the same relief, lit once and kept (December 2026) ----
     A fight's figures are flat pictures, so the light is baked in: from the top left and in front, whichever way a
     figure is turned (a mirrored one is lit from its other side first). The base is drawn as it always was.
     spr: the library's own sprite; look: its options; MM: the library. Gives a sprite to draw instead, or spr itself if
     anything fails. The first time a figure is drawn plain, its poses are made ready in the gaps, one at a time. */
  var LIT = {}, LIT_N = 0, LIT_MAX = 90, WAIT = [], WARM = {}, waiting = 0;
  function unit3(x, y, z) { var l = Math.sqrt(x * x + y * y + z * z); return [x / l, y / l, z / l]; }
  function tintOf(look) {                       // '#rrggbb' or 'rgb(r, g, b)': the game's own colours come as either
    var t = String(look.tint || ''), m = /^#(..)(..)(..)$/.exec(t), c = m ? m.slice(1).map(function (x) { return parseInt(x, 16); }) : (t.match(/\d+(\.\d+)?/g) || []).slice(0, 3).map(Number);
    var a = c.length === 3 ? (look.tintAmount == null ? 1 : look.tintAmount) : 0;
    return [0, 1, 2].map(function (i) { return a ? 1 - a + a * c[i] / 255 : 1; });
  }
  function bake(spr, look, flip, MM) {
    var sc = MM.library[spr.id], w = spr.cv.width, h = spr.cv.height, u = spr.tier, lw = Math.max(1.1 / u, 0.014);
    var def = { ops: JSON.parse(JSON.stringify(spr.pose ? sc.poses[spr.pose] : sc.ops)), material: sc.material, faction: sc.faction, rx: sc.rx, top: sc.top, base: false };
    var fig = canvas(w, h), g = fig.getContext('2d');
    g.translate(spr.ox, spr.oy); g.scale(u, u); MM.draw(g, def, lw, MM.PLASTIC, { view: look.view });
    var made = root.MSDDRelief.build(def, { w: w, h: h, unit: u, ox: spr.ox, oy: spr.oy, sprite: fig, material: MM.material(spr.id), draw: MM.draw, plastic: MM.PLASTIC });
    var N = made.normal.getContext('2d').getImageData(0, 0, w, h).data, cg = made.colour.getContext('2d'), img = cg.getImageData(0, 0, w, h), P = img.data;
    var L = unit3(flip ? 0.5 : -0.5, 0.62, 0.62), H = unit3(L[0], L[1], L[2] + 1), t = tintOf(look), S = made.spec;
    for (var i = 0; i < P.length; i += 4) {
      if (!P[i + 3]) continue;
      var x = N[i] / 127.5 - 1, y = N[i + 1] / 127.5 - 1, z = N[i + 2] / 127.5 - 1, lum = Math.min(1, P[i] / 150);   // outlines are dark, and don't shine
      var f = 0.40 + 0.92 * Math.max(0, (x * L[0] + y * L[1] + z * L[2] + 0.12) / 1.12);
      var add = Math.pow(Math.max(0, x * H[0] + y * H[1] + z * H[2]), S.sharp) * S.strong * 120 * lum * lum + Math.pow(1 - Math.max(0, z), 2) * 26 * lum;
      for (var k = 0; k < 3; k++) P[i + k] = Math.min(255, (P[i + k] * f + add) * t[k]);
    }
    cg.putImageData(img, 0, 0);
    var out = canvas(w, h), og = out.getContext('2d');
    if (sc.base !== false) { og.save(); og.translate(spr.ox, spr.oy); og.scale(u, u); MM.draw(og, { ops: [], rx: sc.rx, faction: sc.faction, top: sc.top }, lw, MM.PLASTIC, { faction: look.faction, boss: look.boss, view: look.view }); og.restore(); }
    og.drawImage(made.colour, 0, 0);
    return { canvas: out, cv: out, ox: spr.ox, oy: spr.oy, tier: u, foot: spr.foot, scale: spr.scale, id: spr.id, pose: spr.pose };
  }
  function keyOf(id, tier, pose, look, flip) { return [id, tier, pose || '', look.faction, look.boss ? 1 : 0, look.view || '', look.tint || '', look.tintAmount, flip ? 1 : 0].join('|'); }
  function lit(spr, look, flip, MM) {
    var key = keyOf(spr.id, spr.tier, spr.pose, look, flip);
    if (LIT[key] === undefined) {
      if (LIT_N >= LIT_MAX) { LIT = {}; LIT_N = 0; WARM = {}; }
      try { LIT[key] = bake(spr, look, flip, MM); } catch (e) { LIT[key] = null; }
      LIT_N++;
    }
    return LIT[key] || spr;
  }
  function nextPose() {
    waiting = 0; var w = WAIT.shift(); if (!w) return;
    try { w(); } catch (e) { /* it is made when it's needed instead */ }
    if (WAIT.length) waiting = setTimeout(nextPose, 60);
  }
  root.MSDDRelief.light = function (spr, look, flip, MM) {
    var key = keyOf(spr.id, spr.tier, null, look, flip), first = !spr.pose && !look.still && !WARM[key], out = lit(spr, look, flip, MM);   // still: it won't move, so it needs no poses
    if (first) WARM[key] = 1;
    if (first) Object.keys(MM.library[spr.id].poses || {}).forEach(function (p) {
      // a pose is sculpted with its foe on the right, so it is mirrored for one on the left, whichever way the plain figure looks
      WAIT.push(function () { var lk = Object.assign({}, look, { pose: p }), s = MM.sprite(spr.id, spr.tier, lk); if (s && s.pose) lit(s, lk, look.foeLeft, MM); });
    });
    if (WAIT.length && !waiting) waiting = setTimeout(nextPose, 60);
    return out;
  };
})(typeof window !== 'undefined' ? window : this);
