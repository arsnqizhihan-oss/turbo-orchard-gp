# Turbo Orchard GP — 12 Tracks, 16 Karts, 24 Items, 96 Corners

[![make.fun](https://make.fun/badge/best-kart-racer-game-20261222-1600.svg)](https://make.fun/c/best-kart-racer-game-20261222-1600)
[![rank](https://make.fun/badge/best-kart-racer-game-20261222-1600/arsnqizhihan-oss/turbo-orchard-gp/rank.svg)](https://make.fun/c/best-kart-racer-game-20261222-1600)
[![reward](https://make.fun/badge/best-kart-racer-game-20261222-1600/arsnqizhihan-oss/turbo-orchard-gp/reward.svg)](https://make.fun/c/best-kart-racer-game-20261222-1600)

An original orchard kart racer that runs offline in a desktop browser.
Eight karts on the grid, three laps, drift boosts, item boxes with
24 different items, coins, boost pads, shells, peels and comeback
rockets. Pick from 16 karts in the garage, race 12 tracks across
four cups (96 corners in total), and chase the points table.

## Play

Open `game/index.html` through any static server, or:

    python3 -m http.server -d game 8080

Controls: WASD / arrows drive, SHIFT drift, SPACE use item,
1 race, 2 garage, 3 codex, 4 results, R restart. Mouse clicks
pick karts and tracks.

## Layout

- `game/src/data.js` — 12 tracks, 16 karts, 24 items, cups, points
- `game/src/track.js` — seeded track loops and racing-line geometry
- `game/src/race.js` — physics, AI, items, standings, results
- `game/src/render.js` — race camera, HUD, garage, codex, results
- `game/src/main.js` — screens, input, fixed-step loop
- `main.ts` — hand-in: copies game + screenshots, writes dossier
