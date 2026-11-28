// Gobble Run v2 — per-part damage. The turkey has four parts, each with
// its own condition, and each damaged part changes how the turkey moves:
// a hurt wing weakens the jump, a hurt tail slows the dash recharge, hurt
// legs weaken the dash. Nothing here draws; render.js reads the numbers.
export const PART_LEFT_WING = 0;
export const PART_RIGHT_WING = 1;
export const PART_TAIL = 2;
export const PART_LEGS = 3;

export const PART_NAMES = ['L WING', 'R WING', 'TAIL', 'LEGS'];
export const PART_SHORT = ['LW', 'RW', 'TL', 'LG'];

/** A fresh, undamaged turkey: every part at 100%. */
export function createDamage() {
  return { parts: [100, 100, 100, 100], shield: false };
}

/** Damage one random part by `amount` (halved by Feather Armour). Returns the part index hit. */
export function damageRandomPart(damage, random, amount, armoured) {
  const part = Math.floor(random() * 4);
  const hit = armoured ? Math.round(amount / 2) : amount;
  damage.parts[part] = Math.max(0, damage.parts[part] - hit);
  return part;
}

/** Mend the most damaged part by `amount`. Returns the part mended, or -1 when all are whole. */
export function mendWorstPart(damage, amount) {
  let worst = -1;
  for (let i = 0; i < 4; i += 1) {
    if (worst < 0 || damage.parts[i] < damage.parts[worst]) worst = i;
  }
  if (worst < 0 || damage.parts[worst] >= 100) return -1;
  damage.parts[worst] = Math.min(100, damage.parts[worst] + amount);
  return worst;
}

/** Mend every part by `amount`. */
export function mendAllParts(damage, amount) {
  for (let i = 0; i < 4; i += 1) damage.parts[i] = Math.min(100, damage.parts[i] + amount);
}

/** Reset every part to 100% and drop the shield. */
export function repairAllParts(damage) {
  for (let i = 0; i < 4; i += 1) damage.parts[i] = 100;
  damage.shield = false;
}

/** Jump power multiplier: each wing below 50% costs jump height. */
export function jumpMultiplier(damage) {
  let mult = 1;
  if (damage.parts[PART_LEFT_WING] < 50) mult -= 0.18;
  if (damage.parts[PART_RIGHT_WING] < 50) mult -= 0.18;
  if (damage.parts[PART_LEFT_WING] < 25) mult -= 0.12;
  if (damage.parts[PART_RIGHT_WING] < 25) mult -= 0.12;
  return Math.max(0.5, mult);
}

/** Dash recharge in seconds: a hurt tail makes the dash come back slower. */
export function dashCooldownSeconds(damage, baseCooldown, dashBoots) {
  let cooldown = baseCooldown;
  if (damage.parts[PART_TAIL] < 50) cooldown += 2;
  if (damage.parts[PART_TAIL] < 25) cooldown += 2;
  if (dashBoots) cooldown -= 3;
  return Math.max(1.5, cooldown);
}

/** Dash boost multiplier: hurt legs make the dash weaker. */
export function dashBoostMultiplier(damage) {
  if (damage.parts[PART_LEGS] < 25) return 0.6;
  if (damage.parts[PART_LEGS] < 50) return 0.8;
  return 1;
}

/** The worst part's condition, for the HUD's overall CONDITION number. */
export function worstPartCondition(damage) {
  return Math.min(damage.parts[0], damage.parts[1], damage.parts[2], damage.parts[3]);
}
