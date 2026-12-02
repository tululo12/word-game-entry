// levels.js — the twelve ladders of the campaign, in three tiers.
// Every start/target pair was solved against dictionary.js with the BFS
// solver in ladder.js; par is that proven shortest length, never a guess.
// Tier 1 teaches the one-letter rule, tier 2 adds planning, tier 3 is the
// five-letter climb where one wrong letter costs real time.

export const LEVELS = [
  { start: "CAT", target: "DOG", par: 3, name: "First Rung" },
  { start: "PIG", target: "HEN", par: 3, name: "Farmyard" },
  { start: "CUP", target: "DOG", par: 3, name: "Coffee Dog" },
  { start: "SUN", target: "ICE", par: 7, name: "Long Thaw" },
  { start: "GAME", target: "DATE", par: 2, name: "Date Night" },
  { start: "FISH", target: "CASH", par: 2, name: "Cash Catch" },
  { start: "BEAR", target: "DEEP", par: 3, name: "Deep Den" },
  { start: "FIRE", target: "CAGE", par: 3, name: "Caged Flame" },
  { start: "STONE", target: "STARE", par: 2, name: "Stone Gaze" },
  { start: "HEART", target: "BOARD", par: 3, name: "Heart Board" },
  { start: "PLANT", target: "PEACH", par: 4, name: "Orchard" },
  { start: "STONE", target: "SHAPE", par: 4, name: "Final Shape" },
];

export function starsFor(stepsUsed, par) {
  if (stepsUsed <= par) return 3;
  if (stepsUsed <= par + 2) return 2;
  return 1;
}
