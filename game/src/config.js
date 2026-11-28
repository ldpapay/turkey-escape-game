// Gobble Run v3 — tuning, 12 stages, 20 obstacles, 10 pickups, 12
// upgrades, 48 medals, 3 modes, 3 decisions, a 5-state farmer and the
// Thanksgiving storm with a second front. One place for every number the
// game balances on, so a stage or an obstacle can be retuned without
// touching the rules in world.js or the drawing in render.js.
//
// Level-design check (level-design skill): jump height is
// v^2 / 2g = 950^2 / 4400 ≈ 205 px; air time ≈ 0.86 s; at 360–660 px/s the
// jump carries 310–570 px, so the safe gap is 70% of that — 220–400 px —
// and stage spawn gaps (230–520 px) stay inside it once obstacle width
// is counted, so every gap is clearable and none is a free pass.

export const FIELD = { width: 1280, height: 720, groundY: 600 };

// The simulation's fixed step, in seconds: 60 updates a second whatever the
// display's rate. One metre of the escape is 40 scrolled pixels.
export const STEP = 1 / 60;
export const PX_PER_METRE = 40;

// The turkey runs in place at this x; the farm scrolls past it.
export const TURKEY_X = 240;

export const TURKEY = {
  width: 46,
  height: 78,
  slideWidth: 72,
  slideHeight: 34,
  jumpVelocity: 950,
  doubleJumpVelocity: 850,
  gravity: 2200,
  slideTime: 0.55,
  dashTime: 0.35,
  dashCooldown: 6,
  dashBoost: 520,
  invulnerable: 1.6,
  stumbleTime: 0.7,
};

export const LIVES = 3;

// How far behind the turkey the farmer starts, in pixels. A hit closes the
// gap; corn and a dash push him back. At zero he grabs the turkey.
export const FARMER = {
  startGap: 150,
  catchGap: 0,
  hitClose: 55,
  cornPush: 12,
  featherPush: 24,
  dashPush: 50,
  creepPerSecond: 1.6,
  creepPerStage: 1.0,
  resetGap: 160,
};

export const RUN = {
  baseSpeed: 360,
  speedPerStage: 27,
  maxSpeed: 680,
  escapeMetres: 1800,
};

// Dinner is at 18:00 on Thursday 26 November 2026. The run starts at
// 17:32; escape before the dinner bell for a 300-point bonus. The bell
// never catches the turkey by itself — it is a bonus clock, not a death.
export const DINNER = { startsAt: '17:32', dinnerAt: '18:00', seconds: 200, bonus: 300 };

// Obstacle kinds. FENCE, PUMPKIN, TRAP, SNARE and BROOM are low: jump
// them. BALE, ROLLER and FIREWOOD are wide: jump early or dash. OVEN and
// POT are tall: double-jump them, never dash them. KNIFE, NET and CLEAVER
// hang at head height: slide under them. GRAVY is a slippery puddle:
// jump it or slide through it. DOG and CAT run at you: jump them.
// FALLING_KNIFE and APPLE drop from above: keep moving, never stand
// under them. STEAM is a kitchen vent: jump it, or it blows you back.
export const KIND_FENCE = 0;
export const KIND_BALE = 1;
export const KIND_OVEN = 2;
export const KIND_KNIFE = 3;
export const KIND_PUMPKIN = 4;
export const KIND_TRAP = 5;
export const KIND_ROLLER = 6;
export const KIND_GRAVY = 7;
export const KIND_DOG = 8;
export const KIND_NET = 9;
export const KIND_FALLING_KNIFE = 10;
export const KIND_CLEAVER = 11;
export const KIND_POT = 12;
export const KIND_CAT = 13;
export const KIND_BROOM = 14;
export const KIND_APPLE = 15;
export const KIND_SNARE = 16;
export const KIND_FIREWOOD = 17;
export const KIND_STEAM = 18;
export const KIND_HAYSTACK = 19;

