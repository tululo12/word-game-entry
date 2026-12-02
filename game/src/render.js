// render.js — draws every screen from world state. Letters are the game, so
// tiles are huge, the feedback line is the biggest text after the title, and
// the tide is a water line the player can feel rising. The cover carries the
// full how-to-play panel beside a live ladder, exactly as a player sees it.

import { VIEW, COLORS, FONT } from "./config.js";
import { LEVELS } from "./levels.js";
import { levelOf, currentWord } from "./world.js";
import { PAD, PAD_ROWS, BUTTONS } from "./input.js";

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align = "center", font = FONT.body, weight = "bold") {
  ctx.font = weight + " " + size + "px " + font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(str, x, y);
}

function drawTile(ctx, x, y, size, letter, opts = {}) {
  const shakeX = opts.shake ? Math.sin(opts.shake * 40) * 6 : 0;
  ctx.save();
  ctx.translate(shakeX, 0);
  roundRect(ctx, x, y, size, size, 10);
  ctx.fillStyle = opts.ghost ? "rgba(244,234,210,0.12)" : (opts.highlight ? COLORS.changed : COLORS.tile);
  ctx.fill();
  ctx.lineWidth = opts.ghost ? 3 : 4;
  ctx.strokeStyle = opts.ghost ? COLORS.panelEdge : COLORS.tileEdge;
  if (opts.ghost) ctx.setLineDash([8, 6]);
  ctx.stroke();
  ctx.setLineDash([]);
  if (letter) {
    text(ctx, letter, x + size / 2, y + size / 2 + 2, size * 0.62, opts.ghost ? COLORS.dim : COLORS.tileText, "center", FONT.display);
  }
  ctx.restore();
}

function drawWordTiles(ctx, cx, y, word, size, opts = {}) {
  const gap = 10;
  const total = word.length * size + (word.length - 1) * gap;
  let x = cx - total / 2;
  for (let i = 0; i < word.length; i++) {
    drawTile(ctx, x, y, size, word[i], {
      highlight: opts.highlightIndex === i,
      ghost: opts.ghost,
      shake: opts.shake,
    });
    x += size + gap;
  }
  return total;
}

function drawBackground(ctx, world) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  g.addColorStop(0, COLORS.deep2);
  g.addColorStop(1, COLORS.deep);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Faint letter watermark grid: the lexicon the player climbs through.
  ctx.font = "bold 26px " + FONT.display;
  ctx.fillStyle = "rgba(159,198,207,0.07)";
  ctx.textAlign = "center";
  const letters = "LEXICONLEAPWORDLADDER";
  let k = 0;
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 16; col++) {
      ctx.fillText(letters[k % letters.length], 40 + col * 80, 40 + row * 80);
      k++;
    }
  }
  // The tide: a wavy water line rising from the bottom of the screen.
  if (world.screen === "play" || world.screen === "over") {
    const waterY = VIEW.height - world.tide * (VIEW.height - 120);
    ctx.beginPath();
    ctx.moveTo(0, VIEW.height);
    for (let x = 0; x <= VIEW.width; x += 16) {
      const wave = Math.sin(x / 55 + world.now * 3) * 5;
      ctx.lineTo(x, waterY + wave);
    }
    ctx.lineTo(VIEW.width, VIEW.height);
    ctx.closePath();
    ctx.fillStyle = world.tide > 0.75 ? "rgba(255,93,93,0.35)" : "rgba(46,168,216,0.30)";
    ctx.fill();
  }
}

function drawTopBar(ctx, world) {
  const level = levelOf(world);
  roundRect(ctx, 0, 0, VIEW.width, 64, 0);
  ctx.fillStyle = "rgba(6,42,51,0.85)";
  ctx.fill();
  text(ctx, "SCORE " + world.score.toLocaleString("en-US"), 24, 33, 34, COLORS.gold, "left", FONT.display);
  text(ctx, "LEVEL " + (world.levelIndex + 1) + " / " + LEVELS.length + " · " + level.name.toUpperCase(), 640, 33, 26, COLORS.ink, "center", FONT.display);
  text(ctx, "STREAK ×" + world.streak, 1256, 33, 28, world.streak >= 3 ? COLORS.changed : COLORS.dim, "right", FONT.display);
  // Tide gauge under the bar.
  ctx.fillStyle = "rgba(255,255,255,0.12)";
  ctx.fillRect(0, 64, VIEW.width, 10);
  ctx.fillStyle = world.tide > 0.75 ? COLORS.tideDanger : COLORS.tide;
  ctx.fillRect(0, 64, VIEW.width * world.tide, 10);
  const secs = Math.max(0, Math.ceil(world.tideSeconds * (1 - world.tide)));
  text(ctx, "TIDE " + secs + "s", 1256, 92, 20, world.tide > 0.75 ? COLORS.tideDanger : COLORS.dim, "right");
}

