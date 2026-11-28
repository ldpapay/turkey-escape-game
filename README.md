# Gobble Run v3 — Turkey Escape: 12 stages, 20 obstacles, 12 upgrades, 48 medals, 3 modes

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/ldpapay/turkey-escape-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/ldpapay/turkey-escape-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Thursday 26 November 2026, 17:32. Thanksgiving dinner is at 18:00, and
Bramble the turkey is the main course. He escapes the farm in one
12-stage career — Farmyard, Cornfield, Barn, Orchard, Cellar, Kitchen,
Pantry, River, Pumpkin Patch, Smokehouse, Woods, Pardon Pines — 1800
metres outrunning farmer Amos McGraw while dodging 20 obstacles,
surviving two storm fronts, answering 3 fork decisions on the radio,
hiding in haystacks, building a corn combo, buying 12 upgrades between
stages, and chasing 48 medals and an S-grade escape before the dinner bell.

Built for the [make.fun bounty "Make the best turkey escape game"](https://make.fun/bounty/turkey-run-game-01).

## How to play

Open `game/index.html` in a desktop browser (or run `node serve.ts` and
open http://localhost:8080). No network, no build step.

- **1 / 2 / 3** — pick a mode on the title screen: Career (12 stages,
  1800m), Endless (no finish line, speed climbs forever), Daily Dash
  (Thu 26 Nov 2026 seeded sprint, 900m, par 75s)
- **Space / ↑ / W / click** — jump (press again mid-air for a double jump)
- **↓ / S** — slide under hanging carving knives, nets and cleavers
- **Shift / X** — dash through fences, bales, pumpkins, brooms and firewood (never the oven or the pot)
- **H** — hide in a haystack (once per 12s, farmer loses the trail)
- **1 / 2** — answer the radio decision at each fork (barn, river, haystack)
- **1–9, 0, Q, E** — buy upgrades in the between-stage shop
- **P / Esc** — pause, **M** — mute

## Rules

- 3 lives. Hitting an obstacle costs a life, damages a random body part,
  breaks the corn combo, and lets the farmer close in. If he catches you, dinner is served.
- Per-part damage: Left Wing, Right Wing, Tail Feathers, Legs, each 0–100%.
  Hurt wings jump lower, a hurt tail recharges the dash slower, hurt legs
  dash weaker. Pie mends the worst part; honey mends two; a wishbone mends everything.
- Farmer Amos has 5 AI states — PATROL, SEARCH, CHASE, CORNER, TIRED —
  each with its own creep speed, shown on the HUD. A dash that pushes him
  past 200px leaves him winded (TIRED, creep ×0.5) for a few seconds.
- 20 obstacles: fence, hay bale, oven, carving knife, pumpkin, mousetrap,
  rolling pin, gravy spill (slippery — you slide, the farmer gains),
  farm dog, farmer net, falling knife, meat cleaver, boiling pot, barn cat,
  sweeping broom, falling apple, snare wire, firewood pile, steam vent,
  haystack hide (burst through it for cover, no hit).
- 10 pickups: corn (points + farmer push-back, builds the combo),
  cranberry (+20, combo), golden feather (dash refill), pie (+1 life,
  mends a part), wishbone (+1 life, mends all parts), gravy boat
  (shield — blocks the next hit), acorn (+25), maple leaf (next corn row
  ×2), honey (mends parts), pumpkin seed (+15, farmer creep −30% for 5s).
- Corn combo: every 10 corn without a hit raises the multiplier
  (x1 → x1.5 → x2 → x2.5 → x3 cap). A hit resets it to x1.
- 12 stages, 150m each, each with a named goal, a par time (beat it for a
  150-point bonus) and a no-hit medal. Clearing a stage opens the shop.
- 12 upgrades, bought with corn: Stronger Wings (12), Feather Armour (15),
  Dash Boots (10), Corn Magnet (8), Lucky Wishbone (20), Silent Steps (10),
  Second Wind (18, +1 max life), Iron Beak (14, +100 pts per stage),
  Storm Cloak (16, lightning cannot hurt you), Corn Doubler (22),
  Quick Feet (12, +8% speed), Farmer Whistle (14, creep −20% more).
- The Thanksgiving storm arrives in 55 seconds: wind gusts push the run,
  rain falls, lightning strikes the ground — jump the bolt or take damage.
  A second front rolls in at 120 seconds with faster lightning and
  stronger gusts. At 300m Mabel offers the barn fork: shelter (+farmer
  gap, +20s storm) or press on (+150 points, storm −10s). At 900m the
  river fork: ford it (+100, wet wings) or take the bridge (safe, +20s
  dinner clock). At 1500m Grandma Rose offers the last cover: hide in the
  haystack (+80 gap) or sprint for the pines (+200 points).
- Dinner clock: dinner is at 18:00, the run starts 17:32 with 200 seconds
  on the clock. Escape before the bell for a 300-point bonus.
- Radio: Mabel the hen reports every stage, the storm, each decision and
  the shop; Amos shouts when he is close; Grandma Rose calls dinner from
  the kitchen window.
- 48 medals (First Corn, Corn King, Corn Legend, Pardon Bound, Combo x30,
  Decision Maker, Before Dinner, Master Kitted, S-Rank Escape…) plus a
  career log (runs, escapes, best score) and a graded escape: S, A, B or C.
- Score is distance plus corn points (combo-multiplied), stage bonuses,
  par bonuses, decision bonuses, and 500 for escaping (+300 before dinner).
- Game feel: every hit fires a tiered bundle — sound, particle burst,
  trauma screen shake (trauma², camera only) and a short hit-stop — so a
  corn pickup (small) never gets a death's (large) treatment.

## Files

- `game/src/config.js` — tuning, 12 stages, 20 obstacles, 10 pickups, storm, dinner clock, upgrades
- `game/src/world.js` — rules: turkey, farmer AI, obstacles, pickups, storm, 3 decisions, combo, hide, score
- `game/src/damage.js` — per-part damage and its effects on jump, dash and speed
- `game/src/upgrades.js` — the 12-upgrade shop: costs, ownership, effects
- `game/src/career.js` — 48 medals, career totals, escape grading
- `game/src/storm.js` — storm countdown, warning, arrival, gusts, lightning, second front
- `game/src/radio.js` — Mabel, Amos and Grandma Rose: stage, storm, decision and shop lines
- `game/src/decisions.js` — the 3 fork decisions as a branching graph (node, question, 2 choices each)
- `game/src/farmer.js` — Amos McGraw's 5-state AI: PATROL, SEARCH, CHASE, CORNER, TIRED
- `game/src/combo.js` — corn combo streak and its score multiplier (x1 to x3)
- `game/src/feel.js` — game feel: trauma shake, hit-stop, particle bursts, in tiers
- `game/src/modes.js` — the 3 modes: Career 1800m, Endless, Daily Dash 900m
- `game/src/render.js` — all canvas drawing, dense HUD, title, shop, decision and end screens
- `game/src/input.js` — keyboard and pointer actions, incl. mode keys, hide, 12 shop keys
- `game/src/audio.js` — WebAudio bleeps, gobbles, storm, medal and shop sounds, no audio files
- `game/src/shots.js` — the screenshot scenes (`?shot=start|play|chase|end`)
- `game/src/main.js` — boot, fixed-step loop, hit-stop, mode pick, screen state machine (title/play/shop/over)
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with `vendor/makefun-game.ts`
- `serve.ts` — serves `game/` locally for play-testing
- `shots.json` — the four screenshot scenes and their seeds
