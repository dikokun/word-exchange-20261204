"use strict";
// WORD EXCHANGE — boot, screens, the clock and the market loop. Live
// play runs on Math.random; the ?shot= demo states run on fixed seeds
// and frozen clocks so the screenshots are reproducible to the credit.
window.WX = window.WX || {};

WX.ui = { message: "", messageKind: "", tape: [] };
WX.run = null;
WX.round = null;
WX.timer = null;
WX.tickCarry = 0;
WX.rng = Math.random;

WX.showScreen = function (name) {
  ["howto", "play", "end"].forEach(function (s) {
    WX.el("screen-" + s).classList.toggle("hidden", s !== name);
  });
};

WX.render = function () { if (WX.run && WX.round) WX.renderFloor(WX.run, WX.round, WX.ui); };

WX.say = function (result) {
  if (!result) return;
  WX.ui.message = result.text;
  WX.ui.messageKind = result.kind || "";
  if (result.tape) WX.ui.tape.push(result.tape);
};

WX.startRun = function () {
  WX.run = WX.newRun(Math.random);
  WX.dealNext();
  WX.showScreen("play");
};

WX.dealNext = function () {
  WX.round = WX.dealRound(WX.run);
  WX.ui = { message: "New word on the floor. Category: " + WX.round.category + ". Prices are live — they move every few seconds.", messageKind: "", tape: WX.ui.tape };
  WX.el("solve-input").value = "";
  WX.render();
  WX.startClock();
};

WX.startClock = function () {
  if (WX.timer) clearInterval(WX.timer);
  WX.tickCarry = 0;
  WX.timer = setInterval(function () {
    const round = WX.round;
    if (!round || round.done) return;
    round.secondsLeft = Math.max(0, round.secondsLeft - 0.1);
    WX.tickCarry += 0.1;
    if (WX.tickCarry >= 4) {
      WX.tickCarry = 0;
      round.ticks += 1;
      WX.tickMarket(round.market, round.bought, WX.rng);
    }
    if (round.secondsLeft <= 0) {
      WX.say(WX.expireRound(WX.run, round));
      WX.render();
      WX.afterRound();
      return;
    }
    WX.render();
  }, 100);
};

WX.afterRound = function () {
  if (WX.timer) clearInterval(WX.timer);
  setTimeout(function () {
    WX.run.round += 1;
    if (WX.run.round >= WX.ROUNDS_PER_RUN) WX.showEnd(WX.run);
    else WX.dealNext();
  }, 2100);
};

WX.finishSolve = function (result) {
  WX.say(result);
  if (WX.round.done) {
    WX.round.word.split("").forEach(function (letter) {
      if (WX.round.bought[letter] === undefined) WX.round.bought[letter] = 0;
    });
    WX.render();
    WX.afterRound();
  } else {
    WX.render();
  }
};

WX.showEnd = function (run) {
  if (WX.timer) clearInterval(WX.timer);
  const grade = WX.gradeFor(run.budget);
  WX.el("end-bank").textContent = run.budget;
  WX.el("end-grade").textContent = grade;
  WX.el("end-line").textContent = WX.gradeLine(grade);
  WX.el("end-solved").textContent = run.solved + " OF " + WX.ROUNDS_PER_RUN + " CALLED";
  let best = 0;
  try { best = Number(localStorage.getItem("wx-best") || 0); } catch (e) {}
  if (run.budget > best) {
    best = run.budget;
    try { localStorage.setItem("wx-best", String(best)); } catch (e) {}
  }
  WX.el("end-best").textContent = best;
  WX.el("end-ledger").innerHTML = run.ledger.map(function (line, i) {
    const net = (line.net >= 0 ? "+" : "−") + Math.abs(line.net);
    return '<div class="lrow"><span class="ln">' + (i + 1) + '</span><span class="lw">' + line.word +
      '</span><span class="lo ' + line.outcome + '">' + (line.outcome === "solved" ? "CALLED" : "TIMED OUT") +
      '</span><span class="lnet">' + net + "</span></div>";
  }).join("");
  WX.showScreen("end");
};

// ---------- demo states (screenshots; frozen, seeded, exact) ----------

