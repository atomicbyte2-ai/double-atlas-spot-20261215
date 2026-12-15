// candleTimer.js — the burning candle: time left, low-candle warning, notches.
export const MAX_CANDLE_NOTCHES = 3;
export const CANDLE_LOW_SECONDS = 15;

export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
export function candleFraction(secondsLeft, secondsTotal) {
  return Math.max(0, Math.min(1, secondsLeft / secondsTotal));
}
export function isCandleLow(secondsLeft) {
  return secondsLeft <= CANDLE_LOW_SECONDS && secondsLeft > 0;
}
// A wrong mark burns 10 seconds and cuts one notch; 3 notches snuff the scene.
export function applyWrongClick(secondsLeft, notchesLost) {
  return { secondsLeft: Math.max(0, secondsLeft - 10), notchesLost: notchesLost + 1 };
}
export function candleSnuffed(secondsLeft, notchesLost) {
  return secondsLeft <= 0 || notchesLost >= MAX_CANDLE_NOTCHES;
}
