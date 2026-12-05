// shots.js — deterministic screenshot staging. Each ?shot= state is built by
// playing real moves through world.js (never by faking pixels), then the
// tide is parked at a fixed height so the frame is identical every run.

import { createWorld, startCampaign, startLevel, submitStep, useHint } from "./world.js";

function climb(world, word) {
  world.typed = word;
  submitStep(world);
}

export function shotWorld(name) {
  const world = createWorld();
  if (name === "cover") {
    world.now = 1.2;
    return world;
  }
  if (name === "play") {
    // The final ladder, one rung from the top: three legal steps banked
    // (streak ×3 at step 3 of par 4), a hint called, then a one-letter
    // try the dictionary rejects — the red ✗ banner is the last word on
    // screen, the hint bubble still points at P, and the player is
    // retyping the rejected word in full. A rejected guess is not a
    // step, so the streak holds — and the "+70" pop from the SHARE rung
    // is still floating beside it: the same frame proves feedback for
    // a climb and for a miss. The tide is parked at 14 seconds left,
    // its foam crest just under the typed row: a five-letter climb at
    // the moment of maximum tension, not a quiet mid-level pause.
    startCampaign(world);
    startLevel(world, 11); // STONE -> SHAPE, par 4
    world.score = 14850;
    world.totalStars = 33;
    world.levelStars = [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3];
    climb(world, "STORE");
    climb(world, "SHORE");
    world.now = 27.6; // SHARE lands here; its gain pop is 1.8s old at the shot
    climb(world, "SHARE");
    useHint(world); // HINT: CHANGE LETTER 4 TO P
    climb(world, "SHAFE"); // real rejection: one letter changed, not a word
    world.typed = "SHAFE"; // the rejected try, typed again in full
    world.tide = 0.86; // 14s of tide left, crest under the typed row
    world.now = 29.4;
    return world;
  }
  if (name === "complete") {
    // The campaign's final ladder, climbed at par: the shot shows the
    // LEXICON MASTER victory, all 36 stars and twelve gold pips, not
    // just one level's end.
    startCampaign(world);
    startLevel(world, 11); // STONE -> SHAPE at par
    world.score = 15302;
    world.totalStars = 33;
    world.levelStars = [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3];
    climb(world, "STORE");
    climb(world, "STARE");
    climb(world, "SHARE");
    world.tide = 0.35;
    climb(world, "SHAPE");
    world.now = 40;
    return world;
  }
  if (name === "over") {
    startCampaign(world);
    startLevel(world, 3); // SUN -> ICE, the long thaw
    world.score = 1980;
    climb(world, "SON");
    climb(world, "ION");
    useHint(world);
    world.tide = 1;
    world.screen = "over";
    world.feedback = "THE TIDE TOOK THE LADDER AT ION";
    world.feedbackGood = false;
    world.now = 90;
    return world;
  }
  return world;
}

export const SHOT_NAMES = ["cover", "play", "complete", "over"];
