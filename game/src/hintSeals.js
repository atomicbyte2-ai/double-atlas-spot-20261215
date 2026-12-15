// hintSeals.js — three wax seals per plate; a seal pulses one unfound change.
export const HINT_SEALS_PER_SCENE = 3;
export const HINT_PULSE_SECONDS = 2;

// The seal always breathes around an UNFOUND difference, never a found one,
// preferring the subtlest kinds so the help lands where the eye struggles.
const SUBTLETY = { MIRRORED: 0, COUNTED: 1, RECOLOURED: 2, RESIZED: 3, MOVED: 4, APPEARED: 5, VANISHED: 6 };
export function chooseHintTarget(differences) {
  const unfound = differences.filter((d) => !d.found);
  if (unfound.length === 0) return null;
  return unfound.slice().sort((a, b) => (SUBTLETY[a.kind] ?? 9) - (SUBTLETY[b.kind] ?? 9))[0];
}
export function hintPulseRadius(ageSeconds) {
  const t = ageSeconds / HINT_PULSE_SECONDS;
  return 20 + Math.sin(t * Math.PI * 3) * 7 + t * 10;
}
