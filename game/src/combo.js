// Gobble Run v3 — the corn combo. Corn grabbed without taking a hit
// builds a streak: every 10 corn in a row raises the score multiplier
// (x1, x1.5, x2, x2.5, x3 cap), and a hit resets the streak to zero. The
// multiplier applies to corn points only — distance still scores 1 per
// metre — so a clean run is worth far more than a sloppy one, and the HUD
// can show the streak the player is protecting.
export function createCombo() {
  return { count: 0, max: 0, multiplier: 1 };
}

/** One corn grabbed: streak +1, multiplier steps up every 10. */
export function comboAdd(combo) {
  combo.count += 1;
  if (combo.count > combo.max) combo.max = combo.count;
  combo.multiplier = Math.min(3, 1 + Math.floor(combo.count / 10) * 0.5);
  return combo.multiplier;
}

/** A hit breaks the streak: back to x1. */
export function comboReset(combo) {
  combo.count = 0;
  combo.multiplier = 1;
}

/** Corn points after the multiplier, rounded down. */
export function comboCornPoints(basePoints, combo) {
  return Math.floor(basePoints * combo.multiplier);
}
