// The farmer: the hunter. He patrols his patch, chases the turkey the
// moment he spots it, searches the last place he saw it when it slips
// away, and corners it — if the turkey is pressed against the west edge
// of the world with the farmer closing in, he sprints. Drawn with canvas
// shapes: straw hat, red shirt, blue overalls, pitchfork in hand.

import { GROUND_Y } from './levels.js';

export const FARMER_W = 52;
export const FARMER_H = 78;

export const STATE_PATROL = 'patrol';
export const STATE_CHASE = 'chase';
export const STATE_SEARCH = 'search';

export function createFarmer(level, stageIndex) {
  return {
    x: level.farmerHome,
    y: GROUND_Y - FARMER_H,
    w: FARMER_W,
    h: FARMER_H,
    facing: -1,
    state: STATE_PATROL,
    home: level.farmerHome,
    range: level.farmerRange,
    lastSeenX: level.farmerHome,
    searchTime: 0,
    stateTime: 0,
    stepTime: 0,
    cornered: false,
    // The farmer gets faster and sharper-eyed every stage — but his
    // chase stays a stride slower than the turkey's run, so a clean run
    // can always outpace him. The Feather Dash is the answer for the
    // moments he has the turkey cornered instead.
    patrolSpeed: 70 + stageIndex * 12,
    chaseSpeed: Math.min(260, 228 + stageIndex * 12),
    vision: 320 + stageIndex * 25,
  };
}

function seesTurkey(f, turkey, level) {
  if (turkey.hidden) return false;
  const dx = turkey.x + turkey.w / 2 - (f.x + f.w / 2);
  const dy = Math.abs(turkey.y + turkey.h - (f.y + f.h));
  if (Math.abs(dx) > f.vision) return false;
  if (dy > 120) return false;
  // A bush between them blocks the view only while the turkey is in it,
  // which the hidden flag already covers.
  return true;
}

// One AI step. Returns 'spotted' the frame a chase begins.
export function updateFarmer(f, turkey, level, dt) {
  f.stateTime += dt;
  const events = [];
  const spotted = seesTurkey(f, turkey, level);
  const centre = f.x + f.w / 2;
  const turkeyCentre = turkey.x + turkey.w / 2;

  if (f.state === STATE_PATROL) {
    if (spotted) {
      f.state = STATE_CHASE;
      f.stateTime = 0;
      f.lastSeenX = turkeyCentre;
      events.push('spotted');
    } else {
      // Stroll back and forth across the patrol patch.
      f.x += f.facing * f.patrolSpeed * dt;
      if (f.x < f.home - f.range) { f.x = f.home - f.range; f.facing = 1; }
      if (f.x > f.home + f.range) { f.x = f.home + f.range; f.facing = -1; }
    }
  } else if (f.state === STATE_CHASE) {
    if (spotted) {
      f.lastSeenX = turkeyCentre;
      f.searchTime = 0;
    } else if (f.stateTime > 1.2) {
      f.state = STATE_SEARCH;
      f.stateTime = 0;
      f.searchTime = 0;
    }
    // Cornered: the turkey is backed against the west edge and the
    // farmer is closing from the east — he sprints for the catch.
    f.cornered = turkey.x < 150 && centre > turkeyCentre && centre - turkeyCentre < 320;
    const speed = f.chaseSpeed * (f.cornered ? 1.35 : 1);
    const dir = turkeyCentre > centre ? 1 : -1;
    f.facing = dir;
    f.x += dir * speed * dt;
    if (f.x < 8) f.x = 8;
    if (f.x > level.length - f.w - 8) f.x = level.length - f.w - 8;
  } else if (f.state === STATE_SEARCH) {
    f.searchTime += dt;
    // Walk to the last seen spot, look around, then give up.
    const dx = f.lastSeenX - centre;
    if (Math.abs(dx) > 12) {
      f.facing = dx > 0 ? 1 : -1;
      f.x += f.facing * 115 * dt;
    } else if (f.searchTime > 2.6) {
      f.state = STATE_PATROL;
      f.stateTime = 0;
      f.cornered = false;
      // Drift the patrol patch toward where the hunt ended.
      f.home = Math.max(200, Math.min(level.length - 200, f.lastSeenX));
    }
    if (spotted) {
      f.state = STATE_CHASE;
      f.stateTime = 0;
      events.push('spotted');
    }
  }

  if (f.state !== STATE_CHASE) f.cornered = false;

  // The river is the turkey's moat: the farmer will not wade in, so
  // he stops at its west bank and waits there while the turkey crosses.
  if (level.river && f.x + f.w > level.river.x0) {
    f.x = level.river.x0 - f.w - 4;
    if (f.state === STATE_CHASE) f.facing = 1;
  }

  f.stepTime += dt * (f.state === STATE_CHASE ? 11 : 6);
  return events;
}

export function farmerRect(f) {
  return { x: f.x + 6, y: f.y, w: f.w - 12, h: f.h };
}

export function drawFarmer(ctx, f, time) {
  ctx.save();
  const bob = Math.abs(Math.sin(f.stepTime)) * 2;
  ctx.translate(f.x + f.w / 2, f.y + f.h - bob);
  ctx.scale(f.facing, 1);
  ctx.translate(-f.w / 2, -f.h);

  // Legs.
  const run = Math.sin(f.stepTime * 2) * 6;
  ctx.strokeStyle = '#2e4a8a';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(20, 62);
  ctx.lineTo(20 + run, 78);
  ctx.moveTo(32, 62);
  ctx.lineTo(32 - run, 78);
  ctx.stroke();
  // Overalls.
  ctx.fillStyle = '#2e4a8a';
  ctx.fillRect(14, 38, 24, 26);
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(12, 26, 28, 16);
  // Arms.
  ctx.strokeStyle = '#c0392b';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(38, 30);
  ctx.lineTo(46, 48);
  ctx.stroke();
  // Pitchfork in hand.
  ctx.strokeStyle = '#7a5a30';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(46, 20);
  ctx.lineTo(50, 70);
  ctx.stroke();
  ctx.strokeStyle = '#c9c9c9';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(46, 20);
  ctx.lineTo(42, 10);
  ctx.moveTo(46, 20);
  ctx.lineTo(47, 9);
  ctx.moveTo(46, 20);
  ctx.lineTo(52, 10);
  ctx.stroke();
  // Head.
  ctx.fillStyle = '#e8b48a';
  ctx.beginPath();
  ctx.arc(26, 18, 11, 0, Math.PI * 2);
  ctx.fill();
  // Moustache and angry brow.
  ctx.fillStyle = '#5a3a1a';
  ctx.fillRect(20, 24, 12, 3);
  ctx.fillRect(22, 12, 9, 2.5);
  // Eye.
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(30, 18, 1.8, 0, Math.PI * 2);
  ctx.fill();
  // Straw hat.
  ctx.fillStyle = '#e8c95a';
  ctx.beginPath();
  ctx.ellipse(26, 9, 18, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(16, -2, 20, 10);
  ctx.fillStyle = '#b5541e';
  ctx.fillRect(16, 6, 20, 2.5);

  ctx.restore();

  // Shout bubble: "!" while chasing, "?" while searching.
  if (f.state === STATE_CHASE || f.state === STATE_SEARCH) {
    const mark = f.state === STATE_CHASE ? '!' : '?';
    const bx = f.x + f.w / 2;
    const by = f.y - 26 + Math.sin(time * 6) * 2;
    ctx.fillStyle = f.state === STATE_CHASE ? '#d92038' : '#f5af19';
    ctx.beginPath();
    ctx.arc(bx, by, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 17px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(mark, bx, by + 1);
  }
}
