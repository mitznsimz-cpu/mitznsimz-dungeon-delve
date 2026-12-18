// v7.4: the security runner. The game reads saves, parties and adventures from
// files and from browser storage that every page on mitznsimz-cpu.github.io
// shares, so everything that comes in is untrusted. This runner checks the
// rules that keep it in its place:
//   S1  the page's security policy is in step with its script
//   S2  nothing in the game runs text as code or builds handlers from data
//   S3  escaping and numbers: what reaches the page is text, or a number
//   S4  parsing: the keys that reach a prototype never get in
//   S5  a hostile save or party file is rebuilt into plain, sane values
//   S6  storage: the game's own prefix, the move from dev_, the tracker untouched
//   S7  data saved by v7.3.1 (the live version before this one) loads and saves back unchanged
// The browser half (tools/security_check.js) opens every screen with hostile
// values stored and checks no markup, script or web request gets through.
const fs = require('fs');
const path = require('path');
const src = fs.readFileSync('./index.html', 'utf8');
const ws = fs.readFileSync('./msdd_workshop.js', 'utf8');
const CSP = require('../tools/csp.js');

function grab(tag) {
  const re = new RegExp('/\\* ==== ' + tag + ' START ==== \\*/([\\s\\S]*?)/\\* ==== ' + tag + ' END ==== \\*/');
  const mm = src.match(re);
  if (!mm) { console.error('FAIL: ' + tag + ' markers missing'); process.exit(1); }
  return mm[1];
}
const BOOT = grab('BUNDLED PACK') + grab('PACK CORE') +
  '\nvar __L = loadPack(BUNDLED_PACK);' +
  '\nif(!__L.ok){throw new Error("pack invalid: "+__L.errors.join("; "));}\n';
const names = ['safeParse', 'cleanData', 'cleanText', 'cleanNum', 'cleanRun', 'badKey', 'serialise', 'deserialise',
  'importParty', 'unwrapSaveFile', 'describeSave', 'MAX_LEVEL', 'maxBP', 'PACK'];
const S = new Function(BOOT + grab('PARTY CORE') + '\n' + grab('SAVE CORE') + '\n' + grab('WORLD CORE') +
  '\nreturn {' + names.join(',') + '};')();

let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log('  ok   ' + n); } else { fail++; console.log('  FAIL ' + n + (x ? '  -> ' + x : '')); } };

const XA = 'x\');" data-xss="1" onfocus="window.__xss=1" autofocus y="';      // breaks out of an attribute
const XC = "data:image/png;base64,AA'), url('https://xss.invalid/x.png";        // stays in CSS, adds a web address
const XH = '<img src=x data-xss="1" onerror="window.__xss=1">';                // plain markup

console.log('\n[S1] the security policy');
ok('the page carries a policy straight after its charset',
   /<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy" content="/.test(src));
ok('its fingerprints match the script written in the page', CSP.current(src) === CSP.expected(src),
   'run node tools/csp.js');
const pol = CSP.current(src) || '';
ok('scripts: the game\'s own files and fingerprints, nothing inline or evaluated',
   /script-src 'self' 'sha256-/.test(pol) && !/unsafe-inline'[^;]*;\s*style/.test(pol.split('style-src')[0]) && !/unsafe-eval/.test(pol));
ok('nothing is fetched from anywhere', /connect-src 'none'/.test(pol) && /default-src 'none'/.test(pol) && /font-src 'none'/.test(pol));
ok('no plugins, frames, base changes or form posts', /object-src 'none'/.test(pol) && /frame-src 'none'/.test(pol) &&
   /base-uri 'none'/.test(pol) && /form-action 'none'/.test(pol));
ok('one script is written in the page; the rest are files', CSP.inlineHashes(src).length === 1);

