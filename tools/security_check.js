// The security check in a real browser: the half of the security tests that
// needs a page. Run it before every release, after the gate:
//
//   node tools/security_check.js [index.html]
//
// It serves the game over http (the policy treats file:// differently), then:
//   1  plays the game with nothing stored: no policy refusals, no errors
//   2  stores hostile values under every key the game reads, opens every screen,
//      and checks no markup got in, no handler ran and no web request was made
//   3  feeds files with __proto__ and constructor keys through every file input
//   4  checks the policy itself: an injected onclick does not run, a fetch is refused
//   5  stores what v7.3.1 left behind (tests/fixtures/live_v7.3.1_storage.json)
//      beside the Encounter Tracker's keys, and checks the move to delve_, that the
//      tracker's keys are untouched, and that a save loads and saves back the same
// Requests to xss.invalid are caught and aborted, so nothing is ever sent.
const { chromium } = require('playwright');
const http = require('http');
const path = require('path');
const fs = require('fs');

const ROOT = path.resolve(path.dirname(process.argv[2] || 'index.html'));
const PAGE = path.basename(process.argv[2] || 'index.html');
const fixture = require(path.resolve(__dirname, '..', 'tests', 'fixtures', 'live_v7.3.1_storage.json'));

const XA = 'x\');" data-xss="1" onfocus="window.__xss=1" autofocus y="';
const XC = "data:image/png;base64,AA'), url('https://xss.invalid/x.png";
const XH = '<img src="https://xss.invalid/i.png" data-xss="1" onerror="window.__xss=1">';
const EVIL = XH + XA + XC;

let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log('  ok   ' + n); } else { fail++; console.log('  FAIL ' + n + (x ? '  -> ' + x : '')); } };

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml' };
function serve() {
  return new Promise(res => {
    const srv = http.createServer((q, r) => {
      if (q.url === '/__seed') { r.writeHead(200, { 'Content-Type': 'text/html' }); r.end('<!doctype html><title>seed</title>'); return; }
      const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '') || PAGE);
      if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); r.end(); return; }
      r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r);
    }).listen(0, '127.0.0.1', () => res(srv));
  });
}

