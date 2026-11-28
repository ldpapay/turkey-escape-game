// Gobble Run v2 — career, medals and the graded escape. Twenty-four
// medals, each with a plain condition on the run and the career totals.
// The career log survives between visits in localStorage; medals are
// checked after every event so a run can unlock several at once.
export const MEDALS = [
  { id: 'first-corn', name: 'FIRST CORN', desc: 'Grab your first corn' },
  { id: 'corn-25', name: 'CORN HOARDER', desc: '25 corn in one run' },
  { id: 'corn-50', name: 'CORN BARON', desc: '50 corn in one run' },
  { id: 'corn-100', name: 'CORN KING', desc: '100 corn in one run' },
  { id: 'stage-2', name: 'FIELD HAND', desc: 'Reach the Cornfield' },
  { id: 'stage-4', name: 'BARN STORMER', desc: 'Reach the Orchard' },
  { id: 'stage-6', name: 'KITCHEN RAIDER', desc: 'Reach the Kitchen' },
  { id: 'stage-8', name: 'WOODSMAN', desc: 'Reach the Woods' },
  { id: 'no-hit-stage', name: 'CLEAN FEATHERS', desc: 'Clear a stage with no hit' },
  { id: 'no-hit-run', name: 'UNTOUCHABLE', desc: 'Escape with no hits at all' },
  { id: 'par-stage', name: 'ON THE CLOCK', desc: 'Beat a stage par time' },
  { id: 'dash-10', name: 'DASH DANCER', desc: 'Dash 10 times in one run' },
  { id: 'dash-oven', name: 'OVEN JUMPER', desc: 'Double-jump an oven' },
  { id: 'slide-5', name: 'LOW RIDER', desc: 'Slide under 5 knives or nets' },
  { id: 'feather-3', name: 'GOLDEN GOOSE', desc: 'Grab 3 golden feathers' },
  { id: 'wishbone', name: 'MAKE A WISH', desc: 'Grab a wishbone' },
  { id: 'shield-save', name: 'GRAVY SAVIOUR', desc: 'A gravy boat blocks a hit' },
  { id: 'storm-survivor', name: 'STORM RUNNER', desc: 'Survive the Thanksgiving storm' },
  { id: 'shelter', name: 'WISE BIRD', desc: 'Choose shelter at the decision' },
  { id: 'press-on', name: 'PRESS ON!', desc: 'Choose press-on at the decision' },
  { id: 'upgrade-1', name: 'FIRST REFIT', desc: 'Buy your first upgrade' },
  { id: 'upgrade-3', name: 'WELL KITTED', desc: 'Own 3 upgrades in one run' },
  { id: 'escape', name: 'FREE BIRD', desc: 'Escape Thanksgiving dinner' },
  { id: 'escape-s', name: 'S-RANK ESCAPE', desc: 'Escape with an S grade' },
];

/** A fresh career: totals across visits, and this run's counters. */
export function createCareer() {
  return {
    runs: 0, escapes: 0, bestScore: 0, totalCorn: 0, totalDistance: 0,
    medals: {}, unlockedThisRun: [],
    runCorn: 0, runDashes: 0, runSlides: 0, runFeathers: 0, runHits: 0,
    runStageHits: 0, runOvenJumps: 0, stageStartTime: 0, stageStartDistance: 0,
  };
}

/** Award a medal if it is not held yet. Returns its name, or null. */
export function awardMedal(career, id) {
  if (career.medals[id]) return null;
  career.medals[id] = true;
  const medal = MEDALS.find((item) => item.id === id);
  career.unlockedThisRun.push(medal ? medal.name : id);
  return medal ? medal.name : id;
}

/** How many of the 24 medals the career holds. */
export function medalCount(career) {
  return Object.keys(career.medals).length;
}

/** Grade the escape: S needs speed, no hits and medals; C is a bare escape. */
export function gradeEscape(state, career) {
  if (!state.escaped) return '-';
  const timeBonus = state.time < 95;
  if (career.runHits === 0 && timeBonus) return 'S';
  if (career.runHits <= 1 && state.time < 115) return 'A';
  if (career.runHits <= 3) return 'B';
  return 'C';
}

/** Check every medal against the run so far. Returns names newly unlocked. */
export function checkMedals(career, state, shopOwned) {
  const fresh = [];
  const give = (id) => { const name = awardMedal(career, id); if (name) fresh.push(name); };
  if (career.runCorn >= 1) give('first-corn');
  if (career.runCorn >= 25) give('corn-25');
  if (career.runCorn >= 50) give('corn-50');
  if (career.runCorn >= 100) give('corn-100');
  if (state.stageIndex >= 1) give('stage-2');
  if (state.stageIndex >= 3) give('stage-4');
  if (state.stageIndex >= 5) give('stage-6');
  if (state.stageIndex >= 7) give('stage-8');
  if (career.runDashes >= 10) give('dash-10');
  if (career.runOvenJumps >= 1) give('dash-oven');
  if (career.runSlides >= 5) give('slide-5');
  if (career.runFeathers >= 3) give('feather-3');
  if (shopOwned >= 1) give('upgrade-1');
  if (shopOwned >= 3) give('upgrade-3');
  if (state.escaped) {
    give('escape');
    if (career.runHits === 0) give('no-hit-run');
    if (gradeEscape(state, career) === 'S') give('escape-s');
  }
  return fresh;
}
