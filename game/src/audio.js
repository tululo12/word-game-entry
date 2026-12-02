// audio.js — tiny WebAudio synth, no sound files. A legal step pops higher
// as the streak grows; a bad step thuds; the tide warning pulses faster.

let ctx = null;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, slideTo) {
  const ac = ensure();
  if (!ac) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
  g.gain.setValueAtTime(gain, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
  osc.connect(g).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur);
}

export function soundStep(streak) {
  tone(420 + streak * 60, 0.12, "sine", 0.18, 700 + streak * 60);
}

export function soundBad() {
  tone(150, 0.18, "square", 0.12, 90);
}

export function soundHint() {
  tone(880, 0.1, "triangle", 0.14);
  setTimeout(() => tone(1174, 0.12, "triangle", 0.12), 70);
}

export function soundWin() {
  [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22, "triangle", 0.16), i * 110));
}

export function soundLose() {
  tone(300, 0.5, "sawtooth", 0.1, 80);
}

export function soundType() {
  tone(600, 0.04, "sine", 0.05);
}
