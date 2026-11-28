// Gobble Run — boot, the one game loop, and the scene machine.
// Scenes: title, play, paused, caught, escaped. The turkey runs five
// stages (farmyard, barn, kitchen, woods, river); the farmer chases,
// searches and corners; the oven, the carving knife and the rolling hay
// bale cost a life, and so does the river's cold water; corn scores,
// a golden feather lends a Feather Dash, and pickups chain into a combo.
// ?scene=title|play|kitchen|woods|river|end stages a frozen scene for screenshots.

import { baleX, buildLevel, distanceMetres, DASH_SECONDS, FEATHER_POINTS, STAGE_INFO, STAGE_NAMES, VIEW_W, VIEW_H } from './levels.js';
import { comboPoints, createCombo, noteHurt, notePickup, updateCombo } from './combo.js';
import { createWind, drawWind, updateWind, windPush } from './wind.js';
import { logX, riverMiddle, turkeyInWater } from './river.js';
import { clearCard, stageCard, updateCard } from './intro.js';
import { createInput } from './input.js';
import { createTurkey, updateTurkey, drawTurkey, turkeyRect } from './turkey.js';
import { createFarmer, updateFarmer, drawFarmer, farmerRect, STATE_CHASE } from './farmer.js';
import { createAudio } from './audio.js';
import { drawBackground, drawLevel, drawHUD, drawButton, drawStageCard, drawTitle, drawPaused, drawEnd } from './render.js';
import { applyShotScene } from './shots.js';

const STEP = 1 / 60;
const BEST_KEY = 'gobble-run-best';
const params = new URLSearchParams(window.location.search);
const shotScene = params.get('scene');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : (Date.now() % 2147483647);

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const input = createInput(canvas);
const audio = createAudio();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off: the best score then lasts this visit only.
  }
}

// The whole game state in one object, so the screenshot stager can
// fill it in and the loop can read it.
const g = {
  scene: 'title',
  stageIndex: 0,
  stageName: STAGE_NAMES[0],
  level: null,
  turkey: null,
  farmer: null,
  lives: 3,
  cornCollected: 0,
  feathersCollected: 0,
  // Points banked from pickups, already multiplied by the combo.
  bonusPoints: 0,
  // The pickup streak and its multiplier; the wind of the woods.
  combo: createCombo(),
  wind: null,
  // The stage card on screen right now, or null once it has faded.
  card: null,
  stagesCleared: 0,
  completedPx: 0,
  distance: 0,
  score: 0,
  best: readBest(),
  newBest: false,
  muted: false,
  time: 0,
  camX: 0,
  nearBush: false,
  flash: 0,
  mouse: { x: -1, y: -1 },
};

function recomputeScore() {
  g.distance = distanceMetres(g.completedPx + (g.turkey ? g.turkey.x : 0));
  g.score = g.distance * 10 + g.bonusPoints + g.stagesCleared * 500;
}

function startStage(index) {
  g.stageIndex = index;
  g.stageName = STAGE_NAMES[index];
  g.level = buildLevel(index, seed + index * 7919);
  g.turkey = createTurkey(g.level.spawnX);
  g.farmer = createFarmer(g.level, index);
  g.wind = createWind(index);
  g.card = stageCard(STAGE_INFO[index]);
  g.camX = 0;
  g.nearBush = false;
  recomputeScore();
}

function startGame() {
  g.lives = 3;
  g.cornCollected = 0;
  g.feathersCollected = 0;
  g.bonusPoints = 0;
  g.combo = createCombo();
  g.stagesCleared = 0;
  g.completedPx = 0;
  g.newBest = false;
  g.flash = 0;
  startStage(0);
  g.scene = 'play';
  audio.unlock();
  audio.gobble();
  audio.startMusic();
  setStatus('The run begins. Outrun the farmer!');
}

function endRun(escaped) {
  g.scene = escaped ? 'escaped' : 'caught';
  g.newBest = g.score > g.best;
  if (g.newBest) {
    g.best = g.score;
    saveBest(g.best);
  }
  audio.stopMusic();
  if (escaped) audio.win();
  else audio.caught();
  setStatus(escaped ? 'You escaped! Thanksgiving is cancelled for you.' : 'Caught by the farmer. Press R to run again.');
}

function setStatus(text) {
  if (statusEl) statusEl.textContent = text;
}

