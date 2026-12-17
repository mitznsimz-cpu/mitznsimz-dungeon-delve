# Working on Mitz & Simz: Dungeon Delve

This file is for every AI agent that works on this repo: Claude and OpenAI both. Pete owns the game; the agents help. Two agents can be at work on the repo at the same time, and neither one can see the other's work except through this repo. So:

1. **Before you start:** pull `main`, read `HANDOVER.md`, and look at the commits and open pull requests since your last session.
2. **When you finish a piece of work:** add an entry to `HANDOVER.md`.

## How we work together
- **Branches and pull requests, always.** Name the branch `claude/<topic>` or `openai/<topic>`, so it's clear whose work it is. Never push to `main`, never force-push, and never rewrite history.
- **Who merges:**
  - Claude may merge its own pull requests once the gate passes.
  - OpenAI's pull requests are merged by Pete, or by a Claude session after Pete asks it to review them.
- **Before you start on a file another agent is in the middle of,** check the "In progress" list in `HANDOVER.md`. If the file is there, pick other work, or tell Pete.
- **One logical change per pull request.** Make targeted edits. Don't reformat, reorder or re-indent code you aren't changing. A noisy diff hides real changes and collides with the other agent's work.
- **Version numbers belong to the release.** A feature pull request doesn't touch the version: the `<h1>` version in `index.html` and `CACHE` in `sw.js`. Releases are cut by Claude or Pete, who bump both.
- **Describe every pull request:** what changed and why, which files it touches, and the gate result. If it changes how the game looks, include a screenshot.
- **Never change or skip a test to make it pass** without saying so plainly in the pull request.
- **Never commit keys, tokens or passwords.**

## How the game is built
- **No build system.** Vanilla JavaScript and HTML canvas, plus WebGL 2 for the 3D corridor. No npm packages in the shipped game. It's a PWA hosted on GitHub Pages at https://mitznsimz-cpu.github.io/mitznsimz-dungeon-delve/.
- **`index.html` is the game.** Its rules sit in marked blocks (`/* ==== COMBAT CORE START ==== */` … `END`). The test harnesses lift those blocks straight out of the HTML and run them in Node, so the blocks must stay pure: no DOM, no `localStorage`, no `Math.random()`. `docs/TESTING.md` lists every block.
- **The other files:**
  - `msdd_view3d.js`: the 3D view.
  - `msdd_relief.js`: the minis' depth and shine in it.
  - `msdd_fittings.js`: what's on its walls and doors, and the arches.
  - `msdd_furniture.js`: its chest, teleporter, staff, altar, shrine, lever and stairs.
  - `msdd_materials.js`: its shader-made materials and zones.
  - `msdd_assets.js`: wall textures (CC0).
  - `msdd_workshop.js`: the floor editor.
  - `motion.js` and `sound.js`: the shared fight animation and sound modules.
  - `mitznsimz_minis.js`: the shared miniatures library. The page loads it before the game's own script, and can't run without it.
- **New files:** add them to `ASSETS` in `sw.js`, or offline play breaks.

## Files shared with Hold the Line
The two games share code, and each shared file has one owner. Change a shared file only in its owner's repo, then copy it across, as a pull request in each repo that links to the other.

| File | Owner | Notes |
| --- | --- | --- |
| `mitznsimz_minis.js` (between `MINI CORE START` and `MINI CORE END`) | **Dungeon Delve** | The canonical copy is this repo's file, which `index.html` loads. There is no second copy in this repo. Hold the Line copies the core block and keeps its own adapter after `MINI CORE END`. Check the copies with `node tests/minis.test.js mitznsimz_minis.js path/to/delve/mitznsimz_minis.js` in Hold the Line. |
| `msdd_materials.js` | **Dungeon Delve** | Hold the Line copies it unchanged. |
| `motion.js`, `sound.js` | **Hold the Line** | Never edit them here; new versions are copied from Hold the Line. A change has to work in both games. |

## The look
- **The minis:** every hero and monster is an unpainted miniature on a round base. They're drawn in code by `mitznsimz_minis.js`, in one style shared with Hold the Line. The figures and the Mitz & Simz characters are © MitzNSimz.
- **Mitz and Simz** are Pete's two cats and the brand's characters. They take turns and get equal billing. Mitz has a red collar with a gold M, Simz a gold collar with a red S. The brand colours are red and gold.
- **Movement and walls:** the corridor is true 3D (WebGL 2), with torchlight, relief, shadows, paper-thick minis and lit cards, and themed zones such as lava forges and violet magic. Movement stays one square at a time; this is not a free-roaming shooter. No angled or curved walls for now. Without WebGL 2 the game draws a 2D view, which must keep working.
- **Original art only:**
  - No renders of real sculptors' miniatures. The STL renders are switched off until the sculptors give permission; keep them off and don't ship them.
  - No recognisable characters, logos or copyrighted artwork from anyone else.
  - Monsters and rules come from SRD 5.1 or are original. No Wizards of the Coast product identity, such as beholders, mind flayers or displacer beasts.
- **Pictures in the repo:** add raster images (PNG or WebP) only if they really help, keep them small, and record in `CREDITS.md` (create it if it isn't there yet) how each was made and under what licence.
- **Check your pictures by looking at them.** Render, take a screenshot, look, fix, and only then open the pull request. `tools/fight_shots.js` and `tools/layout_shots.js` take screenshots.

## Rules that never bend
- **The game collects nothing and sends nothing anywhere.** No analytics, tracking or remote logging. No fonts, images, scripts or styles from other sites: everything is in the repo.
- **Storage:** every `localStorage` key, IndexedDB name and cache this game uses starts with `delve_`. Never read, write or clear another app's storage, and never call `localStorage.clear()`. Every Mitz & Simz app on `mitznsimz-cpu.github.io` shares one storage, and the Encounter Tracker's keys (`enc_*`, `custom_monsters`, `custom_spells`, `_parser_payload`, and their `dev_` copies) must never be touched.
- **Security:**
  - Anything from a file, from storage or from a pack is rebuilt before use (`cleanData`), and shown as text, never as markup.
  - The page carries a security policy (CSP). After any edit to the inline script in `index.html`, run `node tools/csp.js`, or the page won't run.
  - No inline `on…=` handlers, no `eval`, no `new Function`.
- **Saves from the live version must keep loading.** If you change the save's shape, add a migration and a fixture (`tools/make_fixture.js`).

## Tests
- **The gate:** `sh tests/run_gate.sh` must end with `GATE PASSED` before a pull request.
- **The security check:** run `node tools/security_check.js` too, if you touched files, storage, saves or anything that writes HTML.
- **Docs:** if you add a file or a feature, update `README.md` and `docs/TESTING.md` in the same pull request.