function drawLadder(ctx, world) {
  const level = levelOf(world);
  const x = 56;
  const w = 300;
  roundRect(ctx, x, 110, w, 540, 14);
  ctx.fillStyle = "rgba(13,74,90,0.75)";
  ctx.fill();
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, "YOUR LADDER", x + w / 2, 136, 24, COLORS.ink, "center", FONT.display);
  // Target ghost at the top of the ladder.
  const tile = 44;
  const gap = 6;
  const total = level.target.length * tile + (level.target.length - 1) * gap;
  let tx = x + w / 2 - total / 2;
  text(ctx, "TARGET", x + w / 2, 168, 18, COLORS.dim);
  for (let i = 0; i < level.target.length; i++) {
    drawTile(ctx, tx, 184, tile, level.target[i], { ghost: true });
    tx += tile + gap;
  }
  // Rungs from the newest at top to the start word at the bottom.
  const rungH = 58;
  const baseY = 594;
  const shown = world.ladder.slice(-8);
  for (let r = 0; r < shown.length; r++) {
    const word = shown[shown.length - 1 - r];
    const y = baseY - r * rungH;
    const isCurrent = r === 0;
    let rx = x + w / 2 - total / 2;
    for (let i = 0; i < word.length; i++) {
      drawTile(ctx, rx, y, tile, word[i], {
        highlight: isCurrent && world.lastChanged === i,
      });
      rx += tile + gap;
    }
    if (isCurrent) text(ctx, "◀ YOU", x + w - 38, y + tile / 2, 17, COLORS.changed);
    if (r < shown.length - 1) {
      text(ctx, "│", x + w / 2, y - 8, 20, COLORS.panelEdge);
    }
  }
}

function drawPlayField(ctx, world) {
  const level = levelOf(world);
  const cur = currentWord(world);
  text(ctx, "REACH", 820, 140, 24, COLORS.dim, "center", FONT.display);
  drawWordTiles(ctx, 820, 160, level.target, 72, { ghost: false });
  text(ctx, "YOU ARE AT", 820, 268, 22, COLORS.dim, "center", FONT.display);
  drawWordTiles(ctx, 820, 286, cur, 88, { highlightIndex: world.lastChanged });
  text(ctx, "TYPE THE NEXT WORD — CHANGE ONE LETTER", 820, 398, 24, COLORS.ink, "center", FONT.display);
  const typed = world.typed.padEnd(cur.length, "·");
  drawWordTiles(ctx, 820, 414, typed, 72, { shake: world.shake > 0 ? world.shake : 0 });
  // Feedback: the biggest line on the field, green for a climb, red for a miss.
  const fbColor = world.feedbackGood ? COLORS.good : COLORS.bad;
  roundRect(ctx, 400, 500, 840, 52, 10);
  ctx.fillStyle = "rgba(6,42,51,0.88)";
  ctx.fill();
  ctx.strokeStyle = fbColor;
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, world.feedback, 820, 527, 30, fbColor, "center", FONT.display);
  text(ctx, "STEPS " + world.stepsUsed + " / PAR " + level.par + " · HINTS " + world.hintsUsed + " · START " + level.start, 820, 140 - 34, 20, COLORS.dim);
  drawPad(ctx, world);
}