function hurtTurkey(fromX) {
  const t = g.turkey;
  if (!t || t.invulnerable > 0) return;
  // A hit breaks the combo as well as costing a life.
  noteHurt(g.combo);
  g.lives -= 1;
  g.flash = 0.45;
  audio.hurt();
  // Knock the turkey away from whatever hit it, with a little hop.
  t.vx = (t.x + t.w / 2 < fromX ? -1 : 1) * 320;
  t.vy = -260;
  t.onGround = false;
  t.invulnerable = 2;
  if (g.lives <= 0) endRun(false);
}

function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function update(dt) {
  g.time += dt;
  if (g.flash > 0) g.flash -= dt;

  // The title screen runs a quiet attract mode behind its panel.
  if (g.scene === 'title') {
    if (g.level && g.farmer) updateFarmer(g.farmer, g.turkey, g.level, dt);
    return;
  }
  if (g.scene !== 'play') return;

  // The stage card ages and fades while the run goes on.
  g.card = updateCard(g.card, dt);

  const t = g.turkey;
  const f = g.farmer;
  const level = g.level;

  // The river's logs drift with the current; their positions are set
  // before the turkey moves, so it can land on one this very frame.
  for (const log of level.logs) log.x = logX(log, g.time);

  const turkeyEvents = updateTurkey(t, input, level, dt, g.time);
  if (turkeyEvents.includes('jumped')) audio.jump();

  // The wind of the woods shoves the turkey sideways while it runs,
  // and the combo clock ticks down toward its next pickup.
  if (g.wind) {
    updateWind(g.wind, dt, g.camX);
    t.vx += windPush(g.wind) * dt;
  }
  updateCombo(g.combo, dt);

  const farmerEvents = updateFarmer(f, t, level, dt);
  if (farmerEvents.includes('spotted')) {
    audio.alert();
    setStatus('Spotted! The farmer is chasing you!');
  }

  // Near a bush? Show the hide hint.
  g.nearBush = level.bushes.some((b) => t.x + t.w > b.x && t.x < b.x + b.w);

  // Corn. Each kernel feeds the combo: fifty points times the
  // multiplier the streak has earned.
  for (const c of level.corn) {
    if (c.taken) continue;
    const dx = c.x - (t.x + t.w / 2);
    const dy = c.y - (t.y + t.h / 2);
    if (dx * dx + dy * dy < 32 * 32) {
      c.taken = true;
      g.cornCollected += 1;
      g.bonusPoints += comboPoints(50, g.combo);
      if (notePickup(g.combo)) audio.comboUp();
      else audio.corn();
    }
  }

  // Golden feathers: points and a Feather Dash — five seconds of
  // faster feet, plus a moment of safety from the farmer. They feed
  // the combo too.
  for (const feather of level.feathers) {
    if (feather.taken) continue;
    const dx = feather.x - (t.x + t.w / 2);
    const dy = feather.y - (t.y + t.h / 2);
    if (dx * dx + dy * dy < 34 * 34) {
      feather.taken = true;
      g.feathersCollected += 1;
      g.bonusPoints += comboPoints(FEATHER_POINTS, g.combo);
      t.dash = DASH_SECONDS;
      t.invulnerable = Math.max(t.invulnerable, 1);
      if (notePickup(g.combo)) audio.comboUp();
      audio.feather();
      setStatus('Golden feather! Feather Dash — run!');
    }
  }

  // Acorns: rare bonuses of the later stages, worth 150 times the
  // combo — the woods are where a careful turkey makes its fortune.
  for (const acorn of level.acorns) {
    if (acorn.taken) continue;
    const dx = acorn.x - (t.x + t.w / 2);
    const dy = acorn.y - (t.y + t.h / 2);
    if (dx * dx + dy * dy < 34 * 34) {
      acorn.taken = true;
      g.bonusPoints += comboPoints(150, g.combo);
      if (notePickup(g.combo)) audio.comboUp();
      else audio.corn();
      setStatus('Acorn! 150 points times your combo.');
    }
  }

  const tr = turkeyRect(t);

  // The farmer catches the turkey.
  if (overlaps(tr, farmerRect(f))) hurtTurkey(f.x + f.w / 2);
  if (g.scene !== 'play') return;

  // The oven burns.
  for (const o of level.ovens) {
    if (overlaps(tr, o)) hurtTurkey(o.x + o.w / 2);
  }
  if (g.scene !== 'play') return;

  // The rolling hay bales: they roll back and forth, and touching one
  // costs a life. Jump clean over them. One that rolls past within a
  // whisker pays 25 points for the nerve of it.
  for (const bale of level.bales) {
    bale.x = baleX(bale, g.time);
    if (overlaps(tr, { x: bale.x - 6, y: bale.y, w: bale.w - 12, h: bale.h })) {
      hurtTurkey(bale.x + bale.w / 2);
    } else if (
      Math.abs(bale.x + bale.w / 2 - (t.x + t.w / 2)) < 110 &&
      Math.abs(bale.y + bale.h / 2 - (t.y + t.h / 2)) < 60 &&
      g.time - (bale.lastNear || -99) > 1.5
    ) {
      bale.lastNear = g.time;
      g.bonusPoints += 25;
      setStatus('Close one! +25 near-miss bonus.');
    }
    if (g.scene !== 'play') return;
  }

  // The carving knives cut.
  for (const k of level.knives) {
    if (k.kind === 'swing') {
      const angle = Math.sin(g.time * k.speed + k.phase) * 0.85;
      const tipX = k.x + Math.sin(angle) * k.len;
      const tipY = k.y + Math.cos(angle) * k.len;
      const nearX = Math.abs(tipX - (t.x + t.w / 2));
      const nearY = Math.abs(tipY - (t.y + t.h / 2));
      if (nearX < 26 && nearY < 34) {
        hurtTurkey(k.x);
      } else if (nearX < 72 && nearY < 72 && g.time - (k.lastNear || -99) > 1.5) {
        // A near miss: the blade swept past without touching, worth
        // 25 points for the nerve of it.
        k.lastNear = g.time;
        g.bonusPoints += 25;
        setStatus('Close one! +25 near-miss bonus.');
      }
    } else {
      const kx = k.x + Math.sin(g.time * k.speed / 60 + k.offset) * k.range;
      if (overlaps(tr, { x: kx - 40, y: k.y - 6, w: 80, h: 26 })) hurtTurkey(kx);
    }
    if (g.scene !== 'play') return;
  }

  // The river itself is a hazard: a turkey that touches the water
  // takes a cold shock. The knockback throws it away from the middle,
  // toward the nearer bank. The shock only lands once the turkey's
  // brief safety after a hit has run out.
  if (turkeyInWater(t, level) && t.invulnerable <= 0) {
    audio.splash();
    hurtTurkey(riverMiddle(level));
    setStatus('Splash! The river is cold — and the farmer is still coming.');
  }
  if (g.scene !== 'play') return;

  // The exit gate: stage clear, or the great escape.
  if (t.x + t.w >= level.exitX) {
    g.stagesCleared += 1;
    g.completedPx += level.length;
    audio.win();
    if (g.stageIndex >= STAGE_NAMES.length - 1) {
      recomputeScore();
      endRun(true);
    } else {
      const cleared = g.stageIndex;
      startStage(g.stageIndex + 1);
      // The clear card names the points, over the new stage's first steps.
      g.card = clearCard(cleared, 500);
      setStatus(`Stage ${g.stageIndex + 1}: ${g.stageName}. Keep running!`);
    }
  }

  recomputeScore();

  // Camera follows the turkey.
  const target = Math.max(0, Math.min(level.length - VIEW_W, t.x + t.w / 2 - 380));
  g.camX += (target - g.camX) * Math.min(1, dt * 6);
}

