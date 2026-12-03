// ladder.js — the word-ladder rules and the solver that keeps them honest.
// A legal step changes exactly one letter and lands on a real dictionary word.
// solveLadder runs breadth-first search over the dictionary graph, so par (the
// fewest possible steps) and every hint come from a proven shortest path.
// Every verdict is named in plain words (✓ counts, ✗ and why), so a player
// who is refused always learns which rule refused them.

import { WORD_SETS } from "./dictionary.js";

export function letterDiff(a, b) {
  if (a.length !== b.length) return Infinity;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) diff++;
  }
  return diff;
}

export function changedIndex(a, b) {
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return i;
  }
  return -1;
}

// Judge one proposed step. Returns { ok, reason } where reason is the exact
// feedback line the player reads, so the game never hides why a move failed.
// Rejections carry a ✗ so the verdict reads before the words do; a legal
// step earns a ✓. A rejected guess is not a step: it never reaches the
// ladder, so the climb streak survives it (world.js keeps the streak).
export function judgeStep(from, to) {
  const next = String(to).toUpperCase();
  if (next.length !== from.length) {
    return { ok: false, reason: "✗ WRONG LENGTH — USE " + from.length + " LETTERS" };
  }
  if (next === from) {
    return { ok: false, reason: "✗ SAME WORD — CHANGE ONE LETTER" };
  }
  const diff = letterDiff(from, next);
  if (diff > 1) {
    return { ok: false, reason: "✗ " + diff + " LETTERS CHANGED — CHANGE JUST ONE" };
  }
  const set = WORD_SETS[from.length];
  if (!set || !set.has(next)) {
    return { ok: false, reason: "✗ " + next + " IS NOT IN THE DICTIONARY" };
  }
  return { ok: true, reason: "✓ ONE LETTER CHANGED — " + next + " COUNTS" };
}

function neighbours(word, set) {
  const out = [];
  for (let i = 0; i < word.length; i++) {
    for (let c = 65; c <= 90; c++) {
      const ch = String.fromCharCode(c);
      if (ch === word[i]) continue;
      const cand = word.slice(0, i) + ch + word.slice(i + 1);
      if (set.has(cand)) out.push(cand);
    }
  }
  return out;
}

// Shortest ladder from start to target, or null when the dictionary graph
// cannot connect them. The returned path includes both ends.
export function solveLadder(start, target) {
  const set = WORD_SETS[start.length];
  if (!set || !set.has(start) || !set.has(target)) return null;
  if (start === target) return [start];
  const prev = new Map([[start, null]]);
  const queue = [start];
  while (queue.length > 0) {
    const cur = queue.shift();
    for (const next of neighbours(cur, set)) {
      if (prev.has(next)) continue;
      prev.set(next, cur);
      if (next === target) {
        const path = [target];
        let node = cur;
        while (node !== null) {
          path.unshift(node);
          node = prev.get(node);
        }
        return path;
      }
      queue.push(next);
    }
  }
  return null;
}

export function parFor(start, target) {
  const path = solveLadder(start, target);
  return path ? path.length - 1 : Infinity;
}

// The next word on a shortest path from `from` to `target` (the hint).
export function hintStep(from, target) {
  const path = solveLadder(from, target);
  return path && path.length > 1 ? path[1] : null;
}
