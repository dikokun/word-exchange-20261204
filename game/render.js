"use strict";
// WORD EXCHANGE — rendering. The floor is three pieces: the word (big
// tiles, blanks where letters are still hidden), the board (all 26
// letters with live prices and their last move), and the tape (the last
// few things that happened, so every action leaves a visible trace).
window.WX = window.WX || {};

WX.el = function (id) { return document.getElementById(id); };

WX.moveMark = function (delta) {
  if (delta > 0) return '<span class="mv up">▲' + delta + "</span>";
  if (delta < 0) return '<span class="mv down">▼' + (-delta) + "</span>";
  return '<span class="mv flat">—</span>';
};

// The word as tiles. A bought letter shows everywhere it lives; a hidden
// letter is a dark tile with its position number, so the shape of the
// word (doubles, patterns) is itself information the player can use.
WX.wordTilesHTML = function (round) {
  let html = "";
  round.word.split("").forEach(function (letter, i) {
    if (round.bought[letter]) {
      html += '<div class="wtile lit">' + letter + "</div>";
    } else {
      html += '<div class="wtile dark"><span class="pos">' + (i + 1) + "</span></div>";
    }
  });
  return html;
};

// One board row for a letter: price, last move, and — once bought — the
// verdict: how many tiles it lit, or the dud mark.
WX.boardRowHTML = function (round, letter) {
  const price = round.market.prices[letter];
  const paid = round.bought[letter];
  let cls = "brow";
  let verdict = "";
  if (paid !== undefined) {
    const count = round.word.split("").filter(function (ch) { return ch === letter; }).length;
    if (count > 0) { cls += " hit"; verdict = '<span class="verdict">×' + count + "</span>"; }
    else { cls += " dud"; verdict = '<span class="verdict">✕</span>'; }
    return '<div class="' + cls + '" data-letter="' + letter + '">' +
      '<span class="bl">' + letter + '</span><span class="bp">paid ' + paid + "</span>" + verdict + "</div>";
  }
  return '<div class="' + cls + '" data-letter="' + letter + '">' +
    '<span class="bl">' + letter + '</span><span class="bp">' + price + " cr</span>" +
    WX.moveMark(round.market.lastMove[letter] || 0) + "</div>";
};

WX.renderBoard = function (round) {
  let html = "";
  WX.LETTERS.forEach(function (letter) { html += WX.boardRowHTML(round, letter); });
  WX.el("board").innerHTML = html;
};

WX.renderFloor = function (run, round, ui) {
  WX.el("hud-round").textContent = (run.round + 1) + " / " + WX.ROUNDS_PER_RUN;
  WX.el("hud-bank").textContent = run.budget;
  const clock = WX.el("hud-clock");
  clock.textContent = round.secondsLeft.toFixed(1);
  clock.classList.toggle("low", round.secondsLeft <= 15 && !round.done);
  WX.el("word-cat").textContent = round.category + " · " + round.word.length + " LETTERS";
  WX.el("word-tiles").innerHTML = WX.wordTilesHTML(round);
  WX.renderBoard(round);
  const bonus = WX.solveBonus(round);
  WX.el("solve-pay").textContent = round.done ? "" : "SOLVE NOW PAYS +" + bonus;
  const msg = WX.el("msg-line");
  msg.textContent = ui.message || "";
  msg.className = "msg-line" + (ui.messageKind ? " " + ui.messageKind : "");
  WX.el("tape").textContent = ui.tape.slice(-5).join("   ·   ");
  WX.el("hud-spent").textContent = round.spent;
  WX.renderPosition(round);
};

// The position panel under the solve row: what you hold, what is still
// hidden and what it is worth, and which prices are moving hardest —
// the three facts every buy-or-call decision is made from.
WX.renderPosition = function (round) {
  const wrap = WX.el("position");
  if (!wrap) return;
  const held = Object.keys(round.bought).filter(function (letter) { return round.bought[letter] > 0; });
  let chips = "";
  held.forEach(function (letter) {
    const count = round.word.split("").filter(function (ch) { return ch === letter; }).length;
    chips += count > 0
      ? '<span class="chip hit">' + letter + " · paid " + round.bought[letter] + " · ×" + count + "</span>"
      : '<span class="chip dud">' + letter + " · paid " + round.bought[letter] + " · DUD</span>";
  });
  if (!chips) chips = '<span class="chip none">NOTHING BOUGHT YET</span>';
  const hidden = WX.hiddenLetters(round);
  let hiddenWorth = 0;
  hidden.forEach(function (letter) { hiddenWorth += round.market.prices[letter]; });
  const movers = WX.LETTERS.filter(function (letter) {
    return round.bought[letter] === undefined && Math.abs(round.market.lastMove[letter] || 0) >= 2;
  }).map(function (letter) {
    const d = round.market.lastMove[letter];
    return letter + " " + (d > 0 ? "▲" + d : "▼" + (-d));
  });
  wrap.innerHTML =
    '<div class="pos-block"><div class="pos-head">YOUR POSITION</div><div class="chips">' + chips + "</div></div>" +
    '<div class="pos-block"><div class="pos-head">STILL HIDDEN</div><div class="pos-big">' + hidden.length +
    (hidden.length === 1 ? " letter · worth " : " letters · worth ") + hiddenWorth + ' cr</div>' +
    '<div class="pos-sub">Call the word and the bank pays that in full, plus a slice of the clock.</div></div>' +
    '<div class="pos-block"><div class="pos-head">TOP MOVERS</div><div class="pos-big">' +
    (movers.length ? movers.join(" · ") : "The board is quiet.") + "</div>" +
    '<div class="pos-sub">Prices tick every few seconds. A climber rarely gets cheaper.</div></div>';
};

// The how-to screen's side panel: a frozen mid-round floor (round 3,
// SUNFLOWER, three letters in) so the cover shows the real game — the
// word half-lit, prices already moving, the solve price on the table.
WX.renderMini = function (round) {
  const wrap = WX.el("mini-floor");
  if (!wrap) return;
  let tiles = "";
  round.word.split("").forEach(function (letter, i) {
    tiles += round.bought[letter]
      ? '<div class="wtile lit mini">' + letter + "</div>"
      : '<div class="wtile dark mini"><span class="pos">' + (i + 1) + "</span></div>";
  });
  let rows = "";
  ["S", "U", "N", "F", "L", "O", "W", "E", "R", "Z", "Q", "K"].forEach(function (letter) {
    rows += WX.boardRowHTML(round, letter);
  });
  wrap.innerHTML =
    '<div class="mini-cat">' + round.category + " · " + round.word.length + ' LETTERS</div>' +
    '<div class="mini-tiles">' + tiles + "</div>" +
    '<div class="mini-board">' + rows + "</div>" +
    '<div class="mini-pay">SOLVE NOW PAYS +' + WX.solveBonus(round) + " · BANK 132</div>";
};
