# Marrow

A phone-browser game in the spirit of the old evolution platformers. You hatch as a small fish, eat, and spend meat on new jaws, fins and tails. Seven lights have fallen into the sea, and each one wakes a part of your body. The fish chapter is playable from start to boss: six areas and a crater, joined by a sea map.

Play it in landscape. If the phone is upright, the game turns itself sideways.

## Run it

There is no build step. The pages load three.js from a CDN and need a local server:

    npm start

Then open http://localhost:8000 for the game, or http://localhost:8000/parts/ for the parts catalogue.

## What is where

| File | What it holds |
|---|---|
| `index.html` | Page, styles, HUD and menus |
| `areas.js` | The seven areas: terrain, creatures, currents, crystals and map positions |
| `rivals.js` | The six rivals: colours, the part each one wears, the crystal two of them carry, and how each one fights. Also Gloam's numbers |
| `giants.js` | Pall the jellyfish and Vault the nautilus: how they are painted, revealed and fought |
| `gloam.js` | Gloam the angler: painted once, then lit pixel by pixel by the light he carries, so most of him stays in the dark |
| `stilts.js` | Stilts the spider: its walk out of the distance, how it is lit by the crystal on its back, and the fight |
| `stilts.art.js` | Its body and legs, sculpted by `concepts/stilts-bake.c` and packed. Generated, not for reading |
| `flue.js` | Flue the worm and its two young: the gopher round, the strikes, the fire that lights them, and the chimney it leaves behind |
| `flue.art.js` | Their sculpted pieces, packed. Made by `concepts/flue-bake.c` |
| `pieces.js` | Draws sculpted pieces turned, stretched and lit by any number of small lights |
| `sculpt.js` | The clay he is made from: outlines puffed up into shapes that a moving light can fall across |
| `dens.js` | The secrets: twelve dens, what opens each one, how they are painted, and what they give |
| `memories.js` | The six wordless scenes shown by the visitors' wreckage, always in the same order |
| `sites.js` | Crystals, wreckage, the watcher and the sea map, all drawn in code |
| `game.js` | Sea map, controls, combat, boss, saves, pixel renderer |
| `models.js` | Every model: the player fish, its parts, and the creatures |
| `evolve.js` | Part names, prices, stats and growth stages. Change balance here |
| `parts/` | Catalogue of every fish part. Shares `models.js` and `evolve.js` |
| `tests/run.py` | A bot that plays the level, plus a catalogue check |

## House rules

- Landscape only. The directional pad never moves, but steering is full 360 degrees.
- Fish cannot jump. Holding Bite winds up a lunge.
- Primordial Earth: dark, murky and volcanic, never bright or tropical.
- Every part takes its colours from the body, changes the body's outline where it joins, and moves with the swim. Only bone, horn and teeth keep their own colour.
- Blue light means the visitors: crystals, wreckage, and the parts that cost Marrow. Nothing natural glows blue.
- Crystals are never just lying about. Each is behind a rival's wall, grown into a rival's body, or held by a giant.
- Each giant betrays something the player trusted: the light (Gloam), the sky (Pall), the cave (Vault). Only three areas have one.
- Visitor objects are straight-edged and cold. Everything else is grown, rounded and warm.
- The six outer sites form a perfect hexagon. The game never says outright who dropped the crystals or why.
- Adding a part in the middle of a list shifts the ones after it, so old saves need a matching step in `load()` in `game.js`.

## Test it

    npm install
    pip install playwright
    npm test

The tests use Google Chrome. Set `CHROME` if it is not at `/usr/bin/google-chrome`. The bot plays the whole chapter twice, with and without buying upgrades, and must beat the boss both times.
