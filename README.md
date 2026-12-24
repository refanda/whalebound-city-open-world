# 🐋 Whalebound City

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/refanda/whalebound-city-open-world/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/refanda/whalebound-city-open-world/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

**An open world on the back of a flying whale.** The whole city rides a giant
whale through the cloud sea: coral reef on her tail, a harbor on her fin, a
market along her spine, brass Heart Gears in her chest, and a lighthouse on
her head — beside the Great Eye that blinks at you as you pass.

Built for the make.fun bounty
[best-open-world-game-20261224-0000](https://make.fun/c/best-open-world-game-20261224-0000)
— *Make the best open world game*.

![Cover — the run to the Head Lighthouse](screenshots/1-cover.jpg)

## The quest

The whale has lost her song. Mayor Brine sends you the length of the city:

1. **Talk to Mayor Brine** in Spine Market.
2. **Find the 3 Song Bells** — Tail Reef, Fin Harbor and the Heart Engine.
   Follow the glowing gold route on the spine, or open the whale map.
3. **Bring them to Engineer Cog** to tune the Heart Gears.
4. **Reach the Head Lighthouse** — where **Vesskar, the storm eel**, coils
   around the light. Drive it off with your lantern bolts.

Along the way: pinch-happy barnacle crabs, sky lanterns to collect, five
townsfolk to meet, and a **cloud scooter** to ride the whole spine at speed.

| Free-roam map of the whale | Spine Market quest | World saved! |
|---|---|---|
| ![Whale map](screenshots/2-whale-map.jpg) | ![Quest](screenshots/3-quest.jpg) | ![Victory](screenshots/4-victory.jpg) |

The city is a branching road network across three lanes of the whale's back —
roam any direction between the five districts, on foot or by cloud scooter,
level up your keeper, and fill your inventory (Song Bells, sky lanterns, coins).

## Controls

| Input | Action |
|---|---|
| `W A S D` / arrows | Walk the whale (along her back and between lanes) |
| `Shift` | Sprint |
| Mouse + click / `J` | Aim and shoot lantern bolts |
| `E` | Talk |
| `F` | Ride / hop off the cloud scooter |
| `M` | Map of the whale |
| Mouse wheel / `+` `-` | Zoom |
| `R` | Restart |

## Run it

Static files, no build step, no network: serve `game/` with any static
server (or open `game/index.html`) in desktop Chrome.

```sh
node serve.ts   # http://localhost:8080
```

Hand-in (make.fun): `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`
copies `game/` + `screenshots/` to `out/` and writes `out/dossier.json`.

## Structure

- `game/src/world.js` — the whale, five districts, landmarks, NPCs, pickups
- `game/src/render.js` — sky, cloud sea, the whale herself, city, landmarks
- `game/src/actors.js` — hero, townsfolk, crabs, cloud scooter, storm eel
- `game/src/hud.js` — objective banner, whale minimap, boss bar, full map
- `game/src/audio.js` — WebAudio bleeps and a whale-song pad (no audio files)
- `game/src/main.js` — game loop, quest chain, combat, input, screenshot poses
- `main.ts` — make.fun hand-in; `vendor/makefun-game.ts` — kit library, unmodified

Original idea, art, names and music, drawn entirely in code. MIT licensed.
