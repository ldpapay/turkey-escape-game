// Gobble Run v3 — the rules and state, no drawing and no browser in it:
// the turkey, Bramble, runs in place while the farm scrolls past, the
// farmer Amos McGraw chases in 5 AI states from behind, and 20 obstacles
// and 10 pickups scroll in across 12 stages and 1800 metres, in 3 modes
// (Career, Endless, Daily Dash), with 3 fork decisions, a corn combo, a
// haystack hide, a dinner clock (18:00, Thu 26 Nov 2026) and a storm with
// a second front. step() advances one fixed step and returns what happened
// as bit flags, so the caller can react (sound, announcements, shop,
// decision) without the world knowing about screens. Nothing here
// allocates after createWorld.
import {
  ACORN, CORN, CRANBERRY, DINNER, FARMER, FEATHER, FIELD, GRAVYBOAT,
  HONEY, KIND_ACORN, KIND_APPLE, KIND_BALE, KIND_BROOM, KIND_CAT,
  KIND_CLEAVER, KIND_CORN, KIND_CRANBERRY, KIND_DOG, KIND_FALLING_KNIFE,
  KIND_FEATHER, KIND_FENCE, KIND_FIREWOOD, KIND_GRAVY, KIND_GRAVYBOAT,
  KIND_HAYSTACK, KIND_HONEY, KIND_KNIFE, KIND_MAPLE, KIND_NET, KIND_OVEN,
  KIND_PIE, KIND_POT, KIND_PUMPKIN, KIND_ROLLER, KIND_SEED, KIND_SNARE,
  KIND_STEAM, KIND_TRAP, KIND_WISHBONE, LIVES, MAPLE, OBSTACLES, PIE,
  POOL_SIZE, PX_PER_METRE, RUN, SEED, STAGES, STAGE_BONUS, ESCAPE_BONUS,
  PAR_BONUS, TURKEY, TURKEY_X, WISHBONE,
} from './config.js';
import { ACTION_DASH, ACTION_HIDE, ACTION_JUMP, ACTION_SLIDE, ACTION_SHELTER, ACTION_PRESSON } from './input.js';
import {
  createDamage, damageRandomPart, dashBoostMultiplier, dashCooldownSeconds,
  jumpMultiplier, mendAllParts, mendWorstPart, repairAllParts,
} from './damage.js';
import { createShop, hasUpgrade, ownedCount } from './upgrades.js';
import { awardMedal, checkMedals, createCareer } from './career.js';
import { createStorm, resetStorm, stepStorm } from './storm.js';
import { createRadio, RADIO_LINES, sayRadio } from './radio.js';
import { DECISIONS, decisionAt } from './decisions.js';
import { farmerCreepMultiplier, farmerStateFor } from './farmer.js';
import { comboAdd, comboCornPoints, comboReset, createCombo } from './combo.js';
import { addFeel, burst, createFeel, TIER_LARGE, TIER_MEDIUM, TIER_SMALL } from './feel.js';
import { modeById, MODE_CAREER } from './modes.js';

