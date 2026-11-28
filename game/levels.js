// Stage definitions for Gobble Run: five places the turkey must cross,
// each harder than the last — the farmyard, the barn, the kitchen, the
// woods, and the river beyond them. A level is plain data: ground,
// hay-bale platforms to jump on, bushes to hide in, ovens and carving
// knives to dodge, corn to grab, golden feathers that lend a burst of
// speed, hay bales that roll along the ground, acorns to pocket, a
// river to cross on drifting logs, and the gate at the far end that
// leads to the next stage.

export const VIEW_W = 960;
export const VIEW_H = 540;
export const GROUND_Y = 470;

// A golden feather is worth 100 points and lends the turkey a
// five-second Feather Dash: faster feet and a moment of safety from
// whatever is chasing it.
export const FEATHER_POINTS = 100;
export const DASH_SECONDS = 5;
export const DASH_SPEED = 1.45;

export const STAGE_NAMES = ['The Farmyard', 'The Barn', 'The Kitchen', 'The Woods', 'The River'];

export const STAGE_INFO = [
  {
    name: 'The Farmyard',
    sub: 'Stage 1 of 4 — outrun the farmer across the yard',
    skyTop: '#f7b733',
    skyBottom: '#fc4a1a',
    ground: '#7a4a21',
    groundTop: '#9c6b30',
  },
  {
    name: 'The Barn',
    sub: 'Stage 2 of 4 — slip through the barn, mind the knives',
    skyTop: '#8e2de2',
    skyBottom: '#4a00e0',
    ground: '#5d3a1a',
    groundTop: '#7d5a2e',
  },
  {
    name: 'The Kitchen',
    sub: 'Stage 3 of 4 — past the oven, out the back door!',
    skyTop: '#f12711',
    skyBottom: '#f5af19',
    ground: '#6b3f2a',
    groundTop: '#8a5a3c',
  },
  {
    name: 'The Woods',
    sub: 'Stage 4 of 5 — into the woods, the river ahead',
    skyTop: '#1c2b4a',
    skyBottom: '#e07840',
    ground: '#3d2b1a',
    groundTop: '#5a4026',
  },
  {
    name: 'The River',
    sub: 'Stage 5 of 5 — cross the river, home at last!',
    skyTop: '#7ec8e3',
    skyBottom: '#e8f4f8',
    ground: '#4a6741',
    groundTop: '#6b8f5a',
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

// Where a rolling hay bale is at a given moment: it rolls back and
// forth around its centre, so the main loop and the renderer agree on
// its position from the same clock.
export function baleX(bale, time) {
  return bale.centre + Math.sin(time * bale.speed + bale.phase) * bale.range;
}

// Build one stage's level. stageIndex 0 to 4. seed picks the layout.
export function buildLevel(stageIndex, seed) {
  const rand = mulberry32(seed);
  const length = 3400 + stageIndex * 400;
  const knives = Math.min(6, stageIndex + 2); // 2, 3, 4, 5, 6 swinging/sliding knives
  const bushes = Math.max(2, 5 - stageIndex); // 5, 4, 3, 2, 2 hiding spots
  const cornCount = 14 + stageIndex;

  const platforms = [];
  const corn = [];
  const bushList = [];
  const knifeList = [];
  const ovenList = [];
  const featherList = [];
  const baleList = [];
  const acornList = [];
  const logList = [];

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
  // the middle stages so the turkey must time its hops. Touching one
  // burns a life away. The woods have no ovens — only what rolls there.
  const ovenXs = stageIndex === 2 ? [1500, 2900] : stageIndex === 1 ? [2000] : [];
  for (const x of ovenXs) {
    ovenList.push({ x, y: GROUND_Y - 90, w: 130, h: 90 });
  }

  // Golden feathers: one appears from the barn on, more the further the
  // turkey gets. Grab one for points and a Feather Dash — the burst of
  // speed that gets the turkey past the farmer when he closes in.
  const featherCount = stageIndex; // 0, 1, 2, 3
  for (let i = 0; i < featherCount; i++) {
    const x = 1100 + i * ((length - 2000) / featherCount) + rand() * 100;
    const onBale = i % 2 === 0;
    featherList.push({ x, y: onBale ? GROUND_Y - 110 : GROUND_Y - 40, taken: false });
  }

  // Rolling hay bales: big round bales that roll back and forth across
  // a stretch of ground. They show up in the kitchen and own the woods,
  // where two of them guard the last run to the gate. Jump clean over
  // one — touching it costs a life, same as any hazard.
  const baleCentres = stageIndex === 3 ? [1500, 3100] : stageIndex === 2 ? [2300] : [];
  for (const centre of baleCentres) {
    baleList.push({
      centre,
      x: centre,
      y: GROUND_Y - 70,
      w: 84,
      h: 70,
      range: 220 + stageIndex * 40,
      speed: 0.55 + stageIndex * 0.08,
      phase: rand() * 6.28,
    });
  }

  // Acorns: golden-brown bonuses tucked into the later stages — the
  // kitchen hides two, the woods four. Each is worth 150 points times
  // the turkey's combo, and each one keeps the combo alive, so the
  // woods are where a careful turkey makes its fortune.
  const acornCount = stageIndex === 3 ? 4 : stageIndex === 2 ? 2 : 0;
  for (let i = 0; i < acornCount; i++) {
    const x = 1300 + i * ((length - 2400) / acornCount) + rand() * 90;
    acornList.push({ x, y: GROUND_Y - 36, taken: false });
  }

  // The river: the last obstacle, only in the final stage. A stretch
  // of cold water the turkey cannot swim, crossed on three logs that
  // drift back and forth. The logs are wide and slow and their drift is
  // small, so the crossing is a matter of timing: the gaps between
  // them never grow wider than a jump.
  const river = stageIndex === 4 ? { x0: 2400, x1: 3100 } : null;
  if (river) {
    for (const centre of [2500, 2750, 3000]) {
      logList.push({
        centre,
        x: centre,
        y: GROUND_Y - 26,
        w: 190,
        h: 26,
        range: 50,
        speed: 0.5 + rand() * 0.2,
        phase: rand() * 6.28,
      });
    }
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
    feathers: featherList,
    bales: baleList,
    acorns: acornList,
    river,
    logs: logList,
    corn,
    spawnX: 80,
    exitX: length - 90,
    // The farmer patrols the middle of the stage until he spots the turkey.
    farmerHome: 900 + stageIndex * 150,
    farmerRange: 320,
  };
}

// The stage a level's far bank belongs to: the river's far bank is
// where the last run to the gate begins.
export function riverBankX(level) {
  return level.river ? level.river.x1 : level.length;
}

// How far along the stage the turkey has run, in whole metres.
export function distanceMetres(x) {
  return Math.max(0, Math.floor((x - 80) / 50));
}
