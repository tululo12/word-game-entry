// render.js — draws every screen from world state. Letters are the game, so
// tiles are huge, the feedback line is the biggest text after the title, and
// the tide is a water line the player can feel rising. The cover carries the
// full how-to-play panel beside a live ladder, exactly as a player sees it.

import { VIEW, COLORS, FONT } from "./config.js";
import { LEVELS, starsFor } from "./levels.js";
import { levelOf, currentWord } from "./world.js";
import { parFor } from "./ladder.js";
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

// A five-pointed star drawn as a path, so its size is exact at any scale:
// campaign pips are 32px across, the live HUD stars 44px.
function starPath(ctx, cx, cy, r) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.46;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = cx + Math.cos(a) * rad;
    const py = cy + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function measure(ctx, str, size, font = FONT.display) {
  ctx.font = "bold " + size + "px " + font;
  return ctx.measureText(str).width;
}

function drawTile(ctx, x, y, size, letter, opts = {}) {
  const shakeX = opts.shake ? Math.sin(opts.shake * 40) * 6 : 0;
  ctx.save();
  ctx.translate(shakeX, 0);
  roundRect(ctx, x, y, size, size, 10);
  ctx.fillStyle = opts.ghost ? COLORS.ghostFill : (opts.highlight ? COLORS.changed : COLORS.tile);
  ctx.fill();
  ctx.lineWidth = opts.ghost ? 3 : 4;
  ctx.strokeStyle = opts.ghost ? COLORS.ghostEdge : COLORS.tileEdge;
  if (opts.ghost) ctx.setLineDash([8, 6]);
  ctx.stroke();
  ctx.setLineDash([]);
  if (letter) {
    text(ctx, letter, x + size / 2, y + size / 2 + 2, size * 0.62, opts.ghost ? COLORS.ghostText : COLORS.tileText, "center", FONT.display);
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
  // Letter watermark grid: the lexicon the player climbs through, bright
  // enough to feel like a living lagoon of words behind the panels.
  ctx.font = "bold 26px " + FONT.display;
  ctx.fillStyle = "rgba(220,246,252,0.17)";
  ctx.textAlign = "center";
  const letters = "LEXICONLEAPWORDLADDER";
  let k = 0;
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 16; col++) {
      ctx.fillText(letters[k % letters.length], 40 + col * 80, 40 + row * 80);
      k++;
    }
  }
  // The tide: a wavy water line rising from the bottom of the screen. It is
  // present on the cover too, so the twist is visible before the first word.
  if (world.screen === "play" || world.screen === "over" || world.screen === "cover") {
    const tideLevel = world.screen === "cover" ? 0.16 : world.tide;
    const waterY = VIEW.height - tideLevel * (VIEW.height - 120);
    drawWater(ctx, world, waterY);
  }
}

