// The combo: chaining pickups without getting hit.
//
// Every corn kernel, golden feather and acorn the turkey grabs without
// taking a hit adds to one streak. The streak lives for a few seconds
// after each pickup — grab the next one before it runs out or the
// streak breaks and the multiplier falls back to one. Every fourth
// pickup in a row raises the multiplier, up to five times the points,
// so a careful turkey that never gets touched scores far more than a
// careless one that grabs the same pickups one at a time.
//
// The farmer, the oven, the knives and the rolling bales all break the
// streak when they land a hit, which is what makes hiding and timing
// matter: the combo is the game's memory of how clean the run has been.

// Seconds a streak survives without a new pickup.
export const COMBO_WINDOW = 6;
// Pickups in a row per step of the multiplier.
export const COMBO_STEP = 4;
// The highest the multiplier climbs.
export const COMBO_MAX = 5;

export function createCombo() {
  return {
    // Pickups in the current streak.
    streak: 0,
    // Points multiplier from the streak: 1, then up to COMBO_MAX.
    multiplier: 1,
    // Seconds left before the streak breaks on its own.
    timer: 0,
    // The longest streak of this run, for the end screen one day.
    best: 0,
    // True on the pickup that raised the multiplier, so the main loop
    // can play the climbing chime exactly once.
    risen: false,
  };
}

// One pickup lands: lengthen the streak, refresh its timer, and grow
// the multiplier when the streak crosses another step. Returns true
// when the multiplier rose on this pickup.
export function notePickup(combo) {
  combo.streak += 1;
  combo.timer = COMBO_WINDOW;
  if (combo.streak > combo.best) combo.best = combo.streak;
  const next = Math.min(COMBO_MAX, 1 + Math.floor(combo.streak / COMBO_STEP));
  const risen = next > combo.multiplier;
  combo.multiplier = next;
  combo.risen = risen;
  return risen;
}

// A hit lands: the streak breaks at once, whatever it was worth.
export function noteHurt(combo) {
  combo.streak = 0;
  combo.multiplier = 1;
  combo.timer = 0;
  combo.risen = false;
}

// One frame of the combo clock: the streak fades when its timer runs
// out without another pickup.
export function updateCombo(combo, dt) {
  if (combo.streak === 0) return;
  combo.timer -= dt;
  if (combo.timer <= 0) {
    combo.streak = 0;
    combo.multiplier = 1;
    combo.timer = 0;
    combo.risen = false;
  }
}

// What a pickup is worth right now: its base points, times the
// multiplier the streak has earned.
export function comboPoints(base, combo) {
  return base * combo.multiplier;
}

// The meter the HUD shows while a streak runs: the multiplier in big
// gold letters, the streak as a row of pips, and a bar draining with
// the seconds left to keep it alive.
export function drawComboMeter(ctx, combo, x, y) {
  const w = 190;
  const h = 46;
  ctx.fillStyle = 'rgba(20,10,4,0.55)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = '#ffd700';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd700';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(`COMBO x${combo.multiplier}`, x + 12, y + 15);

  // Pips: one per pickup in the streak, up to eight, gold for the
  // pickups that raised the multiplier, pale for the rest.
  const pips = Math.min(8, combo.streak);
  for (let i = 0; i < pips; i++) {
    const lit = (i + 1) % COMBO_STEP === 0;
    ctx.fillStyle = lit ? '#ffd700' : 'rgba(255,215,0,0.45)';
    ctx.beginPath();
    ctx.arc(x + 16 + i * 18, y + 34, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // The timer bar: full gold while the streak is fresh, draining to
  // nothing as the seconds run out.
  const frac = Math.max(0, combo.timer / COMBO_WINDOW);
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.fillRect(x + 12, y + h - 8, w - 24, 4);
  ctx.fillStyle = frac > 0.35 ? '#ffd700' : '#ff5252';
  ctx.fillRect(x + 12, y + h - 8, (w - 24) * frac, 4);
  ctx.textBaseline = 'alphabetic';
}

// A short line for the status reader when a streak breaks.
export function comboLostLine(combo) {
  return combo.best >= COMBO_STEP * 2
    ? `Combo lost — your best streak was ${combo.best}.`
    : 'Combo lost.';
}
