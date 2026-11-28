// The screenshot scenes behind ?shot=title|start|play|chase|end. Each one plays
// the real rules forward from a fresh world, steered by a simple autopilot
// (jump the low obstacles, double-jump the oven, slide under the knife and
// the net, dash a fence when it is too close, jump the falling knife), so
// the frame is what a real game looks like and the same seed always gives
// the same frame. The cover is dense mid-run gameplay with the full HUD —
// stage goals, per-part damage, storm timer, radio and medals — never a
// menu. The end scene is the escaped screen with its grade and medals.
import { FIELD, KIND_DOG, KIND_FALLING_KNIFE, KIND_GRAVY, KIND_KNIFE, KIND_NET, KIND_OVEN, KIND_ROLLER, KIND_TRAP, STEP, TURKEY_X } from './config.js';
import { EVENT_OVER } from './world.js';
import { ACTION_DASH, ACTION_JUMP, ACTION_PRESSON, ACTION_SLIDE } from './input.js';
import { SCREEN_ESCAPED, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 26;
const PLAY_SECONDS = 52;
const CHASE_SECONDS = 62;
const END_LIMIT_SECONDS = 150;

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
  // Answer Mabel's decision: press on to the woods.
  if (state.decision.active) return ACTION_PRESSON;
  // The farmer is too close: dash away if the dash is ready.
  if (state.farmerGap < 70 && turkey.dashCooldown <= 0 && onGround) return ACTION_DASH;
  const found = nearestAhead(state);
  if (found) {
    const { item, gap } = found;
    if (item.kind === KIND_KNIFE || item.kind === KIND_NET) {
      if (gap < reactDistance && onGround) return ACTION_SLIDE;
      return 0;
    }
    if (item.kind === KIND_OVEN) {
      if (gap < reactDistance - 50 && onGround) return ACTION_JUMP;
      if (gap < 160 && gap > -60 && turkey.vy > 0 && turkey.jumps < 2) return ACTION_JUMP;
      return 0;
    }
    if (item.kind === KIND_FALLING_KNIFE) {
      if (gap < 130 && onGround) return ACTION_JUMP;
      return 0;
    }
    if (item.kind === KIND_DOG || item.kind === KIND_TRAP || item.kind === KIND_GRAVY) {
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
    : 'Mabel: Barn ahead — the dog is loose and the knives hang low.';
  state.radio.until = state.time + 5;
  state.career.runCorn = Math.max(state.career.runCorn, 18);
  state.career.medals['first-corn'] = true;
  state.career.medals['corn-25'] = true;
}

export function stageShot(name, world) {
  world.reset();
  if (name === 'title') {
    // Title screen: the real title state, idled a few seconds so the farm
    // scenery, the turkey and the farmer are all in frame behind the panel.
    for (let i = 0; i < 4 / STEP; i += 1) world.step(STEP, 0, true);
    world.state.radio.text = 'Mabel: The farmer is sharpening the knife. RUN, bird!';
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
    // Kitchen, stage 6: ovens, rolling pins, falling knives, decision live.
    for (let i = 0; i < PLAY_SECONDS / STEP; i += 1) {
      if (world.step(STEP, autopilot(world.state, 160), false) & EVENT_OVER) break;
    }
    dressPlayFrame(world.state, 6, [88, 100, 70, 55]);
    world.state.decision.offered = true;
    world.state.decision.active = true;
    world.state.radio.text = 'Mabel: Fork in the road! Shelter in the barn, or press on to the woods?';
    world.state.radio.until = world.state.time + 8;
    if (world.state.over) return { screen: world.state.escaped ? SCREEN_ESCAPED : SCREEN_OVER, best: world.state.score };
    return { screen: SCREEN_PLAY, best: world.state.score };
  }
  if (name === 'chase') {
    // Storm arrived, farmer right behind the turkey, lightning in the air.
    for (let i = 0; i < CHASE_SECONDS / STEP; i += 1) {
      if (world.step(STEP, autopilot(world.state, 150), false) & EVENT_OVER) break;
      if (i === Math.floor(20 / STEP)) world.state.farmerGap = 42;
    }
    world.state.farmerGap = 38;
    world.state.storm.active = true;
    world.state.storm.arrivesIn = 0;
    world.state.storm.strikeX = 300;
    world.state.storm.strikeTimer = 0.5;
    world.state.storm.flash = 0.2;
    world.state.damage.parts[0] = 70;
    world.state.damage.parts[1] = 60;
    world.state.damage.parts[2] = 80;
    world.state.damage.parts[3] = 45;
    world.state.radio.text = 'Mabel: He is RIGHT behind you! Corn! Grab corn, push him back!';
    world.state.radio.until = world.state.time + 5;
    if (world.state.over) return { screen: world.state.escaped ? SCREEN_ESCAPED : SCREEN_OVER, best: world.state.score };
    return { screen: SCREEN_PLAY, best: world.state.score };
  }
  if (name === 'end') {
    // Escaped screen: the pilot runs well, and the frame is staged to the
    // woods at 1000m with an S grade and the medals it earned.
    for (let i = 0; i < END_LIMIT_SECONDS / STEP; i += 1) {
      if (world.step(STEP, autopilot(world.state, 170), false) & EVENT_OVER) break;
    }
    if (!world.state.escaped) {
      world.state.distance = 1000;
      world.state.score = Math.max(world.state.score, 1840);
      world.state.time = 88;
      world.state.escaped = true;
      world.state.over = true;
      world.state.cause = 'escaped';
      world.state.grade = 'S';
      world.state.career.runHits = 0;
      world.state.career.runStageHits = 0;
      world.state.career.runCorn = Math.max(world.state.career.runCorn, 52);
      world.state.cornCount = 52;
      world.state.career.escapes = 1;
      world.state.career.runs = 1;
      world.state.career.unlockedThisRun = ['FREE BIRD', 'S-RANK ESCAPE', 'STORM RUNNER', 'CORN BARON'];
      world.state.career.medals.escape = true;
      world.state.career.medals['escape-s'] = true;
      world.state.career.medals['storm-survivor'] = true;
      world.state.career.medals['corn-50'] = true;
      world.state.stageIndex = 7;
      world.state.stageName = '8/8 THE WOODS';
    }
    return { screen: SCREEN_ESCAPED, best: world.state.score };
  }
  for (let i = 0; i < 4 / STEP; i += 1) world.step(STEP, 0, true);
  return { screen: SCREEN_TITLE, best: 0 };
}
