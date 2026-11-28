// The stage card: a big title that announces each stage as it begins,
// and the same card reused to celebrate clearing one.
//
// When the turkey steps into a new stage, a card slides over the
// middle of the screen for a couple of seconds — the stage's name in
// big gold letters, and the line that says what waits there — while
// the game keeps running underneath it, so the card never stops the
// run, it only names it. When the turkey clears a stage, the same
// card comes back with the news and the points, then fades before the
// next stage gets going. The card is pure presentation: it reads the
// run's clock, never writes it.

// How long a card stays on screen, in seconds.
export const CARD_SECONDS = 2.2;
// How long the card takes to fade in, in seconds.
export const CARD_FADE_IN = 0.3;
// How long the card takes to fade out, in seconds.
export const CARD_FADE_OUT = 0.5;

export function createCard(title, sub) {
  return {
    // The big line: the stage's name, or the news of clearing it.
    title,
    // The small line under it: what waits there, or what it paid.
    sub,
    // Seconds since the card appeared.
    t: 0,
  };
}

// One frame of the card's clock: the card ages, and once its seconds
// are up it is gone — the caller keeps null from then on.
export function updateCard(card, dt) {
  if (!card) return null;
  card.t += dt;
  return card.t > CARD_SECONDS ? null : card;
}

// How visible the card is right now, 0 to 1: it fades in over its
// first moments, holds, then fades out over its last half second.
export function cardAlpha(card) {
  const t = card.t;
  if (t < CARD_FADE_IN) return t / CARD_FADE_IN;
  if (t > CARD_SECONDS - CARD_FADE_OUT) {
    return Math.max(0, (CARD_SECONDS - t) / CARD_FADE_OUT);
  }
  return 1;
}

// The card for the stage the turkey just entered: its name, and the
// line that says what waits there.
export function stageCard(stageInfo) {
  return createCard(stageInfo.name, stageInfo.sub);
}

// The card for the stage the turkey just cleared: the news, and what
// clearing it paid.
export function clearCard(stageIndex, points) {
  return createCard(
    `Stage ${stageIndex + 1} clear!`,
    `+${points} points — on to the next stage!`,
  );
}
