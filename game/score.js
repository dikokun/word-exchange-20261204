"use strict";
// WORD EXCHANGE — scoring. The budget IS the score: the run ends with
// whatever credits survive, plus what the solves paid back.
//   solve bonus = the CURRENT prices of the word's still-hidden distinct
//                 letters, paid in full, + a slice of the clock
//                 (a quarter of the seconds left, rounded up).
// Tuned by simulation (400 runs per archetype): an earlier x2 bonus let
// a frequency-buying player finish near bank 760 — the faucet dwarfed
// every sink and the grades meant nothing. At x1 + clock/4 the same
// player lands near 320, a vowel-buyer near 175, a buy-everything
// player leaks to ~60, and a blind caller stays poor. A wrong solve
// costs 15 from the budget. A timeout pays nothing and refunds nothing.
window.WX = window.WX || {};

WX.solveBonus = function (round) {
  let hiddenWorth = 0;
  WX.hiddenLetters(round).forEach(function (letter) { hiddenWorth += round.market.prices[letter]; });
  return hiddenWorth + Math.ceil(round.secondsLeft / 4);
};

// Grade bands on the final bank after 10 rounds, set from the simulated
// archetype spread. Starting bank is 120.
WX.gradeFor = function (bank) {
  if (bank >= 300) return "S";
  if (bank >= 240) return "A";
  if (bank >= 170) return "B";
  if (bank >= 110) return "C";
  return "D";
};

WX.gradeLine = function (grade) {
  if (grade === "S") return "The floor is yours. You read words and markets alike.";
  if (grade === "A") return "A sharp trader. The house barely kept its cut.";
  if (grade === "B") return "In profit or close to it — the letters didn't beat you.";
  if (grade === "C") return "The market took its tuition. Every dud taught you a price.";
  return "Bought high, solved late. The exchange thanks you for the liquidity.";
};
