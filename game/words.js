"use strict";
// WORD EXCHANGE — the word pool. Ten categories, eight words each, every
// word 6–9 letters so a round is a real deduction, not a coin flip. A run
// draws one word per round from a fresh shuffle of the whole pool, so no
// word repeats inside a run.
window.WX = window.WX || {};

WX.CATEGORIES = [
  { name: "ANIMALS", words: ["ELEPHANT", "GIRAFFE", "DOLPHIN", "PENGUIN", "OCTOPUS", "BUFFALO", "LEOPARD", "SPARROW"] },
  { name: "KITCHEN", words: ["SKILLET", "TOASTER", "BLENDER", "KETTLE", "SAUCEPAN", "CUTLERY", "SPATULA", "FREEZER"] },
  { name: "DEEP SPACE", words: ["ASTEROID", "ECLIPSE", "TELESCOPE", "STARLIGHT", "GRAVITY", "METEORITE", "ASTRONAUT", "GALAXY"] },
  { name: "THE SEA", words: ["CURRENT", "HARBOUR", "TSUNAMI", "SEASHELL", "TIDEPOOL", "GLACIER", "ANCHOR", "LAGOON"] },
  { name: "MUSIC", words: ["TRUMPET", "VIOLIN", "ORCHESTRA", "RHYTHM", "MELODY", "CONCERT", "FESTIVAL", "UKULELE"] },
  { name: "SPORT", words: ["MARATHON", "STADIUM", "CHAMPION", "BICYCLE", "ARCHERY", "VICTORY", "PODIUM", "TROPHY"] },
  { name: "TRADES", words: ["TEACHER", "ENGINEER", "SURGEON", "PLUMBER", "FARMER", "CAPTAIN", "BUTCHER", "LIBRARIAN"] },
  { name: "WEATHER", words: ["THUNDER", "RAINBOW", "BLIZZARD", "CYCLONE", "DROUGHT", "FORECAST", "LIGHTNING", "MONSOON"] },
  { name: "PLANTS", words: ["SUNFLOWER", "BAMBOO", "CACTUS", "ORCHID", "WILLOW", "JASMINE", "MAGNOLIA", "POPLAR"] },
  { name: "WORKSHOP", words: ["HAMMER", "WRENCH", "PLIERS", "LADDER", "CHISEL", "SAWDUST", "WORKBENCH", "ANVIL"] },
  { name: "ON THE ROAD", words: ["JOURNEY", "BAGGAGE", "TICKET", "PASSPORT", "VOYAGE", "COMPASS", "LANTERN", "BACKPACK"] },
  { name: "THE BODY", words: ["SHOULDER", "SKELETON", "MUSCLE", "RIBCAGE", "KNUCKLE", "EYELASH", "STOMACH", "ANKLE"] },
];

// Flattened pool with the category riding along: { word, category }.
WX.POOL = [];
WX.CATEGORIES.forEach(function (cat) {
  cat.words.forEach(function (word) { WX.POOL.push({ word: word, category: cat.name }); });
});
