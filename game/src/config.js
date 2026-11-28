// Gobble Run v2 — tuning, 8 stages, 12 obstacles, 6 pickups, upgrades,
// medals, storm and radio. One place for every number the game balances
// on, so a stage or an obstacle can be retuned without touching the rules
// in world.js or the drawing in render.js.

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
  speedPerStage: 55,
  maxSpeed: 640,
  escapeMetres: 1000,
};

// Obstacle kinds. FENCE, PUMPKIN and TRAP are low: jump them. BALE and
// ROLLER are wide: jump early or dash. OVEN is tall: double-jump it, never
// dash it. KNIFE and NET hang at head height: slide under them. GRAVY is a
// slippery puddle: jump it or slide through it. DOG runs at you: jump it.
// FALLING_KNIFE drops from the rafters: keep moving, never stand under it.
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
};

// Pickups. Corn is worth points and pushes the farmer back; a golden
// feather is rare, worth more, and refills the dash at once. Pie mends the
// most damaged body part; a wishbone grants a life and mends everything a
// little; a gravy boat is a shield that blocks the next hit; an acorn is a
// small snack worth 25 points and a little farmer push-back.
export const KIND_CORN = 10;
export const KIND_FEATHER = 11;
export const KIND_PIE = 12;
export const KIND_WISHBONE = 13;
export const KIND_GRAVYBOAT = 14;
export const KIND_ACORN = 15;
export const CORN = { size: 26, points: 10 };
export const FEATHER = { size: 30, points: 50 };
export const PIE = { size: 30, points: 30 };
export const WISHBONE = { size: 30, points: 100 };
export const GRAVYBOAT = { size: 30, points: 40 };
export const ACORN = { size: 22, points: 25 };

