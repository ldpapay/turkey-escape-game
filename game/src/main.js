// Boot and the one loop: input is read ONCE per frame and handed to both
// the screen handler and the world, the world advances in fixed 1/60 s
// steps (several in a slow frame, none in a fast one), and the renderer
// paints what is there. The game moves between six screens: title, play,
// paused, shop (between stages), caught and escaped.
//
// ?seed=N fixes the escape. ?shot=start|play|chase|end (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { BEST_KEY, LIVES, STEP } from './config.js';
import { createRandom } from './random.js';
import {
  createWorld, EVENT_CORN, EVENT_DECISION, EVENT_ESCAPED, EVENT_FEATHER,
  EVENT_HIT, EVENT_LIGHTNING, EVENT_MEDAL, EVENT_OVER, EVENT_SHIELD,
  EVENT_SHOP, EVENT_STAGE, EVENT_STORM,
} from './world.js';
import {
  ACTION_BUY, ACTION_CONFIRM, ACTION_DASH, ACTION_JUMP, ACTION_MUTE,
  ACTION_PAUSE, ACTION_PRESSON, ACTION_SHELTER, ACTION_SLIDE, createInput,
} from './input.js';
import { buyUpgradeByKey } from './upgrades.js';
import { createAudio } from './audio.js';
import {
  createRenderer, SCREEN_ESCAPED, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY,
  SCREEN_SHOP, SCREEN_TITLE,
} from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();
// Debug handle for play-testing (and for the finalist review): the live
// world state and the current screen, read-only from the console.
window.__gobble = { state: world.state, screen: () => screenName() };
let screenName = () => 'title';

function readBest() {
  try { return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0; } catch { return 0; }
}

function saveBest(value) {
  try { window.localStorage.setItem(BEST_KEY, String(value)); } catch { /* private windows: best lasts this visit only */ }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  screenName = () => ['title', 'play', 'paused', 'over', 'escaped', 'shop'][screen];
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();
  // Movement presses are latched until a fixed step actually runs: at
  // 60 fps a frame can hold less than one 1/60 s step, and a press taken
  // in that frame must not be dropped before the world sees it.
  let carriedActions = 0;
  const MOVEMENT_ACTIONS = ACTION_JUMP | ACTION_SLIDE | ACTION_DASH
    | ACTION_SHELTER | ACTION_PRESSON | ACTION_BUY;

  function announce(message) { status.textContent = message; }

  function startGame() {
    audio.unlock();
    audio.gobble();
    world.reset();
    accumulator = 0;
    screen = SCREEN_PLAY;
    announce(`Playing. ${LIVES} lives. 8 stages. Escape at 1000 metres.`);
  }

  function endGame(escaped) {
    screen = escaped ? SCREEN_ESCAPED : SCREEN_OVER;
    if (world.state.score > best) { best = world.state.score; saveBest(best); }
    if (escaped) audio.escaped(); else audio.caught();
    announce(escaped
      ? `Escaped! Grade ${world.state.grade}. Score ${world.state.score}. Best ${best}.`
      : `Caught. Score ${world.state.score}. Best ${best}.`);
  }

  function handleActions(actions) {
    if (actions & ACTION_MUTE) audio.toggleMute();
    if (screen === SCREEN_SHOP) {
      if (actions & ACTION_BUY) {
        const key = input.takeBuyKey();
        const bought = buyUpgradeByKey(world.state.shop, key, world.state.cornCount);
        if (bought) {
          world.state.cornCount -= bought.cost;
          audio.buy();
          announce(`Bought ${bought.name} for ${bought.cost} corn.`);
        }
      }
      if (actions & ACTION_CONFIRM) {
        screen = SCREEN_PLAY;
        announce(`Stage ${world.state.stageIndex + 1} of 8. ${world.state.stageName}.`);
      }
      return;
    }
    if (actions & ACTION_CONFIRM && (screen === SCREEN_TITLE || screen === SCREEN_OVER || screen === SCREEN_ESCAPED)) startGame();
    else if (actions & ACTION_PAUSE && screen === SCREEN_PLAY) { screen = SCREEN_PAUSED; announce('Paused.'); }
    else if (actions & (ACTION_PAUSE | ACTION_CONFIRM) && screen === SCREEN_PAUSED) { screen = SCREEN_PLAY; announce('Playing.'); }
  }

  function step(actions) {
    if (screen === SCREEN_TITLE) { world.step(STEP, 0, true); return; }
    if (screen !== SCREEN_PLAY) return;
    const events = world.step(STEP, actions, false);
    if (events & EVENT_OVER) endGame(Boolean(events & EVENT_ESCAPED));
    else if (events & EVENT_HIT) { audio.hit(); announce(world.state.lives === 1 ? 'Hit. 1 life left.' : `Hit. ${world.state.lives} lives left.`); }
    else if (events & EVENT_CORN) audio.corn();
    else if (events & EVENT_FEATHER) audio.feather();
    else if (events & EVENT_SHIELD) { audio.feather(); announce('Gravy boat blocked the hit!'); }
    else if (events & EVENT_LIGHTNING) { audio.storm(); announce('Lightning struck! A body part is hurt.'); }
    else if (events & EVENT_STORM) audio.storm();
    else if (events & EVENT_DECISION) audio.decision();
    else if (events & EVENT_MEDAL) audio.medal();
    else if (events & EVENT_STAGE) { audio.stage(); announce(`${world.state.stageName}. Shop open — spend your corn.`); }
    if ((events & EVENT_STAGE) && (events & EVENT_SHOP) && !world.state.over) screen = SCREEN_SHOP;
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    const actions = input.takeActions() | carriedActions;
    carriedActions = 0;
    handleActions(actions);
    if (screen === SCREEN_TITLE || screen === SCREEN_PLAY) {
      // The frame's one-shot actions go to the first substep only, so a
      // single jump press never becomes an instant double jump. If no
      // substep runs this frame, the movement bits carry to the next.
      let firstStep = true;
      let stepped = false;
      while (accumulator >= STEP && (screen === SCREEN_TITLE || screen === SCREEN_PLAY)) {
        step(firstStep ? actions : 0);
        firstStep = false;
        stepped = true;
        accumulator -= STEP;
      }
      if (!stepped) carriedActions = actions & MOVEMENT_ACTIONS;
      if (screen === SCREEN_SHOP) accumulator = 0;
    } else accumulator = 0;
    renderer.draw(world.state, screen, best);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) { screen = SCREEN_PAUSED; announce('Paused.'); }
  });

  announce('Gobble Run. Press Space or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
