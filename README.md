# Mitz & Simz: Dungeon Delve

A first-person party dungeon crawler for the browser, in the spirit of the early-1990s classics. Lead four adventurers through the Ruined Tower of Ashkeld, or down an endless delve that builds itself as you go. Every hero and monster is drawn as an unpainted miniature on a round base.

**Play it:** https://mitznsimz-cpu.github.io/mitznsimz-dungeon-delve/

Or download the repo and double-click `index.html`. It plays offline once loaded, and on a phone or tablet you can add it to your home screen (Safari: Share → Add to Home Screen; Chrome: Install).

> **Work in progress.** This is v4.9. v5.0, with a balance pass and a phone app, comes next.

## What's in it

- **Four classes:** Fighter, Wizard, Priest and Rogue. Make your own party, or start with a ready-made one.
- **The Ruined Tower of Ashkeld:** a hand-made adventure over three floors.
- **Endless delves:** generated floors, each with its own theme and creatures.
- **The Workshop (v7.0, v7.1):** build an adventure of your own, floor by floor, joined by stairs, on a grid: carve rooms and corridors, set walls, paint terrain, place monsters, doors, chests, traps and a goal. The game's own validator and solver check it as you go, and Play-test drops a ready-made party into it without touching your saves. Give it a cover (blurb, how it is won: the staff, a boss or the way out; starting gold; what the shop sells) make your own items and monsters from the game's, link levers and plates to portcullises, name the rooms, copy and paste and turn whole blocks, stamp ready-made rooms, look from any square in 3D, and save it to your adventures to play from the New Game list. Drafts are kept on the device; Export writes a pack any copy of the game can load.
- **One more run (v6.1):** when the party falls in an endless delve, the run ends with a summary (how deep, how many foes, how much gold, what struck last) and unlocks something for the next: starting kit, a class variant (Vanguard, Hedge Witch, War Priest, Cutthroat) or stranger stone for the floors. Chests in a delve can hold Fine (+1) and Masterwork (+2) gear, unidentified until it is worn or Simz looks at it.
- **62 monsters** that live where they belong: warrens, crypts, flooded halls, ruins, the deep and the forges. Some have signature moves. The gelatinous cube swallows a hero, the medusa turns one to stone, and fire stops a troll mending.
- **A dungeon that fights back:** hidden traps, chests that bite, fountains, altars, riddling statues, prisoners to free, pressure plates, portcullises, ice and one-way doors.
- **A town** where Mitz keeps the temple and Simz the shop.
- **Fights you can feel:** wind-ups, hit-stop, a tumbling d20, and sounds made in the browser, with no audio files.
- **A corridor in true 3D (v6.0):** torchlight that falls off, stone with real relief, shadows, and paper-thick minis on bases. Sixteen zones, each with its own stone, covering and light: damp halls, sewers, sunken halls, lava forges, frost vaults, crypts, an ossuary and more. Moving is still one square at a time. Without WebGL 2 it draws the classic 2D view.
- **Fights where you stand:** a fight has the corridor you're in behind it, whatever the zone. Settings can turn it off.
- **Saves:** it autosaves as you go. You can export a whole game to a file and carry on on another device.

## Controls

| Key | What it does |
| --- | --- |
| Arrows or WASD | Move |
| Q / E | Turn |
| M | Sound on or off |
| ☰ (top right) | Saves, export and import, settings |
| Packs | The party's gear, and spells to cast between fights |
| Use, or Space | Open, take, read, talk, disarm, pick a lock |
| Search, or F | Look for secret doors and traps |

On a touch screen, use the on-screen pad to move and turn. It also has Use, Search and Rest. Tap the automap to enlarge it. Tap a fight while a turn plays out to skip to the end of it.

## The files

| File | What it is |
| --- | --- |
| `index.html` | **The game.** It holds the adventure and the rules, and loads the files below |
| `msdd_assets.js` | Wall textures. Optional: without it the walls are drawn as masonry |
| `msdd_fittings.js` | Door frames and ironwork, passage arches, banners, shelves and other things on the corridor's walls. Optional |
| `msdd_furniture.js` | The corridor's chest, teleporter, staff, altar, shrine, lever and stairs. Optional |
| `msdd_relief.js` | The minis' depth in the 3D view: each part of a figure gets its own roundness, and metal shines. Optional |
| `msdd_view3d.js`, `msdd_materials.js` | The 3D view (v6.0) and the materials and zones it draws with, all made in the browser. Optional: without them, or without WebGL 2, the view is drawn in 2D |
| `motion.js`, `sound.js` | The fight animation and sound modules, shared with Hold the Line, a sister Mitz & Simz game. Optional |
| `mitznsimz_minis.js` | The shared miniatures library, which draws every hero and monster. **The game needs this file beside it** |
| `sw.js`, `msdd.webmanifest`, `icon.svg`, `icon-*.png` | Offline play, and installing it as an app with its own icon |
| `packs/` | The adventure as a standalone pack, for editing. `docs/pack_authoring.md` explains the format |
| `tests/` | 32 headless test runners, and `run_gate.sh`, which runs them all |
| `tools/security_check.js` | The security check in a real browser: hostile values in every stored key and every file input, the page's policy, and saves from the last version. `node tools/security_check.js` |
| `tools/csp.js` | Rewrites the page's security policy after an edit to `index.html`. `node tools/csp.js` |
| `tools/party_balance.js` | The party balance test: plays the campaign and an 8-floor delve with 13 party mixes. `node tools/party_balance.js` |
| `docs/TESTING.md` | Running the game locally, the tests, and where everything lives in the code |

## Running the tests

You need [Node](https://nodejs.org). From the top folder:

```sh
sh tests/run_gate.sh
```

It runs 32 runners with 2,751 checks, and ends with `GATE PASSED`. Each runner lifts a marked block of code straight out of `index.html` and runs it in Node, so the tests can't drift from the game.

## Privacy and security

The game collects nothing and sends nothing anywhere: no analytics, no tracking, no fonts or scripts from the web. Your saves, settings and Workshop adventures stay in this browser, under keys that start `delve_`. The page carries a security policy that stops it from running any script but its own or contacting any other site, and everything it reads from a file or from storage is checked and rebuilt before it is used.

## Licence

The code is under the MIT licence (see `LICENSE`): use it, change it, share it. That doesn't cover the Mitz & Simz characters or their artwork: the miniatures drawn by `mitznsimz_minis.js` and the icon are © MitzNSimz. The wall textures are CC0, from [3dtextures.me](https://3dtextures.me).

## Credits

Made by Pete at [MitzNSimz](https://mitznsimz.co.uk), Folkestone.

☕ Enjoying it? [Buy Pete some dice, or Mitz & Simz some treats.](https://ko-fi.com/mitznsimz)

Also from Mitz & Simz: [Hold the Line](https://mitznsimz-cpu.github.io/mitznsimz-hold-the-line/), [Tarokk](https://mitznsimz-cpu.github.io/mitznsimz-tarokk/) and the [D&D Encounter Tracker](https://mitznsimz-cpu.github.io/DnD-Encounter-Tracker/).
