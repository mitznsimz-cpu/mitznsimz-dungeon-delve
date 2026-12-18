// MSDD v6.0 — the corridor in 3D: the zones and materials, the floor built as
// geometry from the game's own data, and how the game hands it what it knows.
// msdd_view3d.js keeps the building apart from WebGL, so all of this runs in node.
const fs = require('fs');
const src = fs.readFileSync('./index.html', 'utf8');
function grab(t) {
  const re = new RegExp('/\\* ==== ' + t + ' START ==== \\*/([\\s\\S]*?)/\\* ==== ' + t + ' END ==== \\*/');
  const m = src.match(re); if (!m) { console.error('FAIL: ' + t + ' missing'); process.exit(1); } return m[1];
}
global.window = global;
require('../msdd_materials.js'); require('../msdd_view3d.js');
const M = global.MSDDMat, V = global.MSDD3D;
const ASSETS = fs.existsSync('./msdd_assets.js') ? fs.readFileSync('./msdd_assets.js', 'utf8') : '';
const G = new Function(ASSETS + grab('TEXTURE ATLAS') + grab('BUNDLED PACK') + grab('PACK CORE') +
  'var __L=loadPack(BUNDLED_PACK);' + grab('MAP CORE') + grab('PARTY CORE') + grab('SAVE CORE') +
  grab('WORLD CORE') + grab('EVENT CORE') + grab('COMBAT CORE') + grab('GEN CORE') +
  '\nvar floor=null;\nreturn {generateDelve,BUNDLED_PACK,GEN_THEMES,validatePack,packFloor,loadPack};')();

let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log('  ok   ' + n); } else { fail++; console.log('  FAIL ' + n + (x ? '  -> ' + x : '')); } };
const tris = (P, name) => P.geo[name].count() / 3;
const FLOORS = G.BUNDLED_PACK.floors;

