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
    // Level 7 mid-climb, staged coherently: a two-letter miss judged
    // first, then two legal steps banked (streak ×2), a hint called, and
    // the next try "BEEP" fully typed — every element on screen agrees.
    startCampaign(world);
    startLevel(world, 6); // BEAR -> DEEP
    world.score = 1240;
    climb(world, "BEEP"); // real bad guess: 2 letters changed, judged
    climb(world, "DEAR");
    climb(world, "DEER");
    useHint(world); // HINT: CHANGE LETTER 4 TO P
    world.typed = "BEEP"; // the player's next try, typed in full
    world.tide = 0.42;
    world.now = 30;
    return world;
  }
  if (name === "complete") {
    // The campaign's final ladder, climbed at par: the shot shows the
    // LEXICON MASTER victory, all 36 stars, not just one level's end.
    startCampaign(world);
    startLevel(world, 11); // STONE -> SHAPE at par
    world.score = 15302;
    world.totalStars = 33;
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
