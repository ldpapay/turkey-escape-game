// The screenshot scenes behind ?shot=start|play|chase|end. Each one plays
// the real rules forward from a fresh world, steered by a simple autopilot
// (jump the low obstacles, double-jump the oven, slide under the knife,
// dash a fence when it is too close), so the frame is what a short game
// really looks like and the same seed always gives the same frame. The end
// scene's pilot reacts late, so it is caught — as a hurried player is.
import { FIELD, KIND_KNIFE, KIND_OVEN, STEP, TURKEY_X } from './config.js';
import { EVENT_OVER } from './world.js';
import { ACTION_DASH, ACTION_JUMP, ACTION_SLIDE } from './input.js';
import { SCREEN_ESCAPED, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 4;
const PLAY_SECONDS = 30;
const CHASE_SECONDS = 46;
const END_LIMIT_SECONDS = 120;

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
  const found = nearestAhead(state);
  if (!found) return 0;
  const { item, gap } = found;
  const turkey = state.turkey;
  const onGround = turkey.y >= FIELD.groundY - 78 - 0.5;
  if (item.kind === KIND_KNIFE) {
    if (gap < reactDistance && onGround) return ACTION_SLIDE;
    return 0;
  }
  if (item.kind === KIND_OVEN) {
    if (gap < react - 50 && onGround) return ACTION_JUMP;
    // Second jump while falling over the oven, to clear its tall top.
    if (gap < 160 && gap > -60 && turkey.vy > 0 && turkey.jumps < 2) return ACTION_JUMP;
    return 0;
  }
  if (gap < 110 && gap > 0 && turkey.dashCooldown <= 0 && onGround) return ACTION_DASH;
  if (gap < reactDistance && onGround) return ACTION_JUMP;
  return 0;
}

export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'chase' && name !== 'end') {
    for (let i = 0; i < START_SECONDS / STEP; i += 1) world.step(STEP, 0, true);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  const seconds = name === 'chase' ? CHASE_SECONDS : name === 'end' ? END_LIMIT_SECONDS : PLAY_SECONDS;
  const react = name === 'end' ? 80 : 150;
  for (let i = 0; i < seconds / STEP; i += 1) {
    if (world.step(STEP, autopilot(world.state, react), false) & EVENT_OVER) break;
    if (name === 'chase' && i === Math.floor(20 / STEP)) world.state.farmerGap = 42;
  }
  if (world.state.over) {
    return { screen: world.state.escaped ? SCREEN_ESCAPED : SCREEN_OVER, best: world.state.score };
  }
  return { screen: SCREEN_PLAY, best: world.state.score };
}