function drawWater(ctx, world, waterY) {
  const g = ctx.createLinearGradient(0, waterY, 0, VIEW.height);
  g.addColorStop(0, COLORS.water);
  g.addColorStop(1, COLORS.waterDeep);
  ctx.beginPath();
  ctx.moveTo(0, VIEW.height);
  for (let x = 0; x <= VIEW.width; x += 16) {
    const wave = Math.sin(x / 55 + world.now * 3) * 5;
    ctx.lineTo(x, waterY + wave);
  }
  ctx.lineTo(VIEW.width, VIEW.height);
  ctx.closePath();
  ctx.fillStyle = g;
  ctx.fill();
  // Foam crest on the wave line, plus a second fainter crest below it.
  for (const [dy, alpha, lw] of [[0, 0.95, 4], [16, 0.45, 3]]) {
    ctx.beginPath();
    for (let x = 0; x <= VIEW.width; x += 16) {
      const wave = Math.sin(x / 55 + world.now * 3) * 5;
      if (x === 0) ctx.moveTo(x, waterY + wave + dy);
      else ctx.lineTo(x, waterY + wave + dy);
    }
    ctx.strokeStyle = COLORS.foam;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = lw;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
}

function drawTopBar(ctx, world) {
  const level = levelOf(world);
  roundRect(ctx, 0, 0, VIEW.width, 64, 0);
  ctx.fillStyle = "rgba(20,92,114,0.92)";
  ctx.fill();
  const scoreStr = "SCORE " + world.score.toLocaleString("en-US");
  text(ctx, scoreStr, 24, 33, 34, COLORS.gold, "left", FONT.display);
  // Campaign progress as twelve star pips beside the level count: gold
  // for ladders already climbed, white for the ladder underfoot, dim
  // outlines for the climb still ahead. Layout is measured, so a wide
  // score never collides with the pips or the streak.
  const levelStr = "LEVEL " + (world.levelIndex + 1) + "/" + LEVELS.length;
  let x = 24 + measure(ctx, scoreStr, 34) + 26;
  text(ctx, levelStr, x, 33, 26, COLORS.ink, "left", FONT.display);
  x += measure(ctx, levelStr, 26) + 22;
  const done = world.levelIndex + (world.screen === "complete" || world.screen === "victory" ? 1 : 0);
  for (let i = 0; i < LEVELS.length; i++) {
    const cx = x + 22 + i * 44;
    starPath(ctx, cx, 33, 21);
    if (i < done) {
      ctx.fillStyle = COLORS.gold;
      ctx.fill();
    } else if (i === done && world.screen === "play") {
      ctx.fillStyle = COLORS.pipCurrent;
      ctx.fill();
    } else {
      ctx.strokeStyle = COLORS.pipEmpty;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  }
  x += LEVELS.length * 44 + 18;
  const nameStr = level.name.toUpperCase();
  const streakStr = "STREAK ×" + world.streak;
  const streakLeft = 1256 - measure(ctx, streakStr, 28);
  if (x + measure(ctx, nameStr, 24) < streakLeft - 12) {
    text(ctx, nameStr, x, 33, 24, COLORS.dim, "left", FONT.display);
  }
  text(ctx, streakStr, 1256, 33, 28, world.streak >= 3 ? COLORS.changed : COLORS.dim, "right", FONT.display);
  // Tide gauge under the bar, with the countdown in a filled chip so the
  // twist reads at a glance.
  ctx.fillStyle = "rgba(255,255,255,0.16)";
  ctx.fillRect(0, 64, VIEW.width, 14);
  ctx.fillStyle = world.tide > 0.75 ? COLORS.tideDanger : COLORS.tide;
  ctx.fillRect(0, 64, VIEW.width * world.tide, 14);
  const secs = Math.max(0, Math.ceil(world.tideSeconds * (1 - world.tide)));
  roundRect(ctx, 1108, 84, 148, 38, 19);
  ctx.fillStyle = world.tide > 0.75 ? COLORS.pillBad : COLORS.chipAmber;
  ctx.fill();
  text(ctx, "TIDE " + secs + "s", 1182, 104, 26, "#123a44", "center", FONT.display);
}

function drawLadder(ctx, world) {
  const level = levelOf(world);
  const x = 56;
  const w = 300;
  roundRect(ctx, x, 110, w, 540, 14);
  ctx.fillStyle = "rgba(23,106,132,0.88)";
  ctx.fill();
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, "YOUR LADDER", x + w / 2, 136, 24, COLORS.ink, "center", FONT.display);
  // Tiles shrink for five-letter rungs so the YOU marker pill always fits
  // inside the panel without ever touching a glyph. The rungs sit 30px
  // right of panel centre, leaving a margin the pill can live in with
  // clear air between the pill and the panel border on every rung size.
  const gap = 6;
  const len = level.target.length;
  const tile = Math.min(44, Math.floor((w - 96 - (len - 1) * gap) / len));
  const total = len * tile + (len - 1) * gap;
  const rungX = x + w / 2 - total / 2 + 30;
  let tx = rungX;
  text(ctx, "TARGET", x + w / 2, 168, 20, COLORS.dim);
  for (let i = 0; i < len; i++) {
    drawTile(ctx, tx, 184, tile, level.target[i], { ghost: true });
    tx += tile + gap;
  }
  // Rungs climb upward: the start word sits at the bottom, the newest
  // rung on top of the stack, the target ghost above everything.
  const rungH = 58;
  const baseY = 594;
  const shown = world.ladder.slice(-8);
  for (let r = 0; r < shown.length; r++) {
    const word = shown[r];
    const y = baseY - r * rungH;
    const isCurrent = r === shown.length - 1;
    let rx = rungX;
    for (let i = 0; i < word.length; i++) {
      drawTile(ctx, rx, y, tile, word[i], {
        highlight: isCurrent && world.lastChanged === i,
      });
      rx += tile + gap;
    }
    if (isCurrent) {
      // YOU marker: a filled pill inside the panel's left margin, clear
      // of the border by a visible gap and clear of every glyph, with an
      // arrow pointing at the active rung. The pill hugs the rung when
      // the rung is narrow (three letters) and never crosses x + 14.
      const pillX = Math.max(x + 14, rungX - 68);
      roundRect(ctx, pillX, y + tile / 2 - 16, 52, 32, 16);
      ctx.fillStyle = COLORS.changed;
      ctx.fill();
      text(ctx, "YOU", pillX + 26, y + tile / 2 + 1, 19, COLORS.tileText, "center", FONT.display);
      text(ctx, "▶", pillX + 60, y + tile / 2 + 1, 18, COLORS.changed);
    }
    if (r > 0) {
      text(ctx, "│", x + w / 2 + 30, y + tile + 8, 20, COLORS.panelEdge);
    }
  }
  // The climb ahead: bright ghost rungs for the steps still owed against
  // par, then faint dashed slots up to the target, so the panel shows
  // the whole ladder instead of empty rows.
  const remaining = Math.max(0, level.par - world.stepsUsed);
  let slotY = baseY - shown.length * rungH;
  let slot = 0;
  while (slotY >= 240) {
    const owed = slot < remaining;
    let gx = rungX;
    ctx.save();
    if (!owed) ctx.globalAlpha = 0.55;
    for (let i = 0; i < len; i++) {
      drawTile(ctx, gx, slotY, tile, owed ? "?" : "", { ghost: true });
      gx += tile + gap;
    }
    ctx.restore();
    text(ctx, "│", x + w / 2 + 30, slotY + tile + 8, 20, COLORS.panelEdge);
    slotY -= rungH;
    slot++;
  }
}

function drawPlayField(ctx, world) {
  const level = levelOf(world);
  const cur = currentWord(world);
  text(ctx, "REACH", 820, 140, 24, COLORS.dim, "center", FONT.display);
  drawWordTiles(ctx, 820, 160, level.target, 72, { ghost: false });
  text(ctx, "YOU ARE AT", 820, 268, 22, COLORS.dim, "center", FONT.display);
  drawWordTiles(ctx, 820, 286, cur, 88, { highlightIndex: world.lastChanged });
  const typed = world.typed.padEnd(cur.length, "·");
  drawWordTiles(ctx, 820, 414, typed, 72, { shake: world.shake > 0 ? world.shake : 0 });
  // Hint bubble: when a hint is active it takes the prompt line's place
  // above the input tiles and names the exact letter to change.
  if (world.hintWord) {
    let hi = 0;
    while (hi < cur.length && world.hintWord[hi] === cur[hi]) hi++;
    const label = "HINT: LETTER " + (hi + 1) + " → " + world.hintWord[hi];
    roundRect(ctx, 820 - 190, 376, 380, 38, 19);
    ctx.fillStyle = COLORS.chipAmber;
    ctx.fill();
    text(ctx, label, 820, 396, 26, COLORS.tileText, "center", FONT.display);
    ctx.beginPath();
    ctx.moveTo(806, 414);
    ctx.lineTo(834, 414);
    ctx.lineTo(820, 426);
    ctx.closePath();
    ctx.fillStyle = COLORS.chipAmber;
    ctx.fill();
  } else {
    text(ctx, "TYPE THE NEXT WORD — CHANGE ONE LETTER", 820, 398, 26, COLORS.ink, "center", FONT.display);
  }
  // Feedback: a filled pill with white text, green for a climb, red for
  // a miss — the biggest line on the field after the tiles themselves.
  roundRect(ctx, 400, 498, 840, 58, 29);
  ctx.fillStyle = world.feedbackGood ? COLORS.pillGood : COLORS.pillBad;
  ctx.fill();
  text(ctx, world.feedback, 820, 528, 32, "#ffffff", "center", FONT.display);
  drawStepsLine(ctx, world);
  drawPad(ctx, world);
}

// The steps line carries the live stars: the stars this ladder can still
// earn if the player now climbs the shortest way home (steps used plus
// the proven distance left, judged against par). Three gold stars mean a
// par finish is still on; each wasted rung dims one.
function drawStepsLine(ctx, world) {
  const level = levelOf(world);
  const projected = world.stepsUsed + parFor(currentWord(world), level.target);
  const lit = starsFor(projected, level.par);
  const left = "STEPS " + world.stepsUsed + " / PAR " + level.par;
  const right = "HINTS " + world.hintsUsed + " · START " + level.start;
  const starSpan = 3 * 56;
  const total = measure(ctx, left, 26) + 18 + starSpan + 18 + measure(ctx, right, 26);
  // Centre on the field, but never slide under the tide chip (x ≥ 1108)
  // or over the ladder panel (x ≤ 356).
  let x = Math.max(368, Math.min(820 - total / 2, 1096 - total));
  text(ctx, left, x, 104, 26, COLORS.dim, "left", FONT.display);
  x += measure(ctx, left, 26) + 18;
  for (let i = 0; i < 3; i++) {
    starPath(ctx, x + 28 + i * 56, 102, 28);
    ctx.fillStyle = i < lit ? COLORS.gold : COLORS.starDim;
    ctx.fill();
  }
  x += starSpan + 18;
  text(ctx, right, x, 104, 26, COLORS.dim, "left", FONT.display);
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
      text(ctx, PAD_ROWS[r][c], x + PAD.w / 2, y + PAD.h / 2 + 1, 30, COLORS.ink, "center", FONT.display);
    }
  }
  for (const b of BUTTONS) {
    roundRect(ctx, b.x, b.y, b.w, b.h, 8);
    ctx.fillStyle = b.id === "enter" ? "#1d7a4f" : COLORS.panel;
    ctx.fill();
    ctx.strokeStyle = b.id === "enter" ? COLORS.good : COLORS.panelEdge;
    ctx.lineWidth = 2;
    ctx.stroke();
    if (b.sub) {
      // ENTER carries its verb on a second line so both words stay big.
      text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2 - 18, 30, COLORS.ink, "center", FONT.display);
      text(ctx, b.sub, b.x + b.w / 2, b.y + b.h / 2 + 18, 30, COLORS.ink, "center", FONT.display);
    } else {
      text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, 30, COLORS.ink, "center", FONT.display);
    }
  }
  text(ctx, "TYPE · ENTER CLIMBS · TAB HINT · ESC UNDO · F2 RESTART", 640, 700, 24, COLORS.dim, "center", FONT.display);
}

