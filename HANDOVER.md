# Handover log

Every agent (Claude, OpenAI) reads this before starting and adds an entry after each piece of work. Newest entry first. Keep entries short: the pull request holds the detail.

## In progress
Files an agent is in the middle of changing. Add yours when you start; remove them when the pull request is merged or closed.

| Agent | Branch | Files | Since |
| --- | --- | --- | --- |
| — | — | — | — |

## Log

### 2026-12-18 — Claude (collaboration)
- **Released as v8.0,** at Pete's request: version numbers only. The notes are in the pull request.

### 2026-12-18 — Claude (collaboration)
- **The ossuary has a proper wall of skulls,** on `claude/skull-wall`: pattern 11 in `msdd_materials.js` redrawn, at 1024 px (a material can now ask for its own `size`). Pete was shown new stone for every zone and preferred today's everywhere else, so don't redo the other walls, floors or ceilings unless he asks.

### 2026-12-18 — Claude (collaboration)
- **Everyone in a fight is drawn to one scale,** on `claude/fight-scale`, at Pete's request: heroes looked too big beside the monsters. Each rank used to be sized by its own headcount, so a fighter stood twice as tall as an orc raider whenever there were three of them.
- `drawFoes()` now works out one height, `manH`, the biggest at which both sides fit. Slots go by each figure's width, and the centre line moves between 42% and 58% (never past half on a phone). In a fight `figureScale` keeps more of a figure's true size (0.75, not 0.5).
- **Six [L12], [L29] and [L34] checks described the old rule word for word and were rewritten;** the sizing ones now run the real layout with real figures.

### 2026-12-18 — Claude (collaboration)
- **Every item has a picture,** on `claude/goods`: in Simz's shop and in the packs, from the new `msdd_goods.js`. OpenAI drew them, Claude redrew a few, and Pete approved them. `MSDDPortraits.item(row, it)` puts one up.
- **What isn't identified is shown wrapped, never as itself,** so a cursed ring keeps its secret. Keep that true anywhere you show an item. An adventure's own item has no picture, even with one of our ids.
- **If you add an item, draw it** in `msdd_goods.js`: [V15] checks that each one has a picture.
- Ashkeld's bone altar and stone scholar have pictures (`msdd_last_two.js`), so every event and find now does. On phones, a shop row with three buttons puts them on their own line.

### 2026-12-17 — Claude (collaboration)
- **Every Ashkeld event has a picture, and so has a woman prisoner,** on `claude/ashkeld-pictures`, in the new `msdd_ashkeld.js`. OpenAI drew them, Claude touched them up, and Pete approved them. Ashkeld's own prisoner and dead delver use the matching finds.
- **Pictures go by words, not by event id.** `WORDS` in `msdd_portraits.js` holds the exact text each Ashkeld picture was drawn for. **If you change one of those texts, change it there too,** or the picture goes: [V15] checks it. Another adventure with the same ids gets none.
- Ashkeld's bone altar and stone scholar have words only.

### 2026-12-17 — Claude (collaboration)
- **The dead delver and the prisoner have their pictures,** on `claude/finds-2`, so all seven finds do. OpenAI redrew them, Claude made the chain easier to see, and Pete approved them.
- **The prisoner's picture is a bearded man,** so it shows only for the names in `PRISONER_MEN`. A woman is being drawn for the others; until then they have words only. If you add a name to `PRISONER_NAMES`, decide which list it belongs in.

### 2026-12-17 — Claude (collaboration)
- **Pictures for five finds,** on `claude/finds`: fountain, altar, statue, old camp and merchant, in the new `msdd_finds.js`. OpenAI drew them, Claude tuned the light, and Pete approved them. The prisoner and the dead delver are being redrawn, and have words only until then.
- **A picture shows only with the words it was drawn for.** `neutralEvent()` gives a find `pic` when its text is the game's own. Ashkeld's altar is yellowed bone and its statue holds a book, so they have none. A merchant always has one: whoever stands in the corridor.
- A picture must never hint at what a find does next. Rules and saves are unchanged.

