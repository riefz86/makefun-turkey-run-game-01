// Everything the player sees: the farmyard, barn and kitchen backdrops,
// the level's bushes, ovens, knives, corn and exit gate, the HUD, and
// the title, pause and end screens. All art is drawn with canvas shapes.

import { baleX, GROUND_Y, STAGE_INFO, STAGE_NAMES, VIEW_W, VIEW_H } from './levels.js';
import { drawComboMeter } from './combo.js';
import { cardAlpha } from './intro.js';
import { STATE_CHASE, STATE_SEARCH } from './farmer.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawBackground(ctx, stageIndex, camX, time) {
  const info = STAGE_INFO[stageIndex];
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  sky.addColorStop(0, info.skyTop);
  sky.addColorStop(1, info.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  // Sun and drifting clouds — the woods stage draws its own moon
  // and fireflies instead, so it skips these.
  if (stageIndex !== 3) {
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(820 - camX * 0.02, 80, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 3; i++) {
      const cx = ((i * 340 + time * 8) % 1100) - 60 - camX * 0.05;
      const cy = 60 + i * 42;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 52, 16, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 34, cy + 6, 36, 12, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (stageIndex === 0) drawFarmyardBackdrop(ctx, camX);
  else if (stageIndex === 1) drawBarnBackdrop(ctx, camX);
  else if (stageIndex === 2) drawKitchenBackdrop(ctx, camX);
  else if (stageIndex === 3) drawWoodsBackdrop(ctx, camX, time);
  else drawRiverBackdrop(ctx, camX);

  // Ground.
  ctx.fillStyle = info.ground;
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = info.groundTop;
  ctx.fillRect(0, GROUND_Y, VIEW_W, 10);
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  for (let x = -((camX % 90) + 90); x < VIEW_W; x += 90) {
    ctx.fillRect(x, GROUND_Y + 26, 46, 4);
    ctx.fillRect(x + 24, GROUND_Y + 52, 30, 4);
  }
}

function drawFarmyardBackdrop(ctx, camX) {
  // Fence posts marching past, autumn trees, a red barn in the distance.
  ctx.fillStyle = '#8a3d16';
  for (let x = -((camX % 120) + 120); x < VIEW_W + 120; x += 120) {
    ctx.fillRect(x, GROUND_Y - 64, 10, 64);
  }
  ctx.fillStyle = '#a34d1c';
  ctx.fillRect(0, GROUND_Y - 58, VIEW_W, 8);
  ctx.fillRect(0, GROUND_Y - 34, VIEW_W, 8);
  // Barn silhouette.
  const bx = 300 - camX * 0.3;
  ctx.fillStyle = '#7a1f1a';
  ctx.fillRect(bx, GROUND_Y - 190, 220, 190);
  ctx.beginPath();
  ctx.moveTo(bx - 14, GROUND_Y - 190);
  ctx.lineTo(bx + 110, GROUND_Y - 250);
  ctx.lineTo(bx + 234, GROUND_Y - 190);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f5e6c8';
  ctx.fillRect(bx + 88, GROUND_Y - 120, 44, 120);
  // Autumn trees.
  for (const tx of [120, 700]) {
    const x = tx - camX * 0.4;
    ctx.fillStyle = '#5d3a1a';
    ctx.fillRect(x, GROUND_Y - 130, 16, 130);
    ctx.fillStyle = '#d97b29';
    ctx.beginPath();
    ctx.arc(x + 8, GROUND_Y - 160, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b5541e';
    ctx.beginPath();
    ctx.arc(x - 30, GROUND_Y - 130, 30, 0, Math.PI * 2);
    ctx.arc(x + 44, GROUND_Y - 132, 28, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawBarnBackdrop(ctx, camX) {
  // Inside the barn: wooden beams, hanging lanterns, hay bales.
  ctx.fillStyle = '#3d2716';
  for (let x = -((camX % 240) + 240); x < VIEW_W + 240; x += 240) {
    ctx.fillRect(x, 0, 26, GROUND_Y);
  }
  ctx.fillStyle = '#54301a';
  ctx.fillRect(0, 120, VIEW_W, 18);
  for (let i = 0; i < 3; i++) {
    const lx = 180 + i * 320 - (camX % 320);
    ctx.strokeStyle = '#2b1a0e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(lx, 0);
    ctx.lineTo(lx, 150);
    ctx.stroke();
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath();
    ctx.arc(lx, 168, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,215,106,0.25)';
    ctx.beginPath();
    ctx.arc(lx, 168, 44, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.ellipse(760 - camX * 0.2, GROUND_Y - 30, 70, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b57f22';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(760 - camX * 0.2, GROUND_Y - 30, 46, 20, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawKitchenBackdrop(ctx, camX) {
  // The farmhouse kitchen: soft checkered tiles, a window, hanging pans.
  ctx.fillStyle = '#efe4cb';
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y);
  ctx.fillStyle = '#e2d2b2';
  for (let y = 0; y < GROUND_Y; y += 46) {
    for (let x = -((camX % 92) + 92); x < VIEW_W + 92; x += 46) {
      if ((((x / 46) | 0) + ((y / 46) | 0)) % 2 === 0) ctx.fillRect(x, y, 46, 46);
    }
  }
  // Window with the yard outside.
  ctx.fillStyle = '#7a4a21';
  ctx.fillRect(120 - camX * 0.15, 60, 170, 150);
  ctx.fillStyle = '#a8d8f0';
  ctx.fillRect(130 - camX * 0.15, 70, 150, 130);
  ctx.fillStyle = '#f7b733';
  ctx.beginPath();
  ctx.arc(240 - camX * 0.15, 110, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5d8a3a';
  ctx.fillRect(130 - camX * 0.15, 168, 150, 32);
  // Hanging pans.
  for (const px of [520, 640, 760]) {
    const x = px - camX * 0.2;
    ctx.strokeStyle = '#3a3a3a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 60);
    ctx.stroke();
    ctx.fillStyle = '#4a4a4a';
    ctx.beginPath();
    ctx.arc(x, 84, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6a6a6a';
    ctx.beginPath();
    ctx.arc(x, 84, 16, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawWoodsBackdrop(ctx, camX, time) {
  // The woods at dusk: a low moon, pine silhouettes, and fireflies
  // drifting over the last stretch of the run.
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(150 - camX * 0.02, 76, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,243,196,0.25)';
  ctx.beginPath();
  ctx.arc(150 - camX * 0.02, 76, 44, 0, Math.PI * 2);
  ctx.fill();
  // Pine trees, near and far.
  for (const [tx, s, color] of [[180, 1, '#1d3319'], [520, 1.25, '#24401f'], [860, 0.9, '#1d3319']]) {
    const x = tx - camX * 0.3;
    ctx.fillStyle = color;
    ctx.fillRect(x - 5, GROUND_Y - 90 * s, 10, 90 * s);
    for (let i = 0; i < 3; i++) {
      const w = (90 - i * 22) * s;
      const y = GROUND_Y - (60 + i * 48) * s;
      ctx.beginPath();
      ctx.moveTo(x - w / 2, y);
      ctx.lineTo(x, y - 52 * s);
      ctx.lineTo(x + w / 2, y);
      ctx.closePath();
      ctx.fill();
    }
  }
  // Fireflies.
  for (let i = 0; i < 7; i++) {
    const fx = ((i * 173 + time * 12) % 1000) - camX * 0.15;
    const fy = 120 + ((i * 67) % 220) + Math.sin(time * 2 + i) * 12;
    const glow = 0.4 + Math.sin(time * 3 + i * 2) * 0.3;
    ctx.fillStyle = `rgba(255,235,120,${glow})`;
    ctx.beginPath();
    ctx.arc(fx, fy, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawRiverBackdrop(ctx, camX) {
  // The river at noon: rolling green hills on the far bank, a fence
  // along the near one, and the sun and clouds the shared sky already
  // drew. The river itself is painted by drawLevel, in world space.
  ctx.fillStyle = '#3f6b35';
  ctx.beginPath();
  ctx.ellipse(240 - camX * 0.15, GROUND_Y + 4, 420, 90, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#4a7c43';
  ctx.beginPath();
  ctx.ellipse(760 - camX * 0.25, GROUND_Y + 4, 460, 70, 0, Math.PI, 0);
  ctx.fill();
  // A fence along the near bank, marching past with the camera.
  ctx.fillStyle = '#8a3d16';
  for (let x = -((camX % 120) + 120); x < VIEW_W + 120; x += 120) {
    ctx.fillRect(x, GROUND_Y - 52, 9, 52);
  }
  ctx.fillStyle = '#a34d1c';
  ctx.fillRect(0, GROUND_Y - 46, VIEW_W, 7);
  ctx.fillRect(0, GROUND_Y - 26, VIEW_W, 7);
}

export function drawLevel(ctx, level, time) {
  // Exit gate at the far end. World coordinates: the caller already
  // translated the canvas by the camera, so nothing subtracts camX here.
  const gx = level.exitX;
  ctx.fillStyle = '#f5e6c8';
  ctx.fillRect(gx - 6, GROUND_Y - 150, 12, 150);
  ctx.fillRect(gx + 60, GROUND_Y - 150, 12, 150);
  ctx.fillStyle = '#2e7d32';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FREEDOM', gx + 33, GROUND_Y - 160);
  ctx.fillStyle = 'rgba(46,125,50,0.25)';
  ctx.fillRect(gx, GROUND_Y - 150, 66, 150);

  // Hay-bale platforms.
  for (const p of level.platforms) {
    ctx.fillStyle = '#d9a441';
    roundRect(ctx, p.x, p.y, p.w, p.h, 10);
    ctx.fill();
    ctx.strokeStyle = '#b57f22';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(p.x + 10, p.y + 18);
    ctx.lineTo(p.x + p.w - 10, p.y + 18);
    ctx.moveTo(p.x + 10, p.y + 40);
    ctx.lineTo(p.x + p.w - 10, p.y + 40);
    ctx.stroke();
  }

  // Bushes.
  for (const b of level.bushes) {
    const bx = b.x;
    ctx.fillStyle = '#2e7d32';
    ctx.beginPath();
    ctx.arc(bx + 22, GROUND_Y - 26, 26, 0, Math.PI * 2);
    ctx.arc(bx + 55, GROUND_Y - 40, 32, 0, Math.PI * 2);
    ctx.arc(bx + 88, GROUND_Y - 26, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#43a047';
    ctx.beginPath();
    ctx.arc(bx + 40, GROUND_Y - 34, 14, 0, Math.PI * 2);
    ctx.arc(bx + 68, GROUND_Y - 30, 12, 0, Math.PI * 2);
    ctx.fill();
  }

  // Ovens: squat hot boxes the turkey must jump clean over.
  for (const o of level.ovens) {
    const ox = o.x;
    const glow = 0.5 + Math.sin(time * 5) * 0.2;
    ctx.fillStyle = `rgba(255,120,20,${glow * 0.35})`;
    ctx.fillRect(ox - 14, o.y - 14, o.w + 28, o.h + 14);
    ctx.fillStyle = '#37474f';
    roundRect(ctx, ox, o.y, o.w, o.h, 8);
    ctx.fill();
    ctx.fillStyle = '#ff6d00';
    roundRect(ctx, ox + 14, o.y + 34, o.w - 28, 44, 6);
    ctx.fill();
    ctx.fillStyle = '#ffd54f';
    ctx.beginPath();
    ctx.moveTo(ox + o.w / 2 - 13, o.y + 72);
    ctx.quadraticCurveTo(ox + o.w / 2, o.y + 40, ox + o.w / 2 + 13, o.y + 72);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#eceff1';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HOT OVEN', ox + o.w / 2, o.y + 20);
  }

  // Carving knives.
  for (const k of level.knives) {
    if (k.kind === 'swing') {
      const angle = Math.sin(time * k.speed + k.phase) * 0.85;
      const px = k.x;
      const tipX = px + Math.sin(angle) * k.len;
      const tipY = k.y + Math.cos(angle) * k.len;
      // The gallows frame the blade hangs from: two posts and a rope.
      ctx.fillStyle = '#5d4037';
      ctx.fillRect(px - 78, k.y, 10, GROUND_Y - k.y);
      ctx.fillRect(px + 68, k.y, 10, GROUND_Y - k.y);
      ctx.strokeStyle = '#8d6e63';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(px - 73, k.y + 4);
      ctx.lineTo(px + 73, k.y + 4);
      ctx.stroke();
      ctx.strokeStyle = '#5d4037';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(px, k.y);
      ctx.lineTo(tipX, tipY);
      ctx.stroke();
      ctx.save();
      ctx.translate(tipX, tipY);
      ctx.rotate(angle + Math.PI / 2);
      ctx.fillStyle = '#cfd8dc';
      ctx.beginPath();
      ctx.moveTo(-9, 0);
      ctx.lineTo(9, 0);
      ctx.lineTo(0, 46);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#37474f';
      ctx.fillRect(-9, -14, 18, 14);
      ctx.restore();
    } else {
      const x = k.x + Math.sin(time * k.speed / 60 + k.offset) * k.range;
      ctx.save();
      ctx.translate(x, k.y + 13);
      ctx.rotate(Math.sin(time * 3 + k.offset) * 0.08);
      ctx.fillStyle = '#cfd8dc';
      ctx.beginPath();
      ctx.moveTo(-34, -6);
      ctx.lineTo(22, -6);
      ctx.lineTo(34, 0);
      ctx.lineTo(22, 6);
      ctx.lineTo(-34, 6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#37474f';
      ctx.fillRect(-48, -5, 16, 10);
      ctx.restore();
    }
  }

  // Corn.
  for (const c of level.corn) {
    if (c.taken) continue;
    const cx = c.x;
    const cy = c.y + Math.sin(time * 3 + c.x) * 3;
    ctx.fillStyle = '#fdd835';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 10, 14, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f9a825';
    for (let i = -1; i <= 1; i++) {
      ctx.fillRect(cx - 6 + i * 5, cy - 9, 2, 18);
    }
    ctx.fillStyle = '#7cb342';
    ctx.beginPath();
    ctx.moveTo(cx - 8, cy + 10);
    ctx.lineTo(cx + 8, cy + 10);
    ctx.lineTo(cx, cy + 20);
    ctx.closePath();
    ctx.fill();
  }

  // Golden feathers: glowing, bobbing, worth a dash.
  for (const feather of level.feathers) {
    if (feather.taken) continue;
    const fx = feather.x;
    const fy = feather.y + Math.sin(time * 3 + feather.x) * 4;
    const glow = 0.3 + Math.sin(time * 4) * 0.12;
    ctx.fillStyle = `rgba(255,215,0,${glow})`;
    ctx.beginPath();
    ctx.arc(fx, fy, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.translate(fx, fy);
    ctx.rotate(-0.5 + Math.sin(time * 2 + feather.x) * 0.12);
    ctx.fillStyle = '#ffd700';
    ctx.beginPath();
    ctx.ellipse(0, 0, 6, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff8dc';
    ctx.beginPath();
    ctx.ellipse(0, -4, 3, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b8860b';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(0, 16);
    ctx.stroke();
    ctx.restore();
  }

  // Acorns: golden-brown bonuses with a glint, bobbing gently.
  for (const acorn of level.acorns) {
    if (acorn.taken) continue;
    const ax = acorn.x;
    const ay = acorn.y + Math.sin(time * 2.5 + acorn.x) * 3;
    const glint = 0.35 + Math.sin(time * 4 + acorn.x) * 0.15;
    ctx.fillStyle = `rgba(255,200,90,${glint})`;
    ctx.beginPath();
    ctx.arc(ax, ay, 18, 0, Math.PI * 2);
    ctx.fill();
    // The body: a warm tan oval.
    ctx.fillStyle = '#c98f3d';
    ctx.beginPath();
    ctx.ellipse(ax, ay + 2, 9, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    // The cap: a dark brown dome with a little stem.
    ctx.fillStyle = '#6b4423';
    ctx.beginPath();
    ctx.arc(ax, ay - 4, 9, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(ax - 9, ay - 5, 18, 3);
    ctx.strokeStyle = '#4a2c14';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ax, ay - 12);
    ctx.lineTo(ax + 2, ay - 18);
    ctx.stroke();
    // The glint: a pale fleck on the body.
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.beginPath();
    ctx.ellipse(ax - 3, ay, 2.5, 4, -0.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Rolling hay bales: big round bales turning as they roll.
  for (const bale of level.bales) {
    const bx = baleX(bale, time);
    const by = bale.y + bale.h / 2;
    const r = bale.h / 2;
    const roll = time * bale.speed * 2;
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.arc(bx, by, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b57f22';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(bx, by, r - 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(bx, by, r - 16, 0, Math.PI * 2);
    ctx.stroke();
    // Spokes, so the roll reads at a glance.
    ctx.strokeStyle = '#8a6d1f';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      const a = roll + (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + Math.cos(a) * (r - 4), by + Math.sin(a) * (r - 4));
      ctx.stroke();
    }
  }

  // The river: cold water between its banks, and the logs that cross it.
  if (level.river) {
    const { x0, x1 } = level.river;
    // Water: a deep blue band with travelling wave crests.
    ctx.fillStyle = '#2e6da8';
    ctx.fillRect(x0, GROUND_Y - 26, x1 - x0, 26 + (VIEW_H - GROUND_Y));
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      for (let x = x0; x <= x1; x += 14) {
        const y = GROUND_Y - 18 + i * 8 + Math.sin(time * 2 + x / 60 + i * 2) * 3;
        if (x === x0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    // Muddy edges where the grass gives way to water.
    ctx.fillStyle = '#5d4037';
    ctx.fillRect(x0 - 10, GROUND_Y - 8, 10, 8);
    ctx.fillRect(x1, GROUND_Y - 8, 10, 8);
    // Reeds at the banks, swaying gently.
    ctx.strokeStyle = '#4a7c43';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (const rx of [x0 - 24, x0 - 12, x1 + 12, x1 + 24]) {
      const lean = Math.sin(time * 1.5 + rx) * 3;
      ctx.beginPath();
      ctx.moveTo(rx, GROUND_Y);
      ctx.lineTo(rx + lean, GROUND_Y - 42);
      ctx.moveTo(rx + 4, GROUND_Y);
      ctx.lineTo(rx + 4 + lean, GROUND_Y - 34);
      ctx.stroke();
    }
    // Logs: brown cylinders with end rings, drifting on the water.
    for (const log of level.logs) {
      const lx = log.x;
      ctx.fillStyle = '#8a5a2b';
      roundRect(ctx, lx, log.y, log.w, log.h, 12);
      ctx.fill();
      ctx.strokeStyle = '#5d3a1a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(lx + 14, log.y + 8);
      ctx.lineTo(lx + log.w - 14, log.y + 8);
      ctx.moveTo(lx + 14, log.y + 18);
      ctx.lineTo(lx + log.w - 14, log.y + 18);
      ctx.stroke();
      ctx.fillStyle = '#d9b380';
      ctx.beginPath();
      ctx.ellipse(lx + 8, log.y + log.h / 2, 6, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#8a6d3b';
      ctx.beginPath();
      ctx.ellipse(lx + 8, log.y + log.h / 2, 3, 5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}

function drawHeart(ctx, x, y, size, full) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 16, size / 16);
  ctx.beginPath();
  ctx.moveTo(0, 5);
  ctx.bezierCurveTo(-9, -3, -6, -11, 0, -5);
  ctx.bezierCurveTo(6, -11, 9, -3, 0, 5);
  ctx.closePath();
  ctx.fillStyle = full ? '#d92038' : 'rgba(255,255,255,0.25)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}

export function drawHUD(ctx, g) {
  // Top bar.
  ctx.fillStyle = 'rgba(20,10,4,0.55)';
  roundRect(ctx, 12, 10, VIEW_W - 24, 52, 12);
  ctx.fill();

  for (let i = 0; i < 3; i++) drawHeart(ctx, 38 + i * 30, 36, 22, i < g.lives);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`SCORE ${g.score}`, 140, 28);
  ctx.font = '16px sans-serif';
  ctx.fillStyle = '#ffd76a';
  ctx.fillText(`BEST ${g.best}`, 140, 48);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(`${g.distance} m`, VIEW_W / 2, 28);
  ctx.font = '14px sans-serif';
  ctx.fillStyle = '#ffd76a';
  ctx.fillText(`CORN ${g.cornCollected}  •  FEATHER ${g.feathersCollected}  •  STAGE ${g.stageIndex + 1}/${STAGE_NAMES.length}`, VIEW_W / 2, 48);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText(g.level ? g.stageName : '', VIEW_W - 28, 28);
  ctx.font = '13px sans-serif';
  ctx.fillStyle = '#ffd76a';
  ctx.fillText(g.muted ? 'M: SOUND OFF' : 'M: SOUND ON', VIEW_W - 28, 48);

  // Farmer state banner, on a dark pill so it reads over any backdrop.
  let banner = null;
  if (g.turkey && g.turkey.dash > 0) {
    banner = { label: 'FEATHER DASH!', color: '#ffd700', size: 24 };
  } else if (g.farmer && g.farmer.state === STATE_CHASE) {
    banner = { label: g.farmer.cornered ? 'CORNERED! RUN!' : 'SPOTTED! RUN!', color: g.farmer.cornered ? '#ff1744' : '#ff9100', size: 24 };
  } else if (g.farmer && g.farmer.state === STATE_SEARCH) {
    banner = { label: 'THE FARMER IS SEARCHING… STAY HIDDEN!', color: '#ffd76a', size: 20 };
  }
  if (banner) {
    ctx.font = `bold ${banner.size}px sans-serif`;
    const w = ctx.measureText(banner.label).width + 36;
    const by = 76 + Math.sin(g.time * 8) * 2;
    ctx.fillStyle = 'rgba(20,10,4,0.65)';
    roundRect(ctx, VIEW_W / 2 - w / 2, by, w, 36, 18);
    ctx.fill();
    ctx.fillStyle = banner.color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(banner.label, VIEW_W / 2, by + 19);
    ctx.textBaseline = 'alphabetic';
  }

  // Hint when the turkey stands by a bush.
  if (g.nearBush && g.scene === 'play') {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('HOLD ↓ TO HIDE IN THE BUSH', VIEW_W / 2, VIEW_H - 24);
  }

  // The combo meter, under the top bar on the left, while a streak runs.
  if (g.combo && g.combo.streak >= 2) drawComboMeter(ctx, g.combo, 16, 74);

  // A gust warning, top right, while the woods wind blows.
  if (g.wind && g.wind.gusting) {
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ffe0b2';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(g.wind.direction > 0 ? 'WIND GUST → PUSHING EAST' : '← WIND GUST PUSHING WEST', VIEW_W - 28, 84);
  }
}

export function drawStageCard(ctx, card) {
  const alpha = cardAlpha(card);
  if (alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  // A dark band across the middle of the screen, the stage's name in
  // big gold letters on it, and the small line under it.
  ctx.fillStyle = 'rgba(20,10,4,0.6)';
  ctx.fillRect(0, 200, VIEW_W, 110);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 40px sans-serif';
  ctx.fillText(card.title.toUpperCase(), VIEW_W / 2, 248);
  ctx.fillStyle = '#ffffff';
  ctx.font = '18px sans-serif';
  ctx.fillText(card.sub, VIEW_W / 2, 282);
  ctx.restore();
}

export function drawButton(ctx, b, hover) {
  ctx.fillStyle = hover ? '#ff9100' : '#e65100';
  roundRect(ctx, b.x, b.y, b.w, b.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#ffd76a';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 1);
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(20,10,4,0.72)';
  roundRect(ctx, x, y, w, h, 18);
  ctx.fill();
  ctx.strokeStyle = '#ffd76a';
  ctx.lineWidth = 3;
  ctx.stroke();
}

export function drawTitle(ctx, g, buttons) {
  ctx.fillStyle = 'rgba(20,10,4,0.35)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, 130, 58, 700, 424);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 54px sans-serif';
  ctx.fillText('GOBBLE RUN', VIEW_W / 2, 128);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText("A turkey's Thanksgiving escape", VIEW_W / 2, 164);
  ctx.font = '16px sans-serif';
  ctx.fillStyle = '#ffe0b2';
  ctx.fillText('Thanksgiving is coming. You are the dinner.', VIEW_W / 2, 196);
  ctx.fillText('Outrun the farmer, dodge the oven, the carving knife and the rolling hay bale,', VIEW_W / 2, 220);
  ctx.fillText('hide in the bushes — and make it out the back door, through the woods!', VIEW_W / 2, 242);
  ctx.font = 'bold 16px sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('← → / A D run   •   SPACE jump   •   ↓ hide in a bush', VIEW_W / 2, 282);
  ctx.fillText('Five stages: farmyard, barn, kitchen, woods, river. Golden feathers grant a Feather Dash.', VIEW_W / 2, 302);
  ctx.fillText('Chain pickups into a combo; cross the river on the drifting logs.', VIEW_W / 2, 324);
  ctx.font = '15px sans-serif';
  ctx.fillStyle = '#ffd76a';
  ctx.fillText(`BEST SCORE: ${g.best}`, VIEW_W / 2, 348);
  for (const b of buttons) drawButton(ctx, b, b.hover);
}

export function drawPaused(ctx, buttons) {
  ctx.fillStyle = 'rgba(20,10,4,0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, 280, 150, 400, 240);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 36px sans-serif';
  ctx.fillText('PAUSED', VIEW_W / 2, 210);
  ctx.font = '16px sans-serif';
  ctx.fillStyle = '#ffe0b2';
  ctx.fillText('The farmer waits for no turkey…', VIEW_W / 2, 244);
  for (const b of buttons) drawButton(ctx, b, b.hover);
}

export function drawEnd(ctx, g, buttons) {
  ctx.fillStyle = g.scene === 'escaped' ? 'rgba(10,40,10,0.55)' : 'rgba(40,5,5,0.6)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, 180, 84, 600, 372);
  ctx.textAlign = 'center';
  if (g.scene === 'escaped') {
    ctx.fillStyle = '#7CFC00';
    ctx.font = 'bold 48px sans-serif';
    ctx.fillText('YOU ESCAPED!', VIEW_W / 2, 148);
    ctx.fillStyle = '#ffffff';
    ctx.font = '20px sans-serif';
    ctx.fillText('Through the woods and into the wild —', VIEW_W / 2, 190);
    ctx.fillText('no Thanksgiving dinner for you this year!', VIEW_W / 2, 216);
  } else {
    ctx.fillStyle = '#ff5252';
    ctx.font = 'bold 48px sans-serif';
    ctx.fillText('CAUGHT!', VIEW_W / 2, 148);
    ctx.fillStyle = '#ffffff';
    ctx.font = '20px sans-serif';
    ctx.fillText('The farmer has you. The oven is already warm…', VIEW_W / 2, 190);
    ctx.fillText('But every turkey deserves a second run.', VIEW_W / 2, 216);
  }
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(`SCORE ${g.score}   •   ${g.distance} m`, VIEW_W / 2, 264);
  ctx.fillStyle = '#ffffff';
  ctx.font = '18px sans-serif';
  ctx.fillText(`BEST ${g.best}${g.newBest ? '  —  NEW BEST!' : ''}`, VIEW_W / 2, 296);
  if (g.combo && g.combo.best >= 4) {
    ctx.fillStyle = '#ffd700';
    ctx.font = '16px sans-serif';
    ctx.fillText(`BEST COMBO STREAK: ${g.combo.best} PICKUPS`, VIEW_W / 2, 320);
  }
  ctx.font = '15px sans-serif';
  ctx.fillStyle = '#ffe0b2';
  ctx.fillText('Press R or click below to run again.', VIEW_W / 2, 342);
  for (const b of buttons) drawButton(ctx, b, b.hover);
}