function drawCover(ctx, world) {
  text(ctx, "LEXICON LEAP", 640, 92, 104, COLORS.gold, "center", FONT.display);
  text(ctx, "CHANGE ONE LETTER. REACH THE TARGET. BEAT THE TIDE.", 640, 158, 34, COLORS.ink, "center", FONT.display);
  // How-to-play panel: rules, controls and the twist, on screen.
  roundRect(ctx, 56, 196, 560, 420, 16);
  ctx.fillStyle = COLORS.panelBright;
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
  // Live ladder demo on the right: the game itself, mid-climb, with the
  // tide visibly rising into the demo so the twist shows on the cover.
  roundRect(ctx, 656, 196, 568, 420, 16);
  ctx.fillStyle = COLORS.demoBright;
  ctx.fill();
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.save();
  roundRect(ctx, 656, 196, 568, 420, 16);
  ctx.clip();
  const demoWaterY = 512;
  const wg = ctx.createLinearGradient(0, demoWaterY, 0, 616);
  wg.addColorStop(0, COLORS.water);
  wg.addColorStop(1, COLORS.waterDeep);
  ctx.beginPath();
  ctx.moveTo(656, 616);
  for (let x = 656; x <= 1224; x += 16) {
    ctx.lineTo(x, demoWaterY + Math.sin(x / 55 + world.now * 3) * 5);
  }
  ctx.lineTo(1224, 616);
  ctx.closePath();
  ctx.fillStyle = wg;
  ctx.fill();
  ctx.beginPath();
  for (let x = 656; x <= 1224; x += 16) {
    const wy = demoWaterY + Math.sin(x / 55 + world.now * 3) * 5;
    if (x === 656) ctx.moveTo(x, wy);
    else ctx.lineTo(x, wy);
  }
  ctx.strokeStyle = COLORS.foam;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();
  text(ctx, "REACH  DOG", 940, 236, 30, COLORS.dim, "center", FONT.display);
  drawWordTiles(ctx, 940, 256, "DOG", 64, { ghost: true });
  drawWordTiles(ctx, 940, 348, "DOT", 76, { highlightIndex: 2 });
  text(ctx, "✓ ONE LETTER CHANGED — DOT COUNTS", 940, 452, 26, COLORS.good, "center", FONT.display);
  drawWordTiles(ctx, 940, 476, "COT", 56, {});
  text(ctx, "CAT → COT → DOT → DOG", 940, 556, 24, COLORS.ink, "center", FONT.display);
  text(ctx, "SCORE 1,240 · STREAK ×2", 940, 588, 20, COLORS.ink);
  // Tide urgency chip on the demo: the twist, named, with its countdown.
  roundRect(ctx, 1062, 210, 148, 38, 19);
  ctx.fillStyle = COLORS.chipAmber;
  ctx.fill();
  text(ctx, "TIDE 12s", 1136, 230, 26, COLORS.tileText, "center", FONT.display);
  // The call to play rides on a deep-lagoon pill so the green letters
  // keep a hard contrast edge against the foam crest crossing behind.
  roundRect(ctx, 640 - 356, 662 - 27, 712, 54, 27);
  ctx.fillStyle = COLORS.pressPill;
  ctx.fill();
  ctx.strokeStyle = COLORS.good;
  ctx.lineWidth = 2;
  ctx.stroke();
  const pulse = 0.85 + Math.sin(world.now * 3) * 0.15;
  ctx.save();
  ctx.globalAlpha = pulse;
  text(ctx, "PRESS ENTER OR CLICK TO PLAY", 640, 663, 36, COLORS.good, "center", FONT.display);
  ctx.restore();
}