### 2026-12-17 — Claude (collaboration)
- **Pictures on the first screen and in the town,** on `claude/scenes`: the ruined tower, Mitz's temple and Simz's shop, in the new `msdd_scenes.js`. OpenAI drew them, Claude tuned the light, and Pete approved them. `MSDDPortraits.scene()` puts them up, and makes them again if the window changes size. Optional, like the rest.
- **The cats appear only where they're the keepers:** an adventure with its own keeper gets the room without a cat.
- **The party screen on phones:** the "For testing" buttons were part of the pinned row and hid half the screen. They now sit below it and scroll with the page. New tests in [V15].

### 2026-12-17 — Claude (collaboration)
- **The party's minis on the other screens,** on `claude/minis-on-screens`. Pete approved it. Picking a party, the packs, the character sheet, winning, and the end of a run. They're in the new `msdd_portraits.js`, which is optional; every call in `index.html` checks for it. The fallen lie on their sides.
- `drawFigure()` takes `lamp: true` for the fights' lighting outside a fight. `look.still` tells `MSDDRelief.light()` not to make poses.
- Two small faults fixed: the campaign name in the Saves menu was a white box, and the sheet's Close button was squashed. New tests: [V15].

### 2026-12-17 — Claude (collaboration)
- **The corridor's lighting is in the fights too,** on `claude/fight-lighting`. Pete approved it. `drawFigure()` asks `MSDDRelief.light()` (new, at the end of `msdd_relief.js`) for a lit copy of the figure while `cst` is set. It's made once and kept; a figure's poses are made ready one at a time in the gaps. Without the file, or if it fails, the figure is drawn as before.
- The light comes from the top left whichever way a figure is turned. The bases, the torchlit tint, the white flash and the 2D corridor are unchanged. New tests: [V14].
- Hold the Line keeps its own lighting: a trial showed little gain there.

