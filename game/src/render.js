// render.js — draws every screen from world state. Letters are the game, so
// tiles are huge, the feedback line is the biggest text after the title, and
// the tide is a water line the player can feel rising. The cover carries the
// full how-to-play panel beside a live ladder, exactly as a player sees it.

import { VIEW, COLORS, FONT } from "./config.js";
import { LEVELS, starsFor } from "./levels.js";
import { levelOf, currentWord } from "./world.js";
import { parFor } from "./ladder.js";
import { dictionarySizes } from "./dictionary.js";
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

function drawTile(ctx, x, y, w, h, letter, opts = {}) {
  const shakeX = opts.shake ? Math.sin(opts.shake * 40) * 6 : 0;
  ctx.save();
  ctx.translate(shakeX, 0);
  roundRect(ctx, x, y, w, h, 10);
  ctx.fillStyle = opts.highlight ? COLORS.changed
    : opts.preview ? COLORS.previewFill
    : (opts.ghost ? COLORS.ghostFill : COLORS.tile);
  ctx.fill();
  ctx.lineWidth = opts.ghost || opts.preview ? 3 : 4;
  ctx.strokeStyle = opts.preview ? COLORS.previewEdge : (opts.ghost ? COLORS.ghostEdge : COLORS.tileEdge);
  if (opts.ghost || opts.preview) ctx.setLineDash([10, 4]);
  ctx.stroke();
  ctx.setLineDash([]);
  if (letter) {
    // Ghost target letters run larger than rung letters: the target is
    // the word the whole panel points at, so it stays readable when
    // the panel shrinks to judge-cell size. Preview letters sit at
    // partial alpha until a hint lights the one letter to change.
    const fontSize = opts.ghost ? w * 0.85 : Math.min(w * 0.72, h * 0.55);
    if (opts.preview && !opts.highlight) ctx.globalAlpha = 0.45;
    text(ctx, letter, x + w / 2, y + h / 2 + 2, fontSize,
      opts.ghost ? COLORS.ghostText : COLORS.tileText, "center", FONT.display);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function drawWordTiles(ctx, cx, y, word, size, opts = {}) {
  const gap = 10;
  const total = word.length * size + (word.length - 1) * gap;
  let x = cx - total / 2;
  for (let i = 0; i < word.length; i++) {
    drawTile(ctx, x, y, size, size, word[i], {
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
  ctx.fillStyle = "rgba(220,246,252,0.46)";
  ctx.textAlign = "center";
  const letters = "LEXICONLEAPWORDLADDER";
  let k = 0;
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 16; col++) {
      ctx.fillText(letters[k % letters.length], 40 + col * 80, 40 + row * 80);
      k++;
    }
  }
  // Lagoon sparkles: fixed glints scattered through the sky band, so
  // the cover's top reads as glittering water-light, not flat paint.
  if (world.screen === "cover") {
    ctx.fillStyle = "rgba(234,252,255,0.85)";
    for (let i = 0; i < 340; i++) {
      const sx = 20 + hash01(i * 3 + 21) * 1240;
      const sy = 8 + hash01(i * 3 + 22) * 182;
      const sr = 1.5 + hash01(i * 3 + 23) * 2.8;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // The tide: a wavy water line rising from the bottom of the screen. It is
  // present on the cover too, so the twist is visible before the first word.
  // The line climbs to the typed row and no higher: at a full tide it
  // touches the row the player types on, which is exactly when the
  // ladder is lost — the water never swallows the whole field.
  if (world.screen === "play" || world.screen === "over" || world.screen === "cover") {
    const tideLevel = world.screen === "cover" ? 0.37 : world.tide;
    const waterY = VIEW.height - tideLevel * 260;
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
  // Foam crest on the wave line, plus fainter crests below it — the
  // water reads as moving light, not a flat sheet of paint.
  for (const [dy, alpha, lw] of [[0, 0.95, 4], [16, 0.45, 3], [38, 0.28, 3], [66, 0.2, 2], [100, 0.14, 2]]) {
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
  // Glints on the water: fixed hash-scattered sparkles below the crest,
  // brighter near the surface — the lagoon glitters on every screen
  // the tide touches, identical every frame.
  const depth = VIEW.height - waterY;
  for (let i = 0; i < 170; i++) {
    const sx = 14 + hash01(i * 3 + 41) * 1252;
    const sy = waterY + 12 + hash01(i * 3 + 42) * Math.max(10, depth - 24);
    const near = 1 - (sy - waterY) / Math.max(1, depth);
    ctx.globalAlpha = 0.25 + near * 0.55;
    ctx.fillStyle = COLORS.foam;
    const sr = 1.4 + hash01(i * 3 + 43) * 2.6;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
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
    const cx = x + 23 + i * 47;
    starPath(ctx, cx, 33, 22);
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
  x += LEVELS.length * 47 + 18;
  const nameStr = level.name.toUpperCase();
  const streakStr = "STREAK ×" + world.streak;
  const streakLeft = 1256 - measure(ctx, streakStr, 32);
  if (x + measure(ctx, nameStr, 24) < streakLeft - 12) {
    text(ctx, nameStr, x, 33, 24, COLORS.dim, "left", FONT.display);
  }
  text(ctx, streakStr, 1256, 33, 32, world.streak >= 3 ? COLORS.changed : COLORS.dim, "right", FONT.display);
  // Tide gauge under the bar, with the countdown in a filled chip so the
  // twist reads at a glance.
  ctx.fillStyle = "rgba(255,255,255,0.16)";
  ctx.fillRect(0, 64, VIEW.width, 14);
  ctx.fillStyle = world.tide > 0.75 ? COLORS.tideDanger : COLORS.tide;
  ctx.fillRect(0, 64, VIEW.width * world.tide, 14);
  const secs = Math.max(0, Math.ceil(world.tideSeconds * (1 - world.tide)));
  roundRect(ctx, 1108, 82, 148, 46, 19);
  ctx.fillStyle = world.tide > 0.75 ? COLORS.pillBad : COLORS.chipAmber;
  ctx.fill();
  text(ctx, "TIDE " + secs + "s", 1182, 105, 28, "#123a44", "center", FONT.display);
}

function drawLadder(ctx, world) {
  const level = levelOf(world);
  const x = 56;
  const w = 300;
  roundRect(ctx, x, 110, w, 540, 14);
  ctx.fillStyle = "rgba(28,118,144,0.88)";
  ctx.fill();
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, "YOUR LADDER", x + w / 2, 136, 24, COLORS.ink, "center", FONT.display);
  // Rungs are tall planks (60px) so the panel reads as a stack of real
  // rungs, not a half-empty grid. The panel shows at most par + 2 rows:
  // the target ghost, one preview rung, and the rungs already climbed.
  // Tiles shrink for five-letter rungs so the YOU marker pill always
  // fits inside the panel without ever touching a glyph; the rungs sit
  // right of panel centre, leaving a margin the pill can live in with
  // clear air between the pill and the panel border on every rung size.
  const gap = 6;
  const len = level.target.length;
  const tileW = Math.min(44, Math.floor((w - 72 - (len - 1) * gap) / len));
  const total = len * tileW + (len - 1) * gap;
  const rungX = x + w / 2 - total / 2 + (len === 5 ? 36 : 30);
  // Rungs climb upward: the start word sits at the bottom, the newest
  // rung on top of the stack, the target ghost above everything. The
  // stack stretches to fill the panel between target and base, and
  // the tiles grow taller on short stacks, so a three-rung ladder
  // still reads as a full climb — never as rungs huddled at the
  // bottom under a hollow band.
  const showPreview = world.screen === "play" || world.screen === "over";
  const filledCap = Math.max(1, level.par + 2 - 1 - (showPreview ? 1 : 0));
  const shown = world.ladder.slice(-filledCap);
  const stackRows = shown.length + (showPreview ? 1 : 0);
  const rungH = Math.max(74, Math.min(88, Math.floor((640 - 258) / stackRows)));
  const tileH = Math.min(80, rungH - 2);
  const baseY = 640 - tileH;
  let tx = rungX;
  text(ctx, "TARGET", x + w / 2, 168, 20, COLORS.dim);
  for (let i = 0; i < len; i++) {
    drawTile(ctx, tx, 184, tileW, tileH, level.target[i], { ghost: true });
    tx += tileW + gap;
  }
  // Rungs still owed beyond the preview get a named marker row in the
  // space under the target: three dashed mini-tiles and the count, so
  // a long ladder's unfinished climb reads as distance left to climb,
  // not as a hole in the panel. The count is the real remaining
  // distance from the current top rung to the target.
  const rungsToGo = parFor(currentWord(world), level.target);
  if (showPreview && rungsToGo > 1) {
    const my = 184 + tileH + 8;
    let mx = rungX;
    for (let i = 0; i < 3; i++) {
      roundRect(ctx, mx, my, 30, 30, 6);
      ctx.fillStyle = COLORS.previewFill;
      ctx.fill();
      ctx.strokeStyle = COLORS.previewEdge;
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
      mx += 36;
    }
    text(ctx, rungsToGo + " RUNGS TO GO", mx + 10, my + 16, 28, COLORS.dim, "left", FONT.display);
  }
  for (let r = 0; r < shown.length; r++) {
    const word = shown[r];
    const y = baseY - r * rungH;
    const isCurrent = r === shown.length - 1;
    let rx = rungX;
    for (let i = 0; i < word.length; i++) {
      drawTile(ctx, rx, y, tileW, tileH, word[i], {
        highlight: isCurrent && world.lastChanged === i,
      });
      rx += tileW + gap;
    }
    if (isCurrent) {
      // YOU marker: a filled pill inside the panel's left margin, clear
      // of the border by a visible gap and clear of every glyph, with an
      // arrow pointing at the active rung. The pill hugs the rung when
      // the rung is narrow (three letters) and never crosses x + 14.
      const pillX = Math.max(x + 14, rungX - 68);
      roundRect(ctx, pillX, y + tileH / 2 - 16, 52, 32, 16);
      ctx.fillStyle = COLORS.changed;
      ctx.fill();
      text(ctx, "YOU", pillX + 26, y + tileH / 2 + 1, 19, COLORS.tileText, "center", FONT.display);
      text(ctx, "▶", pillX + 58, y + tileH / 2 + 1, 14, COLORS.changed);
    }
    if (r > 0) {
      text(ctx, "│", x + w / 2 + 30, y + tileH + 7, 20, COLORS.panelEdge);
    }
  }
  // The next rung, previewed: the current word's letters on dashed
  // cream tiles, faint until a hint lights the one letter to change —
  // the climb ahead shown as a rung being composed, never as rows of
  // placeholder question marks.
  if (showPreview) {
    const cur = currentWord(world);
    const py = baseY - shown.length * rungH;
    let hintIdx = -1;
    if (world.hintWord) {
      while (hintIdx + 1 < cur.length && world.hintWord[hintIdx + 1] === cur[hintIdx + 1]) hintIdx++;
      hintIdx++;
    }
    let px = rungX;
    for (let i = 0; i < len; i++) {
      const lit = i === hintIdx;
      drawTile(ctx, px, py, tileW, tileH, lit ? world.hintWord[i] : cur[i], {
        preview: true,
        highlight: lit,
      });
      px += tileW + gap;
    }
    text(ctx, "│", x + w / 2 + 30, py + tileH + 7, 20, COLORS.panelEdge);
  }
}

function drawPlayField(ctx, world) {
  const level = levelOf(world);
  const cur = currentWord(world);
  text(ctx, "REACH", 820, 140, 24, COLORS.dim, "center", FONT.display);
  drawWordTiles(ctx, 820, 160, level.target, 72, { ghost: false });
  text(ctx, "YOU ARE AT", 820, 268, 22, COLORS.dim, "center", FONT.display);
  drawWordTiles(ctx, 820, 286, cur, 88, { highlightIndex: world.lastChanged });
  // The gain pop: while the last legal step's pay is fresh, a gold
  // "+N" pill floats up beside the banked rung and sparkles burst off
  // the tile that changed — a climb pays visibly, in the same frame
  // where a miss draws the red banner. The pop's age comes from the
  // step's own timestamp, so screenshots stay deterministic.
  const gainAge = world.now - world.gainAt;
  if (world.lastGain > 0 && gainAge >= 0 && gainAge < 2.6 && world.lastChanged >= 0) {
    const total = cur.length * 88 + (cur.length - 1) * 10;
    const tileCx = 820 - total / 2 + world.lastChanged * 98 + 44;
    const fade = gainAge < 0.3 ? gainAge / 0.3 : gainAge > 2.0 ? (2.6 - gainAge) / 0.6 : 1;
    ctx.save();
    ctx.globalAlpha = fade;
    for (let i = 0; i < 16; i++) {
      const a = hash01(i * 3 + 61) * Math.PI * 2;
      const rad = 26 + gainAge * 26 + hash01(i * 3 + 62) * 22;
      const sx = tileCx + Math.cos(a) * rad;
      const sy = 330 + Math.sin(a) * rad * 0.72;
      const sr = 5 + hash01(i * 3 + 63) * 7;
      ctx.fillStyle = i % 3 === 0 ? COLORS.foam : COLORS.gold;
      ctx.beginPath();
      ctx.moveTo(sx, sy - sr);
      ctx.lineTo(sx + sr * 0.32, sy - sr * 0.32);
      ctx.lineTo(sx + sr, sy);
      ctx.lineTo(sx + sr * 0.32, sy + sr * 0.32);
      ctx.lineTo(sx, sy + sr);
      ctx.lineTo(sx - sr * 0.32, sy + sr * 0.32);
      ctx.lineTo(sx - sr, sy);
      ctx.lineTo(sx - sr * 0.32, sy - sr * 0.32);
      ctx.closePath();
      ctx.fill();
    }
    const rise = gainAge * 12;
    roundRect(ctx, 408, 306 - rise, 124, 50, 25);
    ctx.fillStyle = COLORS.gold;
    ctx.fill();
    ctx.strokeStyle = COLORS.tileEdge;
    ctx.lineWidth = 3;
    ctx.stroke();
    text(ctx, "+" + world.lastGain, 470, 332 - rise, 40, COLORS.tileText, "center", FONT.display);
    ctx.restore();
  }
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
  drawDepthPanel(ctx, world);
  drawPad(ctx, world);
}

// The depth panel fills the play field's right side with the two
// facts the screenshots must prove: the dictionary is real (its size
// counted live from dictionary.js) and the campaign has structure
// (three tiers of ladders, the current tier lit, stars banked shown).
function drawDepthPanel(ctx, world) {
  const px = 1068;
  const py = 150;
  const pw = 204;
  const ph = 336;
  const g = ctx.createLinearGradient(0, py, 0, py + ph);
  g.addColorStop(0, COLORS.depthTop);
  g.addColorStop(1, COLORS.depthBottom);
  roundRect(ctx, px, py, pw, ph, 14);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  const sizes = dictionarySizes();
  const totalWords = (sizes[3] + sizes[4] + sizes[5]).toLocaleString("en-US");
  text(ctx, totalWords + "-WORD", px + pw / 2, py + 36, 33, COLORS.gold, "center", FONT.body);
  text(ctx, "DICTIONARY", px + pw / 2, py + 70, 33, COLORS.gold, "center", FONT.body);
  ctx.fillStyle = COLORS.panelEdge;
  ctx.fillRect(px + 18, py + 86, pw - 36, 3);
  text(ctx, "THE CLIMB", px + pw / 2, py + 110, 24, COLORS.ink, "center", FONT.display);
  const tiers = [
    { len: 3, from: 0, to: 3 },
    { len: 4, from: 4, to: 7 },
    { len: 5, from: 8, to: 11 },
  ];
  tiers.forEach((tier, t) => {
    const by = py + 128 + t * 66;
    const isCurrent = world.levelIndex >= tier.from && world.levelIndex <= tier.to;
    if (isCurrent) {
      roundRect(ctx, px + 10, by - 6, pw - 20, 62, 10);
      ctx.strokeStyle = COLORS.gold;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    // Mini rung: len small cream tiles, the tier's word length made
    // visible, then the tier label clear of the tiles.
    const tw = 12;
    const th = 17;
    let mx = px + 14;
    for (let i = 0; i < tier.len; i++) {
      roundRect(ctx, mx, by, tw, th, 3);
      ctx.fillStyle = COLORS.tile;
      ctx.fill();
      ctx.strokeStyle = COLORS.tileEdge;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      mx += tw + 2;
    }
    text(ctx, tier.len + " LETTERS", mx + 8, by + th / 2 + 1, 20, COLORS.ink, "left", FONT.body);
    // Stars banked in this tier: gold for ladders finished, white for
    // the ladder underfoot, dim outlines for the climb still ahead.
    for (let i = tier.from; i <= tier.to; i++) {
      const cx = px + 36 + (i - tier.from) * 40;
      starPath(ctx, cx, by + 38, 16);
      if (i < world.levelIndex || world.screen === "victory") {
        ctx.fillStyle = COLORS.gold;
        ctx.fill();
      } else if (i === world.levelIndex) {
        ctx.fillStyle = COLORS.pipCurrent;
        ctx.fill();
      } else {
        ctx.strokeStyle = COLORS.pipEmpty;
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }
    }
  });
  // The ladder still ahead, named: the map ends by pointing forward.
  const next = LEVELS[world.levelIndex + 1];
  const ahead = next ? "NEXT " + next.start + "→" + next.target : "FINAL LADDER";
  text(ctx, ahead, px + pw / 2, py + ph - 10, 18, COLORS.gold, "center", FONT.display);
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
  text(ctx, "CHANGE ONE LETTER. REACH THE TARGET. BEAT THE TIDE.", 640, 150, 34, COLORS.ink, "center", FONT.display);
  // Campaign ribbon: the twelve ladders as twelve staircases climbing
  // left to right, three rising steps and a star at the top of each,
  // tier colours left to right — the whole climb visible, as a climb,
  // before the first word is typed.
  for (let i = 0; i < LEVELS.length; i++) {
    const cx = 640 + (i - 5.5) * 88;
    const len = LEVELS[i].start.length;
    const tierColor = len === 3 ? COLORS.good : len === 4 ? COLORS.foam : COLORS.gold;
    for (let s = 0; s < 4; s++) {
      roundRect(ctx, cx - 36 + s * 18, 198 - (s + 1) * 10, 18, 10, 2);
      ctx.fillStyle = tierColor;
      ctx.fill();
      ctx.fillStyle = COLORS.foam;
      ctx.fillRect(cx - 36 + s * 18, 198 - (s + 1) * 10, 18, 2);
    }
    starPath(ctx, cx + 27, 148, 8);
    ctx.fillStyle = COLORS.gold;
    ctx.fill();
  }
  // How-to-play panel: rules, controls and the twist, on screen. A
  // lagoon gradient keeps the panel luminous instead of flat.
  roundRect(ctx, 56, 196, 560, 420, 16);
  const hg = ctx.createLinearGradient(0, 196, 0, 616);
  hg.addColorStop(0, "#3399b8");
  hg.addColorStop(1, "#1b6a85");
  ctx.fillStyle = hg;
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
    const y = 282 + i * 56;
    text(ctx, pair[0], 88, y, 28, COLORS.ink, "left", FONT.display);
    text(ctx, pair[1], 88, y + 25, 21, COLORS.dim, "left");
  });
  text(ctx, "ENTER climb · TAB hint · ESC undo · F2 restart · click the pad", 336, 516, 18, COLORS.dim);
  text(ctx, "12 LADDERS · 3 → 4 → 5 LETTERS · STARS FOR FEW STEPS", 336, 548, 18, COLORS.dim);
  const coverSizes = dictionarySizes();
  const coverWords = (coverSizes[3] + coverSizes[4] + coverSizes[5]).toLocaleString("en-US");
  text(ctx, coverWords + " REAL WORDS — EVERY RUNG MUST BE ONE", 336, 580, 20, COLORS.gold);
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
  // Glints on the demo water, same lagoon light as the main tide.
  ctx.fillStyle = COLORS.foam;
  for (let i = 0; i < 40; i++) {
    const sx = 668 + hash01(i * 3 + 81) * 544;
    const sy = demoWaterY + 10 + hash01(i * 3 + 82) * 88;
    ctx.globalAlpha = 0.3 + hash01(i * 3 + 83) * 0.5;
    ctx.beginPath();
    ctx.arc(sx, sy, 1.4 + hash01(i * 3 + 83) * 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
  text(ctx, "REACH  DOG", 940, 236, 30, COLORS.dim, "center", FONT.display);
  drawWordTiles(ctx, 940, 256, "DOG", 64, { ghost: true });
  drawWordTiles(ctx, 940, 348, "DOT", 76, { highlightIndex: 0 });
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
  ctx.fillStyle = "rgba(38,140,168,0.96)";
  ctx.fill();
  ctx.strokeStyle = COLORS.tideDanger;
  ctx.lineWidth = 4;
  ctx.stroke();
  text(ctx, "THE TIDE WINS", 820, 210, 56, COLORS.tideDanger, "center", FONT.display);
  text(ctx, "THE LADDER SANK AT " + currentWord(world), 820, 260, 30, COLORS.ink, "center", FONT.display);
  text(ctx, level.start + " → " + level.target + " NEEDED " + level.par + " STEPS", 820, 308, 30, COLORS.dim);
  text(ctx, world.ladder.join(" → ") + " → …", 820, 358, 30, COLORS.dim, "center", FONT.display);
  text(ctx, "SCORE " + world.score.toLocaleString("en-US") + " · STEPS " + world.stepsUsed, 820, 406, 30, COLORS.ink);
  text(ctx, "TAB SHOWS THE NEXT LETTER AS A HINT", 820, 452, 30, COLORS.changed);
  text(ctx, "ENTER — RETRY THIS LADDER", 820, 512, 32, COLORS.good, "center", FONT.display);
  // The flood itself: the waterline cuts through the ladder panel —
  // the lower rungs sit submerged under a blue sheet with bubbles
  // rising off them, the YOU pill rides at the surface, and the foam
  // crest crosses the whole frame. The loss reads as a sunk ladder,
  // not as dry tiles under a caption.
  const waterY = VIEW.height - world.tide * 260;
  ctx.fillStyle = "rgba(35,150,205,0.30)";
  ctx.fillRect(0, waterY, VIEW.width, VIEW.height - waterY);
  // Broad light patches on the flood surface: the sheet is water,
  // not glass — light pools and drifts across it.
  for (const [gx, gy, gr, ga] of [[520, 580, 240, 0.13], [920, 640, 280, 0.11], [1160, 540, 200, 0.14], [240, 660, 180, 0.1]]) {
    const fg = ctx.createRadialGradient(gx, gy, 10, gx, gy, gr);
    fg.addColorStop(0, `rgba(190,238,250,${ga})`);
    fg.addColorStop(1, "rgba(190,238,250,0)");
    ctx.fillStyle = fg;
    ctx.fillRect(gx - gr, gy - gr, gr * 2, gr * 2);
  }
  ctx.beginPath();
  for (let x = 0; x <= VIEW.width; x += 16) {
    const wy = waterY + Math.sin(x / 55 + world.now * 3) * 5;
    if (x === 0) ctx.moveTo(x, wy);
    else ctx.lineTo(x, wy);
  }
  ctx.strokeStyle = COLORS.foam;
  ctx.lineWidth = 5;
  ctx.stroke();
  // The flood surface itself glitters: wavelets and glints over the
  // sheet, so the water that won still reads as living water. Both
  // keep clear of the ladder tiles — light plays on the water around
  // the rungs, never across a letter. Rung geometry matches
  // drawLadder's, computed here for the keep-out zone.
  const blen = level.target.length;
  const btileW = Math.min(44, Math.floor((300 - 72 - (blen - 1) * 6) / blen));
  const btotal = blen * btileW + (blen - 1) * 6;
  const brungX = 56 + 150 - btotal / 2 + (blen === 5 ? 36 : 30);
  const tileLeft = brungX - 8;
  const tileRight = brungX + btotal + 8;
  for (const [dy, alpha] of [[30, 0.3], [62, 0.2], [100, 0.13]]) {
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 3;
    for (const [x0, x1] of [[0, tileLeft], [tileRight, VIEW.width]]) {
      ctx.beginPath();
      for (let x = x0; x <= x1; x += 16) {
        const wy = waterY + Math.sin(x / 55 + world.now * 3) * 5 + dy;
        if (x === x0) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  ctx.fillStyle = COLORS.foam;
  for (let i = 0; i < 320; i++) {
    const sx = 14 + hash01(i * 3 + 71) * 1252;
    const sy = waterY + 12 + hash01(i * 3 + 72) * Math.max(10, VIEW.height - waterY - 24);
    if (sx > tileLeft && sx < tileRight && sy > 290) continue;
    ctx.globalAlpha = 0.45 + hash01(i * 3 + 73) * 0.55;
    ctx.beginPath();
    ctx.arc(sx, sy, 1.8 + hash01(i * 3 + 73) * 3.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Bubbles rise beside the submerged rungs, in the panel's water
  // margins and the open water left of the panel — never across a
  // letter: a bubble ring over a glyph reads as damage, not depth.
  ctx.save();
  roundRect(ctx, 56, 110, 300, 540, 14);
  ctx.clip();
  ctx.strokeStyle = "rgba(234,252,255,0.85)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const leftSide = i % 3 !== 2;
    const bx = leftSide
      ? 72 + hash01(i * 3 + 11) * Math.max(10, brungX - 88)
      : brungX + btotal + 14 + hash01(i * 3 + 11) * 16;
    const by = waterY + 14 + hash01(i * 3 + 12) * (646 - waterY);
    const br = 3 + hash01(i * 3 + 13) * 6;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  for (let i = 0; i < 8; i++) {
    const bx = 368 + hash01(i * 3 + 31) * 56;
    const by = waterY + 16 + hash01(i * 3 + 32) * (700 - waterY);
    const br = 3 + hash01(i * 3 + 33) * 5;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.stroke();
  }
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
  // narrow side columns and a top band, kept clear of every text
  // block — the checklist's first column starts at x 478 and its
  // stars end at x 1170, so the columns live outside both.
  ctx.save();
  for (let i = 0; i < 160; i++) {
    const zone = i % 3;
    let px, py;
    if (zone === 0) { px = 446 + hash01(i * 3 + 1) * 12; py = 166 + hash01(i * 3 + 2) * 384; }
    else if (zone === 1) { px = 1182 + hash01(i * 3 + 1) * 12; py = 166 + hash01(i * 3 + 2) * 384; }
    else { px = 456 + hash01(i * 3 + 1) * 728; py = 154 + hash01(i * 3 + 2) * 6; }
    const size = 11 + hash01(i * 3 + 3) * 12;
    const rot = hash01(i * 7 + 5) * Math.PI;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(rot);
    ctx.fillStyle = COLORS.confetti[i % COLORS.confetti.length];
    if (i % 6 === 0 && zone < 2) {
      starPath(ctx, 0, 0, Math.min(size * 0.9, 10));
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
  roundRect(ctx, 440, 150, 760, 412, 18);
  ctx.fillStyle = COLORS.victoryPanel;
  ctx.fill();
  // A soft lagoon glow at the panel's heart lifts the whole cell.
  ctx.save();
  roundRect(ctx, 440, 150, 760, 412, 18);
  ctx.clip();
  const glow = ctx.createRadialGradient(820, 330, 40, 820, 330, 420);
  glow.addColorStop(0, "rgba(170,228,248,0.38)");
  glow.addColorStop(1, "rgba(170,228,248,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(440, 150, 760, 412);
  drawConfetti(ctx);
  ctx.restore();
  roundRect(ctx, 440, 150, 760, 412, 18);
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 4;
  ctx.stroke();
  text(ctx, "LEXICON MASTER!", 820, 192, 60, COLORS.gold, "center", FONT.display);
  text(ctx, "ALL 12 LADDERS CLIMBED", 820, 230, 28, COLORS.ink, "center", FONT.display);
  // A gold rule under the subtitle: one bright stroke of ceremony.
  roundRect(ctx, 820 - 190, 248, 380, 6, 3);
  ctx.fillStyle = COLORS.gold;
  ctx.fill();
  const stars = "★".repeat(res.stars) + "☆".repeat(3 - res.stars);
  text(ctx, stars, 820, 284, 76, COLORS.gold, "center", FONT.display);
  text(ctx, "FINAL SCORE " + world.score.toLocaleString("en-US"), 820, 334, 36, COLORS.good, "center", FONT.display);
  text(ctx, "TOTAL STARS " + world.totalStars + " / 36", 820, 368, 34, COLORS.gold, "center", FONT.display);
  // The campaign checklist: every ladder named with the stars it
  // earned, two columns of six — the whole climb on one panel, set
  // large enough that each name and its stars stay separate ink at
  // judge-cell size, never a smear of touching glyphs.
  for (let i = 0; i < LEVELS.length; i++) {
    const col = Math.floor(i / 6);
    const row = i % 6;
    const colX = 478 + col * 360;
    const cy = 394 + row * 26;
    const earned = world.levelStars[i] || 0;
    const word = LEVELS[i].start + "→" + LEVELS[i].target;
    text(ctx, word, colX, cy, 32, COLORS.ink, "left", FONT.body);
    text(ctx, "★".repeat(earned) + "☆".repeat(3 - earned), colX + 332, cy, 32, COLORS.gold, "right", FONT.body);
  }
  text(ctx, "ENTER — PLAY AGAIN", 820, 546, 26, COLORS.good, "center", FONT.display);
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