// Buttons on screen, per scene. Clicked with the mouse, confirmed
// with Enter where the scene allows it.
function buttonsForScene() {
  if (g.scene === 'title') {
    return [
      { id: 'start', label: 'START RUN', x: 330, y: 372, w: 300, h: 56 },
      { id: 'mute', label: g.muted ? 'SOUND: OFF' : 'SOUND: ON', x: 380, y: 438, w: 200, h: 36 },
    ];
  }
  if (g.scene === 'paused') {
    return [
      { id: 'resume', label: 'RESUME', x: 330, y: 272, w: 300, h: 52 },
      { id: 'title', label: 'QUIT TO TITLE', x: 330, y: 332, w: 300, h: 52 },
    ];
  }
  if (g.scene === 'caught' || g.scene === 'escaped') {
    return [
      { id: 'again', label: 'RUN AGAIN', x: 280, y: 356, w: 200, h: 52 },
      { id: 'title', label: 'TITLE', x: 500, y: 356, w: 180, h: 52 },
    ];
  }
  return [];
}

function pointInButton(p, b) {
  return p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h;
}

function doButton(id) {
  audio.click();
  if (id === 'start' || id === 'again') startGame();
  else if (id === 'resume') {
    g.scene = 'play';
    setStatus('Back to the run!');
  } else if (id === 'title') {
    g.scene = 'title';
    audio.stopMusic();
    startStage(0);
    setStatus('Gobble Run. Press Enter or click Start Run.');
  } else if (id === 'mute') {
    g.muted = audio.toggleMute();
  }
}