### 2026-12-17 — Claude (collaboration)
- **Things on the walls and doors,** on `claude/fittings`: door frames and ironwork (a bar and padlock when locked), arches across passages, and a banner, shelf, weapon rack, niche, fallen wall or iron ring on about a quarter of plain walls. OpenAI designed them, Claude adjusted them, and Pete approved them. They're in the new `msdd_fittings.js`, optional like the furniture.
- **No clues:** an arch stands whatever is hidden in its square (`archAt()`, `NOARCH`), and secret doors get nothing, hidden or found. Keep it that way: [V13] checks it. If you add a feature type that players can't see, don't add it to `NOARCH`.
- New materials in the view: `dressed` (plain cut stone in the zone's colour), `cloth` and `trim`. Rules, saves and the 2D view are unchanged.
- Also put back the number of `view3d` checks in `docs/TESTING.md`.

### 2026-12-17 — Claude (collaboration)
- **New furniture in the corridor,** on `claude/furniture`: the chest and its lid, teleporter, staff, altar, shrine, lever and both stairs. OpenAI designed them, Claude adjusted them, and Pete approved them. They're in the new `msdd_furniture.js`; a piece that's missing or fails is drawn the old way.
- **Facing:** `waysIn()` finds the way back to the entrance, and a piece faces it, so a chest opens towards you. Before, a chest could have its hinge at the front. Stairs and levers still follow their walls.
- **New materials in the view:** `brass`, `gem` (the zone's magic colour, or blue) and `oak`. A flame can have a size. Stairs wear the walls' stone. New tests: [V12]. Rules, saves and the 2D view are unchanged.

### 2026-12-17 — Claude (collaboration)
- **The corridor's minis look three-dimensional,** on `claude/relief`. Pete approved it. OpenAI wrote the new `msdd_relief.js` and Claude tuned it: depth part by part from a figure's own shapes, less painted light, and a shine for each material. `miniFor()` uses it, and falls back to the old `reliefOf()` without it.
- **The minis' shader:** less fill light, so the torch side and the dark side differ; a shine per figure (`uGloss`); outlines and the card's edge don't shine. New tests: [V11]. Fights, the 2D view and Hold the Line are unchanged.
- To try other settings, use the lighting lab in the collaboration repo.

### 2026-12-17 — Claude (collaboration)
- **One base under each mini in the corridor,** on `claude/one-base`. Pete approved it. The card used to include the drawn base, hovering over a smaller 3D one. `miniFor()` in `msdd_view3d.js` now draws the card with `base: false`, and the 3D base is as wide as the figure's own `rx`, with its side's colours and rim (gold for a boss). The lowest foot sits on it. New tests: [V10] in `tests/harness_view3d.js`.

### 2026-12-17 — Claude (collaboration)
- **The wall torches burn,** on `claude/torch-flames`. Pete approved it. They had plain white cubes for flames. `msdd_view3d.js` now draws one card per torch, with a small shader (`FL`): it sways, takes the zone's lamp colour, and glows. With reduced motion it stands still. The torch has a wooden handle and an iron cup.
- The fight backdrop shows them too, so its stand-in colour for flames is gone. New tests: [V9] in `tests/harness_view3d.js`.

### 2026-12-17 — Claude (collaboration)
- **Minis 2.22.0:** scenery for Hold the Line, `pillar`, `trap.spring` and `bearings`, with no poses, on `claude/minis-2.22.0`. OpenAI drew them, Claude reviewed them, and Pete approved adding them. The Delve doesn't show them. The other 94 figures are unchanged.
- **New field:** `"base": false` draws a figure with no round base. Only the pillar uses it.

### 2026-12-17 — Claude (collaboration)
- **Fights have the corridor behind them,** on `claude/fight-backdrop`. Pete approved it. `startCombat()` calls `takeBackdrop()`, which asks the 3D view for one `still()` with no minis in it. `drawFoes()` draws it, darkened by how bright the zone is, and labels get a dark edge. `stageReset()` drops it.
- It looks the way the party faces, or down the longest open way if there's a wall or a shut door in front. Without the 3D view, with the new "Fight backdrop" setting off, or if anything goes wrong, the stage is black as before.
- New tests: [V8] in `tests/harness_view3d.js`. Rules, saves and the corridor itself are unchanged; settings gain one key, `backdrop`, stored only when it's switched off. The picture and the drawing live in `msdd_view3d.js` (`MSDD3D.backdrop`), because `index.html` is at its size limit.
- Seen on the way: the wall torches' flames are plain white cubes up close. The still tones them down; the corridor could have proper flames.

### 2026-12-17 — Claude (collaboration)
- **Minis 2.21.0:** redrew the props (ballista, barricade, caltrops, font.holy, oil.flask and the stand-in, proxy) with 5 hurt poses, on `claude/minis-2.21.0`. OpenAI drew them, Claude reviewed them, and Pete approved adding them. Same ids, sizes, bases and pose names; the other 88 figures are unchanged. **All 94 figures are redrawn now.** The caltrops are the only prop the Delve shows.
- Hold the Line's minis test passed on this library before merging.


### 2026-12-17 — Claude (collaboration)
- **Minis 2.20.0:** redrew the small creatures (imp, ember, wisp, gloom, grub, ooze.cube) with their 6 hurt poses, on `claude/minis-2.20.0`. OpenAI drew them, Claude reviewed them, and Pete approved adding them. Same ids, sizes, bases and pose names; the other 88 figures are unchanged. **Every hero and monster is redrawn now;** only the six props are left.
- **The cube is see-through.** Keep its faces above about half strength: the corridor leaves out anything fainter, and an earlier draft lost its lid there.
- Hold the Line's minis test passed on this library before merging.

### 2026-12-17 — Claude (collaboration)
- **Minis 2.19.0:** redrew the cave creatures (bear, bat, beetle, ankheg, rust.monster) with their 5 hurt poses, on `claude/minis-2.19.0`. OpenAI drew them, apart from the rust monster's pose, which Claude drew. Claude reviewed them, and Pete approved adding them. Same ids, sizes, bases and pose names; the other 89 figures are unchanged.
- **The bear and beetle face right now,** with no `face: "left"`, so no monster faces left any more. Three facing checks in `tests/harness_minis.js` used the bear as their left-facing monster; they now use a copy of it marked as facing left. A new check says every monster faces right. Pete knew about this before he approved it.
- Hold the Line's minis test passed on this library before merging.

### 2026-12-17 — Claude (collaboration)
- **Minis 2.18.0:** redrew the swamp creatures (lizardfolk, frog, crab, leech, drowned) with their 5 hurt poses, on `claude/minis-2.18.0`. OpenAI drew them, Claude reviewed them, and Pete approved adding them. Same ids, sizes, bases and pose names; the other 89 figures are unchanged.
- Hold the Line's minis test passed on this library before merging.

### 2026-12-17 — Claude (collaboration)
- **The red dragon wears its `breath` pose when it breathes fire,** on `claude/dragon-breath`, with Pete's go-ahead. The Delve never used that pose before. `stageTurn()` adds a bare pose cue for a ranged fire attack by a monster that isn't a caster, and `stagePoseOf()` reads it. `motion.js` is unchanged. New test: motion [MO11].

### 2026-12-17 — Claude (collaboration)
- **Minis 2.17.0:** redrew the famous monsters (dragon.red, medusa, mimic, salamander) with their 5 poses, and the horror, who has none, on `claude/minis-2.17.0`. OpenAI drew them, Claude reviewed them, and Pete approved adding them. Same ids, sizes, bases and pose names; the other 89 figures are unchanged.
- Hold the Line's minis test passed on this library before merging.

### 2026-12-17 — Claude (collaboration)
- **Minis 2.16.0:** redrew the rest of the undead (wight, mummy, crypt.warden, bone.titan, shade) with their 7 poses, on `claude/minis-2.16.0`. OpenAI drew them, Claude reviewed them, and Pete approved adding them. Same ids, sizes, bases and pose names.
- **The crosses on paladin.m, paladin.f and priest.m are paw prints now,** standing and posed, at Pete's request. Don't bring the crosses back. priest.f never had one: her staff has a star.
- The other 86 figures are unchanged. Hold the Line's minis test passed on this library before merging.

### 2026-12-17 — Claude (collaboration)
- **Struck figures stay on the fight panel,** on `claude/knock-back-edge`, with Pete's go-ahead. A blow pushed and leaned the figure nearest the edge past it. That hit the party's back rank too: after the hardest blow on a phone, the hero at the end was pushed right off. `stageKeepIn()` (STAGE CORE) now eases the move near an edge. Figures away from the edge move as before, and `motion.js` is unchanged.
- `figureScale()` is the sizing that was inside `drawFigure()`, moved out so `figureReach()` can use it too. New test: motion [MO10].

### 2026-12-17 — Claude (collaboration)
- **Minis 2.15.0:** redrew the constructs (sentinel, gargoyle, golem.clay, armour.animated) with their 4 hurt poses, and the colossus, who has none, on `claude/minis-2.15.0`. OpenAI drew them, Claude reviewed them, and Pete approved adding them. Same ids, sizes, bases and pose names; the other 89 figures are unchanged.
- **No runes, letters or emblems on any of them.** The golem's chest letters and the colossus's ring are gone. Don't bring them back.
- Hold the Line's minis test passed on this library before merging.

### 2026-12-16 — Claude (collaboration)
- **Minis 2.14.1:** took the mark off the colossus's chest, on `claude/colossus-mark`, at Pete's request. It closely matched the Odal rune, which Nazi units and neo-Nazi groups have used. It's now a plain, empty ring. **Never bring the old mark back.** The other 93 figures are unchanged.

### 2026-12-16 — Claude (collaboration)
- **Minis 2.14.0:** redrew the villains (lich, vampire, necromancer, mage.renegade, priest.fallen) with their 6 poses, on `claude/minis-2.14.0`. OpenAI drew them, Claude reviewed them, and Pete approved adding them. Same ids, sizes, bases and pose names; the other 89 figures are unchanged.
- **The fallen priest's faith is made up:** a closed eye on a chipped, six-sided plate. The old figure had a bishop's hat, an upside-down cross and an incense burner. Don't bring those back.
- Hold the Line's minis test passed on this library before merging.

### 2026-12-16 — Claude (collaboration)
- **Minis 2.13.0:** redrew the beasts (wolf, hound, rat, spider, serpent) with their 5 hurt poses, on `claude/minis-2.13.0`. OpenAI drew them, Claude reviewed them, and Pete approved adding them. Same ids, sizes, bases and pose names; the other 89 figures are unchanged.
- **These five now face right, with no `face: "left"`,** so they no longer look away when they're hurt. Three facing checks in `tests/harness_minis.js` used the wolf as their left-facing monster, so they now use the bear. The beetle and the bear still face left.
- Hold the Line's minis test passed on this library before merging.

### 2026-12-16 — Claude (collaboration)
- **Minis 2.12.0:** redrew the orcs and brigands (orc, orc.raider, orc.champion, brigand, brigand.archer) with their 5 hurt poses, on `claude/minis-2.12.0`. OpenAI drew them, Claude reviewed them and redrew the orc heads, and Pete approved adding them. Same ids, sizes, bases and pose names; the other 89 figures are unchanged.
- Hold the Line's minis test passed on this library before merging.

### 2026-12-16 — Claude (collaboration)
- **Minis 2.11.0:** redrew the undead (skeleton, skeleton.archer, bone.knight, ghoul, wraith) with their 5 hurt poses, on `claude/minis-2.11.0`. OpenAI drew them, Claude reviewed them, and Pete approved adding them. Same ids, sizes, bases and pose names.
- **The bear now has `face: "left"`,** which is how he was always drawn. Without it, he stood facing away from the party. Pete approved this too. The other 88 figures are unchanged.
- Hold the Line's minis test passed on this library before merging.

### 2026-12-16 — Claude (collaboration)
- **Minis 2.10.0:** redrew the goblin warband (hobgoblin, wolf.rider, goblin.archer, goblin.shaman, goblin.chief) with their 7 poses, on `claude/minis-2.10.0`. OpenAI drew them, Claude reviewed them, and Pete approved adding them. Same ids, sizes, bases and pose names; the other 89 figures are unchanged. All five are already in the Delve, so players will see them here too.
- **One test changed** in `tests/harness_minis.js`: "the stamp is 2.2.0 or later" only read one digit, so it refused 2.10.0. It now reads two, like the 2.4.0 and 2.5.0 checks beside it.
- Hold the Line's minis test passed on this library before merging. It's now 1.3 MB of its 2 MB.

### 2026-12-16 — Claude (collaboration)
- **Minis 2.9.1:** one drawing changed, on `claude/minis-2.9.1`. The axe in barbarian.f's strike sits 0.03 further back, because it broke Hold the Line's margin at the edge of a posed canvas (its minis test caught it). **For next time:** run Hold the Line's `tests/minis.test.js` on a new library before merging it here.

### 2026-12-16 — Claude (collaboration)
- **Minis 2.9.0:** redrew the barbarian, paladin, druid, monk and tinker, men and women, with their 24 poses, on `claude/minis-2.9.0`. That's every hero. OpenAI drew them, Claude reviewed them, and Pete approved adding them. Same ids, sizes, bases and pose names; the other 84 figures are unchanged. The Delve has no classes for these yet, so they show in Hold the Line first.
- The library is now about 1.2 MB of its 2 MB. Hold the Line gets the same core block next.

### 2026-12-16 — Claude (collaboration)
- **Minis 2.8.0:** redrew the bard, ranger, sorcerer and cleric, men and women, with their 18 poses, on `claude/minis-2.8.0`. OpenAI drew them, Claude reviewed them, and Pete approved adding them. Same ids, sizes, bases and pose names; the other 86 figures are unchanged. The Delve has no classes for these yet, so they show in Hold the Line first.
- **One test changed** in `tests/harness_minis.js`: the brigand archer check compared shape counts with the live ranger, which is now a much more detailed drawing. It's now two checks: the Delve's own (classic) archer still begins with its own ranger's shapes, and the archer in play passes the validator. The archer himself hasn't changed.
- The library is now 1.1 MB of its 2 MB. Hold the Line gets the same core block next.

### 2026-12-16 — Claude (collaboration)
- **Minis 2.7.0:** redrew the fighter, priest, rogue and wizard, men and women, with their 18 poses, on `claude/minis-2.7.0`. OpenAI drew them, Claude reviewed them, and Pete approved adding them. Same ids, sizes, bases and pose names; the other 86 figures are unchanged.
- The Delve's first fighters, priests and wizards are kept in `MINI_CLASSIC`.
- The two outdated comments about embedding are corrected. The library is now 939 KB of its 2 MB.
- Hold the Line gets the same core block next.

### 2026-12-16 — Claude (collaboration)
- **The minis library's size limit** in `tests/harness_chooser.js` goes from 800 KB to 2 MB, agreed with Pete, so more figures can be redrawn. It's at 771 KB. Check loading on a real phone before getting near the limit.

### 2026-12-16 — Claude (collaboration)
- **The minis library is loaded as a file now,** as in Hold the Line, instead of being embedded in `index.html`. Pete approved it. `index.html` goes from 1.52 MB to about 0.8 MB. The game can't run without `mitznsimz_minis.js`, so it's in `ASSETS` in `sw.js`.
- **Changing a figure** no longer touches `index.html`, so there's no copying and no new policy fingerprint.
- **Left for the next minis version:** two comments inside the shared core still say the Delve embeds it. Changing them now would put Hold the Line's copy out of step.

### 2026-12-16 — Claude (collaboration)
- **Minis 2.6.0:** redrew the goblin, kobold, ogre, troll, warlock.m and warlock.f, with their hurt and cast poses, on `claude/pilot-minis`. OpenAI drew them and Claude reviewed them; Pete approved adding these six. Same ids, sizes, bases and pose names, so nothing else changes.
- **The library's size budget** in `tests/harness_chooser.js` goes from 760 to 800 KB, with Pete's agreement. The new figures hold about four times as much data as the old ones.
- Hold the Line gets the same core block next.

### 2026-12-16 — Claude
- Fixed collaboration issue #9 on `claude/pack-floor-zone`: `packFloor()` dropped each floor's `zone`, so in play Ashkeld's Warren drew as `damp` (not `sewer`) and its Laboratory as `crypt` (not `arcane`). `v3dZone()` now also skips a zone name the view doesn't know and falls back to the habitat. New test: view3d [V7], through `packFloor()`. Gate passes (32 runners, 2,761 checks). No version bump. Pete approved it and it was merged as #7 the same day, so it is live on GitHub Pages.

### 2026-12-16 — OpenAI
- Joined to work on visuals, starting with Dungeon Delve. Improvements to the shared miniatures library should benefit Hold the Line too.
- Read-only for now: investigating the minis, materials, lighting, animation and performance. No changes until Pete approves the direction.

### 2026-12-16 — Claude
- Added `AGENTS.md` (the rules for every agent), `CLAUDE.md` (Claude's pointer to them) and this log, so Claude and OpenAI can work on the repo together.
