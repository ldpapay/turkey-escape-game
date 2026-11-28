// Gobble Run v3 — game feel (juice), from the game-feel skill: one event
// fires a small bundle of responses together within ~100 ms — sound (in
// audio.js), a particle burst, a flash, and trauma-based screen shake —
// in tiers, so a corn pickup does not get a death's treatment. Shake is
// trauma squared, decays in real time, and moves only the camera (the
// renderer translates by shakeOffset); hit-stop scales simulation time
// only, never the shake decay, and overlapping stops are owned by the
// newest id so an old timer cannot restore time early. Nothing here moves
// a body or changes a rule; the simulation in world.js never reads shake.
export const TIER_SMALL = { trauma: 0.12, hitStop: 0, particles: 4 };
export const TIER_MEDIUM = { trauma: 0.4, hitStop: 0.05, particles: 10 };
export const TIER_LARGE = { trauma: 0.85, hitStop: 0.12, particles: 28 };

export function createFeel() {
  const particles = [];
  for (let i = 0; i < 40; i += 1) {
    particles.push({ active: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, max: 1, color: '#f2c94c', size: 4 });
  }
  return { trauma: 0, hitStop: 0, hitStopId: 0, time: 0, particles };
}

/** Add shake trauma (0..1, hits add, never reset) and a hit-stop. */
export function addFeel(feel, tier) {
  feel.trauma = Math.min(1, feel.trauma + tier.trauma);
  if (tier.hitStop > 0) {
    feel.hitStopId += 1;
    feel.hitStop = Math.max(feel.hitStop, tier.hitStop);
  }
}

/** Burst `count` particles from (x, y) in `color`. */
export function burst(feel, x, y, color, count) {
  let made = 0;
  for (const p of feel.particles) {
    if (made >= count) break;
    if (p.active) continue;
    p.active = true;
    p.x = x; p.y = y;
    const angle = Math.random() * Math.PI * 2;
    const speed = 60 + Math.random() * 220;
    p.vx = Math.cos(angle) * speed;
    p.vy = Math.sin(angle) * speed - 80;
    p.max = 0.4 + Math.random() * 0.4;
    p.life = p.max;
    p.color = color;
    p.size = 3 + Math.random() * 4;
    made += 1;
  }
}

/** Advance shake decay and particles in real time (called every frame). */
export function stepFeel(feel, realDt) {
  feel.time += realDt;
  if (feel.trauma > 0) feel.trauma = Math.max(0, feel.trauma - 1.2 * realDt);
  if (feel.hitStop > 0) feel.hitStop = Math.max(0, feel.hitStop - realDt);
  for (const p of feel.particles) {
    if (!p.active) continue;
    p.life -= realDt;
    if (p.life <= 0) { p.active = false; continue; }
    p.x += p.vx * realDt;
    p.y += p.vy * realDt;
    p.vy += 500 * realDt;
  }
}

/** Camera offset from trauma squared: light hits barely move, big hits punch. */
export function shakeOffset(feel) {
  const shake = feel.trauma * feel.trauma;
  if (shake <= 0.001) return { x: 0, y: 0 };
  const t = feel.time * 30;
  return {
    x: 12 * shake * Math.sin(t * 1.7),
    y: 8 * shake * Math.sin(t * 2.3),
  };
}