export const EVENT_HIT = 1;
export const EVENT_CORN = 2;
export const EVENT_FEATHER = 4;
export const EVENT_STAGE = 8;
export const EVENT_OVER = 16;
export const EVENT_ESCAPED = 32;
export const EVENT_DECISION = 64;
export const EVENT_STORM = 128;
export const EVENT_MEDAL = 256;
export const EVENT_SHOP = 512;
export const EVENT_LIGHTNING = 1024;
export const EVENT_SHIELD = 2048;
export const EVENT_HIDE = 4096;
export const EVENT_COMBO = 8192;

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
    obstacles.push({ active: false, kind: KIND_FENCE, x: 0, y: 0, width: 0, height: 0, vy: 0, fall: false, chase: false, counted: false });
    pickups.push({ active: false, kind: KIND_CORN, x: 0, y: 0, size: 0 });
  }
  const damage = createDamage();
  const shop = createShop();
  const career = createCareer();
  const storm = createStorm();
  const radio = createRadio();
  const combo = createCombo();
  const feel = createFeel();
  const state = {
    turkey, obstacles, pickups, damage, shop, career, storm, radio, combo, feel,
    score: 0, distance: 0, lives: LIVES, maxLives: LIVES,
    farmerGap: FARMER.startGap, farmerState: 'PATROL', farmerTired: 0,
    speed: RUN.baseSpeed, stageIndex: 0,
    stageName: STAGES[0].name, time: 0, over: false, escaped: false,
    cause: '', cornCount: 0, cornPoints: 0, groundOffset: 0, spawnIn: 420, bonus: 0,
    stageCorn: 0, stageHits: 0, stageStartTime: 0, shelterSlow: 0, seedSlow: 0, wetTimer: 0,
    decision: { active: false, offered: false, choice: '', node: null },
    decisionsOffered: {}, decisionsMade: [],
    medalsNew: [], grade: '-', modeId: MODE_CAREER, modeName: 'CAREER',
    escapeMetres: RUN.escapeMetres, endless: false,
    dinnerLeft: DINNER.seconds, hideCooldown: 0, mapleBoost: false,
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
    item.vy = 0;
    item.counted = false;
    item.chase = kind === KIND_DOG || kind === KIND_CAT;
    item.fall = kind === KIND_FALLING_KNIFE || kind === KIND_APPLE;
    // Knives, nets and cleavers hang at head height; gravy, traps and
    // snares sit on the ground; falling knives and apples start high.
    if (kind === KIND_KNIFE || kind === KIND_NET || kind === KIND_CLEAVER) item.y = FIELD.groundY - 140;
    else if (kind === KIND_FALLING_KNIFE || kind === KIND_APPLE) item.y = FIELD.groundY - 300;
    else if (kind === KIND_STEAM) item.y = FIELD.groundY - spec.height;
    else item.y = FIELD.groundY - spec.height;
  }

  function spawnPickupRow() {
    const roll = random();
    const kind = roll < 0.50 ? KIND_CORN : roll < 0.58 ? KIND_CRANBERRY
      : roll < 0.64 ? KIND_FEATHER : roll < 0.70 ? KIND_PIE
      : roll < 0.73 ? KIND_WISHBONE : roll < 0.78 ? KIND_GRAVYBOAT
      : roll < 0.83 ? KIND_ACORN : roll < 0.88 ? KIND_MAPLE
      : roll < 0.93 ? KIND_HONEY : roll < 0.97 ? KIND_SEED : KIND_CORN;
    const count = kind === KIND_CORN || kind === KIND_CRANBERRY ? 3 + Math.floor(random() * 3) : 1;
    const baseY = FIELD.groundY - 90 - random() * 90;
    for (let i = 0; i < count; i += 1) {
      const item = free(pickups);
      if (!item) return;
      item.active = true;
      item.kind = kind;
      item.size = kind === KIND_ACORN ? ACORN.size : kind === KIND_SEED ? SEED.size : kind === KIND_CRANBERRY ? CRANBERRY.size : 30;
      item.x = FIELD.width + 40 + i * 56;
      item.y = baseY - Math.sin((i / Math.max(1, count - 1)) * Math.PI) * 60;
    }
    if (kind === KIND_CORN && random() < 0.22) {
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

  function reset(modeId) {
    const mode = modeById(modeId || MODE_CAREER);
    turkey.y = FIELD.groundY - TURKEY.height;
    turkey.vy = 0; turkey.jumps = 0; turkey.sliding = false; turkey.slideTimer = 0;
    turkey.dashTimer = 0; turkey.dashCooldown = 0; turkey.invulnerable = 0; turkey.stumble = 0;
    for (const item of obstacles) item.active = false;
    for (const item of pickups) item.active = false;
    repairAllParts(damage);
    shop.owned = {};
    career.runCorn = 0; career.runDashes = 0; career.runSlides = 0;
    career.runFeathers = 0; career.runHits = 0; career.runStageHits = 0;
    career.runOvenJumps = 0; career.runPotJumps = 0; career.runPies = 0;
    career.runHides = 0; career.runDecisions = 0; career.runDogJumps = 0;
    career.runCleanStages = 0; career.runParStages = 0;
    career.stageStartTime = 0; career.stageStartDistance = 0;
    career.unlockedThisRun = [];
    combo.count = 0; combo.max = 0; combo.multiplier = 1;
    feel.trauma = 0; feel.hitStop = 0;
    for (const p of feel.particles) p.active = false;
    resetStorm(storm);
    radio.text = RADIO_LINES.start;
    radio.until = 6;
    state.score = 0; state.distance = 0; state.lives = LIVES; state.maxLives = LIVES;
    state.farmerGap = FARMER.startGap; state.farmerState = 'PATROL'; state.farmerTired = 0;
    state.speed = RUN.baseSpeed;
    state.stageIndex = 0; state.stageName = STAGES[0].name; state.time = 0;
    state.over = false; state.escaped = false; state.cause = '';
    state.cornCount = 0; state.cornPoints = 0; state.groundOffset = 0; state.spawnIn = 420; state.bonus = 0;
    state.stageCorn = 0; state.stageHits = 0; state.stageStartTime = 0; state.shelterSlow = 0;
    state.seedSlow = 0; state.wetTimer = 0;
    state.decision = { active: false, offered: false, choice: '', node: null };
    state.decisionsOffered = {}; state.decisionsMade = [];
    state.medalsNew = []; state.grade = '-';
    state.modeId = mode.id; state.modeName = mode.name;
    state.escapeMetres = mode.escapeMetres; state.endless = mode.endless;
    state.dinnerLeft = DINNER.seconds; state.hideCooldown = 0; state.mapleBoost = false;
  }

  function gameOver(cause, escaped) {
    state.over = true;
    state.escaped = escaped;
    state.cause = cause;
    if (escaped) {
      state.score += ESCAPE_BONUS;
      if (state.dinnerLeft > 0) state.score += DINNER.bonus;
      state.grade = career.runHits === 0 && state.time < 170 ? 'S'
        : career.runHits <= 1 && state.time < 200 ? 'A'
        : career.runHits <= 3 ? 'B' : 'C';
      awardMedal(career, 'escape');
      if (career.runHits === 0) awardMedal(career, 'no-hit-run');
      if (state.grade === 'S') awardMedal(career, 'escape-s');
      if (state.grade === 'S' || state.grade === 'A') awardMedal(career, 'escape-a');
      if (state.dinnerLeft > 0) awardMedal(career, 'escape-dinner');
      addFeel(feel, TIER_LARGE);
    }
    career.runs += 1;
    career.totalCorn += career.runCorn;
    career.totalDistance += Math.floor(state.distance);
    if (escaped) career.escapes += 1;
    if (state.score > career.bestScore) career.bestScore = state.score;
    return EVENT_OVER | (escaped ? EVENT_ESCAPED : 0);
  }

  /** Apply a hit: shield blocks it, otherwise a life, a damaged part and the farmer closes in. */
  function takeHit(events) {
    if (damage.shield) {
      damage.shield = false;
      awardMedal(career, 'shield-save');
      return events | EVENT_SHIELD;
    }
    state.lives -= 1;
    state.farmerGap = Math.max(0, state.farmerGap - FARMER.hitClose);
    turkey.invulnerable = TURKEY.invulnerable;
    turkey.stumble = TURKEY.stumbleTime;
    career.runHits += 1;
    career.runStageHits += 1;
    state.stageHits += 1;
    comboReset(combo);
    damageRandomPart(damage, random, 30, hasUpgrade(shop, 'armour'));
    addFeel(feel, TIER_MEDIUM);
    burst(feel, turkey.x + 23, turkey.y + 39, '#ff6b6b', 12);
    return events | EVENT_HIT;
  }

  /** Apply one decision choice, on the transition (dialogue-systems). */
  function applyDecision(node, choiceId, events) {
    state.decision.active = false;
    state.decision.choice = choiceId;
    state.decisionsMade.push(`${node.id}:${choiceId}`);
    career.runDecisions += 1;
    if (choiceId === 'shelter') {
      state.farmerGap = Math.min(220, state.farmerGap + 60);
      storm.arrivesIn += 20;
      state.shelterSlow = 8;
      awardMedal(career, 'shelter');
    } else if (choiceId === 'press-on') {
      state.bonus += 150;
      storm.arrivesIn = Math.max(2, storm.arrivesIn - 10);
      state.farmerGap = Math.max(0, state.farmerGap - 20);
      awardMedal(career, 'press-on');
    } else if (choiceId === 'ford') {
      state.bonus += 100;
      state.farmerGap = Math.max(0, state.farmerGap - 30);
      state.wetTimer = 10;
      awardMedal(career, 'ford');
    } else if (choiceId === 'bridge') {
      state.farmerGap = Math.min(220, state.farmerGap + 40);
      state.dinnerLeft += 20;
      awardMedal(career, 'bridge');
    } else if (choiceId === 'hide') {
      state.farmerGap = Math.min(220, state.farmerGap + 80);
      turkey.invulnerable = 3;
      state.dinnerLeft -= 10;
      awardMedal(career, 'hide');
    } else if (choiceId === 'sprint') {
      state.bonus += 200;
      state.farmerGap = Math.max(0, state.farmerGap - 30);
      storm.gust = 40;
      awardMedal(career, 'sprint');
    }
    return events | EVENT_DECISION;
  }

  /** One fixed step. `actions` are ACTION_* flags; `harmless` runs the title backdrop. */
  function step(dt, actions, harmless) {
    let events = 0;
    if (state.over) return 0;
    state.time += dt;
    state.dinnerLeft = Math.max(0, DINNER.seconds - state.time);
    if (state.hideCooldown > 0) state.hideCooldown -= dt;
    if (state.seedSlow > 0) state.seedSlow -= dt;
    if (state.wetTimer > 0) state.wetTimer -= dt;
    if (state.farmerTired > 0) state.farmerTired -= dt;
    const stage = STAGES[state.stageIndex];
    let baseSpeed = Math.min(RUN.maxSpeed, stage.speed);
    if (state.endless) baseSpeed = Math.min(RUN.maxSpeed + 120, RUN.baseSpeed + state.time * 1.2);
    if (state.shelterSlow > 0) { baseSpeed *= 0.85; state.shelterSlow -= dt; }
    if (hasUpgrade(shop, 'quickfeet')) baseSpeed *= 1.08;
    state.speed = baseSpeed;
    const speed = state.speed + (storm.active ? storm.gust : 0)
      + (turkey.dashTimer > 0 ? TURKEY.dashBoost * dashBoostMultiplier(damage) : 0);

    // --- The decisions: three fork nodes from decisions.js, offered once each.
    if (state.decision.active) {
      const node = state.decision.node;
      if (actions & ACTION_SHELTER) events = applyDecision(node, node.options[0].id, events);
      else if (actions & ACTION_PRESSON) events = applyDecision(node, node.options[1].id, events);
    }
    if (!state.decision.active) {
      const node = decisionAt(state.distance, state.decisionsOffered);
      if (node) {
        state.decisionsOffered[node.id] = true;
        state.decision = { active: true, offered: true, choice: '', node, at: state.time };
        const line = node.id === 'river-ford' ? RADIO_LINES.decisionRiver
          : node.id === 'haystack-hide' ? RADIO_LINES.decisionHide : RADIO_LINES.decision;
        sayRadio(radio, line, state.time, 8);
        events |= EVENT_DECISION;
      }
    }
    // The decision waits 12 seconds, then the moment passes unanswered.
    if (state.decision.active && state.time - (state.decision.at || 0) > 12) {
      state.decision.active = false;
      state.decision.choice = 'unanswered';
    }

    // --- Hide in a haystack [H]: once per 12 s, the farmer loses the trail.
    if ((actions & ACTION_HIDE) && state.hideCooldown <= 0 && !state.decision.active) {
      state.hideCooldown = 12;
      state.farmerGap = Math.min(220, state.farmerGap + 40);
      turkey.invulnerable = Math.max(turkey.invulnerable, 1.5);
      career.runHides += 1;
      sayRadio(radio, RADIO_LINES.hide, state.time, 4);
      addFeel(feel, TIER_SMALL);
      events |= EVENT_HIDE;
    }

    // --- The storm: countdown, warning, arrival, gusts, lightning, second front.
    const stormEvent = stepStorm(storm, dt, random);
    if (stormEvent === 'warn') { sayRadio(radio, RADIO_LINES.stormWarn, state.time, 6); events |= EVENT_STORM; }
    if (stormEvent === 'arrive') {
      sayRadio(radio, RADIO_LINES.stormArrive, state.time, 6);
      awardMedal(career, 'storm-survivor');
      events |= EVENT_STORM;
    }
    if (stormEvent === 'warn-second') { sayRadio(radio, RADIO_LINES.stormSecond, state.time, 6); events |= EVENT_STORM; }
    if (stormEvent === 'second-front') {
      sayRadio(radio, RADIO_LINES.stormSecond, state.time, 6);
      awardMedal(career, 'storm-2');
      events |= EVENT_STORM;
    }
    if (stormEvent === 'strike-done') {
      const centre = turkey.x + turkey.width / 2;
      const onGround = turkey.y >= FIELD.groundY - turkey.height - 0.5;
      if (onGround && Math.abs(storm.strikeX - centre) < 120 && !hasUpgrade(shop, 'stormcloak')) {
        damageRandomPart(damage, random, 15, hasUpgrade(shop, 'armour'));
        career.runHits += 1;
        events |= EVENT_LIGHTNING;
      }
    }

    // --- Turkey verbs: jump (twice), slide under knives, dash through wood.
    const onGround = turkey.y >= FIELD.groundY - turkey.height - 0.5;
    let jumpPower = jumpMultiplier(damage) * (hasUpgrade(shop, 'wings') ? 1.25 : 1);
    if (state.wetTimer > 0) jumpPower *= 0.9;
    if (actions & ACTION_JUMP) {
      if (onGround) { turkey.vy = -TURKEY.jumpVelocity * jumpPower; turkey.jumps = 1; turkey.sliding = false; }
      else if (turkey.jumps < 2) { turkey.vy = -TURKEY.doubleJumpVelocity * jumpPower; turkey.jumps = 2; }
    }
    if (actions & ACTION_SLIDE && onGround && !turkey.sliding) {
      turkey.sliding = true;
      turkey.slideTimer = TURKEY.slideTime;
      career.runSlides += 1;
    }
    if (actions & ACTION_DASH && turkey.dashCooldown <= 0) {
      turkey.dashTimer = TURKEY.dashTime;
      turkey.dashCooldown = dashCooldownSeconds(damage, TURKEY.dashCooldown, hasUpgrade(shop, 'boots'));
      state.farmerGap = Math.min(220, state.farmerGap + FARMER.dashPush + (hasUpgrade(shop, 'boots') ? 20 : 0));
      if (state.farmerGap >= 200) state.farmerTired = 5;
      career.runDashes += 1;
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
    const distScore = Math.floor(state.distance * (hasUpgrade(shop, 'quickfeet') ? 1.05 : 1));
    state.score = distScore + state.cornPoints + state.bonus;
    state.groundOffset = (state.groundOffset + speed * dt) % 96;
    // Farmer AI: 5 states, each with its own creep multiplier.
    state.farmerState = farmerStateFor(state.farmerGap, state.farmerTired);
    const creep = (FARMER.creepPerSecond + FARMER.creepPerStage * state.stageIndex)
      * farmerCreepMultiplier(state.farmerState)
      * (hasUpgrade(shop, 'silent') ? 0.6 : 1)
      * (hasUpgrade(shop, 'whistle') ? 0.8 : 1)
      * (state.seedSlow > 0 ? 0.7 : 1);
    state.farmerGap = Math.max(0, state.farmerGap - creep * dt);
    if (state.farmerGap >= 200 && state.farmerTired <= 0) state.farmerTired = 3;

    const nextStage = stageFor(state.distance);
    if (nextStage !== state.stageIndex) {
      const stageTime = state.time - state.stageStartTime;
      if (stageTime <= STAGES[state.stageIndex].parSeconds) {
        state.bonus += PAR_BONUS;
        career.runParStages += 1;
        awardMedal(career, 'par-stage');
      }
      if (state.stageHits === 0) {
        career.runCleanStages += 1;
        awardMedal(career, 'no-hit-stage');
      }
      if (hasUpgrade(shop, 'ironbeak')) state.bonus += 100;
      state.stageIndex = nextStage;
      state.stageName = STAGES[nextStage].name;
      state.bonus += STAGE_BONUS;
      state.stageCorn = 0;
      state.stageHits = 0;
      state.stageStartTime = state.time;
      sayRadio(radio, RADIO_LINES.stage[Math.min(nextStage - 1, RADIO_LINES.stage.length - 1)] || RADIO_LINES.stage[0], state.time, 6);
      events |= EVENT_STAGE | EVENT_SHOP;
    }
    if (!state.endless && state.distance >= state.escapeMetres) return events | gameOver('escaped', true);
    if (state.farmerGap <= 0 && !harmless) return events | gameOver('caught', false);
    if (state.farmerGap < 45 && !state.decision.active) sayRadio(radio, RADIO_LINES.farmerClose, state.time, 4);
    if (state.farmerState === 'TIRED') sayRadio(radio, RADIO_LINES.farmerTired, state.time, 4);
    if (state.lives === 1) sayRadio(radio, RADIO_LINES.lowLives, state.time, 4);

    // --- Spawning: obstacle, then sometimes a pickup row behind it.
    state.spawnIn -= speed * dt;
    if (state.spawnIn <= 0) {
      if (random() < 0.62) spawnObstacle();
      else spawnPickupRow();
      const gap = stage.spawnGap;
      state.spawnIn = gap[0] + random() * (gap[1] - gap[0]);
    }

    // --- Scroll everything left; drop what left the field. Dogs and cats
    // run at the turkey, falling knives and apples drop, magnets pull corn.
    for (const item of obstacles) {
      if (!item.active) continue;
      item.x -= (item.chase ? speed * 1.35 : speed) * dt;
      if (item.fall && item.y < FIELD.groundY - item.height) {
        item.vy += 3000 * dt;
        item.y += item.vy * dt;
        if (item.y > FIELD.groundY - item.height) item.y = FIELD.groundY - item.height;
      }
      if (!item.counted && (item.kind === KIND_DOG || item.kind === KIND_CAT) && item.x + item.width < turkey.x) {
        item.counted = true;
        career.runDogJumps += 1;
      }
      if (item.x + item.width < -40) item.active = false;
    }
    for (const item of pickups) {
      if (!item.active) continue;
      item.x -= speed * dt;
      if (hasUpgrade(shop, 'magnet') && item.kind === KIND_CORN) {
        const dx = (turkey.x + 23) - (item.x + 13);
        const dy = (turkey.y + 39) - (item.y + 13);
        if (Math.abs(dx) < 120 && Math.abs(dy) < 120) { item.x += dx * 0.12; item.y += dy * 0.12; }
      }
      if (item.x + item.size < -40) item.active = false;
    }

    if (harmless) return events;

    // --- Collisions with the turkey's current box.
    const box = turkeyBox();
    for (const item of obstacles) {
      if (!item.active) continue;
      if (!overlaps(box, item)) continue;
      const spec = OBSTACLES[item.kind];
      if (item.kind === KIND_HAYSTACK) {
        // Haystack: burst through it for cover — no hit, small bonus.
        item.active = false;
        state.bonus += 10;
        state.farmerGap = Math.min(220, state.farmerGap + 5);
        continue;
      }
      if (item.kind === KIND_GRAVY) {
        // Gravy spill: the turkey slips, the farmer gains, no life lost.
        item.active = false;
        turkey.sliding = true;
        turkey.slideTimer = 0.6;
        state.farmerGap = Math.max(0, state.farmerGap - 15);
        continue;
      }
      if (item.kind === KIND_STEAM) {
        // Steam vent: blows the turkey back, the farmer gains, no life lost.
        item.active = false;
        state.farmerGap = Math.max(0, state.farmerGap - 20);
        turkey.vy = -300;
        continue;
      }
      if (turkey.dashTimer > 0 && spec.dashable) {
        item.active = false;
        state.bonus += 25;
        continue;
      }
      if (turkey.invulnerable > 0) continue;
      if (item.kind === KIND_OVEN && turkey.jumps === 2) career.runOvenJumps += 1;
      if (item.kind === KIND_POT && turkey.jumps === 2) career.runPotJumps += 1;
      item.active = false;
      events = takeHit(events);
      if (state.lives <= 0 || state.farmerGap <= 0) return events | gameOver('caught', false);
    }
    for (const item of pickups) {
      if (!item.active) continue;
      if (!overlaps(box, { x: item.x, y: item.y, width: item.size, height: item.size })) continue;
      item.active = false;
      if (item.kind === KIND_CORN || item.kind === KIND_CRANBERRY) {
        const base = item.kind === KIND_CORN ? CORN.points : CRANBERRY.points;
        const mult = comboAdd(combo);
        let pts = comboCornPoints(base, combo);
        if (hasUpgrade(shop, 'doubler')) pts *= 2;
        if (state.mapleBoost) { pts *= 2; state.mapleBoost = false; }
        state.cornPoints += pts;
        state.cornCount += 1;
        career.runCorn += 1;
        state.stageCorn += 1;
        state.farmerGap = Math.min(220, state.farmerGap + FARMER.cornPush);
        addFeel(feel, TIER_SMALL);
        burst(feel, item.x + 13, item.y + 13, '#f2c94c', 4);
        if (combo.count === 10 || combo.count === 20 || combo.count === 30) {
          sayRadio(radio, RADIO_LINES.combo, state.time, 4);
          events |= EVENT_COMBO;
        }
        events |= EVENT_CORN;
      } else if (item.kind === KIND_FEATHER) {
        state.bonus += FEATHER.points;
        state.cornPoints += FEATHER.points;
        career.runFeathers += 1;
        turkey.dashCooldown = 0;
        state.farmerGap = Math.min(220, state.farmerGap + FARMER.featherPush);
        events |= EVENT_FEATHER;
      } else if (item.kind === KIND_PIE) {
        state.bonus += PIE.points;
        career.runPies += 1;
        mendWorstPart(damage, 40);
        if (state.lives < state.maxLives) state.lives += 1;
        events |= EVENT_FEATHER;
      } else if (item.kind === KIND_WISHBONE) {
        state.bonus += WISHBONE.points;
        mendAllParts(damage, 30);
        if (state.lives < state.maxLives + 1) state.lives += 1;
        awardMedal(career, 'wishbone');
        events |= EVENT_FEATHER;
      } else if (item.kind === KIND_GRAVYBOAT) {
        state.bonus += GRAVYBOAT.points;
        damage.shield = true;
        events |= EVENT_FEATHER;
      } else if (item.kind === KIND_ACORN) {
        state.bonus += ACORN.points;
        state.farmerGap = Math.min(220, state.farmerGap + 5);
        events |= EVENT_CORN;
      } else if (item.kind === KIND_MAPLE) {
        state.bonus += MAPLE.points;
        state.mapleBoost = true;
        events |= EVENT_FEATHER;
      } else if (item.kind === KIND_HONEY) {
        state.bonus += HONEY.points;
        mendWorstPart(damage, 40);
        mendAllParts(damage, 15);
        events |= EVENT_FEATHER;
      } else if (item.kind === KIND_SEED) {
        state.bonus += SEED.points;
        state.seedSlow = 5;
        state.farmerGap = Math.min(220, state.farmerGap + 5);
        events |= EVENT_CORN;
      }
    }
    const fresh = checkMedals(career, state, ownedCount(shop));
    if (fresh.length > 0) {
      state.medalsNew = fresh;
      events |= EVENT_MEDAL;
    }
    return events;
  }

  reset();
  return { state, reset, step };
}
