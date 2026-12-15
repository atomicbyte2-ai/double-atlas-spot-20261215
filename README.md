# The Double Atlas

[![Bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![Rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/atomicbyte2-ai/double-atlas-spot-20261215-r2/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![Reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/atomicbyte2-ai/double-atlas-spot-20261215-r2/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

A spot-the-difference expedition. You are the cartographer of a twin atlas:
every expedition plate was printed twice, and the second printing quietly
changed. Six engraved plates (Harbor of First Light, Market at Noon, Forest
Camp, Observatory Night, Caravan Crossing, Snow Village) sit side by side in
brass frames — find all 51 differences before the candle burns down.

## How to play

- Click either plate on a difference to ring it in gold on BOTH plates.
- Seven kinds of change: VANISHED, APPEARED, RECOLOURED, MOVED, RESIZED,
  MIRRORED and COUNTED (one more or fewer in a group).
- Wrong mark: red ink blot, -10 seconds and a candle notch. Three notches
  snuff the plate.
- Finds chained within 8 seconds build a combo up to x4. A clean plate
  (no mistakes) earns +300, and leftover candle time pays 5 points a second.
- Each plate carries 3 hint seals: spend one (H, -75 points) and a soft
  pulse breathes around one unfound difference for 2 seconds.
- The brass loupe (hold the mouse, or hold L) shows BOTH plates enlarged
  2x side by side inside one lens, on a charge meter that refills slowly.
- Clear plates to unlock the next, earn S/A/B/C grades, and finish the
  expedition ledger for your cartographer title.

## Controls

Mouse click mark · hold mouse / L loupe · H hint seal · P/Esc pause ·
R restart plate · B atlas board · 1-6 jump to an unlocked plate ·
arrow keys + Enter move a reticle and mark · M mute.

## Features

6 named plates · 51 seeded differences · 7 difference kinds · loupe 2.0x
with charge · combo x4 · 3 hint seals · candle timer with notches ·
grades and a results ledger · deterministic seed via `?seed=N` ·
generated WebAudio sounds, no audio files, no network, plain canvas.

Run locally: `node dev/serve.mjs` then open http://127.0.0.1:8917.
Headless logic proof: `node dev/playtest-bot.mjs`.
