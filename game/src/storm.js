// Gobble Run v2 — the Thanksgiving storm. It arrives on a countdown, then
// it is the run's second enemy: wind gusts push the scroll speed around,
// rain falls, and lightning strikes the ground ahead of the turkey. The
// storm never touches the drawing; render.js reads storm.state.
import { STORM } from './config.js';

export function createStorm() {
  return {
    arrivesIn: STORM.arrivesInSeconds,
    active: false,
    warned: false,
    gust: 0,
    gustTimer: 0,
    lightningTimer: STORM.lightningEverySeconds,
    strikeX: -1,
    strikeTimer: 0,
    flash: 0,
    survived: false,
    secondFront: false,
    secondWarned: false,
    secondIn: STORM.secondFrontSeconds,
  };
}

/** Advance the storm one step. Returns 'warn' | 'arrive' | 'strike' | null. */
export function stepStorm(storm, dt, random) {
  if (storm.flash > 0) storm.flash -= dt;
  if (storm.strikeTimer > 0) {
    storm.strikeTimer -= dt;
    if (storm.strikeTimer <= 0) {
      storm.strikeX = -1;
      return 'strike-done';
    }
    return null;
  }
  if (!storm.active) {
    storm.arrivesIn -= dt;
    if (storm.arrivesIn <= STORM.warningSeconds && !storm.warned) {
      storm.warned = true;
      return 'warn';
    }
    if (storm.arrivesIn <= 0) {
      storm.active = true;
      storm.survived = true;
      return 'arrive';
    }
    return null;
  }
  // Second front at 120 s: faster lightning, stronger gusts.
  if (!storm.secondFront) {
    storm.secondIn -= dt;
    if (storm.secondIn <= STORM.warningSeconds && !storm.secondWarned) {
      storm.secondWarned = true;
      return 'warn-second';
    }
    if (storm.secondIn <= 0) {
      storm.secondFront = true;
      storm.survived = true;
      return 'second-front';
    }
  }
  const gustMax = storm.secondFront ? STORM.secondGustMax : STORM.gustMax;
  const lightningEvery = storm.secondFront ? STORM.secondLightningEverySeconds : STORM.lightningEverySeconds;
  storm.gustTimer -= dt;
  if (storm.gustTimer <= 0) {
    storm.gustTimer = STORM.gustEverySeconds;
    storm.gust = (random() * 2 - 1) * gustMax;
  }
  storm.lightningTimer -= dt;
  if (storm.lightningTimer <= 0) {
    storm.lightningTimer = lightningEvery;
    storm.strikeX = 160 + random() * 320;
    storm.strikeTimer = 0.7;
    storm.flash = 0.25;
    return 'strike';
  }
  return null;
}

/** Reset the storm for a fresh run. */
export function resetStorm(storm) {
  storm.arrivesIn = STORM.arrivesInSeconds;
  storm.active = false;
  storm.warned = false;
  storm.gust = 0;
  storm.gustTimer = 0;
  storm.lightningTimer = STORM.lightningEverySeconds;
  storm.strikeX = -1;
  storm.strikeTimer = 0;
  storm.flash = 0;
  storm.survived = false;
  storm.secondFront = false;
  storm.secondWarned = false;
  storm.secondIn = STORM.secondFrontSeconds;
}
