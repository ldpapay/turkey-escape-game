// Gobble Run v3 — career, medals and the graded escape. Forty-eight
// medals, each with a plain condition on the run and the career totals.
// The career log survives between visits in localStorage; medals are
// checked after every event so a run can unlock several at once.
export const MEDALS = [
  { id: 'first-corn', name: 'FIRST CORN', desc: 'Grab your first corn' },
  { id: 'corn-25', name: 'CORN HOARDER', desc: '25 corn in one run' },
  { id: 'corn-50', name: 'CORN BARON', desc: '50 corn in one run' },
  { id: 'corn-100', name: 'CORN KING', desc: '100 corn in one run' },
  { id: 'corn-150', name: 'CORN EMPEROR', desc: '150 corn in one run' },
  { id: 'corn-200', name: 'CORN LEGEND', desc: '200 corn in one run' },
  { id: 'stage-2', name: 'FIELD HAND', desc: 'Reach the Cornfield' },
  { id: 'stage-4', name: 'BARN STORMER', desc: 'Reach the Orchard' },
  { id: 'stage-6', name: 'KITCHEN RAIDER', desc: 'Reach the Kitchen' },
  { id: 'stage-8', name: 'RIVER RAT', desc: 'Reach the River' },
  { id: 'stage-10', name: 'SMOKE EATER', desc: 'Reach the Smokehouse' },
  { id: 'stage-12', name: 'PARDON BOUND', desc: 'Reach Pardon Pines' },
  { id: 'no-hit-stage', name: 'CLEAN FEATHERS', desc: 'Clear a stage with no hit' },
  { id: 'no-hit-3', name: 'THREE CLEAN STAGES', desc: 'Clear 3 stages with no hit in one run' },
  { id: 'no-hit-run', name: 'UNTOUCHABLE', desc: 'Escape with no hits at all' },
  { id: 'par-stage', name: 'ON THE CLOCK', desc: 'Beat a stage par time' },
  { id: 'par-3', name: 'CLOCKWORK BIRD', desc: 'Beat 3 stage par times in one run' },
  { id: 'dash-10', name: 'DASH DANCER', desc: 'Dash 10 times in one run' },
  { id: 'dash-oven', name: 'OVEN JUMPER', desc: 'Double-jump an oven' },
  { id: 'dash-pot', name: 'POT JUMPER', desc: 'Double-jump a boiling pot' },
  { id: 'slide-5', name: 'LOW RIDER', desc: 'Slide under 5 knives or nets' },
  { id: 'slide-15', name: 'BELLY SLIDER', desc: 'Slide under 15 knives, nets or cleavers' },
  { id: 'feather-3', name: 'GOLDEN GOOSE', desc: 'Grab 3 golden feathers' },
  { id: 'feather-5', name: 'FEATHER STORM', desc: 'Grab 5 golden feathers in one run' },
  { id: 'wishbone', name: 'MAKE A WISH', desc: 'Grab a wishbone' },
  { id: 'pie-3', name: 'PIE LOVER', desc: 'Eat 3 pies in one run' },
  { id: 'shield-save', name: 'GRAVY SAVIOUR', desc: 'A gravy boat blocks a hit' },
  { id: 'storm-survivor', name: 'STORM RUNNER', desc: 'Survive the Thanksgiving storm' },
  { id: 'storm-2', name: 'SECOND FRONT', desc: 'Survive the second storm front' },
  { id: 'shelter', name: 'WISE BIRD', desc: 'Choose shelter at the barn fork' },
  { id: 'press-on', name: 'PRESS ON!', desc: 'Choose press-on at the barn fork' },
  { id: 'ford', name: 'RIVER FORD', desc: 'Ford the river at 900m' },
  { id: 'bridge', name: 'BRIDGE CROSSER', desc: 'Take the bridge at 900m' },
  { id: 'hide', name: 'HAYSTACK GHOST', desc: 'Hide in the haystack at 1500m' },
  { id: 'sprint', name: 'LAST SPRINT', desc: 'Sprint for the pines at 1500m' },
  { id: 'hide-3', name: 'HIDE AND SEEK', desc: 'Hide in a haystack 3 times in one run' },
  { id: 'decision-3', name: 'DECISION MAKER', desc: 'Answer all 3 fork decisions in one run' },
  { id: 'combo-10', name: 'COMBO x10', desc: 'Build a 10-corn combo' },
  { id: 'combo-20', name: 'COMBO x20', desc: 'Build a 20-corn combo' },
  { id: 'combo-30', name: 'COMBO x30', desc: 'Build a 30-corn combo' },
  { id: 'dog-5', name: 'DOG DODGER', desc: 'Jump 5 dogs or cats in one run' },
  { id: 'upgrade-1', name: 'FIRST REFIT', desc: 'Buy your first upgrade' },
  { id: 'upgrade-3', name: 'WELL KITTED', desc: 'Own 3 upgrades in one run' },
  { id: 'upgrade-6', name: 'FULLY KITTED', desc: 'Own 6 upgrades in one run' },
  { id: 'upgrade-12', name: 'MASTER KITTED', desc: 'Own all 12 upgrades in one run' },
  { id: 'escape', name: 'FREE BIRD', desc: 'Escape Thanksgiving dinner' },
  { id: 'escape-s', name: 'S-RANK ESCAPE', desc: 'Escape with an S grade' },
  { id: 'escape-a', name: 'A-RANK ESCAPE', desc: 'Escape with an A grade or better' },
  { id: 'escape-dinner', name: 'BEFORE DINNER', desc: 'Escape before the 18:00 dinner bell' },
];

