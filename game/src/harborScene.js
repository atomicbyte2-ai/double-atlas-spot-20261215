// harborScene.js — Plate I: HARBOR OF FIRST LIGHT (dawn, boats, gulls, lighthouse).
import { objectList, scatterRow, scatterField } from './plateObjects.js';
import { rngRange } from './rng.js';

export function buildHarborObjects(rng) {
  const o = objectList();
  o.add('lighthouse', 492, 196, 1.5, 0);
  o.add('sun', 108, 92, 1.3, 1);
  scatterRow(o, rng, 'gull', 7, 60, 430, 44, 118, 0.8, 1.15, [0, 1, 2], 'gulls');
  scatterRow(o, rng, 'cloud', 5, 70, 520, 36, 96, 0.8, 1.3, [0, 1], null);
  // distant headland houses
  for (let i = 0; i < 5; i++) o.add('house', 52 + i * 74 + rngRange(rng, -6, 6), 238, rngRange(rng, 0.62, 0.8), i % 4);
  o.add('boat', 128, 330, 1.35, 0);
  o.add('boat', 300, 356, 1.1, 1, { flip: true });
  o.add('boat', 452, 322, 0.95, 2);
  o.add('boat', 214, 402, 0.85, 3, { flip: true });
  o.add('boat', 392, 416, 0.75, 0);
  scatterRow(o, rng, 'barrel', 6, 36, 540, 428, 452, 0.8, 1.05, [0, 1, 2], 'barrels');
  scatterRow(o, rng, 'crate', 5, 70, 510, 446, 462, 0.8, 1.0, [0, 1, 2], 'crates');
  scatterField(o, rng, 'wave', 14, 30, 550, 282, 440, 0.7, 1.2, [0, 1], null);
  o.add('flag', 492, 92, 1.0, 1);
  o.add('lamp', 40, 300, 1.0, 0);
  o.add('lamp', 544, 300, 1.0, 1);
  o.add('sign', 262, 452, 0.9, 0);
  return o.list;
}