export const OBSTACLES = {
  [KIND_FENCE]: { width: 34, height: 52, dashable: true, label: 'fence' },
  [KIND_BALE]: { width: 84, height: 64, dashable: true, label: 'hay bale' },
  [KIND_OVEN]: { width: 110, height: 128, dashable: false, label: 'oven' },
  [KIND_KNIFE]: { width: 60, height: 34, dashable: false, label: 'carving knife' },
  [KIND_PUMPKIN]: { width: 52, height: 44, dashable: true, label: 'pumpkin' },
  [KIND_TRAP]: { width: 56, height: 26, dashable: false, label: 'mousetrap' },
  [KIND_ROLLER]: { width: 96, height: 30, dashable: true, label: 'rolling pin' },
  [KIND_GRAVY]: { width: 92, height: 18, dashable: false, label: 'gravy spill' },
  [KIND_DOG]: { width: 72, height: 58, dashable: false, label: 'farm dog' },
  [KIND_NET]: { width: 78, height: 40, dashable: false, label: 'farmer net' },
  [KIND_FALLING_KNIFE]: { width: 34, height: 64, dashable: false, label: 'falling knife' },
  [KIND_CLEAVER]: { width: 66, height: 40, dashable: false, label: 'meat cleaver' },
  [KIND_POT]: { width: 104, height: 118, dashable: false, label: 'boiling pot' },
  [KIND_CAT]: { width: 64, height: 46, dashable: false, label: 'barn cat' },
  [KIND_BROOM]: { width: 88, height: 26, dashable: true, label: 'sweeping broom' },
  [KIND_APPLE]: { width: 30, height: 30, dashable: false, label: 'falling apple' },
  [KIND_SNARE]: { width: 58, height: 22, dashable: false, label: 'snare wire' },
  [KIND_FIREWOOD]: { width: 92, height: 56, dashable: true, label: 'firewood pile' },
  [KIND_STEAM]: { width: 70, height: 60, dashable: false, label: 'steam vent' },
  [KIND_HAYSTACK]: { width: 90, height: 70, dashable: false, label: 'haystack hide' },
};

// Pickups. Corn is worth points and pushes the farmer back; a golden
// feather is rare, worth more, and refills the dash at once. Pie mends the
// most damaged body part; a wishbone grants a life and mends everything a
// little; a gravy boat is a shield that blocks the next hit; an acorn is a
// small snack worth 25 points and a little farmer push-back. Cranberries
// are worth 20 and build the combo fast; a maple leaf doubles the next
// corn row; honey mends two parts; pumpkin seeds are worth 15 and slow
// the farmer's creep for 5 seconds.
export const KIND_CORN = 10;
export const KIND_FEATHER = 11;
export const KIND_PIE = 12;
export const KIND_WISHBONE = 13;
export const KIND_GRAVYBOAT = 14;
export const KIND_ACORN = 15;
export const KIND_CRANBERRY = 16;
export const KIND_MAPLE = 17;
export const KIND_HONEY = 18;
export const KIND_SEED = 19;
export const CORN = { size: 26, points: 10 };
export const FEATHER = { size: 30, points: 50 };
export const PIE = { size: 30, points: 30 };
export const WISHBONE = { size: 30, points: 100 };
export const GRAVYBOAT = { size: 30, points: 40 };
export const ACORN = { size: 22, points: 25 };
export const CRANBERRY = { size: 22, points: 20 };
export const MAPLE = { size: 28, points: 60 };
export const HONEY = { size: 28, points: 45 };
export const SEED = { size: 20, points: 15 };