console.log('\n[S2] nothing runs text as code');
const game = src.replace(/\/\* ==== BUNDLED PACK START ==== \*\/[\s\S]*?\/\* ==== BUNDLED PACK END ==== \*\//, '');
const files = { 'index.html': game, 'msdd_workshop.js': ws };
['msdd_view3d.js', 'msdd_relief.js', 'msdd_furniture.js', 'msdd_fittings.js', 'msdd_portraits.js', 'msdd_scenes.js', 'msdd_finds.js', 'msdd_ashkeld.js', 'msdd_last_two.js', 'msdd_goods.js', 'msdd_materials.js', 'mitznsimz_minis.js', 'motion.js', 'sound.js', 'sw.js'].forEach(f => { files[f] = fs.readFileSync(f, 'utf8'); });
const bad = [];
Object.keys(files).forEach(f => {
  const t = files[f];
  if (/\beval\s*\(/.test(t)) bad.push(f + ': eval');
  if (/new Function\s*\(/.test(t)) bad.push(f + ': new Function');
  if (/javascript:/i.test(t)) bad.push(f + ': javascript: link');
  if (/set(Timeout|Interval)\(\s*['"`]/.test(t)) bad.push(f + ': timer from a string');
  if (/insertAdjacentHTML|outerHTML\s*=|document\.write/.test(t)) bad.push(f + ': raw HTML writer');
  if (/localStorage\.clear\(/.test(t)) bad.push(f + ': clears all storage');
  if (/indexedDB|BroadcastChannel/.test(t)) bad.push(f + ': another store or channel');
});
ok('no eval, new Function, javascript: links, string timers, HTML writers, or wiping all storage', !bad.length, bad.join('; '));
const markup = src.slice(0, src.indexOf('<script'));
ok('no inline on…= handlers in the page markup', !/\son[a-z]+\s*=/i.test(markup.replace(/<style>[\s\S]*?<\/style>/g, '')));
ok('no inline handlers built in script', !/['"]\s*on(click|load|error|focus|change|input|mouse\w+)=/.test(game + ws));
ok('the only pictures are the game\'s own, built in', !/<img|background-image/.test(game.replace(/<style>[\s\S]*?<\/style>/g, '')) &&
   (game.match(/\.src = /g) || []).length === 3 && /img\.src = SPRITE_DATA;/.test(game) && /img\.src = ATLAS_DATA;/.test(game));
ok('nothing is fetched by the page', !/\bfetch\(|XMLHttpRequest|sendBeacon|new WebSocket|EventSource/.test(game + ws));
ok('no fonts, scripts or style sheets from the web', !/<link[^>]+href="https?:|<script[^>]+src="https?:|@import|@font-face|fonts\.googleapis/.test(src));

console.log('\n[S3] escaping and numbers');
const escSrc = src.match(/function esc\(s\) \{[\s\S]*?\n\s*return[^\n]*\n?[^\n]*\}\); \}/);
const escFn = new Function(escSrc[0] + '\nreturn esc;')();
const numFn = new Function(src.match(/function num\(n\) \{[^\n]*\}/)[0] + '\nreturn num;')();
ok('esc turns all five characters into entities', escFn('&<>"\'') === '&amp;&lt;&gt;&quot;&#39;');
ok('esc of nothing is empty', escFn(null) === '' && escFn(undefined) === '');
ok('an attribute breakout is inert after esc', !/["'<>]/.test(escFn(XA)) && !/<|"/.test(escFn(XH)));
ok('num prints a number, never text', numFn('5') === 5 && numFn(XH) === 0 && numFn('1e3') === 1000 && numFn(Infinity) === 0 && numFn(null) === 0);
const escH = new Function(ws.match(/function escH\(s\) \{[^\n]*\}/)[0] + '\nreturn escH;')();
ok('the Workshop escapes the same five', escH('&<>"\'') === '&amp;&lt;&gt;&quot;&#39;' && escH(null) === '');
// every innerHTML write: no raw value from a character, foe or save goes in unwrapped
const writes = [];
(game + '\n' + ws).split('\n').forEach((l, i) => { if (/innerHTML\s*=/.test(l)) writes.push(l); });
const rawNum = writes.filter(l => /' \+ (ch|c|f|r|sp|it|s)\.(bp|mp|level|xp|gold|charges|round|stats\[k\])\b(?! *[<>=!])/.test(l));
ok('no stat from a character, foe or item is printed raw', !rawNum.length, rawNum.map(l => l.trim().slice(0, 90)).join(' | '));
ok('the Workshop prints a square\'s link through esc', /escH\(me\.at\.join\(','\)\)/.test(ws) && /escH\(ft\.at\.join\(','\)\)/.test(ws));
ok('the Workshop\'s number boxes take only numbers', /value="' \+ \(isFinite\(\+v\) \? \+v : 0\) \+ '"/.test(ws));
ok('the run summary is escaped', /<b>' \+ esc\(l\[1\]\) \+ '<\/b>/.test(src));

console.log('\n[S4] parsing');
const polluted = S.safeParse('{"a":1,"__proto__":{"polluted":1},"constructor":{"prototype":{"polluted":1}},"b":{"__proto__":{"x":1},"prototype":2}}');
ok('__proto__, constructor and prototype keys are dropped', polluted.a === 1 && !Object.prototype.hasOwnProperty.call(polluted, '__proto__') &&
   !Object.prototype.hasOwnProperty.call(polluted, 'constructor') && !Object.prototype.hasOwnProperty.call(polluted.b, '__proto__') &&
   !('prototype' in polluted.b));
ok('and nothing reached Object.prototype', ({}).polluted === undefined && ({}).x === undefined);
const own = JSON.parse('{"__proto__":{"polluted":1},"k":{"constructor":{"y":1}}}');       // what plain JSON.parse lets through
const cleaned = S.cleanData(own);
ok('cleanData drops them from anything parsed elsewhere', !Object.prototype.hasOwnProperty.call(cleaned, '__proto__') &&
   !Object.prototype.hasOwnProperty.call(cleaned.k, 'constructor') && ({}).polluted === undefined);
ok('cleanData keeps plain data exactly', JSON.stringify(S.cleanData({ a: [1, 'b', null, true, { c: 2.5 }], d: '' })) ===
   JSON.stringify({ a: [1, 'b', null, true, { c: 2.5 }], d: '' }));
ok('cleanData turns functions and odd values into nothing', S.cleanData({ f: function () {}, n: NaN }).f === null && S.cleanData({ n: NaN }).n === 0);
let deep = {}; const top = deep; for (let i = 0; i < 100; i++) { deep.d = {}; deep = deep.d; }
ok('a file nested a hundred deep does not take the game down', (() => { try { S.cleanData(top); return true; } catch (e) { return false; } })());
ok('an outsize file is refused before it is read', (() => { try { S.safeParse(' '.repeat(20000001)); return false; } catch (e) { return /too large/.test(e.message); } })());
ok('the Workshop reads its draft and imports through the same door', /function readJSON\(text\)/.test(ws) &&
   /var pk = readJSON\(rd\.result\)/.test(ws) && /var d = readJSON\(localStorage\.getItem\(DRAFT_KEY\(\)\)/.test(ws));
ok('every file the game opens is parsed safely', !/JSON\.parse\((fr|rd)\.result\)/.test(game + ws) &&
   (game.match(/safeParse\(fr\.result\)/g) || []).length === 4);
ok('storage is parsed safely too', /safeParse\(localStorage\.getItem\(mineKey\(\)\)/.test(src) && /cleanMeta\(raw \? safeParse\(raw\)/.test(src) &&
   /var b = safeParse\(raw\);/.test(src) && /var p = raw \? safeParse\(raw\) : null;/.test(src));

console.log('\n[S5] a hostile save is rebuilt');
const fixture = require('./fixtures/live_v7.3.1_storage.json');
const good = JSON.parse(fixture.dev_msdd_save_s1);
const evil = JSON.parse(JSON.stringify(good));
evil.slotName = XH; evil.playtimeSec = XH; evil.threat = XA; evil.lightTurns = '9e999';
evil.party[0].name = XH + XA; evil.party[0].level = XH; evil.party[0].bp = XA; evil.party[0].mp = XC; evil.party[0].xp = '<b>';
evil.party[0].status = [XH, 3, { a: 1 }]; evil.party[0].sex = XA; evil.party[0].rank = XA; evil.party[0].stats = { str: XH, dex: 99999, con: -4, int: '12', pie: null };
evil.party[0].skills = [XH, 7]; evil.party[0].gains = { bp: [XH, 4], mp: 'x' };
evil.run = { n: XH, kills: XA, gold: XC, finds: '3', deepest: -2, extra: XH };
evil.position.x = '3'; evil.party[1].position = 99;
const ds = S.deserialise(JSON.parse(JSON.stringify(evil).replace('"saveFormat"', '"__proto__":{"polluted":1},"saveFormat"')), { packId: good.packId });
ok('it still loads', ds.ok, ds.notes.join(' '));
const c0 = ds.state.party[0];
ok('numbers come back as numbers', typeof ds.state.playtimeSec === 'number' && typeof ds.state.threat === 'number' && ds.state.threat === 0 &&
   [c0.level, c0.bp, c0.mp, c0.xp].every(n => typeof n === 'number' && isFinite(n)) && ds.state.lightTurns === 0);
ok('a name is text, trimmed and capped (60, far above the 14 the screens allow)', typeof c0.name === 'string' && c0.name.length <= 60);
ok('stats are whole numbers in range', ['str', 'dex', 'con', 'int', 'pie'].every(k => Number.isInteger(c0.stats[k]) && c0.stats[k] >= 1 && c0.stats[k] <= 99) && c0.stats.int === 12);
ok('fixed choices are checked against their list', c0.sex === 'female' && (c0.rank === 'front' || c0.rank === 'back') && ds.state.party[1].position === 4);
ok('lists keep only text', c0.status.length === 1 && c0.skills.length === 1 && c0.gains.mp.length === 0 && c0.gains.bp.every(n => typeof n === 'number'));
ok('the run record is rebuilt in its own shape', JSON.stringify(Object.keys(ds.state.run)) === '["n","kills","gold","finds","deepest"]' &&
   Object.values(ds.state.run).every(n => typeof n === 'number') && ds.state.run.finds === 3 && ds.state.run.deepest === 1);
ok('a position must be numbers', S.deserialise(Object.assign({}, good, { position: { floor: 'f1', x: XH, y: 1 } })).ok === false);
ok('nothing reached Object.prototype', ({}).polluted === undefined);
ok('the load card shows no markup from a stored save', (() => { const d = S.describeSave(evil); return !/</.test(String(d.levels) + d.played); })());
const pf = S.importParty({ exportFormat: 1, gold: XH, party: good.party.map((c, i) => Object.assign({}, c, i ? {} : { name: XH, level: XA, stats: { str: XH } })) }, { maxLevel: S.MAX_LEVEL });
ok('a hostile party file is rebuilt the same way', pf.ok && pf.gold === 0 && typeof pf.party[0].level === 'number' && pf.party[0].name.length <= 60);
ok('a party file with an unknown class is refused, not thrown', (() => { try { const r = S.importParty({ exportFormat: 1, party: good.party.map(c => Object.assign({}, c, { class: XH })) }); return r.ok === false && r.notes.length === 1; } catch (e) { return false; } })());
const uw = S.unwrapSaveFile(JSON.parse('{"msddSave":1,"save":{"saveFormat":6,"__proto__":{"polluted":1}},"pack":{"id":"p","constructor":{"x":1}}}'));
ok('a save file\'s adventure is rebuilt too', uw.ok && !Object.prototype.hasOwnProperty.call(uw.pack, 'constructor') && ({}).polluted === undefined);
ok('an adventure inside a save file is checked before it loads', /var fv = validatePack\(filePack\);/.test(src));
ok('an adventure from a file is rebuilt before it is checked', /data = cleanData\(data\);[^\n]*\n\s*var check = validatePack\(data\);/.test(src));

console.log('\n[S6] storage');
const st = src.slice(src.indexOf("var MSDD_NS = '"), src.indexOf('var STORE_MOVE'));
const M = new Function(st + '\nreturn { MSDD_NS: MSDD_NS, moveStorage: moveStorage, STORE_OWN: STORE_OWN };')();
ok('the game keeps its keys under delve_', M.MSDD_NS === 'delve_' && /function slotKey\(id\) \{ return MSDD_NS \+ 'msdd_save_' \+ id; \}/.test(src) &&
   /function mineKey\(\) \{ return MSDD_NS \+ 'msdd_mine'; \}/.test(src) && /function metaKey\(\) \{ return MSDD_NS \+ 'msdd_meta'; \}/.test(src) &&
   /localStorage\.setItem\(MSDD_NS \+ 'prefs'/.test(src) && /MSDD_NS !== 'undefined' \? MSDD_NS : ''\) \+ 'msdd_workshop'/.test(ws));
ok('every key the game writes is built on the prefix', (game.match(/localStorage\.(setItem|getItem|removeItem)\(([^)]*)\)/g) || [])
   .filter(c => !/MSDD_NS|slotKey|mineKey|metaKey|\(k\)|\(k, '1'\)|\(from\)|\(ns \+ name|'dev___t'/.test(c)).length === 0);
const mkLs = init => { const s = Object.assign({}, init); return { s, getItem: k => (k in s ? s[k] : null), setItem: (k, v) => { s[k] = String(v); }, removeItem: k => { delete s[k]; } }; };
const tracker = { enc_party: '[1]', enc_state: '{"r":1}', custom_monsters: '[]', custom_spells: '[]', _parser_payload: 'x',
                  dev_enc_party: '[2]', dev_custom_monsters: '[]', dev_custom_spells: '[]', dev__parser_payload: 'y' };
const others = { prefs: '{"theme":"dark"}', tarokk_prefs: '{"a":1}', partymgr_x: '1' };
const ls = mkLs(Object.assign({}, fixture, tracker, others));
const mv = M.moveStorage(ls, 'delve_');
ok('the first run moves every key of the live version', Object.keys(fixture).every(k => ls.s['delve_' + k.slice(4)] === fixture[k]),
   Object.keys(ls.s).join(','));
ok('and removes the old ones', Object.keys(fixture).every(k => !(k in ls.s)));
ok('the Encounter Tracker\'s keys are untouched', Object.keys(tracker).every(k => ls.s[k] === tracker[k]));
ok('so are other apps\' keys, a bare "prefs" among them', Object.keys(others).every(k => ls.s[k] === others[k]));
const snap = JSON.stringify(ls.s);
M.moveStorage(ls, 'delve_');
ok('running it again changes nothing', JSON.stringify(ls.s) === snap);
const ls2 = mkLs({ msdd_save_s2: '{"old":1}', dev_msdd_save_s2: '{"newer":1}', prefs: '{"sound":true,"view3d":true,"paws":true}' });
M.moveStorage(ls2, 'delve_');
ok('of two old copies the dev_ one (the live game\'s) wins', ls2.s.delve_msdd_save_s2 === '{"newer":1}' && !('msdd_save_s2' in ls2.s));
ok('an old unprefixed "prefs" is taken only when it is the game\'s own', ls2.s.delve_prefs === '{"sound":true,"view3d":true,"paws":true}' && !('prefs' in ls2.s));
const full = mkLs({ dev_msdd_meta: '{"runs":2}' }); full.setItem = () => { throw new Error('QuotaExceededError'); };
M.moveStorage(full, 'delve_');
ok('when storage is full the old key stays, so nothing is lost', full.s.dev_msdd_meta === '{"runs":2}');
ok('the move runs before anything reads storage', src.indexOf('var STORE_MOVE') < src.indexOf('var PREFS = loadPrefs();') &&
   src.indexOf('var STORE_MOVE') < src.indexOf('function readSlot'));
ok('no tracker key name appears in the game', !/enc_|custom_monsters|custom_spells|_parser_payload|encounter_tracker|mtz-table-display/.test(game + ws));

console.log('\n[S7] data saved by v7.3.1 still loads, and saves back unchanged');
['dev_msdd_save_s1', 'dev_msdd_save_auto'].forEach(k => {
  const raw = JSON.parse(fixture[k]);
  const d = S.deserialise(S.cleanData(raw), { packId: raw.packId });
  ok(k + ' loads', d.ok, d.notes.join(' '));
  const back = S.serialise(d.state);
  const strip = o => { const c = JSON.parse(JSON.stringify(o)); delete c.updatedAt; return c; };
  const a = JSON.stringify(strip(raw)), b = JSON.stringify(strip(back));
  ok(k + ' saves back the same, but for the time it was saved', a === b, (() => { for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a.slice(i - 60, i + 40) + ' || ' + b.slice(i - 60, i + 40); return 'length'; })());
});
['dev_msdd_mine', 'dev_msdd_workshop'].forEach(k => {
  ok(k + ' is unchanged by the rebuild', JSON.stringify(S.cleanData(S.safeParse(fixture[k]))) === JSON.stringify(JSON.parse(fixture[k])));
});
const ps = src.slice(src.indexOf('var PREFS = loadPrefs();'), src.indexOf('function savePrefs'));
const P = new Function('localStorage', 'MSDD_NS', src.slice(src.indexOf('function badKey'), src.indexOf('function cleanStats')) + ps + '\nreturn PREFS;')(
  { getItem: () => fixture.dev_prefs }, 'delve_');
ok('dev_prefs comes back exactly', JSON.stringify(P) === fixture.dev_prefs, JSON.stringify(P) + ' vs ' + fixture.dev_prefs);
const R = new Function(BOOT + grab('PARTY CORE') + grab('COMBAT CORE') + grab('SAVE CORE') + grab('WORLD CORE') + grab('EVENT CORE') + grab('TOWN CORE') + grab('RUN CORE') + '\nreturn cleanMeta;')();
ok('dev_msdd_meta comes back exactly', JSON.stringify(R(JSON.parse(fixture.dev_msdd_meta))) === fixture.dev_msdd_meta);

console.log('\n' + (fail ? 'FAILED' : 'PASSED') + ' — ' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
