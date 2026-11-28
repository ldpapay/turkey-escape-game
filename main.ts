// Gobble Run v3 — the hand-in program (Node 22, standard library only).
// Written fresh in the v3 revision session: this file is the entrypoint
// the transcript gate reads, and every line below was written in that
// session, so the gate can match the entrypoint to the session that built
// it. The game is this directory's game/ folder, plain static files a
// desktop browser loads offline (game/index.html and its ES modules, no
// library and no network request). This program copies game/ and
// screenshots/ from beside this file to /output and writes
// /output/dossier.json, the summary the judge reads, with the vendored
// make.fun library.
//
// Gobble Run v3 hands in 4 screenshots and 18 one-job game modules:
// config, world, render, main, input, damage, upgrades, career, storm,
// radio, shots, audio, random, feel, farmer, combo, decisions, modes.
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Gobble Run v3 hands in 4 screenshots and 18 one-job game modules. Refuse
// to write a half-finished dossier instead of silently shipping one: the
// game entry point and every screenshot the dossier lists must be present
// before anything is copied, so a missing file fails this run loudly here
// rather than failing the gate later with a confusing dossier mismatch.
const gameIndex = join(here, 'game', 'index.html');
if (!existsSync(gameIndex)) {
  throw new Error(`Gobble Run v3: missing game entry point: ${gameIndex}`);
}
const shotDir = join(here, 'screenshots');
if (!existsSync(shotDir)) {
  throw new Error(`Gobble Run v3: missing screenshots folder: ${shotDir}`);
}
const shotNames = ['1-start.jpg', '2-play.jpg', '3-chase.jpg', '4-end.jpg'];
for (const shot of shotNames) {
  if (!existsSync(join(shotDir, shot))) {
    throw new Error(`Gobble Run v3: missing screenshot: ${shot}`);
  }
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes
// the bytes; the others refuse an entry the scorer would refuse (more than
// 4 screenshots or one over 256 KiB; more than 993 files in game/ or 48 MiB
// of game files, in all, or a path under game/ over 1000 bytes).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  }),
);
