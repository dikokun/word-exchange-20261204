# WORD EXCHANGE

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/dikokun/word-exchange-20261204/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/dikokun/word-exchange-20261204/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A hidden word trades on an open market. Every letter A–Z has a live price — common letters open cheap, rare ones dear, and the board ticks every few seconds. Buy a letter to light every tile it owns; buy a dud and the credits are gone. Solving is always free and pays a bonus equal to the full price of every letter still hidden, plus a slice of the clock. Ten rounds, one bank of 120 credits: finish rich.

## Entry for the make.fun bounty

[Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Play it in the browser: open `game/index.html` — no build step, no network. Click a board row or press A–Z to buy a letter; type the word in the call box and press Enter to solve.

## Layout

- `game/words.js` — the word pool: twelve categories, ninety-six words.
- `game/market.js` — the letter market: base prices, ticks, demand stirs.
- `game/state.js` — run and round state: one bank, ten rounds, 75-second clocks.
- `game/score.js` — the solve bonus and the grade bands.
- `game/render.js` — the floor: word tiles, the price board, the tape.
- `game/input.js` — buying, calling a solve, the clock running out.
- `game/main.js` — screens, the market loop, the frozen demo states.
- `main.ts` — the entrypoint that hands the game and screenshots in.
