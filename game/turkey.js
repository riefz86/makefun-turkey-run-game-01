// The player: Tom the turkey. Runs, jumps, and crouches to hide inside
// a bush. Drawn entirely with canvas shapes — a brown body, a fanned
// tail, a red wattle, and very worried eyes.

import { GROUND_Y, DASH_SPEED } from './levels.js';
import { logVX } from './river.js';

export const TURKEY_W = 46;
export const TURKEY_H = 56;
const RUN_SPEED = 265;
const JUMP_SPEED = 640;
const GRAVITY = 1850;

export function createTurkey(spawnX) {
  return {
    x: spawnX,
    y: GROUND_Y - TURKEY_H,
    vx: 0,
    vy: 0,
    w: TURKEY_W,
    h: TURKEY_H,
    facing: 1,
    onGround: true,
    hidden: false,
    hiding: false,
    invulnerable: 0,
    // Seconds of Feather Dash left: a golden feather sets this, and
    // while it runs the turkey is faster than the farmer.
    dash: 0,
    // The river log the turkey is standing on, or null: a log carries
    // the turkey along as it drifts, and standing on one is the only
    // way to be over the river without being in the water.
    onLog: null,
    stepTime: 0,
    squash: 0,
  };
}

export function turkeyRect(t) {
  return { x: t.x, y: t.y, w: t.w, h: t.h };
}

function overlapsBush(t, level) {
  for (const bush of level.bushes) {
    if (t.x + t.w > bush.x + 8 && t.x < bush.x + bush.w - 8) return bush;
  }
  return null;
}

// One physics step. input answers isHeld(action), time is the run's
// clock in seconds, for the drifting river logs. Returns events the
// main loop reacts to: 'jumped' when a jump starts.
export function updateTurkey(t, input, level, dt, time) {
  const events = [];
  const bush = overlapsBush(t, level);

  // Crouching still inside a bush hides the turkey from the farmer.
  t.hiding = Boolean(bush) && input.isHeld('hide') && t.onGround;
  t.hidden = t.hiding;

  let move = 0;
  if (input.isHeld('left')) move -= 1;
  if (input.isHeld('right')) move += 1;
  if (t.hiding) move = 0;
  if (move !== 0) t.facing = move;

  const targetVx = move * RUN_SPEED * (t.dash > 0 ? DASH_SPEED : 1);
  t.vx += (targetVx - t.vx) * Math.min(1, dt * 14);

  if (input.wasPressed('jump') && t.onGround && !t.hiding) {
    t.vy = -JUMP_SPEED;
    t.onGround = false;
    t.squash = 1;
    events.push('jumped');
  }

  t.vy += GRAVITY * dt;
  t.x += t.vx * dt;
  t.y += t.vy * dt;

  // Stay inside the world.
  if (t.x < 8) t.x = 8;
  if (t.x > level.length - t.w - 8) t.x = level.length - t.w - 8;

  // Land on the ground, on a hay bale, or on a drifting river log.
  t.onGround = false;
  t.onLog = null;
  if (t.y + t.h >= GROUND_Y) {
    t.y = GROUND_Y - t.h;
    t.vy = 0;
    t.onGround = true;
  }
  for (const p of level.platforms) {
    if (t.vy >= 0 && t.x + t.w > p.x + 4 && t.x < p.x + p.w - 4) {
      const feet = t.y + t.h;
      if (feet >= p.y && feet <= p.y + 22) {
        t.y = p.y - t.h;
        t.vy = 0;
        t.onGround = true;
      }
    }
  }
  // A river log is a moving platform: land on one and it carries the
  // turkey along as it drifts, so the turkey must keep hopping before
  // the log drifts out from under its feet.
  for (const log of level.logs) {
    if (t.vy >= 0 && t.x + t.w > log.x + 4 && t.x < log.x + log.w - 4) {
      const feet = t.y + t.h;
      if (feet >= log.y && feet <= log.y + 22) {
        t.y = log.y - t.h;
        t.vy = 0;
        t.onGround = true;
        t.onLog = log;
      }
    }
  }
  if (t.onLog) t.x += logVX(t.onLog, time) * dt;

  if (t.onGround && Math.abs(t.vx) > 20) t.stepTime += dt * Math.abs(t.vx) / 40;
  if (t.squash > 0) t.squash = Math.max(0, t.squash - dt * 4);
  if (t.invulnerable > 0) t.invulnerable -= dt;
  if (t.dash > 0) t.dash = Math.max(0, t.dash - dt);
  return events;
}