// The 12 stages of one career escape, 150 metres each: the farmyard, the
// cornfield, the barn, the orchard, the cellar, the kitchen, the pantry,
// the river, the pumpkin patch, the smokehouse, the woods, then Pardon
// Pines and freedom at 1800 metres. Each stage brings its own dangers,
// speed, par time and backdrop, and the farmer creeps faster every stage.
export const STAGES = [
  {
    name: '1/12 THE FARMYARD', short: 'FARMYARD', fromMetres: 0, speed: 360,
    obstacles: [KIND_FENCE, KIND_BALE, KIND_PUMPKIN, KIND_HAYSTACK],
    spawnGap: [300, 520], parSeconds: 16,
    goal: 'Reach 150m — grab 5 corn',
    sky: ['#ffd9a0', '#ff9e5e'], sun: '#fff3c4', far: '#c98a4b',
    ground: '#7da65c', groundDark: '#5d8a44', accent: '#b8452a',
  },
  {
    name: '2/12 THE CORNFIELD', short: 'CORNFIELD', fromMetres: 150, speed: 387,
    obstacles: [KIND_FENCE, KIND_BALE, KIND_PUMPKIN, KIND_TRAP, KIND_SNARE],
    spawnGap: [290, 500], parSeconds: 15,
    goal: 'Reach 300m — dodge traps & snares',
    sky: ['#ffe6a0', '#f2a54a'], sun: '#fff8dc', far: '#b8862e',
    ground: '#c9a44b', groundDark: '#a8842e', accent: '#d2691e',
  },
  {
    name: '3/12 THE BARN', short: 'BARN', fromMetres: 300, speed: 414,
    obstacles: [KIND_FENCE, KIND_BALE, KIND_PUMPKIN, KIND_KNIFE, KIND_DOG, KIND_CAT, KIND_HAYSTACK],
    spawnGap: [280, 480], parSeconds: 15,
    goal: 'Reach 450m — outrun the dog & cat',
    sky: ['#e8a06a', '#a85a2e'], sun: '#ffe9a8', far: '#7a4a26',
    ground: '#a8763e', groundDark: '#8a5a2c', accent: '#e8b23c',
  },
  {
    name: '4/12 THE ORCHARD', short: 'ORCHARD', fromMetres: 450, speed: 441,
    obstacles: [KIND_FENCE, KIND_BALE, KIND_PUMPKIN, KIND_KNIFE, KIND_DOG, KIND_NET, KIND_APPLE],
    spawnGap: [270, 460], parSeconds: 14,
    goal: 'Reach 600m — slide 3 nets, dodge apples',
    sky: ['#f7c98a', '#d97a3c'], sun: '#fff3c4', far: '#9a5a2e',
    ground: '#8aa65c', groundDark: '#6e8a44', accent: '#c1272d',
  },
  {
    name: '5/12 THE CELLAR', short: 'CELLAR', fromMetres: 600, speed: 468,
    obstacles: [KIND_FENCE, KIND_BALE, KIND_KNIFE, KIND_TRAP, KIND_GRAVY, KIND_FALLING_KNIFE, KIND_CLEAVER],
    spawnGap: [260, 440], parSeconds: 14,
    goal: 'Reach 750m — survive gravy & cleavers',
    sky: ['#8a6a5c', '#4a3226'], sun: '#e8d9a8', far: '#3a2a20',
    ground: '#6e5a44', groundDark: '#54432e', accent: '#e8b23c',
  },
  {
    name: '6/12 THE KITCHEN', short: 'KITCHEN', fromMetres: 750, speed: 495,
    obstacles: [KIND_FENCE, KIND_BALE, KIND_OVEN, KIND_KNIFE, KIND_PUMPKIN, KIND_ROLLER, KIND_FALLING_KNIFE, KIND_POT, KIND_STEAM],
    spawnGap: [250, 430], parSeconds: 14,
    goal: 'Reach 900m — clear 2 ovens & a pot',
    sky: ['#f7e3c0', '#e8b478'], sun: '#fff8dc', far: '#b06a3c',
    ground: '#c98f5a', groundDark: '#a86f3e', accent: '#c1272d',
  },
  {
    name: '7/12 THE PANTRY', short: 'PANTRY', fromMetres: 900, speed: 522,
    obstacles: [KIND_OVEN, KIND_KNIFE, KIND_ROLLER, KIND_TRAP, KIND_GRAVY, KIND_NET, KIND_FALLING_KNIFE, KIND_BROOM],
    spawnGap: [240, 420], parSeconds: 13,
    goal: 'Reach 1050m — no hits, or pay for it',
    sky: ['#e8c9a0', '#b8864a'], sun: '#fff3c4', far: '#7a4a26',
    ground: '#a8763e', groundDark: '#8a5a2c', accent: '#f2c94c',
  },
  {
    name: '8/12 THE RIVER', short: 'RIVER', fromMetres: 1050, speed: 549,
    obstacles: [KIND_FENCE, KIND_BALE, KIND_DOG, KIND_NET, KIND_SNARE, KIND_FIREWOOD, KIND_BROOM],
    spawnGap: [240, 420], parSeconds: 13,
    goal: 'Reach 1200m — ford or bridge? Mabel asks',
    sky: ['#a8c9d9', '#5a8aa8'], sun: '#fff3c4', far: '#3a5a6e',
    ground: '#6e8a7a', groundDark: '#52705e', accent: '#3a7a9e',
  },
  {
    name: '9/12 THE PUMPKIN PATCH', short: 'PUMPKIN PATCH', fromMetres: 1200, speed: 576,
    obstacles: [KIND_PUMPKIN, KIND_FENCE, KIND_BALE, KIND_TRAP, KIND_CAT, KIND_APPLE, KIND_HAYSTACK],
    spawnGap: [230, 410], parSeconds: 13,
    goal: 'Reach 1350m — pumpkins everywhere',
    sky: ['#f7b06a', '#c85f1a'], sun: '#fff3c4', far: '#7a3a10',
    ground: '#a8763e', groundDark: '#8a5a2c', accent: '#e8762a',
  },
  {
    name: '10/12 THE SMOKEHOUSE', short: 'SMOKEHOUSE', fromMetres: 1350, speed: 603,
    obstacles: [KIND_OVEN, KIND_POT, KIND_STEAM, KIND_CLEAVER, KIND_KNIFE, KIND_FALLING_KNIFE, KIND_FIREWOOD],
    spawnGap: [230, 400], parSeconds: 13,
    goal: 'Reach 1500m — smoke, steam & cleavers',
    sky: ['#9a7a6a', '#4a3226'], sun: '#e8d9a8', far: '#2e1e16',
    ground: '#6e4a34', groundDark: '#54362a', accent: '#ff8c2e',
  },
  {
    name: '11/12 THE WOODS', short: 'WOODS', fromMetres: 1500, speed: 630,
    obstacles: [KIND_FENCE, KIND_BALE, KIND_OVEN, KIND_KNIFE, KIND_DOG, KIND_CAT, KIND_NET, KIND_FALLING_KNIFE],
    spawnGap: [230, 400], parSeconds: 12,
    goal: 'Reach 1650m — hide or sprint? Last call',
    sky: ['#a8c98a', '#5d8a44'], sun: '#fff3c4', far: '#3a5a2c',
    ground: '#5d8a44', groundDark: '#466e34', accent: '#f2c94c',
  },
  {
    name: '12/12 PARDON PINES', short: 'PARDON PINES', fromMetres: 1650, speed: 657,
    obstacles: [KIND_FENCE, KIND_BALE, KIND_DOG, KIND_NET, KIND_FALLING_KNIFE, KIND_CLEAVER, KIND_BROOM],
    spawnGap: [220, 390], parSeconds: 12,
    goal: 'Reach 1800m — ESCAPE! The Pardon Gate!',
    sky: ['#c9e8a8', '#7da65c'], sun: '#fff8dc', far: '#2e4a1e',
    ground: '#4a7a3c', groundDark: '#38602e', accent: '#f2c94c',
  },
];

