// config.js — every number that tunes Lexicon Leap, in one place.
// The tide is the clock: it rises for the whole level, and a level is lost
// when it reaches the top. Longer ladders (higher par) earn a slower tide.

export const VIEW = { width: 1280, height: 720 };

export const SCORE = {
  stepBase: 40,        // points for one legal ladder step
  streakStep: 15,      // extra per step for each link in the current streak
  levelBase: 500,      // points for reaching the target word
  timeBonusPerSecond: 8,
  underParBonus: 120,  // per step saved against par
  hintCost: 75,
  invalidPenalty: 10,  // small cost so guessing blindly is never free
};

export function tideSecondsForPar(par) {
  return 45 + par * 12;
}

export const COLORS = {
  deep: "#062a33",
  deep2: "#0a3d4a",
  panel: "#0d4a5a",
  panelEdge: "#2b7f95",
  tile: "#f4ead2",
  tileEdge: "#c9a86a",
  tileText: "#123a44",
  changed: "#ffd166",
  good: "#7be495",
  bad: "#ff7b7b",
  tide: "#2ea8d8",
  tideDanger: "#ff5d5d",
  ink: "#eaf6f8",
  dim: "#9fc6cf",
  gold: "#ffd166",
};

export const FONT = {
  display: '"Arial Black", Arial, sans-serif',
  body: 'Arial, sans-serif',
};