console.log('\n[V1] every zone is whole');
{
  const Z = M.ZONES, keys = Object.keys(Z);
  ok('sixteen zones', keys.length === 16, keys.length);
  const matOk = k => k && (k.indexOf('photo:') === 0 ? M.PHOTOS.indexOf(k.slice(6)) >= 0 : !!M.MATS[k]);
  ok('each names walls, floor, ceiling, door and props the material list has',
     keys.every(k => ['wall', 'floor', 'ceil', 'door'].every(s => matOk(Z[k][s])) && (!Z[k].prop || matOk(Z[k].prop))),
     keys.filter(k => !['wall', 'floor', 'ceil', 'door'].every(s => matOk(Z[k][s]))).join());
  ok('each door material is a door', keys.every(k => Z[k].door.indexOf('photo:') === 0 || M.MATS[Z[k].door].door));
  ok('each has a covering style, its colours, and its light', keys.every(k => {
    const z = Z[k]; return z.cover && z.cover.style >= 0 && z.cover.style <= 9 && /^#[0-9a-f]{6}$/i.test(z.cover.a) &&
      ['torch', 'lamp', 'amb', 'fog', 'glow'].every(c => /^#[0-9a-f]{6}$/i.test(z[c])); }));
  ok('each names water the list has, and particles', keys.every(k => Z[k].water in M.WATERS && Z[k].parts && Z[k].parts.kind));
  const DECOR = ['rubble', 'blocks', 'webs', 'bones', 'skulls', 'stalactites', 'stalagmites', 'beams', 'crates', 'barrels', 'mushrooms', 'crystals', 'coffins', 'urns', 'chains'];
  ok('every bit of clutter is one the builder knows', keys.every(k => (Z[k].decor || []).every(d => DECOR.indexOf(d) >= 0)));
  ok('eleven doors to choose from: eight made, the portcullis, and two photos', Object.keys(M.MATS).filter(k => M.MATS[k].door).length === 9 && M.PHOTOS.filter(k => /^door/.test(k)).length === 2);
  ok('shadows come as a chunk the shaders share, and a no-shadow stand-in', /float shadowT\(vec3 p, vec3 n\)/.test(M.SHADOW) && /return 1\.0/.test(M.NO_SHADOW));
}

console.log('\n[V2] the floors of Ashkeld, built');
{
  ok('each floor names its zone', FLOORS.every(f => f.zone && M.ZONES[f.zone]), FLOORS.map(f => f.id + ':' + f.zone).join());
  FLOORS.forEach(f => {
    const P = V.plan(f, M.ZONES[V.zoneFor(f, M)], {});
    let edges = 0, open = 0;
    for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) {
      const c = f.cells[y * f.w + x]; if (c & 16) continue; open++;
      for (let d = 0; d < 4; d++) if (c & [1, 2, 4, 8][d]) edges++;
    }
    const floorTris = ['floor', 'water', 'embers', 'holy', 'antimagic', 'ice', 'rotten'].reduce((a, n) => a + tris(P, n), 0);
    const ups = Object.keys(f.features).filter(k => f.features[k].type === 'stairsUp').length;
    const downs = Object.keys(f.features).filter(k => f.features[k].type === 'stairsDown').length;
    ok(f.id + ': a ceiling over every open square but the stairs up', tris(P, 'ceil') === (open - ups) * 2, tris(P, 'ceil') + ' vs ' + (open - ups) * 2);
    ok(f.id + ': each stair opens a shaft of four stone sides, and has its steps', tris(P, 'pit') >= (ups + downs) * 8 && P.stairs.length === ups + downs && P.stairs.every(st => st.geo.count() / 3 >= 7 * 10), tris(P, 'pit'));
    ok(f.id + ': a floor under every square without a hole in it', floorTris + P.geo.recess.count() / 3 >= open * 2 - 2 * 20 && floorTris <= open * 2, floorTris);
    ok(f.id + ': a wall on every walled edge (and no more than its trimmings)', tris(P, 'wall') >= edges * 2, tris(P, 'wall') + ' vs ' + edges * 2);
    const doors = Object.keys(f.features).filter(k => /^(door|secretDoor)$/.test(f.features[k].type)).length;
    ok(f.id + ': a leaf for every door', P.doors.length === doors, P.doors.length + ' vs ' + doors);
  });
}

console.log('\n[V3] it draws what the game says, not what the data says');
{
  const f = FLOORS[0], key = Object.keys(f.features).find(k => f.features[k].type === 'door');
  const shut = V.plan(f, M.ZONES.damp, { door: () => 'shut' }), open = V.plan(f, M.ZONES.damp, { door: () => 'open' });
  const leaf = P => P.doors.find(d => d.key === key).geo.v.slice(0, 3).join();
  ok('an open door swings its leaf aside', leaf(shut) !== leaf(open));
  const hid = V.plan(f, M.ZONES.damp, { door: () => 'hidden' });
  ok('a seam nobody has found is drawn as wall, with no leaf and no frame', hid.doors.length === 0 && tris(hid, 'wall') !== tris(shut, 'wall') && tris(hid, 'wall') > tris(V.plan(f, M.ZONES.damp, { door: () => 'shut' }), 'wall') - 200);
  const ck = Object.keys(f.features).find(k => f.features[k].type === 'chest');
  const full = V.plan(f, M.ZONES.damp, { spent: () => false }), taken = V.plan(f, M.ZONES.damp, { spent: () => true });
  ok('a chest that has been opened has its lid thrown back', !!ck && full.lids.some(l => l.key === ck && !l.open) && taken.lids.some(l => l.key === ck && l.open));
  const pl = V.plan(f, M.ZONES.damp, { terrain: (x, y) => (x === f.entry[0] && y === f.entry[1]) ? 'pillars' : null });
  ok('pillars stand as a pair, with the way between them open', tris(pl, 'wall') - tris(V.plan(f, M.ZONES.damp, { terrain: () => null }), 'wall') === 2 * 26);
  const rb = V.plan(f, M.ZONES.damp, { terrain: (x, y) => (x === f.entry[0] && y === f.entry[1]) ? 'rubble' : null });
  ok('fallen rubble is a heap of two dozen stones', tris(rb, 'prop') - tris(V.plan(f, M.ZONES.damp, { terrain: () => null }), 'prop') === 24 * 10);
  const mk = Object.keys(f.features).find(k => f.features[k].type === 'monster');
  const foes = V.plan(f, M.ZONES.damp, { figures: (k, ft) => ft.type === 'monster' ? [{ fig: 'goblin' }, { fig: 'goblin' }] : null });
  ok('a waiting group stands as minis in its square', foes.minis.filter(m => m.key === mk).length === 2);
  ok('a beaten group is gone', V.plan(f, M.ZONES.damp, { figures: () => null }).minis.length === 0);
  const lamps = V.plan(f, M.ZONES.damp, { torch: (x, y, d) => (x + y + d) % 9 === 0 });
  ok('wall torches where the game hangs them, each a light', lamps.lamps.length > 0 && tris(lamps, 'flame') === lamps.lamps.length * 10);
  const wet = V.plan(f, M.ZONES.damp, { terrain: (x, y) => (x === f.entry[0] && y === f.entry[1]) ? 'water' : null });
  ok('terrain from the game: water where it says water', tris(wet, 'water') === 2);
  const pit = V.plan(f, M.ZONES.damp, { terrain: (x, y) => (x === f.entry[0] && y === f.entry[1]) ? 'chasm' : null });
  ok('a chasm has no floor, and sides going down', tris(pit, 'pit') > 0 && tris(pit, 'floor') === tris(V.plan(f, M.ZONES.damp, { terrain: () => null }), 'floor') - 2);
}

console.log('\n[V4] the endless delve: every theme wears zones, every floor builds');
{
  ok('each delve theme names two zones the list has', G.GEN_THEMES.every(t => t.zones && t.zones.length === 2 && t.zones.every(z => M.ZONES[z])));
  const all = new Set(); G.GEN_THEMES.forEach(t => t.zones.forEach(z => all.add(z)));
  ok('twelve different zones across the delve', all.size === 12, all.size);
  const r = G.generateDelve(11, { floors: 6, basePack: G.BUNDLED_PACK });
  const fl = r.pack ? r.pack.floors : r.floors || [];
  ok('a six-floor delve builds in 3D, floor by floor', fl.length === 6 && fl.every(f => { const P = V.plan(f, M.ZONES.crypt, {}); return tris(P, 'wall') > 50 && tris(P, 'ceil') > 50; }), fl.length);
}

console.log('\n[V5] the game hands over to it, and falls back without it');
{
  ok('both files load after the textures, before the game', /msdd_assets\.js"><\/script>\n<!--[^\n]*-->\n<script src="msdd_materials\.js"><\/script>\n<script src="msdd_view3d\.js"><\/script>/.test(src));
  ok('the service worker keeps both', /'\.\/msdd_materials\.js'/.test(fs.readFileSync('./sw.js', 'utf8')) && /'\.\/msdd_view3d\.js'/.test(fs.readFileSync('./sw.js', 'utf8')));
  ok('a 3D canvas under the 2D one', /<canvas id="view3d" aria-hidden="true"><\/canvas>\n\s*<canvas id="view"><\/canvas>/.test(src));
  ok('drawView hands over when it can, and draws 2D when it cannot', /function drawView\(\) \{\n  if \(v3dActive\(\)\) \{ v3dDraw\(\); return; \}\n  document\.body\.classList\.remove\('v3d'\);/.test(src));
  ok('no WebGL 2, no files, or the setting off: the 2D view', /PREFS\.view3d === false \|\| V3D === false \|\| typeof MSDD3D === 'undefined' \|\| typeof MSDDMat === 'undefined'\) return false;/.test(src));
  ok('a lost context drops back to 2D', /if \(V3D && V3D\.lost\(\)\) V3D = false;/.test(src));
  ok('the setting, remembered, on by default', /view3d: true \}/.test(src) && /id="view3dToggle"/.test(src));
  ok('composeView leaves the 3D view alone', /function composeView\(\) \{\n  if \(V3D && document\.body\.classList\.contains\('v3d'\)\) return;/.test(src));
  ok('the camera follows the step and the turn, never more', /var x = walking \? prev\.x \+ \(pos\.x - prev\.x\) \* t : pos\.x/.test(src) && /pos\.f - turning \* \(1 - turnT\)/.test(src));
  ok('slow frames step the quality down, sharpness first, then shadows', /V3D_LEVELS = \[\{ scale: 1, shadows: true \}, \{ scale: 0\.75, shadows: true \}, \{ scale: 0\.75, shadows: false \}/.test(src));
  ok('the game says what is hidden, open, taken, raised and beaten', ['door:', 'spent:', 'gateOpen:', 'leverOn:', 'trapShown:', 'barrierDown:', 'figures:', 'signature:']
     .every(h => src.indexOf('    ' + h) >= 0));
}

console.log('\n[V6] the stair you stand on casts no shadow (v6.1.10)');
{
  const V = fs.readFileSync('./msdd_view3d.js', 'utf8');
  ok('the shadow pass leaves out the stair underfoot', /stairMeshes\.forEach\(function \(dm\) \{ if \(dm\.key !== stairHere\) dm\.mesh\.draw\(\); \}\)/.test(V));
  ok('stepping on or off a stair redoes the shadows', /if \(hereNow !== stairHere\)/.test(V) && /lampShadow\[k\]\.stale = true/.test(V));
}

console.log('\n[V7] the floor in play keeps its zone (v7.4.1)');
{
  // packFloor() is the copy the game plays and hands to the view. Before
  // v7.4.1 it dropped the zone, so [V2] passed on the pack while the game drew
  // Ashkeld's Warren as damp halls and its Laboratory as a crypt.
  const v3 = src.slice(src.indexOf('function v3dZone(f) {'), src.indexOf('function v3dHooks() {'));
  const zoneOf = new Function('MSDD3D', 'MSDDMat', 'PACK', v3 + '\nreturn v3dZone;')(V, M, null);
  FLOORS.forEach(f => {
    const pf = G.packFloor(f.id);
    ok(f.id + ': the floor in play keeps the zone it names (' + f.zone + ')', pf && pf.zone === f.zone, pf && pf.zone);
    ok(f.id + ': and the view is handed that zone', zoneOf(pf) === f.zone, zoneOf(pf));
  });
  ok('the zones differ from what the habitat alone would give, so this test can tell',
     FLOORS.some(f => { const c = Object.assign({}, f); delete c.zone; return V.zoneFor(c, M) !== f.zone; }));
  const bare = G.packFloor(FLOORS[0].id); delete bare.zone;
  ok('a floor that names no zone still gets one by its habitat', zoneOf(Object.assign({}, bare, { zone: null })) === V.zoneFor(bare, M));
  ok('a zone the view does not know falls back the same way, not to the default', zoneOf(Object.assign({}, bare, { zone: 'nowhere' })) === V.zoneFor(bare, M));
  const own = JSON.parse(JSON.stringify(G.BUNDLED_PACK)); own.id = 'zone.test'; own.floors[0].zone = 'lava';
  const L = G.loadPack(own);
  ok('a pack of my own (the Workshop\'s) keeps its zone too', L.ok && G.packFloor(own.floors[0].id).zone === 'lava' && zoneOf(G.packFloor(own.floors[0].id)) === 'lava',
     L.ok ? G.packFloor(own.floors[0].id).zone : L.errors.join('; '));
  G.loadPack(G.BUNDLED_PACK);
}

console.log('\n[V8] the corridor behind the fight');
{
  const { facing, dim } = V.backdrop;
  // a map of open steps: 'x,y' -> the ways you can go
  const on = m => (x, y, d) => (m[x + ',' + y] || []).indexOf(d) >= 0;
  ok('open ahead: it looks where you look', facing(2, 2, 0, on({ '2,2': [0, 1], '3,2': [1], '4,2': [1] })) === 0);
  ok('a wall in your face: it looks down the longest way', facing(2, 2, 0, on({ '2,2': [1, 2, 3], '2,3': [], '3,2': [1], '4,2': [1], '1,2': [] })) === 1);
  ok('all the same: back the way you came', facing(2, 2, 1, on({ '2,2': [0, 2, 3] })) === 3);
  ok('shut in on every side: it still answers', [0, 1, 2, 3].indexOf(facing(2, 2, 1, on({}))) >= 0);
  ok('a bright place is darkened more, never to nothing', dim(120) > dim(60) && dim(60) > dim(20) && dim(1) >= 0.3 && dim(255) <= 0.8);
  const take = src.slice(src.indexOf('function takeBackdrop()'), src.indexOf('/* the 3D view moves on its own'));
  ok('only with the 3D view, and only if the setting is on', /PREFS\.backdrop === false \|\| !v3dActive\(\)/.test(take));
  ok('it never stops a fight from starting', /catch \(e\) \{ BACKDROP = null; \}/.test(take));
  ok('a shut or hidden door counts as a wall', /hooks\.door\(key, ft\) === 'open'/.test(take));
  ok('each fight takes its own, and it goes when the fight does', /stageReset\(\);\s+takeBackdrop\(\);/.test(src.slice(src.indexOf('function startCombat('), src.indexOf('function endCombat('))) &&
     /function stageReset\(\) \{\s+BACKDROP = null;/.test(src));
  ok('a setting of its own, on unless switched off', /id="backdropToggle"/.test(src) && /if \(p && p\.backdrop === false\) d\.backdrop = false;/.test(src));
  const v3 = fs.readFileSync('./msdd_view3d.js', 'utf8'), st = v3.slice(v3.indexOf('still: function (cam)'), v3.indexOf('render: function (cam)'));
  ok('the still has nobody in it, and puts everyone back', /figures = \[\]; redo\(\);/.test(st) && /finally \{ figures = who; redo\(\); \}/.test(st));
}

console.log('\n[V9] the torches burn');
{
  const f = FLOORS.map(x => G.packFloor(x.id))[0], P = V.plan(f, M.ZONES.damp, { torch: (x, y, d) => (x + y + d) % 9 === 0 }), none = V.plan(f, M.ZONES.damp, { torch: () => false });
  ok('a flame on every wall torch, and nowhere else', P.flames.length > 0 && P.flames.length === P.lamps.length && none.flames.length === 0);
  ok('each stands on its torch, just in front of the wall', P.flames.every(a => a[1] > 0.6 && a[1] < 0.66 && a.every(Number.isFinite)));
  const v3 = fs.readFileSync('./msdd_view3d.js', 'utf8');
  ok('each in its zone\'s own light', /uniform3fv\(FL\.U\.uCol, M\.hex\(Z\.lamp\)\)/.test(v3));
  ok('still for anyone who asked for less motion', /uniform1f\(FL\.U\.uTime, calm \? 0\.7 : s\)/.test(v3));
  ok('and none drawn behind you or out of sight', /fz < 0\.02 \|\|/.test(v3));
}

console.log('\n[V10] one base under each mini');
{
  const v3 = fs.readFileSync('./msdd_view3d.js', 'utf8'), at = v3.indexOf('function lowestRow('), low = new Function(v3.slice(at, v3.indexOf('function miniFor(', at)) + '\nreturn lowestRow;')();
  const pic = (w, h, on) => { const px = new Uint8ClampedArray(w * h * 4); on.forEach(([x, y, a]) => { px[(y * w + x) * 4 + 3] = a; }); return px; };
  ok('it finds the lowest foot', low(pic(4, 6, [[1, 1, 255], [2, 3, 255]]), 4, 6) === 4);
  ok('and takes no notice of a faint edge', low(pic(4, 6, [[2, 3, 255], [0, 5, 40]]), 4, 6) === 4);
  ok('an empty picture stands on its own edge', low(pic(4, 6, []), 4, 6) === 6);
  const mk = v3.slice(v3.indexOf('function miniFor('), v3.indexOf('/* ---- shadows:'));
  ok('the card is drawn without its base', /\{ base: false \}/.test(mk) && !/var c = spr\.canvas/.test(mk));
  ok('the real one is as wide as the figure\'s own, in its side\'s colours', /R = \(def\.rx \|\| 0\.3\) \* s/.test(mk) && /MM\.FACTIONS\[/.test(mk) && /boss \?/.test(mk));
  const L = global.MitzMinis || (typeof MitzMinis !== 'undefined' ? MitzMinis : null);
  if (L) ok('and every side has those colours', ['hero', 'monster', 'neutral'].every(k => /^#/.test(L.FACTIONS[k].top0) && /^#/.test(L.FACTIONS[k].rim)));
}

console.log('\n[V11] the minis have depth');
{
  const v3 = fs.readFileSync('./msdd_view3d.js', 'utf8'), rl = fs.readFileSync('./msdd_relief.js', 'utf8');
  ok('the relief is loaded before the view, and kept for playing offline', src.indexOf('msdd_relief.js') > 0 && src.indexOf('msdd_relief.js') < src.indexOf('src="msdd_view3d.js"') && /'\.\/msdd_relief\.js'/.test(fs.readFileSync('./sw.js', 'utf8')));
  ok('without it, or if it fails, the view makes its own', /if \(root\.MSDDRelief\) try \{/.test(v3) && /catch \(e\) \{ made = null; \}/.test(v3) && /made = made \|\| \{ normal: reliefOf\(c\), colour: c/.test(v3));
  ok('it gives the three things the view asks for', /normal:normalOf/.test(rl) && /colour:colourOf/.test(rl) && /spec:\{/.test(rl));
  const mats = ['flesh', 'metal', 'bone', 'stone', 'wood', 'ooze', 'spirit', 'ember', 'cloth'];
  ok('every material has its own shine', mats.every(m => new RegExp('\\b' + m + ': \\[\\d+,').test(rl)));
  ok('nothing random, and no figure is a special case', !/Math\.random|Date\.now/.test(rl) && !/goblin|fighter|troll|colossus|ballista/.test(rl));
  ok('outlines and the card\'s edge do not shine', /uGloss\.y \* \(1\.0 - uEdge\) \* min\(1\.0, dot\(base/.test(v3));
}

console.log('\n[V12] the corridor\'s furniture');
{
  const PIECES = ['chest', 'teleporter', 'staff', 'altar', 'shrine', 'lever', 'stairsUp', 'stairsDown'];
  // one open square in rock, with the piece in it and the walls you ask for
  const spot = (t, open, hooks) => { const cells = new Array(9).fill(31); const bit = [1, 2, 4, 8]; cells[4] = 15; open.forEach(d => { const nx = 1 + [0, 1, 0, -1][d], ny = 1 + [-1, 0, 1, 0][d]; cells[4] &= ~bit[d]; cells[ny * 3 + nx] = 15 & ~bit[(d + 2) % 4]; });
    return V.plan({ id: 'spot', w: 3, h: 3, cells, features: { '1,1': { type: t } }, terrain: {} }, M.ZONES.damp, Object.assign({ torch: () => false }, hooks || {})); };
  const total = P => Object.values(P.geo).reduce((a, g) => a + g.count(), 0) + P.stairs.reduce((a, d) => a + d.geo.count(), 0);
  const plain = {}; PIECES.forEach(t => { plain[t] = total(spot(t, [2])); });                     // without the file: the old pieces
  require('../msdd_furniture.js');
  const fs2 = fs.readFileSync('./msdd_furniture.js', 'utf8'), v3 = fs.readFileSync('./msdd_view3d.js', 'utf8');
  ok('loaded before the view, and kept for playing offline', src.indexOf('msdd_furniture.js') > 0 && src.indexOf('msdd_furniture.js') < src.indexOf('src="msdd_view3d.js"') && /'\.\/msdd_furniture\.js'/.test(fs.readFileSync('./sw.js', 'utf8')));
  ok('every piece is there, and is not the old one', PIECES.every(t => typeof global.MSDDFurniture[t] === 'function' && total(spot(t, [2])) !== plain[t]));
  const used = { spent: () => true, leverOn: () => true }, all = []; PIECES.forEach(t => [[2], [0], [1], [3], [0, 2], [1, 3], [0, 1, 2, 3]].forEach(o => [null, used].forEach(h => all.push([t, spot(t, o, h)]))));
  ok('from every side, used or not, every point is a number', all.every(([, P]) => Object.values(P.geo).concat(P.stairs.map(d => d.geo)).every(g => g.v.every(Number.isFinite))));
  ok('and each stays light', all.every(([, P]) => total(P) / 3 < 1700), all.map(([t, P]) => t + ':' + Math.round(total(P) / 3)).sort().slice(-1)[0]);
  ok('a chest has one lid, over its body, and says if it is open', [null, used].every(h => { const P = spot('chest', [2], h); return P.lids.length === 1 && P.lids[0].x === 1 && P.lids[0].z === 1 && P.lids[0].open === !!h; }));
  ok('the staff is gone once it is taken, and its holder stays', total(spot('staff', [2], used)) < total(spot('staff', [2])) && total(spot('staff', [2], used)) > total(spot('none', [2])));
  ok('the altar\'s flames go out', spot('altar', [2]).flames.length === 3 && spot('altar', [2], used).flames.length === 0);
  ok('stairs are a piece of their own, so they can be left out while you stand on them', ['stairsUp', 'stairsDown'].every(t => spot(t, [2]).stairs.length === 1));
  ok('a dead end\'s piece faces the way in', [0, 1, 2, 3].every(d => V.frontOf('chest', [0, 1, 2, 3].filter(q => q !== d)) === d && V.frontOf('stairsUp', [0, 1, 2, 3].filter(q => q !== d)) === d));
  ok('in the open, it faces the way you come from the entrance', V.frontOf('chest', [], 3) === 3 && V.frontOf('chest', [3], 3) !== 3 && V.frontOf('chest', [], undefined) === 2);
  FLOORS.forEach(f => { const F = G.packFloor(f.id), way = V.waysIn(F); ok(f.id + ': every chest faces an open side', Object.keys(F.features).filter(k => F.features[k].type === 'chest' && way[k] != null).every(k => { const [x, y] = k.split(',').map(Number); return !(F.cells[y * F.w + x] & [1, 2, 4, 8][way[k]]); })); });
  ok('a lever has its back to a wall', [0, 1, 2, 3].every(d => V.frontOf('lever', [d]) === (d + 2) % 4));
  const keep = global.MSDDFurniture.altar; global.MSDDFurniture.altar = () => { throw new Error('x'); };
  ok('a piece that fails is drawn the old way', total(spot('altar', [2])) === plain.altar); global.MSDDFurniture.altar = keep;
  ok('nothing random', !/Math\.random|Date\.now/.test(fs2));
  FLOORS.forEach(f => { const P = V.plan(G.packFloor(f.id), M.ZONES[f.zone] || M.ZONES.damp, {}); ok(f.id + ': the whole floor builds with it', Object.values(P.geo).every(g => g.v.every(Number.isFinite))); });
}

console.log('\n[V13] things on the walls and doors, and no clues');
{
  // a straight passage of nine squares, running east, with whatever you put in it
  const lane = (features, hooks, terrain) => { const w = 11, h = 3, cells = new Array(w * h).fill(31); for (let x = 1; x <= 9; x++) cells[w + x] = 1 | 4 | (x === 1 ? 8 : 0) | (x === 9 ? 2 : 0);
    return V.plan({ id: 'lane', w, h, cells, entry: [1, 1], features: features || {}, terrain: terrain || {} }, M.ZONES.damp, Object.assign({ torch: () => false }, hooks || {})); };
  const shape = P => Object.keys(P.geo).map(k => k + ':' + P.geo[k].v.map(n => n.toFixed(4)).join(',')).join('|') + '|' + JSON.stringify(P.flames), count = P => Object.values(P.geo).reduce((a, g) => a + g.count(), 0);
  const bare = lane(); require('../msdd_fittings.js'); const F = global.MSDDFittings, full = lane();
  ok('loaded before the view, and kept for playing offline', src.indexOf('msdd_fittings.js') > 0 && src.indexOf('msdd_fittings.js') < src.indexOf('src="msdd_view3d.js"') && /'\.\/msdd_fittings\.js'/.test(fs.readFileSync('./sw.js', 'utf8')));
  ok('every piece is there', ['doorFrame', 'doorFace', 'banner', 'shelf', 'rack', 'arch', 'fallen', 'ring', 'rib'].every(n => typeof F[n] === 'function'));
  ok('a passage has arches', full.geo.dressed.count() > 0 && bare.geo.dressed.count() === 0);
  const wall = (x, y, d) => d === 0 || d === 2, arch = (x, ft, t) => V.archAt(x, 1, wall, ft, t);
  ok('in every other square, across the way you walk', arch(3) === Math.PI / 2 && arch(4) === null && V.archAt(3, 1, (x, y, d) => d === 1 || d === 3) === 0);
  ok('not in a room, nor at a corner', V.archAt(3, 1, () => false) === null && V.archAt(3, 1, (x, y, d) => d === 0 || d === 1) === null);
  ['trap', 'pit', 'spinner', 'event', 'textTrigger', 'illusion', 'plate', 'monster', 'remains'].forEach(t => ok('an arch stands over a ' + t + ' as over an empty square', arch(3, { type: t }) === arch(3)));
  // (barrels and the like have always kept off squares with something in them; what is new must not add a clue)
  ok('so a hidden trap changes nothing about the arches', [3, 4, 5, 6].every(x => { const P = lane({ [x + ',1']: { type: 'trap' } }, { trapShown: () => false }); return P.geo.dressed.v.length >= 8 && JSON.stringify(V.archAt(x, 1, wall, { type: 'trap' })) === JSON.stringify(V.archAt(x, 1, wall)); }));
  const secret = st => lane({ '5,1': { type: 'secretDoor' } }, { door: () => st });
  ok('a secret door wears no frame, hinges or lock, hidden or found', ['hidden', 'shut', 'open'].every(st => { const keep = { f: F.doorFrame, g: F.doorFace }; let n = 0; F.doorFrame = F.doorFace = () => { n++; }; secret(st); F.doorFrame = keep.f; F.doorFace = keep.g; return n === 0; }));
  const doors = (ft, st) => { const keep = { f: F.doorFrame, g: F.doorFace }, seen = []; F.doorFrame = () => seen.push('frame'); F.doorFace = (k, s) => seen.push(s.locked ? 'locked' : 'plain'); lane({ '5,1': ft }, { door: () => st }); F.doorFrame = keep.f; F.doorFace = keep.g; return seen.join(); };
  ok('a door is dressed on both sides', doors({ type: 'door' }, 'shut') === 'frame,plain,frame,plain'); ok('a locked one shows it', doors({ type: 'door', locked: true }, 'shut') === 'frame,locked,frame,locked'); ok('an open one keeps its frame only', doors({ type: 'door' }, 'open') === 'frame,frame');
  const keep = F.rib; F.rib = () => { throw new Error('x'); }; ok('a piece that fails is left out, and the rest stands', lane().geo.wall.count() === bare.geo.wall.count()); F.rib = keep;
  FLOORS.forEach(f => { const P = V.plan(G.packFloor(f.id), M.ZONES[f.zone] || M.ZONES.damp, {}), again = V.plan(G.packFloor(f.id), M.ZONES[f.zone] || M.ZONES.damp, {}); ok(f.id + ': builds, every point a number, the same each time', Object.values(P.geo).every(g => g.v.every(Number.isFinite)) && shape(P) === shape(again)); ok(f.id + ': under 150,000 triangles', count(P) / 3 < 150000, Math.round(count(P) / 3)); });
  ok('nothing random', !/Math\.random|Date\.now/.test(fs.readFileSync('./msdd_fittings.js', 'utf8')));
}

console.log('\n[V14] the same light in the fights');
{
  const rl = fs.readFileSync('./msdd_relief.js', 'utf8'), df = src.slice(src.indexOf('function drawFigure('), src.indexOf('function drawMini(')), lg = rl.slice(rl.indexOf('var LIT = {}'));
  ok('only in a fight or on a lamplit screen, never on the white flash, and only if the file is there', /if \(typeof MSDDRelief !== 'undefined' && MSDDRelief\.light && \(cst \|\| opts\.lamp\) && !opts\.flash\)/.test(df));
  ok('a figure that cannot be lit is drawn as the library draws it', /catch \(e\) \{ LIT\[key\] = null; \}/.test(lg) && /return LIT\[key\] \|\| spr;/.test(lg));
  ok('each is made once and kept, up to a limit', /LIT\[key\] === undefined/.test(lg) && /LIT_N >= LIT_MAX/.test(lg));
  ok('a mirrored figure is lit from the same side of the screen', /unit3\(flip \? 0\.5 : -0\.5/.test(lg));
  // the torchlight on the plastic, in both the ways the game writes a colour
  const tint = new Function(lg.slice(lg.indexOf('function tintOf('), lg.indexOf('function bake(')) + ' return tintOf;')(), near = (a, b) => a.every((v, i) => Math.abs(v - b[i]) < 1e-9);
  ok('the torchlit colour is read as #rrggbb or rgb()', near(tint({ tint: '#ff8000' }), [1, 128 / 255, 0]) && near(tint({ tint: 'rgb(255, 128, 0)' }), [1, 128 / 255, 0]));
  ok('by as much as the game asks', near(tint({ tint: 'rgb(0,0,0)', tintAmount: 0.8 }), [0.2, 0.2, 0.2]) && near(tint({}), [1, 1, 1]));
}

console.log('\n[V15] the party on the other screens');
{
  const pf = fs.readFileSync('./msdd_portraits.js', 'utf8'), calls = src.match(/MSDDPortraits\.\w+\(/g) || [], guarded = src.match(/if \(typeof MSDDPortraits !== 'undefined'\) MSDDPortraits\.\w+\(/g) || [];
  ok('everything that asks for it: party, packs, sheet, victory, the end of a run, the first screen, the town, a find, and items in three places', ['slot', 'pack', 'sheet', 'party', 'scene', 'find', 'item'].every(n => calls.includes('MSDDPortraits.' + n + '(')) && calls.length === 11);
  ok('and every one does without the file', guarded.length === calls.length);
  const box = { document: {}, window: {} }; new Function('window', 'document', pf)(box.window, box.document); const P = box.window.MSDDPortraits;
  ok('a picture that fails leaves the screen standing', ['slot', 'pack', 'sheet', 'party', 'scene', 'find', 'item'].every(n => { try { P[n]({}, {}); return true; } catch (e) { return false; } }));
  ok('kept for playing offline', /'\.\/msdd_portraits\.js'/.test(fs.readFileSync('./sw.js', 'utf8')) && src.indexOf('<script src="msdd_portraits.js">') > 0);
  ok('hidden from screen readers, and writes no markup', /aria-hidden/.test(pf) && !/innerHTML/.test(pf));
  const sc = fs.readFileSync('./msdd_scenes.js', 'utf8'), S = new Function(sc + '; return DelveScenes;')();
  ok('the three scenes are there, and kept for playing offline', ['gate', 'temple', 'shop'].every(n => typeof S[n] === 'function') && /'\.\/msdd_scenes\.js'/.test(fs.readFileSync('./sw.js', 'utf8')) && src.indexOf('<script src="msdd_scenes.js">') > 0);
  ok('they leave nothing to chance, and read no pixels', !/Math\.random|Date\b|getImageData|https?:/.test(sc));
  const fd = fs.readFileSync('./msdd_finds.js', 'utf8'), FD = new Function(fd + '; return DelveFinds;')();
  ok('every kind of find has a picture, kept for playing offline, with nothing left to chance', ['fountain', 'altar', 'statue', 'remains', 'campsite', 'merchant', 'prisoner'].every(n => typeof FD[n] === 'function') && /'\.\/msdd_finds\.js'/.test(fs.readFileSync('./sw.js', 'utf8')) && !/Math\.random|Date\b|getImageData|https?:/.test(fd));
  const ak = fs.readFileSync('./msdd_ashkeld.js', 'utf8'), AK = new Function(ak + '; return AshkeldScenes;')(), NINE = ['woman', 'well', 'cistern', 'chair', 'shrine', 'drowned', 'ossuary', 'scribe', 'nook'];
  ok('so have the woman prisoner and the Ashkeld events', NINE.every(n => typeof AK[n] === 'function') && /'\.\/msdd_ashkeld\.js'/.test(fs.readFileSync('./sw.js', 'utf8')) && !/Math\.random|Date\b|getImageData|https?:/.test(ak));
  {
    const W = new Function(pf.slice(pf.indexOf('var WORDS ='), pf.indexOf('};', pf.indexOf('var WORDS =')) + 2) + ' return WORDS;')(), line = src.split('\n').find(l => l.startsWith('var BUNDLED_PACK = ')), pack = JSON.parse(line.slice(19).trim().replace(/;$/, ''));
    const said = Object.values(pack.events).map(e => e.text).concat(...pack.floors.map(f => Object.values(f.features).map(x => x.text)));
const mo = fs.readFileSync('./msdd_last_two.js', 'utf8'), MO = new Function(mo + '; return AshkeldMore;')(), gd = fs.readFileSync('./msdd_goods.js', 'utf8'), GD = new Function(gd + '; return DelveGoods;')();
    ok('every Ashkeld event has its picture, by its exact words', Object.values(pack.events).every(e => W[e.text]) && Object.keys(W).every(t => said.includes(t)) && Object.values(W).every(n => AK[n] || FD[n] || MO[n]));
    ok('so does every find it describes itself, but for the merchant, who always has one', pack.floors.every(f => Object.values(f.features).every(x => !FD[x.type] || x.type === 'merchant' || !x.text || W[x.text])));
    // a canvas that only counts, and throws if a picture leaves its state behind
    const pen = () => { let depth = 0, drawn = 0; return new Proxy({}, { get: (t, k) => k === 'depth' ? depth : k === 'drawn' ? drawn : k in t ? t[k] : k === 'save' ? () => { depth++; } : k === 'restore' ? () => { depth--; } : /^create/.test(String(k)) ? () => ({ addColorStop() {} }) : () => { drawn++; }, set: (t, k, v) => { t[k] = v; return true; } }); };
    const paints = id => { const g = pen(); return GD.draw(g, id, 40) === true && g.depth === 0 && g.drawn > 0; };
    ok('every item in the game has a picture', Object.keys(pack.items).every(paints));
    ok('and so has each kind of thing not yet identified', ['weapon', 'armor', 'shield', 'trinket'].every(k => paints('unknown.' + k)) && GD.draw(pen(), 'it.cat.comb', 40) === false);
    // what isn't identified is never shown as itself, and an adventure's own item never borrows ours
    const asked = []; const doc = { createElement: () => ({ style: {}, setAttribute() {}, getContext: () => ({ scale() {} }) }) }, win = {};
    new Function('window', 'document', 'DelveGoods', 'BUNDLED_PACK', pf)(win, doc, { draw: (g, id) => { asked.push(id); return true; } }, pack);
    const row = { insertBefore() {} }, show = it => { asked.length = 0; win.MSDDPortraits.item(row, it); return asked.join(); };
    ok('a cursed ring keeps its secret until it is identified', show({ ref: 'it.ring.fumble', name: 'Ring of Fumbling', slot: 'trinket', unknown: true }) === 'unknown.trinket' && show({ ref: 'it.ring.fumble', name: 'Ring of Fumbling', slot: 'trinket', unknown: false }) === 'it.ring.fumble');
    ok('an adventure\'s own item has no picture of ours', show({ ref: 'it.dagger', name: 'Cat Comb', slot: 'weapon' }) === '' && show({ ref: 'it.dagger', name: 'Dagger', slot: 'weapon' }) === 'it.dagger');
    ok('both files are kept for playing offline, with nothing left to chance', ['msdd_last_two.js', 'msdd_goods.js'].every(n => fs.readFileSync('./sw.js', 'utf8').includes("'./" + n + "'")) && !/Math\.random|Date\b|getImageData|https?:/.test(mo + gd));
  }
  ok('the cats keep only their own temple and shop', /!kp \|\| kp === cat/.test(src));
  ok('the testing buttons sit below the pinned row, not in it', /row\.parentNode\.insertBefore\(wrap, row\.nextSibling\)/.test(src) && !/#startRow \.tp-row/.test(src));
  ok('a figure that only stands there has no poses made', /look\.still = !cst/.test(src) && /!look\.still/.test(fs.readFileSync('./msdd_relief.js', 'utf8')));
}

console.log('\n' + (fail ? 'FAILED' : 'PASSED') + ' \u2014 ' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
