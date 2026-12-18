# Tidebound Duel

A card duel on the open sea. Race your rival captain to the harbour at distance
100, or smash their hull to 0. Their next card is always face-up as the intent:
counter its suit to cancel it and steal its wind, or chain three of your own
suit to fire a combo broadside.

Suits: ▲ GALE sails, ● CANNON fires, ◆ REEF guards, ★ LANTERN steals sail.
Counter wheel: reef blocks cannon, cannon shreds gale, gale snuffs lantern,
lantern charts reef.

Play: open `game/index.html` in a desktop browser (or `node serve.ts`), click a
card or press 1–5, Space ends the turn, R restarts. No network, no build step.

Hand in: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/`
and `screenshots/` to `out/` and writes `out/dossier.json`.

Built for the make.fun best card game bounty: https://make.fun

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/Unicatsolana/best-card-game-20261218-0000-e3fresh/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/Unicatsolana/best-card-game-20261218-0000-e3fresh/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

Bounty: https://make.fun/bounty/best-card-game-20261218-0000
