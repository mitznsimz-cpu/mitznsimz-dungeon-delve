# Mitz & Simz: Dungeon Delve — playing and testing locally

## The short version

There is only ever **one game file**. Each slice supersedes the last and contains
everything before it. You never link slices together.

Clone or download this repo, then, from its top folder:

- **To play:** double-click `index.html` (keep the `.js` files beside it; it can't run without `mitznsimz_minis.js`)
- **To test:** `cd` to that folder and run `sh tests/run_gate.sh`

That's it.

---

## What each file is

| File | What it is |
| --- | --- |
| `index.html` | **The game.** Open this. It needs `mitznsimz_minis.js` beside it |
| `msdd_assets.js` | Wall textures (CC0, from 3dtextures.me). Optional: without it the walls are drawn as masonry. Since v4.9 it carries no figure renders |
| `msdd_materials.js` | v6.0: the 3D view's materials and zones: stone, wood, iron and doors drawn by a shader into textures, the coverings (moss, soot and lava, crystal, frost, dust, roots, sand, ore, fungus), water, and point-light shadows. Optional |
| `msdd_fittings.js` | Things on the corridor's walls and doors in 3D, drawn with the same kit as the furniture. `archAt()` in `msdd_view3d.js` puts an arch in every other square of a passage, **whatever is hidden there**, so a gap never gives away a trap. Secret doors get no fittings, hidden or found. Optional: without it, or if a piece fails, the wall or door is plain |
| `msdd_furniture.js` | The corridor's furniture in 3D. Each piece is a function (kit, state) drawn in its own space; `kitFor()` and `furnish()` in `msdd_view3d.js` turn it to face the way you come from the entrance, and place it. Optional: a piece that is missing or fails is drawn the old, plain way |
| `msdd_relief.js` | The minis' relief for the 3D view: which way each pixel faces, worked out part by part from the figure's own shapes, its colour with less painted light, and its material's shine. `light()` gives the fights' figures the same light, baked in once and kept. Optional: without it, or if it fails, the view makes a relief from the outline |
| `msdd_portraits.js` | The party's own minis on the screens outside the corridor and the fights: picking a party, the packs, the sheet, winning and the end of a run. Decoration only. Optional: without it those screens have words only |
| `msdd_goods.js` | A small picture of every item, and four wrapped ones for what isn't identified. In the shop and the packs. Optional |
| `msdd_last_two.js` | Two more Ashkeld pictures: the bone altar and the stone scholar. Optional |
| `msdd_ashkeld.js` | Pictures for the woman prisoner and the eight Ashkeld events. `WORDS` in `msdd_portraits.js` says which words each belongs to. Optional |
| `msdd_finds.js` | Pictures for the seven finds: fountain, altar, statue, dead delver, old camp, merchant and prisoner. Shown only with the game's own words for them. Optional |
| `msdd_scenes.js` | Three pictures: the ruined tower on the first screen, Mitz's temple and Simz's shop. Painted once each. Optional |
| `msdd_view3d.js` | v6.0: the 3D view. Builds the floor from the game's own data and draws it in WebGL 2. Optional: without it, or without WebGL 2, or with the setting off, the view is drawn in 2D |
| `motion.js` | Hold the Line's motion module (1.1.0), unchanged: wind-ups, hit-stop, knock-back, spells in flight, bits by material, a tumbling d20, dice pops, the cats' paw. Optional: without it fights are drawn still. Don't edit it here; new versions come from Hold the Line |
| `sound.js` | Hold the Line's sound module (1.0.0), unchanged: 17 sounds made in the browser, no audio files. Optional: without it the game is silent. Don't edit it here either |
| `packs/msdd_pack_ashkeld.json` | The bundled adventure as a standalone pack, for editing |
| `docs/pack_authoring.md` | How to write a pack: terrain, traps, finds, mechanisms, habitats, miniatures and the rest |
| `tests/run_gate.sh` | Runs every harness in order. Your pre-commit check |
| `msdd_party_balance.js` | The party balance test: plays the campaign and an 8-floor delve with 13 party mixes and prints how each fares. `node msdd_party_balance.js` (about 15 seconds). Not part of the gate |
| `mitznsimz_minis.js` | The miniatures library shared with Hold the Line (2.22.0: 97 figures and 133 poses). The game needs it: since minis 2.6.0 the page loads this file, where before it carried its own copy |
| `tests/harness_*.js` | 30 runners. `run` covers the run record, unlocks, class variants, loot rarities and the zone pick. `view3d` covers the zones, the floor built in 3D and the hand-over between the views. `minis` covers the shared miniature library, `terrain` the floor's second layer, `campaign` saves, the town and banter, `motion` the fight animation, `bestiary` habitats and the creatures that live in them, `sound` sound.js and the game's settings, `dungeon` traps, chests, finds, mechanisms and the generator's dressing, `rogue` the Rogue, locks, signature moves, tools, spells and rings |


---

## Installing it as an app

The PWA files only work over http(s), not `file://`. From the folder:

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000/index.html`, then use the browser's
install option (Chrome: address-bar icon; Safari on iOS: Share -> Add to Home
Screen). Once installed it runs offline — the service worker caches everything.

Bump `CACHE` in `sw.js` on every release or returning players keep the old build.

---

## Playing it

Double-click the HTML. It runs from `file://` with no server: no build
step, no dependencies. Keep the other `.js` files beside it.

**One caveat.** Safari blocks `localStorage` on `file://` URLs, so saving will
fail silently there. Two options:

- **Use Chrome** for `file://` testing — it allows per-file-origin storage
- **Or serve it locally**, which works in every browser:

```sh
cd ~/path/to/folder
python3 -m http.server 8000
```

Then open `http://localhost:8000/index.html`.

Every figure in the game is drawn from the shared Mitz & Simz minis library,
and since minis 2.4.0 they strike, cast, guard and flinch in fights with Hold
the Line's poses. Since minis 2.5.0 every hero class has a man's and a
woman's figure, so Wren the rogue is drawn as a woman. Minis 2.6.0 redrew the
goblin, kobold, ogre, troll and both warlocks, with their poses; minis 2.7.0
did the same for the fighters, priests, rogues and wizards, and minis 2.8.0
for the bards, rangers, sorcerers and clerics, and minis 2.9.0 for the barbarians,
paladins, druids, monks and tinkers, so every hero is done. Minis 2.10.0 redrew the goblin
warband: hobgoblin, wolf rider, goblin archer, shaman and chief. Minis 2.11.0 redrew the undead:
skeleton, skeleton archer, bone knight, ghoul and wraith. Minis 2.12.0 redrew the orc, orc raider,
orc champion, brigand and brigand archer. Minis 2.13.0 redrew the wolf, warren hound,
rat, spider and serpent, which now face right. Minis 2.14.0 redrew the lich, vampire,
necromancer, renegade mage and fallen priest. Minis 2.15.0 redrew the iron sentinel, gargoyle,
clay golem, stone colossus and animated armour. Minis 2.16.0 redrew the wight, mummy,
crypt warden, bone titan and shade. Minis 2.17.0 redrew the red dragon, medusa, mimic, deep
horror and salamander.
Minis 2.18.0 redrew the lizardfolk, giant frog, giant crab, deep leech and drowned.
Minis 2.19.0 redrew the cave bear, cave bat, beetle, ankheg and rust monster; the bear and
beetle now face right.
Minis 2.20.0 redrew the imp, both wisps, gloom, rot grub and gelatinous cube, so every hero and
monster is done.
Minis 2.21.0 redrew the six props, so all 94 figures are
done. Minis 2.22.0 added Hold the Line's scenery: a pillar, a spring trap and ball bearings.
The renders made from STL files are on the back burner until the original
sculptors give permission: the game no longer ships them, the pack no longer
names them, and they stay off. The machinery is still there, so an asset file
that has renders can be looked at privately by adding `?figures=renders` to the
address.

The local server is also how you'd test the PWA/offline behaviour later, so it's
worth getting into the habit.

### Test parties

The roster screen offers three pre-built parties under "For testing":

- **Level 1** — Pete and Sharron (Fighters), Mitz (Priest), Simz (Wizard), starting kit, 120 gold
- **Level 12 (max)** — the same four at the cap, best shop gear, every spell, 5,000 gold
- **Level 5, with a rogue** — Pete (Fighter), Wren (Rogue), Mitz (Priest), Simz (Wizard), the spells and skills of their tiers, 800 gold, and rope, a crowbar, two flasks of oil and caltrops

Both skip character creation entirely. They exist to exercise mechanics and
flow, not to measure balance.

### What lives where (v4.6)

Sixty-two monsters now, each living in one or two of six places: warrens,
crypts, flooded halls, ruins, the deep and forges. In Ashkeld, the Cistern on
floor 2 brings frogs, crabs and eels up out of the water, the tunnels keep to
goblin-kind, and the Ossuary on floor 3 keeps to the dead. Endless floors keep
to their theme's places: the kilns are full of fire beetles and salamanders,
the vaults of the drowned and the dead. New on the list: hobgoblins, wolf
riders, ankhegs and trolls; mummies, banshees, necromancers (who raise
skeletons) and vampires; giant frogs and crabs, shock eels and the drowned;
imps, animated armour, mimics and a medusa; a rust monster (it damages gear:
take it to Simz) and a gelatinous cube; fire beetles, salamanders, magma
crawlers, and a young red dragon at the very bottom.

### Fights you can feel (v4.7)

Blows wind up before they land. A crit or a heavy hit freezes both figures for
a beat, and a d20 tumbles across the table showing the roll. What flies off a
struck figure depends on what it is made of: sparks off armour, bone chips,
stone dust, ooze splats, embers. Spirits drift away when they die, oozes melt,
constructs crumble, and the fallen lie where they drop until one of the cats
reaches in and sweeps them off the table in a single swipe (Mitz and Simz take
turns, each with a collar tag at the table's edge: Mitz red with a gold M, Simz
gold with a red S). Since the end of v4.9 that comes once two are down, or one
has lain four seconds, or the fight is won, as in Hold the Line (which waits
for three, its fights being bigger). Every move has a sound. **☰ → Settings**
has sound on or off, the volume, reduced motion and the cat paws (off, the
fallen fade instead); **M** turns the sound on and off anywhere.

### The dungeon comes alive (v4.8)

**Traps** are hidden until you find them. **Search** looks at your square and
the four around it; a found trap is drawn and marked on the map, and facing it,
**Use** disarms it (or walk on, carefully, and you may step round it). Darts,
gas, fire jets, nets, tripwires that bring the floor down on you, and the old
blade traps. **Chests** open on screen, some are trapped, and some, from the
third floor down, are not chests. **Finds**: fountains to drink from, altars to
pray at or rob, statues that ask riddles, dead delvers, old camps, travelling
merchants, and prisoners who will fight beside you to the next stairs if you
can get the chains off. **Mechanisms**: pressure plates, portcullises (raised
by a plate or lever, or heaved up by the strongest), walls that are not there,
doors that only open one way, ice you slide across, bridges that take you over
once, and pillared halls where the back rank has cover. A fight in a doorway
is one at a time. Ashkeld has a few of each; every endless floor is dressed.

To see them all quickly in Ashkeld: the shortbow chest at the top of the tower
(search beside it first), the delver by the well, the prisoner in the goblin
chief's den, the tinker in the Warren's far corner, the statue in the
Laboratory's antechamber, and the plate and portcullis beyond it.

### The Rogue, and the tools of the trade (v4.9)

**The Rogue** is a fourth class: light blades and bows, leather, and Dexterity
for everything. From the back rank, **Backstab** puts a knife in whatever your
front rank is fighting (always a critical on something nobody has hurt yet), and
**Melt Away** hides them for two rounds. Simz teaches three more: **Dirty
Trick** (grit across their front rank: worse to hit with, easier to hit, for two
rounds), **Knife Flurry** (two thrown knives) and, from level 5, **Assassinate**
(the sneak dice three times over, and a wounded foe does not get up). Melt Away
then Assassinate is the combination: from hiding it always lands as a critical.
A rogue notices traps just ahead
without searching, and **picks locks**: face a locked door without its key and
press Use. **Monsters have signature moves**: the gelatinous cube swallows a
hero, the medusa turns one to stone, the vampire turns one against the party
for two turns, the ankheg comes up through the floor among the back rank, and
fire stops a troll mending for a turn. **Tools** from Simz: rope (over a
one-square chasm, or down a pit without falling), a crowbar (forces a lock,
loudly), oil (thrown fire, or burn the webs) and caltrops (their melee −2, and
a sure escape). **New spells**: Knock, Levitate, Water Walk and Detect Traps
between fights, and Silence in a fight. **Rings** found in the dark go by a plain
name until worn or shown to Simz, and a cursed one will not come off until
Mitz lifts it.

Quickest way to see it: start the "Level 5, with a rogue" test party, face the
warped door in the tower's hall and press Use.

### The screen fits the device (v4.9)

The dungeon view comes first at every size. On a wide screen the party, the
threat and the buttons sit in a column on the right, and the view and the
automap take the rest. Held upright on a phone, the buttons fold into two rows
(Use runs down the right-hand side) and the automap is a small inset in the
corner of the view: tap it for the full map, and tap again to shrink it. Turned
sideways, a phone gets the wide layout in miniature. Monsters, and the merchant,
now stand in the middle of their square and a little taller, so they are easy to
make out a square or two ahead.

Fights follow suit. On a wide screen the figures and the log fill the left,
and the list of who is who (every foe, and the party with their BP and MP) sits
on the right above the target line and the actions. On a phone held upright,
the figures get a band of their own, and the **List** button at the top swaps
the log for that list. Held sideways, the figures fill the left and the actions
the right. Figures grow with the screen. A caster's long list of actions
scrolls, with a gold glow at the edge when there is more below. When the enemy
wins the initiative they now take their turn first. Before, the fight froze on
"…" whenever that happened.

To check the layout at thirteen screen sizes, from a small phone to a big
monitor, the repo has `tools/layout_shots.js`: run
`node tools/layout_shots.js index.html <folder>` (it needs Playwright,
`npm install playwright`). It saves a screenshot of each size and prints the size
of the view and the map, and whether anything spills off the screen.
`tools/fight_shots.js` does the same for the fight screen.

### Controls

- **Arrows** or **WASD** — move
- **Q / E** — turn
- **M** — sound on and off
- **☰** (top right) — saves, campaign name, whole-game export/import, party export/import, settings
- **Packs** — the party's gear, and spells to cast between fights
- **Use** — open, take, read, talk; clear rubble and webs, disarm a found trap, heave a portcullis, pick or force a lock, or throw a rope across a gap in front of you
- **Search** — look for secret doors, and for traps here and on the four squares around you
- **Tap the automap** — enlarge, tap again to shrink (on a phone held upright it sits in the corner of the view)
- **Tap the fight** while a turn plays out — skip to the end of it
- **List** (top right of a fight, on a phone) — swap the log for the list of who is who

### Saves

The game autosaves as you go, and keeps the autosave from a minute or more
before it. If a save is ever cut off mid-write, the menu and the title screen
offer that earlier one. **Export this game** writes the whole game to a file,
which **Import a game…** brings back here or on another device. Endless and
generated delves are rebuilt from their seed when loaded, so they now survive
closing the page.

---

## Running the tests

You need Node. Check first:

```sh
node --version
```

If that errors, install it:

```sh
brew install node
```

Then, from the repo's top folder:

```sh
sh tests/run_gate.sh
```

Expected output:

```
=== pack ===              PASSED — 44 passed, 0 failed
...
=== minis ===             PASSED — 228 passed, 0 failed
=== terrain ===           PASSED — 105 passed, 0 failed
=== campaign ===          PASSED — 60 passed, 0 failed
=== motion ===            PASSED — 111 passed, 0 failed
=== bestiary ===          PASSED — 107 passed, 0 failed
=== sound ===             PASSED — 34 passed, 0 failed
=== dungeon ===           PASSED — 147 passed, 0 failed
=== rogue ===             PASSED — 164 passed, 0 failed
GATE PASSED
```

Any `FAIL` line names the specific assertion. A non-zero exit code means the
gate failed, so this can go straight into a git pre-commit hook later. (Before
v4.1 the script lost each runner's exit code in a pipe and could print
`GATE PASSED` over a failure; it now checks every runner and prints
`GATE FAILED — n runner(s)` and exits 1.)

Individual runners work too, if you're iterating on one area:

```sh
node tests/harness_combat.js
```

### Security (v7.4)

v7.4 was a security release, after an audit of the Encounter Tracker found
problems that its sibling apps might share. What changed, and how it is kept:

- **Everything that comes in is untrusted.** Saves, party files, adventures
  and the browser's storage are parsed by `safeParse` (which drops the
  `__proto__`, `constructor` and `prototype` keys) and rebuilt by `cleanData`
  into plain data. A save's characters, numbers, fixed choices and run record
  are then rebuilt field by field: names trimmed and capped at 60 (the
  screens allow 14), numbers finite and in range, rank and sex checked against
  their lists. An adventure inside a save file is checked like any other.
