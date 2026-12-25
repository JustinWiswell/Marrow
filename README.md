# Marrow

A phone-browser game in the spirit of the old evolution platformers. You hatch as a small fish, eat, and spend meat on new jaws, fins and tails. Level 1, Sunlit Reef, is playable to its boss.

Play it in landscape. If the phone is upright, the game turns itself sideways.

## Run it

There is no build step. The pages load three.js from a CDN and need a local server:

    npm start

Then open http://localhost:8000 for the game, or http://localhost:8000/parts/ for the parts catalogue.

## What is where

| File | What it holds |
|---|---|
| `index.html` | Page, styles, HUD and menus |
| `game.js` | Level, controls, combat, boss, saves, pixel renderer |
| `models.js` | Every model: the player fish, its parts, and the creatures |
| `evolve.js` | Part names, prices, stats and growth stages. Change balance here |
| `parts/` | Catalogue of every fish part. Shares `models.js` and `evolve.js` |
| `tests/run.py` | A bot that plays the level, plus a catalogue check |

## House rules

- Landscape only. The directional pad never moves, but steering is full 360 degrees.
- Fish cannot jump. Holding Bite winds up a lunge.
- Primordial Earth: dark, murky and volcanic, never bright or tropical.
- Every part takes its colours from the body, changes the body's outline where it joins, and moves with the swim. Only bone, horn and teeth keep their own colour.
- Blue lights mark parts that cost Marrow.
- Adding a part in the middle of a list shifts the ones after it, so old saves need a matching step in `load()` in `game.js`.

## Test it

    npm install
    pip install playwright
    npm test

The tests use Google Chrome. Set `CHROME` if it is not at `/usr/bin/google-chrome`. The bot plays the level twice, with and without buying upgrades, and must beat the boss both times.
