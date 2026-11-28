// Gobble Run v3 — the three ways to run. CAREER is the full escape:
// 12 stages, 1800 metres, Farmyard to Pardon Pines, graded S/A/B/C.
// ENDLESS has no finish line: the farm scrolls forever, speed keeps
// climbing, and the score is the distance — how far before Amos catches
// you? DAILY DASH is a seeded 900-metre sprint for Thursday 26 November
// 2026, dinner at 18:00: same farm for every bird that day, par 75 s.
// The mode is picked on the title screen with 1, 2 or 3; the world reads
// only mode.escapeMetres and mode.endless, so the rules stay one path.
export const MODE_CAREER = 'career';
export const MODE_ENDLESS = 'endless';
export const MODE_DAILY = 'daily';

export const MODES = [
  {
    id: MODE_CAREER, key: '1', name: 'CAREER', escapeMetres: 1800, endless: false,
    desc: '12 stages, 1800m, Farmyard → Pardon Pines, graded S/A/B/C',
  },
  {
    id: MODE_ENDLESS, key: '2', name: 'ENDLESS', escapeMetres: 0, endless: true,
    desc: 'No finish line — speed climbs forever, how far can you run?',
  },
  {
    id: MODE_DAILY, key: '3', name: 'DAILY DASH', escapeMetres: 900, endless: false,
    desc: 'Thu 26 Nov 2026 seeded sprint, 900m, par 75s, same farm for all',
  },
];

/** A mode by its number key ('1'..'3'), or null. */
export function modeByKey(key) {
  return MODES.find((mode) => mode.key === key) || null;
}

/** A mode by its id, or the career mode. */
export function modeById(id) {
  return MODES.find((mode) => mode.id === id) || MODES[0];
}
