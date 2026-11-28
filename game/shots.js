// Screenshot staging behind ?scene=title|play|kitchen|woods|river|end.
// Each scene sets the game state up the way a real run would look at
// that moment — the same code, the same art, a frozen frame — so the
// screenshots are true renders of the game. &seed=N fixes the layout;
// &result=escaped picks the escape end screen instead of the caught one.

import { buildLevel, STAGE_NAMES } from './levels.js';
import { createWind } from './wind.js';
import { createTurkey } from './turkey.js';
import { createFarmer, STATE_CHASE, STATE_SEARCH } from './farmer.js';

function stagePlay(g, stageIndex, seed, turkeyX, farmerX, farmerState) {
  g.stageIndex = stageIndex;
  g.stageName = STAGE_NAMES[stageIndex];
  g.level = buildLevel(stageIndex, seed);
  g.turkey = createTurkey(turkeyX);
  g.turkey.facing = 1;
  g.farmer = createFarmer(g.level, stageIndex);
  g.farmer.x = farmerX;
  g.farmer.state = farmerState;
  g.farmer.facing = 1;
  g.farmer.stateTime = 0.4;
  g.lives = 3;
  g.cornCollected = 4;
  g.stagesCleared = stageIndex;
  g.completedPx = stageIndex * 3400;
  g.time = 1.7;
  // Frame the turkey with room to see the farmer and the hazards.
  g.camX = Math.max(0, Math.min(g.level.length - 960, turkeyX - 380));
}

export function applyShotScene(g, scene, result, seed) {
  if (scene === 'title') {
    // The attract-mode farmyard behind the title panel.
    g.scene = 'title';
    g.stageIndex = 0;
    g.level = buildLevel(0, seed);
    g.turkey = createTurkey(240);
    g.farmer = createFarmer(g.level, 0);
    g.farmer.x = 620;
    g.farmer.facing = -1;
    g.camX = 0;
    g.time = 0.6;
    return;
  }
  if (scene === 'play') {
    // Mid-run in the farmyard: the farmer is chasing, a knife swings
    // ahead, corn trails on, the HUD reads score, distance and lives.
    g.scene = 'play';
    stagePlay(g, 0, seed, 820, 560, STATE_CHASE);
    return;
  }
  if (scene === 'kitchen') {
    // Deep in the kitchen: the oven glows nearby, a knife slides, the
    // farmer is searching the very bush the turkey just slipped into.
    g.scene = 'play';
    stagePlay(g, 2, seed, 2100, 1780, STATE_SEARCH);
    const bush = g.level.bushes[1] || g.level.bushes[0];
    g.turkey.x = bush.x + 28;
    g.turkey.hidden = true;
    g.turkey.hiding = true;
    g.farmer.x = bush.x - 260;
    g.farmer.facing = 1;
    g.camX = Math.max(0, Math.min(g.level.length - 960, g.turkey.x - 420));
    g.lives = 2;
    g.cornCollected = 9;
    return;
  }
  if (scene === 'woods') {
    // The final stage at dusk: the turkey mid-Feather-Dash reaching for
    // a golden feather, a hay bale rolling across its path, the farmer
    // chasing through the pines and the fireflies.
    g.scene = 'play';
    stagePlay(g, 3, seed, 1500, 1150, STATE_CHASE);
    g.completedPx = 3400 + 3800 + 4200;
    const feather = g.level.feathers[0];
    if (feather) {
      g.turkey.x = feather.x - 110;
      g.turkey.dash = 3.2;
    }
    g.turkey.facing = 1;
    g.lives = 2;
    g.cornCollected = 11;
    g.feathersCollected = 1;
    // A streak mid-flight: five pickups in, multiplier doubled.
    g.combo.streak = 5;
    g.combo.multiplier = 2;
    g.combo.timer = 4;
    g.combo.best = 5;
    // And a gust blowing back toward the farm, leaves in the air.
    g.wind = createWind(3);
    g.wind.gusting = true;
    g.wind.strength = -0.9;
    g.wind.direction = -1;
    g.wind.phase = 'gust';
    g.camX = Math.max(0, Math.min(g.level.length - 960, g.turkey.x - 420));
    return;
  }
  if (scene === 'river') {
    // The final crossing: the turkey riding a drifting log mid-river,
    // the farmer waiting at the west bank, the gate just past the far
    // bank, and a combo eight pickups deep paying triple points.
    g.scene = 'play';
    stagePlay(g, 4, seed, 2750, 2250, STATE_CHASE);
    g.completedPx = 3400 + 3800 + 4200 + 4600;
    const log = g.level.logs[1];
    if (log) {
      g.turkey.x = log.x + 60;
      g.turkey.y = log.y - g.turkey.h;
      g.turkey.onLog = log;
    }
    g.turkey.facing = 1;
    g.farmer.x = g.level.river.x0 - g.farmer.w - 4;
    g.farmer.facing = 1;
    g.lives = 1;
    g.cornCollected = 15;
    g.feathersCollected = 3;
    g.combo.streak = 8;
    g.combo.multiplier = 3;
    g.combo.timer = 5;
    g.combo.best = 8;
    g.camX = Math.max(0, Math.min(g.level.length - 960, g.turkey.x - 420));
    return;
  }
  if (scene === 'end') {
    // The end screen over a finished run.
    g.scene = result === 'escaped' ? 'escaped' : 'caught';
    g.stageIndex = 1;
    g.stageName = STAGE_NAMES[1];
    g.level = buildLevel(1, seed);
    g.turkey = createTurkey(1500);
    g.farmer = createFarmer(g.level, 1);
    g.farmer.x = 1420;
    g.lives = 0;
    g.cornCollected = 7;
    g.stagesCleared = 1;
    g.completedPx = 3400;
    g.time = 2.3;
    g.camX = 1100;
    if (result === 'escaped') {
      g.lives = 2;
      g.stagesCleared = 3;
      g.newBest = true;
    }
    return;
  }
  // Unknown scene: fall back to the title.
  g.scene = 'title';
  g.stageIndex = 0;
  g.level = buildLevel(0, seed);
  g.turkey = createTurkey(240);
  g.farmer = createFarmer(g.level, 0);
  g.camX = 0;
}