WX.demoRound = function (word, category, bought, spent, secondsLeft, priceMoves) {
  const round = { word: word, category: category, market: WX.openMarket(), bought: bought, spent: spent, ticks: 0, secondsLeft: secondsLeft, done: false, outcome: null };
  Object.keys(priceMoves || {}).forEach(function (letter) {
    round.market.prices[letter] = priceMoves[letter][0];
    round.market.lastMove[letter] = priceMoves[letter][1];
  });
  return round;
};

WX.demoEarly = function () {
  const run = { budget: 132, round: 2, deck: WX.POOL, solved: 2, ledger: [], over: false };
  const round = WX.demoRound("SUNFLOWER", "PLANTS", { S: 1, U: 1, N: 1 }, 3, 61.4, { F: [6, 2], W: [6, 2], R: [3, 2], Z: [8, -2] });
  return { run: run, round: round, ui: { message: "N — in the word, 1 tile lit. Paid 1. F and W are climbing — buy now, or trust the solve?", messageKind: "good", tape: ["BOUGHT S @1 ✓", "BOUGHT U @1 ✓", "BOUGHT N @1 ✓", "F JUMPED +2"] } };
};

WX.demoLate = function () {
  const run = { budget: 41, round: 8, deck: WX.POOL, solved: 6, ledger: [], over: false };
  const round = WX.demoRound("LIGHTNING", "WEATHER", { L: 1, I: 1, G: 2, T: 1, N: 1, A: 3, E: 1, S: 1, O: 1 }, 12, 11.4, { H: [7, 3], Z: [9, -1] });
  return { run: run, round: round, ui: { message: "One letter left and it is climbing. Buy H at 7 — or call the word now for +26.", messageKind: "bad", tape: ["BOUGHT N @1 ✓", "H JUMPED +2", "H JUMPED +1"] } };
};

WX.demoEndRun = function () {
  const nets = [
    ["HARBOUR", "solved", 18], ["BLIZZARD", "solved", -6], ["COMPASS", "solved", 24],
    ["ORCHESTRA", "solved", 31], ["GLACIER", "timeout", -12], ["TRUMPET", "solved", 9],
    ["SKELETON", "solved", 27], ["FORECAST", "solved", -4], ["ASTRONAUT", "solved", 15],
    ["WORKBENCH", "timeout", -36],
  ];
  return {
    budget: 186, round: 10, deck: WX.POOL, solved: 8, over: true,
    ledger: nets.map(function (n) { return { word: n[0], outcome: n[1], net: n[2] }; }),
  };
};

// ---------- boot ----------

WX.boot = function () {
  const shot = new URLSearchParams(location.search).get("shot");
  WX.el("btn-play").addEventListener("click", WX.startRun);
  WX.el("btn-again").addEventListener("click", WX.startRun);
  WX.el("board").addEventListener("click", function (ev) {
    const row = ev.target.closest(".brow");
    if (!row || !WX.round || WX.round.done) return;
    WX.say(WX.buyLetter(WX.run, WX.round, row.dataset.letter, WX.rng));
    WX.render();
  });
  const solve = function () {
    if (!WX.round) return;
    WX.finishSolve(WX.callSolve(WX.run, WX.round, WX.el("solve-input").value));
    WX.el("solve-input").value = "";
  };
  WX.el("btn-solve").addEventListener("click", solve);
  WX.el("solve-input").addEventListener("keydown", function (ev) {
    if (ev.key === "Enter") solve();
    ev.stopPropagation();
  });
  document.addEventListener("keydown", function (ev) {
    if (!WX.round || WX.round.done || WX.el("screen-play").classList.contains("hidden")) return;
    if (/^[a-zA-Z]$/.test(ev.key)) {
      WX.say(WX.buyLetter(WX.run, WX.round, ev.key.toUpperCase(), WX.rng));
      WX.render();
    }
  });

  if (shot === "early" || shot === "late") {
    const demo = shot === "early" ? WX.demoEarly() : WX.demoLate();
    WX.run = demo.run; WX.round = demo.round; WX.ui = demo.ui;
    WX.el("solve-input").value = shot === "late" ? "LIGHTNING" : "";
    WX.showScreen("play");
    WX.render();
    return;
  }
  if (shot === "end") {
    WX.showEnd(WX.demoEndRun());
    return;
  }
  WX.renderMini(WX.demoEarly().round);
  WX.showScreen("howto");
};

document.addEventListener("DOMContentLoaded", WX.boot);
