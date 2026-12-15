// comboScoring.js — points, combo chain, grades and titles.
import { KIND_BONUS } from './differenceKinds.js';

export const BASE_POINTS = 100;
export const COMBO_WINDOW_SECONDS = 8;
export const WRONG_CLICK_SECONDS = 10;
export const HINT_COST_POINTS = 75;
export const CLEAN_PLATE_BONUS = 300;
export const TIME_BONUS_PER_SECOND = 5;

// Finds chained inside the combo window raise the multiplier x2, x3, x4 (cap).
export function nextCombo(previousCombo, secondsSinceLastFind) {
  if (secondsSinceLastFind === null || secondsSinceLastFind > COMBO_WINDOW_SECONDS) return 1;
  return Math.min(4, previousCombo + 1);
}
export function pointsForFind(kind, combo) {
  const comboBonus = 25 * Math.max(0, combo - 1);
  return BASE_POINTS + (KIND_BONUS[kind] || 0) + comboBonus;
}
export function sceneClearBonus(secondsLeft, mistakes) {
  return Math.round(secondsLeft) * TIME_BONUS_PER_SECOND + (mistakes === 0 ? CLEAN_PLATE_BONUS : 0);
}
// Grade from the share of the plate's possible score actually banked.
export function gradeForScene(found, total, mistakes, hintsUsed, secondsLeft, secondsTotal) {
  if (found < total) return found >= Math.ceil(total * 0.6) ? 'C' : '-';
  const score = 100 - mistakes * 14 - hintsUsed * 8 + Math.round((secondsLeft / secondsTotal) * 18);
  if (score >= 96) return 'S';
  if (score >= 82) return 'A';
  if (score >= 64) return 'B';
  return 'C';
}
export function overallTitle(grades, clearedCount) {
  const points = grades.reduce((sum, g) => sum + ({ S: 4, A: 3, B: 2, C: 1 }[g] || 0), 0);
  if (clearedCount === 6 && points >= 21) return 'MASTER CARTOGRAPHER';
  if (clearedCount === 6) return 'ATLAS KEEPER';
  if (clearedCount >= 4) return 'PLATE SURVEYOR';
  if (clearedCount >= 2) return 'INK APPRENTICE';
  return 'CANDLE BEARER';
}
export function accuracyPercent(finds, wrongClicks) {
  const total = finds + wrongClicks;
  return total === 0 ? 100 : Math.round((finds / total) * 100);
}
