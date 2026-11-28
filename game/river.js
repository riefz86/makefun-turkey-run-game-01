// The river: the last obstacle, and the turkey's moat.
//
// The fifth stage ends at a stretch of cold water the turkey cannot
// swim. Three logs drift back and forth across it, each one a moving
// platform: the turkey jumps from the west bank onto the first, rides
// it, hops to the next, and lands on the far bank. A turkey that
// touches the water takes a cold shock and loses a life, knocked
// toward the nearer bank with a hop — enough, usually, to climb out
// onto a log or a bank before the shock can land twice.
//
// The farmer will not follow the turkey in. He stops at the west bank
// and waits there, so the crossing itself is safe from him — the
// danger on the river is the water, the knives swinging over it, and
// the logs drifting out from under the turkey's feet. The logs are
// slow and their drift is a plain sine wave, so the crossing is a
// matter of timing, never luck.

import { GROUND_Y } from './levels.js';

// Where a log is at a given moment: it drifts back and forth around
// its centre, so the main loop and the turkey's feet agree on its
// position from the same clock.
export function logX(log, time) {
  return log.centre + Math.sin(time * log.speed + log.phase) * log.range;
}

// How fast a log is drifting at a given moment, in pixels per second:
// the derivative of its sine drift, so a turkey standing on it is
// carried along at exactly the log's speed.
export function logVX(log, time) {
  return Math.cos(time * log.speed + log.phase) * log.range * log.speed;
}

// Whether the turkey is in the water: its feet are at ground level
// over the river's span, and it is standing on no log. A turkey on a
// hay bale above the river, or jumping clean over it, is not in the
// water — only one whose feet are down in it.
export function turkeyInWater(t, level) {
  if (!level.river) return false;
  if (t.onLog) return false;
  const feet = t.y + t.h;
  if (feet < GROUND_Y - 4) return false;
  const centre = t.x + t.w / 2;
  return centre > level.river.x0 && centre < level.river.x1;
}

// The middle of the river, for the knockback: a turkey shocked in the
// water is thrown away from the middle, toward the nearer bank.
export function riverMiddle(level) {
  if (!level.river) return 0;
  return (level.river.x0 + level.river.x1) / 2;
}

// Whether a point in the world stands over the river's water, for the
// renderer and for anything else that needs to know where the water is.
export function overRiver(x, level) {
  if (!level.river) return false;
  return x > level.river.x0 && x < level.river.x1;
}
