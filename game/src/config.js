// Gobble Run — tuning, stages and the autumn palette. One place for every
// number the game balances on, so a stage or an obstacle can be retuned
// without touching the rules in world.js or the drawing in render.js.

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
  cornPush: 10,
  featherPush: 24,
  dashPush: 50,
  creepPerSecond: 2.5,
  creepPerStage: 1.5,
  resetGap: 160,
};

export const RUN = {
  baseSpeed: 360,
  speedPerStage: 55,
  maxSpeed: 620,
  escapeMetres: 1000,
};

// Obstacle kinds. FENCE and PUMPKIN are low: jump them. BALE is wide: jump
// it early. OVEN is tall: double-jump it, or dash straight through a bale
// or fence but never an oven. KNIFE hangs at head height: slide under it.
export const KIND_FENCE = 0;
export const KIND_BALE = 1;
export const KIND_OVEN = 2;
export const KIND_KNIFE = 3;
export const KIND_PUMPKIN = 4;

export const OBSTACLES = {
  [KIND_FENCE]: { width: 34, height: 52, dashable: true, label: 'fence' },
  [KIND_BALE]: { width: 84, height: 64, dashable: true, label: 'hay bale' },
  [KIND_OVEN]: { width: 110, height: 128, dashable: false, label: 'oven' },
  [KIND_KNIFE]: { width: 60, height: 34, dashable: false, label: 'carving knife' },
  [KIND_PUMPKIN]: { width: 52, height: 44, dashable: true, label: 'pumpkin' },
};

// Pickups. Corn is worth points and pushes the farmer back; a golden
// feather is rare, worth more, and refills the dash at once.
export const KIND_CORN = 10;
export const KIND_FEATHER = 11;
export const CORN = { size: 26, points: 10 };
export const FEATHER = { size: 30, points: 50 };

// Stages of the escape: the farmyard, the barn, then the kitchen, then the
// woods. Each stage brings its own dangers, speed and backdrop.
export const STAGES = [
  {
    name: 'THE FARMYARD',
    fromMetres: 0,
    speed: 360,
    obstacles: [KIND_FENCE, KIND_BALE, KIND_PUMPKIN],
    spawnGap: [300, 520],
    sky: ['#ffd9a0', '#ff9e5e'],
    sun: '#fff3c4',
    far: '#c98a4b',
    ground: '#7da65c',
    groundDark: '#5d8a44',
    accent: '#b8452a',
  },
  {
    name: 'THE BARN',
    fromMetres: 300,
    speed: 430,
    obstacles: [KIND_FENCE, KIND_BALE, KIND_PUMPKIN, KIND_KNIFE],
    spawnGap: [280, 480],
    sky: ['#e8a06a', '#a85a2e'],
    sun: '#ffe9a8',
    far: '#7a4a26',
    ground: '#a8763e',
    groundDark: '#8a5a2c',
    accent: '#e8b23c',
  },
  {
    name: 'THE KITCHEN',
    fromMetres: 650,
    speed: 510,
    obstacles: [KIND_FENCE, KIND_BALE, KIND_OVEN, KIND_KNIFE, KIND_PUMPKIN],
    spawnGap: [260, 440],
    sky: ['#f7e3c0', '#e8b478'],
    sun: '#fff8dc',
    far: '#b06a3c',
    ground: '#c98f5a',
    groundDark: '#a86f3e',
    accent: '#c1272d',
  },
];

export const STAGE_BONUS = 250;
export const ESCAPE_BONUS = 500;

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

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'gobble-run.best';