function handleInput() {
  // Global keys.
  if (input.wasPressed('mute')) g.muted = audio.toggleMute();
  if (input.wasPressed('pause') && g.scene === 'play') {
    g.scene = 'paused';
    audio.stopMusic();
    setStatus('Paused.');
  } else if (input.wasPressed('pause') && g.scene === 'paused') {
    g.scene = 'play';
    audio.startMusic();
  }
  if (input.wasPressed('confirm')) {
    if (g.scene === 'title') startGame();
    else if (g.scene === 'caught' || g.scene === 'escaped') startGame();
    else if (g.scene === 'paused') g.scene = 'play';
  }
  if (input.wasPressed('restart') && (g.scene === 'caught' || g.scene === 'escaped' || g.scene === 'play')) {
    startGame();
  }

  // Mouse clicks on the scene's buttons.
  const buttons = buttonsForScene();
  for (const click of input.takeClicks()) {
    audio.unlock();
    for (const b of buttons) {
      if (pointInButton(click, b)) {
        doButton(b.id);
        break;
      }
    }
  }
  // Hover state for the buttons.
  for (const b of buttons) b.hover = pointInButton(g.mouse, b);
}

function render() {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  if (!g.level) return;

  drawBackground(ctx, g.stageIndex, g.camX, g.time);
  ctx.save();
  ctx.translate(-Math.round(g.camX), 0);
  drawLevel(ctx, g.level, g.time);
  if (g.turkey) drawTurkey(ctx, g.turkey, g.time);
  if (g.farmer) drawFarmer(ctx, g.farmer, g.time);
  ctx.restore();

  // The wind draws in screen coordinates, over the world.
  if (g.wind) drawWind(ctx, g.wind, g.camX);

  if (g.scene === 'play' || g.scene === 'paused') drawHUD(ctx, g);

  // The stage card, over the play field while it lasts.
  if (g.card && (g.scene === 'play' || g.scene === 'paused')) drawStageCard(ctx, g.card);

  // Hurt flash: a red vignette that fades.
  if (g.flash > 0) {
    ctx.fillStyle = `rgba(217,32,56,${(g.flash / 0.45) * 0.3})`;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }

  const buttons = buttonsForScene();
  if (g.scene === 'title') drawTitle(ctx, g, buttons);
  else if (g.scene === 'paused') drawPaused(ctx, buttons);
  else if (g.scene === 'caught' || g.scene === 'escaped') drawEnd(ctx, g, buttons);
}

// Keep the 960x540 canvas letterboxed in the window.
function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  canvas.style.width = `${Math.floor(VIEW_W * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW_H * scale)}px`;
  canvas.style.left = `${Math.floor((window.innerWidth - VIEW_W * scale) / 2)}px`;
  canvas.style.top = `${Math.floor((window.innerHeight - VIEW_H * scale) / 2)}px`;
}

canvas.addEventListener('pointermove', (event) => {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / VIEW_W, rect.height / VIEW_H);
  g.mouse.x = (event.clientX - rect.left) / scale;
  g.mouse.y = (event.clientY - rect.top) / scale;
});
window.addEventListener('resize', fitCanvas);
window.addEventListener('pointerdown', () => audio.unlock(), { once: true });
window.addEventListener('keydown', () => audio.unlock(), { once: true });

fitCanvas();
startStage(0);
setStatus('Gobble Run. Press Enter or click Start Run.');

let last = performance.now();
let acc = 0;
let shotFrames = 0;

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.25, (now - last) / 1000);
  last = now;

  if (shotScene) {
    // Frozen staged frame for a screenshot: paint, then signal ready.
    render();
    shotFrames += 1;
    if (shotFrames === 2) window.__shotReady = true;
    return;
  }

  acc += dt;
  let steps = 0;
  while (acc >= STEP && steps < 5) {
    handleInput();
    update(STEP);
    acc -= STEP;
    steps += 1;
  }
  if (steps === 5) acc = 0;
  render();
  input.endFrame();
}

if (shotScene) {
  applyShotScene(g, shotScene, params.get('result') || 'caught', seed);
  recomputeScore();
  requestAnimationFrame(frame);
} else {
  requestAnimationFrame(frame);
}
