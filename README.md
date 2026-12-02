# Kebun Nusantara

[![Best gardening game entry](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/competitions/best-gardening-game-20261201-2200)
[![Rank](https://make.fun/badge/best-gardening-game-20261201-2200/Dedews/Kebun-Nusantara/rank.svg)](https://make.fun/competitions/best-gardening-game-20261201-2200)
[![Reward](https://make.fun/badge/best-gardening-game-20261201-2200/Dedews/Kebun-Nusantara/reward.svg)](https://make.fun/competitions/best-gardening-game-20261201-2200)

A small top-down farming year, entered in make.fun's **best gardening game** competition
(December 2026). You are a farmer at the edge of a Javanese village: twelve beds, a well, a barn, a
market stall and a festival field that fills up on the seventh day of Autumn.

One year is 28 days — seven days in each of four seasons, 45 seconds of daylight and 15 of dusk per
day. The year is won by earning 3,000 coins and taking first prize at the Harvest Festival; the end
of the year grades the run from S to D and lets you keep playing in a sandbox or start a fresh year.

## Playing

Open `game/index.html` from any static file server (no build step, no network, no assets).

```sh
node serve.ts          # serves the game on http://127.0.0.1:8080
```

Every picture, the farmer, the animals and the sound are generated in code; nothing is loaded from
disk at runtime. A save lives in `localStorage` and nowhere else.

| Input | What it does |
| --- | --- |
| `WASD` / arrows | walk |
| click a bed | use the tool in hand on it |
| `1`–`8` | hoe, watering can, seeds, fertilizer, pesticide, sickle, feed, hand |
| `E` | the one useful thing where you stand: fill the can, open a door, pet or feed an animal, pull up a crop |
| `P` `K` `I` `B` `J` `A` `H` | market, calendar, satchel, crop book, orders, awards, help |
| `Esc` | pause, save, help |
| `M` | mute |

## The year

- **Twelve crops**, three for each season, each with its own price and ripening time. A crop only
  grows in its own season; out of season it wilts overnight. Fertilizer lifts a crop's quality and
  its price by half again.
- **Animals**: chickens, cows and goats, bought from the two supply shops and fed daily. A fed
  animal leaves its produce by the door in the morning.
- **Weather**: rain waters every bed for free, a summer heat wave drains growth, a winter storm
  flattens a bed, and caterpillars pick a plant to chew on unless you pull them off or spray.
- **Market**: seasonal seed and supplies; produce sells for 20% more on the seventh day of a season.
- **Harvest Festival**, day 7 of Autumn, on the festival field: the chief judges your best crop by
  price and quality. First prize is 500 coins and a trophy.

## Code

The game is plain ES modules, one concern per file, drawn straight onto a 1280×720 canvas.

```
main.ts                  the make.fun entry, serving and checking the files below
game/index.html          the page: a canvas and one module script
game/src/config.js       sizes, the clock, energy costs, the four seasonal palettes
game/src/crops.js        the twelve crops and what they sell for
game/src/map.js          buildings, paths, the river, the well and the twelve beds
game/src/state.js        a whole run in one object, plus the save
game/src/clock.js        the day ticking and everything that happens overnight
game/src/economy.js      buying, selling, upgrades and the festival judging
game/src/actions.js      what a click, a tool or the E key does
game/src/player.js       walking, the tool in hand and the farmer's shadow
game/src/input.js        keyboard, pointer and the click that reaches a bed
game/src/audio.js        the few tones the game makes, synthesized on the fly
game/src/effects.js      dust, sparkles and floating numbers
game/src/render.js       the camera, depth-sorted world, dusk and weather
game/src/hud.js          the farmer frame, calendar, purse, map, orders and hotbar
game/src/panels.js       market, satchel, calendar, book, awards, pause, help, festival
game/src/tooltip.js      the card that names the crop under the pointer
game/src/screens.js      the title card and the end of the year
game/src/art/*.js        buildings, ground, props, crops, the cast and the icons
```

## Screenshots

`screenshots/` holds the four captures the entry is judged on, taken from the running game:

1. `1-kebun-siang.png` — a summer morning in the beds, watering can in hand
2. `2-pasar.png` — the village market, seeds on one side and the day's produce on the other
3. `3-panen.png` — the satchel after a harvest
4. `4-festival.png` — the Harvest Festival on the seventh of Autumn, at dusk

## Licence

MIT. See `LICENSE`.
