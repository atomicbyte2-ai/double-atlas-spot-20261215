// marketScene.js — Plate II: MARKET AT NOON (stalls, awnings, crates, banners).
import { objectList, scatterRow, scatterField } from './plateObjects.js';
import { rngRange } from './rng.js';

export function buildMarketObjects(rng) {
  const o = objectList();
  o.add('sun', 514, 66, 1.05, 1);
  scatterRow(o, rng, 'cloud', 4, 60, 420, 34, 80, 0.75, 1.1, [0, 1], null);
  for (let i = 0; i < 4; i++) o.add('house', 66 + i * 138, 150, 0.95, i % 4);
  scatterRow(o, rng, 'banner', 9, 44, 536, 96, 118, 0.8, 1.0, [0, 1, 2, 3], 'banners');
  o.add('stall', 104, 286, 1.35, 0);
  o.add('stall', 292, 296, 1.45, 1, { flip: true });
  o.add('stall', 478, 286, 1.35, 2);
  o.add('stall', 196, 398, 1.05, 3, { flip: true });
  o.add('stall', 398, 402, 1.05, 0);
  scatterRow(o, rng, 'jar', 10, 40, 540, 348, 368, 0.75, 1.0, [0, 1, 2, 3], 'jars');
  scatterRow(o, rng, 'crate', 7, 44, 536, 438, 456, 0.85, 1.1, [0, 1, 2], 'crates');
  scatterRow(o, rng, 'barrel', 6, 60, 520, 414, 432, 0.8, 1.0, [0, 1, 2], 'barrels');
  scatterField(o, rng, 'flower', 10, 36, 544, 372, 452, 0.7, 1.0, [0, 1, 2, 3], 'flowers');
  o.add('cart', 292, 452, 0.95, 1);
  o.add('sign', 44, 452, 0.9, 1);
  o.add('flag', 292, 196, 1.1, 2);
  for (let i = 0; i < 3; i++) o.add('lamp', 96 + i * 196 + rngRange(rng, -8, 8), 330, 0.85, i % 3);
  return o.list;
}
