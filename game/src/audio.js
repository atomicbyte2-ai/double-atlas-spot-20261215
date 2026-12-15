// audio.js — WebAudio bleeps generated in code; no audio files.
let ctx = null;
function ensureContext() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type, gain, when = 0) {
  const ac = ensureContext();
  if (!ac) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type; osc.frequency.value = freq;
  g.gain.setValueAtTime(gain, ac.currentTime + when);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + when + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(ac.currentTime + when);
  osc.stop(ac.currentTime + when + dur + 0.02);
}
export function playFindChime(combo, muted) {
  if (muted) return;
  const base = 523 * Math.pow(1.122, Math.min(3, combo - 1) * 2);
  tone(base, 0.16, 'sine', 0.16);
  tone(base * 1.5, 0.22, 'sine', 0.13, 0.07);
}
export function playWrongThud(muted) {
  if (muted) return;
  tone(110, 0.24, 'triangle', 0.2);
  tone(74, 0.3, 'sine', 0.18, 0.02);
}
export function playHintShimmer(muted) {
  if (muted) return;
  [880, 1174, 1568].forEach((f, i) => tone(f, 0.18, 'sine', 0.08, i * 0.06));
}
export function playClearFanfare(muted) {
  if (muted) return;
  [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.3, 'triangle', 0.15, i * 0.11));
}
export function playLoupeClick(muted) {
  if (muted) return;
  tone(340, 0.06, 'square', 0.05);
}
