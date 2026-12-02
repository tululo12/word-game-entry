// main.js — boots Lexicon Leap: canvas, fixed-step loop, input wiring and
// the ?shot= staging used for the entry screenshots. The game runs offline
// from plain files; window.__lexicon exposes state for the playtest driver.

import { VIEW } from "./config.js";
import { createWorld, updateWorld } from "./world.js";
import { render } from "./render.js";
import { handleKey, handleClick } from "./input.js";
import { shotWorld } from "./shots.js";
import { soundWin, soundLose } from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const params = new URLSearchParams(location.search);
const shotName = params.get("shot");
let world = shotName ? shotWorld(shotName) : createWorld();
let lastScreen = world.screen;

const status = document.getElementById("status");
function announce() {
  if (status) status.textContent = world.feedback || "Lexicon Leap";
}

window.addEventListener("keydown", (event) => {
  if (event.key === " " || event.key === "Tab" || event.key === "F2" || event.key.startsWith("Arrow")) event.preventDefault();
  handleKey(world, event.key);
  announce();
});

canvas.addEventListener("pointerdown", (event) => {
  const rect = canvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) * (VIEW.width / rect.width);
  const y = (event.clientY - rect.top) * (VIEW.height / rect.height);
  handleClick(world, x, y);
  announce();
});

let last = performance.now();
function frame(nowMs) {
  const dt = Math.min(0.05, (nowMs - last) / 1000);
  last = nowMs;
  if (!shotName) updateWorld(world, dt);
  if (world.screen !== lastScreen) {
    if (world.screen === "complete" || world.screen === "victory") soundWin();
    if (world.screen === "over") soundLose();
    lastScreen = world.screen;
    announce();
  }
  render(ctx, world);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Playtest hook: lets the automated driver read state and send real keys.
window.__lexicon = {
  get world() { return world; },
  key(k) { handleKey(world, k); },
  click(x, y) { handleClick(world, x, y); },
  tick(dt) { updateWorld(world, dt); render(ctx, world); },
};