function drawPad(ctx, world) {
  for (let r = 0; r < PAD_ROWS.length; r++) {
    for (let c = 0; c < PAD_ROWS[r].length; c++) {
      const x = PAD.x + c * (PAD.w + PAD.gap);
      const y = PAD.y + r * (PAD.h + PAD.gap);
      roundRect(ctx, x, y, PAD.w, PAD.h, 6);
      ctx.fillStyle = COLORS.panel;
      ctx.fill();
      ctx.strokeStyle = COLORS.panelEdge;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      text(ctx, PAD_ROWS[r][c], x + PAD.w / 2, y + PAD.h / 2 + 1, 20, COLORS.ink, "center", FONT.display);
    }
  }
  for (const b of BUTTONS) {
    roundRect(ctx, b.x, b.y, b.w, b.h, 8);
    ctx.fillStyle = b.id === "enter" ? "#1d7a4f" : COLORS.panel;
    ctx.fill();
    ctx.strokeStyle = b.id === "enter" ? COLORS.good : COLORS.panelEdge;
    ctx.lineWidth = 2;
    ctx.stroke();
    text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, b.id === "enter" ? 20 : 19, COLORS.ink, "center", FONT.display);
  }
  text(ctx, "TYPE · ENTER CLIMBS · TAB HINT · ESC UNDO · F2 RESTART", 640, 700, 18, COLORS.dim);
}

function drawCover(ctx, world) {
  text(ctx, "LEXICON LEAP", 640, 92, 104, COLORS.gold, "center", FONT.display);
  text(ctx, "CHANGE ONE LETTER. REACH THE TARGET. BEAT THE TIDE.", 640, 158, 34, COLORS.ink, "center", FONT.display);
  // How-to-play panel: rules, controls and the twist, on screen.
  roundRect(ctx, 56, 196, 560, 420, 16);
  ctx.fillStyle = "rgba(13,74,90,0.88)";
  ctx.fill();
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, "HOW TO PLAY", 336, 232, 36, COLORS.changed, "center", FONT.display);
  const lines = [
    ["1 · TYPE A WORD", "that changes exactly ONE letter"],
    ["2 · IT MUST BE REAL", "every rung is a dictionary word"],
    ["3 · CLIMB THE LADDER", "CAT → COT → DOT → DOG"],
    ["4 · BEAT THE TIDE", "reach the target before it fills"],
  ];
  lines.forEach((pair, i) => {
    const y = 288 + i * 62;
    text(ctx, pair[0], 88, y, 28, COLORS.ink, "left", FONT.display);
    text(ctx, pair[1], 88, y + 28, 21, COLORS.dim, "left");
  });
  text(ctx, "ENTER climb · TAB hint · ESC undo · F2 restart · click the pad", 336, 552, 20, COLORS.dim);
  text(ctx, "12 LADDERS · 3 → 4 → 5 LETTERS · STARS FOR FEW STEPS", 336, 584, 20, COLORS.dim);
  // Live ladder demo on the right: the game itself, mid-climb.
  roundRect(ctx, 656, 196, 568, 420, 16);
  ctx.fillStyle = "rgba(6,42,51,0.7)";
  ctx.fill();
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, "REACH  DOG", 940, 236, 30, COLORS.dim, "center", FONT.display);
  drawWordTiles(ctx, 940, 256, "DOG", 64, { ghost: true });
  drawWordTiles(ctx, 940, 348, "DOT", 76, { highlightIndex: 2 });
  text(ctx, "✓ ONE LETTER CHANGED — DOT COUNTS", 940, 452, 26, COLORS.good, "center", FONT.display);
  drawWordTiles(ctx, 940, 476, "COT", 56, {});
  text(ctx, "CAT → COT → DOT → DOG", 940, 556, 24, COLORS.dim);
  text(ctx, "SCORE 1,240 · STREAK ×2 · TIDE 48s", 940, 588, 20, COLORS.dim);
  const pulse = 0.75 + Math.sin(world.now * 3) * 0.25;
  ctx.save();
  ctx.globalAlpha = pulse;
  text(ctx, "PRESS ENTER OR CLICK TO PLAY", 640, 662, 36, COLORS.good, "center", FONT.display);
  ctx.restore();
}

