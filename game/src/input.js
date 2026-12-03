// input.js — keyboard and mouse, one action per key so the controls fit on
// the cover: type the next word, ENTER climbs, TAB hints, ESC steps back,
// F2 restarts the level (letter keys always type letters). Mouse players
// click the letter pad and buttons; the pad layout lives here so render.js
// and hit-testing always agree.

import {
  startCampaign, submitStep, useHint, undoStep, typeLetter, backspace,
  nextLevel, retryLevel,
} from "./world.js";
import { soundStep, soundBad, soundHint, soundType } from "./audio.js";

// Keys are 40×36 so the 28px letters stay bold and tappable; the pad
// spans x 390–946, leaving the action buttons their own column.
export const PAD = { x: 390, y: 560, cols: 13, w: 40, h: 36, gap: 3 };
export const PAD_ROWS = ["ABCDEFGHIJKLM", "NOPQRSTUVWXYZ"];

export function padButtonAt(x, y) {
  for (let r = 0; r < PAD_ROWS.length; r++) {
    for (let c = 0; c < PAD_ROWS[r].length; c++) {
      const bx = PAD.x + c * (PAD.w + PAD.gap);
      const by = PAD.y + r * (PAD.h + PAD.gap);
      if (x >= bx && x <= bx + PAD.w && y >= by && y <= by + PAD.h) {
        return PAD_ROWS[r][c];
      }
    }
  }
  return null;
}

export const BUTTONS = [
  { id: "enter", label: "ENTER ↵", sub: "CLIMB", x: 954, y: 560, w: 162, h: 76 },
  { id: "hint", label: "HINT", x: 1124, y: 560, w: 118, h: 36 },
  { id: "undo", label: "UNDO", x: 1124, y: 600, w: 118, h: 36 },
];

export function buttonAt(x, y) {
  for (const b of BUTTONS) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b.id;
  }
  return null;
}

function climb(world) {
  const before = world.ladder.length;
  submitStep(world);
  if (world.ladder.length > before) soundStep(world.streak);
  else soundBad();
}

export function handleKey(world, key) {
  if (world.screen === "cover") {
    if (key === "Enter" || key === " ") startCampaign(world);
    return;
  }
  if (world.screen === "complete") {
    if (key === "Enter" || key === " ") nextLevel(world);
    return;
  }
  if (world.screen === "over") {
    if (key === "Enter" || key === "r" || key === "R") retryLevel(world);
    return;
  }
  if (world.screen === "victory") {
    if (key === "Enter" || key === "r" || key === "R") startCampaign(world);
    return;
  }
  if (key === "Enter") { climb(world); return; }
  if (key === "Backspace") { backspace(world); return; }
  // Hotkeys never steal a letter key: H, U and R are letters players type.
  if (key === "Tab") { useHint(world); soundHint(); return; }
  if (key === "Escape") { undoStep(world); return; }
  if (key === "F2") { retryLevel(world); return; }
  if (/^[a-zA-Z]$/.test(key)) { typeLetter(world, key); soundType(); }
}

export function handleClick(world, x, y) {
  if (world.screen === "cover") { startCampaign(world); return; }
  if (world.screen === "complete") { nextLevel(world); return; }
  if (world.screen === "over") { retryLevel(world); return; }
  if (world.screen === "victory") { startCampaign(world); return; }
  const letter = padButtonAt(x, y);
  if (letter) { typeLetter(world, letter); soundType(); return; }
  const btn = buttonAt(x, y);
  if (btn === "enter") climb(world);
  else if (btn === "hint") { useHint(world); soundHint(); }
  else if (btn === "undo") undoStep(world);
}
