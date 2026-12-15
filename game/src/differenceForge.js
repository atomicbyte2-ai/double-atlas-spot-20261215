// differenceForge.js — seeds the changes into Plate II, fairly and findably.
// One object list renders both plates; the right list is the left list plus
// exactly the seeded differences, so every change is real and clickable.
import { makeRng, rngShuffle, rngRange, rngInt } from './rng.js';
import { MIRRORABLE_TYPES, GROUPABLE_TYPES } from './differenceKinds.js';
import { PANEL_W, PANEL_H } from './plateObjects.js';

export const CLICK_RADIUS = 36;
const MIN_SEPARATION = 74;

function cloneObjects(objects) { return objects.map((o) => ({ ...o })); }
// Keep seeded changes clear of the frame so gold rings never clip.
function insidePanel(x, y) { return x > 42 && x < PANEL_W - 42 && y > 42 && y < PANEL_H - 44; }
function farFromChosen(x, y, chosen) {
  return chosen.every((d) => Math.hypot(d.x - x, d.y - y) >= MIN_SEPARATION);
}
function candidatesFor(kind, objects, usedIds) {
  const free = objects.filter((o) => !usedIds.has(o.id) && insidePanel(o.x, o.y));
  if (kind === 'MIRRORED') return free.filter((o) => MIRRORABLE_TYPES.has(o.type));
  if (kind === 'COUNTED') return free.filter((o) => o.group && GROUPABLE_TYPES.has(o.type));
  if (kind === 'VANISHED' || kind === 'APPEARED') return free.filter((o) => o.s <= 1.2);
  return free;
}

// forgeDifferences(scene, seed) -> { left, right, differences[] }
// Each difference: {id, kind, x, y, objectId, found} in panel coordinates.
export function forgeDifferences(scene, seed) {
  const rng = makeRng(seed);
  const left = scene.build(makeRng(seed ^ 0x9e3779b9));
  const right = cloneObjects(left);
  const byId = new Map(right.map((o) => [o.id, o]));
  const usedIds = new Set();
  const differences = [];

  for (const kind of scene.kinds) {
    let placed = null;
    for (let attempt = 0; attempt < 60 && !placed; attempt++) {
      const pool = rngShuffle(rng, candidatesFor(kind, left, usedIds));
      for (const target of pool) {
        if (!farFromChosen(target.x, target.y, differences)) continue;
        placed = applyDifference(kind, target, right, byId, rng);
        if (placed) { usedIds.add(target.id); break; }
      }
      if (!placed && attempt === 59) {
        // Last resort: relax separation so the plate always carries its count.
        const pool2 = candidatesFor(kind, left, usedIds);
        if (pool2.length) { placed = applyDifference(kind, pool2[0], right, byId, rng); usedIds.add(pool2[0].id); }
      }
    }
    if (placed) differences.push({ id: `diff-${differences.length}`, kind, found: false, ...placed });
  }
  return { left, right, differences };
}

function applyDifference(kind, target, right, byId, rng) {
  const twin = byId.get(target.id);
  if (!twin) return null;
  if (kind === 'VANISHED') {
    right.splice(right.indexOf(twin), 1);
    return { x: target.x, y: target.y, objectId: target.id };
  }
  if (kind === 'APPEARED') {
    const x = Math.max(40, Math.min(PANEL_W - 40, target.x + rngRange(rng, -70, 70)));
    const y = Math.max(44, Math.min(PANEL_H - 36, target.y + rngRange(rng, -46, 46)));
    const added = { ...target, id: `${target.id}-appeared`, x, y, c: (target.c + 1) % 4 };
    right.push(added);
    return { x, y, objectId: added.id };
  }
  if (kind === 'RECOLOURED') {
    twin.c = (target.c + rngInt(rng, 1, 3)) % 4;
    return { x: target.x, y: target.y, objectId: target.id };
  }
  if (kind === 'MOVED') {
    const dx = rngRange(rng, 20, 30) * (rng() < 0.5 ? -1 : 1);
    const dy = rngRange(rng, -14, 14);
    twin.x = Math.max(34, Math.min(PANEL_W - 34, target.x + dx));
    twin.y = Math.max(38, Math.min(PANEL_H - 30, target.y + dy));
    return { x: (target.x + twin.x) / 2, y: (target.y + twin.y) / 2, objectId: target.id };
  }
  if (kind === 'RESIZED') {
    twin.s = target.s * (rng() < 0.5 ? 1.5 : 0.62);
    return { x: target.x, y: target.y, objectId: target.id };
  }
  if (kind === 'MIRRORED') {
    twin.flip = !target.flip;
    return { x: target.x, y: target.y, objectId: target.id };
  }
  if (kind === 'COUNTED') {
    if (rng() < 0.5) {
      right.splice(right.indexOf(twin), 1);
      return { x: target.x, y: target.y, objectId: target.id };
    }
    const x = Math.max(36, Math.min(PANEL_W - 36, target.x + rngRange(rng, 34, 52) * (rng() < 0.5 ? -1 : 1)));
    const y = Math.max(36, Math.min(PANEL_H - 30, target.y + rngRange(rng, -18, 18)));
    const added = { ...target, id: `${target.id}-counted`, x, y };
    right.push(added);
    return { x, y, objectId: added.id };
  }
  return null;
}

// Which unfound difference (if any) a panel-space click lands on.
export function differenceAt(differences, x, y) {
  let best = null;
  let bestDist = CLICK_RADIUS;
  for (const d of differences) {
    if (d.found) continue;
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist <= bestDist) { best = d; bestDist = dist; }
  }
  return best;
}
export function remainingCount(differences) {
  return differences.filter((d) => !d.found).length;
}
