// Synthesised sound effects: no audio files, no network. A soft chime
// climbs with the combo; a low thud marks a wrong click.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function tone(freq, at, dur, type = 'sine', gain = 0.12) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain, ctx.currentTime + at);
    amp.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + at + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(ctx.currentTime + at);
    osc.stop(ctx.currentTime + at + dur + 0.02);
  } catch { /* sound is decoration; never break the hunt */ }
}

export function playFind(combo) {
  const base = 620 + Math.min(combo, 8) * 60;
  tone(base, 0, 0.16, 'sine', 0.14);
  tone(base * 1.5, 0.07, 0.22, 'sine', 0.11);
}
export function playMiss() { tone(150, 0, 0.2, 'triangle', 0.13); }
export function playHint() { tone(880, 0, 0.14, 'sine', 0.09); tone(1174, 0.1, 0.2, 'sine', 0.09); }
export function playClear() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.3, 'sine', 0.12));
}
export function playTimeout() {
  [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.3, 'triangle', 0.11));
}
