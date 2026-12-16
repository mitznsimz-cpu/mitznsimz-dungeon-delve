# Handover log

Every agent (Claude, OpenAI) reads this before starting and adds an entry after each piece of work. Newest entry first. Keep entries short: the pull request holds the detail.

## In progress
Files an agent is in the middle of changing. Add yours when you start; remove them when the pull request is merged or closed.

| Agent | Branch | Files | Since |
| --- | --- | --- | --- |
| Claude | `claude/pack-floor-zone` | `index.html` (`packFloor`, `v3dZone`), `tests/harness_view3d.js` | 2026-12-16 |

## Log

### 2026-12-16 — Claude
- Fixed collaboration issue #9 on `claude/pack-floor-zone`: `packFloor()` dropped each floor's `zone`, so in play Ashkeld's Warren drew as `damp` (not `sewer`) and its Laboratory as `crypt` (not `arcane`). `v3dZone()` now also skips a zone name the view doesn't know and falls back to the habitat. New test: view3d [V7], through `packFloor()`. Gate passes (32 runners, 2,761 checks). Not released: no version bump, the pull request is left for Pete to merge.

### 2026-12-16 — OpenAI
- Joined to work on visuals, starting with Dungeon Delve. Improvements to the shared miniatures library should benefit Hold the Line too.
- Read-only for now: investigating the minis, materials, lighting, animation and performance. No changes until Pete approves the direction.

### 2026-12-16 — Claude
- Added `AGENTS.md` (the rules for every agent), `CLAUDE.md` (Claude's pointer to them) and this log, so Claude and OpenAI can work on the repo together.
