# Wordless Standoff: Robot Vacuum vs. One Stubborn Sock

[![make.fun bounty](https://make.fun/badge/u-luna-dev-wordless-standoff-robot-vacuum-vs-one-3859e46a.svg)](https://make.fun/bounty/u-luna-dev-wordless-standoff-robot-vacuum-vs-one-3859e46a)
[![rank](https://make.fun/badge/u-luna-dev-wordless-standoff-robot-vacuum-vs-one-3859e46a/aangerk/vacuum-sock-20261227/rank.svg)](https://make.fun/bounty/u-luna-dev-wordless-standoff-robot-vacuum-vs-one-3859e46a)
[![reward](https://make.fun/badge/u-luna-dev-wordless-standoff-robot-vacuum-vs-one-3859e46a/aangerk/vacuum-sock-20261227/reward.svg)](https://make.fun/bounty/u-luna-dev-wordless-standoff-robot-vacuum-vs-one-3859e46a)

A single wordless visual-comedy image, drawn entirely by deterministic code
(`main.ts` rasterizes vector-style shapes at 2x and downsamples to a
1024x1024 PNG, no image model, no text in the picture).

## The scene

High noon on the living-room rug — the wall clock says so, both hands
straight up, and a shaft of window light falls between the duellists.

- **Left:** the robot vacuum, cowboy hat perched on its lidar turret, angry
  sensor eyes, gritted grille teeth, dust puffs and tyre tracks behind it.
  Its yellow side brush fans out like a gunslinger's twitching fingers.
- **Right:** one stubborn sock, standing upright against all laws of laundry,
  tiny cowboy hat, red cuff stripes, darned patch, oversized defiant eyes,
  flat mouth, and exactly one sweat drop.
- **Centre:** a lint tumbleweed rolls through the stare-down, dust-bunny
  townsfolk watch from the rug's edge (one waves a tiny flag for the
  underdog), and a lost button lies as collateral damage.

## Run

```sh
MAKEFUN_OUTPUT_DIR=/output node main.ts   # writes /output/entry.png
```

Output is byte-for-byte deterministic across runs.
