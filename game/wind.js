// Wind gusts in the woods: the last stage's weather.
//
// The woods are the only stage with wind. It comes in gusts — a few
// calm seconds, then a gust that swells, holds, and fades — and it
// always blows along the ground, first one way, then the other, so the
// turkey is sometimes pushed toward the gate and sometimes held back
// from it. A gust is strong enough to matter: it shoves the turkey
// sideways while it runs, which changes every jump over a rolling bale
// and every dodge of a knife. Leaves ride each gust across the screen
// so the player can read the wind before it shoves them.
//
// The wind is deterministic in its rhythm and random only in its
// leaves: the calm and the gust last fixed seconds, the direction
// flips every gust, and the strength eases toward its target instead
// of snapping, so a gust is something to lean into or brace against,
// never a surprise.

// Seconds of calm between gusts.
export const WIND_CALM_SECONDS = 4;
// Seconds a gust lasts.
export const WIND_GUST_SECONDS = 2.5;
// How hard a full gust pushes, in pixels per second squared.
export const WIND_PUSH = 130;
// How many leaves a gust may carry at once.
export const WIND_LEAVES = 26;

export function createWind(stageIndex) {
  return {
    // Only the woods (stage index 3) has wind at all.
    active: stageIndex === 3,
    // True while a gust is blowing hard enough to feel.
    gusting: false,
    // The current push, -1 to 1: its sign is the direction, its size
    // the strength. Eases toward its target every frame.
    strength: 0,
    // 1 blows toward the gate (east), -1 blows back toward the farm.
    direction: 1,
    // Seconds into the current calm or gust phase.
    cycle: 0,
    // 'calm' or 'gust'.
    phase: 'calm',
    // The wind's own clock, for the leaves and the streaks.
    time: 0,
    // Leaves riding the current gust, in world coordinates.
    leaves: [],
  };
}

// One frame of the wind: advance the calm/gust rhythm, ease the
// strength toward where the phase says it should be, and keep the
// leaves flying while a gust blows.
export function updateWind(wind, dt, camX) {
  if (!wind.active) return;
  wind.time += dt;
  wind.cycle += dt;

  if (wind.phase === 'calm' && wind.cycle >= WIND_CALM_SECONDS) {
    wind.phase = 'gust';
    wind.cycle = 0;
    wind.direction = wind.direction === 1 ? -1 : 1;
  } else if (wind.phase === 'gust' && wind.cycle >= WIND_GUST_SECONDS) {
    wind.phase = 'calm';
    wind.cycle = 0;
  }

  const target = wind.phase === 'gust' ? wind.direction : 0;
  wind.strength += (target - wind.strength) * Math.min(1, dt * 2);
  wind.gusting = wind.phase === 'gust' && Math.abs(wind.strength) > 0.35;

  // Leaves join a gust from the upwind edge and ride it across.
  if (wind.gusting && wind.leaves.length < WIND_LEAVES && Math.random() < 0.5) {
    const fromWest = wind.direction > 0;
    wind.leaves.push({
      x: fromWest ? camX - 20 : camX + 980,
      y: 90 + Math.random() * 320,
      s: 4 + Math.random() * 5,
      spin: Math.random() * 6.28,
      spinSpeed: (Math.random() - 0.5) * 6,
    });
  }
  for (const leaf of wind.leaves) {
    leaf.x += (wind.strength * 260 + 40 * wind.direction) * dt;
    leaf.y += (26 + Math.sin(wind.time * 3 + leaf.spin) * 18) * dt;
    leaf.spin += leaf.spinSpeed * dt;
  }
  // Leaves that blew past the view are gone; the gust seeds more.
  wind.leaves = wind.leaves.filter(
    (leaf) => leaf.x > camX - 60 && leaf.x < camX + 1020 && leaf.y < 480,
  );
}

// The sideways push the wind lends the turkey right now, in pixels
// per second squared: nothing while calm, up to WIND_PUSH in a gust.
export function windPush(wind) {
  if (!wind.active) return 0;
  return wind.strength * WIND_PUSH;
}

// Draw a gust: fast pale streaks across the sky and the leaves it
// carries, all in screen coordinates (the caller passes camX).
export function drawWind(ctx, wind, camX) {
  if (!wind.active || !wind.gusting) return;
  const speed = Math.abs(wind.strength);
  const dir = wind.direction;

  // Streaks: short lines that race along with the gust.
  ctx.strokeStyle = `rgba(255,240,200,${0.25 + speed * 0.3})`;
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const span = 1100;
    const travel = ((wind.time * 420 * dir + i * 197) % span + span) % span;
    const sx = travel - 60;
    const sy = 80 + i * 62 + Math.sin(wind.time * 2 + i * 1.7) * 10;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + dir * (26 + speed * 30), sy + 3);
    ctx.stroke();
  }

  // Leaves: small amber ellipses tumbling along.
  for (const leaf of wind.leaves) {
    const lx = leaf.x - camX;
    ctx.save();
    ctx.translate(lx, leaf.y);
    ctx.rotate(leaf.spin);
    ctx.fillStyle = leafColor(leaf);
    ctx.beginPath();
    ctx.ellipse(0, 0, leaf.s, leaf.s * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// A leaf's colour, picked from its spin so the gust reads as a mix of
// amber, rust and gold rather than one flat tint.
function leafColor(leaf) {
  const pick = Math.abs(Math.sin(leaf.spin * 3.3));
  if (pick < 0.33) return '#d97b29';
  if (pick < 0.66) return '#b5541e';
  return '#e8a83c';
}