function drawTail(ctx, t, time) {
  const cx = t.x + t.w / 2 - t.facing * 14;
  const cy = t.y + 26;
  const fan = Math.sin(time * 2) * 0.03;
  const feathers = ['#b5541e', '#d97b29', '#8a3d16', '#e89b3c', '#a34d1c'];
  for (let i = 0; i < 5; i++) {
    const a = (-0.9 + i * 0.45 + fan) * t.facing;
    const len = 30;
    const tipX = cx + Math.sin(a) * len * 1.1;
    const tipY = cy - Math.cos(a) * len;
    ctx.strokeStyle = feathers[i];
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.quadraticCurveTo(cx + Math.sin(a) * len * 0.5, cy - Math.cos(a) * len * 0.6, tipX, tipY);
    ctx.stroke();
    ctx.fillStyle = '#f7e8c8';
    ctx.beginPath();
    ctx.arc(tipX, tipY, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawTurkey(ctx, t, time) {
  ctx.save();
  // Blinking while invulnerable after a hit.
  if (t.invulnerable > 0 && Math.floor(time * 12) % 2 === 0) ctx.globalAlpha = 0.35;
  if (t.hidden) ctx.globalAlpha = 0.55;

  // A golden shimmer around the turkey while a Feather Dash runs.
  if (t.dash > 0) {
    const glow = 0.25 + Math.sin(time * 10) * 0.1;
    ctx.fillStyle = `rgba(255,215,0,${glow})`;
    ctx.beginPath();
    ctx.ellipse(t.x + t.w / 2, t.y + t.h / 2, 36, 34, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const bob = t.onGround && Math.abs(t.vx) > 20 ? Math.abs(Math.sin(t.stepTime)) * 3 : 0;
  const squashY = 1 - t.squash * 0.12;
  const squashX = 1 + t.squash * 0.12;
  ctx.translate(t.x + t.w / 2, t.y + t.h - bob);
  ctx.scale(t.facing * squashX, squashY);
  ctx.translate(-t.w / 2, -t.h);

  drawTail(ctx, { x: 23, y: 0, w: 0, h: 0, facing: 1 }, time);

  // Body.
  ctx.fillStyle = '#6b3f1d';
  ctx.beginPath();
  ctx.ellipse(26, 34, 17, 19, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing.
  ctx.fillStyle = '#54301a';
  ctx.beginPath();
  ctx.ellipse(22, 36, 10, 13, -0.4, 0, Math.PI * 2);
  ctx.fill();
  // Head and neck.
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(36, 6, 8, 18);
  ctx.fillStyle = '#e8b04b';
  ctx.beginPath();
  ctx.arc(40, 6, 9, 0, Math.PI * 2);
  ctx.fill();
  // Beak.
  ctx.fillStyle = '#e07b1f';
  ctx.beginPath();
  ctx.moveTo(48, 4);
  ctx.lineTo(57, 8);
  ctx.lineTo(48, 11);
  ctx.closePath();
  ctx.fill();
  // Wattle.
  ctx.fillStyle = '#d92038';
  ctx.beginPath();
  ctx.ellipse(45, 13, 3, 5, 0.3, 0, Math.PI * 2);
  ctx.fill();
  // Worried eye.
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(42, 3, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(43, 3, 1.7, 0, Math.PI * 2);
  ctx.fill();
  // Legs, scrambling when running.
  const run = t.onGround && Math.abs(t.vx) > 20 ? Math.sin(t.stepTime * 2) * 5 : 0;
  ctx.strokeStyle = '#e07b1f';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(22, 52);
  ctx.lineTo(22 + run, 58);
  ctx.moveTo(30, 52);
  ctx.lineTo(30 - run, 58);
  ctx.stroke();

  ctx.restore();
}
