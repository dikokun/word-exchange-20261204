"use strict";
// WORD EXCHANGE — scoring. The budget IS the score: the run ends with
// whatever credits survive, plus what the solves paid back.
//   solve bonus = (sum of the CURRENT prices of the word's still-hidden
//                  distinct letters) x 2  +  seconds left on the clock.
// A solve early, with the expensive letters still hidden, pays the most —
// the market rewards nerve. A wrong solve costs 15 from the budget. A
// timeout pays nothing and refunds nothing.
window.WX = window.WX || {};

WX.solveBonus = function (round) {
  let hiddenWorth = 0;
  WX.hiddenLetters(round).forEach(function (letter) { hiddenWorth += round.market.prices[letter]; });
  return hiddenWorth * 2 + Math.ceil(round.secondsLeft);
};

// Grade bands on the final bank after 10 rounds. Starting bank is 120:
// finishing above it means the solves out-earned the letter spending.
WX.gradeFor = function (bank) {
  if (bank >= 230) return "S";
  if (bank >= 180) return "A";
  if (bank >= 130) return "B";
  if (bank >= 80) return "C";
  return "D";
};

WX.gradeLine = function (grade) {
  if (grade === "S") return "The floor is yours. You read words and markets alike.";
  if (grade === "A") return "A sharp trader. The house barely kept its cut.";
  if (grade === "B") return "In profit or close to it — the letters didn't beat you.";
  if (grade === "C") return "The market took its tuition. Every dud taught you a price.";
  return "Bought high, solved late. The exchange thanks you for the liquidity.";
};