/** A fresh career: totals across visits, and this run's counters. */
export function createCareer() {
  return {
    runs: 0, escapes: 0, bestScore: 0, totalCorn: 0, totalDistance: 0,
    medals: {}, unlockedThisRun: [],
    runCorn: 0, runDashes: 0, runSlides: 0, runFeathers: 0, runHits: 0,
    runStageHits: 0, runOvenJumps: 0, runPotJumps: 0, runPies: 0,
    runHides: 0, runDecisions: 0, runDogJumps: 0, runCleanStages: 0,
    runParStages: 0, stageStartTime: 0, stageStartDistance: 0,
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

/** How many of the 48 medals the career holds. */
export function medalCount(career) {
  return Object.keys(career.medals).length;
}

/** Grade the escape: S needs speed, no hits and medals; C is a bare escape. */
export function gradeEscape(state, career) {
  if (!state.escaped) return '-';
  const timeBonus = state.time < 170;
  if (career.runHits === 0 && timeBonus) return 'S';
  if (career.runHits <= 1 && state.time < 200) return 'A';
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
  if (career.runCorn >= 150) give('corn-150');
  if (career.runCorn >= 200) give('corn-200');
  if (state.stageIndex >= 1) give('stage-2');
  if (state.stageIndex >= 3) give('stage-4');
  if (state.stageIndex >= 5) give('stage-6');
  if (state.stageIndex >= 7) give('stage-8');
  if (state.stageIndex >= 9) give('stage-10');
  if (state.stageIndex >= 11) give('stage-12');
  if (career.runCleanStages >= 3) give('no-hit-3');
  if (career.runParStages >= 3) give('par-3');
  if (career.runDashes >= 10) give('dash-10');
  if (career.runOvenJumps >= 1) give('dash-oven');
  if (career.runPotJumps >= 1) give('dash-pot');
  if (career.runSlides >= 5) give('slide-5');
  if (career.runSlides >= 15) give('slide-15');
  if (career.runFeathers >= 3) give('feather-3');
  if (career.runFeathers >= 5) give('feather-5');
  if (career.runPies >= 3) give('pie-3');
  if (career.runHides >= 3) give('hide-3');
  if (career.runDecisions >= 3) give('decision-3');
  if (state.combo && state.combo.max >= 10) give('combo-10');
  if (state.combo && state.combo.max >= 20) give('combo-20');
  if (state.combo && state.combo.max >= 30) give('combo-30');
  if (career.runDogJumps >= 5) give('dog-5');
  if (shopOwned >= 1) give('upgrade-1');
  if (shopOwned >= 3) give('upgrade-3');
  if (shopOwned >= 6) give('upgrade-6');
  if (shopOwned >= 12) give('upgrade-12');
  if (state.escaped) {
    give('escape');
    if (career.runHits === 0) give('no-hit-run');
    if (gradeEscape(state, career) === 'S') give('escape-s');
    if (gradeEscape(state, career) === 'S' || gradeEscape(state, career) === 'A') give('escape-a');
    if (state.dinnerLeft > 0) give('escape-dinner');
  }
  return fresh;
}
