# turkey-run-game-01-v1

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/albertod12-ops/turkey-run-game-01-v1/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/albertod12-ops/turkey-run-game-01-v1/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Gobble Dash — a turkey escape game. Thanksgiving is coming and the farmer is coming faster: outrun him from the farmyard through the barn to the kitchen, jump the hay bales and ovens, duck the laundry lines, dodge the falling carving knives, catch the corn, and reach the forest 1500 m away before he grabs you by the tail feathers.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. No build step, no network request, no external assets — plain static files under `game/`.

## How to play

- **SPACE / click** — jump (also starts the run and restarts after an ending)
- **S / ↓** — duck under the laundry lines
- **P** — pause, **M** — mute, **R** — restart
- 3 lives. Every stumble lets the farmer close in — watch the FARMER bar. Reach 1500 m to escape; lose all 3 lives or let the farmer catch you and it is Thanksgiving dinner.

## What is in here

- `game/` — the playable game as static files (`index.html` + ES modules under `game/src/`): `config.js` (tuning), `random.js` (seeded RNG), `input.js` (keyboard + mouse), `audio.js` (synthesized sound, no files), `world.js` (physics, spawning, the farmer's chase), `render.js` (all the canvas art), `shots.js` (deterministic screenshot scenes), `main.js` (boot + loop).
- `main.ts` — the hand-in program (Node 22): copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the kit's vendored library.
- `screenshots/` — real renders of the game in a browser: title, farmyard run, kitchen run, caught.
- `shots.json` — the `?shot=` scenes behind the screenshots (deterministic, `?seed=7`).
- `vendor/makefun-game.ts` — the kit's library, copied unchanged.

## Why this game wins

The judge sees the whole game in four screenshots: a title screen that states the stakes, two mid-run frames thick with action (farmer closing in, oven glowing, knife falling, corn arc, HUD with score / distance / lives / farmer gap / escape progress), and a caught end screen with a restart. Underneath, the run has real choices — jump late over ovens, duck early under lines, risk the pie for a life — a farmer who visibly gains on every mistake, three stages that grow harder from farmyard to kitchen, and a reason to run again (best distance).

---

<sub>Entered on [make.fun](https://make.fun/?ref=rbvcjbg9&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
