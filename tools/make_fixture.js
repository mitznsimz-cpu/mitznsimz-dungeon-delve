// Makes a storage fixture: plays a little of the game in a real browser and
// writes every localStorage key the game left behind to a JSON file. Run it on
// the live version before a change to storage, and keep the file: the security
// tests load it into the new version and check nothing is lost on the way.
//
// Usage: node tools/make_fixture.js [index.html] [out.json]
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const file = path.resolve(process.argv[2] || 'index.html');
const out = process.argv[3] || 'tests/fixtures/live_storage.json';

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  await page.goto('file://' + file);
  await page.waitForTimeout(400);
  // the written adventure: a party, a few steps, a save in a slot
  await page.evaluate(() => { startBundled(); suggestParty(); });
  await page.click('#begin');
  await page.waitForTimeout(300);
  await page.evaluate(() => {
    party[0].name = 'Brannoc'; gold = 137;
    saveTo('s1', 'Slot 1'); autosave();
    PREFS.hints = false; savePrefs();
  });
  // an endless delve and a finished run, for the record kept across runs
  await page.evaluate(() => {
    var m = getMeta(); m.runs = 3; m.best = m.best || {}; putMeta(m);
  });
  // an adventure of my own, as the Workshop keeps it
  await page.evaluate(() => {
    var pk = JSON.parse(JSON.stringify(BUNDLED_BASE || BUNDLED_PACK));
    pk.id = 'mine-fixture'; pk.name = 'Fixture Keep'; pk.author = 'Pete'; pk.floors = pk.floors.slice(0, 1);
    mineSave(pk);
  });
  // a Workshop draft in progress: carve a room so the draft is saved
  await page.evaluate(() => {
    var W = window.MSDDWorkshop; if (!W) return;
    W.open(); var d = W.state.draft; d.name = 'Draft Hall';
    edCarve(d.floors[0], 2, 2, 6, 5);
    localStorage.setItem(MSDD_NS + 'msdd_workshop', JSON.stringify(d));
    W.close();
  });
  const store = await page.evaluate(() => {
    var o = {}; for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); o[k] = localStorage.getItem(k); } return o;
  });
  await browser.close();
  if (errs.length) { console.error('page errors:', errs); process.exit(1); }
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, JSON.stringify(store, null, 1));
  console.log('wrote', out, Object.keys(store));
})();