function drawComplete(ctx, world) {
  drawLadder(ctx, world);
  const level = levelOf(world);
  const res = world.levelResult;
  roundRect(ctx, 440, 160, 760, 380, 18);
  ctx.fillStyle = COLORS.victoryPanel;
  ctx.fill();
  ctx.strokeStyle = COLORS.good;
  ctx.lineWidth = 4;
  ctx.stroke();
  text(ctx, "LADDER COMPLETE!", 820, 210, 52, COLORS.good, "center", FONT.display);
  text(ctx, level.start + " → " + level.target + " IN " + res.stepsUsed + " STEPS (PAR " + res.par + ")", 820, 256, 28, COLORS.ink, "center", FONT.display);
  const stars = "★".repeat(res.stars) + "☆".repeat(3 - res.stars);
  text(ctx, stars, 820, 318, 84, COLORS.gold, "center", FONT.display);
  text(ctx, "+" + res.gained.toLocaleString("en-US") + " PTS · " + res.timeLeft + "s OF TIDE TO SPARE", 820, 386, 28, COLORS.ink, "center", FONT.display);
  text(ctx, world.ladder.join(" → "), 820, 434, 26, COLORS.dim, "center", FONT.display);
  text(ctx, "SCORE " + world.score.toLocaleString("en-US") + " · STARS " + world.totalStars + " / 36", 820, 476, 24, COLORS.dim);
  text(ctx, "ENTER — NEXT LADDER", 820, 516, 32, COLORS.good, "center", FONT.display);
}