- **What reaches the page is text, or a number.** `esc` escapes all five
  characters (`'` was missing), and `num` prints a number as a number, so a
  "number" from a file can never be markup. The Workshop prints a square's
  link, its number boxes and its dice labels the same way.
- **Its own storage.** Every page on `mitznsimz-cpu.github.io` shares one
  browser storage. The game's keys now start `delve_` (they were `dev_`).
  The first run of v7.4 moves its own keys across once (`moveStorage`), and
  never reads, writes or clears a key that is not its own. The Encounter
  Tracker's keys are never named in the code. A bare `prefs` key is only
  taken if it holds this game's settings.
- **A security policy.** A `<meta http-equiv="Content-Security-Policy">` tag
  straight after the charset lets the page run its own script files and, by
  SHA-256 fingerprint, the one script written inside it, and nothing else. It
  fetches nothing (`connect-src 'none'`). **After any edit to `index.html`, run
  `node tools/csp.js`** or the page will not run; the security runner fails the
  gate if the fingerprint is out of step.

The `security` runner (S1–S7) checks the policy, the code rules, escaping,
parsing, hostile saves and party files, the storage move, and that saves from
v7.3.1 (`tests/fixtures/live_v7.3.1_storage.json`, made by
`tools/make_fixture.js` on the live version) load and save back unchanged.
`node tools/security_check.js` is the browser half, to run before a release:
it stores hostile values under every key, opens every screen and the Workshop,
feeds poisoned files through every file input, tests the policy, and checks the
move beside a set of Encounter Tracker keys. Requests to `xss.invalid` are
caught and aborted, so nothing is ever sent.