function drawComplete(ctx, world) {
  drawLadder(ctx, world);
  const level = levelOf(world);
  const res = world.levelResult;
  roundRect(ctx, 420, 150, 800, 420, 18);
  ctx.fillStyle = "rgba(6,42,51,0.94)";
  ctx.fill();
  ctx.strokeStyle = COLORS.good;
  ctx.lineWidth = 4;
  ctx.stroke();
  text(ctx, "LADDER COMPLETE!", 820, 206, 52, COLORS.good, "center", FONT.display);
  text(ctx, level.start + " → " + level.target + " IN " + res.stepsUsed + " STEPS (PAR " + res.par + ")", 820, 256, 28, COLORS.ink, "center", FONT.display);
  const stars = "★".repeat(res.stars) + "☆".repeat(3 - res.stars);
  text(ctx, stars, 820, 318, 84, COLORS.gold, "center", FONT.display);
  text(ctx, "+" + res.gained.toLocaleString("en-US") + " PTS · " + res.timeLeft + "s OF TIDE TO SPARE", 820, 386, 28, COLORS.ink, "center", FONT.display);
  text(ctx, world.ladder.join(" → "), 820, 434, 26, COLORS.dim, "center", FONT.display);
  text(ctx, "SCORE " + world.score.toLocaleString("en-US") + " · STARS " + world.totalStars + " / 36", 820, 478, 24, COLORS.dim);
  text(ctx, "ENTER — NEXT LADDER", 820, 526, 32, COLORS.good, "center", FONT.display);
}

function drawOver(ctx, world) {
  drawLadder(ctx, world);
  const level = levelOf(world);
  roundRect(ctx, 420, 150, 800, 420, 18);
  ctx.fillStyle = "rgba(40,8,12,0.92)";
  ctx.fill();
  ctx.strokeStyle = COLORS.tideDanger;
  ctx.lineWidth = 4;
  ctx.stroke();
  text(ctx, "THE TIDE WINS", 820, 206, 56, COLORS.tideDanger, "center", FONT.display);
  text(ctx, "THE LADDER SANK AT " + currentWord(world), 820, 260, 30, COLORS.ink, "center", FONT.display);
  text(ctx, level.start + " → " + level.target + " NEEDED " + level.par + " STEPS", 820, 306, 26, COLORS.dim);
  text(ctx, world.ladder.join(" → ") + " → …", 820, 356, 26, COLORS.dim, "center", FONT.display);
  text(ctx, "SCORE " + world.score.toLocaleString("en-US") + " · STEPS " + world.stepsUsed, 820, 404, 26, COLORS.ink);
  text(ctx, "TAB SHOWS THE NEXT LETTER AS A HINT", 820, 450, 24, COLORS.changed);
  text(ctx, "ENTER — RETRY THIS LADDER", 820, 516, 32, COLORS.good, "center", FONT.display);
}

function drawVictory(ctx, world) {
  const res = world.levelResult;
  text(ctx, "LEXICON MASTER!", 640, 150, 84, COLORS.gold, "center", FONT.display);
  text(ctx, "ALL 12 LADDERS CLIMBED", 640, 214, 36, COLORS.ink, "center", FONT.display);
  const stars = "★".repeat(res.stars) + "☆".repeat(3 - res.stars);
  text(ctx, stars, 640, 290, 84, COLORS.gold, "center", FONT.display);
  text(ctx, "FINAL SCORE " + world.score.toLocaleString("en-US"), 640, 372, 44, COLORS.good, "center", FONT.display);
  text(ctx, "TOTAL STARS " + world.totalStars + " / 36", 640, 424, 32, COLORS.ink, "center", FONT.display);
  text(ctx, world.ladder.join(" → "), 640, 478, 28, COLORS.dim, "center", FONT.display);
  text(ctx, "ENTER — PLAY AGAIN", 640, 556, 36, COLORS.good, "center", FONT.display);
}

export function render(ctx, world) {
  drawBackground(ctx, world);
  if (world.screen === "cover") {
    drawCover(ctx, world);
    return;
  }
  drawTopBar(ctx, world);
  if (world.screen === "play") {
    drawLadder(ctx, world);
    drawPlayField(ctx, world);
  } else if (world.screen === "complete") {
    drawComplete(ctx, world);
  } else if (world.screen === "over") {
    drawOver(ctx, world);
  } else if (world.screen === "victory") {
    drawVictory(ctx, world);
  }
}
