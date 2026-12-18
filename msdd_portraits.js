// Mitz & Simz: Dungeon Delve. The party's own minis on the screens outside the corridor and the fights: picking a party, the
// character sheet, the packs, winning, and the end of a run. Every figure is drawn by the game's drawFigure(), in the corridor's
// light. It also puts the pictures in msdd_scenes.js on the first screen and in the town. Decoration only: it changes nothing in the game, and is hidden from screen readers, which have the same in words.
// Optional: without this file, or if it fails, the screens are as they were.
(function (root) {
  'use strict';
  function canvas(w, h) {
    var c = document.createElement('canvas'), k = Math.min(root.devicePixelRatio || 1, 2);
    c.width = Math.round(w * k); c.height = Math.round(h * k); c.setAttribute('aria-hidden', 'true'); c.className = 'portrait';
    c.style.display = 'block'; c.style.width = w + 'px'; c.style.height = h + 'px';
    var g = c.getContext('2d'); g.scale(k, k); return { c: c, g: g, w: w, h: h };
  }
  function idOf(ch) { return miniForHero(ch, CLASSES[ch.class]); }
  function shade(g, x, y, r, a) {
    var d = g.createRadialGradient(0, 0, 0, 0, 0, 1); d.addColorStop(0, 'rgba(0,0,0,' + a + ')'); d.addColorStop(0.6, 'rgba(0,0,0,' + a * 0.7 + ')'); d.addColorStop(1, 'rgba(0,0,0,0)');
    g.save(); g.translate(x, y); g.scale(r, r * 0.3); g.fillStyle = d; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore();
  }
  // one hero in a box; no class chosen yet: the plain stand-in, faint
  function one(ch, w, h) {
    var p = canvas(w, h), known = ch && ch.class && CLASSES[ch.class], figH = h * 0.84;
    if (!drawFigure(p.g, known ? idOf(ch) : 'proxy', w / 2, h - 3, figH, { kind: known ? 'hero' : 'neutral', lamp: true, alpha: known ? 1 : 0.3, maxW: w - 4 })) return null;
    return p.c;
  }
  // a row of heroes on a lamplit floor, as wide as its page
  function row(list, w, h, down) {
    var p = canvas(w, h), g = p.g, n = list.length, foot = h * 0.86;
    var glow = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    glow.addColorStop(0, down ? 'rgba(120,52,34,.42)' : 'rgba(190,122,56,.40)'); glow.addColorStop(0.55, down ? 'rgba(70,30,22,.20)' : 'rgba(120,72,34,.18)'); glow.addColorStop(1, 'rgba(14,10,8,0)');
    g.save(); g.translate(w / 2, foot * 0.92); g.scale(Math.min(w / 2, n * h * 0.5), h * 0.92); g.fillStyle = glow; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore();
    var fade = g.createLinearGradient(0, foot, 0, h); fade.addColorStop(0, 'rgba(0,0,0,0)'); fade.addColorStop(1, '#000');   // gone before the picture's edge
    g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = fade; g.fillRect(0, foot, w, h - foot); g.restore();
    var step = Math.min(w / (n + 0.4), h * (down ? 0.74 : 0.62)), figH = Math.min(h * 0.74, step * 1.5);
    list.forEach(function (ch, i) {
      var fallen = down || ch.bp <= 0, x = w / 2 + (i - (n - 1) / 2) * step, y = foot + (i % 2 ? 0 : h * 0.05);
      shade(g, x, y - figH * 0.06, figH * (fallen ? 0.42 : 0.34), 0.6);
      drawFigure(g, idOf(ch), x, y, figH, { kind: 'hero', lamp: true, alpha: fallen ? 0.8 : 1, topple: fallen ? (i % 2 ? -1 : 1) : 0, maxW: fallen ? 0 : step * 1.25 });
    });
    return p.c;
  }
  // a wide picture from msdd_scenes.js, msdd_finds.js or msdd_ashkeld.js, above the element called beforeId. cat: the shop or temple is kept by
  // Simz or Mitz. figure: the mini in it, for a merchant
  var SHOWN = {};
  // An adventure's own words, and the picture drawn for them. Any other words get none, so a picture never contradicts its text.
  var WORDS = {
    "A well shaft, bone dry. A frayed rope disappears into the dark, and something down there catches the light.": 'well',
    "Black water, perfectly still. Shapes rest on the bottom, just out of reach.": 'cistern',
    "A tall chair stands against the north wall, rimed white. Runes have been cut into both arms.": 'chair',
    "A niche in the wall, a worn figure inside, a shallow bowl in front of it.": 'shrine',
    "A shrine half-swallowed by the cistern. Candle stubs float against the step.": 'drowned',
    "Someone laid these bones out with care. A censer hangs above them, still faintly warm.": 'ossuary',
    "A figure sits at the far desk, still copying. He does not look up when you enter, but he speaks.": 'scribe',
    "A dry alcove out of the draught. Someone camped here once; the ash is cold but the stones are still stacked.": 'nook',
    "A delver who came before you, slumped against the wall, pack still on.": 'remains',
    "A woman in a delver’s coat, chained to a ring in the wall. The goblins were saving her.": 'woman',
    "An altar of yellowed bone, a bowl worn smooth in its top.": 'boneAltar',
    "A stone scholar with an open book, its mouth carved mid-word.": 'scholar'
  };
  function scene(name, beforeId, cat, figure) {
    var at = document.getElementById(beforeId), host = at && at.parentNode, w = host ? host.clientWidth : 0;
    var paint = (typeof DelveScenes !== 'undefined' && DelveScenes[name]) || (typeof DelveFinds !== 'undefined' && DelveFinds[name]) ||
      (typeof AshkeldScenes !== 'undefined' && AshkeldScenes[name]) || (typeof AshkeldMore !== 'undefined' && AshkeldMore[name]);
    if (!(w > 0) || !paint) return;
    var key = [name, w, root.innerHeight, !!cat, figure || ''].join('|'), old = host.querySelector('canvas.scene');
    if (old && old.getAttribute('data-scene') === key) return;
    var h = Math.round(Math.min(root.innerHeight * 0.42, w * (w < 500 ? 0.46 : w < 600 ? 0.36 : 0.32))), p = canvas(w, h), a = 11;
    var rnd = function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    var mini = function (id, x, foot, height, o) {
      var sc = MINI_LIBRARY[miniId(id)], left = sc && sc.face === 'left', flip = !!(o && o.flip);
      return !!sc && drawFigure(p.g, id, x, foot, height * 1.16, { kind: (o && o.faction) || sc.faction, lamp: true, pose: o && o.pose, want: left !== flip ? 'left' : 'right' });
    };
    paint(p.g, { W: w, H: h, rnd: rnd, mini: mini, cat: !!cat, figure: figure });
    p.c.className = 'scene'; p.c.setAttribute('data-scene', key); p.c.style.margin = '0 0 12px';
    if (old) host.removeChild(old);
    host.insertBefore(p.c, at); SHOWN[beforeId] = [name, beforeId, cat, figure];
  }
  var later = 0;                                   // a turned phone or a new window size: the pictures on show are made again
  if (root.addEventListener) root.addEventListener('resize', function () { clearTimeout(later); later = setTimeout(function () { Object.keys(SHOWN).forEach(function (k) { tryIt(function () { scene.apply(null, SHOWN[k]); }); }); }, 200); });
  function tryIt(fn) { try { fn(); } catch (e) { /* the screen stands without its picture */ } }
  function fresh(host) { var old = host && host.querySelector('canvas.portrait'); if (old) old.parentNode.removeChild(old); return host; }
  root.MSDDPortraits = {
    // a find's picture, above its title; none: whatever the last one left is taken down
    find: function (pic, text) {
      // a statue's riddle is added after its own words, so it's the beginning that counts
      if (!pic) Object.keys(WORDS).forEach(function (w) { if (String(text || '').indexOf(w) === 0) pic = { name: WORDS[w] }; });
      tryIt(function () { var at = document.getElementById('evtTitle'), old = at.parentNode.querySelector('canvas.scene'); if (old) old.parentNode.removeChild(old); delete SHOWN.evtTitle; });
      if (pic) tryIt(function () { scene(pic.name, 'evtTitle', false, pic.figure); });
    },
    scene: function (name, beforeId, cat) { tryIt(function () { scene(name, beforeId, cat); }); },
    // picking a party: each card's mini follows the class, variant and sex chosen
    slot: function (card, s) { tryIt(function () {
      var small = root.innerWidth < 600, w = small ? 62 : 84, h = small ? 88 : 112, c = one(s, w, h); if (!c) return;
      card.style.position = 'relative'; card.style.paddingLeft = w + 16 + 'px'; card.style.minHeight = h + 12 + 'px'; card.style.boxSizing = 'border-box';
      c.style.position = 'absolute'; c.style.left = '8px'; c.style.top = '6px'; card.insertBefore(c, card.firstChild);
    }); },
    pack: function (card, ch) { tryIt(function () {
      var hd = card.querySelector('.hd'), c = one(ch, 40, 50); if (!c || !hd) return;
      c.style.flex = '0 0 auto'; c.style.margin = '-4px 8px 0 0'; hd.style.alignItems = 'center'; hd.insertBefore(c, hd.firstChild); hd.children[1].style.marginRight = 'auto';
    }); },
    // an item's picture, before its name (msdd_goods.js). What isn't identified is shown wrapped, never as itself: a cursed ring
    // keeps its secret. An adventure's own item gets none, even if it borrows one of our ids.
    item: function (row, it) { tryIt(function () {
      if (!it || typeof DelveGoods === 'undefined') return;
      var ours = BUNDLED_PACK.items[it.ref], id = it.unknown ? 'unknown.' + (it.slot === 'none' ? 'trinket' : it.slot) : ours && ours.name === it.name ? it.ref : null;
      if (!id) return;
      var p = canvas(40, 40); if (!DelveGoods.draw(p.g, id, 40)) return;
      p.c.className = 'goods'; p.c.style.flex = '0 0 auto'; p.c.style.margin = '-3px 2px -3px -2px'; row.insertBefore(p.c, row.firstChild);
    }); },
    sheet: function (ch) { tryIt(function () { var host = fresh(document.querySelector('#sheet .inner')), w = host.clientWidth; if (w > 0) host.insertBefore(row([ch], w, 168), document.getElementById('sheetBody')); }); },
    // winning, and the end of a run: the whole party, above the title, where there's height to spare
    party: function (id, list, down) { tryIt(function () { var host = fresh(document.getElementById(id)), w = Math.min(560, host.clientWidth - 24); if (w > 0 && list.length && root.innerHeight >= 600) { var c = row(list, w, w < 420 ? 132 : 176, down); c.style.flex = '0 0 auto'; c.style.margin = '0 auto 12px'; host.insertBefore(c, host.firstChild); } }); }
  };
})(typeof window !== 'undefined' ? window : this);