### The Workshop (v7.0, stage E1)

A floor editor, opened from the adventure chooser or the menu (*The Workshop…*).
It lives in `msdd_workshop.js`; its edits are in the `EDITOR CORE` block there,
pure functions over a floor, and the `workshop` runner (55 checks) tests them.

- **Tools:** Carve (drag a room or corridor out of rock; it joins open ground it
  touches), Fill (back to rock), Walls (tap a square's edge), Terrain, Things
  (the staff or a way out as the goal, monsters, doors, locked doors, secret
  doors, chests, traps, fountains, altars, remains, camps, words on a square),
  Start (where the party arrives; tap again to turn them), Erase and Inspect
  (a thing's settings: which monster, which key, what a chest holds, its trap,
  its words). Undo and redo, Ctrl+Z and Ctrl+Y.
- **Walls stay in step:** every edit sets both sides of a wall together; the
  runner checks it after 400 random edits.
- **Checks as you go:** the game's `validatePack` and `proveSolvable` run after
  each edit. Problems are listed; tapping one marks its square. Play-test is
  off until there are no errors.
- **Play-test:** the draft becomes a pack (the Ashkeld base for monsters, items
  and town, the draft's floor in place of Ashkeld's) and a test party of level
  1, 5 or 12 starts at the entry. Nothing is saved while testing; *Back to the
  Workshop* reloads the real game from its untouched autosave.
- **Keeping it:** the draft autosaves on the device. Export writes the pack as a
  `.json` file (load it with *Load an adventure*); Import takes a pack's first
  floor back in. *New floor…* starts from rock, an empty box or a generated
  floor, at 12 to 30 squares a side.

**E3, part 1 (v7.1): several floors, the cover, my adventures.**

- **Floors** are stacked, floor 2 under floor 1. The floor bar switches,
  adds (*+ Floor*, solid rock), renames, moves and removes them. Squares open
  on the floor above show faintly through the rock, to line rooms up.
- **Stairs** pair up between neighbouring floors in reading order. Placing
  stairs down puts stairs up on the same square below when that square is open,
  and carving a room under unpartnered stairs catches them. Deeper floors begin
  at their stairs up; only the first floor has a Start. Unpaired stairs are
  listed as problems on their square.
- **The cover:** author, blurb, how it is won (*find the staff*, *beat the boss*:
  a monster marked as the boss in the inspector, or *find the way out*), the words
  shown on winning, starting gold, and what Simz sells (tick boxes; *As Ashkeld*
  resets it). A win condition with nothing placed to win by is an error.
- **Save to my adventures** (no errors needed first) keeps the pack on the
  device; it is listed in the New Game list, and a game in it continues after a
  refresh like any other.
- In the game, reaching a way out now wins (it did nothing before), and beating
  a monster placed as the boss wins when that is the adventure's goal.

Checks: workshop W8 (floors and stairs), W9 (the cover and winning).

**E3, part 2 (v7.1.1): your own items and monsters.** *Items…* and *Monsters…*
list the draft's own and make new ones from any the game has. An item keeps its
slot, tags (so who may use it), reach and use, and takes a name, words, worth
and numbers: damage dice for a weapon, defence for armour and shields, defence
and to-hit for a trinket, strength for a draught or scroll, within limits. A
key of your own opens doors set to it and cannot be sold. A monster keeps its
mini and traits, and takes a name, level, defence, toughness and each attack's
name, to-hit and damage; *A boss* makes it fight alone and worth more, and its
experience follows its numbers. Yours are marked with a star in the inspector's
lists and can go in chests, the shop and on the map. Deleting one turns
whatever used it back to a plain one. Checks: workshop W10.

**More armour and trinkets (v7.2).** Five armours: Lamellar Coat (+3, from
floor 1), Studded Leather (+3, light, so a rogue may wear it, floor 2),
Brigandine (+5, floor 3), Elven Mail (+4, light, the best a rogue can wear,
floor 3) and the Warden's Harness (+7, never sold, found from floor 5). Five
trinkets: Ring of Vigour (+5 body), Wizard's Bead (+4 magic, casters only),
Iron Collar (+2 defence, -1 to hit), Owl-Feather Charm (+1 to hit, +1 defence)
and the Heartstone (+8 body, +2 magic; found from floor 5, never sold). A
trinket may now add body (`bpBonus`) and magic (`mpBonus`); taking one off
brings body and magic back within the new maximum. Delve chests can hold
trinkets too, and a trinket found there comes unidentified. The Workshop's
own trinkets can set body and magic. Checks: run U11. The balance simulator's
parties use fixed kit, so its results are unchanged. Later: E2 (3D preview, mechanisms, regions) and E4 (copy and
paste, stamps, mirror and rotate).

**E2 and E4 (v7.3): the view, mechanisms, regions, blocks.**

- **The view:** the game's own 3D renderer in the side panel. Inspect a square
  to look from it (it faces down the longest open run); turn and step with
  the buttons under it. Each floor's look (its zone) is chosen in the floor bar.
- **Link:** tap a lever or a pressure plate, then the portcullis, door or grate
  it opens; a dashed gold line joins them. Tap a teleporter, then the square it
  sends the party to (a purple line). Tap a linked gate to unlink it. Ids are
  made unique across the adventure. A plate may be a trap instead.
- **Regions:** add a region, name it, give it the words the party reads on
  walking in and a habitat for its wanderers; tap a room to fill it up to its
  walls and doors, or drag to paint square by square.
- **Select (E4):** drag to select a block; copy, cut or fill it with rock;
  paste, then tap where its top-left corner goes; turn and mirror the block
  held. Ready-made rooms (a cross, a pillared hall, a cell block, a round
  chamber) paste the same way. The whole floor can be turned or mirrored, its
  entry, lever links and teleporter landings going with it. Walls stay in step
  through every paste and turn.
- **On a phone** the header keeps Undo, Redo, Play-test and Close; the rest is
  under *More*, and the grid has at least half the screen.

Checks: workshop W11 (mechanisms), W12 (regions), W13 (blocks and stamps).

**The way out, drawn (v7.3.1).** An `exit` now shows in the view: in 3D a stone
arch set into a wall of its square with daylight filling it and a little
spilling onto the floor, and a light that brightens the corridor so it can be
seen from the far end (a dead end takes its end wall; a square with no wall
gets an arch standing across it). In 2D, an arch of daylight on the square. Use
reads *Step out into the daylight*, and the square reads *an archway, and
daylight beyond it*. The Workshop warns, gently, when a way out stands in the
open.

### One more run (v6.1, the roadmap's v5.5)

An endless delve is now a run. When the party falls, the run ends: a card
names the floor it reached, the foes felled, the gold and kit found, and the
blow that ended it (who fell last, to what). Each ended run unlocks the next
thing on a fixed ladder (a run that reached floor 5 unlocks two):

1. Delver's pack: every new delving party starts with two torches, a rope and an antidote.
2. The Vanguard: a Fighter variant, +1 defence and -1 to hit.
3. Stranger stone: delve floors may be cut from arcane vaults, old mines and timber cellars (3D).
4. The Hedge Witch (Wizard: +3 magic, -2 body), then a heavier purse (+60 gold),
   the War Priest (Priest: +1 to hit, -2 magic), Simz's compliments (two
   draughts and an ether) and the Cutthroat (Rogue: +1 to hit, -1 defence).