/* A hostile copy of everything the game keeps. */
function hostileStore() {
  const save = JSON.parse(fixture.dev_msdd_save_s1);
  save.slotName = EVIL; save.playtimeSec = XH; save.threat = XA; save.updatedAt = EVIL;
  save.party.forEach((c, i) => { c.name = EVIL + i; c.level = XH; c.bp = XA; c.mp = XC; c.xp = XH; c.status = [EVIL]; c.sex = XA; c.rank = XA;
    c.archetype = EVIL; c.variant = EVIL; c.id = EVIL + i; c.skills = [EVIL]; c.gains = { bp: [XH], mp: [XA] }; c.stats.str = XH;
    if (c.equipped.weapon) { c.equipped.weapon.name = EVIL; c.equipped.weapon.charges = XH; c.equipped.weapon.desc = EVIL; }
    c.pack.push({ ref: 'it.potion', name: EVIL, slot: 'none', tags: [EVIL], value: XH, desc: EVIL, charges: XA }); });
  save.run = { n: XH, kills: XA, gold: XC, finds: XH, deepest: XA };
  save.retired = [{ name: EVIL, class: 'fighter', level: XH }];
  save.generated = null;
  const mine = JSON.parse(fixture.dev_msdd_mine);
  const pk = mine['mine-fixture'];
  pk.name = EVIL; pk.blurb = EVIL; pk.author = EVIL;
  pk.floors[0].name = EVIL;
  Object.keys(pk.floors[0].features).forEach(k => { if (/^stairs/.test(pk.floors[0].features[k].type)) delete pk.floors[0].features[k]; });
  pk.monsters = pk.monsters || {};
  const anyMon = Object.keys(pk.monsters)[0];
  pk.monsters['mn.ws.evil'] = Object.assign(JSON.parse(JSON.stringify(pk.monsters[anyMon])), { id: 'mn.ws.evil', name: EVIL, level: 1 });
  pk.items['it.ws.evil'] = Object.assign(JSON.parse(JSON.stringify(pk.items['it.potion'] || pk.items[Object.keys(pk.items)[0]])), { name: EVIL, desc: EVIL });
  const draft = JSON.parse(fixture.dev_msdd_workshop);
  draft.name = EVIL; draft.author = EVIL;
  const f0 = draft.floors[0];
  f0.name = EVIL;
  f0.features['3,3'] = { type: 'teleporter', at: [XH, XA], to: EVIL };
  f0.features['4,3'] = { type: 'lever', id: EVIL, note: EVIL, opens: EVIL };
  f0.features['5,3'] = { type: 'portcullis', needsLever: EVIL };
  f0.terrain['4,4'] = EVIL;
  f0.regions = { r1: { name: EVIL, look: EVIL, habitat: EVIL } };
  draft.items = { 'it.ws.evil': { id: 'it.ws.evil', name: EVIL, slot: 'none', value: XH, desc: EVIL, tags: [], use: { kind: EVIL, dice: [XH, XA, XC] } } };
  draft.monsters = { 'mn.ws.evil': { id: 'mn.ws.evil', name: EVIL, level: XH, defense: XA, bp: [XH, XA, XC], traits: [], attacks: [{ name: EVIL, toHit: XH, damage: [XH, XA, XC] }] } };
  draft.cover = { blurb: EVIL, gold: XH, win: EVIL, winText: EVIL, shop: [EVIL] };
  return {
    delve_msdd_save_s1: JSON.stringify(save), delve_msdd_save_auto: JSON.stringify(save),
    delve_msdd_save_s2: EVIL, delve_msdd_save_s3: JSON.stringify({ saveFormat: XH, party: [EVIL] }),
    delve_msdd_mine: JSON.stringify(mine), delve_msdd_workshop: JSON.stringify(draft),
    delve_msdd_meta: JSON.stringify({ v: 1, runs: XH, unlocked: [EVIL], best: { depth: XA, kills: XH, gold: XC } }),
    delve_prefs: JSON.stringify({ sound: XH, volume: XA, reduce: EVIL, paws: XH, hints: EVIL, hintsSeen: { a: EVIL, b: 1 }, view3d: XA })
  };
}

