// differenceKinds.js — the seven ways the second printing can lie.
export const DIFFERENCE_KINDS = [
  { id: 'VANISHED', bonus: 0, blurb: 'an object is gone' },
  { id: 'APPEARED', bonus: 0, blurb: 'an object was added' },
  { id: 'RECOLOURED', bonus: 25, blurb: 'same shape, new ink' },
  { id: 'MOVED', bonus: 25, blurb: 'shifted from its place' },
  { id: 'RESIZED', bonus: 25, blurb: 'grown or shrunk' },
  { id: 'MIRRORED', bonus: 50, blurb: 'flipped left-right' },
  { id: 'COUNTED', bonus: 50, blurb: 'one more or fewer in a group' },
];
export const KIND_BONUS = Object.fromEntries(DIFFERENCE_KINDS.map((k) => [k.id, k.bonus]));
// Object types whose silhouette reads when flipped left-right.
export const MIRRORABLE_TYPES = new Set(['boat', 'gull', 'camel', 'flag', 'telescope', 'sign', 'tent', 'stall', 'house', 'cart']);
// Small repeated types that form countable groups (gulls, stars, lanterns...).
export const GROUPABLE_TYPES = new Set(['gull', 'star', 'firefly', 'lantern', 'jar', 'flower', 'mushroom', 'crate', 'barrel', 'window']);
export function kindLegendLine() {
  return DIFFERENCE_KINDS.map((k) => k.id).join(' · ');
}