A variant is chosen on the party screen, beside the class. The record lives in
storage apart from the saves (`msdd_meta`), so a new game keeps it. *One more
run* starts a fresh delve with a fresh party; *Wake at the door* carries on in
the same delve, as a new run.

**On a phone (v6.1.1).** Held upright, the view grows to up to 1.2 times as tall as it is
wide, and the log folds to where you stand and its last two lines. *Log* opens
the whole of it over the screen; *Close* folds it again. The buttons sit at the
bottom, under your thumbs, and taller, and the automap inset is smaller. (v6.1.2) The party
cards are slim: name and level, then each bar with its number beside it. The
threat line moves up into the header, and the position readout is hidden.
(v6.1.3) In a fight the figures get more than half the screen, and the actions
fold: Attack and Defend stay on screen, and Spells, Skills and More (change
rank, use an item, flee) open a menu over the stage. Spells and Skills show how
many are ready (3/3). The menu closes when an action is chosen or the turn
passes. Wider screens keep every action on show.
(v6.1.6) In a passage only two stand abreast (one in a doorway), so a third hero
in front sees *Attack · no room in the passage*. Polearms answer that: the
Spear (Fighter, 1d6, from floor 1), the Lucerne Hammer (Fighter or Priest, 1d8,
blunt, floor 2) and the Halberd (Fighter, 1d10+1, floor 3) strike past the two in
front, or from the back rank anywhere, at −1 to hit. The combat runner's C18
covers it (12 checks).
(v6.1.7) The Endless Delve no longer asks in browser prompts. A setup panel
offers the floor size as six buttons (Small 12 × 12 to Immense 40 × 40), the
depth as 3, 5, 8 or 12 floors or Endless, and an optional seed: a numeric box
with a Roll button. Choices are remembered for
next time. The developer panel's *New delve* uses the same panel without
Endless. The bot fills the panel in, and treats any browser dialog as a fault.
(v6.1.9) A seed may be a number or a few words (up to 40 characters). Words
become a number the same way every time, ignoring case and extra spaces, so
"Goblin King" builds the same dungeon for anyone who types it. The party
screen shows the words with the number they made.
(v6.1.10) Two fixes. In 3D with shadows on, standing on a staircase (above all
arriving on the next floor's up stairs) blacked out the view: the steps
round the torch cast shadow every way. The stair underfoot is now left out of
the shadows as it is of the picture. And in a generated delve only beating or
escaping a *wandering* monster lowers the threat; the placed ones used to take
60 off each, so small floors never saw a wanderer. Now a full exploration
meets about one wanderer on a small floor, two on a medium and four or five on
a large. Written adventures keep their tuning. Checks: combat C20, view3d V6.
(v6.1.11) After a refresh the adventure chooser offers **Continue** first: the
delve's floor, its seed (the words, if words made it), the party and when it
was saved. It used to be only on the party screen, behind the chooser. Word of
Recall (or a scroll of it) cast below the first floor leaves a portal; in town
*Through the portal* returns the party to that very square, facing the same
way, once. It is saved, and a wipe closes it. The offline cache is now
network-first, so one refresh shows a new release; offline it still loads from
the cache. Checks: run U10. Hanging chains in
3D are now interlocking links from a ceiling staple, one to three to a wall,
some ending in an open manacle or a hook.

**Loot rarities.** About one plain chest in six in a generated delve holds a
piece of gear from the depth's shop list (or a floor ahead). About two in five
of those are Fine (+1) and one in five Masterwork (+2), and both come out
unidentified: "Unidentified weapon", worth 10 gold to Simz until he looks at it
(25 gold) or someone wears it. A three-floor run turns up a couple. The find is
seeded by the delve's seed and the chest, so a reload opens it the same way.

**Zones by seed.** A delve floor's zone is now picked from its theme's zones by
the run's seed and the depth, so two delves look different from the first floor.

The `run` runner (56 checks) covers the ladder, the record's repair from bad
storage, kit and variants, the variant numbers, the find rates and rarities,
identifying and wearing, the zone pick and the summary text. The bot's gate for
it is `--meta`: a fresh player plays endless runs until three have ended, and
passes only if each one unlocked something.

```sh
node tools/playbot.js index.html --meta 3 --runs 2 --jobs 2
```

### Into 3D (v6.0)

The corridor is drawn in WebGL 2 by `msdd_view3d.js`, with the materials and
zones from `msdd_materials.js`. The game still decides everything; the view
asks it, through a few hooks in `index.html` (`v3dHooks`), which doors are open,
which seams are found, what has been taken, which levers are thrown, which traps
are known, which barriers are down and who is still standing. A new floor is
built once; it is built again only when one of those answers changes.

- **Moving:** the camera follows the game's own step and turn, so it is still
  one square at a time, four ways to face, with the v5.2 glides and head dip.
- **Zones:** each floor wears one of 16 zones. Ashkeld's floors name theirs in
  the pack (`"zone": "damp"`, `"sewer"`, `"arcane"`). Each delve theme names two;
  the run's seed and the depth pick one (v6.1). Without a zone, a floor
  gets one by its habitat, then by its wall texture.
- **Light:** the torch you carry and the wall torches the game already hangs,
  each lighting the stone per pixel, with shadows from the torch and the two
  nearest wall torches. How far you can see (`currentSight`) sets how bright
  the torch is and how thick the dark.
- **Things:** doors in frames (swung open once opened; a seam nobody has found
  is just wall), portcullises that rise, chests whose lids are thrown back,
  levers, plates, shrines, fountains, campfires, stairs, pits and chasms with
  bridges, and paper-thick minis on bases for the monsters waiting in a square,
  turning to face the party.
- **The settings:** `3D view: on/off` in the menu, remembered. It switches off
  by itself without WebGL 2, and drops back to 2D if the browser loses the
  context. If frames come slowly it lowers its sharpness, then turns shadows
  off, and comes back up when there is room.
- **The play bot** plays the 2D view by default: it checks the game, and in
  headless Chromium the 3D view is drawn in software at about a second a
  frame. `--view 3d` plays it in 3D, and `--shots N` takes a picture every N
  ticks to look at.

**The fight screen (v6.0.3).** Each rank stands on a floor of its own: warm for
the front, cool for the back, a dashed line between a side's two ranks, and a
ground line under each (dashed for the back). The captions are coloured to
match, with a sword for the front and a bow for the back. Whose turn it is shows
three ways: a banner across the top of the stage ("ANSEL'S TURN, back rank" in
gold, or "THEIR TURN" in red) that pops in when the turn changes hands, a beam
of light over the one acting with a pulsing ring at their feet while the rest of
the party is a shade dimmer, and "Ansel's turn" in the header, larger, with a
pulse on each new turn. Reduced motion keeps all of it, without the pop and the
pulse. The look runner checks it under [L34].

The `view3d` runner (158 checks) builds every Ashkeld floor and a six-floor
delve in node, with no WebGL: a ceiling over every open square, a wall on every
walled edge, a leaf for every door; an open door, a found seam, an opened chest
and a beaten group each change what is built; every zone names materials,
water, particles and clutter that exist; and the game's hand-over and fallback
are in place.

**The corridor behind a fight** (December 2026). `takeBackdrop()` takes one picture of the 3D
view as a fight starts, with no minis in it, and `drawFoes()` draws it darkened behind the figures.
[V8] covers which way it looks, how far it darkens, the setting, and that it can never stop a fight.
By hand: fight with a wall in front, in a bright zone (frost, tomb) and a dark one (infernal), with
the setting off, and with the 3D view off.

### Ambush (v5.4)

Now either side can be caught unready. An ambusher still takes the first round.
Otherwise the party may see the enemy first, and the enemy loses round one. The
odds are about one fight in eight, better with a Rogue alive and better again
if the party searched within the last three steps (a careful approach). When
it happens, any Rogue starts the fight in the shadows, ready to Assassinate or
Backstab. A boss is never caught out.

Bosses telegraph their big blow. On its turn in round two, and every third
round after it lands, a boss winds up instead of attacking: a line in the log,
a pulsing **!** over it on the stage, and *winding up* beside its name. It
fights on as usual in the next round and lets the blow go when that round ends.
A melee boss hits the front rank twice as hard as its best attack; a boss with
a ranged attack hits everyone a little harder. Whoever chose **Defend** that
round takes a quarter. Hurt it by 30% of its BP while it gathers, blind it
with Dirty Trick, or Silence a caster, and it staggers: the blow comes apart.

The party balance test plays both: the surprise round happens in its fights,
and its tactics answer a wind-up the way that worked best (grit, Silence, or
the biggest spell at the boss; bracing cost more rounds than it saved). The
balance bands held: Ashkeld is finished by 64–92% of party mixes (was 56–92%),
the Shade falls first time 65–83%, and the 8-floor delve now reaches 4.2–6.1
(was 3.6–5.8). The play bot checks it on the real screen:

```sh
node tools/playbot.js index.html --bosses --runs 2 --mode both --jobs 2
```

levels the party up, fights every boss in the pack in turn, and fails with
`no-tell` unless each one winds up where the bot can see it and the bot
answers it (Dirty Trick or Silence if it has them, otherwise Defend).

### Dressed stone (v5.3)

Walls carry cracks, moss, soot, drip stains, chains, cobwebs in the ceiling
corners, and now and then a torch in an iron bracket that lights its stretch of
passage. Empty floors have bones, chips of stone, or a puddle where it is damp.
What a floor gets follows the kind of place it is (see the pack authoring guide),
and each detail stays where it is every time you pass. The side walls carry a
little carved relief, and dust drifts in the torchlight, sparks rise from embers
and wall torches, and mist hangs over a chasm.

### In motion (v5.2)

Moving is still one square and a quarter turn at a time, but each now glides:
a step takes 150 ms and eases to rest with a slight dip of the head, and a turn
swings the old view out as the new one swings in. A key pressed while a move is
still playing is kept and played straight after, so quick taps are never lost
and holding a key walks on. In a fight, idle figures breathe, each in its own
time, and a crit or heavy blow jolts the stage. A fight opens with a quick fade
and zoom, and the dungeon fades back in afterwards. **Reduced motion** turns all
of this off.

### Torchlight (v5.1)

The party carries a torch. Light is bright close by and falls away into the
dark, the ceiling sits darker than the floor, walls are shadowed where they
meet the floor and ceiling, and the far wall darkens into its corners. You see
seven squares down a corridor instead of five, and the dark, not a cut-off,
ends the view. Embers and holy ground light their own squares and fade over
the next two. A Light spell carries the torch further. The flame flickers
gently while you look around; with **Reduced motion** on it holds still.

### First-run hints (v5.0)

A new player gets a short hint the first time each thing happens: the first
steps, the first chest, the first fight, the first trap, the party first badly
hurt, the first hero ready to level, and the first wipe. Each shows once. **Got
it** closes it; **No more hints** turns them all off. In the menu, **Hints**
turns them on or off, and **Show hints again** brings back every one. The
words follow the device: keys on a computer, buttons on a phone.

### The play bot (v5.0)

The runners test the rules directly. The play bot plays whole runs through the
real screen instead, pressing keys and clicking buttons as a player does: it
picks an adventure, makes a party with **Suggest a party**, explores, fights,
opens chests, answers events, rests, uses the temple, takes the stairs, and
wakes after a wipe. Every 300 moves it saves, reloads the page, continues the
saved game and checks the game came back the same.

```sh
npm install playwright
node tools/playbot.js index.html --runs 20 --jobs 4
```

It reports a fault when the game is at fault: an error on the page, a screen
with nothing to press, a fight stuck on the enemy's turn, a BP, MP, gold or XP
that isn't a sane number, the fight screen out of step with the fight, or a
game that comes back different after a reload. Each run's seed is printed, so
a failing run can be played again exactly. Screenshots and `report.json` go in
`playbot-out/`.

Its first runs found two bugs the runners never could: a fight could start
while the town was opening (the town then sat over the fight, with its temple
usable mid-fight), and a split or summoned foe copied its parent's name, so
three "Rot Grub F" could stand in one fight. Its 200-run check of v5.3 found a
third: a draining foe could lower a hero's casting stat and leave their MP
above the new maximum (fixed in v5.3.1).

---

## How the harnesses stay honest

Each harness regex-extracts a marked block straight out of the HTML:

```js
/* ==== COMBAT CORE START ==== */
   ...
/* ==== COMBAT CORE END ==== */
```

It then evaluates that block in Node with no DOM. This means **the tests cannot
drift from the shipped code** — there is no copy to keep in sync. If you edit
the combat rules in the HTML, the combat harness is testing your edit.

The marked blocks are all pure: no DOM, no `localStorage`, no `Math.random()`.
Every random call takes an explicit seeded RNG. That's what makes 3,000
simulated fights run in under a second and give identical results every time.

---

## Where the blocks live in the file

Open the HTML in a text editor and search for these markers:

| Block | Contains |
| --- | --- |
| `MAP CORE` | Floor building, walls, visibility, validator |
| `PARTY CORE` | Stats, classes, XP, level-up, barks, export/import |
| `SAVE CORE` | Serialise/deserialise, migrations, base64 bitsets |
| `COMBAT CORE` | Monsters, spells, encounters, turn resolution |
| `STAGE CORE` | Turns a fight's log into the moves, effects and sounds the stage plays (with `motion.js` and `sound.js`) |
| `TOWN CORE` | Prices, temple and shop transactions |
| `INVENTORY CORE` | Using, giving, dropping, carrying capacity |
| `PACK CORE` | Pack loading and validation; the feature types, trap kinds, terrain kinds, habitats and monster traits; the solvability prover (keys, levers, plates, one-way doors, ice, falling bridges) |
| `EVENT CORE` | Events, doors, keys, levers, search, region text, clearing rubble and webs; traps found, sprung and disarmed; the neutral finds |
| `WORLD CORE` | Per-floor state, stair transitions, victory; which encounter wanders up where you stand |
| `RUN CORE` | v6.1: the run record, the unlock ladder, class variants, the zone pick, the run summary |
| `GEN CORE` | The endless-delve generator, with terrain and creatures by theme, and the dressing: traps, finds, ice, pillars |
| `MINI CORE` | The shared miniature library (in `mitznsimz_minis.js`, not `index.html`) |
| `BUNDLED PACK` | The adventure data itself — content, not engine |

Everything outside those markers is presentation and wiring — safe to change
without breaking tests. Everything inside is covered.

---

## If you want to hand a slice to another session

The useful prompt shape is:

> Here is the current slice HTML and its harnesses. The `<X> CORE` block is pure
> and headless-tested. Add `<feature>` inside that block, keep every existing
> test passing, and add tests for the new behaviour.
