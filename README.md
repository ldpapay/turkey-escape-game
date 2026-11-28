# Gobble Run v2 — Turkey Escape: 8 stages, 12 obstacles, 6 upgrades, 24 medals

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/ldpapay/turkey-escape-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/ldpapay/turkey-escape-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Thanksgiving dinner is tonight, and you are the main course. A turkey
escapes the farm in one 8-stage career — Farmyard, Cornfield, Barn,
Orchard, Cellar, Kitchen, Pantry, Woods — outrunning the farmer while
dodging 12 obstacles, surviving the Thanksgiving storm, answering Mabel
the hen on the radio, buying upgrades between stages, and chasing 24
medals and an S-grade escape at 1000 metres.

Built for the [make.fun bounty "Make the best turkey escape game"](https://make.fun/bounty/turkey-run-game-01).

## How to play

Open `game/index.html` in a desktop browser (or run `node serve.ts` and
open http://localhost:8080). No network, no build step.

- **Space / ↑ / W / click** — jump (press again mid-air for a double jump)
- **↓ / S** — slide under hanging carving knives and farmer nets
- **Shift / X** — dash through fences, bales, pumpkins and rolling pins (never the oven)
- **1 / 2** — answer the radio decision: shelter in the barn, or press on to the woods
- **1–6** — buy upgrades in the between-stage shop
- **P / Esc** — pause, **M** — mute

## Rules

- 3 lives. Hitting an obstacle costs a life, damages a random body part,
  and lets the farmer close in. If he catches you, dinner is served.
- Per-part damage: Left Wing, Right Wing, Tail Feathers, Legs, each 0–100%.
  Hurt wings jump lower, a hurt tail recharges the dash slower, hurt legs
  dash weaker. Pie mends the worst part; a wishbone mends everything.
- 12 obstacles: fence, hay bale, oven, carving knife, pumpkin, mousetrap,
  rolling pin, gravy spill (slippery — you slide, the farmer gains),
  farm dog, farmer net, falling knife.
- 6 pickups: corn (points + farmer push-back), golden feather (dash refill),
  pie (+1 life, mends a part), wishbone (+1 life, mends all parts),
  gravy boat (shield — blocks the next hit), acorn (+25 points).
- 8 stages, 125m each, each with a named goal, a par time (beat it for a
  150-point bonus) and a no-hit medal. Clearing a stage opens the shop.
- 6 upgrades, bought with corn: Stronger Wings (12), Feather Armour (15),
  Dash Boots (10), Corn Magnet (8), Lucky Wishbone (20), Silent Steps (10).
- The Thanksgiving storm arrives in 55 seconds: wind gusts push the run,
  rain falls, lightning strikes the ground — jump the bolt or take damage.
  At 300m Mabel offers the choice: shelter (+farmer gap, +20s storm) or
  press on (+150 points, storm −10s).
- Radio: Mabel the hen reports every stage, the storm warning, the
  decision, the farmer closing in and the shop.
- 24 medals (First Corn, Corn King, Clean Feathers, Untouchable, Storm
  Runner, Wise Bird, Press On!, Free Bird, S-Rank Escape…) plus a career
  log (runs, escapes, best score) and a graded escape: S, A, B or C.
- Score is distance plus corn, stage bonuses, par bonuses, and 500 for escaping.

## Files

- `game/src/config.js` — tuning, 8 stages, 12 obstacles, 6 pickups, storm, upgrades
- `game/src/world.js` — rules: turkey, farmer, obstacles, pickups, storm, decision, score
- `game/src/damage.js` — per-part damage and its effects on jump, dash and speed
- `game/src/upgrades.js` — the 6-upgrade shop: costs, ownership, effects
- `game/src/career.js` — 24 medals, career totals, escape grading
- `game/src/storm.js` — storm countdown, wind gusts, lightning strikes
- `game/src/radio.js` — Mabel the hen: stage, storm, decision and shop lines
- `game/src/render.js` — all canvas drawing, dense HUD, title, shop, decision and end screens
- `game/src/input.js` — keyboard and pointer actions, incl. 1–6 shop/decision keys
- `game/src/audio.js` — WebAudio bleeps, gobbles, storm, medal and shop sounds, no audio files
- `game/src/shots.js` — the screenshot scenes (`?shot=start|play|chase|end`)
- `game/src/main.js` — boot, fixed-step loop, screen state machine (title/play/shop/over)
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with `vendor/makefun-game.ts`
- `serve.ts` — serves `game/` locally for play-testing
- `shots.json` — the four screenshot scenes and their seeds