// The 8 stages of one career escape, 125 metres each: the farmyard, the
// cornfield, the barn, the orchard, the cellar, the kitchen, the pantry,
// then the woods and freedom. Each stage brings its own dangers, speed,
// par time and backdrop, and the farmer creeps faster every stage.
export const STAGES = [
  {
    name: '1/8 THE FARMYARD', short: 'FARMYARD', fromMetres: 0, speed: 360,
    obstacles: [KIND_FENCE, KIND_BALE, KIND_PUMPKIN],
    spawnGap: [300, 520], parSeconds: 16,
    goal: 'Reach 125m — grab 5 corn',
    sky: ['#ffd9a0', '#ff9e5e'], sun: '#fff3c4', far: '#c98a4b',
    ground: '#7da65c', groundDark: '#5d8a44', accent: '#b8452a',
  },
  {
    name: '2/8 THE CORNFIELD', short: 'CORNFIELD', fromMetres: 125, speed: 390,
    obstacles: [KIND_FENCE, KIND_BALE, KIND_PUMPKIN, KIND_TRAP],
    spawnGap: [290, 500], parSeconds: 15,
    goal: 'Reach 250m — dodge traps',
    sky: ['#ffe6a0', '#f2a54a'], sun: '#fff8dc', far: '#b8862e',
    ground: '#c9a44b', groundDark: '#a8842e', accent: '#d2691e',
  },
  {
    name: '3/8 THE BARN', short: 'BARN', fromMetres: 250, speed: 420,
    obstacles: [KIND_FENCE, KIND_BALE, KIND_PUMPKIN, KIND_KNIFE, KIND_DOG],
    spawnGap: [280, 480], parSeconds: 15,
    goal: 'Reach 375m — outrun the dog',
    sky: ['#e8a06a', '#a85a2e'], sun: '#ffe9a8', far: '#7a4a26',
    ground: '#a8763e', groundDark: '#8a5a2c', accent: '#e8b23c',
  },
  {
    name: '4/8 THE ORCHARD', short: 'ORCHARD', fromMetres: 375, speed: 450,
    obstacles: [KIND_FENCE, KIND_BALE, KIND_PUMPKIN, KIND_KNIFE, KIND_DOG, KIND_NET],
    spawnGap: [270, 460], parSeconds: 14,
    goal: 'Reach 500m — slide 3 nets',
    sky: ['#f7c98a', '#d97a3c'], sun: '#fff3c4', far: '#9a5a2e',
    ground: '#8aa65c', groundDark: '#6e8a44', accent: '#c1272d',
  },
  {
    name: '5/8 THE CELLAR', short: 'CELLAR', fromMetres: 500, speed: 480,
    obstacles: [KIND_FENCE, KIND_BALE, KIND_KNIFE, KIND_TRAP, KIND_GRAVY, KIND_FALLING_KNIFE],
    spawnGap: [260, 440], parSeconds: 14,
    goal: 'Reach 625m — survive gravy',
    sky: ['#8a6a5c', '#4a3226'], sun: '#e8d9a8', far: '#3a2a20',
    ground: '#6e5a44', groundDark: '#54432e', accent: '#e8b23c',
  },
  {
    name: '6/8 THE KITCHEN', short: 'KITCHEN', fromMetres: 625, speed: 510,
    obstacles: [KIND_FENCE, KIND_BALE, KIND_OVEN, KIND_KNIFE, KIND_PUMPKIN, KIND_ROLLER, KIND_FALLING_KNIFE],
    spawnGap: [250, 430], parSeconds: 14,
    goal: 'Reach 750m — clear 2 ovens',
    sky: ['#f7e3c0', '#e8b478'], sun: '#fff8dc', far: '#b06a3c',
    ground: '#c98f5a', groundDark: '#a86f3e', accent: '#c1272d',
  },
  {
    name: '7/8 THE PANTRY', short: 'PANTRY', fromMetres: 750, speed: 540,
    obstacles: [KIND_OVEN, KIND_KNIFE, KIND_ROLLER, KIND_TRAP, KIND_GRAVY, KIND_NET, KIND_FALLING_KNIFE],
    spawnGap: [240, 420], parSeconds: 13,
    goal: 'Reach 875m — no hits, or pay for it',
    sky: ['#e8c9a0', '#b8864a'], sun: '#fff3c4', far: '#7a4a26',
    ground: '#a8763e', groundDark: '#8a5a2c', accent: '#f2c94c',
  },
  {
    name: '8/8 THE WOODS', short: 'WOODS', fromMetres: 875, speed: 570,
    obstacles: [KIND_FENCE, KIND_BALE, KIND_OVEN, KIND_KNIFE, KIND_DOG, KIND_NET, KIND_FALLING_KNIFE],
    spawnGap: [230, 400], parSeconds: 13,
    goal: 'Reach 1000m — ESCAPE!',
    sky: ['#a8c98a', '#5d8a44'], sun: '#fff3c4', far: '#3a5a2c',
    ground: '#5d8a44', groundDark: '#466e34', accent: '#f2c94c',
  },
];

export const STAGE_BONUS = 250;
export const ESCAPE_BONUS = 500;
export const PAR_BONUS = 150;

// The Thanksgiving storm: it arrives on a timer, and the turkey must
// choose — shelter, or press on through it.
export const STORM = {
  arrivesInSeconds: 55,
  warningSeconds: 12,
  lightningEverySeconds: 9,
  gustEverySeconds: 3,
  gustMax: 90,
};

// Radio: Mabel the hen reports from the coop on the farm radio.
export const RADIO_SPEAKER = 'MABEL — HEN RADIO';

// Upgrades sold in the between-stage shop, paid for in corn.
export const UPGRADES = [
  { id: 'wings', key: '1', name: 'STRONGER WINGS', cost: 12, desc: 'Jump +25%, wings mended', effect: 'jump' },
  { id: 'armour', key: '2', name: 'FEATHER ARMOUR', cost: 15, desc: 'Hits damage parts 50% less', effect: 'armour' },
  { id: 'boots', key: '3', name: 'DASH BOOTS', cost: 10, desc: 'Dash recharges 3s faster', effect: 'dash' },
  { id: 'magnet', key: '4', name: 'CORN MAGNET', cost: 8, desc: 'Corn flies to you (120px)', effect: 'magnet' },
  { id: 'wishbone', key: '5', name: 'LUCKY WISHBONE', cost: 20, desc: '+1 life, parts mended 30%', effect: 'wishbone' },
  { id: 'silent', key: '6', name: 'SILENT STEPS', cost: 10, desc: 'Farmer creeps 40% slower', effect: 'silent' },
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
export const CAREER_KEY = 'gobble-run.career.v2';
