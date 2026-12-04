"use strict";
// WORD EXCHANGE — the letter market. Every letter A–Z trades at a price.
// Prices open at the letter's base value (its tile-game worth: common
// letters cheap, rare letters dear) and then MOVE: every tick each
// unrevealed letter walks up or down, and every purchase stirs demand —
// two random letters jump. Waiting is a position: a letter you need can
// get dearer while you watch, or cheaper. That is the whole game.
window.WX = window.WX || {};

WX.BASE_PRICE = {
  E: 1, A: 1, I: 1, O: 1, N: 1, R: 1, T: 1, L: 1, S: 1, U: 1,
  D: 2, G: 2, B: 3, C: 3, M: 3, P: 3, F: 4, H: 4, V: 4, W: 4, Y: 4,
  K: 5, J: 8, X: 8, Q: 10, Z: 10,
};
WX.LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
WX.PRICE_MIN = 1;
WX.PRICE_MAX = 15;

// mulberry32 — the same seeded shuffle the demo states and tests use, so
// a frozen screenshot position is reproducible to the credit.
WX.seededRng = function (seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

// A fresh price board for a round: base prices, no movement yet.
WX.openMarket = function () {
  const prices = {};
  WX.LETTERS.forEach(function (letter) { prices[letter] = WX.BASE_PRICE[letter]; });
  return { prices: prices, lastMove: {} };
};

// One market tick. Unbought letters walk: a gentle upward drift (the
// house wants your credits) against random relief. Bought letters are
// off the board and never move again. Returns nothing; mutates market.
WX.tickMarket = function (market, bought, rng) {
  WX.LETTERS.forEach(function (letter) {
    if (bought[letter]) { market.lastMove[letter] = 0; return; }
    const roll = rng();
    let delta = 0;
    if (roll < 0.34) delta = 1;        // demand creeps up
    else if (roll < 0.52) delta = -1;  // or the price breathes out
    const next = Math.max(WX.PRICE_MIN, Math.min(WX.PRICE_MAX, market.prices[letter] + delta));
    market.lastMove[letter] = next - market.prices[letter];
    market.prices[letter] = next;
  });
};

// A purchase stirs demand: two random unbought letters jump +2.
WX.stirDemand = function (market, bought, rng) {
  const open = WX.LETTERS.filter(function (letter) { return !bought[letter]; });
  for (let i = 0; i < 2 && open.length > 0; i++) {
    const letter = open[Math.floor(rng() * open.length)];
    const next = Math.min(WX.PRICE_MAX, market.prices[letter] + 2);
    market.lastMove[letter] = next - market.prices[letter];
    market.prices[letter] = next;
  }
};