export const STAGE_BONUS = 250;
export const ESCAPE_BONUS = 500;
export const PAR_BONUS = 150;

// The Thanksgiving storm: it arrives on a timer, and the turkey must
// choose — shelter, or press on through it. A second front rolls in at
// 120 seconds with faster lightning and stronger gusts.
export const STORM = {
  arrivesInSeconds: 55,
  warningSeconds: 12,
  lightningEverySeconds: 9,
  gustEverySeconds: 3,
  gustMax: 90,
  secondFrontSeconds: 120,
  secondLightningEverySeconds: 6,
  secondGustMax: 130,
};

// Radio: Mabel the hen reports from the coop on the farm radio.
export const RADIO_SPEAKER = 'MABEL — HEN RADIO';

// Upgrades sold in the between-stage shop, paid for in corn. Keys 1–9, 0,
// Q and E buy them; the shop shows the key next to each name.
export const UPGRADES = [
  { id: 'wings', key: '1', name: 'STRONGER WINGS', cost: 12, desc: 'Jump +25%, wings mended', effect: 'jump' },
  { id: 'armour', key: '2', name: 'FEATHER ARMOUR', cost: 15, desc: 'Hits damage parts 50% less', effect: 'armour' },
  { id: 'boots', key: '3', name: 'DASH BOOTS', cost: 10, desc: 'Dash recharges 3s faster', effect: 'dash' },
  { id: 'magnet', key: '4', name: 'CORN MAGNET', cost: 8, desc: 'Corn flies to you (120px)', effect: 'magnet' },
  { id: 'wishbone', key: '5', name: 'LUCKY WISHBONE', cost: 20, desc: '+1 life, parts mended 30%', effect: 'wishbone' },
  { id: 'silent', key: '6', name: 'SILENT STEPS', cost: 10, desc: 'Farmer creeps 40% slower', effect: 'silent' },
  { id: 'secondwind', key: '7', name: 'SECOND WIND', cost: 18, desc: '+1 max life, legs mended', effect: 'secondwind' },
  { id: 'ironbeak', key: '8', name: 'IRON BEAK', cost: 14, desc: '+100 pts per stage cleared', effect: 'ironbeak' },
  { id: 'stormcloak', key: '9', name: 'STORM CLOAK', cost: 16, desc: 'Lightning cannot hurt you', effect: 'stormcloak' },
  { id: 'doubler', key: '0', name: 'CORN DOUBLER', cost: 22, desc: 'Every corn counts double', effect: 'doubler' },
  { id: 'quickfeet', key: 'q', name: 'QUICK FEET', cost: 12, desc: 'Run +8% speed, score +5% distance', effect: 'quickfeet' },
  { id: 'whistle', key: 'e', name: 'FARMER WHISTLE', cost: 14, desc: 'Farmer creep −20% more, Amos pauses', effect: 'whistle' },
];

