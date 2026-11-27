// Gobble Run — the rules and state, no drawing and no browser in it: the
// turkey runs in place while the farm scrolls past, the farmer chases from
// behind, and ovens, carving knives, fences, bales and pumpkins scroll in.
// step() advances one fixed step and returns what happened as bit flags, so
// the caller can react (sound, announcements) without the world knowing
// about screens. Nothing here allocates after createWorld returns.
import {
  CORN, FARMER, FEATHER, FIELD, KIND_BALE, KIND_CORN, KIND_FEATHER,
  KIND_FENCE, KIND_KNIFE, KIND_OVEN, KIND_PUMPKIN, LIVES, OBSTACLES,
  POOL_SIZE, PX_PER_METRE, RUN, STAGES, STAGE_BONUS, ESCAPE_BONUS, TURKEY,
  TURKEY_X,
} from './config.js';
import { ACTION_DASH, ACTION_JUMP, ACTION_SLIDE } from './input.js';

export const EVENT_HIT = 1;
export const EVENT_CORN = 2;
export const EVENT_FEATHER = 4;
export const EVENT_STAGE = 8;
export const EVENT_OVER = 16;
export const EVENT_ESCAPED = 32;

function overlaps(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

export function createWorld(random) {
  const turkey = {
    x: TURKEY_X, y: FIELD.groundY - TURKEY.height, width: TURKEY.width, height: TURKEY.height,
    vy: 0, jumps: 0, sliding: false, slideTimer: 0, dashTimer: 0, dashCooldown: 0,
    invulnerable: 0, stumble: 0, runPhase: 0,
  };
  const obstacles = [];
  const pickups = [];
  for (let i = 0; i < POOL_SIZE; i += 1) {
    obstacles.push({ active: false, kind: KIND_FENCE, x: 0, y: 0, width: 0, height: 0 });
    pickups.push({ active: false, kind: KIND_CORN, x: 0, y: 0, size: 0 });
  }
  const state = {
    turkey, obstacles, pickups, score: 0, distance: 0, lives: LIVES,
    farmerGap: FARMER.startGap, speed: RUN.baseSpeed, stageIndex: 0,
    stageName: STAGES[0].name, time: 0, over: false, escaped: false,
    cause: '', cornCount: 0, groundOffset: 0, spawnIn: 420, bonus: 0,
  };

  function stageFor(distance) {
    let index = 0;
    for (let i = 0; i < STAGES.length; i += 1) if (distance >= STAGES[i].fromMetres) index = i;
    return index;
  }

  function free(list) {
    for (let i = 0; i < list.length; i += 1) if (!list[i].active) return list[i];
    return null;
  }

  function spawnObstacle() {
    const stage = STAGES[state.stageIndex];
    const kind = stage.obstacles[Math.floor(random() * stage.obstacles.length)];
    const spec = OBSTACLES[kind];
    const item = free(obstacles);
    if (!item) return;
    item.active = true;
    item.kind = kind;
    item.width = spec.width;
    item.height = spec.height;
    item.x = FIELD.width + 40;
    // The knife hangs at head height — low enough to catch a standing
    // turkey, high enough that a good jump clears it.
    item.y = kind === KIND_KNIFE ? FIELD.groundY - 140 : FIELD.groundY - spec.height;
  }

  function spawnPickupRow() {
    // A short arc of corn, sometimes with a golden feather above it.
    const count = 3 + Math.floor(random() * 3);
    const baseY = FIELD.groundY - 90 - random() * 90;
    for (let i = 0; i < count; i += 1) {
      const item = free(pickups);
      if (!item) return;
      item.active = true;
      item.kind = KIND_CORN;
      item.size = CORN.size;
      item.x = FIELD.width + 40 + i * 56;
      item.y = baseY - Math.sin((i / Math.max(1, count - 1)) * Math.PI) * 60;
    }
    if (random() < 0.22) {
      const feather = free(pickups);
      if (feather) {
        feather.active = true;
        feather.kind = KIND_FEATHER;
        feather.size = FEATHER.size;
        feather.x = FIELD.width + 40 + count * 56;
        feather.y = FIELD.groundY - 190;
      }
    }
  }

  function turkeyBox() {
    if (turkey.sliding) return { x: turkey.x - 12, y: FIELD.groundY - TURKEY.slideHeight, width: TURKEY.slideWidth, height: TURKEY.slideHeight };
    return { x: turkey.x, y: turkey.y, width: turkey.width, height: turkey.height };
  }

  function reset() {
    turkey.y = FIELD.groundY - TURKEY.height;
    turkey.vy = 0; turkey.jumps = 0; turkey.sliding = false; turkey.slideTimer = 0;
    turkey.dashTimer = 0; turkey.dashCooldown = 0; turkey.invulnerable = 0; turkey.stumble = 0;
    for (const item of obstacles) item.active = false;
    for (const item of pickups) item.active = false;
    state.score = 0; state.distance = 0; state.lives = LIVES;
    state.farmerGap = FARMER.startGap; state.speed = RUN.baseSpeed;
    state.stageIndex = 0; state.stageName = STAGES[0].name; state.time = 0;
    state.over = false; state.escaped = false; state.cause = '';
    state.cornCount = 0; state.groundOffset = 0; state.spawnIn = 420; state.bonus = 0;
  }

  function gameOver(cause, escaped) {
    state.over = true;
    state.escaped = escaped;
    state.cause = cause;
    if (escaped) state.score += ESCAPE_BONUS;
    return EVENT_OVER | (escaped ? EVENT_ESCAPED : 0);
  }

  /** One fixed step. `actions` are ACTION_* flags; `harmless` runs the title backdrop. */
  function step(dt, actions, harmless) {
    let events = 0;
    if (state.over) return 0;
    state.time += dt;
    const stage = STAGES[state.stageIndex];
    state.speed = Math.min(RUN.maxSpeed, stage.speed);
    const speed = state.speed + (turkey.dashTimer > 0 ? TURKEY.dashBoost : 0);

    // --- Turkey verbs: jump (twice), slide under knives, dash through wood.
    const onGround = turkey.y >= FIELD.groundY - turkey.height - 0.5;
    if (actions & ACTION_JUMP) {
      if (onGround) { turkey.vy = -TURKEY.jumpVelocity; turkey.jumps = 1; turkey.sliding = false; events |= 0; }
      else if (turkey.jumps < 2) { turkey.vy = -TURKEY.doubleJumpVelocity; turkey.jumps = 2; }
    }
    if (actions & ACTION_SLIDE && onGround && !turkey.sliding) {
      turkey.sliding = true;
      turkey.slideTimer = TURKEY.slideTime;
    }
    if (actions & ACTION_DASH && turkey.dashCooldown <= 0) {
      turkey.dashTimer = TURKEY.dashTime;
      turkey.dashCooldown = TURKEY.dashCooldown;
      state.farmerGap = Math.min(220, state.farmerGap + FARMER.dashPush);
    }

    turkey.vy += TURKEY.gravity * dt;
    turkey.y += turkey.vy * dt;
    if (turkey.y >= FIELD.groundY - turkey.height) {
      turkey.y = FIELD.groundY - turkey.height;
      turkey.vy = 0;
      turkey.jumps = 0;
    }
    if (turkey.sliding) {
      turkey.slideTimer -= dt;
      if (turkey.slideTimer <= 0) turkey.sliding = false;
    }
    if (turkey.dashTimer > 0) turkey.dashTimer -= dt;
    if (turkey.dashCooldown > 0) turkey.dashCooldown -= dt;
    if (turkey.invulnerable > 0) turkey.invulnerable -= dt;
    if (turkey.stumble > 0) turkey.stumble -= dt;
    turkey.runPhase += dt * (onGround ? speed / 28 : 0);

    // --- The world scrolls; distance and score grow with it.
    state.distance += (speed * dt) / PX_PER_METRE;
    state.score = Math.floor(state.distance) + state.cornCount * CORN.points + state.bonus;
    state.groundOffset = (state.groundOffset + speed * dt) % 96;
    state.farmerGap = Math.max(0, state.farmerGap - (FARMER.creepPerSecond + FARMER.creepPerStage * state.stageIndex) * dt);

    const nextStage = stageFor(state.distance);
    if (nextStage !== state.stageIndex) {
      state.stageIndex = nextStage;
      state.stageName = STAGES[nextStage].name;
      state.bonus += STAGE_BONUS;
      events |= EVENT_STAGE;
    }
    if (state.distance >= RUN.escapeMetres) return events | gameOver('escaped', true);
    if (state.farmerGap <= 0 && !harmless) return events | gameOver('caught', false);

    // --- Spawning: obstacle, then sometimes a corn row behind it.
    state.spawnIn -= speed * dt;
    if (state.spawnIn <= 0) {
      if (random() < 0.62) spawnObstacle();
      else spawnPickupRow();
      const gap = stage.spawnGap;
      state.spawnIn = gap[0] + random() * (gap[1] - gap[0]);
    }

    // --- Scroll everything left; drop what left the field.
    for (const item of obstacles) {
      if (!item.active) continue;
      item.x -= speed * dt;
      if (item.x + item.width < -40) item.active = false;
    }
    for (const item of pickups) {
      if (!item.active) continue;
      item.x -= speed * dt;
      if (item.x + item.size < -40) item.active = false;
    }

    if (harmless) return events;

    // --- Collisions with the turkey's current box.
    const box = turkeyBox();
    for (const item of obstacles) {
      if (!item.active) continue;
      if (!overlaps(box, item)) continue;
      const spec = OBSTACLES[item.kind];
      if (turkey.dashTimer > 0 && spec.dashable) {
        item.active = false;
        state.bonus += 25;
        continue;
      }
      if (turkey.invulnerable > 0) continue;
      item.active = false;
      state.lives -= 1;
      state.farmerGap = Math.max(0, state.farmerGap - FARMER.hitClose);
      turkey.invulnerable = TURKEY.invulnerable;
      turkey.stumble = TURKEY.stumbleTime;
      events |= EVENT_HIT;
      if (state.lives <= 0 || state.farmerGap <= 0) return events | gameOver('caught', false);
    }
    for (const item of pickups) {
      if (!item.active) continue;
      if (!overlaps(box, { x: item.x, y: item.y, width: item.size, height: item.size })) continue;
      item.active = false;
      if (item.kind === KIND_CORN) {
        state.cornCount += 1;
        state.farmerGap = Math.min(220, state.farmerGap + FARMER.cornPush);
        events |= EVENT_CORN;
      } else {
        state.bonus += FEATHER.points;
        turkey.dashCooldown = 0;
        state.farmerGap = Math.min(220, state.farmerGap + FARMER.featherPush);
        events |= EVENT_FEATHER;
      }
    }
    return events;
  }

  reset();
  return { state, reset, step };
}