(async () => {
  const srv = await serve();
  const base = 'http://127.0.0.1:' + srv.address().port + '/';
  const browser = await chromium.launch();

  async function fresh(store) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 } });
    const page = await ctx.newPage();
    const st = { errors: [], refusals: [], outside: [] };
    page.on('pageerror', e => st.errors.push(String(e)));
    page.on('console', m => { const t = m.text(); if (/Refused to|Content Security Policy/i.test(t)) st.refusals.push(t.slice(0, 200));
      else if (m.type() === 'error') st.errors.push(t.slice(0, 200)); });
    await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => { st.outside.push(r.request().url()); r.abort(); });
    if (store) {
      await page.goto(base + '__seed');
      await page.evaluate(s => { Object.keys(s).forEach(k => localStorage.setItem(k, s[k])); }, store);
    }
    await page.goto(base + PAGE);
    await page.waitForTimeout(500);
    return { ctx, page, st };
  }
  const probe = async page => page.evaluate(() => ({ marks: document.querySelectorAll('[data-xss]').length, ran: !!window.__xss, polluted: ({}).polluted !== undefined }));
  const clean = async (name, page, st) => {
    const p = await probe(page);
    ok(name + ': no markup, no handler, nothing sent', !p.marks && !p.ran && !p.polluted && !st.outside.length,
       JSON.stringify(p) + ' ' + st.outside.join(','));
  };

  console.log('\n[B1] an ordinary game, nothing stored');
  {
    const { ctx, page, st } = await fresh(null);
    await page.evaluate(() => { startBundled(); suggestParty(); });
    await page.click('#begin'); await page.waitForTimeout(200);
    await page.evaluate(() => { saveTo('s1', 'Slot 1'); openMenu(); });
    await page.waitForTimeout(100);
    await page.evaluate(() => { document.getElementById('menu').classList.remove('on'); openSheet(party[0]); openInv(); });
    await page.evaluate(() => { var m = Object.keys(PACK.monsters)[0]; startCombat(m); });
    await page.waitForTimeout(300);
    await page.evaluate(() => { if (window.MSDDWorkshop) { MSDDWorkshop.open(); MSDDWorkshop.openLib('items'); } });
    await page.waitForTimeout(300);
    const keys = await page.evaluate(() => Object.keys(localStorage));
    ok('the game runs under its policy with nothing refused', !st.refusals.length, st.refusals.join(' | '));
    ok('and no errors', !st.errors.length, st.errors.join(' | '));
    ok('every key it wrote is its own', keys.length > 0 && keys.every(k => k.indexOf('delve_') === 0), keys.join(','));
    ok('it asked nothing of the web', !st.outside.length, st.outside.join(','));
    await ctx.close();
  }

  console.log('\n[B2] hostile values in every stored key');
  {
    const { ctx, page, st } = await fresh(hostileStore());
    await page.evaluate(() => openChooser()); await page.waitForTimeout(100);
    await clean('the chooser, with its Continue card and my adventures', page, st);
    await page.evaluate(() => { document.getElementById('chooser').classList.remove('on'); openMenu(); });
    await clean('the menu and its save cards', page, st);
    const lr = await page.evaluate(() => { var r = loadFrom('s1'); document.getElementById('menu').classList.remove('on'); redraw(); return r.ok; });
    ok('the hostile save still loads, rebuilt', lr);
    await clean('the party, the map and the look of the square', page, st);
    await page.evaluate(() => openSheet(party[0])); await clean('a character sheet', page, st);
    await page.evaluate(() => { document.getElementById('sheet') && document.getElementById('sheet').classList.remove('on'); openInv(); });
    await clean('the packs and their items', page, st);
    await page.evaluate(() => { document.querySelectorAll('.on').forEach(e => { if (e.id && e.id !== 'app') e.classList.remove('on'); }); openTown(); });
    await clean('the town: training, the shop, the hall', page, st);
    await page.evaluate(() => { document.querySelectorAll('.on').forEach(e => { if (e.id) e.classList.remove('on'); }); var m = Object.keys(PACK.monsters)[0]; startCombat(m); });
    await page.waitForTimeout(300);
    await clean('a fight with the hostile party', page, st);
    await page.evaluate(() => { showVictory(); }); await clean('the victory card', page, st);
    // my adventure: a monster, an item and a floor all named with markup
    await page.evaluate(() => { location.reload(); }); await page.waitForTimeout(600);
    const applied = await page.evaluate(() => { cst = null; var m = mineAll(); var k = Object.keys(m)[0]; var r = applyPack(JSON.parse(JSON.stringify(m[k]))); return r; });
    ok('a hostile adventure of my own still loads', applied, await page.evaluate(() => document.getElementById('packNotes').textContent));
    await page.evaluate(() => { document.getElementById('chooser').classList.remove('on'); suggestParty(); beginDelve(); }); await page.waitForTimeout(200);
    await clean('a floor and an adventure named with markup', page, st);
    await page.evaluate(() => { cst = null; startCombat('mn.ws.evil'); }); await page.waitForTimeout(300);
    await clean('a fight against a monster named with markup', page, st);
    await page.evaluate(() => { cst = null; document.querySelectorAll('.on').forEach(e => { if (e.id) e.classList.remove('on'); }); party[0].pack.push(makeItem('it.ws.evil')); openInv(); });
    await clean('an item named with markup', page, st);
    // the Workshop, with a hostile draft
    await page.evaluate(() => { document.querySelectorAll('.on').forEach(e => { if (e.id) e.classList.remove('on'); });
      var W = MSDDWorkshop; W.state.draft = null; W.open(); W.state.sel = [3, 3]; W.open(); });
    await page.waitForTimeout(200);
    await clean('the Workshop, a teleporter that leads to markup', page, st);
    for (const sq of [[4, 3], [5, 3]]) { await page.evaluate(s => { MSDDWorkshop.state.sel = s; MSDDWorkshop.open(); }, sq); await page.waitForTimeout(60); }
    await clean('a lever and a gate with markup for names', page, st);
    await page.evaluate(() => { MSDDWorkshop.state.tool = 'region'; MSDDWorkshop.state.region = 'r1'; MSDDWorkshop.open(); });
    await clean('a region named with markup', page, st);
    for (const kind of ['items', 'monsters']) {
      await page.evaluate(k => { MSDDWorkshop.openLib(k); var b = document.querySelector('#wsLibList button'); if (b) b.click(); }, kind);
      await page.waitForTimeout(80);
      await clean('the Workshop\'s own ' + kind + ', opened to edit', page, st);
    }
    await page.evaluate(() => MSDDWorkshop.openCover()); await clean('the Workshop\'s cover', page, st);
    ok('nothing in all that was refused by the policy, so nothing tried to run', !st.refusals.length, st.refusals.slice(0, 3).join(' | '));
    ok('and nothing threw', !st.errors.length, st.errors.slice(0, 3).join(' | '));
    await ctx.close();
  }

  console.log('\n[B3] files with __proto__ and constructor keys');
  {
    const { ctx, page, st } = await fresh(null);
    await page.evaluate(() => { startBundled(); suggestParty(); }); await page.click('#begin'); await page.waitForTimeout(200);
    const save = JSON.parse(fixture.dev_msdd_save_s1);
    const poison = o => JSON.stringify(o).replace(/^\{/, '{"__proto__":{"polluted":1},"constructor":{"prototype":{"polluted":2}},');
    const party = { exportFormat: 1, gold: 5, party: save.party };
    const pack = await page.evaluate(() => JSON.parse(JSON.stringify(BUNDLED_BASE || BUNDLED_PACK)));
    pack.id = 'poison'; pack.name = 'Poison';
    const inputs = [['#saveFile', poison({ msddSave: 1, save: JSON.parse(poison(save)) })], ['#impFile', poison(party)],
                    ['#packFile', poison(pack)], ['#choosePackFile', poison(pack)], ['#wsFile', poison(pack)]];
    for (const [sel, body] of inputs) {
      await page.setInputFiles(sel, { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from(body) });
      await page.waitForTimeout(250);
      const p = await probe(page);
      ok('through ' + sel + ': Object.prototype untouched', !p.polluted);
    }
    ok('no errors along the way', !st.errors.length, st.errors.slice(0, 3).join(' | '));
    await ctx.close();
  }

  console.log('\n[B4] the policy itself');
  {
    const { ctx, page, st } = await fresh(null);
    const r = await page.evaluate(async () => {
      var b = document.createElement('div'); b.innerHTML = '<button id="evilBtn" onclick="window.__inl=1">x</button>'; document.body.appendChild(b);
      document.getElementById('evilBtn').click();
      var s = document.createElement('script'); s.textContent = 'window.__sc=1'; document.body.appendChild(s);
      var fetched = await fetch('https://xss.invalid/beacon').then(() => 'sent', e => 'refused');
      var img = new Image(); img.src = 'https://xss.invalid/pixel.png';
      await new Promise(r => setTimeout(r, 300));
      return { inl: !!window.__inl, sc: !!window.__sc, fetched: fetched };
    });
    ok('an injected onclick does not run', !r.inl);
    ok('an injected script does not run', !r.sc);
    ok('a fetch to another site is refused', r.fetched === 'refused');
    ok('the browser says why', st.refusals.length >= 2, st.refusals.length + ' refusals');
    await ctx.close();
  }

  console.log('\n[B5] data saved by v7.3.1, beside the Encounter Tracker');
  {
    const tracker = { enc_party: '[{"n":"Pete"}]', enc_state: '{"round":3}', custom_monsters: '[{"name":"Grick"}]', custom_spells: '[]',
                      _parser_payload: 'payload', dev_enc_party: '[{"n":"dev"}]', dev_custom_monsters: '[]', dev_custom_spells: '[]', dev__parser_payload: 'p',
                      prefs: '{"theme":"another app"}' };
    const { ctx, page, st } = await fresh(Object.assign({}, fixture, tracker));
    const after = await page.evaluate(() => { var o = {}; Object.keys(localStorage).forEach(k => { o[k] = localStorage.getItem(k); }); return o; });
    ok('every key the live version wrote is now under delve_, unchanged', Object.keys(fixture).every(k => after['delve_' + k.slice(4)] === fixture[k]));
    ok('the old keys are gone', Object.keys(fixture).every(k => !(k in after)));
    ok('every Encounter Tracker key is exactly as it was', Object.keys(tracker).every(k => after[k] === tracker[k]));
    const cont = await page.evaluate(() => { var c = continueSlot(); return c && c.slot; });
    ok('after the move the game offers to continue the saved game', cont === 'auto' || cont === 's1', String(cont));
    const rt = await page.evaluate(() => {
      var before = localStorage.getItem(MSDD_NS + 'msdd_save_s1');
      var r = loadFrom('s1'); if (!r.ok) return { ok: false, notes: r.notes };
      saveTo('s1', 'Slot 1');
      var a = JSON.parse(before), b = JSON.parse(localStorage.getItem(MSDD_NS + 'msdd_save_s1'));
      ['updatedAt', 'playtimeSec'].forEach(k => { delete a[k]; delete b[k]; });
      return { ok: true, same: JSON.stringify(a) === JSON.stringify(b), a: JSON.stringify(a).length, b: JSON.stringify(b).length };
    });
    ok('the live version\'s save loads and saves back the same (but for its clock)', rt.ok && rt.same, JSON.stringify(rt));
    const kept = await page.evaluate(() => ({ mine: JSON.stringify(mineAll()) === localStorage.getItem(MSDD_NS + 'msdd_mine'),
      meta: JSON.stringify(getMeta()) === localStorage.getItem(MSDD_NS + 'msdd_meta'),
      prefs: (savePrefs(), localStorage.getItem(MSDD_NS + 'prefs')) }));
    ok('my adventures read back exactly', kept.mine);
    ok('the run record reads back exactly', kept.meta);
    ok('the settings save back exactly', kept.prefs === fixture.dev_prefs, kept.prefs);
    await page.evaluate(() => { MSDDWorkshop.open(); MSDDWorkshop.close(); });
    const dr = await page.evaluate(() => JSON.stringify(MSDDWorkshop.state.draft));
    ok('the Workshop draft opens as it was left', dr === fixture.dev_msdd_workshop);
    await page.reload(); await page.waitForTimeout(500);
    const again = await page.evaluate(() => { var o = {}; Object.keys(localStorage).forEach(k => { o[k] = localStorage.getItem(k); }); return o; });
    ok('a second visit moves nothing again and the tracker\'s keys still stand', Object.keys(tracker).every(k => again[k] === tracker[k]) &&
       !Object.keys(again).some(k => /^dev_msdd_/.test(k)));
    ok('no errors, nothing refused', !st.errors.length && !st.refusals.length, st.errors.concat(st.refusals).slice(0, 3).join(' | '));
    await ctx.close();
  }

  await browser.close(); srv.close();
  console.log('\n' + (fail ? 'SECURITY CHECK FAILED' : 'SECURITY CHECK PASSED') + ' — ' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})();
