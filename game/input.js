"use strict";
// WORD EXCHANGE — input. Click a board row (or press its letter key) to
// buy that letter at the price on the board right now. The solve box
// takes a typed word; SOLVE (or Enter inside the box) calls it. Every
// refusal is explained on the message line — no silent dead clicks.
window.WX = window.WX || {};

// Buy a letter for the current round. Returns a message object.
WX.buyLetter = function (run, round, letter, rng) {
  if (round.done) return { text: "This round is closed.", kind: "" };
  if (round.bought[letter] !== undefined) return { text: letter + " is already off the board.", kind: "" };
  const price = round.market.prices[letter];
  if (price > run.budget) {
    return { text: letter + " costs " + price + " — the bank holds " + run.budget + ". Solve, or let the clock decide.", kind: "bad" };
  }
  run.budget -= price;
  round.bought[letter] = price;
  round.spent += price;
  WX.stirDemand(round.market, round.bought, rng);
  const count = round.word.split("").filter(function (ch) { return ch === letter; }).length;
  if (count > 0) {
    return { text: letter + " — in the word, " + count + (count === 1 ? " tile" : " tiles") + " lit. Paid " + price + ".", kind: "good", tape: "BOUGHT " + letter + " @" + price + " ✓" };
  }
  return { text: letter + " — not in this word. " + price + " credits, gone. The board thanks you.", kind: "bad", tape: "BOUGHT " + letter + " @" + price + " ✕" };
};

// Call the word. Right: the round banks its bonus. Wrong: 15 credits.
WX.callSolve = function (run, round, guess) {
  if (round.done) return { text: "This round is closed.", kind: "" };
  const clean = (guess || "").toUpperCase().replace(/[^A-Z]/g, "");
  if (clean.length === 0) return { text: "Type the word first — then call it.", kind: "" };
  if (clean === round.word) {
    const bonus = WX.solveBonus(round);
    run.budget += bonus;
    run.solved += 1;
    round.done = true;
    round.outcome = "solved";
    run.ledger.push({ word: round.word, outcome: "solved", net: bonus - round.spent });
    return { text: round.word + " — called it. Bonus +" + bonus + " banked.", kind: "good", tape: "SOLVED " + round.word + " +" + bonus };
  }
  run.budget = Math.max(0, run.budget - WX.WRONG_SOLVE_COST);
  return { text: clean + " is not the word. The exchange keeps " + WX.WRONG_SOLVE_COST + ".", kind: "bad", tape: "WRONG CALL −" + WX.WRONG_SOLVE_COST };
};

// The clock runs out: reveal the word, bank nothing, write the ledger.
WX.expireRound = function (run, round) {
  round.done = true;
  round.outcome = "timeout";
  Object.keys(round.market.prices).forEach(function () {});
  round.word.split("").forEach(function (letter) {
    if (round.bought[letter] === undefined) round.bought[letter] = 0; // 0 = revealed by the clock, unpaid
  });
  run.ledger.push({ word: round.word, outcome: "timeout", net: -round.spent });
  return { text: "Time. The word was " + round.word + " — " + round.spent + " credits stayed on the board.", kind: "bad", tape: "TIME OUT " + round.word };
};
