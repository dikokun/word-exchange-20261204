"use strict";
// WORD EXCHANGE — run and round state. A run is 10 rounds on one shared
// budget: credits you don't spend on letters stay in the bank and score
// at the end, so every purchase is a real decision. A round deals one
// word with its category, opens a fresh market, and runs a 75-second
// clock. Buying a letter reveals every position it holds — or reveals
// nothing at all, if you bought a dud. Solving is always free: type the
// word the moment you know it.
window.WX = window.WX || {};

WX.START_BUDGET = 120;
WX.ROUNDS_PER_RUN = 10;
WX.ROUND_SECONDS = 75;
WX.WRONG_SOLVE_COST = 15;

WX.newRun = function (rng) {
  const deck = WX.POOL.slice();
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = deck[i]; deck[i] = deck[j]; deck[j] = tmp;
  }
  return {
    budget: WX.START_BUDGET,
    round: 0,                 // 0-based; the HUD shows round + 1
    deck: deck,
    solved: 0,
    ledger: [],               // one line per finished round, for the end card
    over: false,
  };
};

// Deal the next round onto the run. Returns the round state.
WX.dealRound = function (run) {
  const pick = run.deck[run.round % run.deck.length];
  return {
    word: pick.word,
    category: pick.category,
    market: WX.openMarket(),
    bought: {},               // letter -> price actually paid
    spent: 0,
    ticks: 0,
    secondsLeft: WX.ROUND_SECONDS,
    done: false,
    outcome: null,            // "solved" | "timeout"
  };
};

// Distinct letters of the word still hidden — what a solve would save.
WX.hiddenLetters = function (round) {
  const seen = {};
  round.word.split("").forEach(function (letter) { if (!round.bought[letter]) seen[letter] = true; });
  return Object.keys(seen);
};

// Is every letter of the word bought? (The round still needs a solve —
// or the clock — to end; a fully revealed word is a free solve.)
WX.fullyRevealed = function (round) {
  return WX.hiddenLetters(round).length === 0;
};
