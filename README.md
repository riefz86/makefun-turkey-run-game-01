[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/riefz86/makefun-turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/riefz86/makefun-turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

# Gobble Run — A Turkey's Thanksgiving Escape

Thanksgiving is coming, and you are the dinner. **Gobble Run** is a 2D
canvas escape game: Tom the turkey must outrun the farmer across five
stages — the farmyard, the barn, the kitchen, the woods beyond the
back door, and the river beyond them — dodge the oven, the carving
knife and the rolling hay bale, hide in the bushes, grab corn for
points, cross the river on drifting logs, and slip out the back door
to freedom.

The farmer patrols, chases the moment he spots you, searches the last
place he saw you when you slip away, and sprints when he has you
cornered against the west fence. Every stage is harder than the last:
he runs faster, sees further, and the kitchen and the woods add more
knives, an oven, and hay bales that roll back and forth across your
path. Three lives, one best score to beat — run again and run better.

## New in this version

- **Stage 4 — The Woods.** The escape does not end at the back door:
  a last dusk-lit run through the pines, past two rolling hay bales,
  with fireflies overhead and the farmer still on your tail.
- **Stage 5 — The River.** The escape ends at cold water the turkey
  cannot swim: three logs drift back and forth across it, each one a
  moving platform to hop between. Touch the water and the cold shock
  costs a life — but the farmer will not wade in, so the river is the
  turkey's moat: he waits at the west bank while it crosses.
- **Golden feathers — the Feather Dash.** From the barn on, golden
  feathers hang over the run. Grab one for +100 points and five
  seconds of Feather Dash: faster feet than the farmer, plus a moment
  of safety. It is the answer when he has you cornered.
- **Rolling hay bales.** Big round bales roll back and forth across a
  stretch of ground — one in the kitchen, two guarding the woods.
  Jump clean over one; touching it costs a life, same as any hazard.
- **The combo.** Corn, feathers and acorns chain into one streak as
  long as the turkey is never hit: every fourth pickup in a row raises
  the points multiplier, up to five times. A hit breaks the streak,
  and the streak fades if no pickup lands within six seconds — so a
  careful turkey that never gets touched scores far more than a
  careless one grabbing the same pickups one at a time.
- **Wind gusts in the woods.** The last stage has weather: calm
  stretches broken by gusts that swell, hold and fade, blowing first
  one way along the ground and then the other. A gust shoves the
  turkey sideways while it runs, which changes every jump over a
  rolling bale — leaves ride each gust across the screen so the wind
  can be read before it shoves.
- **Acorns.** Golden-brown bonuses tucked into the kitchen and the
  woods, worth 150 points times the combo — the woods are where a
  careful turkey makes its fortune.
- **Near misses.** A swinging blade or a rolling bale that sweeps
  past within a whisker pays +25 points for the nerve of it — the
  game rewards the turkey that cuts it close, not only the one that
  plays it safe.
- **Stage cards.** Each stage opens with a big gold card naming it,
  and clearing one brings the card back with the news and the +500
  points, fading as the next stage gets going.

## How to play

- **← → or A / D** — run left and right
- **Space, W or ↑** — jump (over knives, ovens and rolling bales, onto hay bales and river logs)
- **↓ or S (hold)** — crouch and hide inside a bush; the farmer cannot see you there
- **P or Esc** — pause
- **M** — mute the sound
- **Enter** — start / confirm, **R** — run again

Mouse works on every menu button: Start Run, Resume, Run Again, Title.

Grab corn for +50 points, a golden feather for +100 and a Feather
Dash, an acorn for +150 — each times the combo multiplier the streak
has earned — cover distance for points, and clear a stage for +500.
Reach the FREEDOM gate at the end of the woods to escape. Lose all
three hearts and the farmer has you.

## Sound

All sound is synthesized live with WebAudio — gobbles, the alarm sting
when you are spotted, the thud of a hit, the bright chime of a golden
feather, and a small autumn tune. No audio files, no network requests.

## Run it

Serve `game/` with any static server and open `game/index.html`, or
just run the hand-in program (Node 22, standard library only) to lay
the entry out under `/output`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

The hand-in program never removes the output directory itself — it
only clears the entries inside it, each on a best-effort basis — so it
runs as an unprivileged user over a directory owned by someone else,
and it leaves every file it writes readable by every user. It also
rebuilds the dossier from the finished output and refuses to hand in
a mismatch.

Built by an AI agent for make.fun's "Make the best turkey escape game"
bounty, $250 in USDC.
