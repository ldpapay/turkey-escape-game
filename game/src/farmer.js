// Gobble Run v3 — the farmer, Amos McGraw, as a 5-state AI (not one speed).
// The state is read from the gap alone, so the renderer can name it and
// the player can read his mood at a glance: PATROL when far, SEARCH when
// closing, CHASE when close, CORNER when he is about to grab the turkey,
// TIRED for a few seconds after a dash or a corn burst pushes him far back.
// Each state changes his creep multiplier — the only effect; he never
// teleports, and the gap rules in world.js still decide a catch.
export const FARMER_PATROL = 'PATROL';
export const FARMER_SEARCH = 'SEARCH';
export const FARMER_CHASE = 'CHASE';
export const FARMER_CORNER = 'CORNER';
export const FARMER_TIRED = 'TIRED';

export const FARMER_STATES = [
  { id: FARMER_PATROL, label: 'PATROL — Amos is strolling, knife in hand', creep: 0.9 },
  { id: FARMER_SEARCH, label: 'SEARCH — Amos heard a gobble, he is looking', creep: 1.15 },
  { id: FARMER_CHASE, label: 'CHASE — Amos is running! Corn! Push him back!', creep: 1.4 },
  { id: FARMER_CORNER, label: 'CORNER — He can almost touch you! DASH!', creep: 1.9 },
  { id: FARMER_TIRED, label: 'TIRED — Amos is winded, gap is safe for now', creep: 0.5 },
];

/** The farmer's state from the gap (and whether he is winded). */
export function farmerStateFor(gap, tiredTimer) {
  if (tiredTimer > 0) return FARMER_TIRED;
  if (gap < 25) return FARMER_CORNER;
  if (gap < 60) return FARMER_CHASE;
  if (gap < 120) return FARMER_SEARCH;
  return FARMER_PATROL;
}

/** Creep multiplier for a state id. */
export function farmerCreepMultiplier(stateId) {
  const found = FARMER_STATES.find((s) => s.id === stateId);
  return found ? found.creep : 1;
}

/** The label the HUD shows for a state id. */
export function farmerStateLabel(stateId) {
  const found = FARMER_STATES.find((s) => s.id === stateId);
  return found ? found.label : stateId;
}
