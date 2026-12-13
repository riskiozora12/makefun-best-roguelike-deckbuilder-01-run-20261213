# LANTERNFALL — a roguelike deckbuilder

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/riskiozora12/makefun-best-roguelike-deckbuilder-01-run-20261213/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/riskiozora12/makefun-best-roguelike-deckbuilder-01-run-20261213/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

The great lamp has drowned, and the things that nest in the tower would keep it dark.
You are **Wren, the Tidewarden**. Climb 15 floors of the flooded lighthouse, build your
deck from light and brine, and relight the lamp — if the Drowned Lamp lets you.

![Combat: a fanned hand, the Flame counter, and three creatures showing their intents](screenshots/1-cover.jpg)

## How to play

- **Map:** choose your route up the branching stair — fights, elites, rests, shops,
  events, and relics, ending at the lamp room on floor 15.
- **Combat:** draw 5 cards a turn, spend 3 **Flame** (energy), and read each enemy's
  **intent** above its head before it acts. Gain **Ward** to block, stack **Brine**
  (damage over time), **Exposed** (+50% damage taken), **Dimmed** (−25% damage dealt),
  and **Kindled** (+damage) to make your cards combine into plans.
- **Build:** after every fight, draft 1 of 3 cards (30+ in the pool: attacks, skills,
  and powers across three rarities, with Exhaust and Ethereal). Elites and treasure
  rooms grant relics; shops sell cards, relics, and potions — or burn a card from
  your deck. Rest sites heal you or upgrade a card (+).
- **Controls:** click a card, then click its target; keys **1–9** play cards,
  **E** or **Space** ends the turn, **Esc** cancels. Potions are clickable in the
  top bar. Sound is synthesized live (WebAudio) and mutable.

Every run is seeded (shown in the top bar); add `?seed=12345` to replay one.

## Run it

The game is plain static files — serve `game/` with anything, or just open
`game/index.html` in a desktop browser. No build step, no network, no dependencies.

Hand-in (what the grader runs, Node 22):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

That copies `game/` and `screenshots/` to `out/` and writes `out/dossier.json`
with the vendored make.fun library in `vendor/`.

## Layout

- `game/src/cards.js` — the card pool, relics, and potions (data)
- `game/src/enemies.js` — creatures, move patterns, intents
- `game/src/map.js` — the 15-floor branching stair
- `game/src/combat.js` — turn engine: Flame, Ward, statuses, card resolution
- `game/src/render.js` — every screen as DOM/SVG
- `game/src/art.js` — hand-drawn inline-SVG keeper, creatures, card emblems
- `game/src/audio.js` — WebAudio synth sound effects
- `game/src/main.js` — run state, screen flow, input, events

<sub>Entered on [make.fun](https://make.fun/?ref=wt28nn7m&utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
