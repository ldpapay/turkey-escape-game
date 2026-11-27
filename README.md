# Gobble Run — Turkey Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/ldpapay/turkey-escape-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/ldpapay/turkey-escape-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Thanksgiving dinner is tonight, and you are the main course. A turkey
escapes the farm, outrunning the farmer while dodging the oven and the
carving knife, through the farmyard, the barn, and the kitchen, to the
woods 1000 metres away.

Built for the [make.fun bounty "Make the best turkey escape game"](https://make.fun/bounty/turkey-run-game-01).

## How to play

Open `game/index.html` in a desktop browser (or run `node serve.ts` and
open http://localhost:8080). No network, no build step.

- **Space / ↑ / W / click** — jump (press again mid-air for a double jump)
- **↓ / S** — slide under hanging carving knives
- **Shift / X** — dash through fences, bales and pumpkins (never the oven)
- **P / Esc** — pause, **M** — mute

## Rules

- 3 lives. Hitting an obstacle costs a life and lets the farmer close in.
- The farmer creeps closer the whole run; corn pushes him back, a golden
  feather refills the dash at once. If he catches you, dinner is served.
- Score is distance plus corn, stage bonuses, and 500 for escaping.
- Stages: The Farmyard (0m), The Barn (300m, knives appear), The Kitchen
  (650m, ovens appear). Escape at 1000m.

## Files

- `game/src/config.js` — tuning, stages, palette
- `game/src/world.js` — rules: turkey, farmer, obstacles, pickups, score
- `game/src/render.js` — all canvas drawing, HUD, title and end screens
- `game/src/input.js` — keyboard and pointer actions
- `game/src/audio.js` — WebAudio bleeps and gobbles, no audio files
- `game/src/shots.js` — the screenshot scenes (`?shot=start|play|chase|end`)
- `game/src/main.js` — boot, fixed-step loop, screen state machine
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with `vendor/makefun-game.ts`
- `serve.ts` — serves `game/` locally for play-testing
- `shots.json` — the four screenshot scenes and their seeds