/** How many obstacles and pickups can exist at once; the pool is fixed. */
export const POOL_SIZE = 48;

/** A coherent autumn palette shared by the world and the panels. */
export const PALETTE = {
  backdrop: '#2a1a12',
  panel: 'rgba(42, 26, 18, 0.92)',
  panelEdge: '#e8b23c',
  text: '#fff6e0',
  muted: '#e8c98f',
  gold: '#f2c94c',
  red: '#c1272d',
  green: '#7da65c',
  turkeyBody: '#8a5230',
  turkeyDark: '#6e3f22',
  turkeyTail: ['#a0522d', '#d2691e', '#e8a33c', '#c1272d', '#8a5a2c'],
  turkeyHead: '#e8e0d0',
  wattle: '#e5534b',
  beak: '#f2a541',
  farmerHat: '#e8c33c',
  farmerShirt: '#c1272d',
  farmerOveralls: '#3a5a8c',
  farmerSkin: '#f2c9a0',
  knifeBlade: '#dfe6ee',
  knifeHandle: '#5a3a22',
  ovenBody: '#4a4a52',
  ovenGlow: '#ff8c2e',
  corn: '#f2c94c',
  cornHusk: '#7da65c',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score and the career log are kept (this browser only). */
export const BEST_KEY = 'gobble-run.best';
export const CAREER_KEY = 'gobble-run.career.v3';
