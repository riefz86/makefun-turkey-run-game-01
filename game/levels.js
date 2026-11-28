// Stage definitions for Gobble Run: three places the turkey must cross,
// each harder than the last — the farmyard, the barn, then the kitchen.
// A level is plain data: ground, hay-bale platforms to jump on, bushes to
// hide in, ovens and carving knives to dodge, corn to grab, and the gate
// at the far end that leads to the next stage.

export const VIEW_W = 960;
export const VIEW_H = 540;
export const GROUND_Y = 470;

export const STAGE_NAMES = ['The Farmyard', 'The Barn', 'The Kitchen'];

export const STAGE_INFO = [
  {
    name: 'The Farmyard',
    sub: 'Stage 1 of 3 — outrun the farmer across the yard',
    skyTop: '#f7b733',
    skyBottom: '#fc4a1a',
    ground: '#7a4a21',
    groundTop: '#9c6b30',
  },
  {
    name: 'The Barn',
    sub: 'Stage 2 of 3 — slip through the barn, mind the knives',
    skyTop: '#8e2de2',
    skyBottom: '#4a00e0',
    ground: '#5d3a1a',
    groundTop: '#7d5a2e',
  },
  {
    name: 'The Kitchen',
    sub: 'Stage 3 of 3 — past the oven, out the back door!',
    skyTop: '#f12711',
    skyBottom: '#f5af19',
    ground: '#6b3f2a',
    groundTop: '#8a5a3c',
  },
];

// A tiny deterministic random source so a staged screenshot always
// lays the same level out. Not the game's live randomness.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Build one stage's level. stageIndex 0, 1 or 2. seed picks the layout.
export function buildLevel(stageIndex, seed) {
  const rand = mulberry32(seed);
  const length = 3400 + stageIndex * 400;
  const knives = stageIndex + 2; // 2, 3, 4 swinging/sliding knives
  const bushes = 5 - stageIndex; // 5, 4, 3 hiding spots
  const cornCount = 14;

  const platforms = [];
  const corn = [];
  const bushList = [];
  const knifeList = [];
  const ovenList = [];

  // Hay-bale platforms to hop across, spaced through the level.
  for (let i = 0; i < 6; i++) {
    const x = 520 + i * 480 + rand() * 160;
    platforms.push({ x, y: GROUND_Y - 62, w: 120, h: 62 });
  }

  // Bushes: the turkey's hiding spots.
  for (let i = 0; i < bushes; i++) {
    const x = 700 + i * ((length - 1400) / bushes) + rand() * 120;
    bushList.push({ x, w: 110 });
  }

  // Carving knives: half swing from above, half slide along the ground.
  for (let i = 0; i < knives; i++) {
    const x = 900 + i * ((length - 1800) / knives) + rand() * 140;
    if (i % 2 === 0) {
      // A pendulum blade on a gallows frame: it hangs low enough that
      // the bottom of its swing sweeps the turkey's path.
      knifeList.push({ kind: 'swing', x, y: 330, len: 120, angle: 0, speed: 1.6 + stageIndex * 0.35, phase: rand() * 6.28 });
    } else {
      knifeList.push({ kind: 'slide', x, y: GROUND_Y - 26, range: 130 + stageIndex * 40, speed: 90 + stageIndex * 30, offset: rand() * 6.28 });
    }
  }

  // Ovens: squat glowing boxes, low enough to jump over, spread through
  // the later stages so the turkey must time its hops. Touching one
  // burns a life away.
  const ovenXs = stageIndex === 2 ? [1500, 2900] : stageIndex === 1 ? [2000] : [];
  for (const x of ovenXs) {
    ovenList.push({ x, y: GROUND_Y - 90, w: 130, h: 90 });
  }

  // Corn kernels: a trail to follow, some up on the hay bales.
  for (let i = 0; i < cornCount; i++) {
    const x = 420 + i * ((length - 900) / cornCount) + rand() * 60;
    const onBale = i % 4 === 0;
    corn.push({ x, y: onBale ? GROUND_Y - 110 : GROUND_Y - 34, taken: false });
  }

  return {
    stageIndex,
    length,
    platforms,
    bushes: bushList,
    knives: knifeList,
    ovens: ovenList,
    corn,
    spawnX: 80,
    exitX: length - 90,
    // The farmer patrols the middle of the stage until he spots the turkey.
    farmerHome: 900 + stageIndex * 150,
    farmerRange: 320,
  };
}

// How far along the stage the turkey has run, in whole metres.
export function distanceMetres(x) {
  return Math.max(0, Math.floor((x - 80) / 50));
}
