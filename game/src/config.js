// config.js — every number that tunes Lexicon Leap, in one place.
// The tide is the clock: it rises for the whole level, and a level is lost
// when it reaches the top. Longer ladders (higher par) earn a slower tide.
// The palette is a bright lagoon teal: the world stays luminous so the
// cream tiles, the cyan water and the feedback pills read at a glance.

export const VIEW = { width: 1280, height: 720 };

export const SCORE = {
  stepBase: 40,        // points for one legal ladder step
  streakStep: 15,      // extra per step for each link in the current streak
  levelBase: 500,      // points for reaching the target word
  timeBonusPerSecond: 8,
  underParBonus: 120,  // per step saved against par
  hintCost: 75,
  invalidPenalty: 10,  // small cost so guessing blindly is never free;
                       // the streak survives a rejection — the tide is
                       // the real price of a wasted guess
};

export function tideSecondsForPar(par) {
  return 45 + par * 12;
}

export const COLORS = {
  deep: "#0e5064",
  deep2: "#1b7a99",
  panel: "#176a84",
  panelEdge: "#5fbcd4",
  tile: "#f4ead2",
  tileEdge: "#c9a86a",
  tileText: "#123a44",
  changed: "#ffd166",
  good: "#7be495",
  bad: "#ff7b7b",
  tide: "#45c8f2",
  tideDanger: "#ff5d5d",
  ink: "#f2fbfd",
  dim: "#c9e9f1",
  gold: "#ffd166",
  ghostFill: "rgba(168,220,236,0.62)",
  ghostEdge: "#d8f4fc",
  ghostText: "#0f4a5e",
  // The next-rung preview: a warm cream tile row, dashed like a rung
  // being composed, so the climb ahead reads as a real rung in
  // progress — never as placeholder question marks.
  previewFill: "#f7efdb",
  previewEdge: "#e8d9ae",
  water: "rgba(69,200,242,0.55)",
  waterDeep: "rgba(35,150,205,0.62)",
  foam: "#eafcff",
  pillGood: "#177a4c",
  pillBad: "#b03030",
  chipAmber: "#e8a13a",
  // Campaign pips + live stars: gold earned, pale current, dim unearned.
  // The dim star stays luminous (lum ~121) so unearned never reads as a
  // dark hole in the HUD; gold sits ~90 lum above it.
  pipCurrent: "#ffffff",
  pipEmpty: "#4aa3bd",
  starDim: "#35788f",
  panelBright: "rgba(30,118,145,0.92)",
  // Depth panel (dictionary + campaign map): a brighter lagoon slab
  // than the ladder panel, so the right side of the play field carries
  // evidence instead of flat water.
  depthTop: "#2f97b5",
  depthBottom: "#1a6d89",
  demoBright: "rgba(20,94,116,0.88)",
  victoryPanel: "rgba(28,120,148,0.96)",
  pressPill: "rgba(16,72,92,0.85)",
  confetti: ["#ffd166", "#fff3d6", "#7be495", "#9be7ff", "#ffb3c8"],
};

export const FONT = {
  display: '"Arial Black", Arial, sans-serif',
  body: 'Arial, sans-serif',
};
