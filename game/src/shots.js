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
    // Level 7 mid-climb: two legal steps banked, one bad guess just judged,
    // so the frame shows the ladder, the streak and the feedback together.
    startCampaign(world);
    startLevel(world, 6); // BEAR -> DEEP
    world.score = 1240;
    climb(world, "DEAR");
    climb(world, "DEER");
    climb(world, "BEAR"); // real bad guess: 2 letters changed, judged on screen
    world.typed = "DEE"; // the player is already typing the next try
    world.tide = 0.42;
    world.now = 30;
    return world;
  }
  if (name === "complete") {
    startCampaign(world);
    startLevel(world, 10); // PLANT -> PEACH at par
    world.score = 5210;
    world.totalStars = 24;
    climb(world, "PLANE");
    climb(world, "PLACE");
    climb(world, "PEACE");
    world.tide = 0.35;
    climb(world, "PEACH");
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