function drawOver(ctx, world) {
  drawLadder(ctx, world);
  const level = levelOf(world);
  roundRect(ctx, 440, 160, 760, 380, 18);
  ctx.fillStyle = "rgba(16,76,104,0.94)";
  ctx.fill();
  ctx.strokeStyle = COLORS.tideDanger;
  ctx.lineWidth = 4;
  ctx.stroke();
  text(ctx, "THE TIDE WINS", 820, 210, 56, COLORS.tideDanger, "center", FONT.display);
  text(ctx, "THE LADDER SANK AT " + currentWord(world), 820, 260, 30, COLORS.ink, "center", FONT.display);
  text(ctx, level.start + " → " + level.target + " NEEDED " + level.par + " STEPS", 820, 306, 26, COLORS.dim);
  text(ctx, world.ladder.join(" → ") + " → …", 820, 356, 26, COLORS.dim, "center", FONT.display);
  text(ctx, "SCORE " + world.score.toLocaleString("en-US") + " · STEPS " + world.stepsUsed, 820, 404, 26, COLORS.ink);
  text(ctx, "TAB SHOWS THE NEXT LETTER AS A HINT", 820, 450, 24, COLORS.changed);
  text(ctx, "ENTER — RETRY THIS LADDER", 820, 512, 32, COLORS.good, "center", FONT.display);
  // The flood itself: a translucent water sheet and its foam crest drawn
  // over the panels, so the loss reads as rising water, not a red wash.
  const waterY = VIEW.height - world.tide * (VIEW.height - 120);
  ctx.fillStyle = "rgba(69,200,242,0.20)";
  ctx.fillRect(0, waterY, VIEW.width, VIEW.height - waterY);
  ctx.beginPath();
  for (let x = 0; x <= VIEW.width; x += 16) {
    const wy = waterY + Math.sin(x / 55 + world.now * 3) * 5;
    if (x === 0) ctx.moveTo(x, wy);
    else ctx.lineTo(x, wy);
  }
  ctx.strokeStyle = COLORS.foam;
  ctx.lineWidth = 5;
  ctx.stroke();
}

