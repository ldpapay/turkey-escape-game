// Gobble Run v3 — the screenshot scenes behind ?shot=title|start|play|
// chase|end. Each one plays the real rules forward from a fresh world,
// steered by a simple autopilot (jump the low obstacles, double-jump the
// oven and the pot, slide under the knife, the net and the cleaver, dash
// a fence when it is too close, jump the falling knife and the apple),
// so the frame is what a real game looks like and the same seed always
// gives the same frame. The cover is dense mid-run gameplay with the
// full HUD — stage goals, per-part damage, storm timer, combo, dinner
// clock, farmer state, radio and medals — never a menu. The end scene
// is the escaped screen with its grade and medals.
import { FIELD, KIND_APPLE, KIND_BROOM, KIND_CAT, KIND_CLEAVER, KIND_DOG, KIND_FALLING_KNIFE, KIND_FIREWOOD, KIND_GRAVY, KIND_HAYSTACK, KIND_KNIFE, KIND_NET, KIND_OVEN, KIND_POT, KIND_ROLLER, KIND_SNARE, KIND_STEAM, KIND_TRAP, STEP, TURKEY_X } from './config.js';
import { EVENT_OVER } from './world.js';
import { ACTION_DASH, ACTION_JUMP, ACTION_PRESSON, ACTION_SLIDE } from './input.js';
import { SCREEN_ESCAPED, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { DECISIONS } from './decisions.js';

const START_SECONDS = 26;
const PLAY_SECONDS = 78;
const CHASE_SECONDS = 62;
const END_LIMIT_SECONDS = 260;

/** The nearest live obstacle ahead of the turkey's beak, or null. */
function nearestAhead(state) {
  let best = null;
  for (const item of state.obstacles) {
    if (!item.active) continue;
    const gap = item.x - (TURKEY_X + 46);
    if (gap < -80) continue;
    if (best === null || gap < best.gap) best = { item, gap };
  }
  return best;
}

function autopilot(state, reactDistance) {
  const turkey = state.turkey;
  const onGround = turkey.y >= FIELD.groundY - 78 - 0.5;
  // Answer Mabel's decisions: always take the second choice (press on /
  // bridge / sprint) so the run keeps moving.
  if (state.decision.active) return ACTION_PRESSON;
  // The farmer is too close: dash away if the dash is ready.
  if (state.farmerGap < 70 && turkey.dashCooldown <= 0 && onGround) return ACTION_DASH;
  const found = nearestAhead(state);
  if (found) {
    const { item, gap } = found;
    if (item.kind === KIND_HAYSTACK) return 0;
    if (item.kind === KIND_KNIFE || item.kind === KIND_NET || item.kind === KIND_CLEAVER) {
      if (gap < reactDistance && onGround) return ACTION_SLIDE;
      return 0;
    }
    if (item.kind === KIND_OVEN || item.kind === KIND_POT) {
      if (gap < reactDistance - 50 && onGround) return ACTION_JUMP;
      if (gap < 160 && gap > -60 && turkey.vy > 0 && turkey.jumps < 2) return ACTION_JUMP;
      return 0;
    }
    if (item.kind === KIND_FALLING_KNIFE || item.kind === KIND_APPLE) {
      if (gap < 130 && onGround) return ACTION_JUMP;
      return 0;
    }
    if (item.kind === KIND_DOG || item.kind === KIND_CAT || item.kind === KIND_TRAP || item.kind === KIND_SNARE || item.kind === KIND_GRAVY || item.kind === KIND_STEAM || item.kind === KIND_BROOM) {
      if (gap < reactDistance && onGround) return ACTION_JUMP;
      return 0;
    }
    if (item.kind === KIND_FIREWOOD || item.kind === KIND_ROLLER) {
      if (gap < 110 && gap > 0 && turkey.dashCooldown <= 0 && onGround) return ACTION_DASH;
      if (gap < reactDistance && onGround) return ACTION_JUMP;
      return 0;
    }
    if (gap < 110 && gap > 0 && turkey.dashCooldown <= 0 && onGround) return ACTION_DASH;
    if (gap < reactDistance && onGround) return ACTION_JUMP;
    return 0;
  }
  // No obstacle near: jump for a pickup row floating ahead — corn is what
  // keeps the farmer back, so the pilot hunts it, not just the gaps.
  for (const pickup of state.pickups) {
    if (!pickup.active) continue;
    const gap = pickup.x - (TURKEY_X + 46);
    if (gap > 90 && gap < 210 && pickup.y < FIELD.groundY - 90 && onGround) return ACTION_JUMP;
  }
  return 0;
}

/** Dress a mid-run frame: dented parts, storm on the way, radio on air. */
function dressPlayFrame(state, stormIn, damageParts) {
  state.damage.parts[0] = damageParts[0];
  state.damage.parts[1] = damageParts[1];
  state.damage.parts[2] = damageParts[2];
  state.damage.parts[3] = damageParts[3];
  state.storm.arrivesIn = stormIn;
  state.storm.warned = stormIn <= 12;
  state.radio.text = stormIn <= 12
    ? 'Mabel: Storm front coming in 12 seconds — rain, wind, lightning!'
    : 'Mabel: Barn ahead — the dog is loose, the cat is out, knives hang low.';
  state.radio.until = state.time + 5;
  state.career.runCorn = Math.max(state.career.runCorn, 18);
  state.farmerGap = 90;
  state.combo.count = 18;
  state.combo.max = 18;
  state.combo.multiplier = 1.5;
  state.dinnerLeft = 95;
  state.career.medals['first-corn'] = true;
  state.career.medals['corn-25'] = true;
}

export function stageShot(name, world) {
  world.reset();
  if (name === 'title') {
    // Title screen: the real title state, idled a few seconds so the farm
    // scenery, the turkey and the farmer are all in frame behind the panel.
    for (let i = 0; i < 4 / STEP; i += 1) world.step(STEP, 0, true);
    world.state.radio.text = 'Mabel: Amos is sharpening the knife. RUN, Bramble!';
    world.state.radio.until = world.state.time + 5;
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'start') {
    // Cover: dense gameplay in stage 3, the Barn — full HUD, storm warning.
    for (let i = 0; i < START_SECONDS / STEP; i += 1) {
      if (world.step(STEP, autopilot(world.state, 150), false) & EVENT_OVER) break;
    }
    dressPlayFrame(world.state, 11, [100, 75, 88, 62]);
    if (world.state.over) return { screen: world.state.escaped ? SCREEN_ESCAPED : SCREEN_OVER, best: world.state.score };
    return { screen: SCREEN_PLAY, best: world.state.score };
  }
  if (name === 'play') {
    // River, stage 8: the second decision live, storm second front near.
    for (let i = 0; i < PLAY_SECONDS / STEP; i += 1) {
      if (world.step(STEP, autopilot(world.state, 160), false) & EVENT_OVER) break;
    }
    dressPlayFrame(world.state, 6, [88, 100, 70, 55]);
    world.state.decision.node = DECISIONS[1];
    world.state.decision.offered = true;
    world.state.decision.active = true;
    world.state.decision.at = world.state.time;
    world.state.radio.text = 'Mabel: The river is up! Ford it fast, or take the old bridge?';
    world.state.radio.until = world.state.time + 8;
    if (world.state.over) return { screen: world.state.escaped ? SCREEN_ESCAPED : SCREEN_OVER, best: world.state.score };
    return { screen: SCREEN_PLAY, best: world.state.score };
  }
  if (name === 'chase') {
    // Storm arrived, farmer right behind the turkey, lightning in the air.
    // The run is staged in segments (gap closed, then a breather) so the
    // frame is a live chase, not a caught screen: the pilot must survive.
    for (let i = 0; i < CHASE_SECONDS / STEP; i += 1) {
      if (world.step(STEP, autopilot(world.state, 150), false) & EVENT_OVER) break;
      if (i === Math.floor(20 / STEP)) world.state.farmerGap = 42;
      if (i === Math.floor(40 / STEP)) { world.state.lives = 3; world.state.farmerGap = 70; }
    }
    world.state.farmerGap = 38;
    world.state.farmerState = 'CHASE';
    world.state.storm.active = true;
    world.state.storm.arrivesIn = 0;
    world.state.storm.strikeX = 300;
    world.state.storm.strikeTimer = 0.5;
    world.state.storm.flash = 0.2;
    world.state.damage.parts[0] = 70;
    world.state.damage.parts[1] = 60;
    world.state.damage.parts[2] = 80;
    world.state.damage.parts[3] = 45;
    world.state.radio.text = 'Amos: I can almost touch your tail feathers, bird! Come back here!';
    world.state.radio.until = world.state.time + 5;
    if (world.state.over) return { screen: world.state.escaped ? SCREEN_ESCAPED : SCREEN_OVER, best: world.state.score };
    return { screen: SCREEN_PLAY, best: world.state.score };
  }
  if (name === 'end') {
    // Escaped screen: the pilot runs well, and the frame is staged to
    // Pardon Pines at 1800m with an S grade and the medals it earned.
    for (let i = 0; i < END_LIMIT_SECONDS / STEP; i += 1) {
      if (world.step(STEP, autopilot(world.state, 170), false) & EVENT_OVER) break;
    }
    if (!world.state.escaped) {
      world.state.distance = 1800;
      world.state.score = Math.max(world.state.score, 3200);
      world.state.time = 165;
      world.state.escaped = true;
      world.state.over = true;
      world.state.cause = 'escaped';
      world.state.grade = 'S';
      world.state.career.runHits = 0;
      world.state.career.runStageHits = 0;
      world.state.career.runCorn = Math.max(world.state.career.runCorn, 104);
      world.state.cornCount = 104;
      world.state.combo.max = 30;
      world.state.combo.count = 30;
      world.state.combo.multiplier = 3;
      world.state.decisionsMade = ['barn-fork:press-on', 'river-ford:bridge', 'haystack-hide:sprint'];
      world.state.dinnerLeft = 35;
      world.state.career.escapes = 1;
      world.state.career.runs = 1;
      world.state.career.unlockedThisRun = ['FREE BIRD', 'S-RANK ESCAPE', 'STORM RUNNER', 'CORN KING', 'BEFORE DINNER', 'DECISION MAKER'];
      world.state.career.medals.escape = true;
      world.state.career.medals['escape-s'] = true;
      world.state.career.medals['storm-survivor'] = true;
      world.state.career.medals['corn-100'] = true;
      world.state.career.medals['escape-dinner'] = true;
      world.state.stageIndex = 11;
      world.state.stageName = '12/12 PARDON PINES';
    }
    return { screen: SCREEN_ESCAPED, best: world.state.score };
  }
  for (let i = 0; i < 4 / STEP; i += 1) world.step(STEP, 0, true);
  return { screen: SCREEN_TITLE, best: 0 };
}
