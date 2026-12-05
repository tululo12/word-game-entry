// world.js — the whole game state and every rule that changes it.
// The renderer only reads this state; input only calls these functions.
// Screens: "cover" (title + how to play), "play", "complete" (level won),
// "over" (the tide won), "victory" (campaign finished).

import { LEVELS, starsFor } from "./levels.js";
import { judgeStep, hintStep, changedIndex } from "./ladder.js";
import { SCORE, tideSecondsForPar } from "./config.js";

export function createWorld() {
  return {
    screen: "cover",
    levelIndex: 0,
    score: 0,
    totalStars: 0,
    levelStars: [],      // stars earned on each finished ladder, by index
    ladder: [],          // words climbed so far, start word first
    typed: "",           // the word the player is composing
    feedback: "",        // last feedback line, shown big
    feedbackGood: true,
    feedbackAt: 0,
    streak: 0,           // consecutive legal rungs; rejections never break it
    stepsUsed: 0,
    hintsUsed: 0,
    tide: 0,             // 0..1, the level is lost at 1
    tideSeconds: 60,
    lastChanged: -1,     // tile index that changed on the last legal step
    lastGain: 0,         // points the last legal step paid, for the score pop
    gainAt: -10,         // world.now when that step landed
    hintWord: null,
    shake: 0,            // seconds of tile shake left after a bad move
    splash: 0,           // seconds of splash burst left after a good move
    levelResult: null,   // { stars, gained, timeLeft, stepsUsed } on complete
    now: 0,
  };
}

export function levelOf(world) {
  return LEVELS[world.levelIndex];
}

export function currentWord(world) {
  return world.ladder[world.ladder.length - 1];
}

export function startLevel(world, index) {
  const level = LEVELS[index];
  world.levelIndex = index;
  world.ladder = [level.start];
  world.typed = "";
  world.feedback = "CHANGE ONE LETTER OF " + level.start + " — REACH " + level.target;
  world.feedbackGood = true;
  world.streak = 0;
  world.stepsUsed = 0;
  world.hintsUsed = 0;
  world.tide = 0;
  world.tideSeconds = tideSecondsForPar(level.par);
  world.lastChanged = -1;
  world.lastGain = 0;
  world.gainAt = -10;
  world.hintWord = null;
  world.shake = 0;
  world.splash = 0;
  world.levelResult = null;
  world.screen = "play";
}

export function startCampaign(world) {
  world.score = 0;
  world.totalStars = 0;
  world.levelStars = [];
  startLevel(world, 0);
}

// One proposed step, judged by ladder.js. Legal steps climb the ladder and
// pay points. A rejected guess is not a step — like a word the dictionary
// does not know in Wordle, it never lands, so it costs a few points and a
// shake but the climb streak (consecutive legal rungs) survives it; the
// rising tide is the real price of guessing blindly. Only undo breaks a
// streak, because stepping back undoes a rung that was really climbed.
export function submitStep(world) {
  if (world.screen !== "play") return;
  const level = levelOf(world);
  const from = currentWord(world);
  const verdict = judgeStep(from, world.typed);
  world.feedback = verdict.reason;
  world.feedbackGood = verdict.ok;
  world.feedbackAt = world.now;
  if (!verdict.ok) {
    world.shake = 0.45;
    world.typed = "";
    world.score = Math.max(0, world.score - SCORE.invalidPenalty);
    return;
  }
  const next = world.typed.toUpperCase();
  world.lastChanged = changedIndex(from, next);
  world.ladder.push(next);
  world.typed = "";
  world.hintWord = null;
  world.stepsUsed++;
  world.streak++;
  world.splash = 0.5;
  // The step's pay, remembered with its moment: the renderer floats a
  // "+N" pop off the banked rung while the gain is fresh, so a legal
  // guess pays visibly — feedback for a climb, not only for a miss.
  // A rejection never touches this: the pop belongs to the last rung
  // that really landed.
  world.lastGain = SCORE.stepBase + SCORE.streakStep * (world.streak - 1);
  world.gainAt = world.now;
  world.score += world.lastGain;
  if (next === level.target) completeLevel(world);
}

function completeLevel(world) {
  const level = levelOf(world);
  const timeLeft = Math.max(0, Math.round(world.tideSeconds * (1 - world.tide)));
  const stars = starsFor(world.stepsUsed, level.par);
  const saved = Math.max(0, level.par - world.stepsUsed);
  const gained = SCORE.levelBase + timeLeft * SCORE.timeBonusPerSecond + saved * SCORE.underParBonus;
  world.score += gained;
  world.totalStars += stars;
  world.levelStars[world.levelIndex] = stars;
  world.levelResult = { stars, gained, timeLeft, stepsUsed: world.stepsUsed, par: level.par };
  world.feedback = "TARGET REACHED — " + level.target + " IN " + world.stepsUsed + " STEPS";
  world.feedbackGood = true;
  world.screen = world.levelIndex >= LEVELS.length - 1 ? "victory" : "complete";
}

export function useHint(world) {
  if (world.screen !== "play") return;
  const level = levelOf(world);
  const next = hintStep(currentWord(world), level.target);
  if (!next) return;
  world.hintWord = next;
  world.hintsUsed++;
  world.score = Math.max(0, world.score - SCORE.hintCost);
  const idx = changedIndex(currentWord(world), next);
  world.feedback = "HINT: CHANGE LETTER " + (idx + 1) + " TO " + next[idx] + "  (−" + SCORE.hintCost + ")";
  world.feedbackGood = true;
  world.feedbackAt = world.now;
}

export function undoStep(world) {
  if (world.screen !== "play") return;
  if (world.ladder.length <= 1) return;
  world.ladder.pop();
  world.stepsUsed = Math.max(0, world.stepsUsed - 1);
  world.typed = "";
  world.hintWord = null;
  world.streak = 0;
  world.lastChanged = -1;
  world.lastGain = 0;
  world.gainAt = -10;
  world.feedback = "STEPPED BACK TO " + currentWord(world);
  world.feedbackGood = true;
  world.feedbackAt = world.now;
}

export function typeLetter(world, ch) {
  if (world.screen !== "play") return;
  const level = levelOf(world);
  if (world.typed.length >= level.start.length) return;
  world.typed += ch.toUpperCase();
}

export function backspace(world) {
  if (world.screen !== "play") return;
  world.typed = world.typed.slice(0, -1);
}

export function nextLevel(world) {
  if (world.screen !== "complete") return;
  startLevel(world, world.levelIndex + 1);
}

export function retryLevel(world) {
  if (world.screen !== "over" && world.screen !== "play") return;
  startLevel(world, world.levelIndex);
}

export function updateWorld(world, dt) {
  world.now += dt;
  if (world.shake > 0) world.shake = Math.max(0, world.shake - dt);
  if (world.splash > 0) world.splash = Math.max(0, world.splash - dt);
  if (world.screen !== "play") return;
  world.tide += dt / world.tideSeconds;
  if (world.tide >= 1) {
    world.tide = 1;
    world.screen = "over";
    world.feedback = "THE TIDE TOOK THE LADDER AT " + currentWord(world);
    world.feedbackGood = false;
  }
}