// Celebration light for the victory screen: slow sunburst rays behind
// the panel and a fixed scatter of confetti inside it. Positions come
// from a sine hash of the piece index, so every frame — and every
// screenshot — is identical.
function drawRays(ctx, cx, cy) {
  ctx.save();
  for (let i = 0; i < 12; i++) {
    const a0 = (i * Math.PI) / 6;
    const a1 = a0 + Math.PI / 12;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a0) * 560, cy + Math.sin(a0) * 560);
    ctx.lineTo(cx + Math.cos(a1) * 560, cy + Math.sin(a1) * 560);
    ctx.closePath();
    ctx.fillStyle = i % 2 === 0 ? "rgba(255,243,214,0.17)" : "rgba(155,231,255,0.09)";
    ctx.fill();
  }
  ctx.restore();
}

function hash01(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function drawConfetti(ctx) {
  // Confetti frames the panel's words instead of landing on them: two
  // side columns plus a top and bottom band, never the text column.
  ctx.save();
  for (let i = 0; i < 160; i++) {
    const zone = i % 4;
    let px, py;
    if (zone === 0) { px = 456 + hash01(i * 3 + 1) * 74; py = 176 + hash01(i * 3 + 2) * 348; }
    else if (zone === 1) { px = 1110 + hash01(i * 3 + 1) * 74; py = 176 + hash01(i * 3 + 2) * 348; }
    else if (zone === 2) { px = 456 + hash01(i * 3 + 1) * 728; py = 170 + hash01(i * 3 + 2) * 10; }
    else { px = 456 + hash01(i * 3 + 1) * 728; py = 528 + hash01(i * 3 + 2) * 6; }
    const size = 11 + hash01(i * 3 + 3) * 12;
    const rot = hash01(i * 7 + 5) * Math.PI;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(rot);
    ctx.fillStyle = COLORS.confetti[i % COLORS.confetti.length];
    if (i % 6 === 0 && zone < 2) {
      starPath(ctx, 0, 0, size * 0.9);
      ctx.fill();
    } else {
      ctx.fillRect(-size / 2, -size / 4, size, size / 2);
    }
    ctx.restore();
  }
  ctx.restore();
}

function drawVictory(ctx, world) {
  drawRays(ctx, 820, 350);
  drawLadder(ctx, world);
  const res = world.levelResult;
  roundRect(ctx, 440, 160, 760, 380, 18);
  ctx.fillStyle = COLORS.victoryPanel;
  ctx.fill();
  // A soft lagoon glow at the panel's heart lifts the whole cell.
  ctx.save();
  roundRect(ctx, 440, 160, 760, 380, 18);
  ctx.clip();
  const glow = ctx.createRadialGradient(820, 330, 40, 820, 330, 420);
  glow.addColorStop(0, "rgba(170,228,248,0.38)");
  glow.addColorStop(1, "rgba(170,228,248,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(440, 160, 760, 380);
  drawConfetti(ctx);
  ctx.restore();
  roundRect(ctx, 440, 160, 760, 380, 18);
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 4;
  ctx.stroke();
  text(ctx, "LEXICON MASTER!", 820, 212, 56, COLORS.gold, "center", FONT.display);
  text(ctx, "ALL 12 LADDERS CLIMBED", 820, 256, 28, COLORS.ink, "center", FONT.display);
  // A gold rule under the subtitle: one bright stroke of ceremony.
  roundRect(ctx, 820 - 190, 274, 380, 6, 3);
  ctx.fillStyle = COLORS.gold;
  ctx.fill();
  const stars = "★".repeat(res.stars) + "☆".repeat(3 - res.stars);
  text(ctx, stars, 820, 320, 104, COLORS.gold, "center", FONT.display);
  text(ctx, "FINAL SCORE " + world.score.toLocaleString("en-US"), 820, 386, 36, COLORS.good, "center", FONT.display);
  text(ctx, "TOTAL STARS " + world.totalStars + " / 36", 820, 430, 32, COLORS.gold, "center", FONT.display);
  text(ctx, world.ladder.join(" → "), 820, 470, 26, COLORS.dim, "center", FONT.display);
  text(ctx, "ENTER — PLAY AGAIN", 820, 510, 32, COLORS.good, "center", FONT.display);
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
